<?php

namespace Modules\TemplateRuntime;

use App\Domains\Sales\Models\Invoice;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Gate;

final class AttachmentPreview
{
    public function __invoke(Request $request, int $invoiceId): Response
    {
        $invoice = Invoice::where('company_id', $request->header('company'))->findOrFail($invoiceId);
        Gate::authorize('send invoice', $invoice);
        $snapshot = Cache::get(ReviewedSender::key($invoice->company_id, $invoiceId));
        abort_unless($snapshot && hash_equals($snapshot['token'], (string) $request->header('X-Studio-Preview')), 404);
        $bytes = Crypt::decryptString($snapshot['bytes']);
        abort_unless(str_starts_with($bytes, '%PDF-'), 404);

        return response($bytes, 200, [
            'Content-Type' => 'application/pdf',
            'Cache-Control' => 'private, no-store',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }
}
