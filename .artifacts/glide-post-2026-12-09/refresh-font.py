from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools import subset
import json

site=Path(__file__).resolve().parents[2]
font_path=site/'assets/fonts/huiwen-mincho-lobby.woff2'
original=Path('C:/Users/86137/.codex/visualizations/2026/11/07/01a1b52d-851c-7cd0-9b44-e4a3e3f9b789/huiwen-mincho-original.ttf')
with TTFont(font_path) as current:
    existing=set(current.getBestCmap())
entry=json.loads((site/'games/glide-post/catalog-entry.json').read_text(encoding='utf-8'))
text=entry['title']+entry['description']+''.join(x['title']+x['description'] for x in entry['locales'].values())
with TTFont(original) as font:
    supported=set(font.getBestCmap())
    needed=set(map(ord,text))
    missing=(needed & supported)-existing
    options=subset.Options()
    options.flavor='woff2'
    options.name_IDs=['*']
    options.name_legacy=True
    options.name_languages=['*']
    sub=subset.Subsetter(options=options)
    sub.populate(unicodes=existing | needed)
    sub.subset(font)
    font.flavor='woff2'
    font.save(font_path)
with TTFont(font_path) as updated:
    actual=set(updated.getBestCmap())
    assert existing <= actual
    assert (needed & supported) <= actual
report={'addedCharacters':['U+%04X'%c for c in sorted(missing)],'allPreviousCharactersPreserved':True,'supportedNewCopyCovered':True,'systemFallbackCodepoints':['U+%04X'%c for c in sorted(needed-supported)]}
(Path(__file__).parent/'font-coverage.json').write_text(json.dumps(report,ensure_ascii=True,indent=2),encoding='utf-8')
print(json.dumps({k:v for k,v in report.items() if k!='systemFallbackCodepoints'}))
