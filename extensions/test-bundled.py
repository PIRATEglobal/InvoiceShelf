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

    def run(*args, ok=True):
        result = subprocess.run(["php", script, *args], capture_output=True)
        if (result.returncode == 0) != ok:
            raise RuntimeError(args, result.stderr)

    run("Example", ok=False)  # missing asset
    (source / "ui.js").write_text("v1")
    run("../Example", ok=False)
    run("Other", ok=False)
    run("Example", "--check", ok=False)
    assert not link.parent.exists()
    link.parent.mkdir()
    run("Example")
    run("Example")
    run("Example", "--check")
    assert (link / "ui.js").read_text() == "v1"
    (source / "ui.js").write_text("v2")
    assert (link / "ui.js").read_text() == "v2"
    link.unlink()
    link.symlink_to("foreign")
    run("Example", ok=False)
    assert link.readlink() == Path("foreign")
    link.unlink()
    link.mkdir()
    (link / "keep").write_text("local")
    run("Example", ok=False)
    assert (link / "keep").read_text() == "local"
print("Bundled module checks passed")
