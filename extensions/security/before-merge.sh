#!/usr/bin/env bash
# Local pre-merge gate. No changes to GitHub or production.
set -euo pipefail
cd "$(dirname "$0")/../.."
head=$(git rev-parse HEAD)
base=$(git rev-parse refs/remotes/fork/kontor)
check_refs() {
  test -z "$(git status --porcelain)"
  test "$(git rev-parse HEAD)" = "$head"
  test "$(gh api repos/PIRATEglobal/InvoiceShelf/actions/permissions --jq .enabled)" = false
  test "$(gh api repos/PIRATEglobal/InvoiceShelf/commits/kontor --jq .sha)" = "$base"
  git merge-base --is-ancestor "$base" "$head"
}
check_refs
git diff --check "$base...$head"
: "${STUDIO_COMPOSER:?absolute Composer phar path required}"
: "${CONFORMANCE_GOTENBERG_HOST:?local test renderer required}"
: "${CONFORMANCE_VERAPDF_BIN:?local veraPDF required}"
: "${CONFORMANCE_MUSTANG_JAR:?local Mustang required}"
export COMPOSER_BINARY="$STUDIO_COMPOSER" STUDIO_MUSTANG_JAR="$CONFORMANCE_MUSTANG_JAR"
unset STUDIO_RELEASE_ONLY STUDIO_EINVOICE STUDIO_PREVIOUS STUDIO_HOST_BUILD STUDIO_SOAK BR_HOST_BUILD
python3 extensions/check-ledger.py
python3 -B -m unittest discover -s extensions/security -p test_assurance.py
python3 extensions/security/assurance.py
php "$STUDIO_COMPOSER" validate --no-check-publish
python3 extensions/test-bundled.py
for module in BankReconciliation TemplateRuntime TemplateEditor EInvoicing; do
  vendor/bin/invoiceshelf-module validate-package "Modules/$module"
done
(cd extensions/template-editor && node build.mjs && node tests/browser.mjs)
(cd extensions/bank-reconciliation && node build.mjs && node tests/browser.mjs && python3 -B -m unittest discover -s tests -p sync_test.py)
git diff --exit-code --stat
bash extensions/bank-reconciliation/probe.sh "$head"
STUDIO_COLD_ONLY=1 STUDIO_PACKAGED=1 bash extensions/template-editor/probe.sh "$head"
check_refs
printf 'PASS local merge checks head=%s base=%s utc=%s\n' "$head" "$base" "$(date -u +%FT%TZ)"
