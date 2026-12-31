<?php

use App\Domains\Accounts\Models\Company;
use App\Domains\Accounts\Models\CompanySetting;
use App\Domains\Accounts\Models\User;
use App\Domains\Contacts\Models\Customer;
use App\Domains\Money\Models\Currency;
use App\Domains\Sales\Application\InvoiceService;
use App\Domains\Sales\Application\RecurringInvoiceService;
use App\Domains\Sales\Contracts\InvoiceEmailSender;
use App\Domains\Sales\Mail\SendInvoiceMail;
use App\Domains\Sales\Models\Invoice;
use App\Domains\Sales\Models\RecurringInvoice;
use App\Platform\Mcp\Http\Middleware\BindMcpConnection;
use App\Platform\Mcp\McpContext;
use App\Platform\Mcp\Servers\InvoiceShelfServer;
use App\Platform\Mcp\Tools\McpTool;
use App\Platform\Operations\Models\Setting;
use App\Platform\Pdf\Rendering\PdfTemplateUtils;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Http\Request;
use Illuminate\Mail\Markdown;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use InvoiceShelf\Modules\Contracts\Host\ModuleAuthorization;
use InvoiceShelf\Modules\Contracts\Host\SettingsStore;
use InvoiceShelf\Modules\Registry;
use Laravel\Mcp\Facades\Mcp;
use Laravel\Mcp\Response;
use Laravel\Mcp\ResponseFactory;
use Laravel\Mcp\Server;
use Laravel\Mcp\Server\Attributes\Description;
use Laravel\Mcp\Server\Attributes\Name;
use Laravel\Mcp\Server\Tools\Annotations\IsDestructive;
use Laravel\Mcp\Server\Tools\Annotations\IsIdempotent;
use Laravel\Mcp\Server\Tools\Annotations\IsOpenWorld;
use Laravel\Mcp\Server\Tools\Annotations\IsReadOnly;
use Laravel\Sanctum\Sanctum;
use Modules\TemplateEditor\Runtime\RevisionProbe;
use Modules\TemplateRuntime\ReviewedSender;
use Nwidart\Modules\Facades\Module;
use Silber\Bouncer\BouncerFacade;
use Tests\Support\McpTesting;

beforeEach(function () {
    expect(config('database.connections.sqlite.database'))->toBe(':memory:');
    Mail::fake();
    Http::preventStrayRequests();
    Storage::fake('public');
    foreach (['DatabaseSeeder', 'DemoSeeder'] as $class) {
        Artisan::call('db:seed', ['--class' => $class, '--force' => true]);
    }
    $user = User::findOrFail(1);
    $this->company = $user->companies()->firstOrFail();
    Sanctum::actingAs($user, ['*']);
    $this->withHeaders(['company' => $this->company->id]);
});

afterEach(function () {
    Mail::assertNothingSent();
    Mail::assertNothingQueued();
    Registry::flush();
});

test('studio reads only active company branding and separately authorized payment data', function () {
    $module = Module::findOrFail('TemplateEditor');
    $module->enable();
    $module->register();
    $module->boot();
    $company = $this->company;
    $member = User::factory()->create(['role' => 'user']);
    $member->companies()->attach($company->id);
    Sanctum::actingAs($member, ['*']);
    $url = '/api/v1/template-editor/profile/'.$company->id;
    $this->getJson($url)->assertForbidden();
    BouncerFacade::scope()->to($company->id);
    BouncerFacade::allow($member)->to('template-editor:view');
    BouncerFacade::refreshFor($member);
    expect(app(ModuleAuthorization::class)->allows($member->id, $company->id, 'template-editor:view'))->toBeTrue();
    $store = app(SettingsStore::class);
    $store->putCompany($company->id, 'module.e-invoicing.iban', 'DE00TEST');
    $this->getJson($url)->assertOk()->assertJsonPath('name', $company->name)->assertJsonPath('iban', null)->assertDontSee('DE00TEST');
    $logo = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
    $company->addMediaFromString(base64_decode($logo))->usingFileName('logo.png')->toMediaCollection('logo');
    BouncerFacade::allow($member)->to('e-invoicing:manage-settings');
    BouncerFacade::refreshFor($member);
    $this->getJson($url)->assertOk()->assertJsonPath('logo', 'data:image/png;base64,'.$logo)->assertJsonPath('iban', 'DE00TEST')->assertJsonMissingPath('logo_path');
    $path = $company->getFirstMedia('logo')->getPathRelativeToRoot();
    Storage::disk('public')->put($path, 'not an image');
    $this->getJson($url)->assertOk()->assertJsonPath('logo', null)->assertJsonPath('logoUnavailable', true);
    Storage::disk('public')->delete($path);
    $this->getJson($url)->assertOk()->assertJsonPath('logoUnavailable', true);
    $this->getJson('/api/v1/template-editor/profile/'.Company::factory()->create()->id)->assertForbidden();
});

