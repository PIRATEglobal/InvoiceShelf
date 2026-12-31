"""Offline advisory check. Inputs: npm OSV all.zip and optional module checkout."""
import json
from pathlib import Path
import shutil
import subprocess
import sys
import zipfile

root = Path(__file__).resolve().parents[2]
locks = [root / 'pnpm-lock.yaml', root / 'mobile/pnpm-lock.yaml']
if len(sys.argv) not in (2, 3):
    sys.exit('Usage: frontend-audit.py NPM_OSV_ZIP [MODULE_CHECKOUT]')
module = Path(sys.argv[2]).resolve() if len(sys.argv) == 3 else Path(__file__).resolve().parent / 'e-invoicing'
locks.append(module / 'pnpm-lock.yaml')
packages = {}
for group, lock in zip(['web', 'mobile', 'e-invoicing'], locks):
    keys = json.loads(subprocess.check_output([
        'php', '-r', r'''require 'vendor/autoload.php';
        echo json_encode(array_keys(Symfony\Component\Yaml\Yaml::parseFile($argv[1])['packages']), JSON_THROW_ON_ERROR);''',
        str(lock)], cwd=root))
    packages[group] = [key.rsplit('@', 1) for key in keys]
editor = root / 'extensions/template-editor/package-lock.json'
packages['studio'] = [[value.get('name', key.split('node_modules/')[-1]), value['version']]
                      for key, value in json.loads(editor.read_text())['packages'].items() if key]
names = {name for items in packages.values() for name, version in items}
records = []
with zipfile.ZipFile(sys.argv[1]) as archive:
    for entry in archive.namelist():
        if not entry.endswith('.json'):
            continue
        advisory = json.loads(archive.read(entry))
        if advisory.get('withdrawn'):
            continue
        for affected in advisory.get('affected', []):
            pkg = affected.get('package') or {}
            if pkg.get('ecosystem') == 'npm' and pkg['name'] in names:
                records.append([pkg['name'], advisory['id'], affected])
if not records:
    raise ValueError('No matching OSV records. Check archive and ecosystem.')
result = subprocess.run(['node', str(Path(__file__).with_suffix('.cjs')), str(Path(shutil.which('npm')).resolve())], check=False,
               input=json.dumps([packages, records]), text=True)
sys.exit(result.returncode)
