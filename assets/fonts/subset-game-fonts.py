"""Offline only. Keep each game's existing Huiwen glyphs and copyright metadata."""
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont

fonts = Path(__file__).resolve().parent
site = fonts.parent.parent
source = fonts / "huiwen-mincho-lobby.woff2"
games = ("cake-halves", "maze-muncher", "goddess-wardrobe", "wasteland-rewild", "rabbit-merge")

for slug in games:
    folder = site / "games" / slug
    files = [folder / "index.html", site / "i18n.js", *folder.glob("*.css"), *folder.glob("*.js")]
    chars = set()
    for file in files:
        chars.update(file.read_text(encoding="utf-8"))
    with TTFont(source, recalcTimestamp=False) as font:
        codes = set(font.getBestCmap()).intersection(map(ord, chars))
        if "unicode-range:U+3400-9FFF" in (folder / "style.css").read_text(encoding="utf-8").replace(" ", ""):
            codes = {u for u in codes if 0x3400 <= u <= 0x9FFF}
        options = subset.Options()
        options.name_IDs = ["*"]
        options.name_legacy = True
        options.name_languages = ["*"]
        sub = subset.Subsetter(options=options)
        sub.populate(unicodes=codes)
        sub.subset(font)
        output = fonts / f"huiwen-{slug}.woff2"
        font.save(output)
    with TTFont(output) as font:
        assert codes == set(font.getBestCmap())
    print(slug, len(codes), output.stat().st_size)
