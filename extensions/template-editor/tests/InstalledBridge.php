<?php

// Called only by the explicit, opt-in browser integration test in the disposable checkout.
function runStudioBrowser($test, int $company, string $url): void
{
    $root = getenv('STUDIO_TEST_ROOT');
    $process = proc_open(['node', 'tests/installed.mjs'], [['pipe', 'r'], ['pipe', 'w'], ['file', base_path('browser-stderr.log'), 'w']], $pipes, $root);
    expect(is_resource($process))->toBeTrue();
    try {
        fwrite($pipes[0], json_encode(compact('company', 'url'))."\n");
        while (($line = fgets($pipes[1])) !== false) {
            $req = json_decode($line, true, 8, JSON_THROW_ON_ERROR);
            $path = $req['path'];
            if ($path === $url && $req['method'] === 'GET') {
                $response = $test->get($url);
            } else {
                expect($req['company'])->toBe((string) $company);
                expect($path)->toMatch('~^/api/v1/template-editor/(profile|drafts|preview|releases)/[0-9]+(/standard|/[a-f0-9-]+/[0-9]+(/review|/publish)?)?$~');
                expect($req['method'])->toBeIn(['GET', 'POST']);
                $response = $test->call($req['method'], $path, [], [], [], ['HTTP_ACCEPT' => 'application/json', 'HTTP_COMPANY' => $req['company'], 'CONTENT_TYPE' => 'application/json'], $req['body']);
            }
            fwrite($pipes[0], json_encode(['company' => $response->headers->get('X-Studio-Company'), 'status' => $response->status(), 'type' => $response->headers->get('Content-Type'), 'content' => base64_encode($response->getContent())])."\n");
        }
    } finally {
        fclose($pipes[0]);
        fclose($pipes[1]);
        $exit = proc_close($process);
    }
    expect($exit)->toBe(0, file_get_contents(base_path('browser-stderr.log')));
}
