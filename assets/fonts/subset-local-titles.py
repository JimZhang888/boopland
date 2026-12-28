"""Prepare small local faces for games that used whole lobby dictionaries."""
from hashlib import sha256
from pathlib import Path
import re

from fontTools import subset
from fontTools.ttLib import TTFont


fonts = Path(__file__).resolve().parent
root = fonts.parent.parent
# The file name retains the original dictionary. Never combine different cmaps
# or change the order of a game's font stack and unicode-range rules.
face = re.compile(r'@font-face\s*\{[^}]*\}')
url = re.compile(r'(?:\.\./\.\./assets/fonts/huiwen-lobby-|huiwen-)(later-titles|titles|introductions)\.woff2(?:\?v=[a-f0-9]+)?')


def build(rule, folder, chars):
    match = url.search(rule)
    if not match:
        return rule
    name = match[1]
    source = fonts / f'huiwen-lobby-{name}.woff2'
    output = folder / f'huiwen-{name}.woff2'
    ranges = re.search(r'unicode-range:\s*([^;}]+)', rule, re.I)
    # Explicit glyph lists describe the game's intended title, even if a new
    # lobby ranking moved a character to another dictionary (e.g. 方 in 灯影方格).
    if ranges and '-' not in ranges[1]:
        source = fonts / 'huiwen-mincho-lobby.woff2'
    with TTFont(source, recalcTimestamp=False) as font:
        codes = chars.intersection(font.getBestCmap())
        if ranges:
            allowed = set()
            for lo, hi in re.findall(r'U\+([0-9A-F]+)(?:-([0-9A-F]+))?', ranges[1], re.I):
                allowed.update(range(int(lo, 16), int(hi or lo, 16) + 1))
            codes &= allowed
        if not codes:
            raise ValueError(f'Empty title font: {output}')
        options = subset.Options()
        options.name_IDs = ['*']
        options.name_legacy = True
        options.name_languages = ['*']
        sub = subset.Subsetter(options=options)
        sub.populate(unicodes=codes)
        sub.subset(font)
        font.save(output)
    with TTFont(output) as font:
        assert set(font.getBestCmap()) == codes
    print(folder.name, name, len(codes), output.stat().st_size)
    version = sha256(output.read_bytes()).hexdigest()[:12]
    return url.sub(f'{output.name}?v={version}', rule)


def rebuild(css):
    original = css.read_bytes().decode('utf-8')
    if not url.search(original):
        return
    folder = css.parent
    files = [folder / 'index.html', root / 'i18n.js', *folder.glob('*.js'), *folder.glob('*.css')]
    chars = set()
    for file in files:
        text = file.read_text(encoding='utf-8')
        chars.update(map(ord, text))
        chars.update(int(n, 16) for n in re.findall(r'\\u([0-9a-fA-F]{4})', text))
    style = face.sub(lambda m: build(m[0], folder, chars), original)
    if style == original:
        return
    css.write_bytes(style.encode('utf-8'))
    entry = folder / 'index.html'
    html = entry.read_bytes().decode('utf-8')
    version = sha256(css.read_bytes()).hexdigest()[:12]
    updated = re.sub(re.escape(css.name) + r'\?v=[a-f0-9]+', css.name + '?v=' + version, html)
    if updated != html:
        entry.write_bytes(updated.encode('utf-8'))


if __name__ == '__main__':
    for css in sorted((root / 'games').glob('*/*.css')):
        rebuild(css)
