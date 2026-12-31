# Template editor • local design and compatibility prototype

Local integration branch. The fork adaptations are listed in CORE_CHANGES.md. No hosted workflows or deployment configuration are required. Never install test fixtures on a live tenant.

## Company workflow

The installed workspace exposes review and assignment under Unternehmensentwürfe. A browser demo cannot publish. Draft content is mutable only by appending a revision. The release API has its own permissions and requires a scoped authenticated session.

- Review a saved head with POST /api/v1/template-editor/releases/{companyId}/{draft}/{revision}/review. The response includes the full profile snapshot, a SHA-256 digest and an encrypted, actor-bound ten-minute ticket. Both view and publish rights plus access to bank settings are required.
- POST to the corresponding publish route with the ticket, explicit confirmation and the exact warning list. A changed revision, actor, company, logo or financial profile invalidates approval. An existing release cannot be overwritten. Older data remains readable. To restore an older version, save it as a new draft and review again.
- GET /api/v1/template-editor/releases/{companyId}/{draft}/targets lists eligible records from the latest 100 drafts and schedules of each kind. POST /api/v1/template-editor/releases/{companyId}/{release}/bind/{invoice|series}/{document} requires apply, the host update policy, confirmation and the previous release ID or zero. A specific invoice keeps its pinned release. Generated recurring drafts and clones select the latest approved version of the same design.
- The independent runtime renders stored profile, logo and layout with live invoice lines and the host's invoice total partial. Finalized Studio files already archived through InvoiceShelf are hash checked. Existing archive configuration still determines whether an original exists. Treat remote storage and legacy originals as unverified.
- Optional design.language accepts de, en and company. Existing templates default to German. English covers labels and known defaults. Custom copy remains authored text. The stored profile fixes the company language for each published revision.
- With MCP enabled, get_template_drafts reads heads or one revision. save_template_draft accepts draft_id, expected_revision and package_json. Use the existing write-capable connection and edit permission. There is no MCP publication or assignment tool. A conflicting host server binding is left intact.
- Draft preview remains a sample. Its table, examples and pagination may differ from the final invoice. The final document uses fields rendered by the native invoice table and the company's printable custom fields.

## Reproduce

From this directory, with the matching host Composer dependencies and local refs available, run

```sh
npm ci --ignore-scripts --no-workspaces
node build.mjs
bash probe.sh HEAD
node tests/browser.mjs
```

The browser check uses the installed Playwright Chromium revision. Follow local browser approvals. The standalone demo is generated at dist/Studio.html. The before-state can be inspected with tests/baseline.mjs and an explicit path to the previous HTML. The browser test blocks HTTP requests. It uses the actual extension runtime and Vue Router inside an offline shell with HTTP, notification and i18n stubs. The local demo stores synthetic designs only in browser storage when opened as a file and storage is available. Do not enter real billing information. There is no live API, real publication, or sending. PDF export from this prototype uses browser printing.

## Installed module check

After building, run `STUDIO_BROWSER=1 bash probe.sh HEAD` under the same Playwright approval rules. Add `STUDIO_COMPARE=1` after generating layout fixtures with the offline browser suite.

The test installs both modules, sets the host version through InstallationState and runs modules:reconcile. Missing compatibility metadata previously caused the host to disable both modules here. It validates the script served by the host and loads that script in Chromium. A pipe connects the isolated Vue shell to Laravel, including its profile and revision controllers. The browser checks the seeded company, address and decoded logo, saves Edition, clears local storage, reopens from the server, edits and recovers the first revision as a copy. The database must retain exactly two revisions.

Authentication uses Sanctum actingAs. A separate STUDIO_HOST_BUILD run tests the real host, cookie login and CSRF. The cold run tests fresh processes and an optional previous version. Only dist/init.js belongs in the editor module. Never ship probe-shell.js or the test bridge.

## Evidence and limits

The PHP runner checks out a specific local host revision into a temporary directory, copies dependencies and the built module, and runs isolated Pest tests with SQLite in memory, fake mail and blocked Laravel HTTP requests. The installer and code-only uninstaller run against disposable fixtures. Two module manifests in this one source tree keep the minimum rendering guard available independently of the editor. They are local probes, not signed marketplace packages.

