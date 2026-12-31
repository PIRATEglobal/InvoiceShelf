<?php

namespace Modules\TemplateEditor\Providers;

use App\Platform\Mcp\Servers\InvoiceShelfServer;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\View;
use InvoiceShelf\Modules\Registry;
use InvoiceShelf\Modules\Support\ModuleServiceProvider;
use Modules\TemplateEditor\CompanyProfile;
use Modules\TemplateEditor\DraftController;
use Modules\TemplateEditor\Mcp\StudioServer;
use Modules\TemplateEditor\PreviewController;
use Modules\TemplateEditor\ReleaseController;
use Modules\TemplateEditor\StudioCheck;

final class TemplateEditorServiceProvider extends ModuleServiceProvider
{
    protected string $name = 'TemplateEditor';

    protected string $nameLower = 'templateeditor';

    public function boot(): void
    {
        parent::boot();
        $server = InvoiceShelfServer::class;
        if (class_exists($server) && ! $this->app->bound($server)) {
            $this->app->bind($server, StudioServer::class);
        }
        if ($this->app->runningInConsole()) {
            $this->commands([StudioCheck::class]);
        }
        // Keep the reserved name fail-closed even if the companion did not boot.
        View::addNamespace('pdf_templates', module_path($this->name, 'resources/guard'));
        if (! $this->app->routesAreCached()) {
            Route::prefix('api/v1/template-editor/drafts/{companyId}')->where(['companyId' => '[0-9]+'])->middleware(['api', 'auth:sanctum', 'company', 'bouncer'])->group(function () {
                Route::get('/', [DraftController::class, 'index']);
                Route::get('{draft}/{revision}', [DraftController::class, 'show'])->whereUuid('draft')->whereNumber('revision');
                Route::post('{draft}/{expected}', [DraftController::class, 'append'])->whereUuid('draft')->whereNumber('expected');
            });
            Route::prefix('api/v1/template-editor/releases/{companyId}')->where(['companyId' => '[0-9]+'])->middleware(['api', 'auth:sanctum', 'company', 'bouncer', 'throttle:30,1,studio-release-'])->group(function () {
                Route::get('{draft}/targets', [ReleaseController::class, 'targets'])->whereUuid('draft');
                Route::post('{draft}/{revision}/review', [ReleaseController::class, 'review'])->whereUuid('draft')->whereNumber('revision');
                Route::post('{draft}/{revision}/publish', [ReleaseController::class, 'publish'])->whereUuid('draft')->whereNumber('revision');
                Route::post('{release}/bind/{kind}/{document}', [ReleaseController::class, 'bind'])->whereNumber('release')->whereNumber('document');
            });
            Route::post('api/v1/template-editor/preview/{companyId}/{scenario}', PreviewController::class)
                ->whereNumber('companyId')->middleware(['api', 'auth:sanctum', 'company', 'bouncer', 'throttle:12,1,studio-preview-']);
            Route::get('api/v1/template-editor/profile/{companyId}', CompanyProfile::class)
                ->whereNumber('companyId')->middleware(['api', 'auth:sanctum', 'company', 'bouncer']);
        }
        Registry::registerAbility('template-editor', ['ability' => 'view', 'name' => 'View template editor']);
        Registry::registerAbility('template-editor', ['ability' => 'edit', 'name' => 'Save company template drafts', 'depends_on' => ['template-editor:view']]);
        Registry::registerAbility('template-editor', ['ability' => 'publish', 'name' => 'Approve and publish a reviewed revision', 'depends_on' => ['template-editor:view']]);
        Registry::registerAbility('template-editor', ['ability' => 'apply', 'name' => 'Apply published invoice templates', 'depends_on' => ['template-editor:view']]);
        Registry::registerMenu('template-editor', [
            'title' => 'Templates',
            'link' => '/admin/modules/template-editor',
            'icon' => 'DocumentTextIcon',
        ]);
        Registry::registerScript('template-editor', module_path($this->name, 'dist/init.js'));
    }
}
