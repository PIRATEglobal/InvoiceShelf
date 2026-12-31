<?php

use App\Domains\Accounts\Models\CompanySetting;
use App\Domains\Accounts\Models\User;
use App\Domains\Contacts\Models\Country;
use App\Domains\Contacts\Models\Customer;
use App\Domains\Sales\Application\InvoiceService;
use App\Domains\Sales\Application\RecurringInvoiceService;
use App\Domains\Sales\Models\Invoice;
use App\Domains\Sales\Models\RecurringInvoice;
use App\Platform\Modules\Runtime\ModuleAssetVersion;
use App\Platform\Operations\Installation\Application\InstallationState;
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use InvoiceShelf\Modules\Manifest\ModuleManifest;
use InvoiceShelf\Modules\Registry;
use Modules\TemplateRuntime\PublishedInvoice;
use Nwidart\Modules\Facades\Module;
use Silber\Bouncer\BouncerFacade;
use Tests\Support\InvoiceDocumentScenario;
use Tests\Support\McpTesting;

test('the installed studio survives host reconciliation and exposes its routes, owner rights and frontend', function () {
    expect(is_file(base_path('probe-temporary-checkout')))->toBeTrue();
    InstallationState::setCurrentVersion();
    foreach (['TemplateRuntime', 'TemplateEditor'] as $name) {
        $manifest = ModuleManifest::fromArray(json_decode(file_get_contents(base_path("Modules/$name/module.json")), true));
        expect($manifest->name)->toBe($name);
        expect(Artisan::call('install:module', ['module' => $name, 'version' => $manifest->version]))->toBe(0, Artisan::output());
    }
    expect(Schema::hasTable('studio_draft_revisions'))->toBeTrue();
    expect(Artisan::call('modules:reconcile'))->toBe(0);
    foreach (['TemplateRuntime', 'TemplateEditor'] as $name) {
        expect(Module::findOrFail($name)->isEnabled())->toBeTrue(Artisan::output());
    }
    // Installer started Artisan before registering the new module. Rebuild the
    // console application so its normal starting callbacks discover new commands.
    app(Kernel::class)->setArtisan(null);
    expect(Artisan::call('studio:check'))->toBe(0, Artisan::output());
    $company = $this->company->id;
    BouncerFacade::scope()->to($company);
    BouncerFacade::allow(auth()->user())->to('e-invoicing:manage-settings');
    $this->company->forceFill(['name' => 'Acme Inc'])->save();
    $this->company->address()->create(['customer_id' => Customer::factory()->create(['company_id' => $company])->id, 'address_street_1' => 'Wrong recipient']);
    $this->getJson("/api/v1/template-editor/profile/$company")->assertOk()->assertDontSee('Wrong recipient');
    $this->company->address()->updateOrCreate(['customer_id' => null], ['address_street_1' => '1180 Market Street', 'city' => 'San Francisco', 'zip' => '94102']);
    $logo = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
    $this->company->addMediaFromString(base64_decode($logo))->usingFileName('logo.png')->toMediaCollection('logo');
    $this->getJson("/api/v1/template-editor/profile/$company")->assertOk()
        ->assertJsonPath('street', '1180 Market Street')->assertJsonPath('draftsAvailable', true)->assertJsonPath('canEditDrafts', true);
    $this->getJson("/api/v1/template-editor/drafts/$company")->assertOk()->assertJsonCount(0, 'drafts');
    $asset = Registry::scriptFor('template-editor');
    $url = '/modules/scripts/template-editor?v='.ModuleAssetVersion::forPath($asset);
    $this->get($url)->assertOk()->assertHeader('Content-Type', 'application/javascript');
    expect($this->get($url)->getContent() === file_get_contents($asset))->toBeTrue();
    if (is_file(__DIR__.'/InstalledBridge.php')) {
        require_once __DIR__.'/InstalledBridge.php';
        $this->company->forceFill(['vat_id' => 'DE123456789'])->save();
        $this->company->address()->whereNull('customer_id')->update(['country_id' => Country::where('code', 'DE')->firstOrFail()->id]);
        BouncerFacade::scope()->to($company);
        BouncerFacade::allow(auth()->user())->to('e-invoicing:manage-settings');
        CompanySetting::setSettings(['module.e-invoicing.iban' => 'DE02120300000000202051'], $company);
        $this->getJson("/api/v1/template-editor/profile/$company")->assertJsonPath('canPublish', true);
        runStudioBrowser($this, $company, $url);
        $this->assertDatabaseCount('studio_draft_revisions', 2);
        $this->assertDatabaseCount('studio_releases', 1);
    }
});

