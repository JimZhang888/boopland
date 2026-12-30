(() => {
'use strict';
const localStore = () => window.BooplandStorage ?? localStorage;
const E=TownEngine, I=BooplandI18n, $=id=>document.getElementById(id), t=(key,values)=>I.t('town.'+key,values), SAVE='boopland-town-overseer-v1' + PaperTrial.suffix, META='boopland-town-overseer-records-v1' + PaperTrial.suffix;
if(!window.BooplandProgress)return;
const storage=window.BooplandProgress();
let state, records=[],notice='',modal='',assigning=false,arranging=false,selected=-1,inspect=0,last=0,acc=0,saveClock=0,previousFocus;
try {const raw=storage.getItem(SAVE);state=raw?E.restore(raw):null;if(raw&&!state)notice='badSave';}catch{notice='noStorage';}
try {const metaRaw=localStore().getItem(META);try{const meta=JSON.parse(metaRaw||'[]');if(Array.isArray(meta))records=meta.filter(n=>Number.isInteger(n)&&n>=0&&n<=3);}catch{notice='badSave';}}catch{notice='noStorage';}
const build = scene => PaperTrial.active ? E.create(scene, PaperTrial.seed(scene), true) : E.create(scene);
let hasSave=!!state;if(!state)state=build(0);if(state.phase==='running')E.pause(state);
const tiles=[];for(let i=0;i<20;i++){const b=document.createElement('button');b.className='tile';b.dataset.index=i;b.innerHTML='<img alt="" draggable="false"><span class="tile-name"></span><span class="bonus" aria-hidden="true"></span><span class="blocked" aria-hidden="true"></span><span class="progress"></span>';$('board').append(b);tiles.push(b);}const gaze=document.createElement('div');gaze.id='gaze';$('board').append(gaze);
const pendingWins=new Set();
function save(passive=false){
 // Opening the scene picker alone must not create a default town.
 if(passive&&!hasSave)return;
 if(!passive)hasSave=true;
 try{
  if(passive&&!storage.canCheckpoint(SAVE))return;
  storage.setItem(SAVE,E.serialize(state));
  if(pendingWins.size)writeWins();
  if(notice==='noStorage'&&!pendingWins.size)notice='';
 }catch{notice='noStorage';}
}
function recordWin(){
 if(!records.includes(state.scene))records.push(state.scene);
 pendingWins.add(state.scene);
 writeWins();
}
function writeWins(){
 try{
  const raw=localStore().getItem(META);
  let previous;try{previous=JSON.parse(raw);}catch{}
  if(Array.isArray(previous))records=previous.filter(n=>Number.isInteger(n)&&n>=0&&n<=3);
  for(const scene of pendingWins)if(!records.includes(scene))records.push(scene);
  localStore().setItem(META,JSON.stringify(records));
  pendingWins.clear();
 }catch{notice='noStorage';}
}
function continueGame(){
 try{
  if(!storage.canCheckpoint(SAVE)){
   const latest=storage.getItem(SAVE);state=(latest&&E.restore(latest))||build(0);
   E.pause(state);selected=-1;arranging=false;acc=saveClock=0;inspect=0;
  }
 }catch{notice='noStorage';}
 closeDialog();showPhase();
}
function phaseLabel(){return state.phase==='running'?'runHint':state.phase==='reward'?'rewardHint':state.phase==='ready'?'readyHint':state.phase==='paused'?'paused':state.phase;}
const cells=tiles.map(b=>({
  button:b,img:b.querySelector('img'),name:b.querySelector('.tile-name'),
  bonus:b.querySelector('.bonus'),blocked:b.querySelector('.blocked'),progress:b.querySelector('.progress')
}));
const enemies=new Map();
function write(node,value){
  if(node.textContent!==String(value))node.textContent=value;
}
function renderBoard(){
  for(const [i,cell] of cells.entries()){
    const b=cell.button,tile=state.tiles[i],on=E.active(state,i);
    const blocked=on&&tile.type!=='park'&&!E.possible(state,tile.type);
    const adj=E.adjacent(state,i);
    const post=state.post===i, off=E.inFrame(state,i)&&!on;
    const key=[I.language,tile.type,post,off,on,blocked,adj,selected===i].join('/');
    if(cell.key!==key){
      cell.key=key;
      b.className='tile '+tile.type+(on?' active':'')+(selected===i?' selected':'')+(post?' post':'')+(off?' off-duty':'');
      if(b.dataset.type!==tile.type){cell.img.src=tile.type+'.webp';b.dataset.type=tile.type;}
      const name=t(tile.type);
      write(cell.name,name);
      write(cell.bonus,adj?'+':'');
      write(cell.blocked,blocked?'·':'');
      b.setAttribute('aria-label',t('cellLabel',{row:Math.floor(i/5)+1,col:i%5+1,name,state:t(post?'posted':on?(blocked?'waiting':'active'):'idle')}));
      b.setAttribute('aria-pressed',String(on));
    }
    const fraction=tile.progress/E.period(state,i);
    if(cell.fraction!==fraction){
      cell.fraction=fraction;
      cell.progress.style.width=(fraction*90)+'%';
    }
  }
}
function renderEnemies(){
  for(const [enemy,node] of enemies){
    if(!state.enemies.includes(enemy)){node.remove();enemies.delete(enemy);}
  }
  for(const e of state.enemies){
    let node=enemies.get(e);
    if(!node){
      node=el('span',({scout:'♟',runner:'♧',brute:'⬟',ram:'▰'})[e.type],
        'enemy'+(['ram','brute'].includes(e.type)?' heavy':''));
      node.append(el('small'));
      $('trail').append(node);
      enemies.set(e,node);
    }
    node.style.left=(e.pos*86+7)+'%';
    node.lastElementChild.style.width=20*e.hp/e.maxHp+'px';
  }
}
function render(){
  if(document.title!==t('title'))document.title=t('title');
  write($('scene-label'),t('scene'+state.scene));
  write($('objective'),t('objective',{waves:E.SCENARIOS[state.scene].waves}));
  for(const k of ['food','wood','tools','guards'])write($(k),state.resources[k]);
  write($('wall'),Math.ceil(state.wall)+'/'+state.maxWall);
  write($('wave'),t(state.clock>0?'wait':'wave',{wave:state.wave,total:E.SCENARIOS[state.scene].waves,seconds:Math.ceil(state.clock),left:E.totalEnemies(state)-state.spawned+state.enemies.length}));
  renderBoard();
  renderEnemies();
  const tile=state.tiles[inspect];
  write($('selected-info'),t('tileStatus',{name:t(tile.type),info:t(tile.type+'Info'),bonus:E.adjacent(state,inspect)?t('bonus'):''}));
  const running=state.phase==='running', posted=Number.isInteger(state.post);
  write($('status'),notice?t(notice):assigning?t('postHint'):posted?t('postRule'):arranging?(selected<0?t('swapHint',{n:state.swaps}):t('swapSelected',{name:t(state.tiles[selected].type)})):t(phaseLabel()));
  write($('pause'),t(state.phase==='paused'?'resume':'pause'));
  $('pause').disabled=!['running','paused'].includes(state.phase)||!!modal;
  write($('action'),t(state.phase==='running'?'pause':state.phase==='paused'?'resume':state.phase==='ready'?'start':state.phase==='reward'?'reward':'menu'));
  write($('swap'),running?t(posted?'release':assigning?'cancel':'post'):arranging?t('cancel'):t('arrange')+' ('+state.swaps+')');
  const disabled=!running&&(!['ready','reward'].includes(state.phase)||state.swaps<1);
  if($('swap').disabled!==disabled)$('swap').disabled=disabled;
  // Read the four bounds together, before changing the highlight.
  const a=tiles[state.gaze.y*5+state.gaze.x],z=tiles[(state.gaze.y+1)*5+state.gaze.x+state.gaze.w-1];
  const left=a.offsetLeft,top=a.offsetTop,right=z.offsetLeft+z.offsetWidth,bottom=z.offsetTop+z.offsetHeight;
  gaze.style.left=(left-2)+'px';gaze.style.top=(top-2)+'px';
  gaze.style.width=(right-left+4)+'px';gaze.style.height=(bottom-top+4)+'px';
}
function resize(){const r=document.querySelector('.board-space').getBoundingClientRect(),small=matchMedia('(max-height:460px) and (min-width:480px)').matches;const width=Math.max(120,Math.min(r.width-(small?60:0),r.height*5/4,610));$('board').style.width=width+'px';$('board').style.height=(width*4/5)+'px';render();}
new ResizeObserver(resize).observe(document.querySelector('.board-space'));
function el(tag,text,cls){const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;}
function btn(text,fn,primary=false){const b=el('button',text,primary?'primary':'');b.addEventListener('click',fn);return b;}
function paragraph(key,values){$('dialog-body').append(el('p',t(key,values)));}
function closeDialog(){modal='';schedule();$('overlay').hidden=true;render();if(previousFocus?.isConnected)previousFocus.focus();}
function openDialog(kind){assigning=false;previousFocus=document.activeElement;modal=kind;$('overlay').hidden=false;$('dialog-body').replaceChildren();$('dialog-actions').replaceChildren();$('close').hidden=['reward','result'].includes(kind);$('dialog-title').textContent=t(({menu:'select',help:'guideTitle',paused:'paused',reward:'reward',result:state.phase,restart:'restartTitle'})[kind]);
 if(kind==='menu'){
   paragraph('intro');const list=el('div','','scene-list');for(let i=0;i<4;i++){const b=btn('',()=>newGame(i));b.className='scene-card';b.append(el('strong',t('scene'+i)),el('span',t('desc'+i)));if(records.includes(i))b.append(el('em','✓ '+t('cleared')));b.dataset.scene=i;list.append(b);}$('dialog-body').append(list);if(notice)paragraph(notice);if(hasSave||state.time>0)$('dialog-actions').append(btn(t('continue'),continueGame,true));
 }else if(kind==='help'){$('dialog-body').scrollTop=0;
   PaperTrial.mount($('dialog-body'),'town');GamePace.mount($('dialog-body'));paragraph('watchGuide');paragraph('postHint');paragraph('postRule');paragraph('chainText');const grid=el('div','','guide-grid');for(const type of E.TYPES.filter(x=>x!=='park'))grid.append(el('p',t(type)+' — '+t(type+'Info')));$('dialog-body').append(grid);paragraph('adjacency');paragraph('enemyGuide');paragraph('saveGuide');paragraph('controls');$('dialog-actions').append(btn(t('close'),()=>{closeDialog();if(state.phase==='paused')openDialog('paused');},true));
 }else if(kind==='paused'){
   GamePace.mount($('dialog-body'));paragraph('pausedText');if(notice)paragraph(notice);$('dialog-actions').append(btn(t('resume'),()=>{closeDialog();E.resume(state);last=performance.now();save();render();},true),btn(t('menu'),()=>openDialog('menu')));
 }else if(kind==='reward'){
   paragraph('chooseText');const choices=el('div','','upgrade-list');for(const key of state.offers){const b=btn('',()=>{E.choose(state,key);arranging=false;selected=-1;closeDialog();save();render();});b.dataset.upgrade=key;b.append(el('strong',t(key)),el('span',t(key+'Info')));choices.append(b);}$('dialog-body').append(choices);
 }else if(kind==='result'){
   $('dialog-body').append(el('p',t('stats',{waves:state.completed,kills:state.kills,time:Math.floor(state.time/60)+':'+String(Math.floor(state.time%60)).padStart(2,'0')}),'result-stats'));paragraph(state.phase==='won'?'wonText':'lostText');if(state.phase==='won'&&state.scene<2)$('dialog-actions').append(btn(t('next'),()=>newGame(state.scene+1),true));$('dialog-actions').append(btn(t('restart'),()=>newGame(state.scene),state.phase!=='won'),btn(t('menu'),()=>openDialog('menu')));
 }else if(kind==='restart'){
   paragraph('restartText');$('dialog-actions').append(btn(t('cancel'),()=>{closeDialog();showPhase();}),btn(t('newRun'),()=>newGame(state.scene),true));
 }
 render();requestAnimationFrame(()=>($('dialog-actions').querySelector('button')||$('dialog-body').querySelector('button')||$('close')).focus());
}
function showPhase(){if(state.phase==='reward')openDialog('reward');else if(['won','lost'].includes(state.phase))openDialog('result');else if(state.phase==='paused')openDialog('paused');}
function newGame(scene){state=build(scene);acc=saveClock=0;notice=notice==='noStorage'?notice:'';arranging=false;selected=-1;inspect=0;closeDialog();save();render();$('action').focus({preventScroll:true});}
function pause(){if(E.pause(state)){save();openDialog('paused');}}
function action(){if(state.phase==='running')pause();else if(state.phase==='paused'){E.resume(state);closeDialog();last=performance.now();save();render();}else if(state.phase==='ready'){arranging=false;selected=-1;E.start(state);last=performance.now();schedule();save();render();}else if(state.phase==='reward')openDialog('reward');else openDialog('menu');}
$('action').onclick=action;$('pause').onclick=action;
$('help').onclick=()=>{E.pause(state);save(true);openDialog('help');};$('restart').onclick=()=>{E.pause(state);save(true);openDialog('restart');};
$('swap').onclick=()=>{
  if(state.phase==='running'){
    if(Number.isInteger(state.post)){E.assign(state,null);save();}
    else assigning=!assigning;
  } else {arranging=!arranging;selected=-1;}
  render();
};
$('close').onclick=()=>{const was=modal;closeDialog();if(was==='help'||was==='restart'||was==='menu')showPhase();};
function selectTile(i){inspect=i;
 if(assigning){
   if(E.assign(state,i)){assigning=false;save();}
   render();return;
 }
 if(arranging){if(selected<0)selected=i;else{E.swap(state,selected,i);selected=-1;if(state.swaps===0)arranging=false;}save();}else E.focus(state,i%5,Math.floor(i/5));render();}
let dragging=false,lastTile=-1;
$('board').addEventListener('pointerdown',e=>{const b=e.target.closest('.tile');if(!b)return;e.preventDefault();b.focus({preventScroll:true});dragging=!arranging&&!assigning;lastTile=Number(b.dataset.index);selectTile(lastTile);});
$('board').addEventListener('pointermove',e=>{if(!dragging||!e.buttons)return;const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('.tile');if(b&&Number(b.dataset.index)!==lastTile){lastTile=Number(b.dataset.index);selectTile(lastTile);}});
function finishDrag(){if(dragging){dragging=false;save();}}
window.addEventListener('pointerup',finishDrag);window.addEventListener('pointercancel',finishDrag);
// Keyboard-activated native tile buttons have no pointerdown.
$('board').addEventListener('click',e=>{if(e.detail===0){const b=e.target.closest('.tile');if(b)selectTile(Number(b.dataset.index));}});
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
 if(modal){if(!e.repeat&&e.key==='Escape'&&!$('close').hidden){e.preventDefault();$('close').click();}if(e.key==='Tab'){const list=[...document.querySelectorAll('.dialog button:not([hidden]):not(:disabled),.game-pace select')];const first=list[0],last=list.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}}return;}
 if(e.code==='KeyG'&&state.phase==='running'){e.preventDefault();if(!e.repeat)$('swap').click();return;}
 const map={ArrowLeft:[-1,0],a:[-1,0],ArrowRight:[1,0],d:[1,0],ArrowUp:[0,-1],w:[0,-1],ArrowDown:[0,1],s:[0,1]};if(map[e.key]){e.preventDefault();const [x,y]=map[e.key];E.focus(state,state.gaze.x+x,state.gaze.y+y);render();save();}else if(e.code==='Space'&&e.target.tagName!=='BUTTON'&&e.target.tagName!=='A'){e.preventDefault();if(!e.repeat)action();}else if(e.key.toLowerCase()==='p'){e.preventDefault();if(!e.repeat&&['running','paused'].includes(state.phase))action();}
});
function backgroundPause(){finishDrag();if(E.pause(state)){save(true);openDialog('paused');}last=0;acc=0;}
document.addEventListener('visibilitychange',()=>{if(document.hidden)backgroundPause();});window.addEventListener('blur',backgroundPause);window.addEventListener('pagehide',event=>{if(event.persisted)backgroundPause();else E.pause(state);save(true);});
window.addEventListener('boopland:languagechange',()=>{render();if(modal)openDialog(modal);});
let scheduled = false;
function schedule() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(frame);
}
function frame(now){
  scheduled = false;
  if(!last)last=now;
  const elapsed=Math.min(.1,Math.max(0,(now-last)/1000));
  last=now;
  if(state.phase==='running'&&!modal){
    acc+=elapsed * GamePace.rate;
    if(acc>=.1){
      while(acc>=.1&&state.phase==='running'){E.step(state,.1);acc-=.1;}
      render();
    }
    saveClock+=elapsed;
    if(saveClock>=1){saveClock=0;save(true);}
    if(state.phase!=='running'){
      if(state.phase==='won')PaperTrial.win();
      if(state.phase==='won')recordWin();
      save(true);showPhase();
    }
  }
  if (state.phase==='running'&&!modal) schedule();
}
window.TownGame=Object.freeze({snapshot:()=>JSON.parse(E.serialize(state)),records:()=>[...records]});
render();resize();if(hasSave)showPhase();else openDialog('menu');schedule();
})();
