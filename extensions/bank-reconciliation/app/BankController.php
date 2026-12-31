<?php

namespace Modules\BankReconciliation;

use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;
use InvoiceShelf\Modules\Contracts\Host\ModuleAuthorization;
use Nwidart\Modules\Facades\Module;

final class BankController
{
    public function __construct(private ModuleAuthorization $auth, private InvoiceBridge $bridge, private Receipts $receipts) {}

    private function allowed(Request $r, int $company, string $action): bool
    {
        $permission = 'bank-reconciliation:'.$action;

        return ($r->user()->currentAccessToken()?->can($permission) ?? true)
            && $this->auth->allows((int) $r->user()->id, $company, $permission);
    }

    private function access(Request $r, int $company, string $action = 'view'): int
    {
        abort_unless(Module::find('BankReconciliation')?->isEnabled(), 404);
        $actor = (int) $r->user()->id;
        abort_unless($r->header('company') === (string) $company && $r->user()->companies()->whereKey($company)->exists(), 403);
        foreach (array_unique(['view', $action]) as $ability) {
            abort_unless($this->allowed($r, $company, $ability), 403);
        }
        $this->bridge->access();
        if (! $r->isMethod('GET')) {
            abort_unless($r->isJson(), 415);
        }

        return $actor;
    }

    // Competing transactions can claim the same attachment or bank identity.
    private function transaction(\Closure $work, int $attempts = 1)
    {
        try {
            return DB::transaction($work, $attempts);
        } catch (UniqueConstraintViolationException $e) {
            if (! str_contains($e->getSql(), 'br_')) {
                throw $e;
            }
            abort(409, 'Zuordnung oder Bankverbindung inzwischen geändert. Bitte neu laden.');
        }
    }

    private function accounts(int $company)
    {
        return DB::table('br_accounts')->where('company_id', $company);
    }

    // SQLite ignores FOR UPDATE. Acquire the writer slot before the first
    // transaction read to avoid a deadlock between concurrent read upgrades.
    private function lockAccount(int $company, int $account): object
    {
        $query = $this->accounts($company)->where('id', $account);
        if (DB::connection()->getDriverName() === 'sqlite') {
            $query->update(['id' => DB::raw('id')]);
        }
        $bank = $query->lockForUpdate()->first();
        abort_unless($bank, 404);

        return $bank;
    }

    private function reply(array $result)
    {
        return response()->json($result)->header('Cache-Control', 'private, no-store');
    }

    public function account(Request $r, int $companyId)
    {
        $this->access($r, $companyId, 'import');
        $v = $r->validate(['name' => ['required', 'string', 'max:64', 'regex:/^[\pL\pN ._-]+$/u']]);
        $this->accounts($companyId)->insertOrIgnore(['company_id' => $companyId, 'name' => trim($v['name'])]);

        return $this->index($r, $companyId);
    }

