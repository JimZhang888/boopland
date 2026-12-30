(function(){'use strict';const $=id=>document.getElementById(id),t=(k,v)=>BooplandI18n.t('raccoon.'+k,v),key='boopland-raccoon-v3';if(!window.BooplandProgress)return;
const book=window.BooplandProgress();
let stored=null,storageOK=true;try{stored=book.getItem(key)}catch{storageOK=false}
let scheduled = false;
let world=new RaccoonEngine.World(stored),canvas=$('world'),art=new RaccoonArt(canvas,world,t,schedule),modal=$('modal');let playing=false,keys=new Set(),joy={x:0,y:0},last=0,uiTime=0,saveTime=0,toastTime=0,panelType='intro',lastFocus=null,drag=null,dragMoved=false;
function save(passive=false){if(daily())return;try{if(passive&&!book.canCheckpoint(key))return;book.setItem(key,world.serialize());storageOK=true}catch{storageOK=false}}
function el(tag,text,cls){const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e}
function button(label,fn,primary=false){const b=el('button',t(label),primary?'primary':'');b.onclick=fn;return b}
// Keep the currently visible notice in sync with the language of the town.
let notice=null;
function toast(render){
 notice=render;
 $('toast').textContent=render();
 $('toast').classList.add('show');
 toastTime=2.8;
}
function clearToast(){
 notice=null;
 $('toast').classList.remove('show');
}
let aiming=null,throwId=null,swallowCall=false;
function stopAim(){aiming=null;art.aim=null;throwId=null;}
function aim(point){
  aiming=point;
  art.aim=world.pebble(point.x,point.y)||{...point,invalid:true};
}
function releasePebble(){
  if(playing&&aiming)world.toss(aiming.x,aiming.y);
  stopAim();refresh();
}
function open(type){playing=false;stopAim();drag=null;joyId=null;keys.clear();joy={x:0,y:0};$('joystick').firstElementChild.style.transform='';panelType=type;lastFocus=document.activeElement;renderPanel();if(!modal.open)modal.showModal();$('panel').focus({preventScroll:true});}
function refreshStory(){
 if(!storageOK||daily())return;
 try{if(!book.canCheckpoint(key)){
  setWorld(new RaccoonEngine.World(book.getItem(key)));refresh();
 }}catch{storageOK=false;}
}
function close(){refreshStory();modal.close();playing=true;schedule();last=performance.now();canvas.focus({preventScroll:true});if(!world.s.started){world.s.started=true;toast(()=>t('first'));if(!storageOK)toast(()=>t('storage'))}save()}
function renderPanel(){const p=$('panel');p.dataset.type=panelType;p.replaceChildren();p.scrollTop=0;const nav=$('dialog-nav'),back=el('a',BooplandI18n.t('common.back'));back.href=BooplandI18n.withLanguage('../../games.html');nav.replaceChildren(back);
if(['daily','find','notes','help'].includes(panelType))nav.append(button('close',close));
if(panelType==='intro'){p.append(el('div','', 'intro-art'),el('div',t('subtitle'),'kicker'),el('h2',t('title')),el('p',t('introPlus')));const rules=el('div',null,'rules');for(const k of ['rule1','rule2','rule4','lure'])rules.append(el('div',t(k)));p.append(rules);const bs=el('div',null,'buttons');bs.append(button(world.s.started?'continue':'start',close,true),button('help',()=>open('help')),button('daily',()=>open('daily')));p.append(bs)}
else if(['notes','find','daily'].includes(panelType))notebook(p);
else if(panelType==='medal'){
 const current=today.date===RaccoonEngine.daily().date;
 p.append(art.picnic(),el('h2',current?t('dailyWin'):t('daily')+' · '+today.date),el('p',result(world.s)),
  el('p',current?t('best')+' · '+result(best):BooplandI18n.t('common.sessionOnly')));
 const bs=el('div',null,'buttons');
 bs.append(button('retry',beginDaily,true),button('leave',leaveDaily));p.append(bs);
}
else if(panelType==='help'){p.append(el('h2',t('help')));const rules=el('div',null,'rules');for(let k=1;k<=6;k++)rules.append(el('div',t('rule'+k)));rules.append(el('div',t('lure')),el('div',t('guided')),el('div',t('story3')),el('div',t('story4')));p.append(rules);p.append(button('close',close,true))}
else if(panelType==='pause'){p.append(el('h2',t('pause')),el('p',t(daily()?'dailyInfo':'pauseText')),el('p',daily()?result(world.s):t(storageOK?'saved':'storage')));const bs=el('div',null,'buttons');bs.append(button('resume',close,true),button('help',()=>open('help')),button('reset',()=>open('reset')),daily()?button('leave',leaveDaily):button('new',()=>open('new')));p.append(bs)}
else if(panelType==='reset'||panelType==='new'){p.append(el('h2',t(panelType==='reset'?'reset':'new')),el('p',t(panelType==='reset'?'resetAsk':'newAsk')));const bs=el('div',null,'buttons');bs.append(button('cancel',()=>open('pause')),button('yesReset',()=>{if(panelType==='reset')world.resetZone();else{setWorld(new RaccoonEngine.World());world.s.started=true}clearToast();save();close();refresh()},true));p.append(bs)}
else if(panelType==='complete'||panelType==='finale'){p.append(art.picnic(),el('div','BOOPLAND · '+t('progress',{count:world.s.done.filter(Boolean).length}),'kicker'),el('h2',t('complete')),el('p',t('ending')));const bs=el('div',null,'buttons');bs.append(button('continue',close,true),button('notes',()=>open('notes')));p.append(bs)}
}
const dailyKey=key+'-daily';
let story=null,today=RaccoonEngine.daily(),best=null,pin=null,bookZone=world.s.zone;
const daily=()=>story!==null;
function readBest(){
 best=null;
 try{
  const b=JSON.parse((window.BooplandStorage ?? localStorage).getItem(dailyKey));
  if(b?.date===today.date&&Number.isSafeInteger(b.catches)&&b.catches>=0&&Number.isFinite(b.time)&&b.time>=0)best=b;
 }catch{}
}
function result(s){
 return (s.catches?t('score',{n:s.catches}):'☆ '+t('clean'))+' · '+Math.floor(s.time/60)+':'+String(Math.floor(s.time%60)).padStart(2,'0');
}
function setWorld(next){
 world=next;art.world=world;art.base=null;art.find=null;pin=null;
 bookZone=world.s.zone;clearToast();saveTime=0;
}
function beginDaily(){
 if(!daily()){refreshStory();if(world.s.started)save();story=world}
 const fresh=new RaccoonEngine.World();
 fresh.s.started=true;
 fresh.travel(Math.floor(today.goals[0]/6));
 fresh.events=[];
 setWorld(fresh);close();refresh();
}
function leaveDaily(){
 setWorld(story);story=null;close();refresh();
}
function finishDaily(){
 readBest();
 const {catches,time}=world.s;
 if(!best||catches<best.catches||catches===best.catches&&time<best.time){
  best={date:today.date,catches,time};
  if(today.date===RaccoonEngine.daily().date){
   try{(window.BooplandStorage ?? localStorage).setItem(dailyKey,JSON.stringify(best))}catch{storageOK=false}
  }
 }
 open('medal');
}
function openNotes(){
 bookZone=world.s.zone;
 open(daily()?'daily':'notes');
}
function notebook(p){
 const s=world.s;
 const pages=el('div',null,'pages');
 for(const [type,label] of [['notes','tabs'],['find','find'],['daily','daily']]){
  if(daily()&&type==='notes')continue;
  const b=button(label,()=>open(type));
  b.classList.toggle('active',type===panelType);b.dataset.tab=type;pages.append(b);
 }
 p.append(pages);
 if(panelType==='find'){
  p.append(el('p',t('guided'),'zone-story'));
  const groups=el('div',null,'inventory');
  for(const z of RaccoonEngine.ZONES){
   groups.append(el('strong',t('zone'+z.id)));
   for(const i of s.items.filter(i=>i.zone===z.id)){
    const b=button(i.id,()=>{
     world.travel(i.zone);art.find=i.id;
     const point=i.carrier==='ferry'?world.spot('pier'):i;
     world.go(point.x,point.y,!s.player.held&&!i.carrier?i.id:null);
     close();handleEvents();refresh();
     toast(()=>t('follow')+' · '+t(i.id)+' → '+t('zone'+i.zone));
    });
    b.dataset.find=i.id;
    const icon=el('canvas');icon.width=92;icon.height=88;
    const c=icon.getContext('2d');c.scale(1.55,1.55);
    art.item.call({ctx:c},{...i,hidden:false},30,28);
    b.prepend(icon);
    if(i.carrier==='player')b.disabled=true;
    const location=i.carrier==='player'?t('holding',{item:t(i.id)}):i.carrier==='ferry'?t('sailing'):i.carrier?t(i.carrier):i.spot?t(i.spot):'';
    if(location)b.append(el('small',location));
    groups.append(b);
   }
  }
  p.append(groups);
  return;
 }
 if(panelType==='daily'){
  if(!daily()){today=RaccoonEngine.daily();readBest()}
  p.append(el('h2',t('daily')+' · '+today.date),el('p',t('dailyInfo'),'zone-story'));
  if(best)p.append(el('strong',t('best')+' · '+result(best)));
  if(daily())p.append(el('p',result(s)));
  for(const k of today.goals){
   if(daily())taskRow(p,k);
   else p.append(el('p',t('zone'+Math.floor(k/6))+' · '+t('task'+k)));
  }
  const bs=el('div',null,'buttons');
  bs.append(button(daily()?'retry':'start',beginDaily,true),button(daily()?'leave':'close',daily()?leaveDaily:close));p.append(bs);
  return;
 }
 const heading=el('div',null,'turn');
 const flip=dir=>{bookZone=(bookZone+dir+5)%5;renderPanel()};
 const prev=button('zone'+((bookZone+4)%5),()=>flip(-1)),next=button('zone'+((bookZone+1)%5),()=>flip(1));
 prev.textContent='‹ '+prev.textContent;next.textContent+=' ›';
 heading.append(prev,el('h2',t('zone'+bookZone)),next);
 p.append(heading,el('p',t('story'+bookZone),'zone-story'),el('small',t('progress',{count:s.done.filter(Boolean).length})+' · '+t('guided')));
 for(let k=bookZone*6;k<bookZone*6+6;k++)taskRow(p,k);
 const bs=el('div',null,'buttons');bs.append(button('close',close,true));p.append(bs);
}
function taskRow(p,k){
 const s=world.s,done=s.done[k],tracked=pin===k;
 const row=el('div',null,'task'+(done?' done':''));
 const title=done?el('span',t('task'+k)):button('task'+k,()=>{
  pin=tracked?null:k;
  if(!tracked)world.travel(Math.floor(k/6));
  close();handleEvents();refresh();
 });
 title.className='task-name';title.dataset.task=k;
 row.append(el('span',done?'✓':tracked?'◆':'○'),title);
 if(!done){
  const b=button(s.hints[k]===1?'hintMore':s.hints[k]===2?'close':'hint',()=>{
   s.hints[k]=(s.hints[k]+1)%3;
   let scroll=p.scrollTop;renderPanel();p.scrollTop=scroll;save();
  });
  row.append(b);
  if(s.hints[k])row.append(el('small',t('hint'+k+(s.hints[k]===1?'a':'b'))));
 }
 p.append(row);
}
function refresh(){
 const s=world.s;
 document.title=t('title');
 document.querySelectorAll('[data-zone]').forEach((b,i)=>{
  b.textContent=t('zone'+i);
  b.classList.toggle('active',s.zone===i);
  b.classList.toggle('visited',s.done.slice(i*6,i*6+6).every(Boolean));
  b.setAttribute('aria-current',s.zone===i?'location':'false');
 });
 const count=s.done.filter(Boolean).length;
 $('count').textContent=daily()?'☆ '+today.goals.filter(k=>s.done[k]).length+'/3':count+' / 30';
 $('notes').setAttribute('aria-label',t(daily()?'daily':'notes'));
 document.querySelector('.locations').setAttribute('aria-label',t('travel',{zone:t('zone'+s.zone)}));
 if(pin!==null&&s.done[pin])pin=null;
 const q=pin??(daily()?today.goals.find(k=>!s.done[k]):s.done.findIndex((d,i)=>!d&&Math.floor(i/6)===s.zone));
 $('objective').textContent=(daily()?'☆ ':pin!==null?'◆ ':'')+(q>=0?t('task'+q):t('free'));
 const held=world.item(s.player.held),near=world.nearest(),sp=world.destination();
 $('action').textContent=held?t('drop')+(sp?' · '+t(sp.id):''):t('take')+(near?' · '+t(near.id):'');
 $('held').textContent=held?t('holding',{item:t(held.id)}):'';
 $('context').textContent=!held&&near?'◇ '+t(near.id):'';
 const a=world.station();
 $('noise').title=t('lure');
 $('noise').textContent=world.noiseCooldown>0?t('noiseWait'):t('noiseReady')+(['press','dryer','launch','gallery'].includes(a)?' · '+t(a):'');
 if(modal.open)renderPanel();
}
function handleEvents(){
 const events=world.events.splice(0);
 for(const e of events){
  if(e.type==='pick'){art.find=null;refresh();toast(()=>t('picked',{item:t(e.id)}))}
  if(e.type==='drop')toast(()=>t(e.spot==='basket'?'hidden':'placed',{item:t(e.id)})+(e.spot?' · '+t(e.spot):''));
  if(e.type==='caught'){refresh();toast(()=>t('caught'))}
  if(e.type==='empty')toast(()=>t('empty'));
  if(e.type==='corrupt')toast(()=>t('corrupt'));
  if(e.type==='travel')toast(()=>t('travel',{zone:t('zone'+e.zone)}));
  if(e.type==='prompt')toast(()=>t(['sluice','launch','pier','press','dryer','gallery'].includes(e.key)?'prompt_'+e.key:e.key));
  if(e.type==='arrival')toast(()=>t('prompt_pier'));
  if(e.type==='finale'){toast(()=>t('say_party'));save()}
 }
 const tasks=events.filter(e=>e.type==='task');
 if(tasks.length){
  const k=tasks[tasks.length-1].id;
  toast(()=>t('taskDone',{task:t('task'+k)})+(tasks.length>1?'  +'+(tasks.length-1):''));
  save();refresh();
  if(daily()&&today.goals.every(k=>world.s.done[k]))finishDaily();
  else if(world.s.finished)open('complete');
 }
}

function schedule() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(frame);
}
function frame(now){
  scheduled = false;
  let dt=Math.min(.05,(now-last)/1000||0);last=now;if(playing&&!document.hidden){let dx=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0)+joy.x,dy=(keys.has('s')||keys.has('arrowdown')?1:0)-(keys.has('w')||keys.has('arrowup')?1:0)+joy.y;world.tick(dt,{x:dx,y:dy});if(aiming)aim(aiming);art.moving=!!(dx||dy);handleEvents();uiTime+=dt;saveTime+=dt;toastTime-=dt;if(notice&&toastTime<=0)clearToast();if(uiTime>.12&&playing){refresh();uiTime=0}if(saveTime>2){save(true);saveTime=0}}if(playing||!art.base||art.zone!==world.s.zone)art.draw(world.s.time);if (playing) schedule();}
