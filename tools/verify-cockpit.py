"""Verify staged static overlay sources and provenance; no external services.

Cited source commits may exist only in an internal repository. An absent commit is
reported as SKIP; --require-sources makes it a failure instead.
"""
from pathlib import Path
import hashlib, json, subprocess, sys
ROOT = Path(__file__).resolve().parents[1]
def git(*args): return subprocess.check_output(['git', '-C', str(ROOT), *args])
def sha(data): return hashlib.sha256(data).hexdigest()
def has_commit(commit):
    return subprocess.run(['git', '-C', str(ROOT), 'cat-file', '-e', commit + '^{commit}'],
                          stderr=subprocess.DEVNULL).returncode == 0
require_sources = '--require-sources' in sys.argv[1:]
skipped = 0
ledger_path = 'cockpit/source-changes.json'
ledger = json.loads((ROOT / ledger_path).read_text())
assert git('show', ':' + ledger_path) == (ROOT / ledger_path).read_bytes(), 'Stage current cockpit ledger'
entries = {e['path']: e for e in ledger['changes']}
assert len(entries) == len(ledger['changes'])
tracked = set(git('ls-files', 'cockpit', 'tools').decode().splitlines())
code = {p for p in tracked if not p.endswith('.md') and p != ledger_path}
assert code == set(entries), 'Declare every static overlay source and helper'
assert not git('ls-files', '--others', '--exclude-standard', 'cockpit', 'tools'), 'Stage all reviewed cockpit files'
for name, entry in entries.items():
    path = ROOT / name
    assert name.startswith(('cockpit/', 'tools/')) and '..' not in Path(name).parts
    assert path.is_file() and not path.is_symlink() and entry['reason']
    current = path.read_bytes()
    assert sha(current) == entry['sha256'] and current == git('show', ':' + name), name
    if entry.get('source_commit'):
        if has_commit(entry['source_commit']):
            old = git('show', entry['source_commit'] + ':' + entry['source_path'])
            assert sha(old) == entry['source_sha256'] and (old != current) == entry['source_content_changed'], name
        else:
            assert not require_sources, 'Source commit is not in this repository: ' + entry['source_commit']
            # Ledger self-consistency only: the source bytes cannot be read here.
            assert (entry['source_sha256'] != entry['sha256']) == entry['source_content_changed'], name
            skipped += 1
    else:
        assert entry['origin'] == 'new-review-work', name
manifest = json.loads((ROOT / 'cockpit/manifest.json').read_text())
assert sha((ROOT / 'cockpit/base/index.js').read_bytes()) == manifest['base_sha256']
assert len(manifest['stages']) == len(set(manifest['stages']))
for name in manifest['stages']:
    assert Path(name).name == name and name.endswith('.py')
    assert 'cockpit/patches/' + name in entries
print('PASS', len(entries), 'cockpit/helper sources: staged hashes, ledger and baseline')
if skipped:
    print('SKIP', skipped, 'comparisons not rechecked: cockpit source bytes.',
          'The cited source commits are internal and not in this repository.')
