<?php

namespace Modules\TemplateRuntime;

use App\Domains\Sales\Models\Invoice;
use Illuminate\View\View;
use InvoiceShelf\Modules\Contracts\Host\SettingsStore;

final class InvoiceMailView
{
    public static function layout(array $data): string
    {
        $id = (int) ($data['invoice']['company_id'] ?? 0);
        if (! $id || $id !== (int) ($data['company']['id'] ?? 0)) {
            return 'native';
        }
        $layout = app(SettingsStore::class)->getCompany($id, 'module.template-runtime.invoice_mail');

        return in_array($layout, ['personal', 'business'], true) ? $layout : 'native';
    }

    public function compose(View $view): void
    {
        $data = $view->getData()['data'];
        $preview = request()->isMethod('get') && request()->is('api/v1/invoices/*/send/preview') && ! isset($view->getData()['message']) && empty($data['studioInvoice']);
        if (! $preview && empty($data['studioInvoice'])) {
            return;
        }
        $layout = self::layout($data);
        if ($layout === 'native') {
            return;
        }
        $invoice = Invoice::where('company_id', $data['invoice']['company_id'])->findOrFail($data['invoice']['id']);
        $fields = $invoice->getExtraFields();
        $body = preg_replace('~</(?:p|div)>~i', "\n\n", $data['body']);
        $body = preg_replace('~<br\s*/?>|</br>~i', "\n", $body);
        $body = trim(html_entity_decode(strip_tags($body), ENT_QUOTES | ENT_HTML5, 'UTF-8'));
        $body = preg_replace('/\R{2,}/u', "\n\n", $body);
        $facts = [];
        foreach (['INVOICE_NUMBER' => 'Rechnungsnummer', 'INVOICE_TOTAL' => 'Rechnungsbetrag', 'INVOICE_DUE_DATE' => 'Zahlbar bis'] as $key => $label) {
            $value = $fields['{'.$key.'}'];
            if (filled($value) && ! str_contains($body, (string) $value)) {
                $facts[] = $label.': '.preg_replace('/(?<=\d)€/u', ' €', $value);
            }
        }
        $parts = explode("\n\n", $body);
        $position = count($parts);
        foreach ($parts as $index => $part) {
            if (preg_match('/^(Vielen (lieben )?Dank|Herzlichen Dank|LG\b|Liebe Grüße|Viele Grüße|Mit freundlichen Grüßen)/iu', trim($part))) {
                $position = $index;
                break;
            }
        }
        if ($facts) {
            array_splice($parts, $position, 0, [implode("\n", $facts)]);
        }
        $links = [];
        if (! $data['attach']['data']) {
            $links['Rechnung ansehen'] = $data['url'];
        }
        if (! empty($data['payment_link'])) {
            $links['Online bezahlen'] = $data['payment_link'];
        }
        $links = array_filter($links, fn ($url) => in_array(parse_url($url, PHP_URL_SCHEME), ['https', 'http'], true));
        $plain = basename(dirname(app('view')->getFinder()->find('mail::layout'))) === 'text';
        $receipt = null;
        $pdf = '';
        if (! $plain && $preview) {
            $pdf = $data['attach']['data']?->output() ?? '';
            abort_if($data['attach']['data'] && ! str_starts_with($pdf, '%PDF-'), 409);
            $receipt = ReviewedSender::remember($data, $layout, $pdf);
        }
        $view->setPath(__DIR__.'/../resources/views/mail.blade.php');
        $view->with(compact('layout', 'parts', 'links', 'plain', 'receipt', 'pdf'));
    }
}
