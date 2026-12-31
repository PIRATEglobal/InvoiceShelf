<?php

use App\Domains\Accounts\Models\CompanySetting;
use App\Domains\Accounts\Models\User;
use App\Domains\Money\Models\Currency;
use App\Domains\Purchases\Models\Expense;
use App\Domains\Sales\Models\Invoice;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use InvoiceShelf\Modules\Registry;
use Laravel\Sanctum\Sanctum;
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
        (require glob(base_path('Modules/BankReconciliation/database/migrations/*.php'))[0])->up();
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
    $this->postJson($decide, ['action' => 'unlink'])->assertOk();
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
