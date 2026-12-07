"""Exact reviewed delta between auxiliary-phase and dual-selection releases."""
from pathlib import Path
import json

def apply(source):
    for before, after in json.loads(Path(__file__).with_suffix('.json').read_text()):
        assert source.count(before) == 1, ('Live selection patch mismatch', before[:80])
        source = source.replace(before, after)
    return source
