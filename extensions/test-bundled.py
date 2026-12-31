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
