<?php

use App\Platform\Operations\Installation\Application\InstallationState;
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Mail\Mailable;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use InvoiceShelf\Modules\Registry;

if (getenv('APP_ENV') !== 'testing' || ! is_file('probe-temporary-checkout') || getenv('DB_CONNECTION') !== 'sqlite' || getenv('DB_DATABASE') !== getcwd().'/cold.sqlite') {
    exit(2);
}
require 'vendor/autoload.php';
$app = require 'bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();
Http::preventStrayRequests();
Mail::fake();
set_exception_handler(static function (Throwable $e): never {
    fwrite(STDERR, (string) $e);
    exit(1);
});
if (DB::connection()->getDatabaseName() !== getenv('DB_DATABASE')) {
    exit(3);
}
if ($argv[1] === 'prepare') {
    InstallationState::setCurrentVersion();
} elseif ($argv[1] === 'session') {
    foreach (['DatabaseSeeder', 'DemoSeeder'] as $class) {
        if (Artisan::call('db:seed', ['--class' => $class, '--force' => true]) !== 0) {
            throw new RuntimeException('Session seed failed');
        }
    }
    InstallationState::complete();
} else {
    $payload = file_get_contents('tests/Feature/draft.json');
    $table = DB::table('studio_draft_revisions');
    if ($argv[1] === 'write') {
        $table->insert(['company_id' => 1, 'draft_id' => '12345678-1234-4234-8234-123456789012', 'revision' => 1, 'actor_id' => 1, 'name' => 'Test', 'payload' => $payload, 'created_at' => now()]);
    }
    $table->where(['company_id' => 1, 'draft_id' => '12345678-1234-4234-8234-123456789012', 'revision' => 1]);
    if ($table->count() !== 1 || $table->value('payload') !== $payload || ! is_file(Registry::scriptFor('template-editor'))) {
        throw new RuntimeException('Draft or editor asset did not survive restart.');
    }
}
if (Mail::sent(Mailable::class)->isNotEmpty() || Mail::queued(Mailable::class)->isNotEmpty()) {
    throw new RuntimeException('Unexpected mail.');
}
if ($argv[1] !== 'prepare') {
    $expected = json_decode(file_get_contents('Modules/TemplateEditor/module.json'))->version;
    if (DB::table('modules')->where('name', 'TemplateEditor')->value('version') !== $expected) {
        throw new RuntimeException('Registry version mismatch.');
    }
    echo "Verified installed editor $expected\n";
}
