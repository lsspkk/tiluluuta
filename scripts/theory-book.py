"""
Converts the theory book (docs/theory-book/*.yaml, the source of truth) into one JSON file the app
imports: app/src/lib/theory/book/book.json (Task 82). Run after every change to the book:

    python3 scripts/theory-book.py

The JSON carries a hash of the YAML files; book.test.ts recomputes it and fails while the JSON is
stale. Needs PyYAML (the app adds no YAML parser to its dependencies).
"""
import hashlib
import json
import pathlib

import yaml

ROOT = pathlib.Path(__file__).resolve().parent.parent
BOOK = ROOT / 'docs' / 'theory-book'
OUT = ROOT / 'app' / 'src' / 'lib' / 'theory' / 'book' / 'book.json'


class Loader(yaml.SafeLoader):
    """YAML 1.2 booleans: only true and false; on, off, yes and no stay words."""


Loader.yaml_implicit_resolvers = {
    k: [(tag, rx) for tag, rx in v if tag != 'tag:yaml.org,2002:bool'] for k, v in yaml.SafeLoader.yaml_implicit_resolvers.items()
}
Loader.add_implicit_resolver('tag:yaml.org,2002:bool', __import__('re').compile(r'^(?:true|false)$'), list('tf'))

files = sorted(BOOK.glob('*.yaml'))
digest = hashlib.sha256()
data = {}
for f in files:
    raw = f.read_bytes()
    digest.update(f.name.encode() + b'\n' + raw)
    data[f.stem] = yaml.load(raw, Loader=Loader)
data['_hash'] = digest.hexdigest()
OUT.write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
print(f'{OUT.relative_to(ROOT)}: {len(files)} files, hash {data["_hash"][:12]}')
