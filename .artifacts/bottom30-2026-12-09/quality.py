exec((Path(__file__).parent/'edit.py').read_text().split('# Variable,')[0]) if False else None
import re
exec((__import__('pathlib').Path(__file__).parent/'edit.py').read_text().split('# Variable,')[0])
WORDS={
 'zh-CN':['提示一步','撤销','预览','新挑战','进阶','练习','暂无线索，请先检查标记','已使用辅助','最佳','下一步','重试本关','明日预订','挑战 {n}','按住观察，松手继续'],
 'en':['One hint','Undo','Preview','New challenge','Advanced','Practice','No deduction; check your marks first','Assisted','Best','Next step','Retry stage','Tomorrow’s bookings','Challenge {n}','Hold to look; release to continue'],
 'ja':['ヒント','元に戻す','確認','新しい挑戦','上級','練習','印を確認してください','補助あり','ベスト','次の一手','再挑戦','明日の予約','挑戦 {n}','長押しで確認、離して再開'],
 'ko':['힌트','되돌리기','미리 보기','새 도전','고급','연습','표시를 먼저 확인하세요','도움 사용','최고','다음 수','다시 도전','내일 예약','도전 {n}','누르면 확인, 놓으면 계속'],
 'fr':['Indice','Annuler','Aperçu','Nouveau défi','Avancé','Entraînement','Vérifiez vos marques','Avec aide','Record','Étape suivante','Réessayer','Réservations de demain','Défi {n}','Maintenez pour voir, relâchez pour jouer'],
 'de':['Hinweis','Zurück','Vorschau','Neue Aufgabe','Fortgeschritten','Übung','Markierungen zuerst prüfen','Mit Hilfe','Bestwert','Nächster Zug','Erneut versuchen','Buchungen für morgen','Aufgabe {n}','Zum Ansehen halten, zum Spielen loslassen'],
 'es':['Pista','Deshacer','Vista previa','Nuevo reto','Avanzado','Práctica','Revisa primero las marcas','Con ayuda','Récord','Siguiente paso','Reintentar','Reservas de mañana','Reto {n}','Mantén para ver; suelta para jugar'],
 'pt-BR':['Dica','Desfazer','Prévia','Novo desafio','Avançado','Treino','Confira as marcações primeiro','Com ajuda','Recorde','Próximo passo','Tentar de novo','Reservas de amanhã','Desafio {n}','Segure para ver; solte para jogar']}
KEYS=['hint','undo','preview','new','advanced','practice','noHint','assisted','best','next','retry','tomorrow','challenge','hold']
helper='''/* Local, offline controls; each game owns its own copy. */
(() => {
  const I=window.BooplandI18n;
  I.register('quality', DICTIONARY);
  const t=(key,values)=>I.t('quality.'+key,values);
  const style=document.createElement('style');
  style.textContent='.quality-button{min-width:44px;min-height:44px;padding:6px 10px;border:1px solid #a5b19c;border-radius:8px 5px 9px 6px;background:#fffdf2;color:#424c40;font:inherit;cursor:pointer;flex-shrink:0}.quality-button:focus-visible{outline:2px solid #5b7352;outline-offset:2px}.quality-hint{outline:3px dashed #6a8460!important;outline-offset:-4px}.quality-button:disabled{opacity:.5;cursor:default}';
  document.head.append(style);
  function button(id,key,action,anchor){
    const b=document.createElement('button');b.id=id;b.type='button';b.className='quality-button';b.dataset.i18n='quality.'+key;b.textContent=t(key);b.addEventListener('click',action);anchor.before(b);return b;
  }
  window.GameQuality={t,button};
})();
'''.replace('DICTIONARY',json.dumps({lang:dict(zip(KEYS,words)) for lang,words in WORDS.items()},ensure_ascii=False))
def helper_for(slug,main='game.js'):
    write(f'games/{slug}/quality.js',helper)
    p=f'games/{slug}/index.html';s=read(p)
    match=re.search(r'<script\b[^>]*\bsrc=[\'"](?:\./)?'+re.escape(main)+r'[\'"][^>]*>',s)
    if not match: raise ValueError(p)
    write(p,s[:match.start()]+'<script src="./quality.js"></script>\n'+s[match.start():])

