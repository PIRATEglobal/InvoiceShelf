# Kontor fork

This is an independently maintained public fork of InvoiceShelf. Keep customer information, account configuration, secrets and deployment files out of this repository.

- `3.x` is the clean upstream baseline at fork time. Release discovery queries InvoiceShelf directly.
- `fix/company-sender-defaults` contains only the sender fix and regression tests.
- `kontor` is the reviewed integration branch. Never publish or deploy from a candidate branch.

## Reviewing an update

At 05:23 UTC daily, or via **Actions → Kontor → Run workflow** on `kontor`, the update job checks the most recently published 3.x release, including prereleases. It skips versions already in the branch history. A new version is merged into a separate `updates/*` branch. A conflict or active workflow change stops automatic preparation for manual review. Upstream publishing and translation workflows are kept inactive in `.github/upstream-workflows`.

Open the run summary to find the candidate and commit. The two release checks test that commit with read-only permissions. If no new release exists they test the current integration branch. Failures leave the integration branch unchanged.

After both checks pass, inspect the diff and release notes. If approved, open a pull request **inside PIRATEglobal/InvoiceShelf**, targeting `kontor`. The two PHP checks run again on the proposed merge. Merge using a **merge commit** to retain release ancestry. Do not squash or rebase upstream merges. There is no automatic merge, publishing, or deployment. Scheduled runs in inactive public repositories may need re-enabling after 60 days.

## Local verification

Use a clean checkout with PHP 8.4 or 8.5 and Composer. Run `composer install`, then `vendor/bin/pest tests/Feature/Company/CompanyMailConfigurationControllerTest.php tests/Feature/Sales/MailDefaultsTest.php`. The complete test commands are in [the workflow](.github/workflows/kontor.yml).
