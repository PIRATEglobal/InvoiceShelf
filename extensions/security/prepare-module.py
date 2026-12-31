"""Reproduce the audited module inputs from the upstream 0.1.1 export."""
import hashlib
from pathlib import Path
import shutil
import sys

if len(sys.argv) != 3:
    sys.exit('Usage: prepare-module.py OFFICIAL_SOURCE NEW_DIRECTORY')
source, target = map(Path, sys.argv[1:])
pins = Path(__file__).resolve().parent / 'e-invoicing'
target.mkdir()
for row in (pins / 'source.sha256').read_text().splitlines():
    digest, name = row.split('  ', 1)
    item = source / name
    data = item.read_bytes()
    if hashlib.sha256(data).hexdigest() != digest:
        sys.exit(f'Unexpected upstream content in {name}. Review the module update first.')
    dest = target / name
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_bytes(data)
for name in ['composer.lock', 'bundle.lock', 'package.json', 'pnpm-workspace.yaml', 'pnpm-lock.yaml']:
    shutil.copyfile(pins / name, target / name)
