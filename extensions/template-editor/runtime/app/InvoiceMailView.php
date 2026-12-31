<?php

namespace Modules\TemplateRuntime;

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
        // The company editor and per-message form own all content and placeholders.
        $body = preg_replace('~</(?:p|div)>~i', "\n\n", $data['body']);
        $body = preg_replace('~<br\s*/?>|</br>~i', "\n", $body);
        $body = trim(html_entity_decode(strip_tags($body), ENT_QUOTES | ENT_HTML5, 'UTF-8'));
        $body = preg_replace('/\R{2,}/u', "\n\n", $body);
        $parts = explode("\n\n", $body);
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
