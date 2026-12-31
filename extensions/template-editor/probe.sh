#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
host=$(git rev-parse --show-toplevel)
target=$(git rev-parse --verify "${1:-HEAD}^{commit}")
test "$(git rev-parse "$target:composer.lock")" = "$(git hash-object "$host/composer.lock")" || { echo 'Install matching dependencies first.'; exit 1; }
scratch=$(mktemp -d)
trap 'python3 -c "import sys,shutil;shutil.rmtree(sys.argv[1])" "$scratch"' EXIT
GIT_INDEX_FILE="$scratch/index" git -C "$host" read-tree "$target"
GIT_INDEX_FILE="$scratch/index" git -C "$host" checkout-index -a --prefix="$scratch/"
if [[ $(uname) == Darwin ]]; then cp -cR "$host/vendor" "$scratch/vendor"; else cp -R "$host/vendor" "$scratch/vendor"; fi
node stage.mjs "$scratch/staged"
(cd "$scratch/staged" && shasum -a 256 -c SHA256SUMS >/dev/null)
# Only replace links in the disposable test checkout for standalone fixture runs.
if [[ "${STUDIO_PACKAGED:-}" != 1 ]]; then
  for module in TemplateRuntime TemplateEditor EInvoicing; do
    if [[ -L "$scratch/Modules/$module" ]]; then unlink "$scratch/Modules/$module"; fi
  done
  mkdir -p "$scratch/Modules"
  cp -R "$scratch/staged/Modules/." "$scratch/Modules/"
