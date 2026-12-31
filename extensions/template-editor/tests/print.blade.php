{{-- Trusted synthetic layout experiment, never installed as an invoice template. --}}
@php ob_start(); @endphp
<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@page{margin:0}body{margin:0}.page{position:relative;height:838pt}.box,.line{position:absolute}.line{white-space:pre;line-height:1}
</style></head><body>
@foreach($printFixture['pages'] as $page)
<div class="page" style="{{ $loop->first ? '' : 'page-break-before:always' }}">
@foreach($page['boxes'] as [$x,$y,$w,$h,$color])
<div class="box" style="left:{{floatval($x)}}pt;top:{{floatval($y)}}pt;width:{{floatval($w)}}pt;height:{{floatval($h)}}pt;background:{{preg_match('/^#[a-f0-9]{6}$/D',$color)?$color:'#000'}}"></div>
@endforeach
@foreach($page['lines'] as $line)
@php
$family = $line['serif']?'DejaVu Serif':'DejaVu Sans';
$weight = $line['bold']?'bold':'normal';
$font = $fontMetrics->getFont($family,$weight);
$width = $fontMetrics->getTextWidth($line['text'],$font,$line['size']);
$size = $line['size'] * min(1,$line['width']/max(0.01,$width));
@endphp
<div class="line" style="left:{{floatval($line['x'])}}pt;top:{{floatval($line['y'])+0.26*$line['size']}}pt;font-family:{{$family}};font-weight:{{$weight}};font-size:{{$size}}pt;color:{{preg_match('/^#[a-f0-9]{6}$/D',$line['color'])?$line['color']:'#000'}}">{{ $line['text'] }}</div>
@endforeach
</div>
@endforeach
</body></html>
@php
// Avoid creating thousands of empty whitespace frames between positioned runs.
echo preg_replace('/>\s+</', '><', ob_get_clean());
@endphp
