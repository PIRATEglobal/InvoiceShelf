@php
    $runtime = \Nwidart\Modules\Facades\Module::find('TemplateRuntime');
    abort_unless($runtime?->isEnabled() && isset($invoice) && \Illuminate\Support\Facades\Schema::hasTable('studio_bindings'), 409, 'Published template unavailable. Review required.');
    $release = \Modules\TemplateRuntime\PublishedInvoice::read($invoice);
    $design = $release->package->design;
    $company = $release->company;
    $reverse = $invoice->taxes->contains(fn ($tax) => $tax->taxType?->tax_category_code === 'AE')
        || $invoice->items->contains(fn ($item) => $item->taxes->contains(fn ($tax) => $tax->taxType?->tax_category_code === 'AE'));
    abort_unless(\App\Domains\Sales\Application\InvoiceRecipient::complete($invoice->customer),422);
    $previousLocale = app()->getLocale();
    try {
        app()->setLocale(($design->language ?? 'de') === 'company' ? ($company->language ?? 'de') : ($design->language ?? 'de'));
        echo view('studio_runtime::invoice', get_defined_vars())->render();
    } finally {
        app()->setLocale($previousLocale);
    }
@endphp
