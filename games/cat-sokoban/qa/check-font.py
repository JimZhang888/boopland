"""Check the updated catalogue entry against the existing local font subsets."""
from pathlib import Path
import json, subprocess, hashlib, re, sys
from fontTools.ttLib import TTFont
from fontTools import subset

root = Path(__file__).resolve().parents[3]
command = "global.window={};require('./gamelist.js');process.stdout.write(JSON.stringify(window.GAME_LIST.find(g=>g.path.includes('/cat-sokoban/'))))"
entry = json.loads(subprocess.check_output(['node', '-e', command], cwd=root))
text = entry['title'] + entry['description'] + ''.join(v['title'] + v['description'] for v in entry['locales'].values())
source = Path('D:/boopland/.qa/skybound-font/huiwen-original.ttf')
target = root / 'assets/fonts/huiwen-mincho-lobby.woff2'
with TTFont(target) as font:
    existing = set(font.getBestCmap())
with TTFont(source, recalcTimestamp=False) as font:
    supported = set(font.getBestCmap())
    needed = set(map(ord, text)) & supported
    added = needed - existing
    if added:
        options = subset.Options()
        options.name_IDs = ['*']; options.name_legacy = True; options.name_languages = ['*']
        select = subset.Subsetter(options=options); select.populate(unicodes=existing | needed); select.subset(font)
        font.flavor = 'woff2'; font.save(target)
if added:
    subprocess.run([sys.executable, str(root / 'assets/fonts/split-lobby-font.py')], cwd=root, check=True)
loaded = set()
for file in (root / 'assets/fonts').glob('huiwen-lobby-*.woff2'):
    with TTFont(file) as font:
        loaded |= set(font.getBestCmap())
assert needed <= loaded, ''.join(map(chr, sorted(needed - loaded)))
page = root / 'games.html'
markup = page.read_text(encoding='utf8')
digest = hashlib.sha256((root / 'gamelist.js').read_bytes()).hexdigest()[:12]
page.write_text(re.sub(r'gamelist\.js\?v=[^"\s]+', 'gamelist.js?v=' + digest, markup), encoding='utf8')
report = {'entryCharactersCovered': True, 'addedCharacters': ''.join(map(chr, sorted(added))), 'gamelistVersion': digest}
(Path(__file__).parent / 'font-results.json').write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf8')
print(json.dumps(report, ensure_ascii=False))
