"""Compare two independent SDK builds to the complete fork runtime, read-only."""
from pathlib import Path
from hashlib import sha256
import sys

HERE = Path(__file__).resolve().parent
MODULE = HERE.parent / 'e-invoicing'
PIN = HERE / 'e-invoicing/package.sha256'
PARTS = ('app', 'routes', 'resources', 'lang', 'bundle', 'dist', 'module.json',
         'composer.json', 'bundle.lock', 'LICENSE')


def inventory(root, reference=False):
    files = {}
    paths = [root / part for part in PARTS] if reference else root.iterdir()
    for part in paths:
        if part.name in ('.gitignore', 'README.md'):
            continue
        if not part.exists():
            raise ValueError(f'Missing {part}')
        for path in ([part] if not part.is_dir() else [part, *part.rglob('*')]):
            name = path.relative_to(root).as_posix()
            if path.is_symlink() and (reference or name != 'bundle.lock' or
                                      path.resolve() != HERE / 'e-invoicing/bundle.lock'):
                raise ValueError(f'Unexpected link {path}')
            if path.is_dir():
                continue
            if not path.is_file():
                raise ValueError(f'Unexpected file {path}')
            data = path.read_bytes()
            if reference and name == 'dist/init.js':
                data = b'\n'.join(line.rstrip() for line in data.split(b'\n'))
            files[name] = sha256(data).hexdigest()
    return files


if len(sys.argv) != 3:
    sys.exit('Usage: compare-einvoice.py BUILD_A BUILD_B')
a, b = [Path(p).resolve() for p in sys.argv[1:]]
if len({a, b, MODULE.resolve()}) != 3:
    sys.exit('Supply separate builds')
expected = inventory(a, True)
for root, files in [(b, inventory(b, True)), (MODULE, inventory(MODULE))]:
    errors = sorted(k for k in files.keys() | expected.keys() if files.get(k) != expected.get(k))
    if errors:
        sys.exit(f'{root}: differing paths {errors[:10]}')
digest = sha256(''.join(f'{expected[k]}  {k}\n' for k in sorted(expected)).encode()).hexdigest()
print(f'{len(expected)} runtime files, SHA-256 {digest}')
if not PIN.exists() or PIN.read_text().strip() != digest:
    sys.exit('Package pin missing or different. Review required.')
