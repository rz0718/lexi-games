"""Checks that every sentence the games said during a test run has a clip in every voice.

Usage (from lexi-games/):  python3 tools/voice/check.py said.jsonl [more.jsonl ...]
The .jsonl files come from running the game tests with capture.cjs preloaded (see README.md here).
Exits 1 and lists the sentences when any clip is missing.
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lines import sentences  # noqa: E402  (same sentence split as play.js)

def key(s):  # same as clipKey() in play.js
    h = 0x811c9dc5
    b = s.encode('utf-16-le')
    for i in range(0, len(b), 2):
        h = ((h ^ (b[i] | b[i + 1] << 8)) * 0x01000193) & 0xffffffff
    return f'{h:08x}'

root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
said = {}
for path in sys.argv[1:]:
    for row in open(path, encoding='utf-8'):
        r = json.loads(row)
        for s in sentences(r['t']): said.setdefault(s, set()).add(r['g'])
missing = [(v, s) for v in ('b', 'c') for s in sorted(said)
           if not os.path.exists(os.path.join(root, 'voice', v, key(s) + '.mp3'))]
print(f'{len(said)} sentences said, {len(missing)} clips missing')
for v, s in missing: print(f'  {v}  {s}  ({",".join(sorted(said[s]))})')
sys.exit(1 if missing else 0)
