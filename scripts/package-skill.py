"""Build a portable skill archive and verify a release or installation."""
from pathlib import Path
import argparse
import hashlib
import json
import re
import zipfile

ROOT = Path(__file__).resolve().parents[1]
SKILL = ROOT / 'skills' / 'rtl-vibe-ui'
VERSION = json.loads((SKILL / 'manifest.json').read_text('utf-8'))['version']


def expected():
    entries = {'LICENSE': (ROOT / 'LICENSE').read_bytes().replace(b'\r\n', b'\n')}
    for path in sorted(SKILL.rglob('*')):
        if path.is_symlink() or path.name.startswith('.'):
            raise ValueError(f'Unexpected file {path}')
        if path.is_file():
            if path.suffix not in {'.md', '.json', '.css', '.js', '.mjs', '.txt', '.woff2', '.html', '.yaml', '.yml', '.svg'}:
                raise ValueError(f'Check release contents: {path}')
            raw = path.read_bytes()
            entries[path.relative_to(SKILL).as_posix()] = raw if path.suffix == '.woff2' else raw.replace(b'\r\n', b'\n')
    entry = entries['SKILL.md'].decode()
    if f'version: "{VERSION}"' not in entry:
        raise ValueError('Entry version mismatch')
    for doc, data in entries.items():
        if doc.endswith('.md'):
            for ref in re.findall(r'\]\(([^)#]+)', data.decode()):
                if ':' not in ref:
                    name = ((SKILL / doc).parent / ref).resolve().relative_to(SKILL.resolve()).as_posix()
                    if name not in entries:
                        raise ValueError(f'{doc} links to missing {name}')
    return entries


def verify(directory, entries):
    for name, value in entries.items():
        path = directory / name
        if not path.is_file() or path.read_bytes() != value:
            raise ValueError('Different or missing installed file: ' + name)
    extras = [str(p.relative_to(directory)) for p in directory.rglob('*')
              if p.is_file() and p.relative_to(directory).as_posix() not in entries]
    if extras:
        raise ValueError('Extra files, review before updating: ' + str(extras))
    print(f'{VERSION}: {len(entries)} files verified')


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--out', type=Path, default=ROOT / 'browser-check/artifacts/release')
    parser.add_argument('--verify', type=Path, help='Compare an extracted or installed directory')
    parser.add_argument('--archive', type=Path, help='Check a downloaded archive without rebuilding')
    args = parser.parse_args()
    entries = expected()
    if args.verify:
        verify(args.verify, entries)
        return
    args.out.mkdir(parents=True, exist_ok=True)
    artifact = args.archive or (args.out / f'rtl-vibe-ui-{VERSION}.zip')
    if not args.archive:
        with zipfile.ZipFile(artifact, 'w') as package:
            for name, data in sorted(entries.items()):
                item = zipfile.ZipInfo('rtl-vibe-ui/' + name, (2020, 1, 1, 0, 0, 0))
                item.create_system = 3
                item.external_attr = 0o100644 << 16
                # Keep the release byte-identical across Python and zlib builds.
                package.writestr(item, data, compress_type=zipfile.ZIP_STORED)
    with zipfile.ZipFile(artifact) as package:
        if sorted(package.namelist()) != sorted('rtl-vibe-ui/' + name for name in entries):
            raise ValueError('Archive file list mismatch')
        for name, data in entries.items():
            if package.read('rtl-vibe-ui/' + name) != data:
                raise ValueError('Archive data mismatch: ' + name)
        package.extractall(args.out / 'extracted')
    verify(args.out / 'extracted/rtl-vibe-ui', entries)
    checksum = hashlib.sha256(artifact.read_bytes()).hexdigest()
    (args.out / 'SHA256SUMS.txt').write_bytes(f'{checksum}  {artifact.name}\n'.encode())
    print(checksum)


if __name__ == '__main__':
    main()