    public function index(Request $r, int $companyId)
    {
        $this->access($r, $companyId);
        $accounts = $this->accounts($companyId)->orderBy('id')->get(['id', 'name']);
        $a = (int) ($r->query('account') ?? $accounts->first()?->id);
        abort_if($a && ! $accounts->contains('id', $a), 404);
        $choices = $this->bridge->choices($companyId);
        $index = new InvoiceIndex($choices);
        $query = DB::table('br_entries')->where('account_id', $a);
        $counts = (clone $query)->selectRaw('state, count(*) as n')->groupBy('state')->pluck('n', 'state');
        $filter = $r->query('filter', 'all');
        $reviewCount = (clone $query)->where('cents', '<', 0)->whereIn('state', ['open', 'possible'])->count();
        if ($filter === 'receipts') {
            $query->where('cents', '<', 0)->whereIn('state', ['open', 'possible']);
        } elseif ($filter === 'open') {
            $query->whereIn('state', ['open', 'possible']);
        } elseif (in_array($filter, ['booked', 'ignored', 'possible', 'held', 'linked'], true)) {
            $query->where('state', $filter);
        }
        if ($filter === 'in') {
            $query->where('cents', '>', 0);
        }
        if ($filter === 'out') {
            $query->where('cents', '<', 0);
        }
        $total = $query->count();
        $page = min(max(1, (int) $r->query('page', 1)), max(1, (int) ceil($total / 50)));
        $rows = $query->orderByDesc('day')->orderByDesc('id')->forPage($page, 50)->get()->map(function ($row) use ($index, $companyId) {
            $b = json_decode(Crypt::decryptString($row->details), true);
            unset($row->details,$row->external,$row->fingerprint);

            $info = $b['cents'] > 0 && ! $b['hold'] ? $index->suggest($b) : ['why' => $b['hold'] ?: 'Ausgang', 'suggestion' => null];
            $docs = in_array($row->state, ['open', 'possible', 'linked'], true) ? $this->receipts->candidates($companyId, $b) : [];

            if ($row->state === 'linked') {
                $docs = array_values(array_filter($docs, fn ($d) => $d['key'] === $row->document));
            }

            return (array) $row + ['currency' => $b['currency'], 'status' => $b['status'], 'docs' => $docs] + $info + ['payer' => $b['payer'], 'reference' => $b['reference'], 'bank_id' => $b['id']];
        });
        $assigned = $this->assigned($rows->pluck('docs')->flatten(1)->all());
        $rows = $rows->map(function (array $row) use ($assigned) {
            if ($row['cents'] < 0 && in_array($row['state'], ['open', 'possible'], true)) {
                $row['docs'] = array_values(array_filter($row['docs'], fn ($d) => ! isset($assigned[$d['key']])));
                $row['why'] = match (count($row['docs'])) {
                    0 => 'Kein passender Beleg',1 => 'Ein passender Betrag',default => count($row['docs']).' mögliche Belege'
                };
            }

            return $row;
        });
        $history = DB::table('br_imports')->where('account_id', $a)->orderByDesc('id')->limit(10)->get(['id', 'source', 'actor', 'created_at', 'added', 'skipped', 'digest']);
        $rights = [];
        foreach (['import', 'book', 'ai'] as $ability) {
            $rights[$ability] = $this->allowed($r, $companyId, $ability);
        }

        $rights['qonto'] = $rights['import'] && $a && Qonto::settings($companyId, $a) !== null;
        $aiStatus = $rights['ai'] && $rights['book'] ? $this->receipts->aiStatus($companyId) : null;
        $rights['ai'] = $aiStatus === 'ready';

        return $this->reply(compact('accounts', 'aiStatus', 'reviewCount', 'a', 'rows', 'history', 'choices', 'total', 'page', 'counts', 'rights', 'companyId'));
    }

    public function preview(Request $r, int $companyId, int $account)
    {
        return $this->run($r, $companyId, $account, false);
    }

    public function store(Request $r, int $companyId, int $account)
    {
        return $this->run($r, $companyId, $account, true);
    }

