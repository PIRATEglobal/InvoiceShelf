<?php

namespace Modules\BankReconciliation;

use App\Domains\Accounts\Models\CompanySetting;
use App\Domains\Money\Models\Currency;
use App\Domains\Receivables\Application\Composition\PaymentComposer;
use App\Domains\Receivables\Application\PaymentService;
use App\Domains\Receivables\Http\Requests\PaymentRequest;
use App\Domains\Receivables\Models\Payment;
use App\Domains\Sales\Models\Invoice;
use Illuminate\Routing\Redirector;
use Illuminate\Routing\Route;
use Illuminate\Support\Facades\Gate;

final class InvoiceBridge
{
    public function access(): void
    {
        Gate::authorize('viewAny', Invoice::class);
        Gate::authorize('viewAny', Payment::class);
    }

    private function open(int $company)
    {
        return Invoice::where('company_id', $company)->where('type', Invoice::TYPE_INVOICE)
            ->whereIn('status', [Invoice::STATUS_SENT, Invoice::STATUS_VIEWED])
            ->whereIn('paid_status', [Invoice::STATUS_UNPAID, Invoice::STATUS_PARTIALLY_PAID])
            ->where('due_amount', '>', 0)->where('currency_id', Currency::where('code', 'EUR')->value('id'));
    }

    public function choices(int $company): array
    {
        return $this->open($company)->with('customer')->orderBy('invoice_number')->get()->map(fn ($i) => [
            'id' => $i->id, 'number' => $i->invoice_number, 'due' => (int) $i->due_amount,
            'customer' => $i->customer?->company_name ?: $i->customer?->name,
            'revision' => hash('sha256', json_encode([$i->id, $i->invoice_number, $i->customer_id, $i->due_amount, $i->updated_at])),
        ])->all();
    }

    public function suggest(array $b, array $choices): array
    {
        $refs = [];
        $amount = [];
        foreach ($choices as $i) {
            if (preg_match('/(?<![\pL\pN-])'.preg_quote($i['number'], '/').'(?![\pL\pN-])/iu', $b['reference'])) {
                $refs[] = $i;
            }
            if ($i['due'] === $b['cents']) {
                $amount[] = $i;
            }
        }
        $match = count($refs) === 1 ? $refs[0] : null;
        $reason = match (true) {
            count($refs) > 1 => 'Mehrere Rechnungen genannt',
            $match && $match['due'] === $b['cents'] => 'Nummer und Betrag stimmen',
            $match && $match['due'] > $b['cents'] => 'Mögliche Teilzahlung',
            (bool) $match => 'Betrag über Restbetrag',
            count($amount) === 1 => 'Nur der Betrag passt',
            count($amount) > 1 => 'Mehrere gleiche Beträge',
            default => 'Keine eindeutige Zuordnung'
        };

        return ['suggestion' => $match && $match['due'] >= $b['cents'] ? $match['id'] : null, 'why' => $reason, 'alternatives' => array_column($refs ?: $amount, 'id')];
    }

    public function book(int $company, object $row, int $id, string $revision): int
    {
        Gate::authorize('create', Payment::class);
        $invoice = $this->open($company)->whereKey($id)->lockForUpdate()->first();
        abort_unless($invoice && $invoice->due_amount >= $row->cents, 409, 'Offener Betrag reicht nicht aus oder Rechnung nicht mehr offen.');
        Gate::authorize('view', $invoice);
        abort_unless(hash_equals(hash('sha256', json_encode([$invoice->id, $invoice->invoice_number, $invoice->customer_id, $invoice->due_amount, $invoice->updated_at])), $revision), 409, 'Rechnung geändert. Bitte neu laden.');
        abort_unless((int) CompanySetting::getSetting('currency', $company) === (int) $invoice->currency_id && (int) $invoice->customer->currency_id === (int) $invoice->currency_id && (int) $invoice->customer->company_id === $company, 422, 'Nur EUR-Unternehmen und EUR-Kunden.');
        $payload = app(PaymentComposer::class)->payment(['date' => $row->day, 'amount' => sprintf('%d.%02d', intdiv($row->cents, 100), $row->cents % 100), 'allocations' => [['invoice_id' => $id]]], $company);
        $form = PaymentRequest::create('/payments', 'POST', $payload);
        $form->headers->set('company', (string) $company);
        $form->headers->set('Accept', 'application/json');
        $form->setUserResolver(fn () => request()->user());
        $form->setContainer(app())->setRedirector(app(Redirector::class));
        $form->setRouteResolver(fn () => (new Route('POST', 'payments', []))->bind($form));
        $form->validateResolved();
        $allocations = $form->validated('allocations');
        abort_unless(count($allocations) === 1 && (int) $allocations[0]['amount'] === (int) $row->cents, 409);

        return app(PaymentService::class)->create($form->getPaymentPayload(), $allocations, $form->validated('customFields') ?? [])->id;
    }
}