- The trusted native Blade fixture reads a small document snapshot, independent of the Vue demo. Missing or invalid snapshots fail closed. TemplateRuntime appends a namespace fallback after the native disk to reject a missing studio view with HTTP 409. If both components are gone, an unmodified host can still choose invoice1. The fork guards this case in PdfTemplateUtils. Run PdfTemplateFallbackTest when rebasing.
- The in-memory revision experiment exercises creation, explicit draft migration, stale requests, cloning, generated recurring drafts and rollback. It is not a production schema or full transactional proof for all host entry points. The existing local media archive returns the same PDF bytes if current. Remote storage and changes to embedded XML can force regeneration.
- Scoped users, customer portal access and rendering without a session are checked. No real queue worker, external mail transport, infrastructure, production archive or active user data is involved.
- MCP experiments use test-local OAuth, a subclass in a disposable container binding, and a separate protected route that leaves the host catalogue unchanged. There are no live write tools. A grant test verifies the matching and one-time consumption of a pre-existing permission in SQLite. An actual approval UI, trusted issuance and client integration still need proof.
- See PAGE_AUDIT.md and FUTURE_IMPROVEMENTS.md for the product decisions. Desktop and mobile dimensions were tested with Chromium only.

## Company profile integration

The module page uses the host HTTP client to read GET /api/v1/template-editor/profile/{companyId}. The scoped API requires template-editor:view, company membership and a matching company header. It returns a private, non-cacheable projection of the company, address, VAT ID and tax number. The public logo collection supplies inline PNG, JPEG, GIF or WebP up to 4 MiB. No logo results in a company name fallback. An unreadable asset blocks studio printing until reviewed. The payment account is read from the E-Invoicing settings only with e-invoicing:manage-settings. Unavailable IBAN prevents verification and print through the studio. Company email, register and bank name have no verified source here and are omitted. No account-owner email is substituted.

Profile data is kept in memory. Automatic saving stays local to the browser under a user and company key. Company revisions require an explicit action. Local storage is not a secure repository for sensitive text. Changing company unmounts the editor before the next request. Late responses are ignored. File demos inject synthetic profiles in the offline shell only. The profile endpoint and the browser adapter have separate integration tests. A running production instance has not been used. Customers and invoice amounts are still examples. Native invoice publication and the standalone PDF renderer are separate from this profile integration.

## Portable design v1

The public contract in invoice-v1.schema.json is checked against resources/packages.mjs by node tests/packages.mjs. A UTF-8 JSON package has a 32 KiB limit, separate schema and renderer versions, document type invoice and a closed set of blocks and properties. A neutral export replaces name and free text with defaults. Full export preserves custom text, including hidden fields, which may contain personal information. Neither includes profile, assets, invoice, revision history or approval. Imported strings remain plain text. Imports always start a new local draft. Unknown versions are rejected and no automatic legacy conversion is attempted.

## Differential print check on macOS

Run the browser test after building. It emits 15 synthetic layout files into dist. Never substitute production layouts. Then run from this directory

```sh
node tests/packages.mjs
swiftc -enable-bare-slash-regex -module-cache-path "$TMPDIR/studio-swift-cache" tests/compare.swift -o dist/compare
for ref in HEAD; do
  STUDIO_COMPARE=1 bash probe.sh "$ref" || exit 1
  dist/compare "dist/$(git rev-parse "$ref")" || exit 1
done
```

The host Dompdf driver draws escaped text runs and rectangles from measured browser geometry on A4. Browser page breaks are input to this test. It checks page counts, numeric tokens matched individually by page and position and 11 text anchors where present, allowing less than five points of displacement. It does not assert pixel or font identity, verify logos, test archive writes, reproduce layout independently or provide a live PDF preview. The fixture is restricted to tests and has no HTTP endpoint. It uses bundled DejaVu fonts. The first 100-row prototype exceeded the local 128 MiB PHP limit. Adjacent cell rules now share one frame. Per-run memory information is in print-memory.tsv.

The editor also supplies the fail-closed view when TemplateRuntime is absent. With all three missing, the fork rejects invoice/studio with HTTP 409. Unmodified upstream still falls back. DraftProbe exercises the module endpoints and migration on in-memory SQLite. It tests stale requests sequentially, not simultaneous database transactions.

## Company draft revisions