$('action').onclick=()=>{if(playing){world.action();handleEvents();refresh()}};$('noise').onclick=e=>{if(swallowCall&&e.detail){swallowCall=false;return;}if(playing){stopAim();world.noise();handleEvents();refresh()}};$('pause').onclick=()=>{save(true);open('pause')};$('notes').onclick=openNotes;$('help').onclick=()=>open('help');document.querySelectorAll('[data-zone]').forEach(b=>b.onclick=()=>{stopAim();world.travel(+b.dataset.zone);handleEvents();refresh();save()});
const call=$('noise');
call.addEventListener('pointerdown',e=>{
 if(!playing||drag||!e.isPrimary||e.button!==0)return;
 swallowCall=false;stopAim();throwId=e.pointerId;call.setPointerCapture(throwId);
});
function pointPebble(e){
 if(throwId!==e.pointerId||!playing)return;
 const box=canvas.getBoundingClientRect();
 if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom){aiming=art.aim=null;return;}
 swallowCall=true;
 aim(art.point(e.clientX,e.clientY));
}
call.addEventListener('pointermove',pointPebble);
call.addEventListener('pointerup',e=>{
 if(e.pointerId!==throwId)return;
 // A quick flick may have no final move before pointerup.
 pointPebble(e);
 releasePebble();
});
for(const type of ['pointercancel','lostpointercapture'])call.addEventListener(type,e=>{
 if(e.pointerId===throwId)stopAim();
});
canvas.addEventListener('pointerdown',e=>{if(!playing||drag||throwId!==null||!e.isPrimary||e.button!==0)return;stopAim();art.find=null;canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,id:e.pointerId,held:world.s.player.held};dragMoved=false});canvas.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId||!playing)return;if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>9){dragMoved=true;let p=art.point(e.clientX,e.clientY);world.go(p.x,p.y)}});canvas.addEventListener('pointerup',e=>{if(!drag||drag.id!==e.pointerId||!playing)return;let p=art.point(e.clientX,e.clientY);if(dragMoved){if(drag.held&&world.s.player.held){world.s.player.path=[];world.drop()}}else{let radius=Math.max(25,20/art.camera.scale);let i=world.s.items.filter(i=>i.zone===world.s.zone&&!i.carrier&&Math.hypot(i.x-p.x,i.y-p.y)<radius).sort((a,b)=>RaccoonEngine.dist(a,p)-RaccoonEngine.dist(b,p))[0];const carrying=world.s.player.held;
const terrain=RaccoonEngine.ZONES[world.s.zone];
const station=carrying&&terrain.spots.find(a=>Math.abs(a.x-p.x)<a.r+16&&p.y<a.y&&a.y-p.y<165&&terrain.obstacles.some(o=>p.x>=o.x&&p.x<=o.x+o.w&&p.y>=o.y-42&&p.y<o.y+o.h+18));
const target=station||(!carrying&&i)||p;
world.go(target.x,target.y,!carrying&&i?i.id:null)}drag=null;handleEvents();refresh()});canvas.addEventListener('pointercancel',()=>{drag=null;world.s.player.path=[]});
const j=$('joystick');let joyId=null;function updateJoy(e){let r=j.getBoundingClientRect(),dx=e.clientX-r.x-r.width/2,dy=e.clientY-r.y-r.height/2,m=Math.hypot(dx,dy),scale=Math.min(1,28/Math.max(m,1));joy={x:dx*scale/28,y:dy*scale/28};j.firstElementChild.style.transform=`translate(${dx*scale}px,${dy*scale}px)`}j.onpointerdown=e=>{if(!playing)return;joyId=e.pointerId;j.setPointerCapture(e.pointerId);updateJoy(e)};j.onpointermove=e=>{if(e.pointerId===joyId)updateJoy(e)};j.onpointerup=j.onpointercancel=()=>{joyId=null;joy={x:0,y:0};j.firstElementChild.style.transform=''};
window.addEventListener('keydown',e=>{let k=e.key.toLowerCase();if(modal.open||!playing||e.ctrlKey||e.altKey||e.metaKey||k===' '&&e.target.closest?.('button,a'))return;if(k==='q'&&throwId===null){
 e.preventDefault();if(e.repeat)return;
 if(aiming)releasePebble();
 else if(!world.noiseCooldown){
   const p=world.s.player;keys.clear();
   aim({x:p.x+185*Math.cos(p.angle),y:p.y+185*Math.sin(p.angle)});
 }
 return;
}
if(aiming){
 if(k==='escape'){e.preventDefault();stopAim();return;}
 const d={arrowleft:[-1,0],arrowright:[1,0],arrowup:[0,-1],arrowdown:[0,1]}[k];
 if(d&&throwId===null){
   e.preventDefault();
   aim({x:Math.max(28,Math.min(872,aiming.x+d[0]*28)),y:Math.max(46,Math.min(632,aiming.y+d[1]*28))});
   return;
 }
}
if(['arrowup','arrowdown','arrowleft','arrowright',' ','e'].includes(k))e.preventDefault();keys.add(k);if(e.repeat)return;if(k==='e'){world.action();handleEvents();refresh()}if(k===' '){world.noise();handleEvents();refresh()}if(k==='escape'||k==='p'){e.preventDefault();open('pause');}if(k==='n')openNotes()});window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>{keys.clear();joy={x:0,y:0};if(playing){save(true);open('pause')}});document.addEventListener('visibilitychange',()=>{last=performance.now();if(document.hidden&&playing){save(true);open('pause')}});document.addEventListener('freeze',()=>{if(playing){save(true);open('pause')}});window.addEventListener('pagehide',()=>{if(world.s.started)save(true)});modal.addEventListener('cancel',e=>{e.preventDefault();if(panelType==='medal')leaveDaily();else close()});window.addEventListener('resize',()=>art.resize());new ResizeObserver(()=>art.resize()).observe($('stage'));window.addEventListener('boopland:languagechange',()=>{art.base=null;schedule();refresh();if(notice)$('toast').textContent=notice();if(modal.open)renderPanel()});
// Read-only inspection for reproducible browser evidence; game actions still use normal UI.
Object.defineProperty(window,'raccoonSnapshot',{value:()=>JSON.parse(world.serialize())});Object.defineProperty(window,'raccoonScreen',{value:()=>({...art.camera,width:art.w,height:art.h})});
window.BooplandDay?.onChange(()=>{if(modal.open&&!daily()&&panelType==='daily')renderPanel()});
refresh();open('intro');schedule();
})();
