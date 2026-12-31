<?php

namespace Modules\BankReconciliation;

use DateTimeImmutable;
use DateTimeZone;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Validator;

final class Qonto
{
    public static function settings(int $company, int $account): ?array
    {
        $prefix = "BANK_QONTO_{$company}_{$account}_";
        $id = env($prefix.'ACCOUNT_ID');
        $auth = env($prefix.'AUTHORIZATION');

        return is_string($id) && preg_match('/^[a-zA-Z0-9-]{1,100}$/D', $id) && is_string($auth) && preg_match('/^(Bearer [^\s]+|[^\s:]+:[^\s]+)$/D', $auth) ? [$id, $auth] : null;
    }

    public static function fetch(int $company, int $account, array $range): array
    {
        $credentials = self::settings($company, $account);
        abort_unless($credentials, 422, 'Qonto ist für dieses Konto nicht eingerichtet.');
        [$id,$auth] = $credentials;
        Validator::make($range, ['from' => 'required|date_format:Y-m-d', 'to' => 'required|date_format:Y-m-d|after_or_equal:from'])->validate();
        $zone = new DateTimeZone('Europe/Berlin');
        $from = new DateTimeImmutable($range['from'], $zone);
        $until = (new DateTimeImmutable($range['to'], $zone))->modify('+1 day');
        abort_if($from->diff($until)->days > 31, 422, 'Maximal 31 Tage pro Abruf.');
        $rows = [];
        $total = null;
        for ($page = 1; $page <= 10; $page++) {
            try {
                $res = Http::acceptJson()->withoutRedirecting()->connectTimeout(4)->timeout(12)->withHeaders(['Authorization' => $auth])->get('https://thirdparty.qonto.com/v2/transactions', [
                    'bank_account_id' => $id, 'settled_at_from' => $from->format(DATE_ATOM), 'settled_at_to' => $until->modify('-1 millisecond')->format('Y-m-d\TH:i:s.vP'), 'page' => $page, 'per_page' => 100,
                ]);
            } catch (\Throwable) {
                abort(503, 'Qonto nicht erreichbar. Kein Import.');
            }
            abort_unless($res->ok(), 502, 'Qonto-Abruf fehlgeschlagen (HTTP '.$res->status().').');
            $meta = $res->json('meta');
            $items = $res->json('transactions');
            $total ??= $meta['total_count'] ?? null;
            abort_unless(is_int($total) && $total <= 1000 && ($meta['total_count'] ?? null) === $total && ($meta['current_page'] ?? null) === $page && is_array($items) && array_is_list($items) && array_key_exists('next_page', $meta), 409, 'Unvollständiger Qonto-Abruf. Zeitraum verkleinern.');
            foreach ($items as $item) {
                $key = $item['id'] ?? null;
                $cents = $item['amount_cents'] ?? null;
                $side = $item['side'] ?? null;
                $stamp = $item['settled_at'] ?? null;
                abort_unless(is_string($key) && $key !== '' && ! isset($rows[$key]) && ($item['bank_account_id'] ?? null) === $id && ($item['status'] ?? null) === 'completed' && is_int($cents) && $cents >= 0 && in_array($side, ['credit', 'debit'], true) && is_string($stamp) && preg_match('/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)$/D', $stamp), 409, 'Qonto-Daten haben sich geändert oder sind unvollständig.');
                $time = new DateTimeImmutable($stamp);
                abort_unless($time >= $from && $time < $until, 409, 'Abweichender Buchungszeitraum.');
                $rows[$key] = ['id' => $key, 'date' => $time->setTimezone($zone)->format('Y-m-d'), 'amount' => sprintf('%s%d.%02d', $side === 'debit' ? '-' : '', intdiv($cents, 100), $cents % 100), 'currency' => $item['currency'] ?? '', 'payer' => $item['label'] ?? '', 'reference' => $item['reference'] ?? '', 'status' => 'completed'];
            }
            if ($meta['next_page'] === null) {
                break;
            }
            abort_unless($meta['next_page'] === $page + 1 && $page < 10, 409, 'Qonto-Seiten unvollständig.');
        }
        abort_unless(count($rows) === $total, 409, 'Qonto-Daten während des Abrufs geändert.');
        if (! $rows) {
            return ['rows' => [], 'errors' => [], 'profile' => ['binding' => hash('sha256', $id)], 'source' => 'qonto', 'digest' => hash('sha256', 'empty'.$id)];
        }
        ksort($rows);
        $p = Statement::read(['transactions' => array_values($rows)], null);
        $p['source'] = 'qonto';
        $p['profile']['binding'] = hash('sha256', $id);
        $p['digest'] = hash('sha256', 'qonto'.$id.$p['digest']);

        return $p;
    }
}
