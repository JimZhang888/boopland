"""Preserve all existing glyphs and add source-supported registry characters."""
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools import subset
import hashlib, json, subprocess, sys
root = Path(__file__).resolve().parents[3]
source = Path('D:/boopland/.qa/skybound-font/huiwen-original.ttf')
assert hashlib.sha256(source.read_bytes()).hexdigest() == 'ce5943311946b3a36772658b2e7c979a35a7067752b1ebb3103c73a984f638b3'
target = root/'assets/fonts/huiwen-mincho-lobby.woff2'
before = set(TTFont(target).getBestCmap())
font = TTFont(source, recalcTimestamp=False)
supported = set(font.getBestCmap())
text = ''.join((root/p).read_text(encoding='utf8') for p in ['games.html','games-i18n.js','gamelist.js','i18n.js'])
needed = set(map(ord,text)) & supported
missing = needed-before
if missing:
    options = subset.Options()
    options.name_IDs=['*'];options.name_legacy=True;options.name_languages=['*']
    sub=subset.Subsetter(options=options);sub.populate(unicodes=before|needed);sub.subset(font)
    font.flavor='woff2';font.save(target)
assert before <= set(TTFont(target).getBestCmap())
subprocess.run([sys.executable,str(root/'assets/fonts/split-lobby-font.py')],cwd=root,check=True)
report={'added': ''.join(map(chr,sorted(missing))), 'addedCount':len(missing), 'existingGlyphsPreserved':len(before), 'coverage':needed<=set(TTFont(target).getBestCmap())}
Path(__file__).with_name('font-results.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
print(json.dumps(report,ensure_ascii=False))
