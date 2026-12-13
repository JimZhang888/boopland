(() => {
'use strict';
const E=TownEngine, I=BooplandI18n, $=id=>document.getElementById(id), t=(key,values)=>I.t('town.'+key,values), SAVE='boopland-town-overseer-v1', META='boopland-town-overseer-records-v1';
let state, records=[],notice='',modal='',arranging=false,selected=-1,inspect=0,last=0,acc=0,saveClock=0,previousFocus;
try {const raw=localStorage.getItem(SAVE);state=raw?E.restore(raw):null;if(raw&&!state)notice='badSave';const metaRaw=localStorage.getItem(META);try{const meta=JSON.parse(metaRaw||'[]');if(Array.isArray(meta))records=meta.filter(n=>Number.isInteger(n)&&n>=0&&n<=3);}catch{notice='badSave';}}catch{notice='noStorage';}
const hasSave=!!state;if(!state)state=E.create();if(state.phase==='running')E.pause(state);
const drawings={
farm:'<path fill="#e6dfb0" d="M9 38 17 18 37 20 44 40Z"/><path d="m9 38 35 2M14 32l26 2M17 27l21 2M23 36V13m0 9-6-6m6 2 6-6M33 36V16m0 8 6-6"/>',
saw:'<path fill="#cfddc4" d="m18 8-10 17h6L7 35h23l-7-10h6Z"/><path d="M18 33v10m-9 1h19"/><path fill="#d9c7a9" d="m30 33 9-7 9 7-9 9Z"/><path d="m31 35 9-7m-6 10 9-7"/>',
workshop:'<path fill="#d9d5c3" d="M10 23h33v20H10z"/><path fill="#bbcbd0" d="m7 23 19-13 20 13ZM33 15V8h6v12"/><path d="M16 43V30h10v13m7-13h6v6h-6Z"/>',
camp:`<g stroke="#855733" stroke-width="1.25">
  <path fill="#b87944" d="M6 40L18 13l19 2 11 25-24 5Z"/>
  <path fill="#e9b967" d="M18 13l18 2q2 14 11 24l-18 3Z"/>
  <path fill="#ffdf9b" d="M3 41q10-15 15-28 6 15 14 31Z"/>
  <path fill="#83533b" d="M10 41l8-19 7 21Z"/>
  <path fill="#e78a57" d="M18 14V3l12 4-12 3"/>
  <path d="M18 23l-1 19m10-24 9 21m-5-21 8 17m2-8 8 14M9 30L3 43" stroke="#a47046" stroke-width=".8"/>
  <path d="M22 18l10 21m-16-18L8 38m22-11 4 9" stroke="#fff5c6"/>
</g>`,
tower:`<g stroke="#84573b" stroke-width="1.15">
  <path fill="#d6aa7a" d="M16 23h20l4 22H12Z"/>
  <path fill="#f8d9a4" d="M14 15h24v13H14z"/>
  <path fill="#694b36" d="M17 18h18v7H17ZM22 45V35q4-5 8 0v10Z"/>
  <path fill="#ca704c" d="M8 17L26 5l18 12-7 1H14Z"/>
  <path d="M24 8l-6 7m10-6 6 7m-12 3v6m8-5v5M14 31h23m-22 6h5m13 4h5" stroke="#ffe0a3"/>
  <path d="M10 25h32v3H10Z" fill="#b58159"/>
</g>`,
repair:`<g stroke="#825637" stroke-width="1.2">
  <path fill="#edd2a1" d="M8 21L26 7l19 15v21H8Z"/>
  <path fill="#b67851" d="M36 14V6h6v12Z"/>
  <path fill="#92a985" d="M3 22L24 5h4l21 17-4 3-19-14L7 25Z"/>
  <path d="M11 42h30M12 25v13m29-13v14" stroke="#bc8b53" stroke-width="2"/>
  <path d="M23 20h6v7h7v6h-7v6h-6v-6h-7v-6h7Z" fill="#c47152"/>
  <path d="M7 22L25 8m11 8 5 4M25 22v7h-7" stroke="#fff4c2"/>
</g>`,
park:'<path fill="#d9e2ca" d="M15 40c-8-3-8-13 0-15-2-12 16-17 21-4 13 0 13 18 0 20Z"/><path d="M26 46V26m0 7-8-5m8 10 9-6m-19 15h21"/>'
};
const buildingInk={
 farm:'M19 30l2 3m4-3 2 4m4-3 2 4m-22 3 7 .5',
 saw:'M13 24l6-4m-5 11 8-4m11 11 4-2m2-1 4-2',
 workshop:'M13 26h8m-8 3 2 1m10-3 10-1M12 39h4m13 1 10-1',
 camp:'M9 40l7-.2m4-6 4 .6m13 4h6m-10-17 5 2',
 tower:'M17 30h4m13-1h4m-21 6 5-.6m12 1h5M17 16l22 1',
 repair:'M13 26h8m10-.5 7 .5M13 37h6m14 .4 8-.4',
 park:'M14 31l5 2m-3 2 4 1m9-13 4-3m0 9 5-3'
};
const tiles=[];for(let i=0;i<20;i++){const b=document.createElement('button');b.className='tile';b.dataset.index=i;b.innerHTML='<svg viewBox="0 0 52 52" aria-hidden="true"></svg><span class="tile-name"></span><span class="bonus" aria-hidden="true"></span><span class="blocked" aria-hidden="true"></span><span class="progress"></span>';$('board').append(b);tiles.push(b);}const gaze=document.createElement('div');gaze.id='gaze';$('board').append(gaze);
function save(){try{localStorage.setItem(SAVE,E.serialize(state));localStorage.setItem(META,JSON.stringify(records));}catch{notice='noStorage';}}
function phaseLabel(){return state.phase==='running'?'runHint':state.phase==='reward'?'rewardHint':state.phase==='ready'?'readyHint':state.phase==='paused'?'paused':state.phase;}
function render(){
 document.title=t('title');$('scene-label').textContent=t('scene'+state.scene);$('objective').textContent=t('objective',{waves:E.SCENARIOS[state.scene].waves});
 for(const k of ['food','wood','tools','guards'])$(k).textContent=state.resources[k];$('wall').textContent=Math.ceil(state.wall)+'/'+state.maxWall;
 $('wave').textContent=t(state.clock>0?'wait':'wave',{wave:state.wave,total:E.SCENARIOS[state.scene].waves,seconds:Math.ceil(state.clock),left:E.totalEnemies(state)-state.spawned+state.enemies.length});
 for(let i=0;i<20;i++){const b=tiles[i],tile=state.tiles[i],on=E.active(state,i),blocked=on&&!E.possible(state,tile.type)&&tile.type!=='park',adj=E.adjacent(state,i);b.className='tile '+tile.type+(on?' active':'')+(selected===i?' selected':'');if(b.dataset.type!==tile.type){b.querySelector('svg').innerHTML='<ellipse cx="26" cy="44" rx="20" ry="3.2" fill="#9f93712e" stroke="none"/>'+drawings[tile.type]+'<path d="'+buildingInk[tile.type]+'" fill="none" stroke="#83795d" stroke-width=".7" stroke-linecap="round" opacity=".68"/>';b.dataset.type=tile.type;}b.querySelector('.tile-name').textContent=t(tile.type);b.querySelector('.bonus').textContent=adj?'+':'';b.querySelector('.blocked').textContent=blocked?'·':'';b.querySelector('.progress').style.width=(tile.progress/E.period(state,i)*90)+'%';b.setAttribute('aria-label',t('cellLabel',{row:Math.floor(i/5)+1,col:i%5+1,name:t(tile.type),state:t(on?(blocked?'waiting':'active'):'idle')}));b.setAttribute('aria-pressed',on?'true':'false');}
 const a=tiles[state.gaze.y*5+state.gaze.x],z=tiles[(state.gaze.y+1)*5+state.gaze.x+state.gaze.w-1];gaze.style.left=(a.offsetLeft-2)+'px';gaze.style.top=(a.offsetTop-2)+'px';gaze.style.width=(z.offsetLeft+z.offsetWidth-a.offsetLeft+4)+'px';gaze.style.height=(z.offsetTop+z.offsetHeight-a.offsetTop+4)+'px';
 $('trail').replaceChildren();for(const e of state.enemies){const el=document.createElement('span');el.className='enemy'+(['ram','brute'].includes(e.type)?' heavy':'');el.style.left=(e.pos*86+7)+'%';el.textContent=({scout:'♟',runner:'♧',brute:'⬟',ram:'▰'})[e.type];const h=document.createElement('small');h.style.width=20*e.hp/e.maxHp+'px';el.append(h);$('trail').append(el);}
 const tile=state.tiles[inspect];$('selected-info').textContent=t('tileStatus',{name:t(tile.type),info:t(tile.type+'Info'),bonus:E.adjacent(state,inspect)?t('bonus'):''});
 $('status').textContent=notice?t(notice):arranging?(selected<0?t('swapHint',{n:state.swaps}):t('swapSelected',{name:t(state.tiles[selected].type)})):t(phaseLabel());
 $('pause').textContent=t(state.phase==='paused'?'resume':'pause');$('pause').disabled=!['running','paused'].includes(state.phase)||!!modal;
 $('action').textContent=t(state.phase==='running'?'pause':state.phase==='paused'?'resume':state.phase==='ready'?'start':state.phase==='reward'?'reward':'menu');
 $('swap').textContent=arranging?t('cancel'):t('arrange')+' ('+state.swaps+')';$('swap').disabled=!['ready','reward'].includes(state.phase)||state.swaps<1;
}
function resize(){const r=document.querySelector('.board-space').getBoundingClientRect(),small=matchMedia('(max-height:460px) and (min-width:480px)').matches;const width=Math.max(120,Math.min(r.width-(small?60:0),r.height*5/4,610));$('board').style.width=width+'px';$('board').style.height=(width*4/5)+'px';render();}
new ResizeObserver(resize).observe(document.querySelector('.board-space'));
function el(tag,text,cls){const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;}
function btn(text,fn,primary=false){const b=el('button',text,primary?'primary':'');b.addEventListener('click',fn);return b;}
function paragraph(key,values){$('dialog-body').append(el('p',t(key,values)));}
function closeDialog(){modal='';$('overlay').hidden=true;render();if(previousFocus?.isConnected)previousFocus.focus();}
function openDialog(kind){previousFocus=document.activeElement;modal=kind;$('overlay').hidden=false;$('dialog-body').replaceChildren();$('dialog-actions').replaceChildren();$('close').hidden=['reward','result'].includes(kind);$('dialog-title').textContent=t(({menu:'select',help:'guideTitle',paused:'paused',reward:'reward',result:state.phase,restart:'restartTitle'})[kind]);
 if(kind==='menu'){
   paragraph('intro');const list=el('div','','scene-list');for(let i=0;i<4;i++){const b=btn('',()=>newGame(i));b.className='scene-card';b.append(el('strong',t('scene'+i)),el('span',t('desc'+i)));if(records.includes(i))b.append(el('em','✓ '+t('cleared')));b.dataset.scene=i;list.append(b);}$('dialog-body').append(list);if(notice)paragraph(notice);if(hasSave||state.time>0)$('dialog-actions').append(btn(t('continue'),()=>{closeDialog();showPhase();},true));
 }else if(kind==='help'){
   paragraph('watchGuide');paragraph('chainText');const grid=el('div','','guide-grid');for(const type of E.TYPES.filter(x=>x!=='park'))grid.append(el('p',t(type)+' — '+t(type+'Info')));$('dialog-body').append(grid);paragraph('adjacency');paragraph('enemyGuide');paragraph('saveGuide');paragraph('controls');$('dialog-actions').append(btn(t('close'),()=>{closeDialog();if(state.phase==='paused')openDialog('paused');},true));
 }else if(kind==='paused'){
   paragraph('pausedText');if(notice)paragraph(notice);$('dialog-actions').append(btn(t('resume'),()=>{closeDialog();E.resume(state);last=performance.now();save();render();},true),btn(t('menu'),()=>openDialog('menu')));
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
function newGame(scene){state=E.create(scene);notice=notice==='noStorage'?notice:'';arranging=false;selected=-1;inspect=0;closeDialog();save();render();}
function pause(){if(E.pause(state)){save();openDialog('paused');}}
function action(){if(state.phase==='running')pause();else if(state.phase==='paused'){E.resume(state);closeDialog();last=performance.now();save();render();}else if(state.phase==='ready'){arranging=false;selected=-1;E.start(state);last=performance.now();save();render();}else if(state.phase==='reward')openDialog('reward');else openDialog('menu');}
$('action').onclick=action;$('pause').onclick=action;
$('help').onclick=()=>{E.pause(state);save();openDialog('help');};$('restart').onclick=()=>{E.pause(state);save();openDialog('restart');};
$('swap').onclick=()=>{arranging=!arranging;selected=-1;render();};
$('close').onclick=()=>{const was=modal;closeDialog();if(was==='help'||was==='restart'||was==='menu')showPhase();};
function selectTile(i){inspect=i;if(arranging){if(selected<0)selected=i;else{E.swap(state,selected,i);selected=-1;if(state.swaps===0)arranging=false;}save();}else E.focus(state,i%5,Math.floor(i/5));render();}
let dragging=false,lastTile=-1;
$('board').addEventListener('pointerdown',e=>{const b=e.target.closest('.tile');if(!b)return;e.preventDefault();b.focus({preventScroll:true});dragging=!arranging;lastTile=Number(b.dataset.index);selectTile(lastTile);});
$('board').addEventListener('pointermove',e=>{if(!dragging||!e.buttons)return;const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('.tile');if(b&&Number(b.dataset.index)!==lastTile){lastTile=Number(b.dataset.index);selectTile(lastTile);}});
window.addEventListener('pointerup',()=>{dragging=false;save();});window.addEventListener('pointercancel',()=>{dragging=false;save();});
// Keyboard-activated native tile buttons have no pointerdown.
$('board').addEventListener('click',e=>{if(e.detail===0){const b=e.target.closest('.tile');if(b)selectTile(Number(b.dataset.index));}});
document.addEventListener('keydown',e=>{
 if(modal){if(e.key==='Escape'&&!$('close').hidden){e.preventDefault();$('close').click();}if(e.key==='Tab'){const list=[...document.querySelectorAll('.dialog button:not([hidden]):not(:disabled)')];const first=list[0],last=list.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}}return;}
 const map={ArrowLeft:[-1,0],a:[-1,0],ArrowRight:[1,0],d:[1,0],ArrowUp:[0,-1],w:[0,-1],ArrowDown:[0,1],s:[0,1]};if(map[e.key]){e.preventDefault();const [x,y]=map[e.key];E.focus(state,state.gaze.x+x,state.gaze.y+y);render();save();}else if(e.code==='Space'&&e.target.tagName!=='BUTTON'&&e.target.tagName!=='A'){e.preventDefault();action();}else if(e.key.toLowerCase()==='p'){e.preventDefault();if(['running','paused'].includes(state.phase))action();}
});
function backgroundPause(){if(E.pause(state)){save();openDialog('paused');}last=0;acc=0;}
document.addEventListener('visibilitychange',()=>{if(document.hidden)backgroundPause();});window.addEventListener('blur',backgroundPause);window.addEventListener('pagehide',()=>{E.pause(state);save();});
window.addEventListener('boopland:languagechange',()=>{render();if(modal)openDialog(modal);});
function frame(now){if(!last)last=now;const elapsed=Math.min(.1,(now-last)/1000);last=now;if(state.phase==='running'&&!modal){acc+=elapsed;while(acc>=.1&&state.phase==='running'){E.step(state,.1);acc-=.1;}saveClock+=elapsed;render();if(saveClock>=1){saveClock=0;save();}if(state.phase!=='running'){if(state.phase==='won'&&!records.includes(state.scene))records.push(state.scene);save();showPhase();}}requestAnimationFrame(frame);}
window.TownGame=Object.freeze({snapshot:()=>JSON.parse(E.serialize(state)),records:()=>[...records]});
render();resize();if(hasSave)showPhase();else openDialog('menu');requestAnimationFrame(frame);
})();
