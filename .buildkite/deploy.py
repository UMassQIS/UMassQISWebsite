#!/usr/bin/python3 -I
"""Package a checked build in Actions, then deploy and verify it from Amherst."""

import argparse
import hashlib
import io
import json
import os
from pathlib import Path
import shlex
import subprocess
import tarfile
import time
import urllib.request

HERE = Path(__file__).resolve().parent
MANIFEST = '.release-manifest.json'
SITE = 'https://www.umass.edu/quantum/'
TYPES = {
    '.js': {'text/javascript', 'application/javascript'},
    '.css': {'text/css'},
    '.woff2': {'font/woff2'},
    '.html': {'text/html'},
}


def collect(root):
    # Never send the checkout, pipeline tools or PR previews to UMass.
    files = {}
    for path in sorted(root.rglob('*')):
        relative = path.relative_to(root)
        if relative.parts[0] == 'previews' or any(p.startswith('.') for p in relative.parts):
            continue
        if path.is_symlink() or not (path.is_file() or path.is_dir()):
            raise ValueError(f'Unexpected site entry: {relative}')
        if path.is_file():
            files[str(relative)] = path.read_bytes()
    return files


def hashes(files):
    return {name: hashlib.sha256(data).hexdigest() for name, data in files.items()}


def package(files, manifest):
    if hashes(files) != json.loads(manifest):
        raise ValueError('Release differs from the GitHub Actions manifest')
    output = io.BytesIO()
    with tarfile.open(fileobj=output, mode='w:gz') as tar:
        for name, data in {**files, MANIFEST: manifest}.items():
            entry = tarfile.TarInfo(name)
            entry.size = len(data)
            tar.addfile(entry, io.BytesIO(data))
    return output.getvalue()


def install(payload, mode):
    if not os.environ.get('SSH_AUTH_SOCK'):
        raise RuntimeError('The website worker must supply an SSH agent')
    script = shlex.quote((HERE / 'install.py').read_text())
    subprocess.run([
        'ssh', '-F', '/dev/null', '-o', 'BatchMode=yes', '-o', 'IdentityFile=none',
        '-o', 'ConnectTimeout=15', '-o', 'StrictHostKeyChecking=yes',
        '-o', f'UserKnownHostsFile={HERE / "known_hosts"}',
        'www-quantum@prod.www.umass.edu',
        f'python3 -I -c {script} {mode}',
    ], input=payload, check=True, timeout=180)


def verify(files):
    for name, data in files.items():
        url = SITE + name.removesuffix('index.html')
        allowed = TYPES.get(Path(name).suffix)
        for attempt in range(3):
            try:
                req = urllib.request.Request(url, headers={'User-Agent': 'UMass-QIS-deployment/1.0'})
                with urllib.request.urlopen(req, timeout=12) as response:
                    mime = response.headers.get_content_type()
                    if response.status != 200 or response.url != url or (allowed and mime not in allowed):
                        raise ValueError(f'{url}: HTTP {response.status}, {mime}, {response.url}')
                    if response.read(len(data) + 1) != data:
                        raise ValueError(f'{url}: public content differs from release')
                break
            except (OSError, ValueError) as error:
                if attempt == 2:
                    raise
                print(f'Retrying {url} after {error}', flush=True)
                time.sleep(3)
    print(f'Public GET and MIME checks passed for {len(files)} files at {SITE}')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', choices=['prepare', 'check', 'verify', 'deploy'],
                        nargs='?', default='deploy')
    parser.add_argument('directory', type=Path, nargs='?', default=Path.cwd())
    args = parser.parse_args()
    manifest = args.directory / MANIFEST
    if args.action == 'deploy' and not (
        os.getenv('BUILDKITE_ORGANIZATION_SLUG') == 'quantumsavory'
        and os.getenv('BUILDKITE_PIPELINE_SLUG') == 'umass-qis-website'
        and os.getenv('BUILDKITE_BRANCH') == 'gh-pages'
        and os.getenv('BUILDKITE_PULL_REQUEST') == 'false'
    ):
        parser.error('Use check for a dry run. Only the website pipeline can publish.')
    files = collect(args.directory)
    if args.action == 'prepare':
        manifest.write_text(json.dumps(hashes(files), indent=2) + '\n')
        return
    payload = package(files, manifest.read_bytes())
    if args.action in ('check', 'deploy'):
        install(payload, 'check')
    if args.action == 'deploy':
        install(payload, 'deploy')
    if args.action in ('verify', 'deploy'):
        verify(files)


if __name__ == '__main__':
    main()