test('the module loader boots a company menu and local script', function () {
    $module = Module::findOrFail('TemplateEditor');
    $module->enable();
    $module->register();
    $module->boot();
    $menu = collect($this->getJson('/api/v1/bootstrap')->assertOk()->json('main_menu'));
    expect($menu->firstWhere('name', 'module-template-editor')['link'])->toBe('/admin/modules/template-editor')
        ->and(Registry::allScripts())->toHaveKey('template-editor');
});

test('a neutral PDF entry renders a matching revision without a running editor', function () {
    expect(Module::findOrFail('TemplateEditor')->isEnabled())->toBeFalse();
    $disk = Storage::disk('pdf_templates');
    $disk->put('invoice/studio.blade.php', file_get_contents(base_path('Modules/TemplateEditor/resources/studio.blade.php')));
    $invoice = Invoice::factory()->hasItems(1)->create(['company_id' => $this->company->id, 'template_name' => 'studio']);
    $path = "studio/{$invoice->company_id}/{$invoice->id}.json";
    $other = Company::factory()->create();
    $snapshot = ['schema' => 1, 'company' => $invoice->company_id, 'invoice' => $invoice->id, 'revision' => 7, 'heading' => 'Studio A'];
    $disk->put($path, json_encode($snapshot));
    $disk->put("studio/{$other->id}/{$invoice->id}.json", json_encode(['heading' => 'Private B']));
    expect(PdfTemplateUtils::findFormattedTemplate('invoice', 'studio', '')['custom'])->toBeTrue();
    $url = "/invoices/pdf/{$invoice->unique_hash}";
    $this->get($url.'?preview')->assertOk()->assertSee('Studio A')->assertDontSee('Private B');
    $pdf = $this->get($url)->assertOk()->getContent();
    expect($pdf)->toStartWith('%PDF-');
    $disk->put($path, json_encode(array_replace($snapshot, ['company' => $other->id])));
    $this->get($url.'?preview')->assertStatus(409);
    $disk->delete($path);
    $this->get($url.'?preview')->assertStatus(409);
});