for slug,main in [('last-ferry','ferry.js'),('post-office-99','desk.js'),('clockmakers-bench','bench.js'),('pencil-fences','game.js'),('fold-cat','game.js'),('mirror-lighthouse','game.js'),('peg-solitaire','game.js'),('tangram-landscapes','game.js'),('shadow-theatre','game.js'),('woodblock-print','studio.js')]:helper_for(slug,main)

# Hint search starts from the current shore, not from the opening position.
p='games/last-ferry/puzzles.js'
patch(p,'function shortest(level) {\n    const queue = [{ east: 0, eastbound: true, path: [] }];\n    const seen = new Set([1]);', 'function shortest(level, start = {east:0,eastbound:true}) {\n    const queue = [{ east: start.east, eastbound: start.eastbound, path: [] }];\n    const seen = new Set([start.east*2+Number(start.eastbound)]);')
patch('games/last-ferry/ferry.js',"  const recordKey =",'''  GameQuality.button('quality-hint','hint',()=>{
    if(moving || complete() || dialog.open)return;
    const route=shortest(level(),state);
    if(route?.length){state.selected=route[0];state.assisted=true;error=null;render();}
  },byId('undo'));
  const recordKey =''')

# The post-office helper respects every clue, closure, waypoint and the current valid prefix.
p='games/post-office-99/routes.js'
patch(p,'  return {levels:letters.map(prepare),grid,dirs,inspect};','''  function hint(level, stamps) {
    let prefix=stamps.slice();
    const result=inspect(level,prefix);
    if(!result.ok && result.reason!=='incomplete')prefix=prefix.slice(0,result.index);
    if(prefix.length>=level.steps)return null;
    const valid=inspect(level,prefix), at=valid.trail.at(-1);
    for(const edge of level.around[at]){
      if(edge.closed)continue;
      const trial=inspect(level,[...prefix,edge.dir]);
      if(trial.ok || trial.reason==='incomplete')return {index:prefix.length,token:edge.dir};
    }
    return null;
  }
  return {levels:letters.map(prepare),grid,dirs,inspect,hint};''')
patch('games/post-office-99/desk.js',"  for(const key of ['key','help','album'])",'''  GameQuality.button('quality-hint','hint',()=>{
    if(running||delivered||dialogKind)return;
    const suggestion=PostRoutes.hint(levels[index],stamps);
    if(suggestion){stamps=stamps.slice(0,suggestion.index);selected=suggestion.index;put(suggestion.token);}
  },$('erase'));
  for(const key of ['key','help','album'])''')

# Enumerate valid assemblies, then suggest the closest single repair, without installing it.
p='games/clockmakers-bench/mechanism.js'
patch(p,'  window.ClockBench = {orders, initial, inspect};','''  function hint(order, fitted) {
    let best=null, distance=Infinity;
    const trial=[];
    function visit(i){
      if(i===order.nodes.length){
        if(inspect(order,trial).result!=='ok')return;
        const changed=trial.map((p,j)=>JSON.stringify(p)!==JSON.stringify(fitted[j])?j:-1).filter(j=>j>=0);
        if(changed.length && changed.length<distance){distance=changed.length;best={index:changed[0],part:trial[changed[0]].slice()};}
        return;
      }
      const node=order.nodes[i];
      for(const part of node.fixed?[node.initial]:[[],...node.choices]){trial[i]=part;visit(i+1);}
    }
    visit(0);return best;
  }
  window.ClockBench = {orders, initial, inspect, hint};''')
patch('games/clockmakers-bench/bench.js',"  $('drawing').addEventListener('click'",'''  GameQuality.button('quality-hint','hint',()=>{
    pause();const clue=ClockBench.hint(order(),job().parts);if(!clue)return;
    selectShaft(clue.index);
    const choice=activeNode().choices.findIndex(p=>same(p,clue.part));
    const node=choice<0?$('remove'):$('parts').querySelector('[data-part="'+choice+'"]');
    node?.classList.add('quality-hint');node?.focus({preventScroll:true});
  },$('help'));
  $('drawing').addEventListener('click' ''')

# One-step local deduction with explicit contradiction detection.
p='games/pencil-fences/puzzle.js'
patch(p,'  return { build, inspect, EMPTY, FENCE, CROSS };','''  function hint(board,marks) {
    if(inspect(board,marks).issues.size)return null;
    for(let id=0;id<marks.length;id++){
      if(marks[id]!==EMPTY)continue;
      const options=[FENCE,CROSS].filter(value=>{const trial=marks.slice();trial[id]=value;return inspect(board,trial).issues.size===0;});
      if(options.length===1)return {id,value:options[0]};
    }
    return null;
  }
  return { build, inspect, hint, EMPTY, FENCE, CROSS };''')
