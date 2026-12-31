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
"$host/vendor/bin/invoiceshelf-module" validate-package "$PWD"
mkdir -p "$scratch/Modules/BankReconciliation"
cp -R app database dist module.json composer.json "$scratch/Modules/BankReconciliation/"
cp tests/BankTest.php "$scratch/tests/Feature/"
cp tests/race.php "$scratch/"
cd "$scratch"
export APP_ENV=testing DB_DATABASE=:memory: DB_CONNECTION=sqlite MAIL_MAILER=array CACHE_STORE=array QUEUE_CONNECTION=sync SESSION_DRIVER=array
php -d memory_limit=128M vendor/bin/pest tests/Feature/BankTest.php --compact
export DB_DATABASE="$(pwd -P)/cold.sqlite" APP_KEY="base64:$(php -r 'echo base64_encode(random_bytes(32));')"
touch "$DB_DATABASE"
php artisan migrate --force >/dev/null
php -r 'require "vendor/autoload.php"; $app=require "bootstrap/app.php"; $app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap(); App\Platform\Operations\Installation\Application\InstallationState::setCurrentVersion();'
php artisan install:module BankReconciliation 0.1.0
php artisan route:cache
php artisan route:list --path=bank-reconciliation
test "$(php artisan route:list --path=bank-reconciliation --json | php -r 'echo count(json_decode(stream_get_contents(STDIN),true));')" = 6
php race.php seed
php race.php claim >first.result & first=$!
php race.php claim >second.result & second=$!
wait "$first"
wait "$second"
test "$(cat first.result second.result)" = 01 || test "$(cat first.result second.result)" = 10
echo 'SQLite entry claim OK'