test('a native multipage proof uses invoice rows and the billing recipient with no browser or editor', function () {
    expect(Module::findOrFail('TemplateEditor')->isEnabled())->toBeFalse();
    $disk = Storage::disk('pdf_templates');
    $disk->put('invoice/studio.blade.php', file_get_contents(base_path('Modules/TemplateEditor/resources/studio.blade.php')));
    CompanySetting::setSettings(['language' => 'de', 'carbon_date_format' => 'd.m.Y'], $this->company->id);
    $currency = Currency::where('code', 'EUR')->firstOrFail();
    $this->company->forceFill(['name' => 'Musterstudio GmbH'])->save();
    $logo = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
    $this->company->addMediaFromString(base64_decode($logo))->usingFileName('logo.png')->toMediaCollection('logo');
    $invoice = Invoice::factory()->hasItems(100)->create(['currency_id' => $currency->id, 'invoice_date' => '2026-12-01', 'due_date' => '2026-12-15', 'total' => 100000, 'sub_total' => 100000, 'due_amount' => 100000, 'discount' => 0, 'discount_val' => 0, 'tax' => 0, 'company_id' => $this->company->id, 'template_name' => 'studio']);
    $invoice->customer->forceFill(['name' => 'Display alias', 'currency_id' => $currency->id])->save();
    $invoice->customer->billingAddress()->create(['type' => 'billing', 'name' => 'Fixture GmbH', 'address_street_1' => 'Testweg 4', 'city' => 'Bonn', 'zip' => '53111']);
    foreach ($invoice->items as $index => $item) {
        $item->forceFill(['name' => sprintf('Zeile-%03d', $index + 1), 'description' => 'Test', 'price' => 1000, 'quantity' => 1, 'total' => 1000])->save();
    }
    $design = json_decode(file_get_contents(__DIR__.'/draft.json'), true)['design'];
    $snapshot = ['schema' => 1, 'company' => $invoice->company_id, 'invoice' => $invoice->id, 'revision' => 3, 'heading' => 'Rechnung', 'design' => $design];
    $path = "studio/{$invoice->company_id}/{$invoice->id}.json";
    $disk->put($path, json_encode($snapshot));
    $url = "/invoices/pdf/{$invoice->unique_hash}";
    $html = $this->get($url.'?preview')->assertOk()->assertSee('Fixture GmbH')->assertDontSee('Display alias')->assertSee('private-thanks')->assertSee('data:image/png;base64,')->assertSee('Musterstudio GmbH')->getContent();
    foreach (range(1, 100) as $number) {
        expect(substr_count($html, sprintf('Zeile-%03d', $number)))->toBe(1);
    }
    $pdf = $this->get($url)->assertOk()->getContent();
    expect($pdf)->toStartWith('%PDF-');
    expect(preg_match_all('~/Type\s*/Page\b~', $pdf))->toBeGreaterThan(1);
    file_put_contents(base_path('native-browserless.pdf'), $pdf);
    file_put_contents(base_path('native-memory.txt'), (string) memory_get_peak_usage(true));
    $snapshot['design']['color'] = 'invalid';
    $disk->put($path, json_encode($snapshot));
    $this->get($url.'?preview')->assertStatus(409);
    gc_collect_cycles();
});

// Test-only container binding. The production module never replaces the host server.
#[Name('studio_probe')]
#[Description('Read the local test company identifier.')]
#[IsReadOnly]
#[IsIdempotent]
#[IsDestructive(false)]
#[IsOpenWorld(false)]
final class StudioProbeTool extends McpTool
{
    public function handle(McpContext $context): ResponseFactory
    {
        return Response::structured(['company' => $context->company->id]);
    }
}

final class StudioProbeServer extends InvoiceShelfServer
{
    protected function boot(): void
    {
        parent::boot();
        $this->tools[] = StudioProbeTool::class;
    }
}

test('the existing local MCP route can load an additive tool through a test binding', function () {
    $user = User::where('role', 'super admin')->firstOrFail();
    $company = $user->companies()->firstOrFail();
    McpTesting::enable();
    $token = McpTesting::connect($this, $user, $company->id, 'read')['tokens']['access_token'];
    $list = fn () => collect(McpTesting::rpc($this, $token, 'tools/list')->assertOk()->json('result.tools'))->pluck('name');
    $original = $list();
    expect($original)->toContain('get_company_context')->not->toContain('studio_probe');
    app()->bind(InvoiceShelfServer::class, StudioProbeServer::class);
    $extended = $list();
    expect($extended->diff($original)->values()->all())->toBe(['studio_probe'])
        ->and($original->diff($extended))->toBeEmpty()
        ->and($extended)->not->toContain('send_invoice');
    McpTesting::rpc($this, $token, 'tools/call', ['name' => 'studio_probe', 'arguments' => (object) []])
        ->assertOk()->assertJsonPath('result.structuredContent.company', $company->id);
});

test('the same neutral entry separates firms and refuses mismatched documents and schema versions', function () {
    $disk = Storage::disk('pdf_templates');
    $disk->put('invoice/studio.blade.php', file_get_contents(base_path('Modules/TemplateEditor/resources/studio.blade.php')));
    $companies = [$this->company, Company::factory()->create()];
    $invoices = [];
    foreach ($companies as $i => $company) {
        $invoice = Invoice::factory()->create(['company_id' => $company->id, 'template_name' => 'studio']);
        $invoices[] = $invoice;
        $disk->put("studio/{$company->id}/{$invoice->id}.json", json_encode([
            'schema' => 1, 'company' => $company->id, 'invoice' => $invoice->id,
            'revision' => 1, 'heading' => "Sample-$i <script>bad()</script>",
        ]));
    }
    foreach ([0, 1, 0] as $i) {
        $html = view('pdf_templates::invoice.studio', ['invoice' => $invoices[$i]])->render();
        expect($html)->toContain("Sample-$i")->not->toContain('Sample-'.(1 - $i))
            ->not->toContain('<script>')->toContain('&lt;script&gt;');
    }
    $a = $invoices[0];
    $path = "studio/{$a->company_id}/{$a->id}.json";
    $revision = json_decode($disk->get($path), true);
    foreach ([['invoice' => $invoices[1]->id], ['schema' => 99], ['revision' => 0]] as $invalid) {
        $disk->put($path, json_encode(array_replace($revision, $invalid)));
        $this->get("/invoices/pdf/{$a->unique_hash}?preview")->assertStatus(409);
    }
});

