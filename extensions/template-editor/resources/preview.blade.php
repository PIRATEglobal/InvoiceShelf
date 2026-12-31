@php
$language = ($design->language ?? 'de') === 'company' ? ($company->language ?? 'de') : ($design->language ?? 'de');
$dictionary = $language === 'en' ? json_decode(file_get_contents(module_path('TemplateEditor','resources/english.json')),true,8,JSON_THROW_ON_ERROR) : [];
$translate = static fn ($value) => $dictionary[$value] ?? $value;
@endphp
{{-- All layout values come from the closed design schema. All text is escaped. --}}
<!DOCTYPE html><html lang="{{ $language }}"><head><meta charset="utf-8"><title>Muster · {{ $design->name }}</title>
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
</style></head><body>
<header>MUSTER · Testdaten für Empfänger und Rechnung · Keine Zahlungsaufforderung</header>
<footer>
<table><tr><td style="width:49%"><b>{{ $company->name ?: 'Firmenname fehlt' }}</b><br>
{{ $company->street ?: 'Anschrift fehlt' }}<br>{{ $company->city }} {{ $company->country }}
@if($company->vat)<br>{{ $translate('USt-IdNr.') }} {{ $company->vat }} @endif
@if($company->tax && (($design->fields->tax ?? false) || !$company->vat))<br>{{ $translate('Steuernr.') }} {{ $company->tax }} @endif
</td><td>{{ $translate('Überweisung an') }} {{ $company->name ?: '–' }}<br>IBAN {{ $scenario==='missing' ? 'fehlt' : ($company->iban ?: 'nicht verfügbar') }}
@if(($design->fields->bic ?? false) && $company->bic)<br>BIC {{ $company->bic }} @endif
<br>{{ $translate('Verwendungszweck') }} RE-001</td></tr></table>
</footer>
<div style="margin-left:{{ $design->logoX*.65 }}%;font-size:{{ $design->format->logo->size*.75 }}pt">
@if($company->logo)<img alt="" style="height:{{ $design->format->logo->size*1.125 }}pt;max-width:100%" src="{{ $company->logo }}">
@else<b>{{ $company->name ?: 'Firmenname fehlt' }}</b> @endif
</div>
@foreach($design->order as $id)
@php $f=$design->format->{$id}; @endphp
@continue(($id==='period' && $scenario==='none') || ($f->show!=='always' && ($f->show==='reverse')!==$reverse))
<div class="{{ $id }}" style="margin-top:{{ $f->gap*.75 }}pt;font-size:{{ $f->size*.75 }}pt;text-align:{{ $f->align }}">
@switch($id)
@case('address')
<table><tr><td style="width:55%">{{ $translate('Rechnung an') }}<br><b>{{ $reverse?'Näidis OÜ':($scenario==='long'?'Musterwerk für digitale Kommunikation und Stadtentwicklung GmbH':'Musterwerk GmbH') }}</b><br>Beispielweg 12<br>{{ $reverse?'10111 Tallinn · Estland':'50667 Köln' }}
@if($reverse)<br>{{ $translate('USt-IdNr.') }} EE XXX XXX XXX @endif
</td><td>{{ $translate('Rechnungsnr.') }} RE-001<br>{{ $translate('Datum') }} 31.12.2026
@if($design->fields->customer ?? false)<br>{{ $translate('Kundennr.') }} K-102 @endif
@if($design->fields->reference ?? false)<br>{{ $translate('Bestellnr.') }} PO-42 @endif
@if($design->fields->project ?? false)<br>{{ $translate('Projekt') }} Atelier @endif
@if($design->layout!=='Klar')<br>{{ $translate('Fällig am') }} 14.01.2027 @endif
</td></tr></table>
@break
@case('title'){{ $translate('Rechnung') }} @break
@case('subject')<b>{{ $translate('Konzeption und Beratung · Dezember 2026') }}</b> @break
@case('period')Leistungszeitraum 01.12. – 31.12.2026 @break
@case('items')
<table><thead><tr><th style="width:41%">{{ $translate('Leistung') }}</th><th style="width:13%">{{ $translate('Menge') }}</th><th>{{ $translate('Einzelpreis') }}</th><th>{{ $translate('Betrag') }}</th></tr></thead><tbody>
@foreach($rows as $row)
<tr><td>{{ $translate($row['label']) }}</td><td>{{ $row['qty'] }}</td><td>{{ $money($row['unit']) }}</td><td>{{ $money($row['qty']*$row['unit']) }}</td></tr>
@endforeach
</tbody></table>
<div class="summary"><table><tr><td>{{ $translate('Netto') }}</td><td>{{ $money($subtotal) }}</td></tr>
@if(!$reverse)<tr><td>{{ $translate('Umsatzsteuer 19 %') }}</td><td>{{ $money($tax) }}</td></tr> @endif
<tr class="total"><td>{{ $translate('Gesamtbetrag') }}</td><td>{{ $money($subtotal+$tax) }}</td></tr></table>
@if($design->layout==='Klar')<div style="margin-top:7pt">{{ $translate('Fällig am') }} <b>14.01.2027</b></div> @endif
@if($reverse)<div style="margin-top:7pt">{{ $translate('Steuerschuldnerschaft des Leistungsempfängers (Reverse Charge)') }}</div> @endif
</div>
@break
@default
<div style="white-space:pre-wrap">{{ $translate($design->{$id}) }}</div>
@endswitch
</div>
@endforeach
</body></html>
