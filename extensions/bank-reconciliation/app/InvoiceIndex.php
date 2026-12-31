<?php

namespace Modules\BankReconciliation;

// Build once per statement or list. Unusual numbering schemes keep the full boundary check.
final class InvoiceIndex
{
    private array $numbers = [];

    private array $amounts = [];

    private array $special = [];

    public function __construct(iterable $choices)
    {
        foreach ($choices as $choice) {
            $number = (string) $choice['number'];
            if (preg_match('/^[A-Za-z0-9-]+$/D', $number)) {
                $this->numbers[strtolower($number)][] = $choice;
            } elseif ($number !== '') {
                $this->special[] = $choice;
            }
            if (count($this->amounts[$choice['due']] ?? []) < 10) {
                $this->amounts[$choice['due']][] = $choice;
            }
        }
    }

    public function suggest(array $b): array
    {
        $refs = [];
        $amount = $this->amounts[$b['cents']] ?? [];
        preg_match_all('/[\pL\pN-]+/u', $b['reference'], $tokens);
        foreach (array_unique(array_map('strtolower', $tokens[0])) as $token) {
            foreach ($this->numbers[$token] ?? [] as $invoice) {
                $refs[] = $invoice;
            }
        }
        foreach ($this->special as $i) {
            if (preg_match('/(?<![\pL\pN-])'.preg_quote($i['number'], '/').'(?![\pL\pN-])/iu', $b['reference'])) {
                $refs[] = $i;
            }
        }
        $match = count($refs) === 1 ? $refs[0] : null;
        $reason = match (true) {
            count($refs) > 1 => 'Mehrere Rechnungen genannt',
            $match && $match['due'] === $b['cents'] => 'Nummer und Betrag stimmen',
            $match && $match['due'] > $b['cents'] => 'Mögliche Teilzahlung',
            (bool) $match => 'Betrag über Restbetrag',
            count($amount) === 1 => 'Nur der Betrag passt',
            count($amount) > 1 => 'Mehrere gleiche Beträge',
            default => 'Keine eindeutige Zuordnung'
        };

        return ['suggestion' => $match && $match['due'] >= $b['cents'] ? $match['id'] : null, 'why' => $reason, 'alternatives' => array_column(array_slice($refs ?: $amount, 0, 10), 'id')];
    }
}