    private function run(Request $r, int $company, int $account, bool $write)
    {
        $actor = $this->access($r, $company, 'import');
        abort_if(strlen($r->getContent()) > 3000000, 413);

        $feed = null;
        if ($r->has('qonto')) {
            abort_unless($this->accounts($company)->where('id', $account)->exists(), 404);
            $range = $r->validate(['qonto' => 'required|array:from,to', 'csv' => 'prohibited', 'camt' => 'prohibited', 'transactions' => 'prohibited']);
            $feed = Qonto::fetch($company, $account, $range['qonto']);
        }

        return $this->transaction(function () use ($r, $company, $account, $write, $actor, $feed) {
            $bank = $write ? $this->lockAccount($company, $account) : $this->accounts($company)->where('id', $account)->first();
            abort_unless($bank, 404);
            $p = $feed ?? Statement::read($r->json()->all(), $bank->profile);
            if (in_array($p['source'], ['camt', 'qonto'], true)) {
                $binding = $p['profile']['binding'];
                abort_if($bank->source_binding !== null && $bank->source_binding !== $binding, 409, 'Der Kontoauszug gehört zu einem anderen Bankkonto.');
                abort_if($this->accounts($company)->where('id', '<>', $account)->where('source_binding', $binding)->exists(), 409, 'Diese Bankverbindung wird bereits in einem anderen Konto verwendet.');
            }
            $replay = DB::table('br_imports')->where(['account_id' => $account, 'digest' => $p['digest']])->first();
            if ($replay) {
                return $this->reply(['replay' => $replay->id, 'added' => 0, 'errors' => [], 'rows' => [], 'profile' => $p['profile']]);
            }
            $known = [];
            $payers = [];
            $seen = [];
            $new = [];
            $index = null;
            $keys = [];
            $hashes = [];
            foreach ($p['rows'] as $i => $b) {
                if ($b['skip']) {
                    continue;
                }
                $keys[$i] = $b['id'] !== '' ? hash('sha256', ($b['hold'] ? $b['status'].':' : 'booked:').$b['id']) : null;
                $hashes[$i] = hash('sha256', json_encode([$b['day'], $b['cents'], $b['currency'], $b['hold'], preg_replace('/[^\pL\pN]/u', '', mb_strtolower($b['reference']))]));
            }
            foreach (array_chunk(array_filter($keys), 400) as $chunk) {
                foreach (DB::table('br_entries')->where('account_id', $account)->whereIn('external', $chunk)->get() as $old) {
                    $known[$old->external] = $old->fingerprint;
                    $payers[$old->external] = json_decode(Crypt::decryptString($old->details), true)['payer'];
                }
            }
            foreach (array_chunk($hashes, 400) as $chunk) {
                foreach (DB::table('br_entries')->where('account_id', $account)->whereIn('fingerprint', $chunk)->pluck('fingerprint') as $hash) {
                    $seen[$hash] = true;
                }
            }
            $identities = [];
            foreach ($hashes as $i => $hash) {
                $identities[$keys[$i] ?? 'line-'.$i] = $hash;
            }
            $freq = array_count_values($identities);
            $canLink = $this->allowed($r, $company, 'book');
            if ($canLink) {
                $this->receipts->prepare($company, $p['rows']);
            }
            $claims = [];
            foreach ($p['rows'] as $i => &$b) {
                if ($b['skip']) {
                    continue;
                }
                $key = $keys[$i];
                $hash = $hashes[$i];
                if ($key && isset($known[$key])) {
                    if ($known[$key] !== $hash || ($payers[$key] !== '' && $b['payer'] !== '' && mb_strtolower($payers[$key]) !== mb_strtolower($b['payer']))) {
                        $p['errors'][] = 'Zeile '.$b['line'].' – Bank-ID mit widersprüchlichen Daten.';
                    }
                    $b['skip'] = 'Bank-ID bereits bekannt';

                    continue;
                }
                $possible = isset($seen[$hash]) || ($freq[$hash] ?? 0) > 1;
                $docs = $canLink && $b['reference'] !== '' ? $this->receipts->candidates($company, $b) : [];
                $matches = array_values(array_filter($docs, fn ($doc) => $doc['exact']));
                foreach ($matches as $match) {
                    $claims[$match['key']][] = [$i, count($new)];
                }
                $link = null;
                if (! $possible && ! $b['hold'] && count($matches) === 1 && count($docs) < 51 && empty($matches[0]['truncated'])) {
                    $link = $matches[0]['key'];
                }
                $new[] = ['document' => $link, 'linked_by' => $link ? 'reference' : null, 'account_id' => $account, 'line' => $b['line'], 'day' => $b['day'], 'cents' => $b['cents'], 'external' => $key, 'fingerprint' => $hash, 'details' => $write ? Crypt::encryptString(json_encode($b, JSON_THROW_ON_ERROR)) : null, 'state' => $b['hold'] ? 'held' : ($possible ? 'possible' : ($link ? 'linked' : 'open'))];
                $b['possible'] = $possible;
                $b['document'] = $link;
                $b['documentLabel'] = $link ? $matches[0]['number'].' · '.$matches[0]['file'] : null;
                if (! $b['hold'] && $b['cents'] > 0) {
                    $index ??= new InvoiceIndex($this->bridge->choices($company));
                    $b += $index->suggest($b);
                } else {
                    $b['why'] = $b['hold'] ?: ($link ? 'Beleg eindeutig' : 'Beleg prüfen');
                }
                if ($key) {
                    $known[$key] = $hash;
                    $payers[$key] = $b['payer'];
                }
            }
            unset($b);
            $assigned = [];
            foreach (array_chunk(array_keys($claims), 400) as $keysToCheck) {
                foreach (DB::table('br_entries')->whereIn('document', $keysToCheck)->pluck('document') as $document) {
                    $assigned[$document] = true;
                }
            }
            foreach ($claims as $document => $entries) {
                if (count($entries) < 2 && ! isset($assigned[$document])) {
                    continue;
                }
                foreach ($entries as [$i,$index]) {
                    $p['rows'][$i]['document'] = null;
                    $p['rows'][$i]['documentLabel'] = null;
                    $p['rows'][$i]['why'] = isset($assigned[$document]) ? 'Beleg bereits verknüpft' : 'Mehrere Umsätze zu einem Beleg';
                    $new[$index]['document'] = null;
                    $new[$index]['linked_by'] = null;
                    if ($new[$index]['state'] === 'linked') {
                        $new[$index]['state'] = 'open';
                    }
                }
            }
            $p['added'] = count($new);
            $p['review'] = hash_hmac('sha256', json_encode([$actor, $company, $account, $p], JSON_THROW_ON_ERROR), config('app.key'));
            if ($write) {
                abort_unless(is_string($r->input('review')), 409, 'Vorschau fehlt.');
                abort_if($p['errors'] || ! hash_equals($p['review'], (string) $r->input('review')), 409, 'Import geändert. Vorschau erneut prüfen.');
                abort_unless(count($new) > 0, 409, 'Keine neuen Umsätze.');
                if (isset($binding) && $bank->source_binding === null) {
                    $this->accounts($company)->where('id', $account)->update(['source_binding' => $binding]);
                }
                $profile = json_encode($p['profile'], JSON_THROW_ON_ERROR);
                $batch = DB::table('br_imports')->insertGetId(['account_id' => $account, 'digest' => $p['digest'], 'profile' => $profile, 'source' => $p['source'], 'actor' => $actor, 'created_at' => now(), 'added' => count($new), 'skipped' => count($p['rows']) - count($new)]);
                foreach (array_chunk($new, 50) as $chunk) {
                    DB::table('br_entries')->insert(array_map(fn ($row) => $row + ['batch' => $batch], $chunk));
                }
                if ($p['source'] === 'csv') {
                    $this->accounts($company)->where('id', $account)->update(['profile' => $profile]);
                }
                $p['batch'] = $batch;
            }

            return $this->reply($p);
        });
    }

