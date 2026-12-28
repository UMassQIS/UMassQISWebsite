"""Run over SSH on the UMass host (Python 3.6). No tar metadata is installed."""

import grp
import hashlib
import json
import os
from pathlib import Path
import re
import stat
import sys
import tarfile
import tempfile


ROOT = Path('/var/www/www.umass.edu/quantum')
MANIFEST = '.release-manifest.json'
REQUIRED = {'index.html', 'about/index.html', 'publications/index.html', 'CNAME', 'LICENSE'}


def require(ok, message):
    if not ok:
        raise ValueError(message)


def digest(data):
    return hashlib.sha256(data).hexdigest()


def read_release(stream):
    # Validate the entire upload before opening either tree for writes.
    files = {}
    remaining = 128 * 1024 * 1024
    with tarfile.open(fileobj=stream, mode='r|*') as archive:
        for item in archive:
            name = item.name
            parts = name.split('/')
            safe = parts[0] != 'previews' and all(
                re.fullmatch(r'[a-zA-Z0-9_-][a-zA-Z0-9_.-]*', part) for part in parts)
            require(name == MANIFEST or safe, 'Unsafe release path: ' + repr(name))
            require(item.type in (tarfile.REGTYPE, tarfile.AREGTYPE) and name not in files,
                    'Expected a unique regular file: ' + name)
            require(0 < item.size <= remaining, 'Empty or oversized upload: ' + name)
            remaining -= item.size
            files[name] = archive.extractfile(item).read()
    require(MANIFEST in files, 'Missing release manifest')
    expected = json.loads(files.pop(MANIFEST))
    require({name: digest(data) for name, data in files.items()} == expected,
            'Release manifest mismatch')
    require(REQUIRED.issubset(files) and all(
        any(path.startswith('assets/') and path.endswith(ext) for path in files)
        for ext in ('.css', '.js')), 'Incomplete Node release')
    return files, expected


def directory(path, gid, setgid=False):
    info = path.lstat()
    require(stat.S_ISDIR(info.st_mode) and info.st_gid == gid
            and info.st_mode & 0o750 == 0o750
            and (not setgid or info.st_mode & stat.S_ISGID),
            'Unsafe directory or insufficient Apache access: ' + str(path))


def roots(base, gid, link_owner):
    paths = [base / 'standby', base / 'active']
    for path in paths:
        require(path.is_symlink() and path.lstat().st_uid == link_owner,
                'Unexpected site link: ' + str(path))
    # Pin each target so a host-side switch cannot redirect an in-progress copy.
    targets = [base / os.readlink(path) for path in paths]
    require(set(targets) == {base / '.green', base / '.blue'}, 'Unexpected site targets')
    for target in targets:
        directory(target, gid, setgid=True)
    return targets


def fingerprint(path, gid):
    info = path.lstat()
    require(stat.S_ISREG(info.st_mode), 'Unexpected site entry: ' + str(path))
    # A previously broken upload may have correct bytes but the wrong group.
    if info.st_gid == gid and stat.S_IMODE(info.st_mode) == 0o640:
        return digest(path.read_bytes())
    return None


def inventory(root, gid):
    files = {}

    def scan(folder):
        for path in folder.iterdir():
            if path.name.startswith('.') or path == root / 'previews':
                continue
            if stat.S_ISDIR(path.lstat().st_mode):
                directory(path, gid)
                scan(path)
            else:
                files[str(path.relative_to(root))] = fingerprint(path, gid)

    scan(root)
    return files


def install(stream, mode, base=ROOT, gid=None, link_owner=0):
    require(mode in ('check', 'deploy'), 'Expected check or deploy')
    if gid is None:
        gid = grp.getgrnam('apache').gr_gid
    files, expected = read_release(stream)
    targets = roots(base, gid, link_owner)
    for label, root in zip(('standby', 'active'), targets):
        require(roots(base, gid, link_owner) == targets, 'Site targets changed')
        current = inventory(root, gid)
        changed = [name for name in files if current.get(name) != expected[name]]
        stale = current.keys() - files.keys()
        parents = {p for name in files for p in Path(name).parents if p != Path('.')}
        require(not any(str(p) in current or str(p) in files for p in parents)
                and not any((root / name).is_dir() for name in files),
                'File/directory conflict in ' + label)

        # Old subdirectories can lack setgid. Create every inode directly
        # below a private setgid staging directory, even for unchanged files
        # in check mode. Never chown or chmod host directories.
        with tempfile.TemporaryDirectory(prefix='.qis-', dir=str(root)) as tmp:
            stage = Path(tmp)
            info = stage.stat()
            require(info.st_gid == gid and info.st_mode & stat.S_ISGID,
                    'Staging did not inherit the Apache group')
            staged = {}
            for i, name in enumerate(files):
                path = stage / str(i)
                path.write_bytes(files[name])
                path.chmod(0o640)
                require(fingerprint(path, gid) == expected[name], 'Staging failed: ' + name)
                staged[name] = path
            missing = sorted((p for p in parents if not (root / p).exists()),
                             key=lambda p: len(p.parts))
            for i, parent in enumerate(missing):
                path = stage / ('dir' + str(i))
                path.mkdir(mode=0o750)
                directory(path, gid, setgid=True)
            print('{} {}: {} staged, {} to replace, {} stale'.format(
                mode, label, len(files), len(changed), len(stale)), flush=True)
            if mode == 'check':
                continue
            require(roots(base, gid, link_owner) == targets, 'Site targets changed')
            for i, parent in enumerate(missing):
                os.replace(stage / ('dir' + str(i)), root / parent)
            # Install assets before the pages that use them and the homepage last.
            for name in sorted(changed, key=lambda p: (p == 'index.html', p.endswith('.html'))):
                os.replace(staged[name], root / name)
            for name in stale:
                (root / name).unlink()
        require(inventory(root, gid) == expected, 'Installed site mismatch: ' + label)
        print('Verified {} files and Apache access in {}'.format(len(files), label), flush=True)
    require(roots(base, gid, link_owner) == targets, 'Site targets changed')


if __name__ == '__main__':
    os.umask(0o027)
    install(sys.stdin.buffer, sys.argv[1])
