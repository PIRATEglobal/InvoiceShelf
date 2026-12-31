<?php

use Illuminate\Contracts\Console\Kernel;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use InvoiceShelf\Modules\Contracts\Host\ModuleAuthorization;
use Modules\TemplateEditor\DraftController;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;

// Stand-alone controller check. Only start in probe.sh's disposable checkout.
if (! is_file('probe-temporary-checkout') || getenv('APP_ENV') !== 'testing' || getenv('DB_DATABASE') !== ':memory:') {
    exit(2);
}
require 'vendor/autoload.php';
$app = require 'bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();
require_once 'Modules/TemplateEditor/app/DesignPackage.php';
require_once 'Modules/TemplateEditor/app/DraftController.php';
$actor = (int) $argv[1];
$file = getcwd().'/race.sqlite';
if ($actor === 0 && ! fopen($file, 'x')) {
    exit(3);
}
config(['database.connections.race' => ['driver' => 'sqlite', 'database' => $file, 'busy_timeout' => 5000, 'transaction_mode' => config('database.connections.sqlite.transaction_mode', 'DEFERRED')]]);
DB::setDefaultConnection('race');
if ($actor === 0) {
    (require 'Modules/TemplateEditor/database/migrations/2026_12_31_000001_create_studio_draft_revisions.php')->up();
}
if ($actor === 3) {
    $rows = DB::table('studio_draft_revisions')->orderBy('revision')->get();
    if ($rows->pluck('revision')->all() !== [1, 2] || $rows[1]->name !== 'Writer '.$rows[1]->actor_id || ! in_array($rows[1]->actor_id, [1, 2])) {
        exit(4);
    }
    echo "Two concurrent writers and fresh-process readback passed\n";
    exit(0);
}
$auth = new class implements ModuleAuthorization
{
    public function allows(int $userId, int $companyId, string $ability, ?string $resource = null): bool
    {
        return $companyId === 42 && in_array($ability, ['template-editor:view', 'template-editor:edit'], true);
    }
};
$doc = json_decode(file_get_contents('tests/Feature/draft.json'));
$doc->design->name = 'Writer '.$actor;
$request = Request::create('/', 'POST', [], [], [], ['CONTENT_TYPE' => 'application/json', 'HTTP_COMPANY' => '42'], json_encode($doc));
$request->setUserResolver(fn () => new class($actor)
{
    public function __construct(private int $id) {}

    public function getAuthIdentifier()
    {
        return $this->id + ($this->id === 0 ? 10 : 0);
    }
});
if ($actor) {
    touch("ready-$actor");
    $deadline = microtime(true) + 10;
    while (! file_exists('ready-'.(3 - $actor))) {
        if (microtime(true) > $deadline) {
            exit(5);
        }
        usleep(1000);
    }
}
try {
    $code = (new DraftController($auth))->append($request, 42, '12345678-1234-4234-8234-123456789012', $actor ? 1 : 0)->status();
} catch (HttpExceptionInterface $e) {
    $code = $e->getStatusCode();
}
file_put_contents("result-$actor", $code."\n");
