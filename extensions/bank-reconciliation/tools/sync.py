"""One-shot statement ingestion. No payment, mail, or account creation endpoints."""
import argparse
import base64
import datetime as dt
import http.client
import json
import os
import pathlib
import re
import sys
from zoneinfo import ZoneInfo


def sync(post, payload, commit):
    review = post('preview', payload)
    if review.get('replay'):
        return 'Bereits importiert'
    if review.get('errors') != [] or not review.get('review'):
        raise ValueError('Vorschau fehlerhaft')
    if not review['added']:
        return 'Keine neuen Umsätze'
    if not commit:
        return f"Vorschau mit {review['added']} neuen Umsätzen"
    result = post('import', dict(payload, review=review['review']))
    if result.get('replay'):
        return 'Bereits importiert'
    if result.get('added') != review['added'] or not result.get('batch'):
        raise ValueError('Import nicht bestätigt')
    return f"Import {result['batch']} mit {result['added']} neuen Umsätzen"


def client(host, company, account, token):
    if not re.fullmatch(r'[A-Za-z0-9.-]+', host) or min(company, account) < 1 or not token:
        raise ValueError('Konfiguration prüfen')

    def post(action, data):
        conn = http.client.HTTPSConnection(host, timeout=150)
        try:
            path = f'/api/v1/bank-reconciliation/{company}/{account}/{action}'
            conn.request('POST', path, json.dumps(data).encode(), {
                'Authorization': 'Bearer ' + token, 'company': str(company),
                'Content-Type': 'application/json', 'Accept': 'application/json'})
            response = conn.getresponse()
            if response.status != 200:
                raise RuntimeError(f'HTTP {response.status}')
            return json.loads(response.read(16000000))
        finally:
            conn.close()
    return post


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    source = parser.add_mutually_exclusive_group(required=True)
    source.add_argument('--qonto-days', type=int, choices=range(1, 32))
    source.add_argument('--camt', type=pathlib.Path, nargs='+')
    parser.add_argument('--commit', action='store_true')
    args = parser.parse_args()
    post = client(os.environ['BR_HOST'], int(os.environ['BR_COMPANY']),
                  int(os.environ['BR_ACCOUNT']), os.environ['BR_TOKEN'])
    if args.qonto_days:
        end = dt.datetime.now(ZoneInfo('Europe/Berlin')).date()
        start = end - dt.timedelta(days=args.qonto_days - 1)
        print(sync(post, {'qonto': {'from': str(start), 'to': str(end)}}, args.commit))
    else:
        for path in sorted(args.camt):
            if path.is_symlink() or not path.is_file() or path.stat().st_size > 2097152:
                raise ValueError('Ungültige Datei')
            print(sync(post, {'camt': base64.b64encode(path.read_bytes()).decode()}, args.commit))


if __name__ == '__main__':
    try:
        main()
    except Exception as error:
        # Never log statement data, server responses, tokens or local paths.
        print('Abgleich abgebrochen.', str(error) if type(error) is RuntimeError else type(error).__name__, file=sys.stderr)
        sys.exit(1)
