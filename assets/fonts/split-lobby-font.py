"""Build on-demand WOFF2 files from the complete local lobby and welcome subsets."""

import hashlib
import json
from pathlib import Path
import re
import subprocess

from fontTools import subset
from fontTools.ttLib import TTFont


fonts = Path(__file__).resolve().parent
site = fonts.parent.parent
source = fonts / "huiwen-mincho-lobby.woff2"
page = site / "games.html"

# Read the actual registry, including entries appended after the initial array.
read_labels = """
const labels = [], otherTitles = [], introductions = [];
const first = [], later = [];
const firstKeys = [
  'pagination', 'picks', 'previousPage', 'nextPage', 'pageStatus', 'pageRange', 'goToPage', 'selectPage',
  'home', 'filterCategory', 'allCategories', 'myHistory', 'collection', 'search', 'placeholder',
  'footnote', 'countOne', 'countMany', 'filteredCount'
];
global.window = { BooplandI18n: { register(scope, messages) {
  for (const words of Object.values(messages)) labels.push(...Object.values(words));
  for (const [key, text] of Object.entries(messages['zh-CN'])) {
    if (firstKeys.includes(key) || key.startsWith('category')) first.push(text);
  }
} } };
require('./games-i18n.js');
require('./gamelist.js');
// Match the lobby before filtering. A change in scores can now change page one.
const ordinary = window.GAME_LIST.filter(game => game.lobbyPlacement !== 'last');
const pinned = g => Number.isSafeInteger(g.lobbyRank) && g.lobbyRank > 0;
const score = g => Number.isFinite(g.compositeScore) ? g.compositeScore : -Infinity;
const ranked = ordinary.filter(g => !pinned(g)).sort((a,b) => score(b) - score(a));
let next = 0;
for (const game of ordinary.filter(pinned).sort((a,b) => a.lobbyRank - b.lobbyRank)) {
  const index = Math.max(next, Math.min(game.lobbyRank - 1, ranked.length));
  ranked.splice(index, 0, game);
  next = index + 1;
}
const firstPage = new Set(ranked.concat(window.GAME_LIST.filter(g => g.lobbyPlacement === 'last')).slice(0,12));
const picks = new Set(window.GAME_PICKS);
for (const game of window.GAME_LIST) {
  const locales = Object.values(game.locales || {});
  const titles = [game.title, ...locales.map(words => words.title)];
  const zh = game.locales?.['zh-CN']?.title || game.title;
  // The landing page and the first numbered page share the initial Chinese subset.
  if (picks.has(game.path.split('/')[2])) first.push(zh);
  if (firstPage.has(game)) {
    first.push(zh);
    labels.push(...titles);
    introductions.push(game.description, ...locales.map(words => words.description));
  } else {
    later.push(zh);
    otherTitles.push(...titles);
  }
}
process.stdout.write(JSON.stringify([labels, otherTitles, introductions, first, later].map(a => a.join(' '))));
"""
labels, other_titles, intros, first, later = json.loads(subprocess.check_output(
    ["node", "-"], input=read_labels.encode("utf-8"), cwd=site))
# Only titles and controls use Huiwen. Descriptions use a system serif.
first_han = set(map(ord, first))
later_han = set(map(ord, later)) - first_han
ui_chars = set(map(ord, labels + other_titles + "0123456789 /-"))
labels += (site / "i18n.js").read_text(encoding="utf-8")
with TTFont(source) as font:
    all_chars = set(font.getBestCmap())
han = {code for code in all_chars if 0x3400 <= code <= 0x9FFF}
titles = han.intersection(map(ord, labels))
intro_chars = han.intersection(map(ord, intros)) - titles
later_titles = han.intersection(map(ord, other_titles)) - titles - intro_chars
parts = {"text": all_chars - han, "details": han - titles - intro_chars - later_titles,
         "later-titles": later_titles, "introductions": intro_chars, "titles": titles}


def unicode_ranges(chars):
    spans = []
    for code in sorted(chars):
        if spans and code == spans[-1][1] + 1:
            spans[-1][1] = code
        else:
            spans.append([code, code])
    return ", ".join(f"U+{a:X}" if a == b else f"U+{a:X}-{b:X}" for a, b in spans)


def export(source, output, chars):
    with TTFont(source, recalcTimestamp=False) as font:
        options = subset.Options()
        options.name_IDs = ["*"]
        options.name_legacy = True
        options.name_languages = ["*"]
        selected = subset.Subsetter(options=options)
        selected.populate(unicodes=chars)
        selected.subset(font)
        font.save(output)
    return hashlib.sha256(output.read_bytes()).hexdigest()[:12]


# Keep the original subsets intact: individual games also reference them.
# The UI family covers Latin text, Chinese controls and titles. Japanese uses
# the original family to avoid requesting overlapping Han subsets.
ui_parts = {
    "ui": {c for c in ui_chars & all_chars if c < 0x3000 or c in (0x3001, 0x3002, 0xff01, 0xff0c)},
    "first": first_han & han,
    "later": later_han & han,
}
rules = []
for name, chars in {**parts, **ui_parts}.items():
    family = "Huiwen UI" if name in ui_parts else "Huiwen Lobby"
    output = fonts / f"huiwen-lobby-{name}.woff2"
    version = export(source, output, chars)
    # More specific title and introduction ranges follow the general Han face.
    ranges = "U+3400-9FFF" if name == "details" else unicode_ranges(chars)
    rules.append(f'    @font-face {{ font-family: "{family}"; '
                 f'src: url("./assets/fonts/{output.name}?v={version}") format("woff2"); '
                 f'font-display: swap; unicode-range: {ranges}; }}')

html = page.read_bytes().decode("utf-8")
newline = "\r\n" if "\r\n" in html else "\n"
html, matches = re.subn(r"(?:    @font-face \{[^\r\n]+\}\r?\n)+",
                        newline.join(rules) + newline, html)
if matches != 1:
    raise ValueError("Expected one group of font faces in games.html")
page.write_bytes(html.encode("utf-8"))

# Only subset rendered welcome text. The contact page keeps the full welcome font.
welcome = site / "index.html"
html = welcome.read_bytes().decode("utf-8")
visible = re.findall(r"\b(?:name|contact|chooseLanguage|heading1|heading2|enter|pause|resume|reduced|changed): '([^']*)'", html)
if not visible:
    raise ValueError("Missing welcome translations")
output = fonts / "huiwen-welcome-ui.woff2"
version = export(fonts / "huiwen-mincho-welcome.woff2", output,
                 set(map(ord, "boopland. " + " ".join(visible))))
html, matches = re.subn(r"huiwen-welcome-ui\.woff2\?v=\w+", f"{output.name}?v={version}", html)
if matches != 2:
    raise ValueError("Expected welcome preload and font face")
welcome.write_bytes(html.encode("utf-8"))
