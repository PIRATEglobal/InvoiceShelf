import unittest
from unittest.mock import Mock
from tools.sync import sync, client


class SyncTest(unittest.TestCase):
    def test_preview_only(self):
        post = Mock(return_value=dict(added=1, review='hash', errors=[]))
        sync(post, {}, False)
        post.assert_called_once_with('preview', {})

    def test_repeat(self):
        post = Mock(return_value=dict(replay=5))
        sync(post, {}, True)
        post.assert_called_once_with('preview', {})

    def test_commit(self):
        post = Mock(side_effect=[dict(added=1, review='hash', errors=[]), dict(added=1, batch=3)])
        sync(post, {'camt': 'demo'}, True)
        post.assert_called_with('import', {'camt': 'demo', 'review': 'hash'})

    def test_block_errors(self):
        post = Mock(return_value=dict(added=1, review='hash', errors=['invalid']))
        with self.assertRaises(ValueError):
            sync(post, {}, True)
        self.assertEqual(post.call_count, 1)

    def test_invalid_host(self):
        with self.assertRaises(ValueError):
            client('wrong.invalid/path', 1, 1, 'fake')
