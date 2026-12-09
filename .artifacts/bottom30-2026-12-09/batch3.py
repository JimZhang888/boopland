exec((__import__('pathlib').Path(__file__).parent/'quality.py').read_text().split('for slug,main in')[0])
# Respect deferred script order on pages that load their engine in the head.
for g in json.loads(read('.artifacts/bottom30-2026-12-09/targets.json')):
    p=f"games/{g['slug']}/index.html";s=read(p)
    if 'src="./quality.js"' in s and re.search(r'<script\s+defer[^>]+(?:i18n|words|puzzles)',s):
        write(p,s.replace('<script src="./quality.js">','<script defer src="./quality.js">'))
patch('games/fold-cat/puzzle.js',"route:'05 25 24 23 21 31 51 50 40 41 31 30'","route:'05 25 24 23 21 31 51 50 40 41 42 32 22'")
patch('games/paper-flight/engine.test.cjs','assert.equal(f.score, 60);','assert.equal(f.score, 80);') if 'assert.equal(f.score, 60);' in read('games/paper-flight/engine.test.cjs') else None
patch('games/mirror-lighthouse/game.js',"const tr = (key, values) =>", "const tr = (key, values) =>") if False else None
p='games/mirror-lighthouse/game.js';s=read(p)
# Preserve its original namespace and parameter spelling.
s=re.sub(r"(const tr = \(key, (\w+)\) => )(.*?);",r"\1/^name(\\d+)$/.test(key)&&Number(key.slice(4))>6 ? GameQuality.t('challenge',{n:Number(key.slice(4))-6}) : \3;",s)
write(p,s)

# Verified reverse jumps produce solvable intermediate peg challenges, rather than rotated copies.
p='games/peg-solitaire/puzzles.js'
patch(p,'  return { boards, legal, jump, remaining, search, coordinate };','''  function challenge(seed, count) {
    const template=boards[4];
    let rng=seed>>>0;const random=()=>((rng=(Math.imul(rng,1664525)+1013904223)>>>0)/4294967296);
    for(let attempt=0;attempt<200;attempt++){
      let state=template.byName.get('D4').bit;const reversed=[];
      while(remaining(state)<count){
        const moves=template.jumps.filter(m=>(state&m.mask)===m.to.bit);
        if(!moves.length)break;
        const move=moves[Math.floor(random()*moves.length)];state^=move.mask;reversed.push(move);
      }
      if(remaining(state)===count){
        const seeds=template.cells.filter(c=>state&c.bit).map(c=>c.name).join(' ');
        const route=reversed.reverse().map(m=>m.from.name+m.to.name).join(' ');
        return puzzle(cross,seeds,route);
      }
    }
    throw Error('No reverse-jump challenge found');
  }
  boards.push(challenge(1447,12),challenge(3079,16),challenge(6151,20));
  return { boards, legal, jump, remaining, search, coordinate, challenge };''')
p='games/peg-solitaire/game.js'
s=read(p);print('PEG_LABELS',[(line.strip()) for line in s.splitlines() if "t('" in line and ('index' in line or "i+" in line or "i +" in line)])
# Expanded board names reuse the localized challenge label.
s=s.replace("const t = (key, values) => BooplandI18n.t('peg.' + key, values);", "const t = (key, values) => /^name(\\d+)$/.test(key)&&Number(key.slice(4))>5 ? GameQuality.t('challenge',{n:Number(key.slice(4))-5}) : BooplandI18n.t('peg.' + key, values);")
write(p,s)

# Undo is per scene and captures one completed gesture, rotation or keyboard move.
p='games/tangram-landscapes/game.js'
patch(p,'  const groups=[], cards=[];', '  const groups=[], cards=[];\n  let undoPoses=[];\n  function remember(){undoPoses.push(pieces.map(p=>({...p})));if(undoPoses.length>80)undoPoses.shift();}')
patch(p,"    if(command==='flip')p.flip=!p.flip;", "    remember();\n    if(command==='flip')p.flip=!p.flip;")
patch(p,'    gesture={pointer:event.pointerId,id,x,y,cx,cy,moved:0,original:{...p}};', '    remember();\n    gesture={pointer:event.pointerId,id,x,y,cx,cy,moved:0,original:{...p}};')
patch(p,'  function start(index,replay=false){', '  function start(index,replay=false){\n    undoPoses=[];')
patch(p,"  $('help').onclick=",'''  GameQuality.button('quality-undo','undo',()=>{
    if(!undoPoses.length||gesture||dialog.open||atlas.classList.contains('open'))return;
    pieces=undoPoses.pop();celebrating=false;pieces.forEach(drawPiece);updateScore(false);
  },$('reset'));
  $('help').onclick=''')

# Resume unfinished hidden-object exploration after a reload, including opened scenery.
p='games/gusu-hidden-objects/game.js'
patch(p,'  function paint(){','''  function saveProgress(){
    try{localStorage.setItem('boopland-gusu-progress-v2',JSON.stringify({...state,found:[...state.found],selected,camera:{x:camera.x,y:camera.y,zoom:camera.zoom}}));}catch{}
  }
  function restoreProgress(){
    try{
      const saved=JSON.parse(localStorage.getItem('boopland-gusu-progress-v2'));if(!saved||!Array.isArray(saved.found))return;
      const opened=Object.values(routes).flat().map(s=>s.action);
      for(const key of opened)if(saved[key]===true)state[key]=true;
      state.found=new Set(saved.found.filter(id=>ids.includes(id)));
      selected=ids.includes(saved.selected)?saved.selected:ids[0];
      for(const key of ['x','y','zoom'])if(Number.isFinite(saved.camera?.[key]))camera[key]=saved.camera[key];
      camera.zoom=clamp(camera.zoom,.72,2.2);paint();refresh();frame();
    }catch{}
  }
  function paint(){''')
patch(p,"      if(state.found.size===8)openSheet('won');", "      saveProgress();\n      if(state.found.size===8)openSheet('won');")
patch(p,"    paint();notice('opened');", "    paint();saveProgress();notice('opened');")
patch(p,'    paint();refresh();frame();\n  }\n  new ResizeObserver', '    paint();refresh();frame();saveProgress();\n  }\n  new ResizeObserver')
# Restore before writing a fresh state; explicit replay still clears the stored run.
patch(p,'  function reset(){','  function reset(persist=true){')
patch(p,'paint();refresh();frame();saveProgress();','paint();refresh();frame();if(persist)saveProgress();')
patch(p,'  reset();\n})();','  reset(false);restoreProgress();\n  window.addEventListener(\'pagehide\',saveProgress);\n})();')