    private function assigned(array $docs): array
    {
        $assigned = [];
        foreach (array_chunk(array_unique(array_column($docs, 'key')), 400) as $keys) {
            foreach (DB::table('br_entries')->whereIn('document', $keys)->pluck('document') as $key) {
                $assigned[$key] = true;
            }
        }

        return $assigned;
    }

    public function receipt(Request $r, int $companyId, int $account, int $entry, string $document)
    {
        $this->access($r, $companyId);
        abort_unless($this->accounts($companyId)->where('id', $account)->exists(), 404);
        $row = DB::table('br_entries')->where(['account_id' => $account, 'id' => $entry])->whereIn('state', ['linked', 'open', 'possible'])->first();
        abort_unless($row && $row->cents < 0 && (! $row->document || $row->document === $document), 404);

        return $this->receipts->download($companyId, json_decode(Crypt::decryptString($row->details), true), $document);
    }

    public function ai(Request $r, int $companyId, int $account, int $entry)
    {
        $this->access($r, $companyId, 'ai');
        abort_unless($this->accounts($companyId)->where('id', $account)->exists(), 404);
        $row = DB::table('br_entries')->where(['account_id' => $account, 'id' => $entry, 'state' => 'open'])->first();
        abort_unless($row && $row->cents < 0, 404);
        $b = json_decode(Crypt::decryptString($row->details), true);

        $docs = $this->receipts->candidates($companyId, $b);
        $assigned = $this->assigned($docs);
        $docs = array_values(array_filter($docs, fn ($d) => ! isset($assigned[$d['key']])));
        abort_if(count($docs) < 2 || ! empty($docs[0]['truncated']), 409, 'Trefferliste geändert.');

        return $this->reply(['suggestion' => $this->receipts->rank($companyId, $b, $docs)]);
    }

