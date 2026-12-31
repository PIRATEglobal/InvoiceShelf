"""Read-only release monitoring and dependency checks. No registration or update calls."""
import argparse
import json
import os
from pathlib import Path
import shutil
import subprocess as sp
import sys
import tempfile

HERE = Path(__file__).resolve().parent
EXT = HERE.parent
ROOT = EXT.parent
GH = 'https://api.github.com/repos/InvoiceShelf/'
MARKET = 'https://invoiceshelf.com/api/marketplace/v1/modules/e-invoicing?channel=stable'


def read(path):
    return json.loads(path.read_text())


def same(key, expected, actual):
    if actual != expected:
        raise ValueError(f'{key}: expected {expected}, found {actual}')


def local(reg):
    catalog = read(EXT / 'bundled.json')
    same('module inventory', set(reg['modules']), set(catalog))
    same('host', reg['host'], (ROOT / 'version.md').read_text().strip())
    if ("'MARKETPLACE_MODULE_API_VERSION', '" + reg['api'] + "'") not in (ROOT / 'config/invoiceshelf.php').read_text():
        raise ValueError('review module API default')
    for name, (directory, version, origin) in reg['modules'].items():
        module = read(EXT / directory / 'module.json')
        same(name, (name, version), (module['name'], module['version']))
        same(name, '../extensions/' + catalog[name], os.readlink(ROOT / 'Modules' / name))
        constraints = module['compatibility']
        sp.run(['php', '-r', """require 'vendor/autoload.php';
            for ($i=1; $i<5; $i+=2)
                if (!Composer\\Semver\\Semver::satisfies($argv[$i], $argv[$i+1])) exit(1);""",
                reg['host'], constraints['invoiceshelf'], reg['api'], constraints['module_api']], check=True, cwd=ROOT)
        print(name, version, origin, flush=True)


def get(url, output=None):
    cmd = ['curl', '-q', '--proto', '=https', '--fail', '--silent', '--show-error',
           '--retry', '2', '--max-time', '360' if output else '30', url]
    if output:
        sp.run(cmd + ['-o', str(output)], check=True)
    else:
        return json.loads(sp.check_output(cmd))


def upstream(fetch=get):
    releases = [r for r in fetch(GH + 'InvoiceShelf/releases') if not r['draft']]
    release = fetch(MARKET)['module']['release']
    same('release state', 'published', release['state'])
    same('channel', 'stable', release['channel'])
    same('yanked', None, release['yanked_reason'])
    commit = fetch(GH + 'module-e-invoicing/commits/HEAD')
    source = commit['sha']
    if commit['commit']['verification']['verified'] is not True:
        raise ValueError('GitHub has not verified the E-Invoicing source signature')
    same('marketplace vs upstream HEAD', release['source_commit'], source)
    return dict(branch=fetch(GH + 'InvoiceShelf/commits/3.x')['sha'],
                release=releases[0]['tag_name'],
                stable=next(r['tag_name'] for r in releases if not r['prerelease']),
                einvoice=source, marketplace=release['version'], artifact=release['artifact']['sha256'])


def source_tree(directory, commit, fetch=get):
    tree = fetch(GH + f'module-e-invoicing/git/trees/{commit}?recursive=1')
    same('complete Git tree', False, tree['truncated'])
    tracked = {item['path']: item['sha'] for item in tree['tree']
               if item['type'] == 'blob' and not item['path'].startswith('.github/')}
    names = [row.split('  ', 1)[1] for row in
             (HERE / 'e-invoicing/source.sha256').read_text().splitlines()]
    same('source inventory', sorted(names), sorted(tracked))
    paths = [directory / name for name in names]
    if any(path.is_symlink() or not path.is_file() for path in paths):
        raise ValueError('Missing source or unexpected link')
    blobs = sp.check_output(['git', 'hash-object', '--no-filters', '--', *paths],
                            cwd=ROOT, text=True).splitlines()
    same('upstream Git objects', [tracked[name] for name in names], blobs)


def audit(work, lock):
    composer = os.environ.get('COMPOSER_BINARY', 'composer')
    command = ['php', composer] if composer.endswith('.phar') else [composer]
    if lock:
        shutil.copyfile(EXT / 'e-invoicing/composer.json', work / 'composer.json')
        shutil.copyfile(HERE / 'e-invoicing' / lock, work / 'composer.lock')
    sp.run(command + ['--no-plugins', '--no-scripts', 'audit', '--locked', '--no-interaction'],
           cwd=work, check=True, timeout=180)


def frontend(work, archive):
    if not archive:
        archive = work / 'npm.zip'
        get('https://osv-vulnerabilities.storage.googleapis.com/npm/all.zip', archive)
    sp.run([sys.executable, HERE / 'frontend-audit.py', archive], check=True, cwd=ROOT)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--local', action='store_true', help='inventory only')
    parser.add_argument('--archive', type=Path, help='offline npm snapshot for reproduction')
    parser.add_argument('--source', type=Path, help='verify the upstream E-Invoicing export')
    args = parser.parse_args()
    if args.source and args.local:
        parser.error('--source requires network access')
    reg = read(HERE / 'versions.json')
    failed = []
    with tempfile.TemporaryDirectory() as tmp:
        work = Path(tmp)
        checks = {'inventory': lambda: local(reg)}
        if not args.local:
            if args.source:
                checks['upstream files'] = lambda: source_tree(args.source.resolve(), reg['upstream']['einvoice'])
            checks.update({
                'releases': lambda: same('review upstream changes', reg['upstream'], upstream()),
                'host PHP': lambda: audit(ROOT, None),
                'E-Invoicing development': lambda: audit(work, 'composer.lock'),
                'E-Invoicing runtime': lambda: audit(work, 'bundle.lock'),
                'npm OSV': lambda: frontend(work, args.archive),
            })
        for label, check in checks.items():
            try:
                check()
                print('PASS', label, flush=True)
            except Exception as error:
                failed.append(label)
                print('REVIEW', label, error, file=sys.stderr, flush=True)
    return int(bool(failed))


if __name__ == '__main__':
    sys.exit(main())
