(() => {
  'use strict';
  const L=window.AkariLogic,E=window.AkariEngine, I=window.BooplandI18n;
  const t=(key,values)=>I.t('akari.'+key,values);
  const $=id=>document.getElementById(id);
  const definitions=window.AkariLevels;
  const levels=definitions.map(item=>E.parse(item.rows,item.id));
  const saveKey='boopland-akari-lanterns-v1';
  if (!window.BooplandBook || !window.BooplandProgress) return;
  const saves = window.BooplandBook({
    pages: ['sessions'], sets: ['completed', 'dates'], groups: [['daily']],
    merge(next,other,before){
      const midnight=!next.dailyMode && before.daily?.id!==other.daily?.id;
      if(other.daily?.id===L.dayKey() && (midnight || next.daily?.id!==other.daily.id))next.daily=other.daily;
    }
  });
  let stored=null,storageAvailable=true;
  try {stored=saves.getItem(saveKey);} catch {storageAvailable=false;}
  const progress=E.restoreProgress(levels,stored);
  if (window.BooplandFeed) progress.current = window.BooplandFeed.pick(levels.length);
  const pool=window.AkariDaily;
  let today=L.dayKey(), dailyDef=pool[L.dailyIndex(today,pool.length)];
  let dailyLevel=E.parse(dailyDef.rows,today);
  let ext;
  try{ext=JSON.parse(stored);}catch{}
  progress.daily=E.restoreSession(dailyLevel,ext?.version===1?ext.daily:null);
  progress.dailyMode=ext?.version===1&&ext.dailyMode===true&&ext.daily?.id===today;
  progress.dates=Array.isArray(ext?.dates)&&ext.version===1?[...new Set(ext.dates.filter(d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)))]:[];
  ext=stored=null;
  const RAY=3;
  let study=null,inspect=null,lastLight=null;
  let mode=E.LAMP,focusIndex=0,hintedIndex=null;
  let message=!progress.dailyMode&&state().moves>0 ? {key:'resumed',values:{n:progress.current+1}} : null;
  const board=$('board');
  function level(){return progress.dailyMode?dailyLevel:levels[progress.current];}
  function state(){return progress.dailyMode?progress.daily:progress.sessions[progress.current];}
  function setState(s){if(progress.dailyMode)progress.daily=s;else progress.sessions[progress.current]=s;}
  function definition(){return progress.dailyMode?dailyDef:definitions[progress.current];}
  function frame(){return study?.frames[study.pos];}
  function resetView(){study=message=hintedIndex=inspect=lastLight=null;}
  function analysis(){return E.analyze(level(),state().cells);}
  function formatTime(seconds){return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');}
  function save(){
    try {saves.setItem(saveKey,JSON.stringify(progress));storageAvailable=true;}
    catch {storageAvailable=false;}
    $('storage-notice').hidden=storageAvailable;
  }
  function showDialog(id){
    const dialog=$(id);
    if(!dialog.open)dialog.showModal();
  }
  function closeDialog(dialog){dialog.close();}
  function buildBoard(){
    const l=level();board.replaceChildren();
    board.style.setProperty('--cols',l.w);board.style.setProperty('--rows',l.h);
    board.setAttribute('aria-rowcount',l.h);board.setAttribute('aria-colcount',l.w);
    focusIndex=l.white[0];
    for(let r=0;r<l.h;r++){
      const row=document.createElement('div');row.className='board-row';row.setAttribute('role','row');
      for(let c=0;c<l.w;c++){
        const index=r*l.w+c,white=l.cells[index]==='.';
        const cell=document.createElement(white?'button':'div');
        cell.className='cell';cell.dataset.index=index;cell.setAttribute('role','gridcell');
        cell.setAttribute('aria-rowindex',r+1);cell.setAttribute('aria-colindex',c+1);
        cell.tabIndex=index===focusIndex?0:-1;
        if(white)cell.type='button';
        row.append(cell);
      }
      board.append(row);
    }
    fitBoard();
  }
  function fitBoard(){
    const space=$('board-space');
    const size=Math.max(112,Math.floor(Math.min(space.clientWidth,space.clientHeight)));
    space.parentElement.style.setProperty('--board-size',size+'px');
  }
  // Follow the engine's actual sight lines, including notes and stopping at walls.
  function illuminate(index){
    if(state().cells[index]!==E.LAMP || matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const w=level().w;
    for(const j of level().rays[index]){
      const distance=Math.abs(j-index);
      const steps=distance>=w?distance/w:distance;
      const square=board.querySelector(`[data-index="${j}"]`);
      if(!square.classList.contains('conflict')){
        square.animate?.([{filter:'brightness(1.22)'},{filter:'brightness(1)'}],{duration:350,delay:steps*45});
      }
    }
  }
  function setFocus(index,focus=true){
    focusIndex=index;
    board.querySelectorAll('.cell').forEach(cell=>{cell.tabIndex=Number(cell.dataset.index)===index?0:-1;});
    if(focus)board.querySelector(`[data-index="${index}"]`)?.focus({preventScroll:true});
  }
  function renderBoard(a,cells){
    const l=level(),s=state(),conflicts=new Set(a.conflicts),clues=new Map(a.clues.map(item=>[item.index,item]));
    board.querySelectorAll('.cell').forEach(cell=>{
      const index=Number(cell.dataset.index),kind=l.cells[index],value=cells[index];
      let words=[];const classes=['cell'];
      if(kind==='.'){
        if(a.lit[index])classes.push('lit');
        words.push(t(value===E.LAMP?'cellLamp':value===E.NOTE?'cellNote':'cellEmpty'));
        words.push(t(a.lit[index]?'cellLit':'cellDark'));
        if(value===E.LAMP)classes.push('lamp');
        else if(value===E.NOTE)classes.push('note');
        if(conflicts.has(index)){classes.push('conflict');words.push(t('cellConflict'));}
        if(index===hintedIndex)classes.push('hinted');
      }else{
        classes.push('wall');cell.textContent=kind==='#'?'':kind;
        const clue=clues.get(index);
        if(clue){
          if(clue.exact)classes.push('exact');if(clue.over)classes.push('over');
          words=[t('cellClue',{n:clue.target,count:clue.count})];
        }else words=[t('cellWall')];
      }
      const f=frame()||inspect;
      const turn=f?.orbits?.find(o=>o.handles.includes(index));
      if(turn) {
        classes.push(turn.dir>0?'orbit-cw':'orbit-ccw');
        words.push(t('orbit')+' '+(turn.dir>0?'↻':'↺'));
      }
      if(f?.group?.includes(index))classes.push('scope');
      if(f?.index===index)classes.push('source');
      if(f?.at?.includes(index))classes.push('deduced');
      if(f?.warning?.includes(index))classes.push('warning');
      if(!study&&s.trial&&s.trial.cells[index]!==value)classes.push('tentative');
      const from=f?.index??lastLight;
      if(index!==from&&l.rays[from]?.includes(index)&&(!study||study.replay&&cells[from]===E.LAMP)&&value===E.EMPTY){
        const vertical=from%l.w===index%l.w;
        classes.push('arrow',vertical?(index>from?'south':'north'):(index>from?'east':'west'));
      }
      if(hintedIndex===index||f?.at?.includes(index)||f?.index===index)words.push(t('focus'));
      cell.className=classes.join(' ');
      cell.setAttribute('aria-label',t('cell',{r:Math.floor(index/l.w)+1,c:index%l.w+1,state:words.join(', ')}));
      cell.tabIndex=index===focusIndex?0:-1;
    });
  }
  function renderClock(){
    const time=formatTime(state().seconds);$('elapsed').textContent=time;$('elapsed').setAttribute('aria-label',t('elapsed',{time}));
  }
  function renderLevels(){
    const list=$('level-list');list.replaceChildren();
    for(let chapter=0;chapter<10;chapter++){
      const heading=document.createElement('h3');heading.className='level-chapter';heading.textContent=t('chapter'+chapter);
      const count=document.createElement('small');
      count.textContent=levels.slice(chapter*6,chapter*6+6).filter(item=>progress.completed.includes(item.id)).length+'/6';
      heading.append(count);list.append(heading);
      const note=document.createElement('p');note.className='level-advice';
      note.textContent=t('chapterNote'+chapter);list.append(note);
      const group=document.createElement('div');group.className='level-grid';
      for(let n=chapter*6;n<chapter*6+6;n++){
        const button=document.createElement('button'),done=progress.completed.includes(levels[n].id);
        button.className='level-tile'+(done?' done':'')+(!progress.dailyMode&&n===progress.current?' current':'');
        button.textContent=String(n+1).padStart(2,'0');button.dataset.level=n;
        button.setAttribute('aria-label',t('levelChoice',{n:n+1,size:levels[n].w,status:t(done?'doneTag':'openTag')}));
        if(!progress.dailyMode&&n===progress.current)button.setAttribute('aria-current','true');group.append(button);
      }
      list.append(group);
    }
  }
  function renderWin(){
    const day=progress.dailyMode,all=!day&&progress.completed.length===levels.length,s=state();
    $('win-dialog').classList.toggle('complete',all);
    $('win-title').textContent=t(all?'allWinTitle':'winTitle');
    $('win-copy').textContent=day?today+' · '+t('dailyCount',{n:progress.dates.length}):t(all?'allWinBody':'winBody');
    $('win-stats').textContent=t('winStats',{moves:s.moves,hints:s.hints,time:formatTime(s.seconds)});
    $('win-replay').disabled=!s.history.length;
    $('next').textContent=t(day?'story':all?'chooseLevel':'next');
  }
  function describe(a){
    const s=state(),f=frame();
    if(study)return {text:(study.replay?t('replay'):t('hint'))+' '+(study.pos+1)+'/'+study.frames.length+' · '+t(f.key,f.key==='played'?{...f.values,kind:t(f.values.kind)}:f.values),type:f.dead?'error':''};
    if(inspect)return {...inspect,type:inspect.warning?.length?'error':''};
    if(s.trial&&a.solved)return {key:'trialSolved',type:'good'};
    if(a.solved)return {key:'solved',type:'good'};
    if(message?.type==='error')return message;
    if(a.conflicts.length)return {key:'conflict',values:{n:a.conflicts.length},type:'error'};
    if(a.clues.some(c=>c.over))return {key:'over',values:{n:a.clues.find(c=>c.over).target},type:'error'};
    if(s.trial&&(!message||message.key==='resumed'))return {key:'trialCopy'};
    if(message)return message;
    if(mode===RAY)return {key:'rayReady'};
    if(mode===E.NOTE)return {key:'noteReady'};
    if(!progress.dailyMode&&progress.current===0&&s.moves<3)return {key:'learn'+s.moves};
    return {key:!s.moves&&definition().chapter>=4?'chapterNote'+definition().chapter:'ready'};
  }
  function render(){
    const l=level(),s=state(),cells=frame()?.cells||s.cells,a=E.analyze(l,cells),day=progress.dailyMode;
    document.title=t('pageTitle');
    const label=day?today:t('level',{n:progress.current+1});
    $('level-label').textContent=label;
    $('levels').setAttribute('aria-label',t('levels')+' · '+label);
    $('daily').textContent=day?t('story'):t('daily')+(progress.dates.includes(today)?' ✓':'');
    const chapter=definition().chapter;
    document.body.style.setProperty('--scene',chapter%4);
    $('chapter-label').textContent=t(day?'daily':'chapter'+chapter);
    $('chapter-note').textContent=t('chapterNote'+chapter);
    $('light-fill').style.width=(a.litCount/a.whiteCount*100)+'%';
    $('light-count').textContent=t('lightCount',{lit:a.litCount,total:a.whiteCount});
    $('move-count').textContent=t('moves',{n:frame()?.moves??s.moves});
    $('progress-label').textContent=day?t('dailyCount',{n:progress.dates.length}):t('progress',{n:progress.completed.length});
    $('progress-fill').style.width=((day?progress.dates.includes(today)?1:0:progress.completed.length/levels.length)*100)+'%';
    $('undo').disabled=!s.history.length||!!s.trial&&s.moves<=s.trial.moves;
    $('replay').disabled=!s.history.length;
    $('trial').disabled=a.solved&&!s.trial;
    $('trial').classList.toggle('active',!!s.trial);
    $('trial-label').textContent=t(s.trial?'decide':'trial');
    $('trial-copy').textContent=t(a.solved?'trialSolved':'trialCopy');
    $('hint').disabled=a.solved;
    $('check').querySelector('span').textContent=t(a.solved?'results':'check');
    $('pause-stats').textContent=label+' · '+formatTime(s.seconds);
    for(const [id,value] of [['mode-lamp',E.LAMP],['mode-note',E.NOTE],['mode-ray',RAY]]){
      $(id).classList.toggle('selected',mode===value);$(id).setAttribute('aria-pressed',String(mode===value));
    }
    $('study').hidden=!study;
    board.classList.toggle('studying',!!study);
    if(study){
      $('prev-step').disabled=study.pos===0;
      $('next-step').disabled=study.pos===study.frames.length-1;
      $('step').max=study.frames.length-1;$('step').value=study.pos;
      $('apply').textContent=t(study.replay?'close':study.pos<study.frames.length-1?'conclusion':'apply');
      $('leave-study').textContent=t(study.replay?'fromStart':'cancel');
    }
    const feedback=describe(a);
    $('feedback').textContent=feedback.text||t(feedback.key,feedback.values);
    $('feedback').className='feedback '+(feedback.type||'');
    $('storage-notice').hidden=storageAvailable;
    renderBoard(a,cells);renderClock();renderWin();
  }
  function finish(){
    if(!analysis().solved){save();render();return;}
    if(state().trial){save();render();showDialog('trial-dialog');return;}
    if(progress.dailyMode){
      if(!progress.dates.includes(today))progress.dates.push(today);
    }else if(!progress.completed.includes(level().id))progress.completed.push(level().id);
    save();render();showDialog('win-dialog');
  }
  function move(next,index,hint=false){
    if(next===state())return;
    if(!state().moves) clockMark=performance.now();
    setState(next);resetView();setFocus(index,false);
    if(next.cells[index]===E.LAMP)lastLight=index;
    if(hint){
      hintedIndex=index;mode=E.LAMP;
      message={key:lastLight===null?'hintRemove':'hintPlace',values:{r:Math.floor(index/level().w)+1,c:index%level().w+1}};
    }
    finish();illuminate(index);
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
      $('swallow').animate?.([{transform:'translateY(0)'},{transform:'translateY(-5px) rotate(-8deg)'},{transform:'translateY(0)'}],{duration:360});
    }
  }
  function act(index,selectedMode=mode){
    if(study)return;
    setFocus(index,false);
    const turn=selectedMode===E.LAMP && inspect?.orbits?.find(o=>o.handles.includes(index));
    if(turn){
      move(E.revolve(level(),state(),inspect.index,index),turn.add[0]);
      return;
    }
    if(!level().rays[index]||selectedMode===RAY||analysis().solved){
      if(inspect?.index!==index){
        resetView();inspect=L.inspect(level(),state().cells,index);
        if(selectedMode===E.LAMP && !analysis().solved){
          inspect.orbits=E.orbits(level(),state().cells,index);
          if(inspect.orbits.length) inspect.key='orbitInfo';
        }
        render();return;
      }
      resetView();
      if(!level().rays[index]||analysis().solved){render();return;}
      selectedMode=E.LAMP;
    }
    move(E.toggle(level(),state(),index,selectedMode),index);
  }
  function undo(){
    if(study||$('undo').disabled)return;
    const next=E.undo(state());if(next===state())return;
    setState(next);resetView();message={key:'undone'};save();render();
  }
  function refreshDaily(){
    const date=L.dayKey();
    if(date===today)return;
    today=date;
    dailyDef=pool[L.dailyIndex(today,pool.length)];
    dailyLevel=E.parse(dailyDef.rows,today);
    progress.daily=E.restoreSession(dailyLevel,null);
  }
  window.BooplandDay?.onChange(()=>{
    if(!progress.dailyMode){refreshDaily();render();}
  });
  function switchLevel(index,day=false){
    if(!Number.isInteger(index)||!levels[index])return;
    resetClock();refreshDaily();progress.current=index;progress.dailyMode=day;resetView();mode=E.LAMP;
    if(storageAvailable){
      try{
        const latest=JSON.parse(saves.getItem(saveKey));
        const page=day ? latest?.daily : latest?.sessions?.[index];
        if(latest?.version===1 && page?.id===level().id)setState(E.restoreSession(level(),page));
      }catch{ /* Keep local lamps and notes when storage is unavailable. */ }
    }
    if(!day&&state().moves>0)message={key:'resumed',values:{n:index+1}};
    buildBoard();save();render();setFocus(level().white[0]);
  }
  function startStudy(proof){
    if(!proof)return;
    resetView();study={...proof,pos:0};render();$('step').focus();
  }
  function replay(){
    const snapshots=[...state().history,state()];
    const frames=snapshots.map(({cells,moves},n)=>{
      const i=n?cells.findIndex((x,j)=>x!==snapshots[n-1].cells[j]):-1;
      if(i<0)return {cells,moves,key:'moves',values:{n:moves}};
      const changed=level().white.filter(j=>cells[j]!==snapshots[n-1].cells[j]);
      if(changed.length>1)return {cells,moves,key:'orbit',at:changed};
      const key=['cellEmpty','cellLamp','cellNote'][cells[i]];
      return {cells,moves,index:i,at:[i],key:'played',values:{r:Math.floor(i/level().w)+1,c:i%level().w+1,kind:key}};
    });
    startStudy({frames,replay:true});
  }
  function seek(pos){study.pos=Math.max(0,Math.min(pos,study.frames.length-1));render();}
  function leaveStudy(){resetView();render();setFocus(focusIndex);}
  $('step').oninput=()=>seek(Number($('step').value));
  $('prev-step').onclick=()=>seek(study.pos-1);
  $('next-step').onclick=()=>seek(study.pos+1);
  $('leave-study').onclick=()=>study.replay?seek(0):leaveStudy();
  $('apply').onclick=()=>{
    if(study.replay){leaveStudy();return;}
    if(study.pos<study.frames.length-1){seek(study.frames.length-1);return;}
    const {index}=study;
    move(L.apply(level(),state(),study),index,true);
    if(!document.querySelector('dialog[open]'))setFocus(index);
  };
  $('hint').onclick=()=>startStudy(L.proof(level(),state(),definition().solution));
  $('replay').onclick=replay;
  $('win-replay').onclick=()=>{$('win-dialog').close();replay();};
  $('pause').onclick=()=>{render();showDialog('pause-dialog');};
  $('daily').onclick=()=>switchLevel(progress.current,!progress.dailyMode);
  $('trial').onclick=()=>{
    if(state().trial){showDialog('trial-dialog');return;}
    setState({...state(),trial:state()});resetView();message={key:'trialCopy'};save();render();
  };
  $('keep').onclick=()=>{
    $('trial-dialog').close();delete state().trial;resetView();finish();
  };
  $('discard').onclick=()=>{
    $('trial-dialog').close();
    const {trial,seconds,hints}=state();
    setState({...trial,seconds,hints});resetView();save();render();
  };

  board.addEventListener('click',event=>{
    const cell=event.target.closest('.cell');if(cell)act(Number(cell.dataset.index));
  });
  board.addEventListener('contextmenu',event=>{
    const cell=event.target.closest('.cell');if(!cell)return;event.preventDefault();act(Number(cell.dataset.index),E.NOTE);
  });
  board.addEventListener('focusin',event=>{const cell=event.target.closest('.cell');if(cell)setFocus(Number(cell.dataset.index),false);});
  board.addEventListener('keydown',event=>{
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    const l=level(),key=event.key.toLowerCase(),r=Math.floor(focusIndex/l.w),c=focusIndex%l.w;
    let next=focusIndex;
    if(key==='arrowleft')next=r*l.w+Math.max(0,c-1);
    else if(key==='arrowright')next=r*l.w+Math.min(l.w-1,c+1);
    else if(key==='arrowup')next=Math.max(0,r-1)*l.w+c;
    else if(key==='arrowdown')next=Math.min(l.h-1,r+1)*l.w+c;
    else if(key==='home')next=r*l.w;
    else if(key==='end')next=r*l.w+l.w-1;
    else if(key===' '||key==='enter'){event.preventDefault();if(!event.repeat)act(focusIndex);return;}
    else if(key==='n'||key==='l'){event.preventDefault();if(!event.repeat)act(focusIndex,key==='n'?E.NOTE:E.LAMP);return;}
    else if(key==='delete'||key==='backspace'){
      event.preventDefault();if(study||analysis().solved)return;
      const nextState=E.setCell(l,state(),focusIndex,E.EMPTY);
      move(nextState,focusIndex);return;
    }else return;
    event.preventDefault();setFocus(next);
  });
  document.addEventListener('keydown',event=>{
    if(!event.ctrlKey&&!event.altKey&&!event.metaKey&&event.key==='Escape'&&study&&!document.querySelector('dialog[open]'))leaveStudy();
    if(event.key.toLowerCase()==='z'&&!event.altKey&&!event.shiftKey&&!document.querySelector('dialog[open]')){event.preventDefault();if(!event.repeat)undo();}
  });
  for(const [id,m] of [['mode-lamp',E.LAMP],['mode-note',E.NOTE],['mode-ray',RAY]])$(id).onclick=()=>{mode=m;resetView();render();};
  $('undo').onclick=undo;
  $('check').addEventListener('click',()=>{
    const a=analysis();
    resetView();if(a.solved){finish();return;}
    const blocked=a.clues.find(c=>level().neighbors[c.index].filter(i=>level().rays[i]&&!a.lit[i]).length<c.target-c.count);
    if(a.conflicts.length)message={key:'conflict',values:{n:a.conflicts.length},type:'error'};
    else if(a.clues.some(c=>c.over))message={key:'over',values:{n:a.clues.find(c=>c.over).target},type:'error'};
    else if(blocked){
      inspect={key:'deadWall',index:blocked.index,warning:[blocked.index],values:{n:blocked.target},group:level().neighbors[blocked.index].filter(i=>level().rays[i])};
    }
    else if(a.dark.length)message={key:'dark',values:{n:a.dark.length},type:'error'};
    else message={key:'clues',values:{n:a.clues.filter(c=>!c.exact).length},type:'error'};
    render();
  });
  $('restart').addEventListener('click',()=>showDialog('restart-dialog'));
  $('confirm-restart').addEventListener('click',()=>{
    closeDialog($('restart-dialog'));resetClock();setState(E.restart(level()));resetView();mode=E.LAMP;message={key:'restarted'};
    save();render();setFocus(level().white[0]);
  });
  $('help').addEventListener('click',()=>showDialog('help-dialog'));
  $('levels').addEventListener('click',()=>{renderLevels();showDialog('levels-dialog');});
  $('level-list').addEventListener('click',event=>{
    const button=event.target.closest('[data-level]');if(!button)return;
    closeDialog($('levels-dialog'));switchLevel(Number(button.dataset.level));setFocus(level().white[0]);
  });
  document.querySelectorAll('[data-close]').forEach(button=>button.addEventListener('click',()=>closeDialog(button.closest('dialog'))));
  $('review').addEventListener('click',()=>{closeDialog($('win-dialog'));setFocus(focusIndex);});
  $('next').addEventListener('click',()=>{
    closeDialog($('win-dialog'));
    if(progress.dailyMode){switchLevel(progress.current);return;}
    if(progress.completed.length===levels.length){renderLevels();showDialog('levels-dialog');return;}
    let next=(progress.current+1)%levels.length;
    for(let tries=0;tries<levels.length && progress.completed.includes(levels[next].id);tries++)next=(next+1)%levels.length;
    switchLevel(next);setFocus(level().white[0]);
  });
  document.addEventListener('visibilitychange', () => { tickClock(); save(); });
  window.addEventListener('pagehide',save);
  window.addEventListener('boopland:languagechange',()=>{render();if($('levels-dialog').open)renderLevels();fitBoard();});
  window.addEventListener('resize',fitBoard);
  if(typeof ResizeObserver!=='undefined')new ResizeObserver(fitBoard).observe($('board-space'));
  // A timer may fire immediately after a cached page resumes. Count only
  // foreground time, carrying fractions so short pauses do not round up.
  let clockMark = document.hidden ? null : performance.now(), carryMs = 0;
  function resetClock() {
    clockMark = document.hidden ? null : performance.now();
    carryMs = 0;
  }
  function tickClock() {
    const now = performance.now(), delta = clockMark === null ? 0 : Math.max(0, now - clockMark);
    clockMark = document.hidden ? null : now;
    if (!delta || study || !state().moves || document.querySelector('dialog[open]') || analysis().solved) return;
    carryMs += delta;
    const seconds = Math.floor(carryMs / 1000);
    if (!seconds) return;
    carryMs -= seconds * 1000;
    state().seconds += seconds;
    renderClock();
    if (state().seconds % 5 < seconds) save();
  }
  document.addEventListener('close', e => {
    if (e.target.tagName === 'DIALOG') clockMark = document.hidden ? null : performance.now();
  }, true);
  setInterval(tickClock, 250);
  const tiles=new Image();tiles.src='art/tiles.webp';
  if(tiles.decode)window.BooplandLoader?.waitFor(tiles.decode());
  buildBoard();render();save();
})();
