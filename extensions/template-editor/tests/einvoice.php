<?php

use App\Domains\Accounts\Models\User;
use App\Platform\Operations\Models\Setting;
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Modules\EInvoicing\Application\EInvoiceBuilder;
use Modules\EInvoicing\Application\EInvoicingSettings;
use Modules\EInvoicing\Application\Readiness;
use Modules\EInvoicing\Pdf\FacturXAttachmentProvider;
use Modules\TemplateEditor\DraftController;
use Modules\TemplateEditor\ReleaseController;
use Modules\TemplateRuntime\PublishedInvoice;
use Silber\Bouncer\BouncerFacade;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;
use Tests\Conformance\Support\ConformanceEnvironment;
use Tests\Support\InvoiceDocumentScenario;
use Tests\TestCase;

if (getenv('APP_ENV') !== 'testing' || ! is_file('probe-temporary-checkout') || getenv('DB_CONNECTION') !== 'sqlite' || getenv('DB_DATABASE') !== getcwd().'/cold.sqlite') {
    exit(2);
}
require 'vendor/autoload.php';
$app = require 'bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();
Mail::fake();
set_exception_handler(static function (Throwable $e): never {
    fwrite(STDERR, (string) $e);
    exit(1);
});
Http::preventStrayRequests();
function verifyStudioInvoice(bool $condition, string $message): void
{
    if (! $condition) {
        throw new RuntimeException($message);
    }
}
if (($argv[1] ?? '') === 'replay') {
    [$companyId, $id] = json_decode(file_get_contents('ids.json'), true);
    verifyStudioInvoice(! class_exists(TestCase::class), 'dev dependencies active');
    $xml = app(EInvoiceBuilder::class)->build($companyId, $id)?->xml;
    verifyStudioInvoice($xml === file_get_contents('host.xml'), 'production dependency XML differs');
    echo "Production dependency XML replay passed\n";
    exit;
}
foreach (['DatabaseSeeder', 'DemoSeeder'] as $name) {
    verifyStudioInvoice(Artisan::call('db:seed', ['--class' => $name, '--force' => true]) === 0, Artisan::output());
}
$company = User::findOrFail(1)->companies()->firstOrFail();
$invoice = InvoiceDocumentScenario::seed($company);
$companyId = $company->id;
$id = $invoice->id;
$settings = app(EInvoicingSettings::class);
$settings->save($companyId, ['enabled' => true, 'iban' => 'DE02120300000000202051', 'bic' => 'BYLADEM1001']);
$builder = app(EInvoiceBuilder::class);
$result = $builder->build($companyId, $id);
verifyStudioInvoice($result?->isValid() === true, json_encode($result?->missingKeys()));
verifyStudioInvoice($builder->build($companyId + 9999, $id) === null, 'foreign company');
$attachment = app(FacturXAttachmentProvider::class)->attachmentFor($companyId, $id);
verifyStudioInvoice($attachment?->xml === $result->xml, 'attachment differs');
echo 'Host readiness '.json_encode(app(Readiness::class)->forInvoice($companyId, $id)).PHP_EOL;
$invoice->customer->forceFill(['name' => 'Display Alias', 'company_name' => 'Legal GmbH'])->save();
$invoice->customer->billingAddress()->update(['name' => 'Billing GmbH']);
verifyStudioInvoice(in_array('buyer_name', $builder->build($companyId, $id)->missingKeys(), true), 'conflicting billing recipient');
$invoice->customer->forceFill(['company_name' => 'Billing GmbH'])->save();
$changed = $builder->build($companyId, $id);
verifyStudioInvoice($changed?->isValid() === true && $changed->xml !== $result->xml, 'stale invoice XML');
$doc = new DOMDocument;
$doc->loadXML($changed->xml, LIBXML_NONET);
$buyer = (new DOMXPath($doc))->evaluate('string(//*[local-name()="BuyerTradeParty"]/*[local-name()="Name"])');
verifyStudioInvoice($buyer === 'Billing GmbH' && ! str_contains($changed->xml, 'Display Alias'), 'wrong BT-44 '.json_encode([$buyer, $invoice->customer->fresh()->billingAddress->name, str_contains($changed->xml, 'Display Alias')]));
file_put_contents('host.xml', $changed->xml);
if ($host = getenv('CONFORMANCE_GOTENBERG_HOST')) {
    verifyStudioInvoice(preg_match('~^http://127[.]0[.]0[.]1:[0-9]{1,5}$~D', $host) === 1, 'Expected a local test renderer');
    config([
        'pdf.driver' => 'gotenberg',
        'pdf.connections.gotenberg.host' => $host,
        'network.allowed_private_hosts.gotenberg' => [$host],
        'pdf.connections.gotenberg.pdfa' => null,
    ]);
    Http::allowStrayRequests([$host.'/version', $host.'/health']);
    $actor = User::findOrFail(1);
    Auth::setUser($actor);
    BouncerFacade::scope()->to($companyId);
    foreach (['template-editor:view', 'template-editor:apply', 'template-editor:publish', 'e-invoicing:manage-settings'] as $ability) {
        BouncerFacade::allow($actor)->to($ability);
    }
    $controller = app(ReleaseController::class);
    $makeRequest = static function (array $body) use ($actor, $companyId) {
        $request = Request::create('/', 'POST', [], [], [], ['CONTENT_TYPE' => 'application/json', 'HTTP_COMPANY' => (string) $companyId], json_encode($body));
        $request->setUserResolver(fn () => $actor);

        return $request;
    };
    request()->headers->set('company', (string) $companyId);
    $invoice->forceFill(['status' => 'DRAFT', 'sent' => false])->save();
    $previous = 0;
    foreach (['Pur', 'Klar', 'Edition'] as $layout) {
        $draft = (string) Str::uuid();
        $design = json_decode(file_get_contents("tests/Feature/$layout.preset.json"));
        app(DraftController::class)->append($makeRequest((array) $design), $companyId, $draft, 0);
        $review = $controller->review($makeRequest([]), $companyId, $draft, 1)->getData();
        $release = $controller->publish($makeRequest(['confirm' => true, 'ticket' => $review->ticket]), $companyId, $draft, 1)->getData();
        $controller->bind($makeRequest(['confirm' => true, 'previous' => $previous]), $companyId, $release->release, 'invoice', $id);
        $previous = $release->release;
        $invoice->refresh();
        verifyStudioInvoice($invoice->template_name === 'studio', 'studio template not bound');
        request()->query->set('preview', '1');
        $markup = $invoice->getPDFData()->render();
        request()->query->remove('preview');
        verifyStudioInvoice(substr_count($markup, 'Billing GmbH') === 2 && ! str_contains($markup, 'Display Alias') && str_contains($markup, 'DE02120300000000202051'), 'billing block or invoice note differs');
        $file = base_path('hybrid-test.pdf');
        file_put_contents($file, $invoice->fresh()->getPDFData()->output());
        $pages = (new \Smalot\PdfParser\Parser)->parseFile($file)->getPages();
        verifyStudioInvoice(count($pages) === 1, "$layout: two items generated ".count($pages).' pages');
        $text = $pages[0]->getText();
        foreach (['Consulting', 'Support', 'Billing GmbH', 'Marienplatz 1', 'DE123456789', 'DE02120300000000202051', '297,50'] as $token) {
            verifyStudioInvoice(str_contains($text, $token), "$layout: missing $token on first page");
        }
        echo "$layout two items and footer on one page\n";
        // Stretch the real item table without changing any persisted invoice or XML.
        $extra = '';
        for ($i = 1; $i <= 85; $i++) {
            $extra .= sprintf('<tr class="item-row"><td colspan="5">LINE%03d</td></tr>', $i);
        }
        $long = preg_replace('/<tr class="item-row">/', $extra.'$0', $markup, 1);
        $request = \Gotenberg\Gotenberg::chromium($host)->pdf()->emulateScreenMediaType()
            ->paperSize(8.27, 11.69)->html(\Gotenberg\Stream::string('index.html', $long));
        $bytes = (string) \Gotenberg\Gotenberg::send($request)->getBody();
        $sheets = (new \Smalot\PdfParser\Parser)->parseContent($bytes)->getPages();
        verifyStudioInvoice(count($sheets) > 1, "$layout: missing page break");
        $lines = [];
        foreach ($sheets as $sheet) {
            $text = $sheet->getText();
            verifyStudioInvoice(substr_count($text, 'DE02120300000000202051') === 1 && preg_match('/LINE\d+|Consulting|Support|297,50|Vielen Dank/', $text), "$layout: missing or isolated footer");
            preg_match_all('/LINE(\d{3})/', $text, $matches);
            array_push($lines, ...array_map('intval', $matches[1]));
        }
        verifyStudioInvoice($lines === range(1, 85), "$layout: lost or duplicated rows");
        echo "$layout repeated footer on ".count($sheets)." pages\n";
        $report = ConformanceEnvironment::validateWithMustang($file);
        verifyStudioInvoice($report->isValid(), $report->summary());
        $report = ConformanceEnvironment::validateWithVeraPdf($file);
        verifyStudioInvoice($report->isCompliant(), $report->summary());
        echo "$layout passed Mustang and veraPDF\n";
    }
    $settings->save($companyId, ['enabled' => true, 'iban' => 'DE89370400440532013000', 'bic' => 'BYLADEM1001']);
    try {
        PublishedInvoice::read($invoice->fresh());
        throw new RuntimeException('Changed payment details went unnoticed.');
    } catch (HttpExceptionInterface $exception) {
        verifyStudioInvoice($exception->getStatusCode() === 409, 'wrong response for changed account');
    }
    $settings->save($companyId, ['enabled' => true, 'iban' => 'DE02120300000000202051', 'bic' => 'BYLADEM1001']);
    $invoice->forceFill(['status' => 'SENT'])->save();
    echo "Studio template release pinned to synthetic invoice\n";
    $state = app(Readiness::class)->forInvoice($companyId, $id);
    verifyStudioInvoice($state['ready'] && $state['capable'] && ! $state['fallback'], json_encode($state));
    Setting::setSetting('save_pdf_to_disk', 'YES');
    verifyStudioInvoice($invoice->fresh()->generatePDF('invoice', 'hybrid-test') === true, 'archive failed');
    $archive = $invoice->fresh()->getGeneratedPDF('invoice');
    verifyStudioInvoice($archive && is_file($archive['path']), 'archive unavailable');
    $pdf = file_get_contents($archive['path']);
    $file = base_path('hybrid-test.pdf');
    file_put_contents($file, $pdf);
    $mustang = ConformanceEnvironment::validateWithMustang($file);
    verifyStudioInvoice($mustang->isValid(), $mustang->summary());
    $vera = ConformanceEnvironment::validateWithVeraPdf($file);
    verifyStudioInvoice($vera->isCompliant(), $vera->summary());
    $invoice->customer->billingAddress()->update(['name' => 'Changed GmbH']);
    verifyStudioInvoice($invoice->fresh()->getPDFData()->output() === $pdf, 'mail or download reconstructed original');
    verifyStudioInvoice($invoice->fresh()->getGeneratedPDFOrStream('invoice')->getContent() === $pdf, 'portal reconstructed original');
    verifyStudioInvoice($invoice->fresh()->generatePDF('invoice', 'changed', true) === true, 'archive retry failed');
    $stored = $invoice->fresh()->getGeneratedPDF('invoice');
    verifyStudioInvoice($stored && hash_file('sha256', $stored['path']) === hash('sha256', $pdf), 'original archive changed');
    $invoice->customer->billingAddress()->update(['name' => 'Billing GmbH']);
    echo "Real hybrid PDF passed Mustang and veraPDF\n";
}
foreach (['name' => '  ', 'address_street_1' => '', 'city' => '', 'zip' => ''] as $field => $empty) {
    $old = $invoice->customer->billingAddress()->firstOrFail()->getAttribute($field);
    $invoice->customer->billingAddress()->update([$field => $empty]);
    verifyStudioInvoice(! $builder->build($companyId, $id)->isValid(), 'missing '.$field);
    verifyStudioInvoice(app(FacturXAttachmentProvider::class)->attachmentFor($companyId, $id) === null, 'stale XML after clearing '.$field);
    $invoice->customer->billingAddress()->update([$field => $old]);
}
echo 'Synthetic buyer BT-44: '.$buyer.PHP_EOL;
$settings->save($companyId, ['enabled' => true]);
verifyStudioInvoice(! $builder->build($companyId, $id)->isValid(), 'missing payment account');
verifyStudioInvoice(app(FacturXAttachmentProvider::class)->attachmentFor($companyId, $id) === null, 'stale attachment');
$settings->save($companyId, ['enabled' => true, 'iban' => 'DE02120300000000202051', 'bic' => 'BYLADEM1001']);
file_put_contents('ids.json', json_encode([$companyId, $id]));
Mail::assertNothingSent();
Mail::assertNothingQueued();
echo "E-invoice host and attachment checks passed\n";
