"""Extend the existing lobby font without adding a website runtime dependency."""
from pathlib import Path
import hashlib
import json
import subprocess
import sys
import tempfile
import urllib.parse
import urllib.request
from fontTools import subset
from fontTools.ttLib import TTFont

here = Path(__file__).resolve().parent
root = here.parent.parent
source = Path(tempfile.gettempdir()) / 'boopland-huiwen-original.ttf'
expected = 'ce5943311946b3a36772658b2e7c979a35a7067752b1ebb3103c73a984f638b3'
url = 'https://raw.githubusercontent.com/cntrump/imitation_typeface_fonts/main/' + urllib.parse.quote('匯文明朝體v1.0.ttf')
if not source.exists() or hashlib.sha256(source.read_bytes()).hexdigest() != expected:
    with urllib.request.urlopen(url, timeout=60) as response:
        data = response.read()
    if hashlib.sha256(data).hexdigest() != expected:
        raise ValueError('Original font differs from repository license hash')
    source.write_bytes(data)
if '--fetch-only' in sys.argv:
    print(json.dumps({'source': str(source), 'sha256': expected, 'verified': True}))
    sys.exit(0)
text = '\n'.join((root / p).read_text(encoding='utf-8') for p in ['games.html','games-i18n.js','gamelist.js','i18n.js'])
needed = set(map(ord, text)) | set(range(0x20, 0x180))
target = root / 'assets/fonts/huiwen-mincho-lobby.woff2'
with TTFont(source) as font:
    supported = set(font.getBestCmap())
with TTFont(target) as font:
    before = set(font.getBestCmap())
missing = (needed & supported) - before
if missing:
    with TTFont(source, recalcTimestamp=False) as font:
        options = subset.Options()
        options.name_IDs = ['*']
        options.name_legacy = True
        options.name_languages = ['*']
        selected = subset.Subsetter(options=options)
        selected.populate(unicodes=needed | before)
        selected.subset(font)
        font.flavor = 'woff2'
        font.save(target)
subprocess.run([sys.executable, 'assets/fonts/split-lobby-font.py'], cwd=root, check=True)
with TTFont(target) as font:
    remaining = (needed & supported) - set(font.getBestCmap())
report = {'originalSha256': expected, 'addedSupportedGlyphs': len(missing), 'addedCharacters': ''.join(map(chr, sorted(missing))), 'missingSupportedGlyphs': len(remaining), 'sourceUnsupportedNonAsciiCharacters': ''.join(chr(c) for c in sorted(needed-supported) if c > 127), 'lobbySha256': hashlib.sha256(target.read_bytes()).hexdigest()}
(here / 'font-results.json').write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
print(json.dumps({k:v for k,v in report.items() if k != 'sourceUnsupportedNonAsciiCharacters'}, ensure_ascii=False))
if remaining:
    sys.exit(1)
