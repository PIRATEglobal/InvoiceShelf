#!/usr/bin/env bash
# Build into a new local directory. Does not install into the host.
set -euo pipefail
root=$(cd "$(dirname "$0")/../.." && pwd)
source_dir=${1:?Supply the upstream source directory}
target=${2:?Supply a new build directory}
composer=${COMPOSER_BINARY:-composer}
run_composer() {
  case "$composer" in
    *.phar) php "$composer" --no-plugins --no-scripts "$@" ;;
    *) "$composer" --no-plugins --no-scripts "$@" ;;
  esac
}
python3 "$root/extensions/security/prepare-module.py" "$source_dir" "$target"
cd "$target"
run_composer install --no-interaction --prefer-dist --no-progress
run_composer audit --locked
pnpm install --frozen-lockfile --ignore-scripts
pnpm run lint
pnpm exec tsc --noEmit
pnpm run build
vendor/bin/phpunit --fail-on-skipped --fail-on-incomplete --fail-on-empty-test-suite
sdk="$root/vendor/bin/invoiceshelf-module"
"$sdk" bundle "$PWD" --host-lock="$root/composer.lock" --composer="$composer"
"$sdk" validate-package "$PWD"
mkdir audit-bundle
cp composer.json audit-bundle/
cp bundle.lock audit-bundle/composer.lock
(cd audit-bundle && run_composer audit --locked --no-dev)