test('missing entry file would trigger the native fallback so it must be detected before delivery', function () {
    expect(PdfTemplateUtils::resolveView('invoice', 'studio-missing', 'invoice1'))->toBe('app.pdf.invoice.invoice1');
});

function probeInvoice(): Invoice
{
    $invoice = Invoice::factory()->hasItems(1)->sent()->create([
        'company_id' => User::findOrFail(1)->companies()->firstOrFail()->id, 'template_name' => 'studio', 'recurring_invoice_id'=>null,
    ]);
    $disk = Storage::disk('pdf_templates');
    $disk->put('invoice/studio.blade.php', file_get_contents(base_path('Modules/TemplateEditor/resources/studio.blade.php')));
    $disk->put("studio/{$invoice->company_id}/{$invoice->id}.json", json_encode([
        'schema' => 1, 'company' => $invoice->company_id, 'invoice' => $invoice->id,
        'revision' => 1, 'heading' => 'Sample PDF',
    ]));

    return $invoice;
}

test('editor alone refuses the missing reserved layout even if the runtime failed to boot', function () {
    $module = Module::findOrFail('TemplateEditor');
    $module->enable();
    $module->register();
    $module->boot();
    expect(Module::findOrFail('TemplateRuntime')->isEnabled())->toBeFalse();
    $invoice = probeInvoice();
    $url = "/invoices/pdf/{$invoice->unique_hash}";
    $this->get($url.'?preview')->assertOk()->assertSee('Sample PDF');
    Storage::disk('pdf_templates')->delete('invoice/studio.blade.php');
    view()->getFinder()->flush();
    $this->get($url.'?preview')->assertStatus(409);
    $this->get($url)->assertStatus(409);
    expect(PdfTemplateUtils::resolveView('invoice', 'invoice1'))->toBe('app.pdf.invoice.invoice1');
});

test('the independent guard rejects a lost template in preview and PDF without affecting stock invoices', function () {
    $invoice = probeInvoice();
    expect(Module::findOrFail('TemplateEditor')->isEnabled())->toBeFalse();
    Storage::disk('pdf_templates')->delete('invoice/studio.blade.php');
    expect(Artisan::call('install:module', ['module' => 'TemplateRuntime', 'version' => json_decode(file_get_contents(base_path('Modules/TemplateRuntime/module.json')))->version]))->toBe(0);
    expect(Module::findOrFail('TemplateRuntime')->isEnabled())->toBeTrue();
    $this->get("/invoices/pdf/{$invoice->unique_hash}?preview")->assertStatus(409);
    $this->get("/invoices/pdf/{$invoice->unique_hash}")->assertStatus(409);
    $native = Invoice::factory()->hasItems(1)->create(['company_id' => $invoice->company_id, 'template_name' => 'invoice1']);
    $this->get("/invoices/pdf/{$native->unique_hash}")->assertOk();
});

test('native local archive returns identical PDF bytes even when live rendering is no longer possible', function () {
    $invoice = probeInvoice();
    Setting::setSetting('save_pdf_to_disk', 'YES');
    expect($invoice->generatePDF('invoice', 'Test'))->toBeTrue();
    $archive = $invoice->fresh()->getGeneratedPDF('invoice');
    expect($archive)->not->toBeFalse();
    $file = file_get_contents($archive['path']);
    Storage::disk('pdf_templates')->delete("studio/{$invoice->company_id}/{$invoice->id}.json");
    $preview=$this->get("/invoices/pdf/{$invoice->unique_hash}?preview")->assertOk()->assertHeader('Content-Type','application/pdf');
    expect($file)->toStartWith('%PDF-')
        ->and(hash('sha256',$preview->getContent()))->toBe(hash('sha256',$file))
        ->and(hash('sha256', $invoice->fresh()->getGeneratedPDFOrStream('invoice')->getContent()))->toBe(hash('sha256', $file));
    file_put_contents($archive['path'],$file.'corrupted');
    $this->get("/invoices/pdf/{$invoice->unique_hash}?preview")->assertStatus(409);
    $this->get("/invoices/pdf/{$invoice->unique_hash}")->assertStatus(409);
});

