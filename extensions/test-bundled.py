"""Offline checks for tracked links and an existing Modules volume."""
import json
from pathlib import Path
import shutil
import subprocess
import tempfile

extensions = Path(__file__).resolve().parent
catalog = json.loads((extensions / "bundled.json").read_text())
for name in catalog:
    subprocess.run(["php", extensions / "link-module.php", name, "--check"], check=True)

subprocess.run(["php", extensions / "audit-modules.php"], check=True)

with tempfile.TemporaryDirectory() as tmp:
    root = Path(tmp)
    ext = root / "extensions"
    source = ext / "example"
    (source / "app").mkdir(parents=True)
    (source / "composer.json").write_text("{}")
    (source / "module.json").write_text(json.dumps(dict(name="Example", version="1", assets=["ui.js"])))
    (ext / "bundled.json").write_text('{"Example":"example"}')
    script = shutil.copy(extensions / "link-module.php", ext)
    link = root / "Modules/Example"

    audit = shutil.copy(extensions / "audit-modules.php", ext)
    shutil.copy(extensions / "bundle-fingerprint.php", ext)
    (source / "app/main.php").write_text("<?php exit(88);")

    def inspect(status, ok=False):
        result = subprocess.run(["php", audit], capture_output=True)
        assert result.returncode == (0 if ok else 1), result.stderr
        entry = json.loads(result.stdout)["modules"]["Example"]
        assert entry["status"] == status
        return entry

    def run(*args, ok=True):
        result = subprocess.run(["php", script, *args], capture_output=True)
        if (result.returncode == 0) != ok:
            raise RuntimeError(args, result.stderr)

    run("Example", ok=False)  # missing asset
    (source / "ui.js").write_text("v1")
    run("../Example", ok=False)
    run("Other", ok=False)
    run("Example", "--check", ok=False)
    inspect("missing")
    assert not link.parent.exists()
    link.parent.mkdir()
    run("Example")
    run("Example")
    run("Example", "--check")
    inspect("fork-link", ok=True)
    (ext / "security").mkdir()
    versions = ext / "security/versions.json"
    versions.write_text('{"modules":{"Example":["example","2","fork"]}}')
    assert inspect("fork-link")["error"] == "stale-build"
    versions.write_text('{"modules":{"Example":["example","1","fork"]}}')
    assert (link / "ui.js").read_text() == "v1"
    (source / "ui.js").write_text("v2")
    assert (link / "ui.js").read_text() == "v2"
    link.unlink()
    link.symlink_to("foreign")
    run("Example", ok=False)
    inspect("unexpected-link")
    assert link.readlink() == Path("foreign")
    link.unlink()
    link.mkdir()
    (link / "keep").write_text("local")
    shutil.copy(source / "module.json", link)
    entry = inspect("shadowed-directory")
    assert entry["visible"] == entry["expected"] == "1"
    run("Example", ok=False)
    assert (link / "keep").read_text() == "local"
print("Bundled module checks passed")

# A same-version directory must never inherit the fork's verified identity.
with tempfile.TemporaryDirectory() as tmp:
    root = Path(tmp)
    ext = root / 'extensions'
    ext.mkdir()
    for tool in ('audit-modules.php', 'bundle-fingerprint.php', 'link-module.php'):
        shutil.copy(extensions / tool, ext)
    (ext / 'bundled.json').write_text('{"EInvoicing":"e-invoicing"}')
    pins = ext / 'security/e-invoicing'
    pins.mkdir(parents=True)
    for pin in ('bundle.lock', 'bundle.sha256', 'package.sha256'):
        shutil.copy(extensions / 'security/e-invoicing' / pin, pins)
    package = ext / 'e-invoicing'
    shutil.copytree(extensions / 'e-invoicing', package, symlinks=True)
    path = root / 'Modules/EInvoicing'
    path.mkdir(parents=True)
    shutil.copy(package / 'module.json', path)

    def verify(expected):
        run = subprocess.run(['php', ext / 'audit-modules.php'], capture_output=True)
        assert run.returncode == expected, run.stderr
        return json.loads(run.stdout)['modules']['EInvoicing']

    shadow = verify(1)
    assert shadow['status'] == 'shadowed-directory' and shadow['visible_package_sha256'] is None
    path.rename(root / 'copy')
    path.symlink_to('../extensions/e-invoicing')
    assert verify(0)['visible_package_sha256'] == (pins / 'package.sha256').read_text().strip()
    for name in ['module.json', 'app/Application/EInvoiceBuilder.php', 'dist/init.js',
                 'routes/api.php', 'bundle/bundle.json', 'bundle/classmap.php', 'bundle.lock']:
        file = package / name
        original = file.read_bytes()
        file.write_bytes(original + b' ')
        assert verify(1)['error'] in ('package-mismatch', 'bundle-mismatch')
        file.write_bytes(original)
    (package / 'unexpected.php').write_text('<?php exit(88);')
    assert verify(1)['error'] == 'package-mismatch'
    path.unlink()
    rejected = subprocess.run(['php', ext / 'link-module.php', 'EInvoicing'], capture_output=True)
    assert rejected.returncode and b'differs from the reviewed build' in rejected.stderr
    assert not path.is_symlink()
print('E-Invoicing identity and mismatch checks passed')
