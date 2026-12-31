# Local dependency checks

This directory contains dependency inputs for a separate, unsigned local build of InvoiceShelf E-Invoicing 0.1.1 at bbd2af1958fe7916ed677e61b211c1f7624a3835. The [fork package build](../BUNDLED.md) uses the reviewed bundle.lock and checks bundle.sha256. Installation and activation remain explicit. Keep official module files and local builds separate. No workflow, server access or application migration is required.

## Rebuild

Use a fresh export of the upstream commit, an installed host vendor tree, PHP with Composer, Node and pnpm 11.6.0. Supply an absolute COMPOSER_BINARY path if Composer is a phar. From the fork root run

    bash extensions/security/build-module.sh /path/to/source /new/local/workdir

The script copies only files with matching upstream hashes, applies the reviewed locks to that copy, runs lint, TypeScript, unit tests and the build, then uses the host SDK to build and validate the bundle. Composer audits run separately for the development tree and the shipped packages. The work directory includes test dependencies and must never be treated as a release archive. For module upgrades review the new source, re-resolve locks with the SDK against the target host and regenerate the hash list. Do not silently carry these pins over to a different source tree. No vendor files or upstream signing material are committed.

## Frontend audit

Download the public npm ecosystem archive from https://osv-vulnerabilities.storage.googleapis.com/npm/all.zip. Run with Python 3, the host PHP dependencies and a Node installation including npm and its semver dependency.

    python3 extensions/security/frontend-audit.py /path/to/all.zip

The checker compares all four lockfiles to non-withdrawn npm OSV records locally. It checks enumerated versions and semantic version ranges. It does not evaluate Git commit ancestry, exploitability or binary provenance. Passing a second argument selects a different E-Invoicing checkout. Repeat on each dependency update.

The snapshot with SHA-256 f8551b92992dddfd011bd74ce5149806d58e418697fc9ebfae124e4d3a93aa6b produced these results.

| Lockfile | Previous matches | Current matches | Current entries |
| --- | ---: | ---: | ---: |
| Host web | 0 | 0 | 396 |
| Studio | 0 | 0 | 95 |
| Mobile | 14 | 0 | 180 |
| E-Invoicing | 12 | 0 | 245 |

Mobile changes are limited to three build-tool overrides and their lockfile. Local smoke tests cover selector evaluation, Xcode project parsing and UUID generation, and Capacitor CLI startup on Node 22.22.3. Native iOS and Android builds were not exercised.

## Single-process memory regression

After generating the browser and layout fixtures described in the studio README, run from extensions/template-editor

    STUDIO_SOAK=1 bash probe.sh HEAD

The two cases run in one PHP process with a 128 MiB PHP memory limit, collecting cycles between requests and advancing the test clock across rate-limit windows. There are 240 synthetic 100-line studio previews across three layouts and 120 four-line mail previews with authenticated PDF retrieval. No mail transport runs. The combined run peaked at 119.8 MiB with 850 assertions. This measures PHP allocation, not RSS, concurrent users, a continuously running queue or external PDF processes.
