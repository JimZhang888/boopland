"""Subset only the Chinese game title: python games/maxtd/build-font.py path/to/original.ttf.

The static game ships the generated local WOFF2 and needs no build tools.
"""
import hashlib
import json
from pathlib import Path
import subprocess
import sys

from fontTools import subset
from fontTools.ttLib import TTFont

game = Path(__file__).resolve().parent
source = Path(sys.argv[1])
source_hash = "ce5943311946b3a36772658b2e7c979a35a7067752b1ebb3103c73a984f638b3"
assert hashlib.sha256(source.read_bytes()).hexdigest() == source_hash, "Use the licensed Huiwen v1.0 original."
messages = json.loads(subprocess.check_output([
    "node", "-e", "process.stdout.write(JSON.stringify(require('./i18n.js')))"
], cwd=game).decode("utf-8"))
text = messages["zh-CN"]["brand"]
font = TTFont(source, recalcTimestamp=False)
supported = set(font.getBestCmap())
requested = set(map(ord, text))
assert requested <= supported, "Missing title glyphs in the original."
options = subset.Options()
options.name_IDs = ["*"]
options.name_legacy = True
options.name_languages = ["*"]
subsetter = subset.Subsetter(options=options)
subsetter.populate(unicodes=requested & supported)
subsetter.subset(font)
font.flavor = "woff2"
assets = game / "assets"
assets.mkdir(exist_ok=True)
output = assets / "huiwen-maxtd.woff2"
font.save(output)
assert requested & supported <= set(TTFont(output).getBestCmap())
report = {"family": "Huiwen-mincho", "sourceSha256": source_hash, "file": output.name,
          "sha256": hashlib.sha256(output.read_bytes()).hexdigest(), "bytes": output.stat().st_size,
          "glyphs": len(font.getBestCmap()), "text": text,
          "scope": "Only the Chinese masthead title; all other text retains the original game fonts."}
(assets / "font-source.json").write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(json.dumps({key: report[key] for key in ["bytes", "glyphs", "text"]}, ensure_ascii=True))
