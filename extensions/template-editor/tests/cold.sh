#!/bin/bash
# Called only from the temporary host created by probe.sh.
set -euo pipefail
test -f probe-temporary-checkout
test "$APP_ENV" = testing
test "$DB_CONNECTION" = sqlite
test "$DB_DATABASE" = :memory:
export DB_DATABASE="$(pwd -P)/cold.sqlite"
export CACHE_STORE=array SESSION_DRIVER=array
test ! -e "$DB_DATABASE"
touch "$DB_DATABASE"
php artisan migrate --quiet --no-interaction
php cold.php prepare
if [[ "${STUDIO_PACKAGED:-}" == 1 ]]; then
  php -r '$db = new PDO("sqlite:".getenv("DB_DATABASE")); if ($db->query("SELECT COUNT(*) FROM modules WHERE enabled = 1")->fetchColumn()) exit(1);'
  php artisan install:module BankReconciliation 0.1.1 --no-interaction
fi
if [[ -n "${STUDIO_PREVIOUS:-}" ]]; then
  (cd "$STUDIO_PREVIOUS" && shasum -a 256 -c SHA256SUMS >/dev/null)
  mv Modules/TemplateEditor next-editor
  cp -R "$STUDIO_PREVIOUS/Modules/TemplateEditor" Modules/
fi
for pass in write verify; do
  if [[ "$pass" == verify && -d next-editor ]]; then
    mv Modules/TemplateEditor previous-editor
    mv next-editor Modules/TemplateEditor
  fi
  for module in TemplateRuntime TemplateEditor; do
    version=$(php -r 'echo json_decode(file_get_contents($argv[1]),true,16,JSON_THROW_ON_ERROR)["version"];' "Modules/$module/module.json")
    php artisan install:module "$module" "$version" --no-interaction
  done
  php artisan modules:reconcile
  php artisan studio:check
  php cold.php "$pass"
done
if [[ -n "${STUDIO_SESSION_TEST:-}" ]]; then
  test ! -f einvoice.php
  php cold.php session
  node "$STUDIO_SESSION_TEST"
fi
if [[ -f einvoice.php ]]; then
  version=$(php -r 'echo json_decode(file_get_contents("Modules/EInvoicing/module.json"))->version;')
  php artisan install:module EInvoicing "$version"
  php artisan modules:reconcile
  php einvoice.php
  if [[ -n "${STUDIO_MUSTANG_JAR:-}" ]]; then
    java -jar "$STUDIO_MUSTANG_JAR" --action validate --source host.xml > validation.xml
    test "$(grep -o '<summary status="[a-z]*"/>' validation.xml | tail -1)" = '<summary status="valid"/>'
    echo 'Host XML validated by Mustang'
  fi
  if [[ -n "${STUDIO_COMPOSER:-}" ]]; then
    test "$STUDIO_COLD_ONLY" = 1
    scripts=(--no-plugins --no-scripts)
    if [[ "${STUDIO_PACKAGED:-}" == 1 ]]; then scripts=(--no-plugins); fi
    COMPOSER_DISABLE_NETWORK=1 php "$STUDIO_COMPOSER" install --no-dev "${scripts[@]}" --no-progress --no-interaction
    # Invalidate development-only provider manifests in the disposable checkout.
    php -r 'foreach (["bootstrap/cache/packages.php", "bootstrap/cache/services.php"] as $path) if (is_file($path)) unlink($path);'
    php artisan package:discover
    php artisan modules:reconcile
    php cold.php verify
    php einvoice.php replay
  fi
fi
php artisan route:cache
if [[ "${STUDIO_PACKAGED:-}" == 1 ]]; then
  php artisan route:list --path=bank-reconciliation --json | php -r 'exit(count(json_decode(stream_get_contents(STDIN),true,512,JSON_THROW_ON_ERROR)) === 7 ? 0 : 1);'
fi
php artisan studio:check
php artisan route:clear
echo "Cold installation, second installation, revision retention and cached routes passed"
