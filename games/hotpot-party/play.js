'use strict';
const $=s=>document.querySelector(s);
const dialog=$('dialog'),article=$('article'),pointers=new Map(),keys=new Set();
const bestKey='boopland:hotpot-party:1';
let records={},storage=true;
function refreshRecords(){
  try{
    const value=JSON.parse((window.BooplandStorage??localStorage).getItem(bestKey));
    if(value&&typeof value==='object'&&!Array.isArray(value)){
      for(const [k,v] of Object.entries(value))if(/^[12][ST]$/.test(k)&&Number.isSafeInteger(v)&&v>=0&&v<=5000)records[k]=Math.max(records[k]||0,v);
    }
  }catch(e){storage=e instanceof SyntaxError}
}
refreshRecords();
let players=1,series=false,preview=true,kitchen=new Kitchen(1,0,false,1),panel='',loaded=false,
  rounds=[],sum=[],newBest=false,previous=0,carry=0,lastLabel='';
const recordKey=()=>players+(series?'S':'T');
const playing=()=>loaded&&!preview&&!panel;
const nameOf=i=>i<players?'P'+(i+1):t('a'+i);
const foodIcon=i=>'<i class="food" style="background-position:'+i*100/3+'% 0" role="img" aria-label="'+t(['meat','ball','leaf','chili'][i])+'"></i>';
const prices=()=>RECIPES.map(({points},i)=>'<span>'+foodIcon(i)+(points>0?'+':'')+points+'</span>').join('');
function hud(){
  const k=kitchen,s=Math.ceil(k.left);
  const label=[s,k.double,preview,players,series,k.round,k.time<3,k.time<6].join();
  if(label===lastLabel)return;
  lastLabel=label;
  $('#seconds').textContent=s;
  $('#status').classList.toggle('warn',s<=6);
  $('#boost').textContent=k.double?'×2':'';
  $('#round').textContent=series?t('round',{n:k.round+1}):'';
  $('#hint').textContent=(!preview&&series&&k.time<3)?t('rule'+(k.round+1)):!preview&&k.time>=3&&k.time<6?t('dipCue'):players===2?(matchMedia('(pointer:fine)').matches?'P1  WASD + ␣　·　P2  ←↑↓→ + ↵':t('split')):t('guide');
  $('#legend').innerHTML=prices()+'<span>♥ +'+k.bonus+'</span><span>3 ✓ +4</span>';
}
function refresh(){
  document.body.classList.toggle('live',!preview);
  for(const q of ['#setup','#best','h1'])$(q).hidden=!preview;
  for(const q of ['#pause','#status','#legend'])$(q).hidden=preview;
  for(const [q,on] of Object.entries({solo:players===1,duo:players===2,quick:!series,series}))$('#'+q).setAttribute('aria-pressed',on);
  $('#best').textContent=t('best')+'  '+(records[recordKey()]??'—')+(!storage?' · '+t('memory'):'');
  lastLabel='';hud();
  if(panel)present(panel);
  if(loaded)render();
}
function stopControls(){
  for(const id of pointers.keys())if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);
  pointers.clear();keys.clear();
  for(const g of kitchen.guests.slice(0,players)){g.aim=g.dip=null;g.press=false}
}
function go(next){
  stopControls();
  if(dialog.open)dialog.close();
  panel=next;
  previous=performance.now();wake();
  if(!preview)canvas.focus({preventScroll:true});
  else $('#start').focus({preventScroll:true});
}
function menu(){
  preview=true;
  kitchen=new Kitchen(players,0,series,1);
  go('');refresh();
}
function begin(round=0){
  if(!loaded)return;
  const priority=round?kitchen.priority:Math.floor(Math.random()*players);
  if(!round){rounds=[];sum=[0,0,0,0];newBest=false}
  kitchen=new Kitchen(players,round,series,Math.random()*4294967296,priority);
  preview=false;carry=0;
  go('');refresh();
}
function finish(){
  const scores=kitchen.guests.map(g=>g.score);
  rounds.push(scores);
  sum=sum.map((v,i)=>v+scores[i]);
  if(!series||rounds.length===3){
    refreshRecords();
    const top=Math.max(...sum.slice(0,players));
    if(top>0&&top>(records[recordKey()]??0)){
      records[recordKey()]=top;
      newBest=true;
      try{(window.BooplandStorage??localStorage).setItem(bestKey,JSON.stringify(records));storage=true;}catch{storage=false}
    }
  }
  hud();render();present('result');
}
function dismiss(){
  if(panel==='result')return;
  go('');
}
function present(which){
  if(!loaded)return;
  stopControls();panel=which;
  let heading='',content='',buttons=[];
  if(which==='help'){
    heading=t('help');
    content='<p><strong>'+t('goal')+'</strong></p><p>'+t('guide')+'</p><p>'+t('split')+'</p><div class="foodrow">'+prices()+'</div>'+
      ['timing','dipRule','taste','bonus','tie','keys'].map(key=>'<p>'+t(key)+'</p>').join('');
    buttons=[[preview?'close':'resume',dismiss]];
  }else if(which==='pause'){
    heading=t('paused');
    content='<p class="center">'+(series?t('rule'+(kitchen.round+1)):t('quick'))+' · '+Math.ceil(kitchen.left)+' s</p>'+
      '<div class="foodrow">'+kitchen.guests.map(g=>'<strong>'+nameOf(g.i)+' '+g.score+'</strong>').join('')+'</div>'+
      '<p>'+t('guide')+' '+(players===2?t('split'):'')+'</p><p>'+t('keys')+'</p>';
    buttons=[['resume',dismiss],['retry',()=>begin()],['menu',menu]];
  }else{
    const done=!series||rounds.length===3;
    const table=done?sum:rounds.at(-1),wins=leaders(table);
    heading=wins.length>1?t('draws'):players===1?(wins[0]===0?t('win'):t('lose')):t('won',{name:nameOf(wins[0])});
    const g=kitchen.guests;
    if(series)content='<div class="center">'+(done?t('total'):t('round',{n:rounds.length}))+'</div>';
    content+=g.slice().sort((a,b)=>table[b.i]-table[a.i]).map(({i})=>{
      const win=wins.includes(i);
      return '<div class="row '+(win?'winner':'')+'"><span class="face" style="background-position:'+i*100/3+'% '+(win?50:0)+'%"></span><strong>'+
        nameOf(i)+'</strong><small>'+(series&&done?rounds.map(set=>set[i]).join(' / '):'')+'</small><b>'+(win?'★ ':'')+table[i]+'</b></div>';
    }).join('');
    if(!series)content+='<p class="center">'+g.slice(0,players).map(p=>nameOf(p.i)+'　'+t('score',{g:p.good,l:p.likes,b:p.bad})).join('<br>')+'</p>';
    if(done)content+='<p class="center"><strong>'+(newBest?t('newBest'):t('best'))+'　'+(records[recordKey()]??'—')+'</strong>'+(!storage?' · '+t('memory'):'')+'</p>';
    else content+=(rounds.length===1?'':'<div class="foodrow">Σ '+sum.map((v,i)=>'<small>'+nameOf(i)+' '+v+'</small>').join('')+'</div>')+'<p class="center">'+t('rule'+(rounds.length+1))+'</p>';
    buttons=[[done?'retry':'next',()=>begin(done?0:rounds.length)],['menu',menu]];
  }
  $('#heading').textContent=heading;
  $('#close').hidden=panel==='result';
  article.innerHTML=content;
  $('#actions').replaceChildren(...buttons.map(([key,fn],idx)=>{
    const el=document.createElement('button');
    el.id=key==='close'?'done':key;el.textContent=t(key);el.onclick=fn;
    if(!idx)el.className='primary';
    return el;
  }));
  if(!dialog.open)dialog.showModal();
  article.scrollTop=0;
  $('#actions button').focus({preventScroll:true});
}
$('#solo').onclick=()=>{players=kitchen.humans=1;refresh()};
$('#duo').onclick=()=>{players=kitchen.humans=2;refresh()};
$('#quick').onclick=()=>{series=false;refresh()};
$('#series').onclick=()=>{series=true;refresh()};
$('#start').onclick=()=>begin();
$('#help').onclick=()=>present('help');
$('#close').onclick=dismiss;
$('#pause').onclick=()=>present('pause');
dialog.oncancel=e=>{e.preventDefault();dismiss()};
function point(e){
  const r=canvas.getBoundingClientRect();
  return {x:(e.clientX-r.left-width/2)/R,y:(e.clientY-r.top-height/2)/R};
}
canvas.onpointerdown=e=>{
  if(!playing()||e.button!==0)return;
  const p=point(e),i=players===2&&e.pointerType!=='mouse'&&p.x>=0?1:0;
  if([...pointers.values()].includes(i))return;
  canvas.focus({preventScroll:true});
  canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId,i);
  kitchen.guests[i].aim=p;kitchen.guests[i].press=true;
};
canvas.onpointermove=e=>{
  const i=pointers.get(e.pointerId);
  if(i!==undefined)kitchen.guests[i].aim=point(e);
};
function drop(e){
  const i=pointers.get(e.pointerId);
  if(i===undefined)return;
  pointers.delete(e.pointerId);
  kitchen.guests[i].aim=kitchen.guests[i].dip=null;kitchen.guests[i].press=false;
  if(e.type==='pointerup'&&playing())kitchen.tryGrab(i,point(e));
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=drop;
canvas.oncontextmenu=e=>{if(playing())e.preventDefault()};
const controls=[['KeyA','KeyD','KeyW','KeyS','Space'],['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter']];
window.addEventListener('keydown',e=>{
  if(e.repeat&&panel&&['Space','Enter'].includes(e.code)){e.preventDefault();return}
  if(!playing()||e.altKey||e.metaKey||e.ctrlKey)return;
  if(e.code==='Escape'){e.preventDefault();present('pause');return}
  if(e.code==='ShiftLeft'||e.code==='ShiftRight'){
    const i=e.code==='ShiftRight'?1:0;
    if(i<players)kitchen.guests[i].press=true;
    return;
  }
  const i=controls.findIndex(list=>list.includes(e.code));
  if(i<0||i>=players||[...pointers.values()].includes(i)||e.target.closest('a,button'))return;
  e.preventDefault();
  if(e.repeat)return;
  const g=kitchen.guests[i];
  if(!g.aim)g.aim={x:i?.05:-.05,y:.05};
  if(e.code===controls[i][4])kitchen.tryGrab(i,g.aim);
  else keys.add(e.code);
});
window.addEventListener('keyup',e=>{
  keys.delete(e.code);
  if(e.code==='ShiftLeft'||e.code==='ShiftRight'){
    const i=e.code==='ShiftRight'?1:0;
    if(i<players&&![...pointers.values()].includes(i)){
      kitchen.guests[i].press=false;kitchen.guests[i].dip=null;
    }
  }
});
function steer(dt){
  for(let i=0;i<players;i++){
    const p=kitchen.guests[i].aim;
    if(!p||[...pointers.values()].includes(i))continue;
    const [l,r,u,d]=controls[i].map(code=>Number(keys.has(code)));
    p.x=limit(p.x+(r-l)*1.95*dt,-.95,.95);
    p.y=limit(p.y+(d-u)*1.95*dt,-.95,.95);
  }
}
function render(){
  if(loaded&&R>0)draw(kitchen,preview,preview?performance.now()/1000:kitchen.time);
}
let raf=0,timer=0;
function wake(){
  clearTimeout(timer);
  if(loaded&&!raf&&!panel&&!document.hidden)raf=requestAnimationFrame(frame);
}
reduced.addEventListener('change',()=>{render();wake()});
function frame(now){
  raf=0;
  if(document.hidden||panel)return;
  if(preview){
    if(!reduced.matches){render();timer=setTimeout(wake,40)}
    return;
  }
  carry+=Math.max(0,Math.min(.25,(now-previous)/1000));
  previous=now;
  while(carry>=1/60){
    steer(1/60);kitchen.step(1/60);carry-=1/60;
    if(!kitchen.left){finish();return}
  }
  hud();render();wake();
}
const pauseOnLeave=()=>{if(playing())present('pause')};
window.addEventListener('blur',pauseOnLeave);
window.addEventListener('pagehide',pauseOnLeave);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseOnLeave();else wake()});
window.addEventListener('boopland:languagechange',refresh);
new ResizeObserver(()=>{stopControls();layout();render()}).observe(canvas);
const initialized=ready.then(()=>{
  loaded=true;layout();refresh();wake();
});
window.BooplandLoader?.waitFor(initialized);
