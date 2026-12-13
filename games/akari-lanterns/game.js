(() => {
  'use strict';
  const E=window.AkariEngine, I=window.BooplandI18n;
  const t=(key,values)=>I.t('akari.'+key,values);
  const $=id=>document.getElementById(id);
  const definitions=window.AkariLevels;
  const levels=definitions.map(item=>E.parse(item.rows,item.id));
  const saveKey='boopland-akari-lanterns-v1';
  let stored=null,storageAvailable=true;
  try {stored=localStorage.getItem(saveKey);} catch {storageAvailable=false;}
  const progress=E.restoreProgress(levels,stored);
  let mode=E.LAMP,focusIndex=0,hintedIndex=null;
  let message=progress.sessions[progress.current].moves>0 ? {key:'resumed',values:{n:progress.current+1}} : null;
  const board=$('board');
  function level(){return levels[progress.current];}
  function state(){return progress.sessions[progress.current];}
  function analysis(){return E.analyze(level(),state().cells);}
  function formatTime(seconds){return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');}
  function save(){
    try {localStorage.setItem(saveKey,JSON.stringify(progress));storageAvailable=true;}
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
  function renderBoard(a){
    const l=level(),s=state(),conflicts=new Set(a.conflicts),clues=new Map(a.clues.map(item=>[item.index,item]));
    board.querySelectorAll('.cell').forEach(cell=>{
      const index=Number(cell.dataset.index),kind=l.cells[index],value=s.cells[index];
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
    for(let chapter=0;chapter<4;chapter++){
      const heading=document.createElement('h3');heading.className='level-chapter';heading.textContent=t('chapter'+chapter);list.append(heading);
      const group=document.createElement('div');group.className='level-grid';
      for(let n=chapter*6;n<chapter*6+6;n++){
        const button=document.createElement('button'),done=progress.completed.includes(levels[n].id);
        button.className='level-tile'+(done?' done':'')+(n===progress.current?' current':'');
        button.textContent=String(n+1).padStart(2,'0');button.dataset.level=n;
        button.setAttribute('aria-label',t('levelChoice',{n:n+1,size:levels[n].w,status:t(done?'doneTag':'openTag')}));
        if(n===progress.current)button.setAttribute('aria-current','true');group.append(button);
      }
      list.append(group);
    }
  }
  function renderWin(){
    const all=progress.completed.length===levels.length,s=state();
    $('win-dialog').classList.toggle('complete',all);
    $('win-title').textContent=t(all?'allWinTitle':'winTitle');$('win-copy').textContent=t(all?'allWinBody':'winBody');
    $('win-stats').textContent=t('winStats',{moves:s.moves,hints:s.hints,time:formatTime(s.seconds)});
    $('next').textContent=t(all?'chooseLevel':'next');
  }
  function render(){
    const l=level(),s=state(),a=analysis();
    document.title=t('pageTitle');
    $('level-label').textContent=t('level',{n:progress.current+1});$('levels').setAttribute('aria-label',t('levels')+' · '+t('level',{n:progress.current+1}));
    const chapter=definitions[progress.current].chapter;
    document.body.style.setProperty('--scene',chapter);
    $('chapter-label').textContent=t('chapter'+chapter);
    $('chapter-note').textContent=t('chapterNote'+chapter);
    $('light-fill').style.width=(a.litCount/a.whiteCount*100)+'%';
    $('light-count').textContent=t('lightCount',{lit:a.litCount,total:a.whiteCount});$('move-count').textContent=t('moves',{n:s.moves});
    $('progress-label').textContent=t('progress',{n:progress.completed.length});$('progress-fill').style.width=(progress.completed.length/levels.length*100)+'%';
    $('undo').disabled=!s.history.length;$('hint').disabled=a.solved;
    for(const [id,value] of [['mode-lamp',E.LAMP],['mode-note',E.NOTE]]){
      $(id).classList.toggle('selected',mode===value);$(id).setAttribute('aria-pressed',String(mode===value));
    }
    let feedback=message;
    if(a.solved)feedback={key:'solved',type:'good'};
    else if(!feedback && a.conflicts.length)feedback={key:'conflict',values:{n:a.conflicts.length},type:'error'};
    else if(!feedback && a.clues.some(c=>c.over))feedback={key:'over',values:{n:a.clues.find(c=>c.over).target},type:'error'};
    else if(!feedback)feedback={key:mode===E.NOTE?'noteReady':'ready'};
    $('feedback').textContent=t(feedback.key,feedback.values);$('feedback').className='feedback '+(feedback.type||'');
    $('storage-notice').hidden=storageAvailable;
    renderBoard(a);renderClock();renderLevels();renderWin();
  }
  function finishIfSolved(wasSolved){
    if(!analysis().solved||wasSolved)return;
    if(!progress.completed.includes(level().id))progress.completed.push(level().id);
    save();render();showDialog('win-dialog');
  }
  function act(index,selectedMode=mode){
    if(analysis().solved)return;
    const next=E.toggle(level(),state(),index,selectedMode);
    if(next===state())return;
    progress.sessions[progress.current]=next;hintedIndex=null;message=null;setFocus(index,false);
    save();render();illuminate(index);finishIfSolved(false);
  }
  function undo(){
    const next=E.undo(state());if(next===state())return;
    progress.sessions[progress.current]=next;hintedIndex=null;message={key:'undone'};save();render();
  }
  function switchLevel(index){
    if(!Number.isInteger(index)||!levels[index])return;
    save();progress.current=index;hintedIndex=null;mode=E.LAMP;
    message=state().moves>0?{key:'resumed',values:{n:index+1}}:null;
    buildBoard();save();render();
  }
  board.addEventListener('click',event=>{
    const cell=event.target.closest('.cell');if(cell)act(Number(cell.dataset.index));
  });
  board.addEventListener('contextmenu',event=>{
    const cell=event.target.closest('.cell');if(!cell)return;event.preventDefault();act(Number(cell.dataset.index),E.NOTE);
  });
  board.addEventListener('focusin',event=>{const cell=event.target.closest('.cell');if(cell)setFocus(Number(cell.dataset.index),false);});
  board.addEventListener('keydown',event=>{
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
      event.preventDefault();if(analysis().solved)return;
      const nextState=E.setCell(l,state(),focusIndex,E.EMPTY);
      if(nextState!==state()){progress.sessions[progress.current]=nextState;message=null;hintedIndex=null;save();render();}return;
    }else return;
    event.preventDefault();setFocus(next);
  });
  document.addEventListener('keydown',event=>{
    if(event.key.toLowerCase()==='z'&&!event.altKey&&!event.metaKey&&!document.querySelector('dialog[open]')){event.preventDefault();if(!event.repeat)undo();}
  });
  $('mode-lamp').addEventListener('click',()=>{mode=E.LAMP;render();});
  $('mode-note').addEventListener('click',()=>{mode=E.NOTE;render();});
  $('undo').addEventListener('click',undo);
  $('hint').addEventListener('click',()=>{
    const result=E.hint(level(),state(),definitions[progress.current].solution);
    if(result.index===null)return;
    progress.sessions[progress.current]=result.state;hintedIndex=result.index;
    message={key:result.kind==='place'?'hintPlace':'hintRemove',values:{r:Math.floor(result.index/level().w)+1,c:result.index%level().w+1}};
    save();render();illuminate(result.index);finishIfSolved(false);
  });
  $('check').addEventListener('click',()=>{
    const a=analysis();
    if(a.solved){renderWin();showDialog('win-dialog');return;}
    if(a.conflicts.length)message={key:'conflict',values:{n:a.conflicts.length},type:'error'};
    else if(a.clues.some(c=>c.over))message={key:'over',values:{n:a.clues.find(c=>c.over).target},type:'error'};
    else if(a.dark.length)message={key:'dark',values:{n:a.dark.length},type:'error'};
    else message={key:'clues',values:{n:a.clues.filter(c=>!c.exact).length},type:'error'};
    render();
  });
  $('restart').addEventListener('click',()=>showDialog('restart-dialog'));
  $('confirm-restart').addEventListener('click',()=>{
    closeDialog($('restart-dialog'));progress.sessions[progress.current]=E.restart(level());hintedIndex=null;message={key:'restarted'};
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
    if(progress.completed.length===levels.length){renderLevels();showDialog('levels-dialog');return;}
    let next=(progress.current+1)%levels.length;
    for(let tries=0;tries<levels.length && progress.completed.includes(levels[next].id);tries++)next=(next+1)%levels.length;
    switchLevel(next);setFocus(level().white[0]);
  });
  document.addEventListener('visibilitychange',save);
  window.addEventListener('pagehide',save);
  window.addEventListener('boopland:languagechange',()=>{render();fitBoard();});
  window.addEventListener('resize',fitBoard);
  if(typeof ResizeObserver!=='undefined')new ResizeObserver(fitBoard).observe($('board-space'));
  setInterval(()=>{
    if(document.hidden||document.querySelector('dialog[open]')||!state().moves||analysis().solved)return;
    state().seconds++;renderClock();if(state().seconds%5===0)save();
  },1000);
  buildBoard();render();save();
})();
