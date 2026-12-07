"""Rebuild reviewed static overlays locally; no network, deployment or device control."""
from pathlib import Path
import argparse, hashlib, importlib.util, json, re, shutil
ROOT = Path(__file__).resolve().parents[1]
p = argparse.ArgumentParser()
p.add_argument('--asset-path', default='/superdock')
a = p.parse_args()
if not re.fullmatch(r'/(?:[A-Za-z0-9_-]+/)*[A-Za-z0-9_-]+', a.asset_path):
    p.error('asset-path must be a same-origin absolute path without query or traversal')
manifest = json.loads((ROOT/'cockpit/manifest.json').read_text())
source = (ROOT/'cockpit/base/index.js').read_text()
assert hashlib.sha256(source.encode()).hexdigest() == manifest['base_sha256'], 'Baseline changed; review before building'
for name in manifest['stages']:
    path = ROOT/'cockpit/patches'/name
    assert path.parent == ROOT/'cockpit/patches' and path.suffix == '.py'
    spec = importlib.util.spec_from_file_location(path.stem, path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    source = module.apply(source)
assert hashlib.sha256(source.encode()).hexdigest() == manifest['expected_script_sha256'], 'Unexpected final output; review changes before updating manifest'
output = ROOT/'cockpit/dist'
assert not output.is_symlink(), 'Refuse a symlinked output directory'
if output.exists(): shutil.rmtree(output)
output.mkdir(exist_ok=True)
app = output/a.asset_path.lstrip('/')/'uranus-cockpit-app'
(app/'static/js').mkdir(parents=True,exist_ok=True)
(app/'static/js/index.d70b1409.js').write_text(source)
html = (ROOT/'cockpit/base/index.html').read_text().replace('__COCKPIT_ASSET_PATH__', a.asset_path)
html = html.replace('index.d70b1409.js"', 'index.d70b1409.js?v='+hashlib.sha256(source.encode()).hexdigest()[:16]+'"')
(app/'index.html').write_text(html)
for path in (ROOT/'cockpit/assets').glob('*') if (ROOT/'cockpit/assets').exists() else []:
    if path.is_file() and path.suffix in {'.js', '.css'}: shutil.copyfile(path, app/path.name)
files = {str(f.relative_to(output)):hashlib.sha256(f.read_bytes()).hexdigest() for f in app.rglob('*') if f.is_file()}
(output/'checksums.json').write_text(json.dumps(files,indent=2)+'\n')
print('Built',len(files),'overlay files; licensed unchanged runtime dependencies are supplied by the target installation')
