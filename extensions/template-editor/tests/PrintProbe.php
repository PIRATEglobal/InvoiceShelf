<?php

use App\Platform\Pdf\Rendering\DompdfDriver;

test('native driver renders synthetic studio layouts with the editor page count', function () {
    $root = base_path('Modules/TemplateEditor/dist');
    $fixtures = glob($root.'/*.layout.json');
    expect($fixtures)->toHaveCount(15);
    // Test only. The disposable application is destroyed at the end of the case.
    if (getenv('STUDIO_SUBSET')) {
        config(['dompdf.defines.enable_font_subsetting' => true]);
        expect(app('dompdf')->getOptions()->getIsFontSubsettingEnabled())->toBeTrue();
    }
    view()->addNamespace('printprobe', base_path('tests/Feature'));
    view()->share('fontMetrics', app('dompdf.wrapper')->getDomPDF()->getFontMetrics());
    foreach ($fixtures as $path) {
        unset($bytes,$fixture);
        gc_collect_cycles();

        $fixture = json_decode(file_get_contents($path), true, 32, JSON_THROW_ON_ERROR);
        expect([$fixture['schema'], $fixture['renderer']])->toBe([1, 1]);
        view()->share('printFixture', $fixture);
        $bytes = app(DompdfDriver::class)->loadView('printprobe::print')->output();
        file_put_contents(base_path(basename($path, '.layout.json')).'.native.pdf', $bytes);
        file_put_contents(base_path('print-memory.tsv'), basename($path)."\t".memory_get_peak_usage(true)."\n", FILE_APPEND);
        expect(preg_match_all('~/Type\s*/Page\b~', $bytes))->toBe(count($fixture['pages']), basename($path));
    }
});