test('host roles, portal and foreign accounts remain scoped to the document', function () {
    $invoice = probeInvoice();
    $foreign = Company::factory()->create();
    $member = User::factory()->create(['role' => 'user']);
    $member->companies()->attach([$invoice->company_id, $foreign->id]);
    BouncerFacade::scope()->to($invoice->company_id);
    BouncerFacade::allow($member)->to('template-editor:view');
    $auth = app(ModuleAuthorization::class);
    expect($auth->allows($member->id, $invoice->company_id, 'template-editor:view'))->toBeTrue()
        ->and($auth->allows($member->id, $foreign->id, 'template-editor:view'))->toBeFalse()
        ->and($auth->allows($member->id, $invoice->company_id, 'template-editor:publish'))->toBeFalse();
    $url = "/invoices/pdf/{$invoice->unique_hash}?preview";
    auth()->forgetGuards();
    Sanctum::actingAs($invoice->customer, ['*'], 'customer');
    $this->get($url)->assertOk()->assertSee('Sample PDF');
    auth()->forgetGuards();
    Sanctum::actingAs(Customer::factory()->create(['company_id' => $foreign->id]), ['*'], 'customer');
    $this->get($url)->assertNotFound();
});

test('revision binding covers creation, cloning, recurring drafts, explicit change and rollback', function () {
    $company = $this->company;
    $customer = Customer::factory()->create(['company_id' => $company->id]);
    $store = new RevisionProbe;
    $store->installForTest();
    $store->publish($company->id, 1);
    $fixed = probeInvoice();
    expect(fn () => $store->change($fixed, 1, 1))->toThrow(LogicException::class);
    $invoice = Invoice::factory()->hasItems(1)->create(['company_id' => $company->id, 'customer_id' => $customer->id, 'template_name' => 'studio', 'status' => 'DRAFT', 'sent' => false]);
    $store->publish($company->id, 2);
    $copy = app(InvoiceService::class)->clone($invoice);
    $series = RecurringInvoice::factory()->create([
        'company_id' => $company->id, 'customer_id' => $customer->id, 'currency_id' => $customer->currency_id,
        'starts_at' => now()->subDay(), 'limit_by' => 'NONE', 'template_name' => 'studio', 'send_automatically' => false,
    ]);
    app(RecurringInvoiceService::class)->generateInvoice($series);
    $new = Invoice::where('recurring_invoice_id', $series->id)->sole();
    expect($store->version($invoice))->toBe(1)->and($store->version($copy))->toBe(2)
        ->and($store->version($new))->toBe(2)->and($new->status)->toBe('DRAFT');
    $original = $invoice->fresh()->getAttributes();
    $store->change($invoice, 1, 2);
    expect($store->version($invoice))->toBe(2)->and($invoice->fresh()->getAttributes())->toBe($original);
    expect(fn () => $store->change($invoice, 1, 2))->toThrow(LogicException::class);
    $count = $store->count();
    DB::beginTransaction();
    app(InvoiceService::class)->clone($invoice);
    expect($store->count())->toBe($count + 1);
    DB::rollBack();
    expect($store->count())->toBe($count);
    expect(fn () => $store->change($invoice, 2, 99))->toThrow(LogicException::class);
    $this->assertDatabaseHas('studio_bindings', ['document' => $invoice->id, 'version' => 2, 'company' => $company->id]);
});

final class StandaloneStudioProbe extends Server
{
    protected array $tools = [StudioProbeTool::class];
}

