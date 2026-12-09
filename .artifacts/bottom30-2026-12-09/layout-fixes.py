exec((__import__('pathlib').Path(__file__).parent/'edit.py').read_text(encoding='utf-8').split('# Variable,')[0])
for slug,css in {
 'elevator-dispatch': '''
.shell{grid-template-columns:minmax(0,1fr)}
.brand h1{overflow-wrap:anywhere}
@media(max-width:440px){.back{min-width:44px}.back span:last-child{position:absolute;width:1px;height:1px;clip-path:inset(50%);overflow:hidden;white-space:nowrap}.brand-mark{display:none}}
''',
 'kite-on-the-wind': '''
.shell{grid-template-columns:minmax(0,1fr)}
.identity>div{min-width:0}.identity h1{overflow-wrap:anywhere}header{gap:8px}header nav,.logo{flex:none}
@media(max-width:370px){h1{font-size:20px}.hold{gap:4px}.hold kbd{display:none}.route li{min-width:0;overflow-wrap:anywhere}}
''',
 'pencil-fences': '''
.shell{grid-template-columns:minmax(0,1fr)}
.sheet,.caption{min-width:0}.brand h1,.caption h2{overflow-wrap:anywhere}.sheet-head .outline{flex:none}
@media(max-width:400px){.brand svg{display:none}.brand h1{font-size:19px}.mast{gap:6px}.mast .quality-button{font-size:12px;padding-inline:6px}}
''',
 'school-goalkeeper': '''
header{grid-template-columns:minmax(0,1fr) minmax(0,2fr) auto auto;gap:6px}header>*{min-width:0}header h1{overflow-wrap:anywhere}#help{width:44px;height:44px}header .quality-button{max-width:100px;white-space:normal;line-height:1.15}
@media(max-width:600px){header h1{font-size:18px;line-height:1.12}header a{overflow-wrap:anywhere;line-height:1.15}header .quality-button{max-width:80px;font-size:12px;padding:4px}header{gap:4px}}
@media(max-height:479px) and (min-width:461px){.field svg{max-height:calc(100dvh - 56px)}}
'''
}.items():
 p=f'games/{slug}/style.css';write(p,read(p)+css)