patch('games/pencil-fences/game.js',"  $('help').addEventListener",'''  const assist=GameQuality.button('quality-hint','hint',()=>{
    if(dialog.open)return;
    const map=maps[current],clue=PencilFences.hint(map.grid,map.marks);
    if(clue){setCursor(clue.id,true);write(clue.id,clue.value);assist.title=GameQuality.t('hint');}
    else {assist.title=GameQuality.t('noHint');assist.textContent=GameQuality.t('noHint');setTimeout(()=>{assist.textContent=GameQuality.t('hint');},1800);}
  },$('help'));
  $('help').addEventListener''')

# Four distinct folding routes add later puzzles requiring multiple folds and unfolds.
p='games/fold-cat/puzzle.js'
patch(p,"  const directions = {", """  designs.push(
    {size:[6,5],folds:['x1','y2','x4'],route:'00 20 21 23 33 53 54 44 43 42 32'},
    {size:[6,5],folds:['x2','y1','x4'],route:'04 14 34 33 53 52 50 40 41 31 21'},
    {size:[6,6],folds:['x1','y2','x4'],route:'05 25 24 23 21 31 51 50 40 41 31 30'},
    {size:[6,6],folds:['x2','y3','x4'],route:'00 10 30 31 32 34 35 55 54 44 43 33 23'}
  );
  const directions = {""")
# Names of additional pages are ordinal and fully localized.
patch('games/fold-cat/game.js',"const tr = (key, args) => api.t('foldCat.' + key, args);", "const tr = (key, args) => /^p(\\d+)$/.test(key)&&Number(key.slice(1))>6 ? GameQuality.t('challenge',{n:Number(key.slice(1))-6}) : api.t('foldCat.' + key, args);")

# Touch-sized undo for delicate placement: restore the whole pose, including the hinge.
p='games/shadow-theatre/game.js'
patch(p,'  function openScene(i) {', '  let undoPoses=[];\n  function remember(){undoPoses.push(actors.map(a=>({...a})));if(undoPoses.length>80)undoPoses.shift();}\n  function openScene(i) {\n    undoPoses=[];')
patch(p,'    held={id:e.pointerId,p,x:a.x,y:a.y,rotate,angle:a.angle,','    remember();\n    held={id:e.pointerId,p,x:a.x,y:a.y,rotate,angle:a.angle,')
patch(p,'    a.x+=dx*step;a.y+=dy*step;', '    if(!e.repeat)remember();\n    a.x+=dx*step;a.y+=dy*step;')
patch(p,"  $('reset').addEventListener",'''  GameQuality.button('quality-undo','undo',()=>{
    if(!undoPoses.length||held||!$('help-panel').hidden)return;
    actors=undoPoses.pop();solved=false;$('success').hidden=true;checkDirty=true;
    updateControls();change();check();
  },$('reset'));
  $('reset').addEventListener''')
patch(p,"    $(field).addEventListener('input',()=>{", "    $(field).addEventListener('pointerdown',()=>{if(!solved)remember();});\n    $(field).addEventListener('keydown',e=>{if(!solved&&!e.repeat)remember();});\n    $(field).addEventListener('input',()=>{")

# Printing becomes a repeatable craft exercise: starting offsets and shelf order vary.
p='games/woodblock-print/studio.js'
patch(p,'const fresh = index => {','const fresh = (index, remix = false) => {')
patch(p,"id, x, y, angle, ink:index===0", "id, x:remix?Math.round((Math.random()-.5)*42):x, y:remix?Math.round((Math.random()-.5)*42):y, angle:remix?Math.round((Math.random()-.5)*20):angle, ink:index===0")
patch(p,"folios[index]=fresh(index); render();", "folios[index]=fresh(index,true); render();")
patch(p,'const n = printed.length;', 'const n = printed.length;\n    if(!n)return {pos:0,ang:0,seq:0,pigment:0};')
patch(p,'inversions / (n*(n-1)/2)','inversions / Math.max(1,n*(n-1)/2)')
# Gentle registration within the existing full-score tolerance; fine control stays available.
patch(p,'const id=dragging.id; dragging=null;', 'const id=dragging.id; dragging=null;\n    if(Math.hypot(current().x,current().y)<=3){current().x=0;current().y=0;renderOverlay();}')
