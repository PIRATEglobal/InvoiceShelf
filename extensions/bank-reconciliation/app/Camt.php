<?php

namespace Modules\BankReconciliation;

use SimpleXMLElement;

final class Camt
{
    private static function field(SimpleXMLElement $node, string $path): string
    {
        $node->registerXPathNamespace('c', $node->getDocNamespaces()['']);

        return trim((string) (($node->xpath($path) ?: [])[0] ?? ''));
    }

    public static function read(string $encoded): array
    {
        $raw = base64_decode($encoded, true);
        abort_unless($raw && strlen($raw) <= 2097152 && mb_check_encoding($raw, 'UTF-8') && ! str_contains($raw, "\0") && ! preg_match('/<!DOCTYPE|<!ENTITY|encoding\s*=\s*["\'](?!utf-8["\'])/i', $raw), 422, 'Nur UTF-8-Kontoauszüge ohne DTD bis 2 MB.');
        $doc = simplexml_load_string($raw, SimpleXMLElement::class, LIBXML_NONET | LIBXML_NOERROR | LIBXML_NOWARNING | LIBXML_NOCDATA | (defined('LIBXML_NO_XXE') ? LIBXML_NO_XXE : 0));
        $ns = $doc ? ($doc->getDocNamespaces()[''] ?? '') : '';
        abort_unless($doc && $doc->getName() === 'Document' && preg_match('/^urn:iso:std:iso:20022:tech:xsd:camt\.053\.001\.(02|08)$/D', $ns), 422, 'CAMT.053 Version 02 oder 08 erwartet.');
        $rows = [];
        $account = null;
        foreach ($doc->BkToCstmrStmt->Stmt as $stmt) {
            $iban = self::field($stmt, 'c:Acct/c:Id/c:IBAN');
            abort_unless(preg_match('/^[A-Z]{2}[0-9]{2}[A-Z0-9]{11,30}$/D', $iban) && (! $account || $account === $iban), 422, 'Genau ein Konto je Datei erforderlich.');
            $account = $iban;
            foreach ($stmt->Ntry as $entry) {
                abort_if(count($rows) >= 1000, 422, 'Maximal 1.000 Umsätze.');
                $side = (string) $entry->CdtDbtInd;
                abort_unless(count($entry->Amt) === 1, 422, 'Betrag fehlt.');
                $amount = (string) $entry->Amt;
                $status = trim((string) ($entry->Sts->Cd ?? $entry->Sts));
                abort_unless(in_array($side, ['DBIT', 'CRDT'], true) && preg_match('/^\d+(?:\.\d{1,2})?$/D', $amount) && in_array($status, ['BOOK', 'PDNG', 'INFO'], true), 422, 'Betrag, Status oder Buchungsrichtung fehlt.');
                $date = (string) ($entry->BookgDt->Dt ?? $entry->BookgDt->DtTm ?? '');
                $id = trim((string) $entry->AcctSvcrRef);
                $entry->registerXPathNamespace('c', $ns);
                $details = $entry->xpath('c:NtryDtls/c:TxDtls');
                $group = count($details) > 1 || (int) self::field($entry, 'c:NtryDtls/c:Btch/c:NbOfTxs') > 1;
                $reference = trim((string) $entry->AddtlNtryInf);
                $payer = '';
                if (! $group && $details) {
                    $tx = $details[0];
                    $party = $side === 'DBIT' ? 'Cdtr' : 'Dbtr';
                    $payer = self::field($tx, "c:RltdPties/c:$party/c:Pty/c:Nm | c:RltdPties/c:$party/c:Nm");
                    $tx->registerXPathNamespace('c', $ns);
                    $parts = array_map('strval', $tx->xpath('c:RmtInf/c:Ustrd | c:RmtInf/c:Strd/c:CdtrRefInf/c:Ref'));
                    $reference = trim(implode(' ', $parts)) ?: $reference;
                    $id = $id ?: self::field($tx, 'c:Refs/c:AcctSvcrRef');
                }
                $reversal = in_array((string) $entry->RvslInd, ['true', '1'], true);
                $rows[] = ['id' => in_array(strtoupper($id), ['', 'NOTPROVIDED', 'NONREF', 'N/A'], true) ? '' : $id, 'date' => substr($date, 0, 10), 'amount' => ($side === 'DBIT' ? '-' : '').$amount, 'currency' => (string) $entry->Amt['Ccy'], 'status' => $reversal ? 'storniert' : ($group ? 'batch' : ($status === 'BOOK' ? 'booked' : 'pending')), 'payer' => $payer, 'reference' => $reference];
            }
        }
        abort_unless($rows, 422, 'Keine Umsätze gefunden.');
        $p = Statement::read(['transactions' => $rows], null, true);
        $p['source'] = 'camt';
        $p['digest'] = hash('sha256', 'camt'.$raw);
        $p['profile']['ending'] = substr($account, -4);
        $p['profile']['binding'] = hash_hmac('sha256', $account, config('app.key'));

        return $p;
    }
}
