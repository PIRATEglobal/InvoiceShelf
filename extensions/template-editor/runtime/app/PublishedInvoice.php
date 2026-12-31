<?php

namespace Modules\TemplateRuntime;

use App\Domains\Sales\Models\Invoice;
use Illuminate\Support\Facades\DB;
use InvoiceShelf\Modules\Contracts\Host\SettingsStore;

final class PublishedInvoice
{
    public static function pinRecurring(Invoice $invoice): void
    {
        if ($invoice->template_name !== 'studio' || ! $invoice->recurring_invoice_id) {
            return;
        }
        self::pinLatest($invoice, 'series', $invoice->recurring_invoice_id);
    }

    public static function pinClone(Invoice $source, Invoice $copy): void
    {
        if ($source->template_name !== 'studio' || $copy->template_name !== 'studio') {
            return;
        }
        abort_unless($source->company_id === $copy->company_id, 409);
        self::pinLatest($copy, 'invoice', $source->id);
    }

    private static function pinLatest(Invoice $invoice, string $kind, int $sourceId): void
    {
        $company = $invoice->company_id;
        $binding = DB::table('studio_bindings')->where(['company_id' => $company, 'kind' => $kind, 'document_id' => $sourceId])->first();
        abort_unless($binding, 409);
        $draft = DB::table('studio_releases')->where(['company_id' => $company, 'id' => $binding->release_id])->value('draft_id');
        abort_unless($draft, 409);
        $latest = DB::table('studio_releases')->where(['company_id' => $company, 'draft_id' => $draft])->orderByDesc('revision')->first();
        self::decode($latest, $company);
        DB::table('studio_bindings')->insert(['company_id' => $company, 'kind' => 'invoice', 'document_id' => $invoice->id, 'release_id' => $latest->id, 'updated_at' => now()]);
    }

    public static function read(Invoice $invoice): object
    {
        $company = $invoice->company_id;
        $binding = DB::table('studio_bindings')->where(['company_id' => $company, 'kind' => 'invoice', 'document_id' => $invoice->id])->first();
        abort_unless($binding, 409);

        $data = self::decode(DB::table('studio_releases')->where(['company_id' => $company, 'id' => $binding->release_id])->first(), $company);
        // Never pair an approved payment account or seller with different XML data.
        if ($invoice->requiresHybridPdf()) {
            $settings = app(SettingsStore::class);
            $seller = $invoice->company;
            abort_unless($seller && $data->company->name === $seller->name
                && $data->company->vat === $seller->vat_id && $data->company->tax === $seller->tax_id
                && $data->company->iban === $settings->getCompany($company, 'module.e-invoicing.iban')
                && $data->company->bic === $settings->getCompany($company, 'module.e-invoicing.bic'),
                409, 'Company details changed. Review the invoice template again.');
        }

        return $data;
    }

    private static function decode(?object $row, int $company): object
    {
        abort_unless($row && hash_equals($row->digest, hash('sha256', $row->snapshot)), 409);
        $data = json_decode($row->snapshot, false, 24, JSON_THROW_ON_ERROR);
        abort_unless($data->company->id === $company && $data->revision === (int) $row->revision && $data->draft === $row->draft_id && $data->package->schema === 1 && $data->package->renderer === 1, 409);

        return $data;
    }
}
