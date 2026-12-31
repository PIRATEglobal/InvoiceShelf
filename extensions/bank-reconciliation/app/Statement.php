<?php

namespace Modules\BankReconciliation;

use Illuminate\Support\Facades\Validator;

final class Statement
{
    private const ALIASES = [
        'date' => ['buchungstag', 'buchungsdatumortzeit', 'settlementdate', 'abrechnungsdatum', 'buchungsdatum', 'datum', 'bookingdate', 'date', 'bookedat', 'settledat'],
        'amount' => ['betrag', 'betraginklsteuern', 'amountinclvat', 'amountincludingvat', 'betrageur', 'amount', 'amounteur', 'umsatz', 'betragineur', 'value'],
        'payer' => ['auftraggeber', 'zahlungspflichtiger', 'name', 'payer', 'counterparty', 'partnername', 'absender', 'empfänger', 'begünstigterzahlungspflichtiger', 'zahlungspartner', 'begünstigter', 'empfaenger', 'zahlungsbeteiligter', 'namedeszahlungsbeteiligten', 'zahlungsbeteiligtername', 'gegenpartei', 'counterpartyname', 'namedergegenpartei', 'auftraggeberempfänger'],
        'reference' => ['verwendungszweck', 'reference', 'purpose', 'beschreibung', 'description', 'buchungstext', 'paymentreference', 'remittanceinformation'],
        'currency' => ['währung', 'waehrung', 'currency', 'whrg', 'currencycode'],
        'id' => ['transaktionsid', 'id', 'umsatzid', 'transactionid', 'bankid', 'buchungsid'],
        'status' => ['status', 'buchungsstatus', 'state'],
    ];

    private static function clean(string $value): string
    {
        return preg_replace('/[^\pL0-9]/u', '', mb_strtolower($value));
    }

    private static function cents(string $value): int
    {
        $s = trim(preg_replace('/\s*(EUR|€)$/iu', '', trim($value)));
        if (! preg_match('/^[+-]?(?:[0-9]{1,10}|[0-9]{1,3}(?:\.[0-9]{3}){1,2},[0-9]{2}|[0-9]{1,3}(?:,[0-9]{3}){1,2}\.[0-9]{2}|[0-9]{1,10}[.,][0-9]{1,2})$/D', $s)) {
            throw new \InvalidArgumentException('Betrag nicht eindeutig');
        }
        $decimal = preg_match('/[.,]([0-9]{1,2})$/D', $s, $m);
        $whole = $decimal ? substr($s, 0, -strlen($m[0])) : $s;

        return (str_starts_with($s, '-') ? -1 : 1) * ((int) preg_replace('/\D/', '', $whole) * 100 + (int) str_pad($m[1] ?? '', 2, '0'));
    }

    private static function day(string $s): string
    {
        foreach (['Y-m-d', 'd.m.Y', 'd/m/Y'] as $format) {
            $day = \DateTimeImmutable::createFromFormat('!'.$format, $s);
            if ($day && $day->format($format) === $s && $day->format('Y') >= '1900') {
                return $day->format('Y-m-d');
            }
        }
        throw new \InvalidArgumentException('Ungültiges Buchungsdatum');
    }

