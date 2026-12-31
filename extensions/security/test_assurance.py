import copy
import unittest
import assurance as a


class AssuranceTests(unittest.TestCase):
    def setUp(self):
        self.reg = a.read(a.HERE / 'versions.json')
        pins = self.reg['upstream']
        self.release = dict(state='published', channel='stable', yanked_reason=None,
                            source_commit=pins['einvoice'], version=pins['marketplace'],
                            artifact=dict(sha256=pins['artifact']))
        self.pages = {
            a.GH + 'InvoiceShelf/releases': [
                dict(tag_name=pins['release'], draft=False, prerelease=True),
                dict(tag_name=pins['stable'], draft=False, prerelease=False)],
            a.GH + 'InvoiceShelf/commits/3.x': dict(sha=pins['branch']),
            a.GH + 'module-e-invoicing/commits/HEAD': dict(sha=pins['einvoice'], commit=dict(verification=dict(verified=True))),
            a.MARKET: dict(module=dict(release=self.release)),
        }

    def check_remote(self):
        a.same('release', self.reg['upstream'], a.upstream(self.pages.__getitem__))

    def test_baseline(self):
        self.check_remote()

    def test_missing_module_or_changed_version(self):
        for name in self.reg['modules']:
            candidate = copy.deepcopy(self.reg)
            del candidate['modules'][name]
            with self.assertRaises(ValueError):
                a.local(candidate)
            candidate = copy.deepcopy(self.reg)
            candidate['modules'][name][1] = '999'
            with self.assertRaises(ValueError):
                a.local(candidate)

    def test_withdrawal(self):
        self.release['yanked_reason'] = 'withdrawn'
        with self.assertRaises(ValueError):
            self.check_remote()

    def test_repacked_same_version(self):
        self.release['artifact']['sha256'] = '0' * 64
        with self.assertRaises(ValueError):
            self.check_remote()

    def test_new_core(self):
        self.pages[a.GH + 'InvoiceShelf/commits/3.x']['sha'] = 'a' * 40
        with self.assertRaises(ValueError):
            self.check_remote()

    def test_divergent_source(self):
        self.release['source_commit'] = 'a' * 40
        with self.assertRaises(ValueError):
            self.check_remote()

    def test_unverified_source(self):
        self.pages[a.GH + 'module-e-invoicing/commits/HEAD']['commit']['verification']['verified'] = False
        with self.assertRaises(ValueError):
            self.check_remote()

    def test_missing_feed(self):
        del self.pages[a.MARKET]
        with self.assertRaises(KeyError):
            self.check_remote()
