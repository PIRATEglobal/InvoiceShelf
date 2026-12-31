@if($plain)
{!! e(implode("\n\n", $parts)) !!}
@foreach($links as $label => $href)

{!! e($label.' — '.$href) !!}
@endforeach
@else
<!doctype html>
<html lang="de">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body style="margin:0;background-color:#fff;color:#20242a;text-align:left">
<div style="padding:{{ $receipt ? '16px 24px 24px' : '0' }};font:16px/1.5 Arial,sans-serif;text-align:left;overflow-wrap:anywhere">
@if($receipt)
<div data-studio-receipt="{{ $receipt }}" style="padding-right:134px;font-size:14px;color:#434b55">
Von {{ $data['from'] }}<br>An {{ $data['to'] }}<br>
@foreach(['cc'=>'Cc','bcc'=>'Bcc'] as $key=>$label)
@if(!empty($data[$key]))
{{ $label }} {{ implode(', ', (array) $data[$key]) }}<br>
@endif
@endforeach
<strong>{{ $data['subject'] }}</strong>
</div>
<section aria-label="Anhänge" style="border-bottom:1px solid #ddd;margin:12px 0 20px;padding:12px 14px;background-color:#f5f7fa;border-radius:6px;font-size:14px">
@if($pdf)
<strong>1 Anhang</strong> · {{ $data['attach']['filename'] }} · {{ strlen($pdf) >= 1048576 ? number_format(strlen($pdf)/1048576, 1, ",", ".")." MB" : ceil(strlen($pdf)/1024)." KB" }}
<details style="margin-top:6px">
<summary style="cursor:pointer;color:#174e94">PDF ansehen</summary>
<object type="application/pdf" width="100%" height="620" data="#studio-attachment">Bitte lade die PDF zur Ansicht herunter.</object>
</details>
<a style="display:inline-block;margin-top:6px" download="{{ $data['attach']['filename'] }}" href="#studio-attachment">PDF herunterladen</a>
@else
<strong>Kein PDF-Anhang.</strong> Die Rechnung wird als Link bereitgestellt.
@endif
</section>
@endif
@if($layout === 'business')
<div style="margin-bottom:24px;padding-bottom:12px;border-bottom:1px solid #ddd">@if($data['company']['logo'])
<img src="{{ $data['company']['logo'] }}" alt="{{ $data['company']['name'] }}" style="max-width:160px;max-height:52px">
@else
<strong>{{ $data['company']['name'] }}</strong>
@endif</div>
@endif
@foreach($parts as $part)
<p style="margin:0 0 16px;font:16px/1.5 Arial,sans-serif;color:#20242a;text-align:left">{!! nl2br(e($part)) !!}</p>
@endforeach
@foreach($links as $label => $href)
<p style="text-align:left"><a href="{{ $href }}" rel="noopener noreferrer">{{ $label }}</a></p>
@endforeach
</div>
</body></html>
@endif
