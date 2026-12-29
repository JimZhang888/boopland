(()=>{'use strict';
const E=LampEngine,I=BooplandI18n,$=id=>document.getElementById(id),t=(k,v)=>I.t('lamp.'+k,v),canvas=$('world'),KEY='deep-lamp-keeper-v3';
let s=null,selected=0,view='menu',previousView='menu',saved=null,completed=[],storageOK=true,last=0,saveClock=0,noticeTime=0,noticeKey='',noticeData={},geometry={};
const keys=new Set(),touchDirs=new Map(),firePointers=new Set();let skyPointer=null;
if(!window.BooplandProgress)return;
const storage=window.BooplandProgress({merge(next,other){
 if(other.version===3&&Array.isArray(other.completed))next.completed=[...new Set([...other.completed.filter(n=>Number.isInteger(n)&&n>=0&&n<3),...next.completed])];
}});
try{const raw=storage.getItem(KEY);let data=null;try{data=JSON.parse(raw||'null');}catch{/* A malformed save is discarded; storage may still work. */}if(data&&data.version===3){saved=E.restore(data.run);completed=Array.isArray(data.completed)?[...new Set(data.completed.filter(n=>Number.isInteger(n)&&n>=0&&n<3))]:[];if(saved?.mode!=='playing')saved=null;}}catch{storageOK=false;}
function save(passive=false){try{if(passive&&!storage.canCheckpoint(KEY))return;storage.setItem(KEY,JSON.stringify({version:3,run:s&&s.mode==='playing'?E.snapshot(s):null,completed}));storageOK=true;}catch{storageOK=false;}}
function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;}
function button(text,fn,cls,id){const b=el('button',text,cls);b.type='button';if(id)b.id=id;b.addEventListener('click',fn);return b;}
function clearInput(){if(s){s.route=[];s.returning=false;}keys.clear();touchDirs.clear();firePointers.clear();skyPointer=null;document.querySelectorAll('.held').forEach(n=>n.classList.remove('held'));}
function notice(k,data={},duration=3){noticeKey=k;noticeData=data;noticeTime=duration;$('notice').textContent=t(k,data);}
function show(kind){view=kind;clearInput();if(s){s.paused=true;save(true);}document.body.dataset.view=kind;overlay.querySelector('.paper').scrollTop=0;$('overlay').hidden=false;renderDialog();}
function hide(){view='game';schedule();document.body.classList.remove('at-menu');document.body.dataset.view=view;$('overlay').hidden=true;clearInput();if(s)s.paused=false;updateHUD();draw(s);last=performance.now();canvas.focus({preventScroll:true});save();}
function start(){s=E.create(selected,crypto.getRandomValues(new Uint32Array(1))[0]);saved=null;hide();notice('surfaceHint',{},6);updateHUD();}
const draw=createLampArt(canvas,geometry);
function icon(id) {
  const img=el('span',undefined,'icon');
  img.setAttribute('aria-hidden','true');
  img.style.backgroundPosition=(id%4)*100/3+'% '+Math.floor(id/4)*100/3+'%';
  return img;
}
function menu(host,title,actions) {
  const intro=el('div',undefined,'intro'), copy=el('div');
  copy.append(el('div',t('kicker'),'eyebrow'),title,el('p',t('intro')));
  intro.append(copy);
  const list=el('div',undefined,'scenes');
  for(let i=0;i<3;i++){
    const b=button('',()=>{
      selected=i;
      for(const item of list.children) item.setAttribute('aria-pressed',String(item===b));
    },'scene','scene-'+i);
    b.setAttribute('aria-pressed',String(i===selected));
    const info=el('span',undefined,'summary');
    const desc=el('small');
    const parts=t('desc'+i).split(/(?<=[。.])\s*/,2);
    desc.append(el('span',parts[0]),' ',el('span',parts[1]));
    info.append(el('strong',t('scene'+i)),desc);
    if(completed.includes(i)) info.append(el('span','✓ '+t('completed'),'badge'));
    const picture=el('span',undefined,'landscape');
    picture.style.backgroundPosition='left '+i*50+'%';
    b.append(picture,info);
    list.append(b);
  }
  const ongoing=saved||s?.mode==='playing';
  if(ongoing) actions.append(button(t('resume'),()=>{
    if(storageOK){
      try{
        if(!storage.canCheckpoint(KEY)){
          const current=JSON.parse(storage.getItem(KEY));
          saved=current?.version===3&&E.restore(current.run);
          if(saved?.mode!=='playing'){s=saved=null;renderDialog();return;}
        }
      }catch{storageOK=false;}
    }
    if(saved){s=saved;saved=null;selected=s.scene;}
    hide();
  },'primary','resume'));
  actions.append(button(t('start'),start,ongoing?'':'primary','start'),
    button(t('help'),()=>{previousView='menu';show('help');},'','guide'));
  host.append(intro,list,actions,el('p',t('tip'),'hint'));
}
function shop(host,title,actions) {
  title.prepend(icon(15));
  host.append(title,el('p',t('bank',{n:s.bank})+' · '+t('health',{n:Math.ceil(s.hp)}),'balance'),
    el('p',t('shopHint'),'hint'));
  const grid=el('div',undefined,'upgrade-grid');
  const items={drill:12,pack:3,lens:13,repair:15,lance:5,scatter:8};
  for(const [key,id] of Object.entries(items)){
    const lv=s.upgrades[key], branch=key==='lance'||key==='scatter';
    const full=lv>=2||key==='repair'&&s.hp>=100||branch&&s.upgrades.branch;
    const cost=E.price(s,key);
    const detail=full?(branch?(s.upgrades.branch===key?'chosen':'locked'):'maxed'):null;
    const b=button('',()=>{if(E.buy(s,key)){save();updateHUD();renderDialog();}},'','buy-'+key);
    b.disabled=Boolean(full)||s.bank<cost;
    const info=el('span');
    info.append(el('strong',t(key)),el('small',t(key+'Text')),
      el('span',detail?t(detail):t('cost',{n:cost})+(lv!==undefined?' · '+t('level',{n:lv}):''),'badge'));
    b.append(icon(id),info);
    grid.append(b);
  }
  actions.append(button(t('resume'),hide,'primary','close'));
  host.append(grid,actions);
}
function renderDialog() {
  document.title=t('title');
  const host=$('dialogBody'), actions=el('div',undefined,'actions');
  host.replaceChildren();
  const won=s?.mode==='won';
  const headings={menu:'title',help:'help',shop:'workshop',result:won?'win':'lost',pause:'paused'};
  const title=el('h2',t(headings[view]));
  title.id='dialogTitle';
  document.body.classList.toggle('at-menu',view==='menu'||view==='help'&&previousView==='menu');
  if(view==='menu') menu(host,title,actions);
  if(view==='shop') shop(host,title,actions);
  if(view==='help'){
    const list=el('ol',undefined,'instructions');
    [1,3,2,15].forEach((id,i)=>{
      const li=el('li');
      li.append(icon(id),el('span',t('rule'+(i+1))));
      list.append(li);
    });
    actions.append(button(t('close'),()=>previousView==='game'?hide():show(previousView),'primary','close'));
    host.append(title,list,el('p',t('railHelp')),el('p',t('tip'),'hint'),actions);
  }
  if(view==='pause'||view==='result'){
    const paused=view==='pause', hero=el('div',undefined,'outcome');
    if(!paused&&!won) hero.classList.add('dim');
    hero.append(icon(paused?6:2));
    if(won) hero.append(icon(6+s.scene));
    host.append(hero,el('div',t('scene'+s.scene),'eyebrow'),title,
      el('p',t(paused?'pauseText':won?'winText':'lostText')));
    const restart=button(t('restart'),()=>{selected=s.scene;start();},'','restart');
    if(paused) {
      actions.append(button(t('resume'),hide,'primary','resume'),restart,button(t('menu'),()=>show('menu'),'','menu'));
    } else {
      const stats=el('div',undefined,'result-stats');
      stats.append(el('span',t('statOre',{n:s.mined})),el('span',t('statTime',{n:(s.elapsed/60).toFixed(1)})),el('span',t('statFoes',{n:s.kills})));
      host.append(stats);
      actions.append(button(t('menu'),()=>show('menu'),'primary','menu'),restart);
    }
    host.append(actions);
  }
  if(!storageOK) host.append(el('p',t('savedError'),'toast'));
  requestAnimationFrame(()=>{
    if(view!=='game'&&!host.contains(document.activeElement)){
      const target=host.querySelector('#resume')||host.querySelector('button:not(:disabled)');
      if(view==='menu'){title.tabIndex=-1;title.focus({preventScroll:true});}else target?.focus({preventScroll:true});
    }
  });
}
let lastHUD='';
function updateHUD(){
  if(!s) return;
  const cfg=E.SCENES[s.scene], calm=s.phase==='calm', surface=s.y===0;
  const hp=Math.ceil(s.hp), count=calm?Math.ceil(s.timer):s.enemies.length+s.queue.length;
  const signature=[I.language,s.scene,s.x,s.y,Math.ceil(s.moveCD*5),hp,s.wave,s.phase,count,E.weight(s),E.capacity(s),s.bank,s.carrying,s.delivered].join('/');
  if(lastHUD===signature) return;
  lastHUD=signature;
  document.title=t('title');
  document.body.classList.toggle('raid',!calm);
  document.body.classList.toggle('below',!surface);
  $('health').textContent=t('health',{n:hp});
  $('healthMeter').value=hp;
  $('healthMeter').setAttribute('aria-label',t('health',{n:hp}));
  $('wave').textContent=t(calm?'calm':'raid',{n:count,w:Math.min(s.wave,cfg.waves),max:cfg.waves});
  $('cargo').textContent=t('cargo',{n:E.weight(s),max:E.capacity(s)});
  $('bank').textContent=t('bank',{n:s.bank});
  $('tool').textContent=t(surface?'beam':'tool');
  const trip=surface?null:E.commute(s);
  $('return').textContent=surface?t('dusk'):t('return')+' ≈'+Math.ceil(trip.seconds)+'s';
  $('return').classList.toggle('urgent',!surface&&(!calm||s.timer<trip.seconds+3));
  $('return').disabled=surface&&!calm;
  $('workshop').textContent=t(surface?(calm?'workshop':'flash'):'rail');
  $('workshop').title=surface?'':t('railHelp');
  $('workshop').disabled=surface?!calm&&s.bank<3:!trip.canBuild;
  const layer=Math.max(0,Math.floor((s.y-1)*3/cfg.depth));
  $('depth').textContent=t('depth',{n:s.y,layer:t('layer'+layer)});
  $('mine').textContent=t('scene'+s.scene);
  $('relic').replaceChildren(icon(6+s.scene),t(s.delivered?'relicDone':s.carrying?'relicCarry':'relicGoal',{n:s.relic.y}));
}

function input(){let dir=[...touchDirs.values()].at(-1);if(!dir)for(const [key,value] of [['ArrowUp','up'],['w','up'],['ArrowDown','down'],['s','down'],['ArrowLeft','left'],['a','left'],['ArrowRight','right'],['d','right']])if(keys.has(key))dir=value;return {dir,fire:keys.has(' ')||firePointers.size>0||skyPointer!==null};}
let scheduled = false;
function schedule() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(frame);
}
function frame(now){
  scheduled = false;
  const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;if(s&&view==='game'){E.tick(s,dt,input());for(const event of s.events.splice(0))notice(event.key,event);if(s.mode!=='playing'){if(s.mode==='won'&&!completed.includes(s.scene))completed.push(s.scene);updateHUD();draw(s);save();show('result');}saveClock+=dt;if(saveClock>1){save(true);saveClock=0;}}
if(noticeTime>0&&view==='game'){if(noticeKey==='surfaceHint'&&s.y>0)noticeTime=0;noticeTime-=dt;if(noticeTime<=0){noticeKey='';$('notice').textContent='';}}if(view==='game'){updateHUD();draw(s);}if (view==='game') schedule();}
function pointerHold(b,kind,value){
  const start=id=>{
    if(kind==='dir')touchDirs.set(id,value);else firePointers.add(id);
    b.classList.add('held');
  };
  const end=id=>{
    touchDirs.delete(id);firePointers.delete(id);
    const held=kind==='dir'?[...touchDirs.values()].includes(value):firePointers.size>0;
    b.classList.toggle('held',held);
  };
  b.addEventListener('pointerdown',ev=>{
    if(view!=='game')return;
    ev.preventDefault();b.setPointerCapture(ev.pointerId);start(ev.pointerId);
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture']){
    b.addEventListener(type,e=>end(e.pointerId));
  }
  b.addEventListener('keydown',e=>{
    if(view!=='game'||e.ctrlKey||e.altKey||e.metaKey||!['Enter','Space'].includes(e.code))return;
    e.preventDefault();
    if(!e.repeat)start(e.code);
  });
  b.addEventListener('keyup',e=>{if(['Enter','Space'].includes(e.code))end(e.code);});
  b.addEventListener('blur',()=>{for(const key of ['Enter','Space'])end(key);});
}
document.querySelectorAll('[data-dir]').forEach(b=>pointerHold(b,'dir',b.dataset.dir));pointerHold($('tool'),'fire');
function aimAt(ev){const r=canvas.getBoundingClientRect(),x=(ev.clientX-r.left)/geometry.w*1000,y=(ev.clientY-r.top)/geometry.sky*200;if(s&&s.y===0)E.aim(s,Math.atan2(y-174,x-500));}
canvas.addEventListener('pointerdown',ev=>{
  if(view!=='game'||!s||!ev.isPrimary||ev.button!==0)return;
  const r=canvas.getBoundingClientRect(),{w,h,mx,my,cell,cam}=geometry;
  const x=(ev.clientX-r.left)*w/r.width,y=(ev.clientY-r.top)*h/r.height;
  ev.preventDefault();
  if(y>=my){
    E.walkTo(s,Math.floor((x-mx)/cell),cam+Math.floor((y-my)/cell));
  }else if(s.y===0){
    clearInput();
    canvas.setPointerCapture(ev.pointerId);skyPointer=ev.pointerId;aimAt(ev);
  }
});
canvas.addEventListener('pointermove',ev=>{if(skyPointer===ev.pointerId)aimAt(ev);});for(const k of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(k,ev=>{if(skyPointer===ev.pointerId)skyPointer=null;});
window.addEventListener('keydown',ev=>{
  if(ev.ctrlKey||ev.altKey||ev.metaKey||ev.target.closest?.('input,select,textarea')||(ev.code==='Space'&&ev.target.closest?.('button,a')))return;
  if(ev.key==='Escape'||ev.key.toLowerCase()==='p'){ev.preventDefault();if(ev.repeat)return;if(view==='game'&&s)show('pause');else if(view==='pause'||view==='shop')hide();else if(view==='help')previousView==='game'?hide():show(previousView);return;}if(view!=='game'){if(ev.key==='Tab'){const bs=[...$('dialogBody').querySelectorAll('button:not(:disabled),a')],first=bs[0],end=bs.at(-1);if(ev.shiftKey&&document.activeElement===first){ev.preventDefault();end.focus();}else if(!ev.shiftKey&&document.activeElement===end){ev.preventDefault();first.focus();}}return;}const key=ev.key.length===1?ev.key.toLowerCase():ev.key;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d',' '].includes(key)){ev.preventDefault();keys.add(key);}if(key==='r')E.returnHome(s);if(key==='e'&&!ev.repeat&&s.phase==='calm'){if(s.y===0)show('shop');else if(E.layTrack(s))save();}});
window.addEventListener('keyup',ev=>keys.delete(ev.key.length===1?ev.key.toLowerCase():ev.key));
$('return').onclick=()=>{if(view!=='game')return;if(s.y>0)E.returnHome(s);else E.startWave(s);save();};$('workshop').onclick=()=>{if(view!=='game')return;if(s.y>0){if(E.layTrack(s))save();}else if(s.phase==='raid')E.pulse(s);else show('shop');};$('pause').onclick=()=>{if(!s||s.mode!=='playing')return;if(view==='game')show('pause');else if(view==='pause')hide();};$('help').onclick=()=>{if(view==='help'){previousView==='game'?hide():show(previousView);return;}previousView=view;show('help');};
function background(){clearInput();if(s&&view==='game'&&s.mode==='playing')show('pause');else if(s)save(true);}window.addEventListener('blur',background);document.addEventListener('visibilitychange',()=>{if(document.hidden)background();});window.addEventListener('pagehide',background);
window.addEventListener('boopland:languagechange',()=>{I.apply();updateHUD();if(view!=='game')renderDialog();if(noticeKey)$('notice').textContent=t(noticeKey,noticeData);});
// Read-only observation for repeatable browser QA; all play actions use normal inputs.
Object.defineProperty(window,'LampGame',{value:Object.freeze({inspect:()=>JSON.parse(JSON.stringify({state:s,view,geometry,completed,storageOK}))})});
show('menu');
})();
