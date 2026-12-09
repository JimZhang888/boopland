exec((__import__('pathlib').Path(__file__).parent/'edit.py').read_text(encoding='utf-8').split('# Variable,')[0])
p='games/tightrope-walk/index.html'
patch(p,'<button id="panel-action" class="primary"></button>','<div class="panel-actions"><button id="panel-action" class="primary"></button></div>')
p='games/tightrope-walk/style.css'
write(p,read(p)+'''\n.panel-actions{display:flex;align-items:stretch;justify-content:center;gap:7px;margin-top:7px}.panel-actions .primary{width:auto;flex:1;margin:0;min-width:0}.panel-actions .quality-button{max-width:48%;white-space:normal;line-height:1.15}.results small{font-size:11px}
@media(max-height:520px) and (min-width:450px){.panel-actions{margin-top:4px}.panel-actions button{font-size:12px;padding:4px 7px}.panel:has(.results:not([hidden])){width:min(455px,100%)}}
''')
