<?php

namespace Modules\BankReconciliation;

use Illuminate\Support\Facades\Route;
use InvoiceShelf\Modules\Registry;
use InvoiceShelf\Modules\Support\ModuleServiceProvider;

final class BankProvider extends ModuleServiceProvider
{
    protected string $name = 'BankReconciliation';

    protected string $nameLower = 'bankreconciliation';

    public function boot(): void
    {
        parent::boot();
        $slug = 'bank-reconciliation';
        foreach (['view' => 'Zahlungsabgleich ansehen', 'import' => 'Kontoauszüge importieren', 'book' => 'Zahlungen zuordnen', 'ai' => 'Belegvorschläge mit KI prüfen'] as $ability => $title) {
            Registry::registerAbility($slug, ['ability' => $ability, 'name' => $title, 'depends_on' => $ability === 'view' ? [] : [$slug.':view']]);
        }
        Registry::registerMenu($slug, ['title' => 'Banking', 'link' => '/admin/modules/'.$slug, 'icon' => 'BanknotesIcon']);
        Registry::registerScript($slug, __DIR__.'/../dist/init.js');
        if (! $this->app->routesAreCached()) {
            Route::prefix('api/v1/bank-reconciliation/{companyId}')->where(['companyId' => '[0-9]+'])->middleware(['api', 'auth:sanctum', 'company', 'bouncer', 'throttle:90,1,br-'])->group(function () {
                Route::get('/', [BankController::class, 'index']);
                Route::post('/accounts', [BankController::class, 'account']);
                Route::post('/{account}/preview', [BankController::class, 'preview'])->whereNumber('account');
                Route::post('/{account}/import', [BankController::class, 'store'])->whereNumber('account');
                Route::get('/{account}/entries/{entry}/receipts/{document}', [BankController::class, 'receipt'])->whereNumber(['account', 'entry'])->where('document', '(expense|bill)-[0-9]+-[0-9]+');
                Route::post('/{account}/entries/{entry}/ai', [BankController::class, 'ai'])->whereNumber(['account', 'entry'])->middleware('throttle:10,1,br-ai-');
                Route::post('/{account}/entries/{entry}', [BankController::class, 'decide'])->whereNumber(['account', 'entry']);
            });
        }
    }
}