    public function decide(Request $r, int $companyId, int $account, int $entry)
    {
        $actor = $this->access($r, $companyId, 'book');
        $v = $r->validate(['action' => 'required|in:book,ignore,link,unlink', 'document' => 'required_if:action,link,unlink|string|max:100', 'invoice' => 'required_if:action,book|integer', 'revision' => 'required_if:action,book|string', 'reason' => 'nullable|string|max:240', 'distinct' => 'boolean']);

        return $this->transaction(function () use ($v, $companyId, $account, $entry, $actor) {
            $this->lockAccount($companyId, $account);
            $q = DB::table('br_entries')->where(['id' => $entry, 'account_id' => $account]);
            $row = $q->lockForUpdate()->first();
            abort_unless($row, 404);
            if ($v['action'] === 'unlink') {
                abort_unless($row->state === 'linked' && $row->document === $v['document'], 409, 'Zuordnung geändert. Bitte neu laden.');
                $q->update(['state' => 'open', 'document' => null, 'linked_by' => null, 'actor' => $actor, 'decided_at' => now(), 'reason' => 'Beleg gelöst']);

                return $this->reply(['unlinked' => true]);
            }
            abort_unless(in_array($row->state, ['possible', 'open'], true), 409, 'Bereits bearbeitet.');
            if ($v['action'] === 'link') {
                abort_if($row->state === 'possible' && (empty($v['distinct']) || empty($v['reason'])), 409);
                $b = json_decode(Crypt::decryptString($row->details), true);
                $docs = $this->receipts->candidates($companyId, $b, true);
                abort_unless(in_array($v['document'], array_column($docs, 'key'), true), 409, 'Beleg nicht mehr verfügbar.');
                abort_if(DB::table('br_entries')->where('document', $v['document'])->exists(), 409, 'Beleg schon zugeordnet.');
                $q->update(['state' => 'linked', 'document' => $v['document'], 'linked_by' => 'manual', 'actor' => $actor, 'decided_at' => now(), 'reason' => $v['reason'] ?? null]);

                return $this->reply(['linked' => true]);
            }
            abort_if($v['action'] === 'book' && $row->cents <= 0, 422);
            $book = $v['action'] === 'book';
            $reason = trim($v['reason'] ?? '');
            abort_if((! $book || $row->state === 'possible') && ! $reason, 422, 'Begründung fehlt.');
            abort_if($book && $row->state === 'possible' && empty($v['distinct']), 409, 'Mögliche Dublette zuerst prüfen.');
            if ($book) {
                abort_unless((clone $q)->where('state', $row->state)->update(['state' => 'booking']) === 1, 409);
            }
            $payment = $book ? $this->bridge->book($companyId, $row, $v['invoice'], $v['revision']) : null;
            $q->update(['payment_id' => $payment, 'invoice_id' => $book ? $v['invoice'] : null, 'state' => $book ? 'booked' : 'ignored', 'actor' => $actor, 'decided_at' => now(), 'reason' => $reason]);

            return $this->reply(compact('payment'));
        }, 3);
    }
}
