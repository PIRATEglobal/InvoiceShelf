<?php

use App\Domains\Accounts\Models\CompanySetting;
use App\Domains\Accounts\Models\User;
use App\Domains\Money\Models\Currency;
use App\Domains\Purchases\Models\Expense;
use App\Domains\Sales\Models\Invoice;
use Illuminate\Support\Env;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use InvoiceShelf\Modules\Registry;
use Laravel\Sanctum\Sanctum;
use Modules\BankReconciliation\InvoiceIndex;
use Modules\BankReconciliation\ReceiptAdvisor;
use Modules\BankReconciliation\Receipts;
use Modules\BankReconciliation\Statement;
use Nwidart\Modules\Facades\Module;
use Silber\Bouncer\BouncerFacade;
use Symfony\Component\HttpKernel\Exception\HttpException;

beforeEach(function () {
    expect(config('database.connections.sqlite.database'))->toBe(':memory:');
    Mail::fake();
    Notification::fake();
    Http::preventStrayRequests();
    foreach (['DatabaseSeeder', 'DemoSeeder'] as $s) {
        Artisan::call('db:seed', ['--class' => $s, '--force' => true]);
    }
    $m = Module::findOrFail('BankReconciliation');
    $m->enable();
    $m->register();
    $m->boot();
    if (! Schema::hasTable('br_accounts')) {
        foreach (glob(base_path('Modules/BankReconciliation/database/migrations/*.php')) as $migration) {
            (require $migration)->up();
        }
    }
    $user = User::findOrFail(1);
    $this->company = $user->companies()->firstOrFail()->id;
    BouncerFacade::scope()->to($this->company);
    foreach (['view', 'import', 'book'] as $ability) {
        BouncerFacade::allow($user)->to('bank-reconciliation:'.$ability);
    }
    BouncerFacade::refreshFor($user);
    Sanctum::actingAs($user, ['*']);
    $this->withHeaders(['company' => (string) $this->company]);
    $this->url = '/api/v1/bank-reconciliation/'.$this->company;
    $this->csv = ['csv' => base64_encode("Buchungstag;Betrag;Währung;Status;Name;Verwendungszweck;Transaktions-ID\r\n31.12.2026;1.234,56;EUR;gebucht;Test GmbH;\"Zahlung; RE-8745\";bank-1\r\n")];
});
afterEach(function () {
    Mail::assertNothingSent();
    Mail::assertNothingQueued();
    Registry::flush();
});
test('native payment and import replay', function () {
    $currency = Currency::where('code', 'EUR')->firstOrFail();
    CompanySetting::setSettings(['currency' => (string) $currency->id], $this->company);
    $invoice = Invoice::factory()->create(['invoice_number' => 'RE-8745', 'company_id' => $this->company, 'status' => 'SENT', 'paid_status' => 'UNPAID', 'total' => 123456, 'due_amount' => 123456, 'currency_id' => $currency->id, 'type' => 'INVOICE', 'invoice_date' => '2026-12-01']);
    $invoice->customer->forceFill(['currency_id' => $currency->id, 'company_id' => $this->company])->save();
    $a = $this->postJson($this->url.'/accounts', ['name' => 'Kontist'])->assertOk()->json('a');
    $url = $this->url.'/'.$a;
    $p = $this->postJson($url.'/preview', $this->csv)->assertOk()->assertJsonPath('rows.0.suggestion', $invoice->id)->json();
    expect(DB::table('br_entries')->count())->toBe(0);
    $input = $this->csv + ['review' => $p['review']];
    $this->postJson($url.'/import', $input)->assertOk()->assertJsonPath('added', 1);
    $this->postJson($url.'/import', $input)->assertOk()->assertJsonPath('added', 0);
    $index = $this->getJson($this->url)->assertOk()->json();
    $target = $url.'/entries/'.$index['rows'][0]['id'];
    $choice = collect($index['choices'])->firstWhere('id', $invoice->id);
    $confirm = ['action' => 'book', 'invoice' => $invoice->id, 'revision' => $choice['revision']];
    $this->postJson($target, array_replace($confirm, ['revision' => 'old']))->assertStatus(409);
    $this->postJson($target, $confirm)->assertOk();
    $this->postJson($target, $confirm)->assertStatus(409);
    expect((int) $invoice->fresh()->due_amount)->toBe(0);
});
test('normalized feed shares CSV identities and checks company and input', function () {
    $a = $this->postJson($this->url.'/accounts', ['name' => 'Bank'])->assertOk()->json('a');
    $url = $this->url.'/'.$a;
    $this->getJson('/api/v1/bank-reconciliation/99999')->assertForbidden();
    $this->postJson($url.'/import', $this->csv)->assertStatus(409);
    $p = $this->postJson($url.'/preview', $this->csv)->assertOk()->json();
    $this->postJson($url.'/import', $this->csv + ['review' => $p['review']])->assertOk();
    $item = ['date' => '2026-12-31', 'amount' => '1234.56', 'status' => 'booked', 'currency' => 'EUR', 'id' => 'bank-1', 'reference' => 'Zahlung; RE-8745'];
    $this->postJson($url.'/preview', ['transactions' => [$item]])->assertOk()->assertJsonPath('added', 0);
    $this->postJson($url.'/preview', ['transactions' => [array_replace($item, ['amount' => '5'])]])->assertOk()->assertJsonCount(1, 'errors');
    $this->postJson($url.'/preview', ['transactions' => [array_replace($item, ['id' => 'other'])]])->assertOk()->assertJsonPath('rows.0.possible', true);
    $this->postJson($url.'/preview', ['transactions' => [array_replace($item, ['status' => 'pending'])]])->assertOk()->assertJsonPath('rows.0.hold', 'Nicht gebucht');
});
test('strict CSV parsing', function () {
    $p = Statement::read(['csv' => base64_encode("Datum;Betrag\n31.02.2026;123\n01.01.2026;1,000"), 'booked_eur' => true], null);
    expect($p['errors'])->toHaveCount(2);
});
test('outgoing receipt is linked once and can be detached without making a payment', function () {
    Storage::fake('local');
    $expense = Expense::factory()->create(['company_id' => $this->company, 'expense_number' => 'EXP-3255', 'currency_id' => Currency::where('code', 'EUR')->value('id'), 'expense_date' => '2026-12-29', 'amount' => 12345, 'notes' => 'Beispiel Hosting']);
    $expense->addMediaFromString('%PDF-1.4 fixture')->usingFileName('hosting.pdf')->toMediaCollection('receipts');
    $a = $this->postJson($this->url.'/accounts', ['name' => 'GLS'])->assertOk()->json('a');
    $url = $this->url.'/'.$a;
    $input = ['csv' => base64_encode("Datum;Betrag;Verwendungszweck\n31.12.2026;-123,45;EXP-3255\n31.12.2026;-70,00;Lebensmittel"), 'booked_eur' => true];
    $p = $this->postJson($url.'/preview', $input)->assertOk()->json();
    expect($p['rows'][0]['document'])->toStartWith('expense-');
    $two = ['csv' => base64_encode(base64_decode($input['csv'])."\n30.12.2026;-123,45;EXP-3255"), 'booked_eur' => true];
    $this->postJson($url.'/preview', $two)->assertOk()->assertJsonPath('rows.0.document', null)->assertJsonPath('rows.2.document', null)->assertJsonPath('rows.0.why', 'Mehrere Umsätze zu einem Beleg');
    $this->postJson($url.'/import', $input + ['review' => $p['review']])->assertOk();
    $data = $this->getJson($this->url.'?filter=out')->assertOk()->assertJsonPath('total', 2)->json();
    $row = collect($data['rows'])->firstWhere('state', 'linked');
    $decide = $url.'/entries/'.$row['id'];
    expect($row['docs'][0]['cents'])->toBe(12345);
    $this->getJson($decide.'/receipts/'.$row['document'])->assertOk()->assertDownload('hosting.pdf')->assertStreamedContent('%PDF-1.4 fixture');
    $this->getJson($decide.'/receipts/expense-999-999')->assertNotFound();
    $this->getJson($this->url.'?filter=receipts')->assertOk()->assertJsonPath('reviewCount', 1)->assertJsonPath('total', 1);
    $this->postJson($decide, ['action' => 'unlink', 'document' => 'stale'])->assertStatus(409);
    $this->postJson($decide, ['action' => 'unlink', 'document' => $row['document']])->assertOk();
    $this->postJson($decide, ['action' => 'book', 'invoice' => 1, 'revision' => 'test'])->assertStatus(422);
    $this->postJson($decide, ['action' => 'link', 'document' => 'expense-999-999'])->assertStatus(409);
    $this->postJson($decide, ['action' => 'link', 'document' => $row['document']])->assertOk();
    expect(DB::table('br_entries')->whereNotNull('payment_id')->count())->toBe(0);
});
test('AI features do not expose bank or receipt text', function () {
    $features = Receipts::features(['payer' => 'Vendor Private', 'reference' => 'secret-123', 'day' => '2026-12-20'], [['file' => 'Private.pdf', 'date' => '2026-12-19', 'exact' => false, 'label' => 'Vendor']]);
    expect(json_encode($features))->not->toContain('Vendor', 'Private', 'secret')->and($features[0]['shared_words'])->toBe(2);
});
test('disallow outsiders and invalid account context', function () {
    $this->getJson($this->url.'?account=77')->assertNotFound();
    $member = User::factory()->create(['role' => 'user']);
    $member->companies()->attach($this->company);
    Sanctum::actingAs($member, ['*']);
    $this->getJson($this->url)->assertForbidden();
    $this->postJson($this->url.'/accounts', ['name' => 'Bad'])->assertForbidden();
});
test('AI may only suggest a supported local candidate', function () {
    $features = [['same_reference' => false, 'shared_words' => 1], ['same_reference' => false, 'shared_words' => 0]];
    $docs = [['key' => 'expense-1-2'], ['key' => 'bill-3-4']];
    foreach (['0', '2', '3', '1 and 2', '<script>', '-1'] as $raw) {
        expect(Receipts::validatedChoice($raw, $features, $docs))->toBeNull();
    }
    expect(Receipts::validatedChoice('1', $features, $docs))->toBe('expense-1-2');
});
test('reject malformed CSV and invalid currency, preserve multiline references', function () {
    $parse = fn ($s) => Statement::read(['booked_eur' => true, 'csv' => base64_encode("Datum;Betrag;Währung;Verwendungszweck\n31.12.2026;-1,25;".$s)], null);
    expect(fn () => $parse('EUR;"open'))->toThrow(HttpException::class);
    expect($parse('EU;test')['errors'])->toHaveCount(1);
    expect($parse("EUR;\"eins\nzwei\"")['rows'][0]['reference'])->toBe("eins\nzwei");
});
test('cannot suppress pending status and repeat mapping is deterministic', function () {
    $a = $this->postJson($this->url.'/accounts', ['name' => 'Profil'])->assertOk()->json('a');
    $url = $this->url.'/'.$a;
    $this->postJson($url.'/preview', $this->csv + ['booked_eur' => true, 'map' => ['status' => null]])->assertOk()->assertJsonCount(1, 'errors');
    $input = ['csv' => base64_encode("D;W;R\n30.12.2026;24,15;RE-111"), 'map' => ['amount' => 1, 'date' => 0, 'reference' => 2], 'booked_eur' => true];
    $p = $this->postJson($url.'/preview', $input)->assertOk()->json();
    $input['map'] = array_reverse($input['map'], true);
    $this->postJson($url.'/import', $input + ['review' => $p['review']])->assertOk()->assertJsonPath('added', 1);
    $this->postJson($url.'/preview', ['csv' => base64_encode("D;W;R\n31.12.2026;-3,14;RE-112"), 'booked_eur' => true])->assertOk()->assertJsonPath('rows.0.cents', -314);
});
test('GLS CAMT 08 account binding, reversals, grouped entries and repeat import', function () {
    $a = $this->postJson($this->url.'/accounts', ['name' => 'GLS'])->assertOk()->json('a');
    $url = $this->url.'/'.$a;
    $xml = <<<'XML'
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:camt.053.001.08"><BkToCstmrStmt><Stmt><Acct><Id><IBAN>DE00000000000000000001</IBAN></Id></Acct>
<Ntry><Amt Ccy="EUR">12.34</Amt><CdtDbtInd>DBIT</CdtDbtInd><Sts><Cd>BOOK</Cd></Sts><BookgDt><Dt>2026-02-01</Dt></BookgDt><AcctSvcrRef>ref1</AcctSvcrRef><NtryDtls><TxDtls><RltdPties><Cdtr><Pty><Nm>Beispiel</Nm></Pty></Cdtr></RltdPties><RmtInf><Ustrd>EXP-12</Ustrd><Ustrd>Feb</Ustrd></RmtInf></TxDtls></NtryDtls></Ntry>
<Ntry><Amt Ccy="EUR">12.34</Amt><CdtDbtInd>CRDT</CdtDbtInd><RvslInd>true</RvslInd><Sts><Cd>BOOK</Cd></Sts><BookgDt><Dt>2026-02-02</Dt></BookgDt></Ntry>
<Ntry><Amt Ccy="EUR">201.20</Amt><CdtDbtInd>CRDT</CdtDbtInd><Sts><Cd>BOOK</Cd></Sts><BookgDt><Dt>2026-02-02</Dt></BookgDt><NtryDtls><TxDtls/><TxDtls/></NtryDtls></Ntry>
</Stmt></BkToCstmrStmt></Document>
XML;
    $input = ['camt' => base64_encode($xml)];
    $p = $this->postJson($url.'/preview', $input)->assertOk()->assertJsonPath('rows.0.cents', -1234)->assertJsonPath('rows.0.reference', 'EXP-12 Feb')->assertJsonPath('rows.0.payer', 'Beispiel')->assertJsonPath('rows.1.hold', 'Storno')->assertJsonPath('rows.2.hold', 'Sammelbuchung')->json();
    $this->postJson($url.'/import', $input + ['review' => $p['review']])->assertOk()->assertJsonPath('added', 3);
    $this->postJson($url.'/preview', $input)->assertOk()->assertJsonPath('added', 0);
    $this->postJson($url.'/preview', ['camt' => base64_encode(str_replace('00001<', '00002<', $xml))])->assertStatus(409);
    $this->postJson($url.'/preview', ['camt' => base64_encode('<!DOCTYPE Document>'.$xml)])->assertStatus(422);
    $this->postJson($this->url.'/accounts', ['name' => 'Second'])->assertOk();
    $second = DB::table('br_accounts')->where('name', 'Second')->value('id');
    $this->postJson($this->url.'/'.$second.'/preview', $input)->assertStatus(409);
    $old = str_replace(['001.08', '<Cd>BOOK</Cd>'], ['001.02', 'BOOK'], $xml);
    expect(Statement::read(['camt' => base64_encode($old)], null)['rows'][0]['cents'])->toBe(-1234);
});
test('Qonto v2 reads scoped pages again on confirmation, ignores local card currency and rejects drift', function () {
    $a = $this->postJson($this->url.'/accounts', ['name' => 'Qonto'])->assertOk()->json('a');
    $url = $this->url.'/'.$a;
    $input = ['qonto' => ['from' => '2026-05-01', 'to' => '2026-05-31']];
    $this->postJson($url.'/preview', $input)->assertStatus(422);
    $prefix = 'BANK_QONTO_'.$this->company.'_'.$a.'_';
    $env = Env::getRepository();
    $env->set($prefix.'ACCOUNT_ID', 'demo-id');
    $env->set($prefix.'AUTHORIZATION', 'Bearer fake-test');
    try {
        $drift = false;
        Http::fake(function ($req) use (&$drift) {
            $page = (int) $req['page'];
            expect($req->method())->toBe('GET')->and($req->url())->toStartWith('https://thirdparty.qonto.com/v2/transactions?')->and($req['bank_account_id'])->toBe('demo-id')->and($req->hasHeader('Authorization', 'Bearer fake-test'))->toBeTrue();

            return Http::response(['transactions' => [['bank_account_id' => 'demo-id', 'id' => 'entry-'.$page, 'status' => 'completed', 'side' => $page === 1 ? 'debit' : 'credit', 'currency' => 'EUR', 'amount_cents' => $drift ? 175 : 174, 'local_currency' => 'USD', 'local_amount_cents' => 200, 'settled_at' => '2026-04-30T22:30:00.000Z', 'reference' => 'test-'.$page]], 'meta' => ['current_page' => $page, 'next_page' => $page === 1 ? 2 : null, 'total_count' => 2]]);
        });
        $this->getJson($this->url)->assertJsonPath('rights.qonto', true);
        $p = $this->postJson($url.'/preview', $input)->assertOk()->assertJsonPath('rows.0.day', '2026-05-01')->assertJsonPath('rows.0.cents', -174)->assertJsonPath('rows.1.cents', 174)->json();
        $drift = true;
        $this->postJson($url.'/import', $input + ['review' => $p['review']])->assertStatus(409);
        $drift = false;
        $this->postJson($url.'/import', $input + ['review' => $p['review']])->assertOk()->assertJsonPath('added', 2);
        $this->postJson($url.'/preview', $input)->assertJsonPath('added', 0);
        $this->postJson($url.'/preview', ['qonto' => ['from' => '2026-01-01', 'to' => '2026-05-31']])->assertStatus(422);
    } finally {
        $env->clear($prefix.'ACCOUNT_ID');
        $env->clear($prefix.'AUTHORIZATION');
    }
});
test('GLS CSV prioritizes remittance over booking type and preserves counterparty', function () {
    $data = "Bezeichnung Auftragskonto;Buchungstag;Valutadatum;Name des Zahlungsbeteiligten;Buchungstext;Verwendungszweck;Betrag;Währung\r\nGiro;31.12.2026;30.12.2026;Beispiel;Gutschrift;RE-111;1.234,56;EUR";
    $p = Statement::read(['csv' => base64_encode(mb_convert_encoding($data, 'Windows-1252', 'UTF-8')), 'booked_eur' => true], null);
    expect($p['rows'][0])->toMatchArray(['day' => '2026-12-31', 'payer' => 'Beispiel', 'reference' => 'RE-111', 'cents' => 123456]);
});
test('empty Qonto statement and interrupted pagination cannot create bookings', function () {
    $a = $this->postJson($this->url.'/accounts', ['name' => 'Testbank'])->assertOk()->json('a');
    $prefix = 'BANK_QONTO_'.$this->company.'_'.$a.'_';
    $env = Env::getRepository();
    $env->set($prefix.'ACCOUNT_ID', 'demo-id');
    $env->set($prefix.'AUTHORIZATION', 'Bearer fake-test');
    try {
        Http::fakeSequence()->push(['transactions' => [], 'meta' => ['current_page' => 1, 'total_count' => 0, 'next_page' => null]])->push(['transactions' => [], 'meta' => ['current_page' => 1, 'total_count' => 2, 'next_page' => null]])->push([], 302, ['Location' => 'https://example.invalid/']);
        $input = ['qonto' => ['from' => '2026-12-01', 'to' => '2026-12-31']];
        $url = $this->url.'/'.$a.'/preview';
        $this->postJson($url, $input)->assertOk()->assertJsonPath('added', 0);
        $this->postJson($url, $input)->assertStatus(409);
        $this->postJson($url, $input)->assertStatus(502);
        expect(DB::table('br_entries')->count())->toBe(0);
    } finally {
        $env->clear($prefix.'ACCOUNT_ID');
        $env->clear($prefix.'AUTHORIZATION');
    }
});
test('conflicting identifiers inside one statement are rejected atomically', function () {
    $a = $this->postJson($this->url.'/accounts', ['name' => 'Conflict'])->json('a');
    $url = $this->url.'/'.$a;
    $in = ['csv' => base64_encode("Datum;Betrag;ID\n31.12.2026;1;abc\n31.12.2026;2;abc"), 'booked_eur' => true];
    $p = $this->postJson($url.'/preview', $in)->assertOk()->assertJsonCount(1, 'errors')->json();
    $this->postJson($url.'/import', $in + ['review' => $p['review']])->assertStatus(409);
    expect(DB::table('br_entries')->count())->toBe(0);
});
test('one thousand unmatched debits have bounded query count and stable pagination', function () {
    $a = $this->postJson($this->url.'/accounts', ['name' => 'Scale'])->json('a');
    $url = $this->url.'/'.$a;
    $lines = "Datum;Betrag;ID;Verwendungszweck\n";
    for ($i = 1; $i <= 1000; $i++) {
        $lines .= '31.12.2026;-'.(70000 + $i).";id-$i;Beleg-$i\n";
    }
    $in = ['csv' => base64_encode($lines), 'booked_eur' => true];
    $count = 0;
    DB::listen(function () use (&$count) {
        $count++;
    });
    $start = microtime(true);
    $p = $this->postJson($url.'/preview', $in)->assertOk()->assertJsonPath('added', 1000)->json('review');
    $this->postJson($url.'/import', $in + ['review' => $p])->assertOk()->assertJsonPath('added', 1000);
    fprintf(STDERR, "\nScale: %d queries, %.2fs, peak %.1f MiB\n", $count, microtime(true) - $start, memory_get_peak_usage(true) / 1048576);
    expect($count)->toBeLessThan(200);
    $this->getJson($this->url.'?page=100')->assertOk()->assertJsonPath('page', 20)->assertJsonCount(50, 'rows');
});
test('dense equal amount candidates reuse queries but recompute references', function () {
    Storage::fake('local');
    $currency = Currency::where('code', 'EUR')->value('id');
    for ($i = 0; $i < 12; $i++) {
        $expense = Expense::factory()->create(['company_id' => $this->company, 'expense_number' => 'EXP-'.(100 + $i), 'currency_id' => $currency, 'expense_date' => '2026-12-29', 'amount' => 12345]);
        $expense->addMediaFromString('fixture')->usingFileName('demo.pdf')->toMediaCollection('receipts');
    }
    $a = $this->postJson($this->url.'/accounts', ['name' => 'Dense'])->json('a');
    $url = $this->url.'/'.$a;
    $lines = "Datum;Betrag;ID;Verwendungszweck\n";
    for ($i = 0; $i < 1000; $i++) {
        $lines .= "31.12.2026;-123,45;id-$i;EXP-".(100 + min($i, 11))." Text $i\n";
    }
    $in = ['csv' => base64_encode($lines), 'booked_eur' => true];
    $count = 0;
    DB::listen(function () use (&$count) {
        $count++;
    });
    $p = $this->postJson($url.'/preview', $in)->assertOk()->assertJsonPath('rows.0.documentLabel', 'EXP-100 · demo.pdf')->assertJsonPath('rows.1.documentLabel', 'EXP-101 · demo.pdf')->assertJsonPath('rows.11.document', null)->json('review');
    $this->postJson($url.'/import', $in + ['review' => $p])->assertOk()->assertJsonPath('added', 1000);
    fprintf(STDERR, "\nDense: %d queries, peak %.1f MiB\n", $count, memory_get_peak_usage(true) / 1048576);
    expect($count)->toBeLessThan(250);
    expect(DB::table('br_entries')->whereNotNull('document')->count())->toBe(11);
});
test('large invoice index retains boundaries, repeated mentions, special formats and ambiguity', function () {
    $choices = [['id' => 0, 'number' => 'INV/2026.1', 'due' => 500]];
    for ($i = 1; $i <= 10000; $i++) {
        $choices[] = ['id' => $i, 'number' => 'RE-'.$i, 'due' => 500];
    }
    $index = new InvoiceIndex($choices);
    $suggest = fn ($s) => $index->suggest(['cents' => 500, 'reference' => $s]);
    expect($suggest('re-10 RE-10')['suggestion'])->toBe(10);
    expect($suggest('RE-10001')['suggestion'])->toBeNull();
    expect($suggest('RE-1 RE-2')['suggestion'])->toBeNull();
    expect($suggest('INV/2026.1')['suggestion'])->toBe(0);
    expect($suggest('payment')['alternatives'])->toHaveCount(10);
    for ($i = 1; $i <= 1000; $i++) {
        if ($suggest("RE-$i")['suggestion'] !== $i) {
            throw new RuntimeException('Reference mismatch');
        }
    }
});
test('receipt review ranks only unassigned files, exposes no raw data and requires confirmation', function () {
    Storage::fake('local');
    $currency = Currency::where('code', 'EUR')->value('id');
    foreach (['Nordwind', 'Kopierraum'] as $i => $name) {
        $expense = Expense::factory()->create(['company_id' => $this->company, 'expense_number' => 'EXP-'.(301 + $i), 'currency_id' => $currency, 'amount' => 4100, 'expense_date' => '2026-12-01', 'notes' => $name]);
        $expense->addMediaFromString('%PDF-1.4 fixture')->usingFileName('private-'.$i.'.pdf')->toMediaCollection('receipts');
    }
    $user = User::findOrFail(1);
    BouncerFacade::allow($user)->to('bank-reconciliation:ai');
    BouncerFacade::refreshFor($user);
    $fake = new class extends ReceiptAdvisor
    {
        public array $features = [];

        public int $company = 0;

        public function status(int $company): string
        {
            return 'ready';
        }

        public function choose(int $company, array $features): string
        {
            $this->features = $features;
            $this->company = $company;
            foreach ($features as $item) {
                if ($item['shared_words'] > 0) {
                    return (string) $item['index'];
                }
            }

            return '0';
        }
    };
    app()->instance(ReceiptAdvisor::class, $fake);
    $account = $this->postJson($this->url.'/accounts', ['name' => 'Review'])->json('a');
    $url = $this->url.'/'.$account;
    $in = ['csv' => base64_encode("Datum;Betrag;Name;Verwendungszweck\n12.12.2026;-41,00;Nordwind;Testwort\n11.12.2026;-41,00;Beispiel;Zweck"), 'booked_eur' => true];
    $p = $this->postJson($url.'/preview', $in)->assertOk()->json();
    $this->postJson($url.'/import', $in + ['review' => $p['review']])->assertOk();
    $rows = $this->getJson($this->url.'?filter=receipts')->assertOk()->assertJsonPath('rights.ai', true)->json('rows');
    $target = $url.'/entries/'.$rows[0]['id'];
    $key = collect($rows[0]['docs'])->firstWhere('label', 'Nordwind')['key'];
    $this->postJson($target.'/ai', [])->assertOk()->assertJsonPath('suggestion', $key);
    expect($fake->company)->toBe($this->company);
    expect(json_encode($fake->features))->not->toContain('Nordwind', 'Kopierraum', 'Testwort', 'private', '4100');
    expect(DB::table('br_entries')->whereNotNull('document')->count())->toBe(0);
    $this->postJson($target, ['action' => 'link', 'document' => $key])->assertOk();
    $this->getJson($this->url.'?filter=receipts')->assertJsonPath('total', 1)->assertJsonCount(1, 'rows.0.docs')->assertJsonPath('rows.0.docs.0.label', 'Kopierraum');
    $this->getJson($this->url.'?filter=linked')->assertJsonPath('rows.0.docs.0.key', $key);
});
test('scoped API token cannot inherit unrelated owner privileges', function () {
    $user = User::findOrFail(1);
    Sanctum::actingAs($user, ['bank-reconciliation:view']);
    $this->getJson($this->url)->assertOk()->assertJsonPath('rights.import', false)->assertJsonPath('rights.book', false);
    $this->postJson($this->url.'/accounts', ['name' => 'Not permitted'])->assertForbidden();
    expect(DB::table('br_accounts')->count())->toBe(0);
});
test('partial allocation and stale retries preserve the actual open balance', function () {
    $eur = Currency::where('code', 'EUR')->firstOrFail();
    CompanySetting::setSettings(['currency' => (string) $eur->id], $this->company);
    $invoice = Invoice::factory()->create(['invoice_number' => 'RE-8745', 'company_id' => $this->company, 'status' => 'SENT', 'paid_status' => 'UNPAID', 'total' => 130000, 'due_amount' => 130000, 'currency_id' => $eur->id, 'type' => 'INVOICE', 'invoice_date' => '2026-12-01']);
    $invoice->customer->forceFill(['currency_id' => $eur->id, 'company_id' => $this->company])->save();
    $a = $this->postJson($this->url.'/accounts', ['name' => 'Part'])->json('a');
    $url = $this->url.'/'.$a;
    $p = $this->postJson($url.'/preview', $this->csv)->assertOk()->assertJsonPath('rows.0.why', 'Mögliche Teilzahlung')->json();
    $this->postJson($url.'/import', $this->csv + ['review' => ['bad']])->assertStatus(409);
    $this->postJson($url.'/import', $this->csv + ['review' => $p['review']])->assertOk();
    $data = $this->getJson($this->url)->json();
    $choice = collect($data['choices'])->firstWhere('id', $invoice->id);
    $target = $url.'/entries/'.$data['rows'][0]['id'];
    $payload = ['action' => 'book', 'invoice' => $invoice->id, 'revision' => $choice['revision']];
    $this->postJson($target, $payload)->assertOk();
    $this->postJson($target, $payload)->assertStatus(409);
    expect((int) $invoice->fresh()->due_amount)->toBe(6544);
    $wrong = ['csv' => base64_encode(str_replace('Test GmbH', 'Other GmbH', base64_decode($this->csv['csv'])))];
    $this->postJson($url.'/preview', $wrong)->assertOk()->assertJsonCount(1, 'errors');
});

test('missing optional assistant does not block banking or contact providers', function () {
    $user = User::findOrFail(1);
    BouncerFacade::allow($user)->to('bank-reconciliation:ai');
    BouncerFacade::refreshFor($user);
    Sanctum::actingAs($user, ['*']);
    $this->getJson($this->url)->assertOk()->assertJsonPath('rights.ai', false)->assertJsonPath('aiStatus', 'missing');
    Sanctum::actingAs($user, ['bank-reconciliation:view']);
    $this->getJson($this->url)->assertOk()->assertJsonPath('rights.ai', false)->assertJsonPath('aiStatus', null);
    Http::assertNothingSent();
});
