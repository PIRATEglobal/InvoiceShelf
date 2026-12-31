<?php

namespace Modules\TemplateRuntime;

use App\Domains\Sales\Application\InvoiceService;
use App\Domains\Sales\Contracts\InvoiceEmailSender;
use App\Domains\Sales\Models\Invoice;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\View;
use Illuminate\Support\ServiceProvider;
use InvoiceShelf\Modules\Registry;

// Rendering and revision selection remain available without the editor.
final class GuardProvider extends ServiceProvider
{
    public function boot(): void
    {
        if (! $this->app->routesAreCached()) {
            Route::get('api/v1/template-runtime/attachment/{invoiceId}', AttachmentPreview::class)
                ->whereNumber('invoiceId')->middleware(['api', 'auth:sanctum', 'company', 'bouncer', 'throttle:30,1,studio-mail-']);
        }
        Registry::registerSettings('template-runtime', ['sections' => [[
            'title' => 'Rechnungs-E-Mails',
            'fields' => [[
                'key' => 'invoice_mail', 'type' => 'select', 'label' => 'Darstellung',
                'default' => 'native', 'rules' => ['in:native,personal,business'],
                'options' => ['native' => 'InvoiceShelf', 'personal' => 'Persönlich', 'business' => 'Geschäftlich'],
            ]],
        ]]]);
        Registry::registerScript('template-runtime', __DIR__.'/../dist/init.js');
        View::composer('emails.send.invoice', InvoiceMailView::class);
        $this->app->when(InvoiceService::class)
            ->needs(InvoiceEmailSender::class)
            ->give(fn ($app) => new ReviewedSender($app->make(InvoiceEmailSender::class)));
        Event::listen('invoiceshelf.invoice.cloned', [PublishedInvoice::class, 'pinClone']);
        Invoice::created([PublishedInvoice::class, 'pinRecurring']);
        // Append after the native disk. Never replace or intercept a stock template.
        View::addNamespace('studio_runtime', __DIR__.'/../resources/views');
        View::addNamespace('pdf_templates', __DIR__.'/../resources/guard');
    }
}
