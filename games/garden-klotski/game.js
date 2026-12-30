(()=>{'use strict';
const E=GardenEngine,L=GardenLevels,M=GardenModel,A=GardenArt,I=BooplandI18n,$=id=>document.getElementById(id),t=(key,v)=>I.t('gardenKlotski.'+key,v);
const board=$('board'),garden=$('garden'),dialog=$('dialog');let data=M.blank(),storage=true,damaged=false,l,state,history,won=false,selected=0,cell=80,drag=null,hint=null,job=0,dialogType='',book=0,filter=false,notice='',noticeValues={},pieces=[],hintCache=new Map();
document.body.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" style="width:0;height:0;position:absolute">'+A.pencil+'</svg>');
document.querySelectorAll('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',A.icon(b.dataset.icon)));
if(!window.BooplandProgress||!window.BooplandBook)return;
const progress=window.BooplandBook({pages:['attempts'],records:{best:'min'},merge:trimDaily});
function trimDaily(record,other){
 if(typeof record.current==='string' && record.current.startsWith('daily:') && other?.current==='daily:'+today())record.current=other.current;
 const dates=Object.keys(record.attempts).filter(k=>k.startsWith('daily:')).sort();
 for(const k of dates.slice(0,-14)){delete record.attempts[k];delete record.best[k];}
}
function refreshBook(){
 if(!storage)return;
 try{const raw=progress.getItem(M.key);if(raw){const parsed=M.parse(raw);data=parsed.data;damaged=parsed.damaged;}else data=M.blank();}catch{storage=false;}
}
refreshBook();
const name=i=>i===0?t('panda'):t('piece',{n:String.fromCharCode(64+i)});
const actionLabel=m=>m.exit?t('exit'):t('hintMove',{piece:name(m.i),dir:t(['up','right','down','left'][m.d]),n:m.n});
// Activate touch buttons on pointer-up, so a preceding captured drag cannot swallow the tap.
// Native mouse clicks and keyboard activation retain their normal semantics.
// Opening or closing a dialog can redirect a compatibility click to another element.
// A fresh pointerdown always belongs to a new interaction, including a real mouse click.
let handledTap=null;
document.addEventListener('pointerdown',()=>{handledTap=null;},true);
document.addEventListener('click',e=>{
  if(!handledTap||!e.isTrusted||!e.detail)return;
  const p=handledTap;handledTap=null;
  if(performance.now()-p.time<700&&Math.hypot(e.clientX-p.x,e.clientY-p.y)<16){
    e.preventDefault();e.stopImmediatePropagation();
  }
},true);
function touchButton(b){
  if(b.dataset.touchBound)return;b.dataset.touchBound='1';
  let start=null;
  b.addEventListener('pointerdown',e=>{
    start=e.pointerType==='touch'&&e.isPrimary?{id:e.pointerId,x:e.clientX,y:e.clientY}:null;
  });
  b.addEventListener('pointercancel',()=>{start=null;});
  b.addEventListener('pointerup',e=>{
    if(e.pointerType!=='touch'||start?.id!==e.pointerId)return;
    const p=start;start=null;
    if(Math.hypot(e.clientX-p.x,e.clientY-p.y)>=12||b.disabled)return;
    if(!b.contains(document.elementFromPoint(e.clientX,e.clientY)))return;
    e.preventDefault();handledTap={x:e.clientX,y:e.clientY,time:performance.now()};b.click();
  });
}
function save(){data.current=l.id;data.attempts[l.id]=history.map(m=>({...m}));trimDaily(data);try{progress.setItem(M.key,JSON.stringify(data));storage=true;}catch{storage=false;}$('save-note').textContent=window.BooplandFeed?.saveNote ?? t(!storage?'memory':damaged?'recovered':'saved');}
function setStatus(key,values={}){notice=key;noticeValues=values;$('status').textContent=t(key,values);}
function defaultStatus(){setStatus(won?'win':E.atGate(l,state)?'ready':l.id===1&&history.length===0?'start':'select');}
function cacheRoute(start,path){let s=start.slice();for(const m of path){hintCache.set(s.join(','),m);if(!m.exit)s=E.apply(l,s,m);}}
function load(id,initial=false,resetting=false){if(!initial&&!resetting)refreshBook();const next=M.level(id);if(!next)return;job++;hint=null;drag=null;l=next;data.current=id;history=(data.attempts[id]||[]).map(x=>({...x}));const r=E.replay(l,history);state=r?r.state:l.start.slice();won=!!r?.won;if(!r)history=[];selected=0;hintCache=new Map();cacheRoute(l.start,l.solution);board.replaceChildren();
  const paving=document.createElement('div');
  paving.className='paving';
  paving.setAttribute('aria-hidden','true');
  paving.style.gridTemplateColumns='repeat('+l.w+',1fr)';
  for(let n=0;n<l.w*l.h;n++)paving.append(document.createElement('i'));
  board.append(paving);
  pieces=l.pieces.map(([w,h],i)=>{const b=document.createElement('button');b.type='button';b.className='piece';b.id='piece-'+i;b.dataset.i=i;b.innerHTML=A.piece(w,h,i)+`<span class="piece-tag" aria-hidden="true">${String.fromCharCode(64+i)}</span>`;b.addEventListener('pointerdown',e=>begin(e,i));b.addEventListener('click',e=>{if(e.detail===0&&!won)choose(i);});b.addEventListener('focus',()=>{if(!won&&!drag)choose(i,false);});board.append(b);return b;});$('gate').innerHTML=A.gate();defaultStatus();render();fit();if(!initial)save();}
function render(){
$('book-label').textContent=t('book',{n:l.book+1});$('level-label').textContent=typeof l.id==='number'?t('level',{n:l.id}):l.date;$('chapter-title').textContent=t(typeof l.id==='number'?'c'+l.book:'daily');$('book-tip').textContent=t('t'+l.book);$('move-count').textContent=history.length;$('target-count').textContent=l.optimal;$('best-count').textContent=data.best[l.id]??'—';$('undo').disabled=!history.length;$('hint').disabled=false;$('hint-label').textContent=t(won?'result':hint?'applyHint':'hint');$('gate').classList.toggle('ready',!won&&E.atGate(l,state));$('gate').disabled=won||!E.atGate(l,state);$('gate').style.left=(board.offsetLeft+l.exit*cell)+'px';$('gate').style.width=(2*cell)+'px';
pieces.forEach((b,i)=>{const p=l.pieces[i];b.style.width=p[0]*cell+'px';b.style.height=p[1]*cell+'px';b.style.left=state[i]%l.w*cell+'px';b.style.top=Math.floor(state[i]/l.w)*cell+'px';b.style.transform='';b.classList.toggle('selected',selected===i&&!won);b.classList.toggle('hinted',hint?.i===i);b.classList.remove('dragging');b.setAttribute('aria-label',name(i));b.setAttribute('aria-pressed',String(selected===i));b.disabled=won;b.style.opacity=i===0&&won?'0':'1';});renderTargets();$('save-note').textContent=window.BooplandFeed?.saveNote ?? t(!storage?'memory':damaged?'recovered':'saved');}
function fit(){if(!l)return;const r=$('scene').getBoundingClientRect(),gs=getComputedStyle(garden),sc=getComputedStyle($('scene')),extraW=parseFloat(gs.paddingLeft)+parseFloat(gs.paddingRight)+2,extraH=parseFloat(gs.paddingTop)+parseFloat(gs.paddingBottom)+2;cell=Math.max(20,Math.min((r.width-parseFloat(sc.paddingLeft)-parseFloat(sc.paddingRight)-extraW)/l.w,(r.height-parseFloat(sc.paddingTop)-parseFloat(sc.paddingBottom)-extraH)/l.h,160));board.style.width=l.w*cell+'px';board.style.height=l.h*cell+'px';board.style.setProperty('--cell',cell+'px');render();}
function clearTargets(){board.querySelectorAll('.destination,.ghost,.route-arrow').forEach(n=>n.remove());}
function renderTargets(){
  clearTargets();
  if(won||drag||selected<0)return;
  const [w,h]=l.pieces[selected];
  for(const m of E.moves(l,state,selected)){
    // Mark the leading cell of the slide, keeping buttons off the moving tile.
    const dx=[0,1,0,-1][m.d],dy=[-1,0,1,0][m.d];
    const x=(m.to%l.w+w/2+dx*(w-1)/2)*cell;
    const y=(Math.floor(m.to/l.w)+h/2+dy*(h-1)/2)*cell;
    const b=document.createElement('button');
    b.className='destination';
    Object.assign(b.dataset,{to:m.to,piece:m.i,n:m.n,d:m.d});
    b.setAttribute('aria-label',actionLabel(m));
    b.title=actionLabel(m);
    b.innerHTML=A.svg(28,28,'<path transform="rotate('+m.d*90+' 14 14)" stroke="currentColor" stroke-width="2.8" d="M14 24Q13 14 14 4M5 13L14 4l9 9"/>')
      +(m.n>1?'<small aria-hidden="true">'+m.n+'</small>':'');
    b.style.left=x+'px';
    b.style.top=y+'px';
    if(hint?.i===m.i&&hint.to===m.to){
      b.classList.add('hint-target');
      const arrow=document.createElement('div');
      arrow.className='route-arrow';
      const distance=(m.n-.5)*cell;
      arrow.innerHTML=A.svg(l.w*cell,l.h*cell,'<path d="M'+(x-dx*distance)+' '+(y-dy*distance)+'L'+x+' '+y+'"/>');
      board.append(arrow);
    }
    b.addEventListener('pointerdown',e=>e.stopPropagation());
    b.onclick=()=>move(m);
    touchButton(b);
    board.append(b);
  }
}
function choose(i,focus=false){if(won||i<0||i>=pieces.length)return;selected=i;render();if(focus)pieces[i].focus({preventScroll:true});if(!hint&&E.dirs.some((_,d)=>E.pushLine(l,state,i,d).length))setStatus('pushRule');else if(!E.moves(l,state,i).length&&!(i===0&&E.atGate(l,state)))setStatus('blocked');else if(hint&&hint.i===i)$('status').textContent=actionLabel(hint);else defaultStatus();}
function move(m){if(won)return false;let next;if(m.exit){if(m.i!==0||!E.atGate(l,state))return false;next=state;won=true;}else{next=E.apply(l,state,m);if(!next){setStatus('blocked');return false;}}job++;hint=null;state=next;history.push({...m});selected=m.i;if(won){data.best[l.id]=Math.min(data.best[l.id]??Infinity,history.length);}defaultStatus();render();save();if(won)showWin();return true;}
function undo(){if(!history.length)return;job++;hint=null;if(dialog.open)dialog.close();history.pop();const r=E.replay(l,history);state=r.state;won=r.won;defaultStatus();render();save();}
function reset(){data.attempts[l.id]=[];dialog.close();load(l.id,false,true);}
function begin(e,i){if(won||e.button!==0||drag||dialog.open)return;e.preventDefault();selected=i;hint=null;job++;render();pieces[i].focus({preventScroll:true});drag={i,id:e.pointerId,x:e.clientX,y:e.clientY,axis:null,n:0,d:-1,m:null,active:false};pieces[i].setPointerCapture(e.pointerId);clearTargets();pieces[i].addEventListener('pointermove',track);pieces[i].addEventListener('pointerup',end);pieces[i].addEventListener('pointercancel',cancelDrag);}
function track(e){
  if(!drag||drag.id!==e.pointerId)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.axis&&Math.hypot(dx,dy)<6)return;
  if(!drag.axis)drag.axis=Math.abs(dx)>Math.abs(dy)?'x':'y';
  drag.active=true;
  const delta=drag.axis==='x'?dx:dy,d=drag.axis==='x'?(delta>=0?1:3):(delta>=0?2:0);
  const moves=E.moves(l,state,drag.i).filter(m=>m.d===d),max=moves.at(-1)?.n||0;
  const canExit=drag.i===0&&E.atGate(l,state)&&d===2;
  clearPush();
  const chain=(!max&&!canExit&&Math.abs(delta)>.2*cell)?E.pushLine(l,state,drag.i,d):[];
  let amount=Math.min(Math.abs(delta)/cell,canExit ? .85:chain.length?1:max);
  drag.m=canExit&&amount>.36?{i:0,to:-1,exit:true}:moves.find(m=>m.n===Math.round(amount))||null;
  const [vx,vy]=E.dirs[d];
  const transform='translate('+vx*amount*cell+'px,'+vy*amount*cell+'px)';
  if(chain.length){
    drag.push=chain;drag.commitPush=amount>.66;
    for(const m of chain){
      const tile=pieces[m.i];tile.style.transform=transform;tile.classList.add('pushing');
    }
    setStatus('pushCount',{n:chain.length});
  }
  const b=pieces[drag.i];b.classList.add('dragging');b.style.transform=transform;
  board.querySelector('.ghost')?.remove();
  if(drag.m&&!drag.m.exit){
    const g=document.createElement('div');g.className='ghost';
    g.style.cssText=`left:${drag.m.to%l.w*cell}px;top:${Math.floor(drag.m.to/l.w)*cell}px;width:${l.pieces[drag.i][0]*cell}px;height:${l.pieces[drag.i][1]*cell}px`;board.append(g);
  }
}
function clearPush(){
  if(!drag?.push)return;
  for(const m of drag.push){
    const tile=pieces[m.i];tile.classList.remove('pushing');tile.style.transform='';
  }
  drag.push=null;drag.commitPush=false;defaultStatus();
}
function tryPush(line) {
  if(won||!line.length)return false;
  let next=state;
  for(const m of line) {next=E.apply(l,next,m);if(!next)return false;}
  state=next;history.push(...line);selected=line.at(-1).i;
  job++;hint=null;defaultStatus();render();save();return true;
}
function cleanDrag(){if(!drag)return;clearPush();const b=pieces[drag.i];b.removeEventListener('pointermove',track);b.removeEventListener('pointerup',end);b.removeEventListener('pointercancel',cancelDrag);if(b.hasPointerCapture(drag.id))b.releasePointerCapture(drag.id);b.style.transform='';b.classList.remove('dragging');drag=null;}
function end(e){if(!drag||e.pointerId!==drag.id)return;const {m,active,i,commitPush,push}=drag;cleanDrag();if(commitPush)tryPush(push);else if(m)move(m);else {choose(i);if(active)setStatus('blocked');}}
function cancelDrag(){cleanDrag();render();}
async function askHint(){if(won){showWin();return;}if(hint){move(hint);return;}const token=++job;setStatus('thinking');let m=hintCache.get(state.join(','));if(!m){const start=state.slice(),result=await E.solveAsync(l,start,{cancel:()=>token!==job,ms:8000,maxStates:350000});if(token!==job)return;if(result.status!=='solved'){setStatus(result.status==='unsolvable'?'unsolvable':'timeout');return;}cacheRoute(start,result.path);m=result.path[0];}if(token!==job)return;hint={...m};selected=m.i;render();$('status').textContent=actionLabel(m);notice='';}
function makeButton(text,onClick,primary=false,id){const b=document.createElement('button');b.textContent=text;if(primary)b.className='primary';if(id)b.id=id;b.onclick=onClick;touchButton(b);return b;}
function open(type,title){job++;cleanDrag();dialogType=type;$('dialog-title').textContent=title;$('dialog-body').replaceChildren();$('dialog-footer').replaceChildren();if(!dialog.open)dialog.showModal();if(type==='help')$('dialog-body').scrollTop=0;}
function paragraph(text,cls){const p=document.createElement('p');p.textContent=text;if(cls)p.className=cls;$('dialog-body').append(p);return p;}
function showHelp(){open('help',t('help'));const art=document.createElement('div');art.className='help-art';art.innerHTML=A.piece(2,2,0)+A.gate();$('dialog-body').append(art);paragraph(t('goal'));['ruleMove','ruleInput','pushRule','ruleStars','ruleHint'].forEach(k=>paragraph(t(k)));$('dialog-footer').append(makeButton(t('continue'),()=>dialog.close(),true));}
function showRestart(){open('restart',t('restart'));paragraph(t('confirmRestart'));$('dialog-footer').append(makeButton(t('cancel'),()=>dialog.close()),makeButton(t('restart'),reset,true,'confirm-restart'));}
function showWin(){open('win',t('win'));const art=document.createElement('div');art.className='win-art success-flower';art.innerHTML=A.victory();$('dialog-body').append(art);const stars=E.stars(l,history.length),s=document.createElement('div');s.className='win-stars';s.setAttribute('aria-label',t('starsLabel',{n:stars}));s.textContent='★'.repeat(stars)+'☆'.repeat(3-stars);$('dialog-body').append(s);paragraph(t('winStats',{n:history.length,min:l.optimal}),'win-stats');const totals=M.totals(data);paragraph(t('progress',totals),'quiet win-copy');if(typeof l.id==='number'&&totals.done===72)paragraph(t(totals.stars===216?'allStars':'allDone'),'win-copy');$('dialog-footer').append(makeButton(t('replay'),reset,false,'replay'),makeButton(t(typeof l.id==='number'&&l.id<72?'next':'levels'),()=>{if(typeof l.id==='number'&&l.id<72){dialog.close();load(l.id+1);}else showLevels();},true,'next'));}
function showLevels(preserve=false){if(!preserve){refreshBook();book=l.book;}open('levels',t('levels'));paragraph(t('progress',M.totals(data)),'quiet');const select=document.createElement('select');select.className='book-select';select.id='book-select';select.setAttribute('aria-label',t('chooseBook'));for(let b=0;b<6;b++){const o=document.createElement('option');o.value=b;o.textContent=`${String(b+1).padStart(2,'0')} · ${t('c'+b)}`;o.selected=book===b;select.append(o);}select.onchange=()=>{book=Number(select.value);showLevels(true);};$('dialog-body').append(select);const filters=document.createElement('div');filters.className='filters';for(const [val,key]of [[false,'all'],[true,'unfinished']]){const b=makeButton(t(key),()=>{filter=val;showLevels(true);});b.setAttribute('aria-pressed',String(filter===val));b.id=val?'filter-unfinished':'filter-all';filters.append(b);}$('dialog-body').append(filters);const grid=document.createElement('div');grid.className='level-grid';for(const n of L.filter(x=>x.book===book&&(!filter||!data.best[x.id]||E.stars(x,data.best[x.id])<3))){const b=makeButton('',()=>{dialog.close();if(l.id!==n.id)load(n.id);});b.className='level-tile'+(n.id===l.id?' current':'');b.dataset.level=n.id;const stars=data.best[n.id]?E.stars(n,data.best[n.id]):0;b.setAttribute('aria-label',t('level',{n:n.id})+' · '+t('starsLabel',{n:stars}));b.innerHTML=`<strong>${String(n.id).padStart(2,'0')}</strong><small aria-hidden="true">${'★'.repeat(stars)}${'☆'.repeat(3-stars)}</small>`;grid.append(b);}$('dialog-body').append(grid);if(!grid.children.length)paragraph(t('empty'));paragraph(window.BooplandFeed?.saveNote ?? t('switchNote'),'quiet');}
function today(){const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
$('undo').onclick=undo;$('hint').onclick=askHint;$('restart').onclick=showRestart;$('levels').onclick=()=>showLevels();$('level-button').onclick=()=>showLevels();$('help').onclick=showHelp;$('close').onclick=()=>dialog.close();$('gate').onclick=()=>move({i:0,to:-1,exit:true});$('daily').onclick=()=>{setStatus('dailyWait');const token=++job;setTimeout(()=>{if(token!==job)return;load('daily:'+today());},20);};
dialog.addEventListener('close',()=>{if(dialog.open)return;dialogType='';defaultStatus();render();});dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
document.addEventListener('keydown',e=>{if(dialog.open)return;if(drag){if(e.key==='Escape')cancelDrag();return;}if(e.altKey||((e.ctrlKey||e.metaKey)&&(e.shiftKey||e.key.toLowerCase()!=='z')))return;const key=e.key.toLowerCase();if(key==='z'||key==='u'){e.preventDefault();undo();return;}if(key==='h'){e.preventDefault();askHint();return;}if(key==='r'){e.preventDefault();showRestart();return;}if(key==='escape'){hint=null;job++;defaultStatus();render();return;}const d=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key);if(d<0)return;e.preventDefault();if(won)return;const focused=document.activeElement?.dataset.i;if(focused!==undefined)selected=Number(focused);if(selected===0&&d===2&&E.atGate(l,state)){move({i:0,to:-1,exit:true});return;}const moves=E.moves(l,state,selected).filter(m=>m.d===d);const m=e.shiftKey?moves.at(-1):moves[0];if(m)move(m);else if(!(e.shiftKey&&tryPush(E.pushLine(l,state,selected,d))))setStatus('blocked');});
window.addEventListener('boopland:languagechange',()=>{render();if(notice)setStatus(notice,noticeValues);else if(hint)$('status').textContent=actionLabel(hint);const type=dialog.open?dialogType:'';if(type==='help')showHelp();if(type==='restart')showRestart();if(type==='levels')showLevels(true);if(type==='win')showWin();});
new ResizeObserver(()=>{if(drag)cleanDrag();fit();}).observe($('scene'));document.addEventListener('visibilitychange',()=>{if(document.hidden)cleanDrag();});
// The gate opens the result sheet under the tapped point. Cancel the delayed
// compatibility click before it can follow the newly visible lobby link.
$('gate').addEventListener('touchend',e=>e.preventDefault(),{passive:false});
document.querySelectorAll('button').forEach(touchButton);
load(window.BooplandFeed ? L[window.BooplandFeed.pick(L.length)].id : data.current,true);if(history.length&&!won)setStatus('resumed');if(won)showWin();
// Read-only state is exposed for evidence and accessibility diagnostics; no test-only movement APIs.
Object.defineProperty(window,'GardenView',{value:Object.freeze({snapshot:()=>({id:l.id,state:state.slice(),history:history.map(m=>({...m})),won,selected,cell,optimal:l.optimal,hint:hint?{...hint}:null,storage,totals:M.totals(data)})})});
})();
