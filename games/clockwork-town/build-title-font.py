"""Development-only: subset the licensed Huiwen source for actual game headings.

Usage: python games/clockwork-town/build-title-font.py path/to/original.ttf
The shipped game only needs the generated local WOFF2; no runtime build required.
"""
import hashlib
import json
from pathlib import Path
import re
import subprocess
import sys

from fontTools import subset
from fontTools.ttLib import TTFont

sys.stdout.reconfigure(encoding="utf-8")
game = Path(__file__).resolve().parent
source = Path(sys.argv[1])
expected = "ce5943311946b3a36772658b2e7c979a35a7067752b1ebb3103c73a984f638b3"
assert hashlib.sha256(source.read_bytes()).hexdigest() == expected, "Use the licensed original Huiwen v1.0 source."
messages = json.loads(subprocess.check_output([
    "node", "-e", "process.stdout.write(JSON.stringify(require('./translations.js')))"
], cwd=game).decode("utf-8"))
code = (game / "game.js").read_text(encoding="utf-8")
title_map = re.search(r"const titleKeys = \{([^;]+)\};", code).group(1)
keys = sorted(set(re.findall(r":'([^']+)'", title_map)) | {
    "name", "noteTitle", "yard", "workshop", "tower", "greenhouse", "bridge", "station",
    "notebook", "repairs", "repairRestartTitle", "repairTitle", "repairPipe", "repairWater", "repairBalance", "jClue", "inspect", "mixes", "mixTitle"
})
keys = sorted(set(keys) | set(json.loads(subprocess.check_output([
    "node", "-e", "process.stdout.write(JSON.stringify(require('./engine.js').rooms))"
], cwd=game).decode("utf-8"))))
font = TTFont(source)
cmap = font.getBestCmap()
requested = set(range(32, 127))
missing = {}
for language, words in messages.items():
    characters = {ord(c) for key in keys for c in words[key] if not c.isspace()}
    requested |= characters
    missing[language] = "".join(chr(c) for c in sorted(characters - cmap.keys()))
assert not missing["zh-CN"], "Chinese heading glyphs must all exist in the source."
options = subset.Options()
options.flavor = "woff2"
options.name_IDs = ["*"]
options.name_legacy = True
options.name_languages = ["*"]
subsetter = subset.Subsetter(options=options)
subsetter.populate(unicodes=requested & cmap.keys())
subsetter.subset(font)
font.flavor = "woff2"
output = game / "assets/huiwen-clockwork-titles.woff2"
font.save(output)
report = {
    "family": "Huiwen-mincho", "sourceSha256": expected,
    "file": output.name, "sha256": hashlib.sha256(output.read_bytes()).hexdigest(),
    "bytes": output.stat().st_size, "headingKeys": keys,
    "missingFromOriginal": missing, "fallback": "System font for glyphs unavailable in the original, including Korean."
}
(game / "assets/title-font-source.json").write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
print(json.dumps({"bytes": report["bytes"], "headingKeys": len(keys), "missingFromOriginal": missing}, ensure_ascii=False))
