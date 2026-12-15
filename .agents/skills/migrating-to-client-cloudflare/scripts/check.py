"""Read-only checks for a site handover: archive integrity, schema against seed/seed.json, and the public routes.

Run from the project root. Routes and the home slug come from site.config.mjs.
"""
import argparse
import hashlib
import json
import subprocess
import tarfile
from collections import defaultdict
from html.parser import HTMLParser
from pathlib import Path
from urllib.error import HTTPError
from urllib.parse import quote, urljoin, urlsplit
from urllib.request import HTTPRedirectHandler, build_opener


def inspect_package(path):
    records = defaultdict(list)
    with tarfile.open(path) as archive:
        def read(name):
            member = archive.getmember(name)
            if not member.isfile():
                raise SystemExit(f'Expected regular file: {name}')
            return archive.extractfile(member).read()

        def checked(item):
            data = read(item['path'])
            if len(data) != item['bytes'] or hashlib.sha256(data).hexdigest() != item['sha256']:
                raise SystemExit(f"Integrity failure: {item['path']}")
            return data

        manifest = json.loads(read('manifest.json'))
        for index in manifest['index']:
            for line in checked(index).splitlines():
                item = json.loads(line)
                data = checked(item)
                if item['path'].startswith('records/'):
                    records[item['path'].split('/')[1]].extend(map(json.loads, data.splitlines()))
    return records


def site_config():
    out = subprocess.run(
        ['node', '--input-type=module', '-e',
         "import s from './site.config.mjs'; console.log(JSON.stringify({home: s.pages.home, blog: s.routes.blog}))"],
        check=True, capture_output=True, text=True)
    return json.loads(out.stdout)


def check_schema(records, seed, home):
    names = {c['id']: c['slug'] for c in records['collection']}
    fields = {(names[f['collectionId']], f['slug'], f['type']) for f in records['field']}
    expected = {(c['slug'], f['slug'], f['type']) for c in seed['collections'] for f in c['fields']}
    missing = sorted(expected - fields)
    blocks = {b['slug'] for b in seed['blockTypes']} - {b['slug'] for b in records['block_type']}
    if missing or blocks:
        raise SystemExit(f'Missing or changed fields: {missing}; missing blocks: {sorted(blocks)}')
    if not any(e['collection'] == 'pages' and e['slug'] == home and e['status'] == 'published'
               for e in records['entry']):
        raise SystemExit('Missing published homepage')


class Images(HTMLParser):
    def __init__(self):
        super().__init__()
        self.sources = set()

    def handle_starttag(self, tag, attrs):
        src = dict(attrs).get('src')
        if tag == 'img' and src and not src.startswith('data:'):
            self.sources.add(src)


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def check_site(origin, entries, home, blog):
    host = urlsplit(origin)
    if host.scheme not in ('http', 'https') or not host.hostname or host.username or host.path or host.query or host.fragment:
        raise SystemExit('Use a bare HTTP(S) origin')
    paths = {'/' + blog}
    for entry in entries:
        if entry['status'] != 'published':
            continue
        slug = quote(entry['slug'], safe='')
        if entry['collection'] == 'pages':
            paths.add('/' if slug == home else '/' + slug)
        elif entry['collection'] == 'posts':
            paths.add(f'/{blog}/{slug}')
    client = build_opener(NoRedirect())
    images, external = set(), set()
    for path in sorted(paths):
        with client.open(origin + path, timeout=20) as response:
            html = response.read().decode()
            if response.status != 200 or '<h1' not in html or '<title' not in html:
                raise SystemExit(f'Invalid page: {path}')
            parser = Images()
            parser.feed(html)
            for src in parser.sources:
                url = urljoin(origin + path, src)
                if urlsplit(url)[:2] == host[:2]:
                    images.add(url)
                else:
                    external.add(urlsplit(url).hostname)
    if not images:
        raise SystemExit('No local images found')
    for url in sorted(images):
        with client.open(url, timeout=20) as response:
            if response.status != 200 or response.headers.get_content_maintype() != 'image' or not response.read():
                raise SystemExit(f'Broken image: {urlsplit(url).path}')
    try:
        client.open(origin + '/missing-restore-check-52c19', timeout=20).close()
    except HTTPError as error:
        if error.code != 404:
            raise
    else:
        raise SystemExit('Expected HTTP 404 for missing page')
    print(f'{len(paths)} pages, {len(images)} local image URLs, 404 OK. External hosts to review: {external}')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('archive', type=Path)
    parser.add_argument('--origin')
    args = parser.parse_args()
    records = inspect_package(args.archive)
    config = site_config()
    check_schema(records, json.loads(Path('seed/seed.json').read_text()), config['home'])
    print({key: len(records[key]) for key in ('collection', 'field', 'block_type', 'entry', 'menu', 'media')})
    if args.origin:
        check_site(args.origin.rstrip('/'), records['entry'], config['home'], config['blog'])
