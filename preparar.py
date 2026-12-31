
from pathlib import Path
import base64, json, io, hashlib, urllib.request, zipfile

manifest = json.loads(Path('assets-manifest.json').read_text())
data = {}
for item in manifest['bundles']:
    raw = b''.join(Path(p).read_bytes() for p in item)
    data.update(json.loads(raw))
for rel, meta in manifest['files'].items():
    out = Path('site') / rel
    out.parent.mkdir(parents=True, exist_ok=True)
    if rel in data:
        content = base64.b64decode(data[rel])
    else:
        with urllib.request.urlopen(meta['url'], timeout=60) as r:
            content = r.read()
    if hashlib.sha256(content).hexdigest() != meta['sha256']:
        raise SystemExit('Archivo distinto: ' + rel)
    out.write_bytes(content)
Path('site/.nojekyll').touch()