test('a separate test-only MCP route preserves the host catalogue and the granted company', function () {
    Mcp::web('/studio-mcp', StandaloneStudioProbe::class)->middleware([
        'mcp.enabled', 'throttle:mcp-ip', 'auth:oauth', BindMcpConnection::class,
        'company', 'bouncer', 'throttle:mcp',
    ]);
    $user = User::where('role', 'super admin')->firstOrFail();
    $company = $user->companies()->firstOrFail();
    $foreign = Company::factory()->create();
    McpTesting::enable();
    $call = function ($token) use ($foreign) {
        auth()->forgetGuards();

        return $this->withHeaders(['Authorization' => 'Bearer '.$token, 'Accept' => 'application/json, text/event-stream',
            'MCP-Protocol-Version' => McpTesting::PROTOCOL, 'company' => (string) $foreign->id])
            ->postJson('/studio-mcp', ['jsonrpc' => '2.0', 'id' => 1, 'method' => 'tools/call',
                'params' => ['name' => 'studio_probe', 'arguments' => (object) []]]);
    };
    $call('invalid')->assertUnauthorized();
    $token = McpTesting::connect($this, $user, $company->id, 'read')['tokens']['access_token'];
    $call($token)->assertOk()->assertJsonPath('result.structuredContent.company', $company->id);
    expect(collect(McpTesting::rpc($this, $token, 'tools/list')->assertOk()->json('result.tools'))->pluck('name'))
        ->not->toContain('studio_probe');
});

test('the guard keeps healthy views first and ordinary server-side rendering needs no editor session', function () {
    $invoice = probeInvoice();
    expect(Artisan::call('install:module', ['module' => 'TemplateRuntime', 'version' => json_decode(file_get_contents(base_path('Modules/TemplateRuntime/module.json')))->version]))->toBe(0);
    expect(Module::findOrFail('TemplateRuntime')->isEnabled())->toBeTrue();
    $this->get("/invoices/pdf/{$invoice->unique_hash}?preview")->assertOk()->assertSee('Sample PDF');
    auth()->forgetGuards();
    request()->headers->remove('company');
    request()->query->remove('preview');
    expect($invoice->fresh()->getPDFData()->output())->toStartWith('%PDF-');
});

test('switching off the editor cannot discard a saved document or its layout', function () {
    $module = Module::findOrFail('TemplateEditor');
    $module->enable();
    $module->register();
    $module->boot();
    $invoice = probeInvoice();
    $module->disable();
    expect($module->isEnabled())->toBeFalse();
    $this->get("/invoices/pdf/{$invoice->unique_hash}?preview")->assertOk()->assertSee('Sample PDF');
});

require __DIR__.'/PreviewProbe.php';
require __DIR__.'/DraftProbe.php';
require __DIR__.'/InstalledProbe.php';

if (is_file(__DIR__.'/PrintProbe.php')) {
    require __DIR__.'/PrintProbe.php';
}

test('the cloned module can be installed and removed from the disposable host with the guard still active', function () {
    expect(app()->environment('testing'))->toBeTrue()
        ->and(is_file(base_path('probe-temporary-checkout')))->toBeTrue();
    foreach (['TemplateRuntime', 'TemplateEditor'] as $name) {
        expect(Artisan::call('install:module', ['module' => $name, 'version' => json_decode(file_get_contents(base_path("Modules/$name/module.json")))->version]))->toBe(0)
            ->and(Module::findOrFail($name)->isEnabled())->toBeTrue();
    }
    $invoice = probeInvoice();
    $record = ['company_id' => $this->company->id, 'draft_id' => (string) Str::uuid(), 'revision' => 1, 'actor_id' => 1, 'name' => 'Retention proof', 'payload' => file_get_contents(__DIR__.'/draft.json'), 'created_at' => now()];
    DB::table('studio_draft_revisions')->insert($record);
    $migration = require base_path('Modules/TemplateEditor/database/migrations/2026_12_31_000001_create_studio_draft_revisions.php');
    expect(fn () => $migration->down())->toThrow(LogicException::class);
    expect(Artisan::call('module:uninstall', ['module' => 'TemplateEditor', '--force' => true]))->toBe(0, Artisan::output());
    $this->assertDatabaseHas('studio_draft_revisions', ['draft_id' => $record['draft_id'], 'payload' => $record['payload']]);
    expect(is_dir(base_path('Modules/TemplateEditor')))->toBeFalse()
        ->and(is_dir(base_path('Modules/TemplateRuntime')))->toBeTrue();
    $this->get("/invoices/pdf/{$invoice->unique_hash}?preview")->assertOk()->assertSee('Sample PDF');
    Storage::disk('pdf_templates')->delete('invoice/studio.blade.php');
    view()->getFinder()->flush();
    $this->get("/invoices/pdf/{$invoice->unique_hash}?preview")->assertStatus(409);
});

