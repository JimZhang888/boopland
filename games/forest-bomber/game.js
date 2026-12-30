(() => {
  'use strict';
  const pageStorage = () => window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage;
  const E=window.ForestBomber, I=window.BooplandI18n, $=id=>document.getElementById(id), t=(key,values)=>I.t(`forest.${key}`,values);
  const canvas=$('forest-canvas'), scene=new window.ForestScene.Scene(canvas,invalidate);
  let state=E.create(), last=0, best=0, sound=false, audio=null, bombPending=false, bombUntil=0, toastUntil=0, toastKey='', toastValues={}, lastMode='', frame=0, rafId=0;
  const keys=new Map(), pointers=new Map();
  try{best=Number(pageStorage().getItem('boopland-forest-bomber-best'));if(!Number.isSafeInteger(best)||best<0)best=0;}catch{}
  function saveBest(){if(state.score>best){best=state.score;try{pageStorage().setItem('boopland-forest-bomber-best',String(best));}catch{}}}
  let walk=[],nextStep=0;
  function clearInput(){walk=[];keys.clear();pointers.clear();bombPending=false;document.querySelectorAll('.pressed').forEach(el=>el.classList.remove('pressed'));}
  function direction(){const values=[...keys.values(),...pointers.values()];return values.length?values[values.length-1]:undefined;}
  function steer(dir){walk=[];if(trail){turn(dir);return;}if(state.mode==='running')E.move(state,state.actors[0],dir);}
  function plant(){walk=[];if(trail){turn(4);return;}if(state.mode!=='running')return;if(E.placeBomb(state)){bombPending=false;}else if(state.actors[0].moveLeft>0){bombPending=true;bombUntil=state.time+.6;}else{showToast('bombBusy');}}
  function tone(kind){
    if(!sound||document.hidden)return;
    try{if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{});
      const o=audio.createOscillator(),g=audio.createGain(),now=audio.currentTime;
      const cfg={plant:[340,180,.08],explode:[120,38,.2],pickup:[590,960,.14],hit:[210,90,.15],won:[480,900,.25],chain:[680,1100,.15]}[kind];
      if(!cfg)return;o.type=kind==='explode'?'triangle':'sine';o.frequency.setValueAtTime(cfg[0],now);o.frequency.exponentialRampToValueAtTime(cfg[1],now+cfg[2]);g.gain.setValueAtTime(.045,now);g.gain.exponentialRampToValueAtTime(.001,now+cfg[2]);o.connect(g);g.connect(audio.destination);o.start(now);o.stop(now+cfg[2]+.02);
    }catch{sound=false;refreshSound();}
  }
  function refreshSound(){$('sound').setAttribute('aria-pressed',String(sound));$('sound').setAttribute('aria-label',t(sound?'soundOff':'soundOn'));$('sound-mark').setAttribute('d',sound?'M16 8q6 4 0 8m3-11q8 7 0 14':'m16 9 5 6m0-6-5 6');}
  function showToast(key,values={}){toastKey=key;toastValues=values;toastUntil=state.time+2.1;$('toast').textContent=t(key,values);$('toast').hidden=false;}
  function resize(){const r=$('arena-space').getBoundingClientRect(), border=window.innerHeight<=480&&window.innerWidth>=480?8:12;const cols=trail?trail.width-1.16:E.WIDTH,rows=trail?trail.height-1.16:E.HEIGHT;
    const size=Math.max(1,Math.min((r.width-border)/cols,(r.height-border)/rows,128));const w=cols*size,h=rows*size;$('board').style.width=`${w+border}px`;$('board').style.height=`${h+border}px`;scene.resize(w,h);draw(0);}
  const T=window.FlowerTrail, storageKey='boopland-forest-trail-v1';
  const book={id:0,path:'',best:{}};
  let volatile=false,trail=null,path=[],film=null,history=[],cursor=0,playing=false,elapsed=0;
  let clue='',notice='',noticeUntil=0,ticks=0,dirty=true;
  function readBook(){
    try{
      const v=JSON.parse(pageStorage().getItem(storageKey));
      if(!v||typeof v!=='object')return;
      T.maps.forEach((_,id)=>{
        if(T.play(id,v.best?.[id])?.at(-1).mode==='won')book.best[id]=v.best[id];
      });
      if(T.play(v.id,v.path)?.at(-1).mode==='running'){book.id=v.id;book.path=v.path;}
    }catch(e){if(!(e instanceof SyntaxError))volatile=true;}
  }
  readBook();
  function record(){
    if(!trail)return;
    book.id=trail.id;
    book.path=trail.mode==='running'?code:code.slice(0,-1);
    if(trail.mode==='won'){
      if(!book.best[trail.id]||code.length<book.best[trail.id].length)book.best[trail.id]=code;
      book.id=nextIsland();book.path='';
    }
    try{pageStorage().setItem(storageKey,JSON.stringify(book));volatile=false;}catch{volatile=true;}
  }
  function nextIsland(){
    for(let i=1;i<=T.maps.length;i++){
      const n=(trail.id+i)%T.maps.length;
      if(!book.best[n])return n;
    }
    return (trail.id+1)%T.maps.length;
  }
  let code='';
  function choose(id,route=''){
    stopFilm();
    code=route;path=T.play(id,route);trail=path.at(-1);scene.jump?.();
    state={mode:'running',time:0,score:0};clue='';notice='';
    clearInput();scene.particles=[];$('toast').hidden=true;last=0;
    record();sync();resize();canvas.focus({preventScroll:true});
  }
  function message(key){notice=key;noticeUntil=ticks+1.55;caption();}
  function turn(action){
    if(!trail||film||state.mode!=='running')return;
    if(code.length>=1024){message('limit');return;}
    const n=T.step(trail,action);
    if(!n){message(action===4?(T.opened(trail)?'goHome':'soil'):'blocked');return;}
    if(n.left===3)tone('plant');
    if(n.wave)tone(n.wave.depth.size>1?'chain':'explode');
    path.push(n);code+=action;
    scene.jump?.(trail,n);trail=n;notice=clue='';dirty=true;
    if(trail.mode!=='running'){
      state.mode=trail.mode==='won'?'won':'lost';
      clearInput();tone(state.mode==='won'?'won':'hit');
    }
    record();sync(state.mode!=='running');
  }
  function undo(){
    if(!trail||!code||film)return;
    path.pop();code=code.slice(0,-1);trail=path.at(-1);
    state.mode='running';notice=clue='';clearInput();scene.jump?.();record();sync();canvas.focus({preventScroll:true});
  }
  function suggest(){
    if(!trail||state.mode!=='running'||film)return;
    walk=[];
    const a=T.hint(trail);
    clue=a<0?'tryUndo':a===4?(trail.left?'wait':'plant'):['up','right','down','left'][a];
    notice='';caption();
  }
  function buildList(el){
    el.replaceChildren();
    T.maps.forEach((m,i)=>{
      const button=document.createElement('button'),n=book.best[i]?.length;
      button.textContent=String(i+1).padStart(2,'0')+' '+(n?(n<=m[1]?'★':'✓'):'·');
      button.setAttribute('aria-label',t('trail')+' '+(i+1)+' · '+t('par')+' '+m[1]+(n?' · '+t('best')+' '+n:''));
      button.setAttribute('aria-current',String(i===trail.id));
      button.dataset.level=String(i+1);
      button.addEventListener('click',()=>{
        if(film)return;
        if($('island-dialog').open)$('island-dialog').close();
        choose(i);
      });
      el.append(button);
    });
  }
  function snapshot(){
    if(trail)return;
    const {tiles,actors,items,bombs,flames,time,stage,seed,duel,remaining,boxes,score}=state;
    history.push({tiles:tiles.map(r=>r.slice()),actors:actors.map(a=>({...a})),items:items.slice(),
      bombs:bombs.slice(),flames:flames.map(f=>({...f})),time,stage,seed,duel,remaining,boxes,score});
    if(history.length>120)history.shift();
  }
  function watch(bestRoute=false){
    if($('island-dialog').open)$('island-dialog').close();
    if(state.mode==='running')setPaused();
    film=trail?(bestRoute?T.play(trail.id,book.best[trail.id]):path):history;
    if(!film?.length){film=null;return;}
    cursor=0;elapsed=0;playing=true;clearInput();scene.particles=[];scene.jump?.();
    $('scrub').max=film.length-1;
    sync();$('playback').focus({preventScroll:true});resize();
  }
  function stopFilm(){scene.jump?.();film=null;playing=false;dirty=true;}
  function refreshFilm(){
    if(!film)return;
    $('scrub').value=cursor;
    if(trail){
      const prev=film[cursor-1],s=film[cursor],delta=prev?s.fox-prev.fox:0;
      const action=delta===0?(prev?.left?'wait':'plant'):delta===1?'right':delta===-1?'left':delta<0?'up':'down';
      $('frame-note').textContent=!cursor?t('trailGoal'):t(action)+(s.wave?.depth.size>1?' · '+t('chain',{count:s.wave.depth.size}):'');
    }else{
      const s=film[cursor];
      $('frame-note').textContent=t('replay')+' · '+t('score')+' '+s.score+' · '+t('rivals')+' '+s.actors.filter(a=>a.alive&&a.id).length;
    }
    $('at').textContent=trail?cursor+' / '+(film.length-1):film[cursor].time.toFixed(1)+'s';
    $('playback').textContent=t(playing?'pause':'play');
    refreshHUD();invalidate();
  }
  function caption(){
    const s=film?film[cursor]:trail;
    let text=t('active');
    if(trail){
      text=notice?t(notice):clue?t('hint')+' → '+t(clue):s.left?t('dodge',{n:s.left}):
        T.opened(s)?t('goHome'):t(s.id===0&&s.steps?'trailGoal':s.lesson);
      if(s.left||!T.opened(s)){
        const preview=T.forecast(s);
        if(preview?.depth.size>1)text+=' · ×'+preview.depth.size;
      }
    }else if(state.bombs.length)text=t('kick');
    else if(state.duel)text=t('duelGoal');
    $('goal').textContent=trail?t('trailGoal'):'';
    $('status').textContent=film?t('replay'):text;
  }
  let lastStats='';
  function refreshHUD(){
    if(!trail&&!film&&state.mode==='running'){
      const h=[I.language,state.stage,state.seed,state.score,best,Math.ceil(state.remaining),state.actors[0].hp,state.actors[0].shield,state.bombs.filter(b=>!b.ownerId).length].join('/');
      if(h===lastStats)return;
      lastStats=h;
    }else lastStats='';
    const s=film?film[cursor]:trail||state;
    const active=state.mode==='running'&&!film;
    const number=trail?s.id+1:s.stage, total=trail?T.maps.length:E.ROUNDS;
    const pad=n=>String(n).padStart(2,'0');
    $('round').textContent=s.duel?'1 × 1':pad(number)+' / '+pad(total);
    $('round-large').textContent=s.duel?'60':pad(number);
    $('total').textContent=s.duel?'s':'/ '+pad(total);
    $('round-label').textContent=t(trail?'trail':s.duel?'time':'round');
    if(s.duel)$('round-label').textContent=t('duel').split(' · ')[0];
    $('hearts-label').textContent=t(trail?'buds':'hearts');
    $('rivals-label').textContent=t(trail?'bombs':'rivals');
    $('timer-label').textContent=t(trail?'steps':'time');
    $('score-label').textContent=t(trail?'par':'score');
    $('grove-name').textContent=t(trail?'trail':s.duel?'duel':'grove'+s.stage);
    $('objective').textContent=t(trail?'trailGoal':s.duel?'duelGoal':'objective');
    $('note').textContent=t(trail?(s.left?'dodge':T.opened(s)?'goHome':s.id===0&&s.steps?'trailGoal':s.lesson):'note',{n:s.left});
    $('action-label').textContent=t(trail&&s.left?'wait':'plant');
    $('pause').disabled=!!film||!['running','paused'].includes(state.mode);
    $('pause').setAttribute('aria-label',t(state.mode==='paused'?'resume':'pause'));
    $('pause-mark').textContent=state.mode==='paused'?'▷':'Ⅱ';
    $('bomb').disabled=!active;
    for(const el of document.querySelectorAll('[data-dir]'))el.disabled=!active;
    if(trail){
      $('score').textContent='★ '+s.par;
      $('best').textContent=book.best[s.id]?.length||'–';
      $('hearts').textContent=s.grid.filter(c=>'BV'.includes(c)).length+' / '+s.grid.filter(c=>'BVv*'.includes(c)).length;
      $('hearts').setAttribute('aria-label',t('buds')+' '+$('hearts').textContent);
      $('rivals').textContent=s.stock;
      $('timer').textContent=s.steps+' · ★'+s.par;
      $('undo').disabled=!active||!code;
      $('hint').disabled=$('levels').disabled=!active;
      document.querySelector('.timer-stat').classList.toggle('urgent',false);
    }else{
      const p=s.actors[0],planted=s.bombs.filter(b=>b.ownerId===0).length,remaining=Math.ceil(s.remaining);
      $('score').textContent=String(s.score).padStart(5,'0');$('best').textContent=String(best);
      $('hearts').textContent=Array.from({length:s.duel?1:3},(_,i)=>i<p.hp?'♥':'♡').join(' ');
      $('hearts').setAttribute('aria-label',t('hpStatus',{value:Math.max(0,p.hp)}));
      $('rivals').textContent=s.actors.slice(1).filter(a=>a.alive).length;
      $('timer').textContent=pad(Math.floor(remaining/60))+':'+pad(remaining%60);
      document.querySelector('.timer-stat').classList.toggle('urgent',remaining<=30);
      $('bomb-stat').textContent=(p.capacity-planted)+' / '+p.capacity;
      $('range-stat').textContent=p.range;$('speed-stat').textContent=Math.round((p.speed-5.5)/.65)+1;
      $('shield-stat').hidden=!p.shield;$('shield-stat').setAttribute('aria-label',t('shieldActive'));$('shield-stat').title=t('shieldActive');
      for(const el of document.querySelectorAll('[data-rival]')){
        const alive=s.actors[+el.dataset.rival].alive;el.classList.toggle('out',!alive);
        el.querySelector('.rival-state').textContent=alive?'●':'×';
        el.setAttribute('aria-label',t('rival'+el.dataset.rival)+' · '+t(alive?'alive':'out'));
      }
    }
    caption();
  }
  function refreshOverlay(focus=false){
    const mode=state.mode,overlay=$('overlay'),ready=mode==='ready',paused=mode==='paused';
    $('shell').dataset.trail=String(!!trail);
    $('shell').dataset.film=String(!!film);
    $('deck').hidden=!!film;$('film').hidden=!film;
    overlay.dataset.mode=mode;overlay.hidden=mode==='running'||!!film;
    if(overlay.hidden)return;
    let title='readyTitle',text='readyText',action='start',kicker='readyKicker';
    if(paused){title='pausedTitle';text='pausedText';action='resume';kicker='pausedKicker';}
    if(mode==='won'){title='wonTitle';text='wonText';action='next';kicker='wonKicker';}
    if(mode==='lost'){title='lostTitle';text=state.remaining<=0?'timeoutText':'lostText';action='retry';kicker='lostKicker';}
    if(mode==='complete'){title=state.duel?'duelWin':'completeTitle';text=state.duel?'duelResult':'completeText';action='retry';kicker='wonKicker';}
    if(trail&&mode==='won'){
      title=Object.keys(book.best).length===T.maps.length?'allBloom':'bloomed';
      text='trailGoal';action='nextIsland';
    }
    if(trail&&mode==='lost'){title=trail.mode;text='tryUndo';}
    $('overlay-title').textContent=t(title);
    const gold=trail&&trail.steps<=trail.par;
    $('overlay-text').textContent=trail&&mode==='won'?
      (gold?'★ ':'✓ ')+t('best')+' · '+book.best[trail.id].length+'  /  '+t('buds')+' '+Object.keys(book.best).length+' / 12':t(text,{seconds:Math.ceil(state.remaining),bonus:state.clearBonus});
    $('overlay-kicker').textContent=volatile?t('memory'):t(kicker);$('primary-text').textContent=t(action);
    $('adventure').hidden=$('duel').hidden=!ready;
    $('adventure').textContent=book.path||book.id?t('trail')+' · '+(book.id+1)+' ▶':t('trailStart');
    $('home').hidden=ready;$('review').hidden=ready||!(trail?code.length:history.length);
    $('restart').hidden=!paused&&!(trail&&mode==='won');
    $('retry-turn').hidden=!trail||mode!=='lost';
    $('intro-controls').hidden=!ready;document.querySelector('.intro-illustration').hidden=!ready;
    $('result-stats').hidden=ready||paused;
    const count=trail?trail.chain:state.playerChain;
    const stats=trail?t('steps')+' '+trail.steps+' · '+t('par')+' '+trail.par:t('results',{score:state.score,best});
    $('result-stats').textContent=stats+(count>1?' · '+t('chain',{count}):'');
    if(focus)$('primary').focus({preventScroll:true});
  }
  let atlasStamp='';
  function sync(focus=false){
    lastStats='';if(!trail)saveBest();refreshOverlay(focus);refreshHUD();refreshFilm();refreshSound();
    document.title=t('title')+' · Boopland';invalidate();
    if(trail){
      $('atlas').inert=!!film; $('best-play').inert=!!film;
      const stamp=[trail.id,I.language,JSON.stringify(book.best)].join();
      if(atlasStamp!==stamp){
        atlasStamp=stamp;buildList($('atlas'));buildList($('island-list'));
        $('progress').textContent=t('buds')+' '+Object.keys(book.best).length+' / 12 · ★ '+Object.entries(book.best).filter(([id,c])=>c.length<=T.maps[id][1]).length;
        $('best-play').disabled=$('watch-best').disabled=!book.best[trail.id];
      }
    }
  }
  function setPaused(){if(film){playing=false;refreshFilm();return;}if(state.mode!=='running')return;E.pause(state);clearInput();if(audio?.state==='running')audio.suspend().catch(()=>{});sync(true);}
  function resume(){if(state.mode!=='paused')return;clearInput();E.start(state);last=0;if(sound&&audio)audio.resume().catch(()=>{});sync();canvas.focus({preventScroll:true});}
  function resetStage(){
    history=[];clearInput();scene.particles=[];$('toast').hidden=true;toastKey='';last=0;
    E.start(state);snapshot();sync();resize();canvas.focus({preventScroll:true});
  }
  function newRun(duel=false){trail=null;state=E.create({duel});resetStage();}
  function restart(){if(trail)choose(trail.id);else newRun(state.duel);}
  $('primary').addEventListener('click',()=>{
    if(state.mode==='paused'){resume();return;}
    if(trail){choose(state.mode==='won'?nextIsland():trail.id);return;}
    if(state.mode==='won'){state=E.next(state);resetStage();return;}
    if(state.mode==='ready')resetStage();else restart();
  });
  $('adventure').addEventListener('click',()=>choose(book.id,book.path));
  $('duel').addEventListener('click',()=>newRun(true));
  $('restart').addEventListener('click',restart);
  $('home').addEventListener('click',()=>{
    trail=null;clearInput();state=E.create();history=[];scene.particles=[];$('toast').hidden=true;
    sync();resize();$('adventure').focus({preventScroll:true});
  });
  $('undo').addEventListener('click',undo);
  $('retry-turn').addEventListener('click',undo);
  $('hint').addEventListener('click',suggest);
  $('levels').addEventListener('click',()=>{clearInput();$('island-dialog').showModal();});
  $('close-islands').addEventListener('click',()=>$('island-dialog').close());
  $('review').addEventListener('click',()=>watch());
  for(const id of ['best-play','watch-best'])$(id).addEventListener('click',()=>watch(true));
  $('scrub').addEventListener('input',()=>{cursor=+$('scrub').value;playing=false;scene.jump?.();refreshFilm();});
  $('playback').addEventListener('click',()=>{
    if(!playing&&cursor===film.length-1)cursor=0;
    playing=!playing;elapsed=0;refreshFilm();
  });
  function exitFilm(){stopFilm();sync(true);resize();}
  $('stop').addEventListener('click',exitFilm);
  function arenaPath(target){
    const fox=state.actors[0];
    const blocked=new Set(state.flames.map(f=>E.key(f.x,f.y)));
    for(const a of state.actors)if(a.id&&a.alive)blocked.add(E.key(a.x,a.y));
    return E.walkPath(E.WIDTH,E.HEIGHT,E.key(fox.x,fox.y),target,
      (cell,x,y)=>!blocked.has(cell)&&E.walkable(state,x,y));
  }
  function walkStep(){
    if(!walk.length||film||state.mode!=='running')return;
    if(trail){
      if(ticks<nextStep)return;
      const before=trail;
      turn(walk.shift().dir);
      if(trail===before||trail.wave)walk=[];
      nextStep=ticks+.20;
    }else{
      const fox=state.actors[0];
      if(fox.moveLeft>0||bombPending)return;
      // Bombs, fire and rivals may have moved since the last step.
      walk=arenaPath(walk.at(-1).cell);
      if(walk.length&&!E.move(state,fox,walk.shift().dir))walk=[];
    }
  }
  canvas.addEventListener('click',e=>{
    if(state.mode!=='running'||film||direction()!==undefined)return;
    const r=canvas.getBoundingClientRect();
    const u=(e.clientX-r.left)/r.width,v=(e.clientY-r.top)/r.height;
    walk=[];
    if(trail){
      const k=scene.cellAt(trail,u,v);
      if(k===trail.fox)return turn(4);
      walk=E.walkPath(trail.width,trail.height,trail.fox,k,n=>T.walkable(trail,n)&&n!==trail.fruit);
      if(!walk.length)return message('blocked');
      // A lit fruit advances the countdown only once per tap.
      if(trail.left)walk.length=1;
      nextStep=ticks;
    }else{
      const x=Math.floor(u*E.WIDTH),y=Math.floor(v*E.HEIGHT);
      const fruit=state.bombs.find(b=>b.x===x&&b.y===y);
      if(fruit&&E.kick(state,fruit))return;
      walk=arenaPath(E.key(x,y));
    }
    walkStep();
  });

  $('pause').addEventListener('click',()=>state.mode==='running'?setPaused():resume());
  $('sound').addEventListener('click',()=>{sound=!sound;refreshSound();if(sound)tone('pickup');else if(audio)audio.suspend().catch(()=>{});});
  const help=$('help-dialog');let helpReturn=null;
  $('help').addEventListener('click',()=>{helpReturn=document.activeElement;setPaused();clearInput();help.showModal();help.scrollTop=0;});
  $('close-help').addEventListener('click',()=>help.close());
  help.addEventListener('click',e=>{if(e.target===help){const r=help.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)help.close();}});
  help.addEventListener('close',()=>{clearInput();helpReturn?.focus({preventScroll:true});});
  const mappings={ArrowUp:0,KeyW:0,ArrowRight:1,KeyD:1,ArrowDown:2,KeyS:2,ArrowLeft:3,KeyA:3};
  window.addEventListener('keydown',e=>{
    if($('island-dialog').open||help.open||e.ctrlKey||e.metaKey||e.altKey)return;
    if(film){if(e.code==='Escape')exitFilm();return;}
    if(e.code==='KeyP'||e.code==='Escape'){e.preventDefault();if(!e.repeat){if(state.mode==='running')setPaused();else if(state.mode==='paused')resume();}return;}
    if(state.mode!=='running')return;
    if(!trail&&e.code==='KeyK'){
      e.preventDefault();
      if(!e.repeat&&state.bombs.some(b=>E.kick(state,b)))walk=[];
      return;
    }
    if(trail&&e.code==='KeyZ'){if(!e.repeat)undo();return;}
    if(trail&&e.code==='KeyH'){if(!e.repeat)suggest();return;}
    if(Object.hasOwn(mappings,e.code)){e.preventDefault();if(!e.repeat&&!keys.has(e.code)){keys.set(e.code,mappings[e.code]);steer(mappings[e.code]);}}
    if(e.code==='Space'||e.code==='KeyJ'){if(e.code==='Space'&&e.target.closest?.('button,a'))return;e.preventDefault();if(!e.repeat)plant();}
  });
  window.addEventListener('keyup',e=>{keys.delete(e.code);});
  for(const button of document.querySelectorAll('[data-dir]')){
    button.addEventListener('pointerdown',e=>{if(state.mode!=='running')return;e.preventDefault();button.setPointerCapture(e.pointerId);pointers.set(e.pointerId,Number(button.dataset.dir));button.classList.add('pressed');steer(Number(button.dataset.dir));});
    const release=e=>{pointers.delete(e.pointerId);if(![...pointers.values()].includes(Number(button.dataset.dir)))button.classList.remove('pressed');};
    button.addEventListener('pointerup',release);button.addEventListener('pointercancel',release);button.addEventListener('lostpointercapture',release);
    button.addEventListener('click',e=>{if(e.detail===0)steer(Number(button.dataset.dir));});
  }
  $('bomb').addEventListener('pointerdown',e=>{if(state.mode!=='running')return;e.preventDefault();$('bomb').setPointerCapture(e.pointerId);$('bomb').classList.add('pressed');plant();});
  for(const name of ['pointerup','pointercancel','lostpointercapture'])$('bomb').addEventListener(name,()=>$('bomb').classList.remove('pressed'));
  $('bomb').addEventListener('click',e=>{if(e.detail===0)plant();});
  window.addEventListener('blur',()=>{clearInput();setPaused();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){clearInput();setPaused();if(audio)audio.suspend().catch(()=>{});cancelAnimationFrame(rafId);rafId=0;}else if(!rafId)rafId=requestAnimationFrame(animate);last=0;});
  window.addEventListener('pagehide',()=>{clearInput();setPaused();if(audio)audio.suspend().catch(()=>{});cancelAnimationFrame(rafId);rafId=0;});
  window.addEventListener('pageshow',()=>{clearInput();last=0;sync();if(!document.hidden&&!rafId)rafId=requestAnimationFrame(animate);});
  window.addEventListener('boopland:languagechange',()=>{sync();if(toastKey&&!$('toast').hidden)$('toast').textContent=t(toastKey,toastValues);resize();});
  const observer=new ResizeObserver(resize);observer.observe($('arena-space'));window.addEventListener('resize',resize);
  function draw(dt){
    const s=film?film[cursor]:trail||state;
    if(trail)scene.drawTrail(s,dt,!!film,walk);
    else scene.draw(s,dt,walk);
    dirty=false;
  }
  function invalidate(){
    dirty=true;
    if(!rafId&&!document.hidden)rafId=requestAnimationFrame(animate);
  }
  function animate(now){
    const dt=last?Math.max(0,Math.min(.05,(now-last)/1000)):0;last=now;
    ticks+=dt;
    if(film){
      if(playing){
        elapsed+=dt;
        const beat=trail ? .48 : .13;
        if(elapsed>=beat){
          elapsed-=beat;
          cursor=Math.min(cursor+1,film.length-1);
          if(trail)scene.jump?.(film[cursor-1],film[cursor]);
          if(cursor===film.length-1)playing=false;
          refreshFilm();
        }
      }
    }else if(trail){
      walkStep();
      if(notice&&ticks>noticeUntil){notice='';caption();}
    }else if(state.mode==='running'){
      if(bombPending&&state.time>bombUntil)bombPending=false;
      const input={direction:direction(),bomb:bombPending};E.step(state,dt,input);if(input.bombConsumed)bombPending=false;
      const events=E.drainEvents(state);let exploded=false;
      for(const event of events){scene.effect(event);
        if((event.type==='hit'||event.type==='shield')&&event.ownerId===0)walk=[];
        if(event.type==='explode'){if(!exploded)tone('explode');exploded=true;}
        if(event.type==='plant'&&event.ownerId===0)tone('plant');
        if(event.type==='pickup'){tone('pickup');showToast(`pickup${event.item[0].toUpperCase()+event.item.slice(1)}`);}
        if(event.type==='chain'){tone('chain');showToast('chain',{count:event.count});}
        if(event.type==='shield'&&event.ownerId===0)showToast('shieldHit');
        if(event.type==='hit'&&event.ownerId===0){tone('hit');showToast('hurt');}
        if(event.type==='out'&&event.ownerId!==0)showToast('rivalOut',{name:t(`rival${event.ownerId}`)});
        if(event.type==='won')tone('won');
      }
      walkStep();
      if(state.mode!=='running'||!history.length||state.time-history.at(-1).time>=.1||exploded)snapshot();
      if(state.mode!=='running'){clearInput();$('toast').hidden=true;sync(true);}
      if(state.time>toastUntil)$('toast').hidden=true;
      if(frame%5===0||events.length){saveBest();refreshHUD();}
    }
    if(state.mode!==lastMode){lastMode=state.mode;sync();}
    if(!document.hidden&&(dirty||(!film&&state.mode==='running')||scene.moving))draw(state.mode==='running'||film?dt:0);
    frame++;
    const live=film?playing||scene.moving:state.mode==='running';
    rafId=!document.hidden&&live?requestAnimationFrame(animate):0;
    if(!rafId)last=0;
  }
  if (window.BooplandFeed) choose(window.BooplandFeed.pick(T.maps.length));
  sync();resize();
})();
