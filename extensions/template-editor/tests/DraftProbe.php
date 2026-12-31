<?php

use App\Domains\Accounts\Models\Company;
use App\Domains\Accounts\Models\User;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;
use Laravel\Sanctum\Sanctum;
use Nwidart\Modules\Facades\Module;
use Silber\Bouncer\BouncerFacade;

test('draft endpoints enforce company, immutable revisions, explicit edit rights and closed schema', function () {
    $module = Module::findOrFail('TemplateEditor');
    $module->enable();
    $module->register();
    $module->boot();
    $migration = require base_path('Modules/TemplateEditor/database/migrations/2026_12_31_000001_create_studio_draft_revisions.php');
    if (! Schema::hasTable('studio_draft_revisions')) {
        $migration->up();
    }
    $company = $this->company->id;
    $foreign = Company::factory()->create()->id;
    $alice = User::factory()->create(['role' => 'user']);
    $bob = User::factory()->create(['role' => 'user']);
    BouncerFacade::scope()->to($company);
    foreach ([$alice, $bob] as $user) {
        $user->companies()->attach([$company, $foreign]);
        BouncerFacade::allow($user)->to('template-editor:view');
    }
    BouncerFacade::allow($alice)->to('template-editor:edit');
    $uuid = (string) Str::uuid();
    $base = "/api/v1/template-editor/drafts/$company";
    $url = "$base/$uuid";
    $payload = json_decode(file_get_contents(__DIR__.'/draft.json'));
    Sanctum::actingAs($alice, ['*']);
    $this->getJson($base)->assertOk()->assertJsonCount(0, 'drafts');
    $this->postJson("$url/0", (array) $payload)->assertCreated()->assertJsonPath('revision', 1);
    $this->postJson("$url/0", (array) $payload)->assertStatus(409);
    $this->postJson("$url/2", (array) $payload)->assertStatus(409);
    $this->getJson("/api/v1/template-editor/drafts/$foreign/$uuid/1")->assertForbidden();
    $this->getJson("$url/2")->assertNotFound();
    $this->postJson("$url/1", ['published' => true] + (array) $payload)->assertStatus(422);
    $payload->design->format->items->show = 'reverse';
    $this->postJson("$url/1", (array) $payload)->assertStatus(422);
    $payload->design->format->items->show = 'always';
    $payload->design->name = 'Version B';
    Sanctum::actingAs($bob, ['*']);
    $this->getJson("$url/1")->assertOk()->assertJsonPath('package.design.name', 'private-name');
    $this->postJson("$url/1", (array) $payload)->assertForbidden();
    BouncerFacade::allow($bob)->to('template-editor:edit');
    BouncerFacade::refreshFor($bob);
    $this->postJson("$url/1", (array) $payload)->assertCreated()->assertJsonPath('revision', 2);
    Sanctum::actingAs($alice, ['*']);
    $this->postJson("$url/1", (array) $payload)->assertStatus(409);
    $this->getJson("$url/1")->assertOk()->assertJsonPath('package.design.name', 'private-name');
    $this->getJson("$url/2")->assertOk()->assertJsonPath('package.design.name', 'Version B');
    $this->getJson($base)->assertOk()->assertJsonCount(1, 'drafts')->assertJsonPath('drafts.0.revision', 2)->assertDontSee('private-payment');
    BouncerFacade::disallow($alice)->to('template-editor:edit');
    BouncerFacade::refreshFor($alice);
    $this->postJson("$url/2", (array) $payload)->assertForbidden();
    BouncerFacade::disallow($alice)->to('template-editor:view');
    BouncerFacade::refreshFor($alice);
    $this->getJson("$url/1")->assertForbidden();
    $this->getJson($base)->assertForbidden();
    $this->withHeaders(['company' => (string) $foreign])->getJson("/api/v1/template-editor/drafts/$foreign")->assertForbidden();
    $this->assertDatabaseCount('studio_draft_revisions', 2);
});
