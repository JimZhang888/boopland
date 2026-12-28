"""Rebuild the title faces in game-paper.css offline, preserving the original cmap."""
from collections import Counter
from hashlib import sha256
import json
from pathlib import Path
import subprocess

from fontTools import subset
from fontTools.ttLib import TTFont


directory = Path(__file__).resolve().parent
root = directory.parents[1]
css = directory.parent / 'game-paper.css'
source = directory / 'huiwen-lobby-titles.woff2'
with TTFont(source) as original:
    available = set(original.getBestCmap())
assert all(0x3400 <= code <= 0x9FFF for code in available)

# Keep characters that occur together in one file where possible. Games with
# their own font faces do not affect the shared partition.
registry = json.loads(subprocess.check_output(['node', '-e', """
global.window = {};
require('./gamelist.js');
process.stdout.write(JSON.stringify(window.GAME_LIST.map(g => [g.path, g.title])));
"""], cwd=root))
titles = []
for name, title in registry:
    entry = root / name
    files = [entry, *entry.parent.glob('*.css')]
    if any('illustrated-play.css' in text or 'game-paper.css' in text
           for text in (file.read_text(encoding='utf8') for file in files)):
        titles.append(available.intersection(map(ord, title)))

counts = Counter(code for title in titles for code in title)
pending = set(counts)
groups = []
for remaining in range(6, 0, -1):
    target = (len(pending) + remaining - 1) // remaining
    group = set()
    while len(group) < target:
        related = Counter(code for title in titles if title & group for code in title)
        code = max(pending, key=lambda c: (related[c], counts[c], -c))
        pending.remove(code)
        group.add(code)
    groups.append(group)
# Menu headings and Japanese labels often need just one or two extra glyphs.
# Keep the complete cmap, without fetching the whole remainder for one glyph.
other = sorted(available - set(counts))
for start in range(0, len(other), 40):
    groups.append(set(other[start:start + 40]))

faces = []
seen = set()
for number, codes in enumerate(groups, 1):
    if not codes:
        continue
    output = directory / f'huiwen-game-titles-{number}.woff2'
    with TTFont(source, recalcTimestamp=False) as font:
        options = subset.Options()
        options.name_IDs = ['*']
        options.name_legacy = True
        options.name_languages = ['*']
        sub = subset.Subsetter(options=options)
        sub.populate(unicodes=codes)
        sub.subset(font)
        font.save(output)
    with TTFont(output) as font:
        assert codes == set(font.getBestCmap()) and not codes & seen
    seen.update(codes)
    version = sha256(output.read_bytes()).hexdigest()[:12]
    ranges = ','.join(f'U+{code:04X}' for code in sorted(codes))
    faces.append(f'''@font-face {{
  font-family: "Boopland Titles";
  src: url("fonts/{output.name}?v={version}") format("woff2");
  font-display: swap;
  unicode-range: {ranges};
}}''')
    print(output.name, len(codes), output.stat().st_size)
assert seen == available
style = css.read_text(encoding='utf8')
start, end = style.index('@font-face'), style.index(':root')
css.write_text(style[:start] + '\n'.join(faces) + '\n' + style[end:], encoding='utf8')

