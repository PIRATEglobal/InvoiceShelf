# E-Invoicing in this fork

The application code, translations, frontend sources and license come from [InvoiceShelf/module-e-invoicing at bbd2af1](https://github.com/InvoiceShelf/module-e-invoicing/tree/bbd2af1958fe7916ed677e61b211c1f7624a3835). Copyright remains with the upstream authors. See LICENSE. The version in module.json identifies the upstream source. This is an unsigned fork build, distinct from the official marketplace artifact.

The frontend uses the reviewed dependency inputs under ../security/e-invoicing. Trailing spaces in generated JS are normalized. The SDK builds the PHP dependencies from the reviewed bundle.lock against the host composer.lock. No third-party vendor tree is committed. Never run bundle --update against this directory. The lock is a relative link to the reviewed input.

On upgrade, repeat the [isolated audit](../security/README.md) and [host checks](../BUNDLED.md). Compare a second clean build. The payload fingerprint is SHA-256 over sorted lines of the form file SHA-256, two spaces, relative POSIX path and LF. Include all bundle files except the root bundle.json, whose host-specific metadata is checked by the SDK. Review changes before updating bundle.sha256. The fingerprint verifies reproducibility and provides no upstream signature.

The full runtime package is pinned separately. See [EI-05](../security/EI-05.md) for reproduction and acceptance.