test('one-use review grants are tied to the actor, company, exact revision, action and expiry', function () {
    // Test the trust boundary only. No tool can create a grant. No invoice or publication is touched.
    Schema::create('studio_test_grants', function (Blueprint $table) {
        $table->id();
        foreach (['actor', 'tenant', 'template', 'revision', 'deadline'] as $field) {
            $table->integer($field);
        }
        $table->string('action');
        $table->string('digest');
    });
    $scope = ['actor' => 1, 'tenant' => $this->company->id, 'template' => 9, 'revision' => 3, 'action' => 'publish', 'digest' => hash('sha256', 'layout A')];
    $grants = fn () => DB::table('studio_test_grants');
    $id = $grants()->insertGetId([...$scope, 'deadline' => now()->addMinute()->timestamp]);
    $consume = fn (array $candidate) => $grants()->where('id', $id)->where($candidate)->where('deadline', '>', now()->timestamp)->delete() === 1;
    foreach (['actor' => 2, 'tenant' => 999, 'template' => 8, 'revision' => 4, 'action' => 'default', 'digest' => hash('sha256', 'layout B')] as $field => $value) {
        expect($consume(array_replace($scope, [$field => $value])))->toBeFalse();
    }
    $this->travel(2)->minutes();
    expect($consume($scope))->toBeFalse();
    $this->travelBack();
    expect($consume($scope))->toBeTrue()->and($consume($scope))->toBeFalse();
});

