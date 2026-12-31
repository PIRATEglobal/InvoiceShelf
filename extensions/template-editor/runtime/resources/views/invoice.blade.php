@php
$language = ($design->language ?? 'de') === 'company' ? ($company->language ?? 'de') : ($design->language ?? 'de');
$dictionary = $language === 'en' ? json_decode(file_get_contents(module_path('TemplateRuntime','resources/views/english.json')),true,8,JSON_THROW_ON_ERROR) : [];
$translate = static fn ($value) => $dictionary[$value] ?? $value;
@endphp
{{-- All layout values come from the closed design schema. All text is escaped. --}}
<!DOCTYPE html><html lang="{{ $language }}"><head><meta charset="utf-8"><title>{{ $invoice->invoice_number }}</title>
<style>
@@page { margin: 24mm 18mm 39mm }
body { margin:0; font:10pt/1.4 {{ $design->font === 'Georgia, serif' ? 'DejaVu Serif' : 'DejaVu Sans' }}; color:#20242a; overflow-wrap:break-word }
header { position:fixed; top:-15mm; font:8pt DejaVu Sans; color:#495368 }
footer { position:fixed; bottom:-32mm; width:100%; height:27mm; border-top:1pt solid {{ $design->color }}; padding-top:4pt; font:{{ min(10,$design->format->footer->size*.75) }}pt DejaVu Sans }
table { width:100%;border-collapse:collapse;table-layout:fixed }
td,th { vertical-align:top; text-align:right; padding:4pt 0; overflow-wrap:break-word }
td:first-child, th:first-child { text-align:left }
.items td { border-bottom:.4pt solid #d6dade; padding:{{ $design->layout==='Edition'?8:5 }}pt 0 }
th { color:{{ $design->color }}; border-bottom:1pt solid {{ $design->color }} }
.title { font-weight:bold;color:{{ $design->color }} }
.summary { page-break-inside:avoid; margin-top:10pt }
.total { font-weight:bold; border-top:1pt solid {{ $design->color }};color:{{ $design->color }} }
@if($design->layout==='Klar')
.total td { background:{{ $design->color }};color:white;padding:7pt }
@elseif($design->layout==='Edition')
.title { font-family:DejaVu Serif; border-top:1pt solid {{ $design->color }};padding-top:6pt }
 @endif
.items-table{table-layout:auto}.text-left{text-align:left}.text-right{text-align:right}
.item-row,.total-display-container{page-break-inside:avoid}
.total-display-container{margin:12pt 0 0 45%}
.total-display-table td{padding:3pt}
.total-display-table [style*="color"]{color:{{ $design->color }} !important;font-weight:bold}
.title{font-size:{{ max(16,$design->format->title->size*.75) }}pt !important}
@if($design->layout==='Klar')
.total-display-table tr:last-child td{background:{{ $design->color }};color:white !important;padding:6pt}
@endif
.items-table td:first-child{padding-right:6pt}
.items-table th,.items-table td{font-size:9pt}
/* Chromium paginates fixed elements outside its print area. Keep the footer
   inside it and reserve space on every sheet, including fragmented tables.
   Dompdf uses the existing margin-based layout above. */
@@supports (display:grid) {
  @@page { margin:24mm 18mm 10mm }
  footer { bottom:0; height:29mm }
  .invoice-sheets { display:table; width:100%; table-layout:fixed }
  .invoice-content { display:table-row-group }
  .footer-space { display:table-footer-group; break-inside:avoid }
  .footer-space > div { height:34mm }
}
</style></head><body>

<footer>
<table><tr><td style="width:49%"><b>{{ $company->name ?: 'Firmenname fehlt' }}</b><br>
{{ $company->street ?: 'Anschrift fehlt' }}<br>{{ $company->city }} {{ $company->country }}
@if($company->vat)<br>{{ $translate('USt-IdNr.') }} {{ $company->vat }} @endif
@if($company->tax && (($design->fields->tax ?? false) || !$company->vat))<br>{{ $translate('Steuernr.') }} {{ $company->tax }} @endif
</td><td>{{ $translate('Überweisung an') }} {{ $company->name ?: '–' }}<br>IBAN {{ $company->iban }}
@if(($design->fields->bic ?? false) && $company->bic)<br>BIC {{ $company->bic }} @endif
<br>{{ $translate('Verwendungszweck') }} {{ $invoice->invoice_number }}</td></tr></table>
</footer>
<div class="invoice-sheets"><div class="invoice-content">
<div style="margin-left:{{ $design->logoX*.65 }}%;font-size:{{ $design->format->logo->size*.75 }}pt">
@if($company->logo)<img alt="" style="height:{{ $design->format->logo->size*1.125 }}pt;max-width:100%" src="{{ $company->logo }}">
@else<b>{{ $company->name ?: 'Firmenname fehlt' }}</b> @endif
</div>
@foreach($design->order as $id)
@php $f=$design->format->{$id}; @endphp
@continue(($f->show!=='always' && ($f->show==='reverse')!==$reverse))
<div class="{{ $id }}" style="margin-top:{{ $f->gap*.75 }}pt;font-size:{{ $f->size*.75 }}pt;text-align:{{ $f->align }}">
@switch($id)
@case('address')
<table><tr><td style="width:55%">
@php $address=$invoice->customer->billingAddress; @endphp
@if(strtoupper($address->country->code)==='DE')
<b>{{ $address->name }}</b><br>{{ $address->address_street_1 }}<br>
@if(filled($address->address_street_2)){{ $address->address_street_2 }}<br>@endif
{{ $address->zip }} {{ $address->city }}<br>{{ $language==='de'?'Deutschland':'Germany' }}
@else
{!! $billing_address !!}
@endif
@if($invoice->customer->tax_id)<br>{{ $invoice->customer->tax_id }}@endif
</td><td>@lang('pdf_invoice_number') {{ $invoice->invoice_number }}<br>
@lang('pdf_invoice_date') {{ $invoice->formattedInvoiceDate }}<br>
@lang('pdf_invoice_due_date') {{ $invoice->formattedDueDate }}
@if(($design->fields->customer ?? false) && $invoice->customer->customer_number)<br>{{ $translate('Kundennr.') }} {{ $invoice->customer->customer_number }}@endif
@if(($design->fields->reference ?? false) && $invoice->reference_number)<br>{{ $invoice->reference_number }}@endif
</td></tr></table>
@break
@case('title'){{ $translate($design->title) }} @break
@case('subject')
@if(!($design->fields->reference ?? false)){{ $invoice->reference_number }}@endif
@break
@case('period')
<table>@include('app.pdf.partials.document-custom-fields',['document'=>$invoice])</table>
@break
@case('items')
@include('app.pdf.invoice.partials.table')
@if($reverse)<p>{{ $translate('Steuerschuldnerschaft des Leistungsempfängers (Reverse Charge)') }}</p>@endif
@break
@default
<div style="white-space:pre-wrap">{{ $translate($design->{$id}) }}</div>
@endswitch
</div>
@endforeach
@if(!in_array('period',$design->order,true))
<table>@include('app.pdf.partials.document-custom-fields',['document'=>$invoice])</table>
@endif
@if($notes)<div>{!! $notes !!}</div>@endif
@include('app.pdf.partials.payment-link')
</div><div class="footer-space" aria-hidden="true"><div></div></div></div>
</body></html>