The standalone demo never connects to these endpoints. In InvoiceShelf the module exposes company drafts when the studio_draft_revisions table exists. GET /api/v1/template-editor/drafts/{companyId} lists heads, GET with /{uuid}/{revision} reads a snapshot and POST with /{uuid}/{expected} appends a v1 JSON design. The initial expected revision is zero. The server verifies company membership, scope and template-editor:view. Writes additionally require template-editor:edit. Stale versions and duplicate revision keys return 409. There is no publish, send, delete or invoice operation. The server package includes hidden template text, so the UI asks for confirmation. Opening an older version produces a detached copy. Local autosave never calls the server. After a lost acknowledgement the client reads the expected revision and compares the full package. If unconfirmed, check the list before trying again. New draft IDs survive retries within the same editing session only.

Only the isolated test runner has used the migration. Keep the schema file and database directory in any future module package. The forward-only migration refuses rollback. The uninstall test confirms that removing editor code retains the revision payload. No deployment steps are included.

STUDIO_SUBSET=1 optionally tests font subsetting inside the disposable PDF test only. It can reduce output size without providing sufficient memory headroom. Numeric comparison locates each matching token on the same page using its center with a tolerance below five points. This does not test the underlying invoice arithmetic.

## Local acceptance checks

Run node tests/page-audit.mjs after building with the required browser approval. The test asserts focus, return to the opener, minimum visible control size and horizontal fit for the tested dialogs. The comparison mode renders a temporary preset without changing local storage.

node stage.mjs <fresh-directory> assembles both modules under Modules with SHA256SUMS. The runner checks these sums before introducing test fixtures. No offline demo, test billing data or proof template belongs in that package. This is a local staging step, not a signed release.

tests/race.php runs in separate temporary PHP processes against a shared SQLite file, with an authorization stub. Two writers start from the same revision. The script requires one 201 and one 409, then reopens the database from a new process. HTTP permissions are tested independently.

The native multipage proof runs in a separate Pest process at the same memory limit. It uses a synthetic invoice, the built-in invoice table and a restricted subset of design properties. It does not implement full design parity or a production invoice renderer. A combined process previously exhausted 128 MiB. On macOS compile tests/native.swift with swiftc and run the binary on each dist/<commit> folder after STUDIO_COMPARE=1 to verify the final PDF text, recipient, footer, page bounds and position order. Repeat the regular visual comparison separately.

## Draft PDF preview and diagnostics

In an installed module use Vorschau → PDF-Muster. This submits the full current design, including hidden text, to the authenticated host for rendering only. Company data comes from the same authorized projection used by the editor. Recipient and line items are synthetic. The endpoint does not save the design, change an invoice, select a default or dispatch a job. The offline demo intentionally has no such endpoint.

POST /api/v1/template-editor/preview/{companyId}/{scenario} accepts the closed v1 package. Supported layouts are Pur, Klar and Edition. The controller checks view access, restricts the scenario, rejects extra input, disables remote access, PHP and PDF JavaScript, and permits only embedded data resources. A sample is not a publishable invoice. Font substitution, alignment, logo placement and page breaks can differ from the browser. The client discards stale results and revokes temporary object URLs on close and unmount.

The read-only Artisan command `studio:check` checks the bundle, schema, revision table, rendering service, guard and protected module routes. Start it in a fresh CLI process after installation. It is not a release approval.

### Regression sequence

After building, run `node tests/page-audit.mjs chromium`, `node tests/page-audit.mjs webkit` and `node tests/browser.mjs` with local browser permission. The browser suite exports neutral preset packages. Run the combined opt-in probes for both refs. On macOS compile tests/samples.swift with swiftc and run the binary on each dist/<commit> directory alongside the native and comparison checks. This checks amounts, withholding of unauthorized payment details, sample marking, tax case and item counts in PDFs built from those exported packages. Never copy tests, the standalone shell or synthetic test invoices into a host module.

Separate dependency checks are npm audit and npm audit signatures within the editor and composer audit --locked for the host PHP dependencies. These require registry access. None of these commands set up hosted workflows or release artifacts.

### Repeatable local integration checks

Use a disposable local clone with the target commit's dependencies, staged module build and test fixtures. Run from extensions/template-editor. The probe checks the target composer.lock before creating an isolated SQLite application. It runs application code from the target commit and editor code from the working directory. Supply only trusted local builds and absolute paths.

