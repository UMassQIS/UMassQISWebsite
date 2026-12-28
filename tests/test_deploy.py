import importlib.util
import io
import json
from pathlib import Path
import tarfile
import tempfile
import unittest
from unittest.mock import patch

spec = importlib.util.spec_from_file_location('deploy', Path(__file__).resolve().parents[1] / '.buildkite/deploy.py')
deploy = importlib.util.module_from_spec(spec)
spec.loader.exec_module(deploy)


class ReleaseTest(unittest.TestCase):
    def test_archive_omits_hidden_files_and_previews(self):
        with tempfile.TemporaryDirectory() as root:
            for name in ['index.html', 'assets/site.js', 'assets/.ignore', '.git/config',
                         '.buildkite/known_hosts', 'previews/PR2/index.html']:
                path = Path(root) / name
                path.parent.mkdir(exist_ok=True, parents=True)
                path.write_text('test')
            files = deploy.collect(Path(root))
            self.assertEqual(set(files), {'index.html', 'assets/site.js'})
            manifest = json.dumps(deploy.hashes(files)).encode()
            with tarfile.open(fileobj=io.BytesIO(deploy.package(files, manifest))) as tar:
                self.assertEqual(set(tar.getnames()), set(files) | {deploy.MANIFEST})
            with self.assertRaises(ValueError):
                deploy.package({'index.html': b'bad'}, manifest)
            (Path(root) / 'other').symlink_to('index.html')
            with self.assertRaises(ValueError):
                deploy.collect(Path(root))

    @patch.object(deploy.time, 'sleep')
    @patch.object(deploy.urllib.request, 'urlopen')
    def test_public_gets_check_status_mime_and_body(self, urlopen, _sleep):
        response = urlopen.return_value.__enter__.return_value
        response.status = 200
        response.url = deploy.SITE + 'about/'
        response.headers.get_content_type.return_value = 'text/html'
        response.read.return_value = b'page'
        deploy.verify({'about/index.html': b'page'})
        response.url = deploy.SITE + 'assets/app.js'
        with self.assertRaisesRegex(ValueError, 'text/html'):
            deploy.verify({'assets/app.js': b'page'})
        response.headers.get_content_type.return_value = 'application/javascript'
        with self.assertRaisesRegex(ValueError, 'differs'):
            deploy.verify({'assets/app.js': b'js'})
        response.status = 403
        with self.assertRaisesRegex(ValueError, '403'):
            deploy.verify({'assets/app.js': b'page'})
