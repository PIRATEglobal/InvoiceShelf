<?php

// Inspect files without booting Laravel, loading module PHP or changing any links.
if (PHP_SAPI !== 'cli') {
    exit(1);
}

function moduleVersion(string $directory): ?string
{
    $file = $directory.'/module.json';
    if (is_link($file) || ! is_file($file) || ! is_readable($file) || filesize($file) > 1048576) {
        return null;
    }
    $version = json_decode(file_get_contents($file), true)['version'] ?? null;

    return is_string($version) && preg_match('/^[0-9][0-9A-Za-z.+-]{0,63}$/D', $version) ? $version : null;
}

require_once __DIR__.'/bundle-fingerprint.php';
$catalog = json_decode(file_get_contents(__DIR__.'/bundled.json'), true, 512, JSON_THROW_ON_ERROR);
$registry = __DIR__.'/security/versions.json';
$versions = is_file($registry) ? json_decode(file_get_contents($registry), true, 512, JSON_THROW_ON_ERROR)['modules'] : [];
$modules = dirname(__DIR__).'/Modules';
if (is_link($modules)) {
    throw new RuntimeException('Modules itself is a link. Check the mount.');
}
$failed = false;
$result = [];
foreach ($catalog as $name => $folder) {
    $source = __DIR__.'/'.$folder;
    $path = $modules.'/'.$name;
    $expected = moduleVersion($source);
    $actual = null;
    if (is_link($path)) {
        $matches = readlink($path) === '../extensions/'.$folder && ! is_link($source)
            && realpath($path) === $source;
        $status = $matches ? 'fork-link' : 'unexpected-link';
        if ($matches) {
            $actual = $expected;
        }
    } elseif (is_dir($path)) {
        $status = 'shadowed-directory';
        $actual = moduleVersion($path);
    } else {
        $status = file_exists($path) ? 'blocked' : 'missing';
    }

    $entry = ['status' => $status, 'expected' => $expected, 'visible' => $actual];
    if (! $expected || ! is_dir($source.'/app') || ! is_file($source.'/composer.json')) {
        $entry['error'] = 'incomplete-build';
    }
    if ($versions && ($versions[$name][1] ?? null) !== $expected) {
        $entry['error'] = 'stale-build';
    }
    if ($name === 'EInvoicing') {
        // Never execute the classmap of a conflicting package.
        try {
            $entry['fork_package_sha256'] = verifiedInvoicePackage($source);
            $entry['visible_package_sha256'] = $status === 'fork-link' ? $entry['fork_package_sha256'] : null;
        } catch (RuntimeException) {
            $entry['error'] = 'package-mismatch';
        }
        $bundle = $source.'/bundle';
        $entry['fork_bundle_sha256'] = bundleFingerprint($bundle);
        $pin = trim(file_get_contents(__DIR__.'/security/e-invoicing/bundle.sha256'));
        if (! is_file($bundle.'/bundle.json') || ! hash_equals($pin, $entry['fork_bundle_sha256'])) {
            $entry['error'] = 'bundle-mismatch';
        }
    }
    $failed = $failed || $status !== 'fork-link' || isset($entry['error']);
    $result[$name] = $entry;
}
echo json_encode(['modules' => $result, 'optional_ai_manifest' => is_file($modules.'/AiAssistant/module.json')], JSON_PRETTY_PRINT | JSON_THROW_ON_ERROR).PHP_EOL;
exit($failed ? 1 : 0);
