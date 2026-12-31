<?php

namespace Modules\TemplateEditor;

use Illuminate\Http\Request;
use Illuminate\Http\Response;
use InvoiceShelf\Modules\Contracts\Host\ModuleAuthorization;
use InvoiceShelf\Modules\Contracts\Host\SettingsStore;

final class PreviewController
{
    // Preview only. No invoice, counter, archive, queued job or shared view state.
    public function __invoke(Request $request, int $companyId, string $scenario, CompanyProfile $profile, ModuleAuthorization $auth, SettingsStore $settings): Response
    {
        $company = $profile($request, $companyId, $auth, $settings)->getData();
        abort_unless($request->isJson(), 415);
        $design = DesignPackage::read($request->getContent())->design;
        abort_unless(in_array($design->layout, ['Pur', 'Klar', 'Edition'], true), 422);
        $count = match ($scenario) {
            'single' => 1, '30' => 30, '100' => 100,
            'standard','long','reverse','none','missing' => 2,
            default => abort(422),
        };
        $rows = [];
        $subtotal = 0;
        for ($i = 0; $i < $count; $i++) {
            $qty = $i % 2 ? 1 : 2;
            $unit = $i % 2 ? 60000 : 90000;
            $label = ($count > 2 ? ($i + 1).'. ' : '').['Strategieberatung', 'Konzeptentwicklung', 'Projektbegleitung'][$i % 3];
            $rows[] = compact('label', 'qty', 'unit');
            $subtotal += $qty * $unit;
        }
        $reverse = $scenario === 'reverse';
        $tax = $reverse ? 0 : intdiv($subtotal * 19, 100);
        $money = static fn (int $amount): string => number_format($amount / 100, 2, ',', '.').' €';
        $html = view()->file(__DIR__.'/../resources/preview.blade.php', compact('company', 'design', 'rows', 'reverse', 'scenario', 'money', 'subtotal', 'tax'))->render();
        $pdf = app('dompdf.wrapper');
        $pdf->getDomPDF()->getOptions()->setIsRemoteEnabled(false)->setIsPhpEnabled(false)->setIsJavascriptEnabled(false)->setAllowedProtocols(['data://'])->setIsFontSubsettingEnabled(true);
        $bytes = $pdf->setPaper('a4')->loadHTML($html)->output();

        return response($bytes, 200, [
            'Content-Type' => 'application/pdf', 'Cache-Control' => 'private, no-store',
            'Content-Disposition' => 'inline; filename="Muster.pdf"',
            'X-Content-Type-Options' => 'nosniff', 'X-Studio-Company' => (string) $companyId,
        ]);
    }
}
