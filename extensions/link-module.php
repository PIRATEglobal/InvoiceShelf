<?php

use InvoiceShelf\Modules\Manifest\PackageValidator;

// Explicit provisioning only. Never boot Laravel or change activation state.
if (PHP_SAPI !== 'cli') {
    exit(1);
}

$catalog = json_decode(file_get_contents(__DIR__.'/bundled.json'), true, 512, JSON_THROW_ON_ERROR);
$name = $argv[1] ?? '';
$check = ($argv[2] ?? '') === '--check';
if ($argc !== ($check ? 3 : 2) || ! preg_match('/^[A-Z][A-Za-z0-9]*$/D', $name) || ! isset($catalog[$name])) {
    fwrite(STDERR, "Usage: php extensions/link-module.php <catalog name> [--check]\n");
    exit(2);
}

$folder = $catalog[$name];
if (! preg_match('/^[a-z0-9][a-z0-9-]*$/D', $folder) || is_link(__DIR__.'/'.$folder)) {
    throw new RuntimeException('Invalid bundled module directory.');
}
$source = __DIR__.'/'.$folder;
$manifest = json_decode(file_get_contents($source.'/module.json'), true, 512, JSON_THROW_ON_ERROR);
if (($manifest['name'] ?? null) !== $name || ! is_dir($source.'/app') || ! is_file($source.'/composer.json')) {
    throw new RuntimeException('Incomplete module or mismatched name.');
}
if ($name === 'EInvoicing') {
    require_once __DIR__.'/bundle-fingerprint.php';
    verifiedInvoicePackage($source);
}
if (($manifest['dependency_policy'] ?? '') === 'bundled') {
    require dirname(__DIR__).'/vendor/autoload.php';
    PackageValidator::validate($source);
}
foreach ($manifest['assets'] ?? [] as $asset) {
    $path = realpath($source.'/'.$asset);
    if (! $path || ! str_starts_with($path, $source.'/') || ! is_file($path)) {
        throw new RuntimeException('Missing or invalid bundled asset.');
    }
}

$modules = dirname(__DIR__).'/Modules';
$link = $modules.'/'.$name;
$target = '../extensions/'.$folder;
if (is_link($modules)) {
    throw new RuntimeException('Expected a directory or volume at Modules.');
}
if (! $check && ! is_link($link) && ! file_exists($link)) {
    if (! is_dir($modules) && ! @mkdir($modules, 0755) && ! is_dir($modules)) {
        throw new RuntimeException('Cannot create Modules.');
    }
    // Atomic create. Never replace an existing directory or another link.
    @symlink($target, $link);
    clearstatcache(true);
}
if (! is_link($link) || readlink($link) !== $target || realpath($link) !== $source) {
    fwrite(STDERR, "Missing or conflicting Modules/$name. No existing files replaced.\n");
    exit(1);
}
echo "$name ".$manifest['version']." ready on disk. Activation unchanged.\n";
