<?php

namespace Modules\TemplateRuntime;

use App\Domains\Sales\Models\Invoice;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\View;
use Illuminate\Support\ServiceProvider;

// Rendering and revision selection remain available without the editor.
final class GuardProvider extends ServiceProvider
{
    public function boot(): void
    {
        Event::listen('invoiceshelf.invoice.cloned', [PublishedInvoice::class, 'pinClone']);
        Invoice::created([PublishedInvoice::class, 'pinRecurring']);
        // Append after the native disk. Never replace or intercept a stock template.
        View::addNamespace('studio_runtime', __DIR__.'/../resources/views');
        View::addNamespace('pdf_templates', __DIR__.'/../resources/guard');
    }
}
