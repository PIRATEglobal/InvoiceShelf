# Kontor fork

This is an independently maintained public fork of InvoiceShelf. Keep customer information, account configuration, secrets and deployment files out of this repository.

- `3.x` is the clean upstream baseline at fork time. Release discovery queries InvoiceShelf directly.
- `fix/company-sender-defaults` contains only the sender fix and regression tests.
- `kontor` is the reviewed integration branch. Never publish or deploy from a candidate branch.

## Reviewing an update

GitHub Actions are disabled for this fork. The workflow files are historical references only. Do not enable or invoke them. Check upstream changes separately, keep changes on a review branch, run local checks and review the diff before opening an internal pull request. Never merge as part of verification.

The [project ledger](extensions/TASK_LEDGER.md) tracks module scope, verification, limitations and previous decisions.

Before every merge to kontor follow the [mandatory module checks](extensions/security/MODULES.md). A failed or incomplete check blocks the merge.

## Local verification

Use a clean checkout with PHP 8.4 or 8.5 and Composer. Run `composer install`, then `vendor/bin/pest tests/Feature/Company/CompanyMailConfigurationControllerTest.php tests/Feature/Sales/MailDefaultsTest.php`. For isolated module tests see the [banking instructions](extensions/bank-reconciliation/README.md) and [studio instructions](extensions/template-editor/README.md).