- STUDIO_COLD_ONLY=1 bash probe.sh HEAD exercises startup, install, reinstall, revision readback and cached routes.
- STUDIO_PREVIOUS points at the output of node stage.mjs from the previous editor version. The first install uses that package and the second uses the current build. Both registry versions are checked.
- STUDIO_EINVOICE points at an official module source tree with its SDK-built bundle. STUDIO_MUSTANG_JAR validates actual host XML. STUDIO_COMPOSER points at composer.phar and adds offline production dependency replay in cold-only mode.
- Set CONFORMANCE_GOTENBERG_HOST to an isolated local http://127.0.0.1:PORT renderer. Supply CONFORMANCE_MUSTANG_JAR and CONFORMANCE_VERAPDF_BIN as in the host conformance suite. This additionally checks the company setting, the real attachment path, archive retrieval, PDF/A-3b and unchanged archived bytes after customer edits. Only synthetic data may be used.
- Keep the EN 16931 validation result separate from the additional Peppol and XRechnung diagnostics. An ordinary PDF or valid XML alone cannot satisfy the hybrid test.


For a complete local admin session set STUDIO_HOST_BUILD to the absolute public/build directory generated by the host Vite build. Run STUDIO_COLD_ONLY=1 bash probe.sh HEAD without the E-Invoicing test. This starts the temporary host on a loopback port and uses the installed Playwright Chromium with synthetic account data. Browser approval rules apply. STUDIO_RELEASE_ONLY=1 bash probe.sh HEAD runs the release, clone, series, MCP and 100-line proof in one process. On macOS verify the resulting file with swift tests/native.swift dist published.

## Invoice mail in TemplateRuntime 0.0.3

The company administrator can select **Rechnungs-E-Mails → Darstellung** in TemplateRuntime's module settings. InvoiceShelf remains the default. **Persönlich** uses left-aligned text without branding. **Geschäftlich** adds a company logo or name. Select InvoiceShelf to restore the stock layout. No company preferences change during installation.

Both layouts use the existing company invoice email editor. Edits in the send dialog apply to that message only. Keep the existing personal greeting and signature there. Paragraphs and line breaks are preserved, rich HTML is flattened to text. Include URLs explicitly if needed. Only the fields explicitly placed in the editor appear. Remove any line to omit it. The host invoice and payment links remain available when configured. For example, a personal message with the contact name stored on the customer could read

    Hallo {PRIMARY_CONTACT_NAME},

    anbei findest du meine aktuelle Rechnung.

    Rechnungsnummer: {INVOICE_NUMBER}
    Rechnungsbetrag: {INVOICE_TOTAL}
    Zahlbar bis: {INVOICE_DUE_DATE}

    Vielen lieben Dank für dein Vertrauen und die gute Zusammenarbeit.

    LG Alex

Check the contact name before use. The subject remains editable, e.g. `Rechnung {INVOICE_NUMBER} – {COMPANY_NAME}`. The attachment preference is still controlled in the host invoice settings. The layout does not enable automatic sending, reminders or PDF attachments.

### Preview contract

The runtime registers an invoice-only view composer, a contextual sender decorator and an SDK client interceptor. Credit notes and reminders retain their own paths. The browser requests the prepared PDF separately with the existing company credentials and a one-use review receipt. A linked invoice has an explicit no-attachment state. No preview controls, receipt or PDF viewer are included in the outgoing mail.

Only the latest preview for a user, company and invoice is valid for up to ten minutes. A shared, lock-capable Laravel cache must accommodate encrypted PDFs across requests. Cache expiry is logical. Physical removal depends on the cache driver. Reopen the preview after editing an invoice, recipient or message, or after a timeout. The sender consumes the matching snapshot and hands the exact reviewed bytes to the existing mailable. Custom clients using the manual invoice POST with these layouts must forward the preview's data-studio-receipt in X-Studio-Preview. Scheduled and MCP calls through the domain service do not use the browser receipt.

For a synthetic local check with no SMTP delivery, run from this directory after building the editor

    STUDIO_MAIL_FIXTURE="$PWD/dist/mail.html" bash probe.sh HEAD
    node tests/mail-browser.mjs

The browser test uses the real module script with a local client double and the HTML and attachment produced by the isolated Laravel tests. It checks Chromium and WebKit. Inline PDF display depends on browser PDF support. A download is available independently.