fi
cp tests/cold.php tests/cold.sh "$scratch/"
node tests/packages.mjs "$scratch/tests/Feature/draft.json"
(
  cd "$scratch"
  touch probe-temporary-checkout
  export APP_ENV=testing DB_CONNECTION=sqlite DB_DATABASE=:memory: MAIL_MAILER=array QUEUE_CONNECTION=sync
  if [[ "${STUDIO_PACKAGED:-}" == 1 ]]; then
    test -z "${STUDIO_EINVOICE:-}"
    export COMPOSER_DISABLE_NETWORK=1
    php "${STUDIO_COMPOSER:?provide composer.phar}" dump-autoload --no-interaction
    python3 extensions/test-bundled.py
    cp "$host/extensions/template-editor/tests/einvoice.php" .
  fi
  for module in TemplateRuntime TemplateEditor; do
    diff -r -x .generated "staged/Modules/$module" "Modules/$module"
  done
  if [[ -n "${STUDIO_EINVOICE:-}" ]]; then
    test -f "$STUDIO_EINVOICE/bundle/bundle.json"
    mkdir Modules/EInvoicing
    for part in app bundle module.json resources routes dist lang; do
      cp -R "$STUDIO_EINVOICE/$part" Modules/EInvoicing/
    done
    cp "$host/extensions/template-editor/tests/einvoice.php" .
  fi
  if [[ -f einvoice.php && -n "${CONFORMANCE_GOTENBERG_HOST:-}" ]]; then
    cp "$host/extensions/template-editor/dist/"{Pur,Klar,Edition}.preset.json tests/Feature/
  fi
  if [[ -n "${STUDIO_HOST_BUILD:-}" ]]; then
    test -f "$STUDIO_HOST_BUILD/manifest.json"
    cp -R "$STUDIO_HOST_BUILD" public/build
    export STUDIO_SESSION_TEST="$host/extensions/template-editor/tests/session.mjs"
  fi
  if [[ "${STUDIO_RELEASE_ONLY:-}" != 1 ]]; then bash cold.sh; fi
  if [[ "${STUDIO_COLD_ONLY:-}" == 1 ]]; then exit 0; fi
)
if [[ "${STUDIO_COLD_ONLY:-}" == 1 ]]; then exit 0; fi
# Only after testing the exact package do we add synthetic invoice fixtures.
cp -R app/Runtime "$scratch/Modules/TemplateEditor/app/"
cp resources/studio.blade.php "$scratch/Modules/TemplateEditor/resources/"
cp tests/race.php "$scratch/"
cp tests/PreviewProbe.php tests/EditorProbeTest.php tests/DraftProbe.php tests/InstalledProbe.php "$scratch/tests/Feature/"
if [[ -n "${STUDIO_COMPARE:-}" || "${STUDIO_SOAK:-}" == 1 ]]; then
  cp dist/{Pur,Klar,Edition}.preset.json "$scratch/tests/Feature/"
  cp dist/*.layout.json "$scratch/Modules/TemplateEditor/dist/"
  cp tests/print.blade.php tests/PrintProbe.php "$scratch/tests/Feature/"
fi
if [[ "${STUDIO_BROWSER:-}" == 1 ]]; then
  export STUDIO_TEST_ROOT="$PWD"
  cp tests/InstalledBridge.php "$scratch/tests/Feature/"
fi
cd "$scratch"
touch probe-temporary-checkout
export APP_ENV=testing DB_CONNECTION=sqlite DB_DATABASE=:memory: MAIL_MAILER=array QUEUE_CONNECTION=sync
echo "Testing $target"
if [[ "${STUDIO_RELEASE_ONLY:-}" == 1 && "${STUDIO_SOAK:-}" != 1 ]]; then
  php vendor/bin/pest tests/Feature/EditorProbeTest.php --compact --filter="release approval"
  cp published.pdf "$host/extensions/template-editor/dist/published.pdf"
  exit 0
fi
if [[ "${STUDIO_SOAK:-}" == 1 ]]; then
  php -d memory_limit=128M vendor/bin/pest tests/Feature/EditorProbeTest.php --compact --filter='repeated server previews|repeated invoice mail'
  php -r 'foreach (["batch","mail"] as $type) { $samples=json_decode(file_get_contents("$type-memory.json")); printf("%s %d cycles, first %.1f MiB, peak %.1f MiB\n",$type,count($samples),$samples[0]/1048576,max($samples)/1048576); }'
  exit 0
fi
php race.php 0
php race.php 1 &
first=$!
php race.php 2 &
second=$!
wait "$first"
wait "$second"
test "$(sort result-1 result-2 | tr '\n' ' ')" = "201 409 "
php race.php 3
preview_cases=(Pur:standard)
if [[ -n "${STUDIO_COMPARE:-}" ]]; then
  php -d memory_limit="${STUDIO_MEMORY:-128M}" vendor/bin/pest tests/Feature/EditorProbeTest.php --compact --filter='repeated server previews'
  preview_cases=({Pur,Klar,Edition}:{standard,reverse,100})
fi
for pair in "${preview_cases[@]}"; do
  PROOF_LAYOUT="${pair%:*}" PROOF_CASE="${pair#*:}" php -d memory_limit="${STUDIO_MEMORY:-128M}" vendor/bin/pest tests/Feature/EditorProbeTest.php --compact --filter='isolated studio preview'
done
php -d memory_limit="${STUDIO_MEMORY:-128M}" vendor/bin/pest tests/Feature/EditorProbeTest.php --compact --filter='native multipage proof'
php -d memory_limit="${STUDIO_MEMORY:-128M}" vendor/bin/pest tests/Feature/EditorProbeTest.php --compact --filter='release approval'
php -d memory_limit="${STUDIO_MEMORY:-128M}" vendor/bin/pest tests/Feature/EditorProbeTest.php --compact --exclude-filter='native multipage proof|isolated studio preview|repeated server previews|release approval'
if [[ -n "${STUDIO_COMPARE:-}" ]]; then
  mkdir -p "$host/extensions/template-editor/dist/$target"
  cp published.pdf batch-memory.json sample-*.pdf sample-memory.tsv native-memory.txt native-browserless.pdf print-memory.tsv ./*.native.pdf "$host/extensions/template-editor/dist/$target/"
fi
