<?php

// bundle.json is validated by the SDK and includes the host-specific lock hash.
function bundleFingerprint(string $bundle): string
{
    return runtimeFingerprint($bundle, false);
}

function runtimeFingerprint(string $bundle, bool $wholePackage): string
{
    if (! is_dir($bundle) || is_link($bundle)) {
        return '';
    }
    $files = [];
    foreach (new RecursiveIteratorIterator(new RecursiveDirectoryIterator($bundle, FilesystemIterator::SKIP_DOTS)) as $file) {
        $relative = str_replace(DIRECTORY_SEPARATOR, '/', substr($file->getPathname(), strlen($bundle) + 1));
        $lock = $wholePackage && $relative === 'bundle.lock'
            && $file->isLink() && readlink($file->getPathname()) === '../security/e-invoicing/bundle.lock';
        if (($file->isLink() && ! $lock) || ! $file->isFile()) {
            return '';
        }
        if (! in_array($relative, $wholePackage ? ['README.md', '.gitignore'] : ['bundle.json'], true)) {
            $files[$relative] = hash_file('sha256', $file->getPathname()).'  '.$relative."\n";
        }
    }
    ksort($files, SORT_STRING);

    return hash('sha256', implode('', $files));
}

function verifiedInvoicePackage(string $directory): string
{
    $digest = runtimeFingerprint($directory, true);
    $pin = trim(file_get_contents(__DIR__.'/security/e-invoicing/package.sha256'));
    if (strlen($digest) !== 64 || ! hash_equals($pin, $digest)) {
        throw new RuntimeException('E-Invoicing package differs from the reviewed build.');
    }

    return $digest;
}
