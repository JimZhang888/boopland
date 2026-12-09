"""Verify the revised lobby copy against the licensed original and shipped subset."""
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools import subset
import subprocess, json, hashlib, sys
here = Path(__file__).resolve().parent
root = here.parents[3]
original = Path('C:/Users/86137/AppData/Local/Temp/boopland-huiwen-original.ttf')
assert hashlib.sha256(original.read_bytes()).hexdigest() == 'ce5943311946b3a36772658b2e7c979a35a7067752b1ebb3103c73a984f638b3'
source = set(TTFont(original).getBestCmap())
font = set(TTFont(root / 'assets/fonts/huiwen-mincho-lobby.woff2').getBestCmap())
script = "global.window={};require('./gamelist.js');process.stdout.write(JSON.stringify(window.GAME_LIST.find(g=>g.path.includes('/clockwork-town/'))));"
entry = json.loads(subprocess.check_output(['node','-e',script],cwd=root).decode('utf-8'))
labels = [entry['title'],entry['description']]
for locale in entry['locales'].values():
    labels += [locale['title'],locale['description']]
needed = set(map(ord,''.join(labels)))
missing = sorted((needed & source)-font)
added = []
if missing and '--update' in sys.argv:
    added = missing
    with TTFont(original, recalcTimestamp=False) as updated:
        options = subset.Options()
        options.name_IDs = ['*']
        options.name_legacy = True
        options.name_languages = ['*']
        selected = subset.Subsetter(options=options)
        selected.populate(unicodes=font | (needed & source))
        selected.subset(updated)
        updated.flavor = 'woff2'
        updated.save(root / 'assets/fonts/huiwen-mincho-lobby.woff2')
    subprocess.run([sys.executable,'assets/fonts/split-lobby-font.py'],cwd=root,check=True)
    font = set(TTFont(root / 'assets/fonts/huiwen-mincho-lobby.woff2').getBestCmap())
    missing = sorted((needed & source)-font)
report = {'missingSupportedGlyphs':len(missing),'missingCharacters':''.join(map(chr,missing)),
          'addedCharacters':''.join(map(chr,added)),
          'fallbackCharacters':''.join(chr(c) for c in sorted(needed-source) if c>127),
          'note':'Original-font unsupported characters retain system fallback. New game headings were rebuilt from the licensed original.'}
(here/'font-results.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'missingSupportedGlyphs':len(missing),'fallbackCount':len(report['fallbackCharacters'])}))
assert not missing
