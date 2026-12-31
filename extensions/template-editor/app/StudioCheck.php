<?php

namespace Modules\TemplateEditor;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Schema;
use InvoiceShelf\Modules\Registry;
use Nwidart\Modules\Facades\Module;

final class StudioCheck extends Command
{
    protected $signature = 'studio:check';

    protected $description = 'Check draft editing and preview prerequisites without accessing customer records';

    public function handle(): int
    {
        $base = dirname(__DIR__);
        $schema = json_decode((string) @file_get_contents($base.'/invoice-v1.schema.json'), true);
        $checks = [
            'Registered editor asset' => realpath((string) Registry::scriptFor('template-editor')) === realpath($base.'/dist/init.js') && is_file($base.'/dist/init.js'),
            'Editor bundle' => is_file($base.'/dist/init.js') && filesize($base.'/dist/init.js') > 0,
            'Schema and renderer v1' => ($schema['properties']['schema']['const'] ?? null) === 1 && ($schema['properties']['renderer']['const'] ?? null) === 1,
            'Revision store' => Schema::hasColumns('studio_draft_revisions', ['company_id', 'draft_id', 'revision', 'payload', 'actor_id', 'created_at', 'name']),
            'Private PDF preview' => app()->bound('dompdf.wrapper') && is_readable($base.'/resources/preview.blade.php'),
            'Published revisions' => Schema::hasColumns('studio_releases', ['company_id', 'draft_id', 'revision', 'digest', 'snapshot', 'actor_id']),
            'Document bindings' => Schema::hasColumns('studio_bindings', ['company_id', 'kind', 'document_id', 'release_id']),
            'Independent renderer' => is_readable(module_path('TemplateRuntime', 'resources/views/invoice.blade.php')),
            'Independent guard' => Module::find('TemplateRuntime')?->isEnabled() && is_readable(module_path('TemplateRuntime', 'resources/guard/invoice/studio.blade.php')),
        ];
        foreach ([CompanyProfile::class, DraftController::class.'@index', DraftController::class.'@show', DraftController::class.'@append', PreviewController::class, ReleaseController::class.'@review', ReleaseController::class.'@publish', ReleaseController::class.'@targets', ReleaseController::class.'@bind'] as $action) {
            $routes = Route::getRoutes();
            $route = $routes->getByAction($action) ?? $routes->getByAction($action.'@__invoke');
            $checks[class_basename($action)] = $route && ! array_diff(['api', 'auth:sanctum', 'company', 'bouncer'], $route->middleware());
        }
        foreach ($checks as $name => $ok) {
            $this->line(($ok ? 'OK ' : 'FAIL ').$name);
        }
        $this->line('Structural checks only. Validate final PDFs separately.');

        return in_array(false, $checks, true) ? self::FAILURE : self::SUCCESS;
    }
}
