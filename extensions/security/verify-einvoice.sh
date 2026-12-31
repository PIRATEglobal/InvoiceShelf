#!/usr/bin/env bash
# Run only in a local build checkout with an independently obtained upstream export.
set -euo pipefail
cd "$(dirname "$0")/../.."
source_dir=${1:?Supply the absolute directory containing the pinned upstream source}
work=${2:?Supply a new absolute work directory for the two rebuilds}
: "${MUSTANG_JAR:?Supply the absolute path to Mustang CLI}"
[[ "$work" = /* && "$source_dir" = /* && -f "$MUSTANG_JAR" ]]
mkdir "$work"
python3 extensions/security/assurance.py --source "$source_dir"
for run in a b; do
    bash extensions/security/build-module.sh "$source_dir" "$work/$run"
    (cd "$work/$run" && vendor/bin/phpunit --group schematron --fail-on-skipped --fail-on-incomplete --fail-on-empty-test-suite)
done
diff -qr "$work/a/dist" "$work/b/dist"
diff -qr "$work/a/bundle" "$work/b/bundle"
python3 extensions/security/compare-einvoice.py "$work/a" "$work/b"
php extensions/audit-modules.php
