{{-- Test fixture only. No user-authored Blade, dynamic includes or editor dependencies. --}}
@php
    $companyId = (int) $invoice->company_id;
    $documentId = (int) $invoice->id;
    $snapshot = json_decode(\Illuminate\Support\Facades\Storage::disk('pdf_templates')->get("studio/$companyId/$documentId.json") ?? '', true);
    abort_unless(is_array($snapshot)
        && ($snapshot['schema'] ?? null) === 1
        && ($snapshot['company'] ?? null) === $companyId
        && ($snapshot['invoice'] ?? null) === $documentId
        && is_int($snapshot['revision'] ?? null) && $snapshot['revision'] > 0
        && is_string($snapshot['heading'] ?? null) && trim($snapshot['heading']) !== '', 409);
    $design = $snapshot['design'] ?? null;
    if ($design !== null) {
        abort_unless(is_array($design) && in_array($design['layout'] ?? '', ['Pur','Klar','Edition'], true)
            && preg_match('/^#[a-fA-F0-9]{6}$/D', $design['color'] ?? '')
            && $invoice->customer && (int) $invoice->customer->company_id === $companyId, 409);
        $recipient = $invoice->customer->billingAddress;
        abort_unless($recipient && trim((string) $recipient->name) !== '', 409);
    }
@endphp
<!DOCTYPE html>
<html><head><meta charset="UTF-8"><style>
body { font: 12pt DejaVu Sans; color: #172f46; margin: 18mm; }
h1 { font-size: 22pt; border-bottom: 2pt solid #10766e; padding-bottom: 10pt; }
@if ($design)
body {font-size:9pt;margin:8mm;}
h1 {color:{{ $design['color'] }};border-color:{{ $design['color'] }};font-family:{{ $design['layout']==='Edition' ? 'DejaVu Serif' : 'DejaVu Sans' }};}
td,th {padding:4pt 2pt;vertical-align:top;}
.text-right{text-align:right}
.item-row td{border-bottom:0.4pt solid #ddd}
.items-table{border-collapse:collapse;table-layout:fixed}
.item-description{overflow-wrap:anywhere}
@endif
</style></head>
<body>
<p>PREVIEW · {{ $invoice->invoice_number }}</p>
<h1>{{ $snapshot['heading'] }}</h1>
<p>Revision {{ $snapshot['revision'] }}</p>
@if ($design)
@if ($logo)<img style="height:25pt" alt="" src="{{ \App\Platform\Pdf\Rendering\ImageUtils::toBase64Src($logo) }}">@endif
<p>{{ $invoice->company->name }} · {{ $invoice->formattedInvoiceDate }}</p>
<p>{{ $recipient->name }}<br>{{ $recipient->address_street_1 }}<br>
{{ $recipient->address_street_2 }}<br>{{ $recipient->zip }} {{ $recipient->city }}<br>{{ $recipient->country?->name }}</p>
@include('app.pdf.invoice.partials.table')
<p>Fällig am {{ $invoice->formattedDueDate }}</p>
<p>{{ $design['thanks'] }}</p>
@endif
</body></html>
