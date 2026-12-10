"""Extend the existing lobby subset without dropping any existing glyph."""
from pathlib import Path
import hashlib, json, subprocess, sys
from fontTools.ttLib import TTFont
from fontTools import subset

out = Path(__file__).resolve().parent
root = out.parent.parent
source = Path('D:/boopland/.qa/skybound-font/huiwen-original.ttf')
expected = 'ce5943311946b3a36772658b2e7c979a35a7067752b1ebb3103c73a984f638b3'
assert hashlib.sha256(source.read_bytes()).hexdigest() == expected
target = root / 'assets/fonts/huiwen-mincho-lobby.woff2'
with TTFont(target) as current:
    old = set(current.getBestCmap())
text = ''.join((root / p).read_text(encoding='utf8') for p in ['games.html', 'games-i18n.js', 'gamelist.js', 'i18n.js'])
with TTFont(source, recalcTimestamp=False) as font:
    supported = set(font.getBestCmap())
    needed = set(map(ord, text)) & supported
    added = needed - old
    if added:
        options = subset.Options()
        options.name_IDs = ['*']
        options.name_legacy = True
        options.name_languages = ['*']
        selected = subset.Subsetter(options=options)
        selected.populate(unicodes=old | needed)
        selected.subset(font)
        font.flavor = 'woff2'
        font.save(target)
with TTFont(target) as result:
    present = set(result.getBestCmap())
assert old <= present
assert needed <= present
subprocess.run([sys.executable, str(root / 'assets/fonts/split-lobby-font.py')], cwd=root, check=True)
report = {'addedGlyphs': ''.join(map(chr, sorted(added))), 'addedCount':len(added), 'previousGlyphsPreserved':len(old), 'allSourceSupportedLobbyCharactersCovered':True, 'sourceSha256':expected}
(out / 'font-results.json').write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf8')
print(json.dumps(report, ensure_ascii=False))