test('release approval pins the reviewed company revision and rejects replay and stale grants', function () {
    InstallationState::setCurrentVersion();
    foreach (['TemplateRuntime', 'TemplateEditor'] as $name) {
        $manifest = ModuleManifest::fromArray(json_decode(file_get_contents(base_path("Modules/$name/module.json")), true));
        expect(Artisan::call('install:module', ['module' => $name, 'version' => $manifest->version]))->toBe(0);
    }
    $company = $this->company->id;
    BouncerFacade::scope()->to($company);
    BouncerFacade::allow(auth()->user())->to('e-invoicing:manage-settings');
    Storage::disk('pdf_templates')->delete('invoice/studio.blade.php');
    app('view')->getFinder()->flush();
    $invoice = InvoiceDocumentScenario::seed($this->company);
    $invoice->forceFill(['status' => 'DRAFT', 'sent' => false])->save();
    CompanySetting::setSettings(['module.e-invoicing.iban' => 'DE02120300000000202051'], $company);
    $draft = (string) Str::uuid();
    $base = "/api/v1/template-editor/releases/$company";
    $url = "$base/$draft/1";
    $body = (array) json_decode(file_get_contents(__DIR__.'/draft.json'));
    $body['design']->layout = 'Pur';
    $body['design']->language = 'en';
    $this->postJson("/api/v1/template-editor/drafts/$company/$draft/0", $body)->assertCreated();
    $grant = $this->postJson("$url/review")->assertOk()->json('ticket');
    $args = ['ticket' => $grant, 'confirm' => true];
    $this->postJson("$url/publish", ['ticket' => $grant])->assertStatus(422);
    $this->postJson("$url/publish", ['ticket' => 'bad', 'confirm' => true])->assertForbidden();
    $this->travel(11)->minutes();
    $this->postJson("$url/publish", $args)->assertForbidden();
    $this->travelBack();
    $this->company->refresh()->forceFill(['name' => 'New seller'])->save();
    $this->postJson("$url/publish", $args)->assertForbidden();
    $args['ticket'] = $this->postJson("$url/review")->assertOk()->json('ticket');
    $id = $this->postJson("$url/publish", $args)->assertCreated()->json('release');
    $this->postJson("$url/publish", $args)->assertStatus(409);
    $this->getJson("$base/$draft/targets")->assertOk()->assertJsonPath('release', $id);
    $bind = "$base/$id/bind/invoice/$invoice->id";
    $this->postJson($bind, ['confirm' => true, 'previous' => 0])->assertOk();
    $this->postJson($bind, ['confirm' => true, 'previous' => 0])->assertStatus(409);
    $body['design']->color = '#eeeeee';
    $this->postJson("/api/v1/template-editor/drafts/$company/$draft/1", $body)->assertCreated();
    $this->postJson("$url/review")->assertStatus(409);
    expect(PublishedInvoice::read($invoice)->revision)->toBe(1);
    request()->query->set('preview', '1');
    $html = $invoice->fresh()->getPDFData()->render();
    expect($html)->toContain('Invoice', 'New seller', 'Muster GmbH', 'INV-000042', 'Consulting', 'DE02120300000000202051')->not->toContain('RE-001');
    request()->query->remove('preview');
    expect($invoice->fresh()->getPDFData()->output())->toStartWith('%PDF');
    $series = RecurringInvoice::factory()->create([
        'company_id' => $company, 'customer_id' => $invoice->customer_id, 'currency_id' => $invoice->customer->currency_id,
        'starts_at' => now()->subDay(), 'limit_by' => 'NONE', 'template_name' => 'invoice1', 'send_automatically' => false,
    ]);
    $this->postJson("$base/$id/bind/series/$series->id", ['confirm' => true, 'previous' => 0])->assertOk();
    $second = "$base/$draft/2";
    $grant = $this->postJson("$second/review")->assertOk()->json('ticket');
    $this->postJson("$second/publish", ['ticket' => $grant, 'confirm' => true])->assertStatus(422);
    $this->postJson("$second/publish", ['ticket' => $grant, 'confirm' => true, 'acknowledged' => ['low_contrast']])->assertCreated();
    app(RecurringInvoiceService::class)->generateInvoice($series->fresh());
    $copy = app(InvoiceService::class)->clone($invoice->fresh());
    expect(PublishedInvoice::read($copy)->revision)->toBe(2);
    $new = Invoice::where('recurring_invoice_id', $series->id)->sole();
    expect(PublishedInvoice::read($new)->revision)->toBe(2)
        ->and(PublishedInvoice::read($invoice)->revision)->toBe(1)
        ->and($new->status)->toBe('DRAFT');
    $user = User::findOrFail(1);
    McpTesting::enable();
    $token = McpTesting::connect($this, $user, $company, 'read')['tokens']['access_token'];
    $tools = fn ($token) => collect(McpTesting::rpc($this, $token, 'tools/list')->assertOk()->json('result.tools'))->pluck('name');
    expect($tools($token))->toContain('get_template_drafts')->not->toContain('save_template_draft');
    McpTesting::rpc($this, $token, 'tools/call', ['name' => 'get_template_drafts', 'arguments' => ['draft_id' => $draft, 'revision' => 2]])->assertOk()->assertJsonPath('result.structuredContent.revision', 2);
    $token = McpTesting::connect($this, $user, $company)['tokens']['access_token'];
    expect($tools($token))->toContain('save_template_draft')->not->toContain('publish_template');
    McpTesting::rpc($this, $token, 'tools/call', ['name' => 'save_template_draft', 'arguments' => ['draft_id' => $draft, 'expected_revision' => 2, 'package_json' => json_encode($body)]])->assertOk()->assertJsonPath('result.structuredContent.revision', 3);
    $this->assertDatabaseCount('studio_releases', 2);
    // Published output remains available after the editing module is disabled.
    Module::findOrFail('TemplateEditor')->disable();
    $item = $invoice->items()->firstOrFail();
    $invoice->items()->delete();
    for ($i = 1; $i <= 100; $i++) {
        $row = $item->replicate();
        $row->forceFill(['name' => sprintf('Zeile-%03d', $i), 'description' => 'Test', 'price' => 250, 'quantity' => 1, 'total' => 250, 'unit_name' => null])->save();
    }
    $invoice->forceFill(['notes' => null, 'due_date' => '2027-01-31'])->save();
    $bytes = $invoice->fresh()->getPDFData()->output();
    expect($bytes)->toStartWith('%PDF');
    file_put_contents(base_path('published.pdf'), $bytes);
    Mail::assertNothingSent();
});