test('personal mail preview pins the actual attachment and keeps private controls out of both mail parts', function () {
    $module = Module::findOrFail('TemplateRuntime');
    $module->enable();
    $module->register();
    $module->boot();
    $id = $this->company->id;
    $invoice = Invoice::factory()->hasItems(1)->create(['company_id' => $id, 'template_name' => 'invoice1', 'invoice_number' => 'RE-1001', 'invoice_date' => '2026-12-31', 'due_date' => '2027-01-14', 'total' => 123456, 'currency_id' => Currency::where('code', 'EUR')->firstOrFail()->id]);
    $url = "/api/v1/invoices/{$invoice->id}/send";
    $form = ['from' => 'sender@example.test', 'to' => 'buyer@example.test', 'subject' => 'Rechnung {INVOICE_NUMBER}', 'body' => 'Hallo Kim,<br><br>anbei findest du meine aktuelle Rechnung.<br><br>Rechnungsnummer: {INVOICE_NUMBER}<br>Rechnungsbetrag: {INVOICE_TOTAL}<br>Zahlbar bis: {INVOICE_DUE_DATE}<br><br>Vielen lieben Dank für dein Vertrauen und die gute Zusammenarbeit.<br><br>LG Alex'];
    $preview = fn () => $this->getJson($url.'/preview?'.http_build_query($form))->assertOk()->getContent();
    CompanySetting::setSettings(['invoice_email_attachment' => 'NO', 'language' => 'de', 'carbon_date_format' => 'd.m.Y'], $id);
    expect($preview())->not->toContain('data-studio-receipt');
    $this->putJson('/api/v1/modules/template-runtime/settings', ['invoice_mail' => 'business'])->assertOk();
    expect($preview())->toContain(e($this->company->name));
    $this->putJson('/api/v1/modules/template-runtime/settings', ['invoice_mail' => 'personal'])->assertOk();
    $dependency = new ReflectionProperty(InvoiceService::class, 'invoiceEmailSender');
    expect($dependency->getValue(app(InvoiceService::class)))->toBeInstanceOf(ReviewedSender::class);
    expect(app(InvoiceEmailSender::class))->not->toBeInstanceOf(ReviewedSender::class);
    expect($preview())->toContain('Kein PDF-Anhang', 'Rechnung ansehen')->not->toContain('data:application/pdf');
    CompanySetting::setSettings(['invoice_email_attachment' => 'YES'], $id);
    CompanySetting::setSettings(['invoice_mail_body' => $form['body']], $id);
    $oneOff = array_replace($form, ['body' => 'Hallo Kim,<br><br>hier ist die PDF.<br><br>Bis bald!']);
    gc_collect_cycles();
    $custom = $this->getJson($url.'/preview?'.http_build_query($oneOff))->assertOk()->getContent();
    expect($custom)->toContain('hier ist die PDF.', 'Bis bald!', '1 Anhang', 'PDF ansehen')
        ->not->toContain('Rechnungsnummer:', 'Rechnungsbetrag', 'Zahlbar bis', 'Vielen lieben Dank', 'LG Alex');
    gc_collect_cycles();
    expect(CompanySetting::getSetting('invoice_mail_body', $id))->toBe($form['body']);
    $html = $preview();
    expect($html)->toContain('PDF ansehen', 'Rechnungsbetrag', 'Zahlbar bis', 'Hallo Kim', 'LG Alex')->not->toContain('header-logo');
    expect(substr_count($html, 'Rechnungsbetrag'))->toBe(1);
    expect($html)->toContain('1.234,56', '14.01.2027')->not->toContain('{INVOICE_TOTAL}');
    preg_match('/data-studio-receipt="([a-f0-9]{64})"/', $html, $token);
    $path = '/api/v1/template-runtime/attachment/'.$invoice->id;
    $this->getJson($path)->assertNotFound();
    $this->get($path, ['X-Studio-Preview' => str_repeat('0', 64)])->assertNotFound();
    $pdf = $this->get($path, ['X-Studio-Preview' => $token[1]])->assertOk()->assertHeader('Content-Type', 'application/pdf')->getContent();
    if (getenv('STUDIO_MAIL_FIXTURE')) {
        file_put_contents(getenv('STUDIO_MAIL_FIXTURE'), $html);
        file_put_contents(getenv('STUDIO_MAIL_FIXTURE').'.pdf', $pdf);
    }
    expect($pdf)->toStartWith('%PDF-');
    $capture = new class implements InvoiceEmailSender
    {
        public array $payload = [];

        public function send(array $data, bool $creditNote): void
        {
            $this->payload = $data;
        }
    };
    $sender = new ReviewedSender($capture);
    $payload = app(InvoiceService::class)->sendInvoiceData($invoice->fresh(), $form);
    $payload['attach']['data'] = new class
    {
        public function output(): string
        {
            return 'wrong';
        }
    };
    $request = request();
    $post = Request::create($url, 'POST');
    $post->headers->set('X-Studio-Preview', $token[1]);
    app()->instance('request', $post);
    try {
        expect(fn () => $sender->send(array_replace($payload, ['to' => 'other@example.test']), false))->toThrow(ValidationException::class);
        $record = $invoice->items()->firstOrFail();
        $original = $record->getAttributes();
        $record->update(['name' => 'Changed after preview']);
        expect(fn () => $sender->send($payload, false))->toThrow(ValidationException::class);
        $record->getConnection()->table($record->getTable())->where('id', $record->id)->update($original);
        $sender->send($payload, false);
        expect($capture->payload['attach']['data']->output())->toBe($pdf);
        expect(fn () => $sender->send($payload, false))->toThrow(ValidationException::class);
        $markdown = app(Markdown::class);
        $data = $capture->payload;
        $prepared = new SendInvoiceMail($data);
        $mail = $prepared->render();
        expect($prepared->rawAttachments[0]['data'])->toBe($pdf);
        expect($prepared->rawAttachments[0]['name'])->toBe($data['attach']['filename']);
        $text = (string) $markdown->renderText('emails.send.invoice', compact('data'));
        expect($mail)->toContain('Rechnungsbetrag', 'Hallo Kim')->not->toContain('data-studio-receipt', 'data:application/pdf', 'PDF ansehen', 'header-logo');
        expect($text)->toContain('Hallo Kim', 'Rechnungsbetrag')->not->toContain('<html', '<p', 'PDF ansehen');
    } finally {
        app()->instance('request', $request);
    }
    $this->get($path, ['X-Studio-Preview' => $token[1]])->assertNotFound();
    CompanySetting::setSettings(['invoice_email_attachment' => 'NO'], $id);
    $preview();
    expect(Cache::get(ReviewedSender::key($id, $invoice->id)))->not->toBeNull();
    $this->travel(11)->minutes();
    expect(Cache::get(ReviewedSender::key($id, $invoice->id)))->toBeNull();
    $this->travelBack();
});
