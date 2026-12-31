<?php

use App\Domains\Accounts\Models\User;
use App\Domains\Money\Models\Currency;
use App\Domains\Purchases\Models\Expense;
use App\Domains\Receivables\Models\Payment;
use App\Domains\Sales\Models\Invoice;
use App\Platform\Operations\Installation\Application\InstallationState;
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use InvoiceShelf\Modules\Contracts\Host\ModuleAuthorization;
use Silber\Bouncer\BouncerFacade;

if (getenv('APP_ENV') !== 'testing' || ! is_file('probe-temporary-checkout') || getenv('DB_DATABASE') !== getcwd().'/cold.sqlite') {
    exit(2);
}
require 'vendor/autoload.php';
$app = require 'bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();
set_exception_handler(static function (Throwable $e): never {
    fwrite(STDERR, $e->getMessage().PHP_EOL);
    exit(1);
});
Http::preventStrayRequests();
Mail::fake();
if (($argv[1] ?? '') === 'revoke') {
    $user = User::where('email', 'demo@invoiceshelf.com')->firstOrFail();
    foreach ($user->companies as $company) {
        BouncerFacade::scope()->to($company->id);
        $user->forceFill(['role' => 'user'])->save();
        $user->retract('owner');
        BouncerFacade::allow($user)->to('view-invoice', Invoice::class);
        BouncerFacade::allow($user)->to('view-payment', Payment::class);
        BouncerFacade::disallow($user)->to('bank-reconciliation:import');
        BouncerFacade::refreshFor($user);
        $auth = app(ModuleAuthorization::class);
        if (! $auth->allows($user->id, $company->id, 'bank-reconciliation:view') || $auth->allows($user->id, $company->id, 'bank-reconciliation:import')) {
            throw new RuntimeException('Invalid read-only fixture');
        }
    }
    exit(0);
}
foreach (['DatabaseSeeder', 'DemoSeeder'] as $class) {
    if (Artisan::call('db:seed', ['--class' => $class, '--force' => true]) !== 0) {
        exit(3);
    }
}
InstallationState::complete();
$user = User::where('email', 'demo@invoiceshelf.com')->firstOrFail();
foreach ($user->companies as $company) {
    BouncerFacade::scope()->to($company->id);
    foreach (['view', 'import', 'book'] as $ability) {
        BouncerFacade::allow($user)->to('bank-reconciliation:'.$ability);
    }
    BouncerFacade::refreshFor($user);
}

if (getenv('BR_HOST_BUILD')) {
    $pdf = new Dompdf\Dompdf;
    $pdf->loadHtml('<h1>Testbeleg EXP-910</h1><p>Demo Shop 12,34 EUR</p>');
    $pdf->render();
    $expense = Expense::factory()->create(['company_id' => $user->companies()->firstOrFail()->id, 'expense_number' => 'EXP-910', 'currency_id' => Currency::where('code', 'EUR')->value('id'), 'expense_date' => '2026-11-30', 'amount' => 1234, 'notes' => 'Demo Shop']);
    $expense->addMediaFromString($pdf->output())->usingFileName('demo-shop.pdf')->toMediaCollection('receipts');
}
