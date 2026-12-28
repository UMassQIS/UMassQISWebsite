"""Exercise the UMass installer against temporary setgid directory trees."""

import hashlib
import io
import json
import os
from pathlib import Path
import stat
import sys
import tarfile
import tempfile
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / '.buildkite'))
import install


RELEASE = {
    'index.html': b'new homepage',
    'about/index.html': b'about',
    'publications/index.html': b'publications',
    'assets/app.js': b'script',
    'assets/app.css': b'styles',
    'assets/new/fonts/font.woff2': b'font',
    'CNAME': b'domain',
    'LICENSE': b'license',
}


def upload(files=RELEASE, corrupt=False, extra=None):
    buf = io.BytesIO()
    digests = {name: hashlib.sha256(body).hexdigest() for name, body in files.items()}
    if corrupt:
        digests['index.html'] = 'bad digest'
    with tarfile.open(fileobj=buf, mode='w:gz') as tar:
        if extra:
            tar.addfile(extra)
        for name, body in list(files.items()) + [(install.MANIFEST, json.dumps(digests).encode())]:
            info = tarfile.TarInfo(name)
            info.size = len(body)
            info.mode = 0o777  # Never applied to the uploaded files.
            tar.addfile(info, io.BytesIO(body))
    buf.seek(0)
    return buf


class InstallTest(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.base = Path(temp.name)
        self.trees = [self.base / 'standby', self.base / 'active']
        for tree, dest in zip(self.trees, ['.green', '.blue']):
            (self.base / dest).mkdir()
            tree.symlink_to(dest)
            tree.chmod(0o2770)
            (tree / 'assets').mkdir()
            (tree / 'assets').chmod(0o750)  # Existing Franklin directory, no setgid.
            (tree / 'index.html').write_bytes(b'old')
            (tree / 'assets/old.js').write_bytes(b'old')
            (tree / 'assets/app.js').write_bytes(RELEASE['assets/app.js'])
            (tree / 'assets/app.js').chmod(0o600)  # Correct content but unreadable to Apache.
            (tree / '.env').write_bytes(b'host')
            (tree / 'assets/.keep').write_bytes(b'hidden')
            (tree / 'previews').mkdir()
            (tree / 'previews/index.html').write_bytes(b'preview')

    def execute(self, mode='deploy', stream=None):
        install.install(stream or upload(), mode, self.base, os.getegid(), os.geteuid())

    def snapshot(self):
        return {p: (p.lstat().st_mode, p.lstat().st_ino, p.read_bytes() if p.is_file() else None)
                for p in self.base.rglob('*')}

    def test_check_stages_without_changing_any_existing_entry(self):
        original = self.snapshot()
        self.execute('check')
        self.assertEqual(original, self.snapshot())

    def test_install_order_permissions_hidden_files_and_repeatability(self):
        with patch.object(os, 'replace', wraps=os.replace) as replace:
            self.execute()
        moves = [args[1].relative_to(self.base) for args, _ in replace.call_args_list]
        for group, tree in zip(['.green', '.blue'], self.trees):
            self.assertEqual(os.readlink(tree), group)
            changes = [path for path in moves if path.parts[0] == group]
            self.assertEqual(moves[:len(changes)], changes)
            del moves[:len(changes)]
            self.assertEqual(changes[-1], Path(group) / 'index.html')
            self.assertEqual((tree / '.env').read_bytes(), b'host')
            self.assertEqual((tree / 'assets/.keep').read_bytes(), b'hidden')
            self.assertEqual((tree / 'previews/index.html').read_bytes(), b'preview')
            self.assertFalse((tree / 'assets/old.js').exists())
            for name, mode in [('.', 0o2770), ('assets', 0o750), ('assets/new/fonts', 0o2750)]:
                self.assertEqual(stat.S_IMODE((tree / name).stat().st_mode), mode)
            for name, content in RELEASE.items():
                path = tree / name
                self.assertEqual(path.read_bytes(), content)
                self.assertEqual(stat.S_IMODE(path.stat().st_mode), 0o640)
        original = self.snapshot()
        self.execute()
        self.assertEqual(original, self.snapshot())

    def test_invalid_uploads_leave_trees_untouched(self):
        link = tarfile.TarInfo('malicious-link')
        link.type = tarfile.SYMTYPE
        link.linkname = '.env'
        invalid = [upload(corrupt=True), upload(extra=link), upload({'index.html': b'too small'}),
                   io.BytesIO(upload().getvalue()[:100])]
        for name in ['../sibling', '/absolute', 'previews/PR1/index.html', '.env', 'assets/.secret',
                     'assets/app.js/child']:
            invalid.append(upload({**RELEASE, name: b'invalid'}))
        original = self.snapshot()
        for stream in invalid:
            with self.assertRaises((ValueError, tarfile.TarError)):
                self.execute(stream=stream)
            self.assertEqual(original, self.snapshot())

    def test_refuse_unexpected_targets_or_missing_setgid(self):
        standby, active = self.trees
        standby.chmod(0o770)
        with self.assertRaises(ValueError):
            self.execute()
        standby.chmod(0o2770)
        active.unlink()
        active.symlink_to(os.readlink(standby))
        with self.assertRaises(ValueError):
            self.execute()
        self.assertEqual((standby / 'index.html').read_bytes(), b'old')

    def test_refuse_existing_symlink_and_stop_before_active(self):
        standby, active = self.trees
        (standby / 'about').symlink_to(active / 'previews')
        original = self.snapshot()
        with self.assertRaises(ValueError):
            self.execute()
        self.assertEqual(original, self.snapshot())

    def test_standby_verification_failure_prevents_live_updates(self):
        standby, active = self.trees
        real_replace = os.replace

        def corrupt(src, dest):
            real_replace(src, dest)
            if dest.name == 'index.html':
                dest.write_bytes(b'corrupt')

        with patch.object(os, 'replace', side_effect=corrupt), self.assertRaises(ValueError):
            self.execute()
        self.assertEqual((standby / 'index.html').read_bytes(), b'corrupt')
        self.assertEqual((active / 'index.html').read_bytes(), b'old')
