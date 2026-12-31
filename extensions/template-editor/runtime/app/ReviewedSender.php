<?php

namespace Modules\TemplateRuntime;

use App\Domains\Sales\Contracts\InvoiceEmailSender;
use App\Domains\Sales\Models\Invoice;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Validation\ValidationException;

final class ReviewedSender implements InvoiceEmailSender
{
    public function __construct(private InvoiceEmailSender $next) {}

    private static function fingerprint(array $data, string $layout): string
    {
        $invoice = $data['invoice'];

        $document = Invoice::where('company_id', $invoice['company_id'])
            ->with(['items.taxes', 'taxes', 'customer.billingAddress', 'company.address'])
            ->findOrFail($invoice['id']);

        return hash('sha256', json_encode([
            auth()->id(), $invoice['company_id'], $invoice['id'], $layout,
            $invoice['updated_at'] ?? null, $invoice['invoice_number'], $invoice['total'],
            $document->getAttributes(), $document->items->toArray(), $document->taxes->toArray(),
            $document->customer->getAttributes(), $document->customer->billingAddress?->getAttributes(),
            $document->company->getAttributes(), $document->company->address?->getAttributes(),
            $data['subject'], $data['body'], $data['payment_link'] ?? null,
            $data['from'], $data['to'], ($data['cc'] ?? null) ?: null, ($data['bcc'] ?? null) ?: null,
            $data['attach']['filename'], (bool) $data['attach']['data'],
        ], JSON_THROW_ON_ERROR));
    }

    public static function key(int $company, int $invoice): string
    {
        return 'studio-mail:'.auth()->id().':'.$company.':'.$invoice;
    }

    public static function remember(array $data, string $layout, string $pdf): string
    {
        $token = bin2hex(random_bytes(32));
        $key = self::key($data['invoice']['company_id'], $data['invoice']['id']);
        $snapshot = ['token' => $token, 'fingerprint' => self::fingerprint($data, $layout), 'bytes' => Crypt::encryptString($pdf)];
        abort_unless(Cache::lock($key.':read', 10)->get(fn () => Cache::put($key, $snapshot, now()->addMinutes(10))), 503);

        return $token;
    }

    public function send(array $data, bool $creditNote): void
    {
        if (! $creditNote && request()->isMethod('post') && request()->is('api/v1/invoices/*/send')) {
            $token = request()->header('X-Studio-Preview', '');
            $layout = InvoiceMailView::layout($data);
            $receipt = preg_match('/^[a-f0-9]{64}$/D', $token);
            if ($receipt || $layout !== 'native') {
                $key = self::key($data['invoice']['company_id'], $data['invoice']['id']);
                $encrypted = $receipt ? Cache::lock($key.':read', 10)->get(function () use ($key, $token, $data, $layout) {
                    $snapshot = Cache::get($key);
                    if (! $snapshot || ! hash_equals($snapshot['token'], $token) || $snapshot['fingerprint'] !== self::fingerprint($data, $layout)) {
                        return null;
                    }

                    return Cache::forget($key) ? $snapshot['bytes'] : null;
                }) : null;
                if (! $encrypted) {
                    throw ValidationException::withMessages(['body' => 'Bitte öffne die Vorschau erneut. Sie ist abgelaufen oder die Rechnung wurde geändert.']);
                }
                if ($data['attach']['data']) {
                    $data['attach']['data'] = new class(Crypt::decryptString($encrypted))
                    {
                        public function __construct(private string $pdf) {}

                        public function output(): string
                        {
                            return $this->pdf;
                        }
                    };
                }
            }
        }
        $data['studioInvoice'] = ! $creditNote;
        $this->next->send($data, $creditNote);
    }
}
