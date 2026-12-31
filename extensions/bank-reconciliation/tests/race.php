<?php

use App\Domains\Accounts\Models\CompanySetting;
use App\Domains\Accounts\Models\User;
use App\Domains\Money\Models\Currency;
use App\Domains\Receivables\Models\Payment;
use App\Domains\Sales\Models\Invoice;
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Notification;
use Modules\BankReconciliation\BankController;
use Silber\Bouncer\BouncerFacade;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;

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
if (DB::connection()->getDatabaseName() !== getenv('DB_DATABASE')) {
    exit(3);
}
Http::preventStrayRequests();
Mail::fake();
Notification::fake();
DB::statement('PRAGMA busy_timeout=5000');
$user = User::where('email', 'demo@invoiceshelf.com')->firstOrFail();
auth()->setUser($user);
$company = $user->companies()->firstOrFail()->id;
BouncerFacade::scope()->to($company);
$controller = app(BankController::class);
$request = function (array $payload = []) use ($company, $user, $app) {
    $r = Request::create('/api/v1/bank-reconciliation/'.$company, $payload ? 'POST' : 'GET', [], [], [], ['CONTENT_TYPE' => 'application/json', 'HTTP_ACCEPT' => 'application/json', 'HTTP_COMPANY' => (string) $company], json_encode($payload));
    $r->setUserResolver(fn () => $user);
    $app->instance('request', $r);

    return $r;
};
if ($argv[1] === 'seed') {
    $currency = Currency::where('code', 'EUR')->firstOrFail();
    CompanySetting::setSettings(['currency' => (string) $currency->id], $company);
    $invoice = Invoice::factory()->create(['invoice_number' => 'RE-8745', 'company_id' => $company, 'status' => 'SENT', 'paid_status' => 'UNPAID', 'total' => 123456, 'due_amount' => 123456, 'currency_id' => $currency->id, 'type' => 'INVOICE', 'invoice_date' => '2026-12-01']);
    $invoice->customer->forceFill(['currency_id' => $currency->id, 'company_id' => $company])->save();
    $a = $controller->account($request(['name' => 'Race']), $company)->getData(true)['a'];
    $input = ['csv' => base64_encode("Datum;Betrag;Verwendungszweck\n31.12.2026;1234,56;RE-8745"), 'booked_eur' => true];
    $p = $controller->preview($request($input), $company, $a)->getData(true);
    $controller->store($request($input + ['review' => $p['review']]), $company, $a);
    $data = $controller->index($request(), $company)->getData(true);
    $choice = collect($data['choices'])->firstWhere('id', $invoice->id);
    file_put_contents('race.json', json_encode([$a, $data['rows'][0]['id'], ['action' => 'book', 'invoice' => $invoice->id, 'revision' => $choice['revision']], Payment::count()]));
    exit(0);
}
[$a,$entry,$confirm,$before] = json_decode(file_get_contents('race.json'), true);
if ($argv[1] === 'verify') {
    $codes = [trim(file_get_contents('first.result')), trim(file_get_contents('second.result'))];
    sort($codes);
    if ($codes !== ['200', '409'] || Payment::count() !== $before + 1 || (int) Invoice::findOrFail($confirm['invoice'])->due_amount !== 0 || DB::table('br_entries')->where('state', 'booked')->whereNotNull('payment_id')->count() !== 1) {
        throw new RuntimeException('Unexpected payment outcome '.json_encode($codes));
    }
    echo "Two concurrent controller calls, one payment, one conflict, fresh balance verified\n";
    exit(0);
}
touch($argv[1].$argv[2].'.ready');
$end = microtime(true) + 10;
while (! is_file('first'.$argv[2].'.ready') || ! is_file('second'.$argv[2].'.ready')) {
    if (microtime(true) > $end) {
        exit(4);
    }
    usleep(10000);
}
try {
    echo $controller->decide($request($confirm), $company, $a, $entry)->getStatusCode();
} catch (HttpExceptionInterface $e) {
    echo $e->getStatusCode();
}
Mail::assertNothingSent();
Mail::assertNothingQueued();
