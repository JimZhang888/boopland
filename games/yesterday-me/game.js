(() => {
  'use strict';
  const $ = id => document.getElementById(id), t = (key, values) => BooplandI18n.t('yesterday.' + key, values);
  const { Game, LEVELS, INPUT, FPS, LIMIT, guide, restore, readTapes } = YesterdayEngine;
  const storageKey = 'boopland-yesterday-me-v1';
  const valid = i=>Number.isInteger(i)&&i>=0&&i<LEVELS.length;
  const frames = tapes=>tapes.reduce((n,m)=>n+m.length,0);
  const target = i=>Math.ceil(frames(guide(i))*1.35/FPS)*FPS;
  const targets = LEVELS.map((_,i)=>target(i));
  const seconds = n=>(n/FPS).toFixed(2)+' s';
  const progress = {level:0,completed:[],leaves:[],best:{},drafts:{}};
  const storage = window.BooplandFeed?.storage ?? window.BooplandProgress({
    levels:['drafts'],
    merge(next,other) {
      if(!Array.isArray(other.completed))return;
      for(const i of other.completed.filter(valid)) {
        if(!next.completed.includes(i))next.completed.push(i);
        if(Array.isArray(other.leaves) && other.leaves.includes(i) && !next.leaves.includes(i))next.leaves.push(i);
        const best=other.best?.[i];
        if(readTapes(i,best,true) && (!next.best[i] || frames(best)<frames(next.best[i])))next.best[i]=best;
      }
    }
  });
  let storageOK = true;
  try {
    const raw=storage.getItem(storageKey);
    const saved=raw && raw.length<=1000000 && JSON.parse(raw);
    if (saved && typeof saved==='object') {
      if(valid(saved.level)) progress.level=saved.level;
      if(Array.isArray(saved.completed)) progress.completed=[...new Set(saved.completed.filter(valid))];
      if(Array.isArray(saved.leaves)) progress.leaves=progress.completed.filter(i=>saved.leaves.includes(i));
      LEVELS.forEach((_,i)=>{
        if(progress.completed.includes(i) && readTapes(i,saved.best?.[i],true)) progress.best[i]=saved.best[i];
        if(readTapes(i,saved.drafts?.[i])) progress.drafts[i]=saved.drafts[i];
      });
    }
  } catch { /* Storage is optional. */ }
  function openPage(index) { return readTapes(index,progress.drafts[index]) || new Game(index); }
  if (window.BooplandFeed) progress.level = window.BooplandFeed.pick(LEVELS.length);
  let game=openPage(progress.level), paused=false, modal='', lastPhase='', toastKey='', toastUntil=0;
  let held=game.phase==='running', improved=false, hintStage=0, preview=null, lastCheckpoint=0;
  let lastTime=0, accumulator=0, frameId=0, lastClock='', memorySignature='', pendingInput=0;
  const keyboard=new Set(), pointers=new Map();
  const scene = new YesterdayScene($('game'), t);
  scene.onArtReady(()=>scene.draw(game));
  function saveProgress(checkpoint=false) {
    const i=game.levelIndex;
    if (game.phase==='won' || (!game.frame && !game.memories.length)) delete progress.drafts[i];
    else progress.drafts[i]=[...game.memories, ['fell','timeout'].includes(game.phase)?[]:game.track.slice()];
    lastCheckpoint=game.frame;
    try { if(checkpoint && storage.canCheckpoint?.(storageKey)===false)return;
      storage.setItem(storageKey,JSON.stringify(progress)); storageOK=true; } catch { storageOK=false; }
  }
  const seq=()=>[...(game.level.order||'')].join('→');
  function task() {
    const i=game.levelIndex;
    if (!i) return t(game.memories.length?'firstGo':'first');
    if (i<6) return t('task'+i);
    const rule = ['pulse','charge','pulse','pulse','charge','gapHint','order','order','duet','duet','crateHint','order','charge','order','crateHint','duet','order','duet'][i-6];
    return t(rule,{seq:seq()});
  }
  function tip() {
    if(game.levelIndex<2)return t('task'+game.levelIndex);
    const key=['task0','task1','crateHint','bridgeHint','bridgeHint','crateHint',
      'clockHint','charge','clockHint','clockHint','crateHint','gapHint',
      'sequenceHint','sequenceHint','pairHint','pulse','pairHint','sequenceHint',
      'bridgeHint','gapHint','bridgeHint','pairHint','pairHint','bridgeHint'][game.levelIndex];
    return t(key);
  }
  function medal(i) { return progress.best[i] && frames(progress.best[i])<=targets[i]; }
  function summary(i) {
    const best=progress.best[i];
    return (progress.leaves.includes(i)?'❧ ':'')+(medal(i)?'★ ':'')+(best?seconds(frames(best)):progress.completed.includes(i)?'✓':'');
  }
  function flash(key) { wake(); toastKey = key; toastUntil = performance.now() + 3200; $('toast').textContent = t(key); $('toast').hidden = false; }
  function clearInput() { keyboard.clear(); pointers.clear(); pendingInput = 0; document.querySelectorAll('.touch-key').forEach(b=>b.classList.remove('pressed')); }
  function keyInput() {
    let bits = pendingInput; pendingInput = 0;
    for (const code of keyboard) bits |= ({ArrowLeft:1,KeyA:1,ArrowRight:2,KeyD:2,Space:4,KeyW:4,ArrowUp:4,KeyE:8,Enter:16})[code] || 0;
    for (const key of pointers.values()) bits |= ({left:1,right:2,jump:4,act:8,wait:16})[key] || 0;
    return bits;
  }
  function sync(force = false) {
    wake();
    $('level-name').textContent = t('level'+game.levelIndex);
    $('page-number').textContent = String(game.levelIndex+1).padStart(2,'0');
    const i=game.levelIndex,best=progress.best[i];
    $('chapter-progress').textContent=progress.completed.length+' / '+LEVELS.length+' ✓';
    $('challenge').textContent='☆ '+t('goalTime')+' '+targets[i]/FPS+' s';
    $('best').textContent=best?'▷ '+t('best')+' '+summary(i):'☆ '+t('goalTime')+' '+targets[i]/FPS+' s';
    $('best').disabled=!best;
    $('instruction').textContent=task();
    $('phase-label').textContent=t(held?'rewound':game.phase==='ready'?'ready':game.memories.length?'replaying':'recording');
    $('step').disabled=!game.frame;
    $('paths').disabled=!game.frame&&!game.memories.length;
    $('undo').disabled = !game.memories.length;
    $('rewind').disabled = game.memories.length >= 2 || game.track.length < 12 || game.phase === 'won';
    $('carry').disabled = !game.boxes.length;
    const signature = game.memories.map(m=>m.length).join(',') + ':' + BooplandI18n.language;
    if (force || signature!==memorySignature) {
      memorySignature=signature;
      $('memories').replaceChildren();
      for(let i=0;i<2;i++) {
        const memory=game.memories[i], card=document.createElement('div');
        card.className='memory'+(memory?' filled':'')+(i===1?' second':'');
        const head=document.createElement('div'); head.className='memory-head';
        const dot=document.createElement('i');dot.className='ghost-dot';head.append(dot,document.createTextNode(t('ghost',{n:i+1})));card.append(head);
        const note=document.createElement('small');note.id='memory-note-'+i;note.textContent=memory?(memory.length/FPS).toFixed(1)+' s':t('empty');card.append(note);
        if(memory) {const track=document.createElement('div');track.className='mini-track';const fill=document.createElement('i');fill.id='memory-fill-'+i;track.append(fill);card.append(track);}
        $('memories').append(card);
      }
    }
    if (toastKey) $('toast').textContent=t(toastKey);
  }
  function updateMeters() {
    // A short cue at the first switch helps new players record a useful echo.
    const ready = game.levelIndex===0 && !game.memories.length &&
      game.plates[0].active && game.player.grounded && game.track.length>=12;
    $('rewind').classList.toggle('switch-ready',!!ready);
    const clock=(game.frame/FPS).toFixed(1).padStart(4,'0');
    if(lastClock!==clock){$('total').textContent=seconds(game.total);$('clock').textContent=clock;$('live-fill').style.width=`${game.frame/LIMIT*100}%`;lastClock=clock;}
    game.memories.forEach((m,i)=>{const fill=$('memory-fill-'+i);if(fill){const width=`${Math.min(1,game.frame/m.length)*100}%`;if(fill.style.width!==width)fill.style.width=width;}const note=$('memory-note-'+i);if(note){const label=game.frame===0?t('waiting'):game.frame>=m.length?t('finished'):(m.length/FPS).toFixed(1)+' s';if(note.textContent!==label)note.textContent=label;}});
  }
  function newLevel(index) { closeDialog(); saveProgress();game=openPage(index);progress.level=index;saveProgress();hintStage=0;resetUI();held=!!game.frame;sync(); }
  function resetUI(){held=false;saveProgress();clearInput();paused=false;accumulator=0;lastPhase='';lastClock='';toastKey='';$('toast').hidden=true;sync(true);updateMeters();scene.draw(game);}
  function rewind(){if(modal && !['timeout','fell'].includes(modal))return;const result=game.rewind();if(result==='saved'){closeDialog();resetUI();}flash(result);sync();}
  function retry(){closeDialog();game.retry();resetUI();}
  function undo(){if(game.undo()){closeDialog();resetUI();flash('undone');}}
  function heading(key){const h=document.createElement('h2');h.id='dialog-title';h.className='dialog-title';h.textContent=t(key);$('dialog-content').append(h);}
  function paragraph(key,className='dialog-subtitle',values){const p=document.createElement('p');p.className=className;p.textContent=t(key,values);$('dialog-content').append(p);return p;}
  function actions(items){const row=document.createElement('div');row.className='dialog-buttons';for(const [key,action,primary] of items){const b=document.createElement('button');b.textContent=t(key);if(primary)b.className='primary';b.addEventListener('click',action);row.append(b);}$('dialog-content').append(row);}
  function closeDialog(){preview=null;if($('dialog').open)$('dialog').close();modal='';paused=false;clearInput();accumulator=0;lastTime=0;wake();}
  function stepBack() {
    if(!game.back())return;
    closeDialog(); resetUI(); held=!!game.frame; flash('rewound'); sync();
  }
  function leaveDialog() {
    if (preview?.origin) { const origin=preview.origin;preview=null;showDialog(origin);return; }
    closeDialog();
    if(['won','timeout','fell'].includes(game.phase))retry();
  }
  // A preview owns a completely separate simulation. The player's tapes only
  // change on an explicit trim or a validated edit of a saved echo.
  function view(type) {
    const tapes=type==='demo'?guide(game.levelIndex):type==='best'?progress.best[game.levelIndex]:
      [...game.memories,...(game.frame?[game.track]:[])];
    if(!tapes?.length){flash('emptyPath');return;}
    const origin=modal;
    preview={type,tapes,origin,index:type==='paths'?tapes.length-1:0};
    showDialog('preview');
  }
  function drawPreview() {
    const p=preview,g=p.game;
    if(p.playing)wake();
    p.scene.draw(g,0,p.trails);
    p.range.value=g.frame;
    p.clock.textContent=seconds(g.frame)+' / '+seconds(p.range.max);
    p.button.textContent=t(p.playing?'stop':'play');
    p.delay.hidden=p.type!=='paths'||p.index>=game.memories.length||!['ready','running'].includes(game.phase);
    p.add.disabled=p.tape.length+YesterdayEngine.delayFrames>LIMIT;
    p.remove.disabled=!YesterdayEngine.canTrim(p.tape,g.frame);
  }
  function selectTake(index) {
    const p=preview;
    p.index=index;p.playing=false;p.elapsed=0;
    p.tape=p.tapes[index];
    p.range.max=p.tape.length;
    p.select.value=index;
    p.cut.hidden=p.type!=='paths'||index!==game.memories.length;
    const sim=restore(game.levelIndex,p.tapes.slice(0,index));
    p.trails=sim.actors.map(()=>[]);
    for(const bits of p.tape) {
      sim.step(bits);
      if(sim.frame%3===1)sim.actors.forEach((a,i)=>{
        const trail=p.trails[i],x=a.x+14,y=a.y+30;
        if(a.alive && (!trail.length||trail.at(-1)[0]!==x||trail.at(-1)[1]!==y))trail.push([x,y]);
      });
    }
    sim.reset();p.game=sim;drawPreview();
  }
  function seekPreview(frame) {
    const p=preview,g=p.game;
    if(frame<g.frame)g.reset();
    for(let f=g.frame;f<Math.min(p.tape.length,frame);f++)g.step(p.tape[f]);
    drawPreview();
  }
  function previewDialog() {
    const p=preview;
    heading(p.type==='paths'?'preview':p.type);
    const area=document.createElement('div');area.className='review';
    area.innerHTML='<canvas></canvas><div class="scrub"><input type="range" min="0" step="1"><output></output></div><div class="review-buttons"><select></select><button class="primary"></button><button></button></div>';
    $('dialog-content').append(area);
    p.range=area.querySelector('input');p.clock=area.querySelector('output');
    p.range.setAttribute('aria-label',t('preview'));
    p.select=area.querySelector('select');
    p.select.setAttribute('aria-label',t('take',{n:p.index+1}));
    p.tapes.forEach((_,i)=>p.select.add(new Option(t('take',{n:i+1}),i)));
    p.select.onchange=()=>selectTake(+p.select.value);
    [p.button,p.cut]=area.querySelectorAll('button');
    p.button.onclick=()=>{
      if(p.game.frame===p.tape.length)seekPreview(0);
      p.playing=!p.playing;drawPreview();
    };
    p.range.oninput=()=>{p.playing=false;seekPreview(+p.range.value);};
    p.delay=document.createElement('div');p.delay.className='review-buttons echo-delay';
    p.delay.innerHTML='<span></span><button data-wait="minus">− 0.5 s</button><button data-wait="plus">+ 0.5 s</button>';
    p.delay.firstChild.textContent=t('timing');
    area.append(p.delay);
    [p.remove,p.add]=p.delay.querySelectorAll('button');
    const change=add=>{
      const frame=p.game.frame;
      const revised=YesterdayEngine.retime(game,p.index,frame,add);
      p.playing=false;
      if(!revised){p.clock.textContent=t('timingFail');return;}
      game=revised;held=!!game.frame;saveProgress();sync(true);
      p.tapes=[...game.memories,...(game.frame?[game.track]:[])];
      selectTake(p.index);seekPreview(frame+(add?1:-1)*YesterdayEngine.delayFrames);
    };
    p.remove.onclick=()=>change(false);
    p.add.onclick=()=>change(true);
    p.cut.textContent=t('cut');
    p.cut.onclick=()=>{
      game.seek(p.game.frame); closeDialog();resetUI();held=!!game.frame;sync();flash('rewound');
    };
    if(!$('dialog').open)$('dialog').showModal();
    p.scene=new YesterdayScene(area.querySelector('canvas'),t);
    selectTake(p.index);
    if(p.type==='paths')seekPreview(p.tape.length);
    else {p.playing=true;drawPreview();}
  }
  function previewTick(delta) {
    const p=preview;
    if(!p?.playing)return;
    p.elapsed+=delta*FPS;
    if(p.elapsed<1)return;
    if(p.game.frame>=p.tape.length) {
      if(p.index===p.tapes.length-1) {p.playing=false;drawPreview();}
      else if(p.elapsed>45) {selectTake(p.index+1);p.playing=true;}
      return;
    }
    seekPreview(p.game.frame+Math.floor(p.elapsed));
    p.elapsed%=1;
  }
  function showDialog(type){
    clearInput();paused=true;modal=type;$('dialog-content').replaceChildren();
    $('dialog').classList.toggle('wide',type==='preview'||type==='levels');
    if(type==='preview')previewDialog();
    else if(type==='hint'){
      heading('level'+game.levelIndex);
      const machines=game.plates.filter(p=>p.charge||p.span).map(p=>
        p.id+' '+(p.span?'◷ '+p.delay/FPS+' s → '+p.span/FPS+' s':'⌛ '+p.charge/FPS+' s'));
      paragraph('hint','hint-number').textContent='01  ·  '+tip();
      if(machines.length)paragraph('hint','score-note').textContent=machines.join('   ·   ');
      if(hintStage>0)paragraph('hint'+game.levelIndex);
      actions(hintStage?[['demo',()=>view('demo'),true],['resume',closeDialog]]:[['more',()=>{hintStage=1;showDialog('hint');},true],['resume',closeDialog]]);
    }
    else if(type==='help'){
      heading('helpTitle');
      for(let i=1;i<=7;i++){const row=document.createElement('div');row.className='help-step';const n=document.createElement('b');n.textContent=String(i).padStart(2,'0');const copy=document.createElement('div');const title=document.createElement('h3');title.textContent=t('help'+i+'Title').replace(/^\d+ /,'');const p=document.createElement('p');p.textContent=t('help'+i);copy.append(title,p);row.append(n,copy);$('dialog-content').append(row);}
      if(window.BooplandFeed)paragraph('storageNote').textContent=window.BooplandFeed.saveNote;
      actions([['start',closeDialog,true]]);
    } else if(type==='pause') {saveProgress(true);heading('pauseTitle');paragraph('pauseBody');if(!storageOK)paragraph('storageNote');
      actions([['resume',closeDialog,true],['retry',retry],...(progress.best[game.levelIndex]?[['best',()=>view('best')]]:[]),...(game.frame||game.memories.length?[['preview',()=>view('paths')]]:[])]);}
    else if(type==='levels'){
      heading('levelsTitle');paragraph('leaves','hint-number').textContent='✓ '+progress.completed.length+'/24   ·   ❧ '+t('leaves')+' '+progress.leaves.length+'/24   ·   ★ '+LEVELS.filter((_,i)=>medal(i)).length+'/24';const grid=document.createElement('div');grid.className='level-grid';
      LEVELS.forEach((_,i)=>{const b=document.createElement('button');b.className='level-choice'+(i===game.levelIndex?' current':'');if(i===game.levelIndex)b.setAttribute('aria-current','true');const n=document.createElement('small');n.textContent=String(i+1).padStart(2,'0')+'   '+summary(i)+(progress.drafts[i]?'  ◷':'');const title=document.createElement('strong');title.textContent=t('level'+i);b.append(n,title);b.addEventListener('click',()=>newLevel(i));grid.append(b);});$('dialog-content').append(grid);
    } else if(type==='reset') {heading('resetTitle');paragraph('resetBody');actions([['reset',()=>{closeDialog();game.clear();resetUI();flash('resetDone');},true],['cancel',closeDialog]]);}
    else if(type==='won') {
      const all=progress.completed.length===LEVELS.length;
      heading(all?'allDone':'complete');
      const art=document.createElementNS('http://www.w3.org/2000/svg','svg');art.setAttribute('viewBox','0 0 190 90');art.classList.add('success-drawing');art.setAttribute('aria-hidden','true');
      const echoes=game.memories.map((_,i)=>{
        const x=game.memories.length===1?40:10+i*45;
        return `<rect x="${x}" y="72" width="41" height="5" rx="2" fill="#9cc4cf"/>
          <image href="./yesterday.webp" x="${x-2}" y="19" width="46" height="54" opacity=".55"/>`;
      });
      art.innerHTML=`<path d="M4 77Q84 75 186 77" stroke="#83936c" stroke-width="2"/>
        <path d="M142 76V30C142 4 182 4 182 30V76Z" fill="#e4eebf" stroke="#769052"/>
        <path d="M153 46h18l-7-7m7 7-7 7" stroke="#69864b" stroke-width="2.5"/>
        ${echoes.join('')}
        <image href="./yesterday.webp" x="95" y="14" width="52" height="63"/>`;
      $('dialog-content').append(art);paragraph('result','score-note',{n:game.memories.length,time:(game.frame/FPS).toFixed(1)});
      const result=paragraph('best','hint-number');
      result.textContent=[game.leafBy!==null?'❧ '+t('medal'):'',t('total')+' '+seconds(game.total),(improved?t('record'):t('best'))+' '+seconds(frames(progress.best[game.levelIndex])),(game.total<=targets[game.levelIndex]?'★ '+t('badge'):'☆ '+t('goalTime'))+' '+targets[game.levelIndex]/FPS+' s'].filter(Boolean).join('  ·  ');
      if(all)paragraph('allBody');if(!storageOK)paragraph('storageNote');
      const next=game.levelIndex+1<LEVELS.length?game.levelIndex+1:LEVELS.findIndex((_,i)=>!progress.completed.includes(i));
      const choices=next>=0?[['next',()=>newLevel(next),true],['again',()=>newLevel(game.levelIndex)],['levelsTitle',()=>showDialog('levels')]]:[['levelsTitle',()=>showDialog('levels'),true],['again',()=>newLevel(game.levelIndex)]];choices.push(['best',()=>view('best')]);actions(choices);
    } else if(type==='timeout'||type==='fell') {heading(type+'Title');paragraph(type+'Body');const options=[['retry',retry,true],['backStep',stepBack],['preview',()=>view('paths')]];if(game.memories.length<2&&game.track.length>=12)options.push(['rewind',rewind]);if(game.memories.length)options.push(['undo',undo]);actions(options);}
    if(!$('dialog').open)$('dialog').showModal();
    $('dialog').scrollTop=0;
  }
  function finish(){
    if(game.phase==='won') {if(!progress.completed.includes(game.levelIndex))progress.completed.push(game.levelIndex);progress.level=game.levelIndex;
      const i=game.levelIndex;
      if(game.leafBy!==null&&!progress.leaves.includes(i))progress.leaves.push(i);
      improved=!progress.best[i]||game.total<frames(progress.best[i]);
      if(improved)progress.best[i]=[...game.memories,game.track.slice()];
      saveProgress();sync();showDialog('won');}
    else if(game.phase==='timeout'||game.phase==='fell')showDialog(game.phase);
  }
  function wake(){
    if(!frameId&&!document.hidden)frameId=requestAnimationFrame(frame);
  }
  function frame(time){
    if(document.hidden){frameId=0;return;}
    const delta=lastTime?Math.min((time-lastTime)/1000,.1):0;lastTime=time;
    if(preview)previewTick(delta);
    if(!paused){accumulator+=delta;while(accumulator>=1/FPS){
      const bits=keyInput();
      if(held&&!bits){accumulator=0;break;}
      if(held||(toastKey==='saved'&&bits)){held=false;toastKey='';$('toast').hidden=true;sync();}
      const before=game.player.carrying,prev=game.player.prev;
      const pickup=game.leafBy;
      game.step(bits);
      if(pickup===null&&game.leafBy!==null)flash('leaves');
      if(game.plates.some(p=>p.boxOnly&&!p.active&&p.count>0&&p.elapsed===0)&&before===null&&!game.player.vx&&!toastKey)flash('wrongBox');
      if((bits&INPUT.ACT)&&!(prev&INPUT.ACT)&&game.boxes.length&&before===game.player.carrying)flash('needBox');
      if(game.mistake===game.frame)flash('mistake');
      else if(toastKey==='mistake'&&game.sequence>0){toastKey='';$('toast').hidden=true;}
      if(game.frame>0&&game.frame-lastCheckpoint>=120)saveProgress(true);
      accumulator-=1/FPS;if(['won','timeout','fell'].includes(game.phase))break;}}
    if(game.phase!==lastPhase){lastPhase=game.phase;sync();if(!paused){updateMeters();scene.draw(game,time);finish();}}
    // Only the record button and meters need per-frame updates.
    const disabled=game.memories.length>=2||game.track.length<12||game.phase==='won';if($('rewind').disabled!==disabled)$('rewind').disabled=disabled;
    if(!paused){updateMeters();if(game.phase==='running'&&!held)scene.draw(game,time);}
    if(toastKey&&time>toastUntil){toastKey='';$('toast').hidden=true;}
    frameId=0;
    if(preview?.playing||toastKey||(!paused&&(pendingInput||game.phase==='running'&&!held)))wake();
    else lastTime=0;
  }
  document.querySelectorAll('[data-input]').forEach(button=>{
    const bit=({left:1,right:2,jump:4,act:8,wait:16})[button.dataset.input];
    button.addEventListener('pointerdown',e=>{if(button.disabled||paused)return;e.preventDefault();button.setPointerCapture(e.pointerId);pointers.set(e.pointerId,button.dataset.input);pendingInput|=bit;wake();button.classList.add('pressed');});
    button.addEventListener('click',e=>{if(e.detail===0&&!paused){pendingInput|=bit;wake();}});
    const release=e=>{pointers.delete(e.pointerId);if(![...pointers.values()].includes(button.dataset.input))button.classList.remove('pressed');};
    ['pointerup','pointercancel','lostpointercapture'].forEach(event=>button.addEventListener(event,release));
    button.addEventListener('contextmenu',e=>e.preventDefault());
  });
  const movement=['ArrowLeft','ArrowRight','KeyA','KeyD','Space','KeyW','ArrowUp','KeyE','Enter'];
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    if(modal){if(e.code==='Escape'){e.preventDefault();leaveDialog();}return;}
    // Preserve normal Enter/Space activation while a UI button or link has focus.
    if(['Space','Enter'].includes(e.code)&&e.target.closest?.('button,a'))return;
    if(movement.includes(e.code)){if(e.target.closest?.('button')&&e.code.startsWith('Arrow'))$('game').focus({preventScroll:true});e.preventDefault();keyboard.add(e.code);wake();if(!e.repeat)pendingInput|=({ArrowLeft:1,KeyA:1,ArrowRight:2,KeyD:2,Space:4,KeyW:4,ArrowUp:4,KeyE:8,Enter:16})[e.code];return;}
    if(e.repeat)return;
    if(e.code==='KeyZ'){e.preventDefault();stepBack();}
    else if(e.code==='KeyR'){e.preventDefault();rewind();}
    else if(e.code==='KeyT'){e.preventDefault();retry();}
    else if(e.code==='KeyP'||e.code==='Escape'){e.preventDefault();showDialog('pause');}
    else if(e.code==='Backspace'){e.preventDefault();undo();}
  });
  window.addEventListener('keyup',e=>keyboard.delete(e.code));
  $('game').addEventListener('pointerdown',()=>{$('game').focus({preventScroll:true});});
  $('rewind').addEventListener('click',rewind);$('retry').addEventListener('click',retry);$('undo').addEventListener('click',undo);
  $('reset').addEventListener('click',()=>showDialog('reset'));$('levels').addEventListener('click',()=>showDialog('levels'));
  $('help').addEventListener('click',()=>showDialog('help'));$('pause').addEventListener('click',()=>showDialog('pause'));
  $('close-dialog').addEventListener('click',leaveDialog);$('dialog').addEventListener('cancel',e=>{e.preventDefault();leaveDialog();});
  $('hint').addEventListener('click',()=>showDialog('hint'));
  $('paths').onclick=()=>view('paths');$('best').onclick=()=>view('best');$('step').onclick=stepBack;
  window.addEventListener('pagehide',()=>saveProgress(true));
  window.addEventListener('blur',()=>{clearInput();if(game.phase==='running'&&!modal)showDialog('pause');});
  document.addEventListener('visibilitychange',()=>{clearInput();lastTime=0;accumulator=0;if(document.hidden){if(preview){preview.playing=false;drawPreview();}saveProgress(true);cancelAnimationFrame(frameId);frameId=0;if(game.phase==='running'&&!modal)showDialog('pause');}else wake();});
  window.addEventListener('boopland:languagechange',()=>{sync(true);if(modal)showDialog(modal);scene.draw(game);});
  new ResizeObserver(()=>{scene.resize();scene.draw(game);if(preview?.scene){preview.scene.resize();drawPreview();}}).observe($('scene'));
  sync(true);updateMeters();if(held)showDialog('pause');
})();
