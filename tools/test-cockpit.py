"""Run the actual built overlays in local tests; no device or network operations."""
from pathlib import Path
import argparse, os, subprocess, sys
ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('--require-vendor', action='store_true')
args = parser.parse_args()
if args.require_vendor and not os.environ.get('PAAS_VENDOR_DIR'):
    parser.error('PAAS_VENDOR_DIR is required for complete adapter regression')
def run(*command): subprocess.run(command, cwd=ROOT, check=True)
run(sys.executable, 'tools/build-cockpit.py')
run('node', '--check', 'cockpit/dist/superdock/uranus-cockpit-app/static/js/index.d70b1409.js')
run('node', '--check', 'cockpit/assets/superdock-cockpit-compat.js')
run('node', '--test', 'cockpit/tests/assist-phase.cjs')
for script in ['test-policy.cjs', 'test-shared-draft.cjs', 'tts-text.cjs', 'tts-parameters.cjs', 'tts-controller.cjs', 'tts-settings-readiness.cjs']:
    run('node', 'cockpit/tests/' + script)
if os.environ.get('PAAS_VENDOR_DIR'):
    run('node', 'cockpit/tests/adapter.cjs')
else:
    print('NOT RUN: external vendor adapter regression. Set PAAS_VENDOR_DIR and use --require-vendor for complete validation.', flush=True)
