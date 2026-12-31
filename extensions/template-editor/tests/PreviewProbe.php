<?php

use App\Domains\Accounts\Models\User;
use Illuminate\Support\Facades\DB;
use InvoiceShelf\Modules\Contracts\Host\SettingsStore;
use Laravel\Sanctum\Sanctum;
use Nwidart\Modules\Facades\Module;
use Silber\Bouncer\BouncerFacade;

test('isolated studio preview renders authorized local data without persisting an invoice', function () {
    $module = Module::findOrFail('TemplateEditor');
    $module->enable();
    $module->register();
    $module->boot();
    $id = $this->company->id;
    $this->company->forceFill(['name' => 'Teststudio GmbH'])->save();
    $this->company->address()->updateOrCreate(['customer_id' => null, 'user_id' => null], ['address_street_1' => 'Musterstraße 8', 'city' => 'Berlin', 'zip' => '10115']);
    $user = User::factory()->create(['role' => 'user']);
    $user->companies()->attach($id);
    BouncerFacade::scope()->to($id);
    Sanctum::actingAs($user, ['*']);
    $url = "/api/v1/template-editor/preview/$id";
    $body = json_decode(file_get_contents(__DIR__.'/draft.json'));
    $body->design->order = ['address', 'title', 'subject', 'period', 'items', 'thanks'];
    $body->design->thanks = 'Vielen Dank für Ihr Vertrauen.';
    $body->design->format->title->size = 30;
    $before = DB::table('invoices')->count();
    $this->postJson("$url/standard", (array) $body)->assertForbidden();
    BouncerFacade::allow($user)->to('template-editor:view');
    BouncerFacade::refreshFor($user);
    app(SettingsStore::class)->putCompany($id, 'module.e-invoicing.iban', 'DE00HIDDEN');
    $this->postJson("$url/unknown", (array) $body)->assertStatus(422);
    $this->postJson("$url/standard", ['company' => 42] + (array) $body)->assertStatus(422);
    $this->postJson("$url/standard", ['html' => 'invalid'] + (array) $body)->assertStatus(422);
    $scenario = getenv('PROOF_CASE') ?: 'standard';
    if (getenv('STUDIO_COMPARE')) {
        $layout = getenv('PROOF_LAYOUT');
        expect($layout)->toBeIn(['Pur', 'Klar', 'Edition']);
        $body = json_decode(file_get_contents(__DIR__."/$layout.preset.json"));
        expect($body->design->layout)->toBe($layout);
    }
    $result = $this->postJson("$url/$scenario", (array) $body)->assertOk()->assertHeader('Content-Type', 'application/pdf')->assertHeader('X-Studio-Company', (string) $id);
    expect($result->headers->get('Cache-Control'))->toContain('no-store');
    expect($result->getContent())->toStartWith('%PDF-');
    expect(DB::table('invoices')->count())->toBe($before);
    file_put_contents(base_path("sample-{$body->design->layout}-$scenario.pdf"), $result->getContent());
    file_put_contents(base_path('sample-memory.tsv'), $body->design->layout."\t".$scenario."\t".memory_get_peak_usage(true)."\n", FILE_APPEND);
});

test('repeated server previews stay within the test worker budget', function () {
    $module = Module::findOrFail('TemplateEditor');
    $module->enable();
    $module->register();
    $module->boot();
    $viewer = User::factory()->create(['role' => 'user']);
    $viewer->companies()->attach($this->company->id);
    BouncerFacade::scope()->to($this->company->id);
    BouncerFacade::allow($viewer)->to('template-editor:view');
    BouncerFacade::refreshFor($viewer);
    Sanctum::actingAs($viewer, ['*']);
    $url = '/api/v1/template-editor/preview/'.$this->company->id.'/100';
    $memory = [];
    for ($i = 0; $i < 12; $i++) {
        $name = ['Edition', 'Pur', 'Klar'][$i % 3];
        $body = json_decode(file_get_contents(__DIR__."/$name.preset.json"));
        $result = $this->postJson($url, (array) $body)->assertOk();
        expect($result->getContent())->toStartWith('%PDF-');
        unset($result);
        gc_collect_cycles();
        $memory[] = memory_get_peak_usage(true);
    }
    $this->postJson($url, (array) $body)->assertStatus(429);
    $this->getJson('/api/v1/template-editor/profile/'.$this->company->id)->assertOk();
    file_put_contents(base_path('batch-memory.json'), json_encode($memory));
    expect(max($memory))->toBeLessThan(128 * 1024 * 1024);
});
