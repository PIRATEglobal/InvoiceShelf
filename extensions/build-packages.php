<?php

use Illuminate\Filesystem\Filesystem;
use InvoiceShelf\Modules\Bundle\BundleBuilder;
use InvoiceShelf\Modules\Bundle\ComposerProcess;
use InvoiceShelf\Modules\Manifest\PackageValidator;

if (PHP_SAPI !== 'cli') {
    exit(1);
}

$root = dirname(__DIR__);
require $root.'/vendor/autoload.php';

$fs = new Filesystem;
$studio = __DIR__.'/template-editor';
$entries = json_decode($fs->get($studio.'/package-files.json'), true, 512, JSON_THROW_ON_ERROR);
foreach (['TemplateRuntime' => 'studio-runtime', 'TemplateEditor' => 'studio-editor'] as $name => $folder) {
    $source = $name === 'TemplateEditor' ? $studio : $studio.'/runtime';
    $out = __DIR__.'/'.$folder;
    if (is_link($out) || (file_exists($out) && (! is_file($out.'/.generated') || $fs->get($out.'/.generated') !== $name))) {
        throw new RuntimeException("Refusing to overwrite unmanaged $folder");
    }
    if (is_dir($out) && ! $fs->deleteDirectory($out)) {
        throw new RuntimeException("Cannot clean $folder");
    }
    $fs->ensureDirectoryExists($out);
    $fs->put($out.'/.generated', $name);
    foreach ($entries[$name] as $file) {
        if (! preg_match('~^[a-zA-Z0-9_./-]+$~D', $file) || str_contains($file, '..')) {
            throw new RuntimeException('Invalid package path');
        }
        $from = $source.'/'.$file;
        $to = $out.'/'.$file;
        $fs->ensureDirectoryExists(dirname($to));
        if (! (is_dir($from) ? $fs->copyDirectory($from, $to) : $fs->copy($from, $to))) {
            throw new RuntimeException("Cannot package $file");
        }
    }
    if ($name === 'TemplateRuntime' && ! $fs->copy($studio.'/resources/english.json', $out.'/resources/views/english.json')) {
        throw new RuntimeException('Missing runtime translations');
    }
    PackageValidator::validate($out);
}

// The SDK installs the reviewed lock separately. Never resolve new versions here.
$einvoice = __DIR__.'/e-invoicing';
if (is_link($einvoice) || is_link($einvoice.'/bundle') || ! is_file($einvoice.'/bundle.lock')) {
    throw new RuntimeException('Unsafe E-Invoicing output directory');
}
(new BundleBuilder(ComposerProcess::locate()))->build($einvoice, $root.'/composer.lock');
PackageValidator::validate($einvoice);

// The host lock changes bundle.json. Pin the executable payload independently.
$files = [];
foreach ($fs->allFiles($einvoice.'/bundle', true) as $file) {
    $relative = str_replace(DIRECTORY_SEPARATOR, '/', $file->getRelativePathname());
    if ($relative !== 'bundle.json') {
        $files[$relative] = hash_file('sha256', $file->getPathname()).'  '.$relative."\n";
    }
}
ksort($files, SORT_STRING);
$expected = trim($fs->get(__DIR__.'/security/e-invoicing/bundle.sha256'));
if (! hash_equals($expected, hash('sha256', implode('', $files)))) {
    throw new RuntimeException('Unexpected E-Invoicing dependencies. Review the SDK output before updating the checksum.');
}
