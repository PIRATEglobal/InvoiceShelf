<?php

// bundle.json is validated by the SDK and includes the host-specific lock hash.
function bundleFingerprint(string $bundle): string
{
    if (! is_dir($bundle) || is_link($bundle)) {
        return '';
    }
    $files = [];
    foreach (new RecursiveIteratorIterator(new RecursiveDirectoryIterator($bundle, FilesystemIterator::SKIP_DOTS)) as $file) {
        if ($file->isLink() || ! $file->isFile()) {
            return '';
        }
        $relative = str_replace(DIRECTORY_SEPARATOR, '/', substr($file->getPathname(), strlen($bundle) + 1));
        if ($relative !== 'bundle.json') {
            $files[$relative] = hash_file('sha256', $file->getPathname()).'  '.$relative."\n";
        }
    }
    ksort($files, SORT_STRING);

    return hash('sha256', implode('', $files));
}
