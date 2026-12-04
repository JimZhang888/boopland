"""Add only newly needed glyphs to the existing lobby source, then run its splitter."""
from pathlib import Path
import json, hashlib, subprocess, sys
from io import BytesIO
from fontTools.ttLib import TTFont
from fontTools import subset

root = Path(__file__).resolve().parents[2]
source = Path('D:/boopland/.qa/skybound-font/huiwen-original.ttf')
assert hashlib.sha256(source.read_bytes()).hexdigest() == 'ce5943311946b3a36772658b2e7c979a35a7067752b1ebb3103c73a984f638b3'
target = root / 'assets/fonts/huiwen-mincho-lobby.woff2'
old = set(TTFont(target).getBestCmap())
text = ''.join((root / p).read_text(encoding='utf8') for p in ['games.html','games-i18n.js','gamelist.js','i18n.js'])
font = TTFont(source, recalcTimestamp=False)
supported = set(font.getBestCmap())
needed = set(map(ord,text)) & supported
baseline = set(TTFont(BytesIO(subprocess.check_output(['git','show','HEAD:assets/fonts/huiwen-mincho-lobby.woff2'],cwd=root))).getBestCmap())
added = needed - baseline
options = subset.Options()
options.name_IDs = ['*']
options.name_legacy = True
options.name_languages = ['*']
sub = subset.Subsetter(options=options)
sub.populate(unicodes=old | needed)
sub.subset(font)
font.flavor='woff2'
font.save(target)
assert old <= set(TTFont(target).getBestCmap())
subprocess.run([sys.executable,str(root/'assets/fonts/split-lobby-font.py')],cwd=root,check=True)
report={'addedGlyphs':''.join(map(chr,sorted(added))),'addedCount':len(added),'previousGlyphsPreserved':len(baseline),'allSourceSupportedLobbyCharactersCovered': needed <= set(TTFont(target).getBestCmap()),'sourceSha256':hashlib.sha256(source.read_bytes()).hexdigest()}
(Path(__file__).parent/'qa/font-results.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
print(json.dumps(report,ensure_ascii=False))