    public static function read(array $input, ?string $saved, bool $camt = false): array
    {
        if (array_key_exists('camt', $input)) {
            abort_if(! is_string($input['camt']) || isset($input['csv']) || isset($input['transactions']), 422);

            return Camt::read($input['camt']);
        }
        $api = isset($input['transactions']);
        Validator::make($input, [
            'csv' => [$api ? 'prohibited' : 'required', 'string', 'max:2800000'],
            'transactions' => [$api ? 'required' : 'prohibited', 'array', 'list', 'max:1000'],
            'transactions.*' => ['array:date,amount,currency,id,status,reference,payer'],
            'transactions.*.id' => [$camt ? 'present' : 'required', 'string'], 'transactions.*.currency' => ['required', 'string'], 'transactions.*.status' => ['required', 'string'],
            'map' => ['sometimes', 'array:date,amount,currency,id,status,reference,payer'], 'map.*' => ['nullable', 'integer', 'min:0', 'max:99'],
            'delimiter' => ['nullable', 'in:comma,semicolon,tab'], 'booked_eur' => ['sometimes', 'boolean'],
        ])->validate();
        $headers = [];
        $map = [];
        $records = [];
        $errors = [];
        $delimiter = null;
        if ($api) {
            $records = $input['transactions'];
            $raw = json_encode($records, JSON_THROW_ON_ERROR);
        } else {
            $raw = base64_decode($input['csv'], true);
            abort_if(! $raw || strlen($raw) > 2097152 || str_contains($raw, "\0"), 422, 'Ungültige CSV oder größer als 2 MB.');
            $text = mb_check_encoding($raw, 'UTF-8') ? $raw : mb_convert_encoding($raw, 'UTF-8', 'Windows-1252');
            $text = preg_replace('/^\xEF\xBB\xBF/', '', $text);
            abort_if($text === '' || strlen(strtok($text, "\n")) > 22000, 422, 'Kopfzeile prüfen.');
            $handle = fopen('php://temp', 'w+');
            fwrite($handle, $text);
            rewind($handle);
            $delimiters = ['semicolon' => ';', 'comma' => ',', 'tab' => "\t"];
            $counts = array_map(fn ($d) => count(str_getcsv(strtok($text, "\n"), $d, '"', '')), $delimiters);
            $delimiter = $input['delimiter'] ?? array_search(max($counts), $counts, true);
            $sep = $delimiters[$delimiter];
            $quoted = false;
            $width = 1;
            for ($i = 0, $n = strlen($text); $i < $n; $i++) {
                if ($text[$i] === '"') {
                    if ($quoted && ($text[$i + 1] ?? '') === '"') {
                        $i++;

                        continue;
                    }
                    $edge = $quoted ? ($text[$i + 1] ?? "\n") : ($i ? $text[$i - 1] : "\n");
                    abort_unless(in_array($edge, [$sep, "\r", "\n"], true), 422, 'CSV-Anführungszeichen oder Trennzeichen prüfen.');
                    $quoted = ! $quoted;
                } elseif (! $quoted && $text[$i] === "\n") {
                    $width = 1;
                } elseif (! $quoted && $text[$i] === $sep && ++$width > 100) {
                    abort(422, 'Maximal 100 Spalten.');
                }
            }
            abort_if($quoted, 422, 'Nicht geschlossenes CSV-Feld.');
            $headers = array_map(fn ($s) => trim((string) $s), fgetcsv($handle, 0, $sep, '"', ''));
            abort_if(count($headers) > 100 || max(array_map('strlen', $headers)) > 200, 422, 'Kopfzeile prüfen.');
            $saved = json_decode($saved ?? 'null', true);
            if (($saved['headers'] ?? null) === $headers && $saved['delimiter'] === $delimiter) {
                $map = $saved['map'];
            } else {
                foreach (self::ALIASES as $key => $aliases) {
                    $indexes = array_keys(array_filter($headers, fn ($h) => in_array(self::clean($h), $aliases, true)));
                    if ($key === 'reference' && count($indexes) > 1) {
                        $indexes = array_values(array_filter($indexes, fn ($i) => self::clean($headers[$i]) === 'verwendungszweck'));
                    }
                    if (count($indexes) === 1) {
                        $map[$key] = $indexes[0];
                    }
                }
            }
            $map = array_filter(array_replace($map, $input['map'] ?? []), fn ($v) => $v !== null);
            $map = array_map('intval', $map);
            ksort($map);
            foreach (['currency', 'status'] as $required) {
                if (! isset($map[$required]) && array_filter($headers, fn ($h) => in_array(self::clean($h), self::ALIASES[$required], true))) {
                    $errors[] = 'Vorhandene Spalte für '.($required === 'currency' ? 'Währung' : 'Status').' zuordnen.';
                }
            }
            if (! isset($map['date'],$map['amount']) || count(array_unique($map)) !== count($map) || max($map) >= count($headers)) {
                $errors[] = 'Datum und Betrag sowie eindeutige Spalten wählen.';
            }
            if ((! isset($map['currency']) || ! isset($map['status'])) && empty($input['booked_eur'])) {
                $errors[] = 'Fehlende Angaben bestätigen: nur gebuchte EUR-Umsätze.';
            }
            while (($row = fgetcsv($handle, 0, $sep, '"', '')) !== false) {
                if ($row === [null]) {
                    continue;
                }
                abort_if(count($records) >= 1000, 422, 'Maximal 1.000 Umsätze pro Import.');
                $records[] = count($row) === count($headers) ? array_map(fn ($index) => $row[$index] ?? '', $map) : null;
            }
            fclose($handle);
        }
        $rows = [];
        if (! $records) {
            $errors[] = 'Keine Datenzeilen.';
        }
        if (! $errors) {
            foreach ($records as $i => $row) {
                $line = $i + ($api ? 1 : 2);
                try {
                    if (! $row) {
                        throw new \InvalidArgumentException('Spaltenzahl weicht ab');
                    }
                    foreach ($row as $k => $v) {
                        if (! is_string($v) || mb_strlen($v) > 1000 || preg_match('/[\x00-\x08\x0B\x0C\x0E-\x1F]/', $v)) {
                            throw new \InvalidArgumentException('Ungültiges Feld');
                        }
                        $row[$k] = trim($v);
                    }
                    $day = self::day($row['date'] ?? '');
                    $cents = self::cents($row['amount'] ?? '');
                    $payer = $row['payer'] ?? '';
                    $reference = $row['reference'] ?? '';
                    $id = $row['id'] ?? '';
                    $status = mb_strtolower($row['status'] ?? 'booked');
                    $currency = strtoupper($row['currency'] ?? 'EUR');
                    if (! preg_match('/^[A-Z]{3}$/D', $currency)) {
                        throw new \InvalidArgumentException('Ungültiger Währungscode');
                    }
                    if (! in_array($status, ['gebucht', 'booked', 'completed', 'settled', 'pending', 'vorgemerkt', 'batch', 'rejected', 'storniert', 'cancelled'], true)) {
                        throw new \InvalidArgumentException('Unbekannter Buchungsstatus');
                    }
                    $skip = null;
                    $hold = match (true) {
                        $status === 'batch' => 'Sammelbuchung',
                        $status === 'storniert' => 'Storno',
                        ! in_array($status, ['gebucht', 'booked', 'completed', 'settled'], true) => 'Nicht gebucht',
                        $currency !== 'EUR' => 'Fremdwährung',
                        $cents === 0 => 'Nullbetrag',
                        default => null
                    };
                    $rows[] = compact('line', 'day', 'cents', 'payer', 'reference', 'id', 'skip', 'hold', 'status', 'currency');
                } catch (\InvalidArgumentException $e) {
                    $errors[] = "Zeile $line – ".$e->getMessage();
                }
            }
        }

        return ['source' => $api ? 'api' : 'csv', 'digest' => hash('sha256', ($api ? 'api' : 'csv').$raw), 'profile' => ['version' => 1] + compact('headers', 'delimiter', 'map') + ['booked_eur' => ! empty($input['booked_eur'])], 'rows' => $rows, 'errors' => $errors];
    }
}
