"""Check the updated catalogue entry against the existing local font subsets."""
from pathlib import Path
import json, subprocess, hashlib, re, sys
from fontTools.ttLib import TTFont
import os

root = Path(__file__).resolve().parents[3]
command = "global.window={};require('./gamelist.js');process.stdout.write(JSON.stringify(window.GAME_LIST.find(g=>g.path.includes('/cat-sokoban/'))))"
entry = json.loads(subprocess.check_output(['node', '-e', command], cwd=root))
proposed = json.loads((Path(__file__).resolve().parents[1] / 'upgrade-entry.json').read_text(encoding='utf8'))
entry['description'] = proposed['description']
for lang, obj in proposed['locales'].items():
    entry['locales'][lang].update(obj)
text = entry['title'] + entry['description'] + ''.join(v['title'] + v['description'] for v in entry['locales'].values())
source = Path('D:/boopland/.qa/skybound-font/huiwen-original.ttf')
target = root / 'assets/fonts/huiwen-mincho-lobby.woff2'
with TTFont(target) as font:
    existing = set(font.getBestCmap())
with TTFont(source, recalcTimestamp=False) as font:
    supported = set(font.getBestCmap())
    needed = set(map(ord, text)) & supported
    added = needed - existing
loaded = set()
for file in (root / 'assets/fonts').glob('huiwen-lobby-*.woff2'):
    with TTFont(file) as font:
        loaded |= set(font.getBestCmap())
report = {'entryCharactersCovered': needed <= loaded, 'missingCharacters': ''.join(map(chr, sorted(needed - loaded))), 'mode':'read-only'}
output = Path(os.environ.get('CAT_SOKOBAN_QA_DIR',str(Path(__file__).parent)))
(output / 'font-results.json').write_text(json.dumps(report,ensure_ascii=False,indent=2), encoding='utf8')
print(json.dumps(report, ensure_ascii=False))
