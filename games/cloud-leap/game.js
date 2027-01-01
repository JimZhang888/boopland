(() => {
'use strict';
const pageStorage = () => window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage;
const sketches = Object.create(null);
if (typeof Image === 'function') {
  for (const key of ['xia', 'meadow', 'autumn', 'xia-crouch']) {
    const image = new Image();
    if (key === 'xia-crouch') image.fetchPriority = 'low';
    image.src = './' + key + '.webp';
    sketches[key] = image;
  }
}
const xiaArt = sketches.xia;
const { clamp, chargePower } = window.CloudLeapPhysics;
const I18n = window.BooplandI18n;
const t = (key, values) => I18n.t('cloudLeap.' + key, values);

const $ = id => document.getElementById(id);
const canvas = $('game'), ctx = canvas.getContext('2d');
const jumpButton = $('jump'), overlay = $('overlay');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let reducedMotion = motion.matches, framePending = false;
motion.addEventListener?.('change',e=>{reducedMotion=e.matches;wake();});
let width = 1100, height = 534, scale = 1, now = 0, lastFrame = 0, chapterBottom = 0;
let state = 'ready', chargeStart = 0, power = 0, score = 0, combo = 0, steps = 0, best = 0;
let platforms = [], current = 0, player = {x:0,y:0}, camera = {x:0,y:0}, flight = null;
let particles = [], toastUntil = 0, landBounce = 0, landingFacing = 1, sound = false, audioContext;
let activeInput = null, modalMode = '';
let frozenAt = null, timeOffset = 0, toastKey = '', toastValues = {};
const gameTime = () => (frozenAt === null ? performance.now() : frozenAt) - timeOffset;
function freeze() { if (frozenAt === null) frozenAt = performance.now(); }
function thaw() { if (frozenAt !== null) { timeOffset += performance.now() - frozenAt; frozenAt = null; } }
let gapBag = [];
try { const stored = Number(pageStorage().getItem('boopland-cloud-leap-best')); best = Number.isSafeInteger(stored) && stored > 0 ? stored : 0; } catch {}
  try { sound = pageStorage().getItem('boopland-cloud-leap-sound') === 'on'; } catch {}
$('best').textContent = best;
const rand = Math.random;
const ellipse = (x,y,rx,ry,color) => {ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();};
const path = (points,fill,stroke,lineWidth=1) => {ctx.beginPath(); points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lineWidth;ctx.stroke();}};
const line = (points,color,lineWidth=1) => {ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.strokeStyle=color;ctx.lineWidth=lineWidth;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke();};
const screen = (x,y) => ({x:width*.5+(x-camera.x)*scale,y:height*.66+(y-camera.y)*scale});

function makePlatform(x,y,i) {return {x,y,rx:i===0?83:70-rand()*8,ry:i===0?35:30-rand()*2,seed:rand()*100,kind:i%5};}
// Use each band once per three jumps without repeating at a boundary.
// Even from the far rim, the longest jump fits within 452 (374 + 70).
const gaps = [[164,190], [236,270], [320,374]];
function appendPlatform() {
  const last = platforms.at(-1), index = last.index + 1;
  if (!gapBag.length) gapBag = [0,1,2];
  const choices = gapBag.filter(band => band !== last.band);
  const band = index === 1 ? 1 : choices[Math.floor(rand() * choices.length)];
  gapBag.splice(gapBag.indexOf(band), 1);
  const [min,max] = gaps[band];
  const distance = index === 1 ? 230 : min + rand() * (max - min);
  const rise = band === 0 ? 68 + rand() * 18 : 78 + rand() * 40;
  const direction = index % 4 === 2 || index % 4 === 3 ? -1 : 1;
  const dx = Math.sqrt(distance ** 2 - rise ** 2);
  platforms.push({...makePlatform(last.x + direction * dx, last.y - rise, index), index, band});
}
function cameraTarget() {
  const here = platforms[current];
  // Include the actual miss in a replay, even if Xia flew beyond the island.
  if(review>=0) {
    const {end}=shots[review],next=platforms[current+1];
    const left=Math.min(here.x-here.rx,next.x-next.rx,end.x-42);
    const right=Math.max(here.x+here.rx,next.x+next.rx,end.x+42);
    return {x:(left+right)/2,y:here.y,span:right-left+20};
  }
  return {x: (here.x + platforms[current+1].x) / 2, y: here.y};
}
const Post=window.CloudPost, art=window.postArt?.(ctx);
// drawXia already handles charging and landing until the extra poses arrive.
for(const img of [xiaArt,sketches.meadow,sketches.autumn]){
  if(img?.decode)window.BooplandLoader?.waitFor(img.decode().catch(()=>{}));
}
const STORE='boopland-cloud-leap-post-v1';
let localOnly=false;
function readBook(){
  const clean={badges:[0,0,0,0,0,0],records:[0,0,0,0,0,0],tour:0,solo:null,circuit:null};
  let value;
  try {value=pageStorage().getItem(STORE);}catch{localOnly=true;}
  try{
    const data=JSON.parse(value);
    if(!data)return clean;
    for(const key of ['badges','records'])for(let i=0;i<6;i++){
      const n=data[key]?.[i];
      if(Number.isInteger(n)&&n>=0&&n<=(key==='badges'?7:64))clean[key][i]=n;
    }
    if(Number.isInteger(data.tour)&&data.tour>0&&data.tour<=160)clean.tour=data.tour;
    for(const slot of ['solo','circuit']){
      const saved=Post.restore(data[slot],slot==='circuit');
      if(saved)clean[slot]=Post.pack(saved.run);
    }
  }catch{}
  return clean;
}
const book=readBook();
function save(){
  try {pageStorage().setItem(STORE,JSON.stringify(book));localOnly=false;}catch{localOnly=true;}
}
let run=null,course=null,wind=0,shots=[],practice=null,review=-1,ghostAt=0;
let bookReturn='',selectId=0,choiceTour=false,action=null,lastResult='',gustStart=0;
const currentId=()=>Post.routeId(run);
const slot=()=>run.tour?'circuit':'solo';
function setupPost(){
  const done=Post.finished(run);
  course=done?null:Post.leg(currentId(),run.step,run.here,run.player);
  platforms=[run.here,course?.target||run.here];current=0;
  wind=Post.windAt(course?.wind||0,0);gustStart=gameTime();
}
function prepare(){
  thaw();overlay.hidden=true;modalMode='';bookReturn='';
  state='ready';power=0;activeInput=null;flight=null;particles=[];landBounce=0;
  jumpButton.disabled=false;updateChargeUI(false);toastUntil=0;$('toast').classList.remove('show');
  $('first-hint').style.opacity='1';$('score').textContent=String(score);
  camera=cameraTarget();fit();hud();canvas.focus({preventScroll:true});wake();
}
function reset(){
  run=null;course=null;practice=null;review=-1;shots=[];wind=0;
  gapBag=[];current=0;score=0;combo=0;steps=0;
  platforms=[{...makePlatform(0,0,0),index:0}];for(let i=0;i<4;i++)appendPlatform();
  player={x:0,y:0};prepare();
}
function enterPost(nextRun,history=[]){
  run=nextRun;practice=null;review=-1;shots=history;
  player={...run.player};score=run.score;combo=run.combo;
  steps=run.ids.slice(0,-1).reduce((n,id)=>n+Post.routes[id].length,run.step);
  setupPost();prepare();
  book[slot()]=Post.pack(run);save();
  if(Post.finished(run)){state='over';showModal('delivered');}
}
function again(){
  if(practice)return showShot(review,true);
  if(review>=0)return showShot(review);
  if(run)return enterPost(Post.startRun(run.ids[0],run.tour));
  reset();
}
function showShot(i,train=false){
  review=i;const shot=shots[i];practice=train?shot:null;
  course=shot.course;platforms=[shot.here,course.target];current=0;
  player={...shot.start};wind=shot.wind;score=0;combo=0;
  prepare();ghostAt=gameTime();
  if(!train)state='review';
}
function diagnosis(shot){
  if(shot.back)return 'short';
  if(shot.result!=='miss')return shot.result==='perfect'?'bull':'safe';
  const distance=p=>Math.hypot(p.x-shot.start.x,p.y-shot.start.y);
  if(shot.course.shelter && distance(shot.end)<distance(shot.course.target) &&
    distance(shot.end)>distance(shot.course.shelter))return 'between';
  return distance(shot.end)<distance(shot.course.target)?'short':'long';
}
function weather(){
  const el=$('weather');el.hidden=!course;
  if(!course)return;
  const cloud=platforms[current].cloud;
  const msg=[course.wind==='*'&&!practice&&review<0&&state==='ready'?t('gust'):'',
    Math.abs(wind)<3?t('calm'):t(wind>0?'tail':'head')+' '+(Math.abs(wind)>36?'••':'•'),
    cloud?t(cloud):''].filter(Boolean).join(' · ');
  if(el.textContent!==msg)el.textContent=msg;
}
function hud(){
  const show=review>=0&&!practice;
  $('review-controls').hidden=!show;$('jump-wrap').hidden=show;
  $('prev').disabled=review<=0;$('next').disabled=review===shots.length-1;
  $('best').textContent=run?(run.tour?book.tour:book.records[currentId()]):best;
  let title=t('chapter'+Math.floor(steps/10)%4),hint=t('firstHint'),info=t('bonusHint');
  if(run){
    const id=currentId();
    title=(run.tour?(run.ids.length+'/3 · '):'')+t('letter'+id)+'  '+run.step+'/'+Post.routes[id].length;
    hint=course?.shelter?t('fork'):course?.wind==='*'?t('lock'):t('aim');
    info='✿ '+run.flowers+'/'+Post.quota(id)+'     ✉ '+run.marks+'/'+Post.stamps(id);
  }
  if(review>=0){
    title=t(practice?'train':'review')+'  '+(review+1)+'/'+shots.length;
    hint=t(diagnosis(shots[review]));
    info=Math.round(shots[review].p*1200)+' ms · '+(shots[review].brake!=null?t('brake')+' '+Math.round(shots[review].brake*100)+'%':t('trace'));
    $('score').textContent='–';$('best').textContent='–';
  }
  $('chapter').textContent=title;$('first-hint').textContent=hint;
  $('post-status').textContent=info;$('tip').textContent=height<=455?hint:t('inputHint');
  weather();
}

function fit(){
  scale=Math.min(width/Math.max(556,camera.span||0),height/468,1.46);
}
function resize() {
  const rect=canvas.getBoundingClientRect();width=rect.width;height=rect.height;fit();
  if(platforms.length)hud();
  chapterBottom=Math.max(0,$('chapter').getBoundingClientRect().bottom-rect.top)||0;
  const dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
  // Resizing clears a canvas even when the scene is idle or paused.
  if(platforms.length&&width>0&&height>0)draw();
}
new ResizeObserver(resize).observe(canvas);
function updateChargeUI(charging){
  const airborne=state==='jumping';
  jumpButton.classList.toggle('charging',charging);
  $('jump-label').textContent=airborne?(flight?.brake!=null?'✓ ':'')+t('brake'):t(charging?'charging':'ready');
}
function tone(freq,duration=.15,type='sine',volume=.035,delay=0) {
  if(!sound)return;
  try {audioContext ||= new (window.AudioContext||window.webkitAudioContext)();if(audioContext.state==='suspended')audioContext.resume();
    const o=audioContext.createOscillator(),g=audioContext.createGain(),t=audioContext.currentTime+delay;o.type=type;o.frequency.setValueAtTime(freq,t);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(volume,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+duration);o.connect(g);g.connect(audioContext.destination);o.start(t);o.stop(t+duration+.03);
  } catch {}
}
function begin(input) {
  if(state!=='ready'||!overlay.hidden)return;
  activeInput=input;state='charging';wake();weather();chargeStart=gameTime();power=0;updateChargeUI(true);$('first-hint').style.opacity='0';tone(260,.1,'sine',.018);
}
function calculate(){
  const here=platforms[current],route=course||{target:platforms[current+1],wind:0};
  return {here,course:route,start:{...player},wind,p:power,...Post.resolve(player,here,route,power,wind)};
}
function release(input) {
  if(state!=='charging'||activeInput!==input)return;
  // The last displayed pose and wind are authoritative between frames.
  activeInput=null;state='jumping';jumpButton.disabled=false;
  const shot=calculate();
  flight={...shot,startTime:gameTime(),duration:660+power*190};
  updateChargeUI(false);
  tone(390,.18,'sine',.035);tone(620,.2,'sine',.022,.07);
}
function brake() {
  if(state!=='jumping'||!overlay.hidden||flight.brake!=null)return;
  const when=(gameTime()-flight.startTime)/flight.duration;
  if(when<0||when>=1)return;
  const s=flight;
  Object.assign(s,Post.resolve(s.start,s.here,s.course,s.p,s.wind,when));
  jumpButton.disabled=true;
  updateChargeUI(false);
  wake();
}
function cancelCharge(){
  if(state==='charging'){state='ready';power=0;updateChargeUI(false);$('first-hint').style.opacity='1';}
  activeInput=null;
}
function toast(key,values={}){toastKey=key;toastValues=values;$('toast').textContent=t(key,values);$('toast').classList.add('show');toastUntil=gameTime()+1250;}
function burst(x,y,perfect) {
  for(let i=0;i<(perfect?22:9);i++)particles.push({x,y,z:10,vx:(rand()-.5)*95,vy:(rand()-.5)*48,vz:50+rand()*90,life:1.2+rand()*.5,color:perfect?'#e6c785':['#f5eed4','#9eb982','#e2ce96'][i%3],size:2+rand()*3});
}
function complete(){
  const id=currentId();
  book.badges[id]|=1|(run.flowers>=Post.quota(id)?2:0)|(run.marks===Post.stamps(id)?4:0);
  if(run.tour){
    if(run.ids.length===3)book.tour=Math.max(book.tour,run.score);
  }else book.records[id]=Math.max(book.records[id],run.score);
}
function land() {
  jumpButton.disabled=true;
  landingFacing=flight.end.x>=flight.start.x?1:-1;
  const shot=flight,{result,dest,back}=shot;
  lastResult=diagnosis(shot);
  if(!practice){
    shots.push(shot);if(shots.length>32)shots.shift();
    if(run){
      if(result!=='miss'||back){
        Post.advance(run,shot);
        if(Post.finished(run))complete();
        if(run.moves.length<=256)book[slot()]=Post.finished(run)&&(!run.tour||run.ids.length===3)?null:Post.pack(run);
        else book[slot()]=null;
      }else book[slot()]=null;
      save();
    }
  }
  if(result!=='miss') {
    const points=Post.points(result==='perfect',combo,dest.stamp);
    combo=result==='perfect'?combo+1:0;score+=points;
    if(!practice)steps++;
    $('score').textContent=score;
    if(!run&&!practice&&score>best){best=score;$('best').textContent=best;try{pageStorage().setItem('boopland-cloud-leap-best',String(best));}catch{}}
    if(result==='perfect'){toast(combo>1?'combo':'perfect',{combo,points});tone(660,.3);tone(880,.35,'sine',.03,.1);tone(1100,.4,'sine',.02,.2);}else{toast('land'+steps%4);tone(520,.25);tone(690,.3,'sine',.02,.08);}
    if(dest.stamp)toast('stampWin',{points});
    burst(player.x,player.y,result==='perfect');landBounce=1;
    if(practice||run&&Post.finished(run)){
      hud();state='arrived';return;
    }
    if(run)setupPost();
    else{
      current++;appendPlatform();
      if(current>3){platforms.shift();current--;}
    }
    state='settling';flight=null;power=0;hud();
  } else if(back) {
    if(practice){state='arrived';return;}
    state='settling';flight=null;power=0;landBounce=1;combo=0;toast('tryMore');
    if(run)setupPost();
  } else {state='falling';flight={...flight,fallStart:now};tone(240,.35,'sine',.025);}
}

function showModal(mode) {
  cancelCharge();

  modalMode=mode;freeze();overlay.hidden=false;renderModal();
  const modal=overlay.querySelector('.modal');
  modal.scrollTop=0;
  const primary=$('modal-action');
  if(primary.getBoundingClientRect().bottom>modal.getBoundingClientRect().bottom){
    modal.tabIndex=-1;
    modal.focus({preventScroll:true});
  }else primary.focus({preventScroll:true});
}
function openBook(){
  bookReturn=modalMode;
  showModal('book');
}
function dismiss(){
  overlay.hidden=true;modalMode='';thaw();wake();
  canvas.focus({preventScroll:true});
}
function renderModal() {
  const content=$('modal-content');content.replaceChildren();
  const add=(tag,text,className='',parent=content)=>{const el=document.createElement(tag);el.textContent=text;if(className)el.className=className;parent.append(el);return el;};
  const button=(label,fn,parent=content,css='paper')=>{
    const el=add('button',label,css,parent);el.addEventListener('click',fn);return el;
  };
  const heading=(eyebrow,title,label,fn,foot='')=>{
    $('modal-eyebrow').textContent=eyebrow;$('modal-title').textContent=title;
    $('modal-action').textContent=label;$('modal-foot').textContent=foot;action=fn;
  };
  const options=()=>add('div','','options');
  const badge=id=>[1,2,4].map((bit,i)=>book.badges[id]&bit?['✓','✿','✉'][i]:'·').join(' ');
  const tile=(id,parent,fn)=>{
    const el=button('',fn,parent,'paper ticket');
    add('strong',t('letter'+id),'',el);
    add('small',Post.routes[id].length+' ↟   '+badge(id),'',el);
    el.setAttribute('data-route',id);
  };
  const replay=parent=>{
    if(shots.length){
      button(t('review'),()=>showShot(shots.length-1),parent);
      button(t('train'),()=>showShot(shots.length-1,true),parent);
    }
  };
  const choose=(round,fn)=>{
    const row=options();
    for(let i=round*2;i<round*2+2;i++)tile(i,row,()=>fn(i));
  };
  overlay.setAttribute('data-mode',modalMode);
  if(modalMode==='book'){
    heading(t('classic')+' · '+best,t('book'),t('resume'),()=>bookReturn?showModal(bookReturn):dismiss(),localOnly?t('local'):t('badges'));
    for(const key of ['solo','circuit']){
      const data=book[key];if(!data)continue;
      const restored=Post.restore(data,key==='circuit');if(!restored)continue;
      const {run:pending,history}=restored;
      button('↪ '+t(key==='circuit'?'tour':'resume')+' · '+t('letter'+Post.routeId(pending))+' '+pending.step+'/'+Post.routes[Post.routeId(pending)].length,
        ()=>enterPost(pending,history),content,'paper saved');
    }
    const row=options();
    button(t('classic'),reset,row);
    button(t('tour')+' · '+book.tour,()=>showModal('tour'),row,'paper featured');
    const grid=add('div','','tickets');
    Post.routes.forEach((_,id)=>tile(id,grid,()=>{choiceTour=false;selectId=id;showModal('letter');}));
  }else if(modalMode==='tour'){
    heading(t('tour'),t('round',{n:1}),t('book'),()=>showModal('book'),t('badges'));
    add('p',t('tourRules'));choose(0,id=>{choiceTour=true;selectId=id;showModal('letter');});
  }else if(modalMode==='letter'){
    const id=selectId,replace=book[choiceTour?'circuit':'solo'];
    heading((choiceTour?t('tour'):t('book'))+' · '+badge(id),t('letter'+id),t(replace?'replace':'send'),()=>enterPost(Post.startRun(id,choiceTour)),t('badges'));
    add('p',t('note'+id),'letter');
    add('p',Post.routes[id].length+' ↟   ·   ✿ '+Post.quota(id)+'   ·   ✉ '+Post.stamps(id),'goals');
    add('p',t('aim')+' · '+t('fork'));
    if(book.badges[id]&1)add('p',t('reply'+id),'reply');
    button('‹ '+t(choiceTour?'tour':'book'),()=>showModal(choiceTour?'tour':'book'));
  }else if(modalMode==='help'){
    heading(t('helpEyebrow'),t('helpTitle'),t('helpAction'),dismiss,t('keys'));
    const list=add('div','','help-steps');
    for(let i=1;i<=3;i++){const p=add('p','','',list);add('b',t('help'+i+'Title'),'',p);p.append(document.createElement('br'));p.append(document.createTextNode(t('help'+i)));}
    for(const key of ['airHow','aim','windRules','cloudRules','fork','badges','tourRules','trace'])add('p',t(key),'',list);
  }else if(modalMode==='paused'){
    heading(t('pauseEyebrow'),t('pauseTitle'),t('resume'),dismiss,t('keys'));
    add('p',t('pauseBody'));button(t('book'),openBook);
  }else if(modalMode==='delivered'){
    const id=currentId(),more=run.tour&&run.ids.length<3;
    heading(t('letter'+id)+'  ·  '+score+' '+t('points'),t(run.tour&&!more?'champ':'delivered'),
      t(more?'round':'book',{n:run.ids.length+1}),more?()=>showModal('branch'):openBook,localOnly?t('local'):t('badges'));
    add('p',t('reply'+id),'letter');
    add('p','✓    ✿ '+run.flowers+'/'+Post.quota(id)+'     ✉ '+run.marks+'/'+Post.stamps(id),'goals');
    const row=options();replay(row);
    if(!more)button(t('again'),again,row);
  }else if(modalMode==='branch'){
    heading(t('tour')+' · '+score,t('round',{n:run.ids.length+1}),t('delivered'),()=>showModal('delivered'),t('tourRules'));
    const grid=options();
    for(let id=run.ids.length*2;id<run.ids.length*2+2;id++){
      const column=add('div','','',grid);
      tile(id,column,()=>{Post.next(run,id);enterPost(run,shots);});add('p',t('note'+id),'',column);
    }
  }else if(practice){
    heading(t('train'),t(lastResult),t('restart'),again,t('trace'));
    add('p',Math.round(practice.p*1200)+' ms → '+Math.round(flight.p*1200)+' ms','goals');
    const row=options();button(t('review'),()=>showShot(review),row);button(t('book'),openBook,row);
  }else{
    heading(run?t('letter'+currentId()):t(score>=best&&score>0?'recordEyebrow':'restEyebrow'),t(lastResult),t('again'),again,localOnly?t('local'):t('overFoot'));
    add('div',String(score),'result-number');add('div',t('result',{steps}),'result-label');
    add('p',t('bestResult',{best:run?(run.tour?book.tour:book.records[currentId()]):best}));
    const row=options();replay(row);button(t('book'),openBook,row);
  }
}
function closeModal(){if(action)action();}
$('book').addEventListener('click',openBook);
$('prev').addEventListener('click',()=>showShot(review-1));
$('next').addEventListener('click',()=>showShot(review+1));
$('train').addEventListener('click',()=>showShot(review,true));

for(const target of [canvas,jumpButton]) {
  target.addEventListener('pointerdown',event=>{if(event.button!==0)return;event.preventDefault();if(state==='jumping')return brake();if(state==='ready'&&overlay.hidden){target.setPointerCapture(event.pointerId);begin(event.pointerId);}});
  target.addEventListener('pointerup',event=>{event.preventDefault();release(event.pointerId);});
  for(const kind of ['pointercancel','lostpointercapture'])target.addEventListener(kind,e=>{if(e.pointerId===activeInput)cancelCharge();});
  target.addEventListener('contextmenu',event=>event.preventDefault());
}
document.addEventListener('keydown',event=>{
  if(event.code==='Tab'&&!overlay.hidden){
    const items=[...overlay.querySelectorAll('button:not(:disabled)'),document.querySelector('.back')];
    const pos=items.indexOf(document.activeElement);
    const next=pos<0?(event.shiftKey?items.length-1:0):(pos+(event.shiftKey?-1:1)+items.length)%items.length;
    event.preventDefault();items[next].focus();return;
  }
  if(event.ctrlKey||event.metaKey||event.altKey)return;
  if(event.code==='Escape'||event.code==='KeyP'){event.preventDefault();if(!event.repeat){if(overlay.hidden)showModal('paused');
    else if(modalMode==='letter')showModal(choiceTour?'tour':'book');
    else if(modalMode==='over'||modalMode==='delivered')openBook();
    else closeModal();}return;}
  if(event.code==='KeyR'&&!event.ctrlKey&&!event.metaKey){again();return;}
  if(event.code==='Space'&&overlay.hidden&&(document.activeElement===document.body||document.activeElement===canvas||document.activeElement===jumpButton)){event.preventDefault();if(!event.repeat){if(state==='jumping')brake();else begin('keyboard');}}
});
document.addEventListener('keyup',event=>{if(event.code==='Space'){if(activeInput==='keyboard')event.preventDefault();release('keyboard');}});
function backgroundPause(){cancelCharge();if(overlay.hidden&&state!=='over')showModal('paused');if(audioContext)audioContext.suspend().catch(()=>{});}
window.addEventListener('blur',backgroundPause);document.addEventListener('visibilitychange',()=>{if(document.hidden)backgroundPause();else wake();});
$('restart').addEventListener('click',again);$('help').addEventListener('click',()=>{if(overlay.hidden)showModal('help');});$('pause').addEventListener('click',()=>{if(overlay.hidden)showModal('paused');else if(modalMode==='paused')dismiss();});$('modal-action').addEventListener('click',closeModal);
function updateSound(){ $('sound').classList.toggle('sound-off',!sound);$('sound').setAttribute('aria-label',t(sound?'soundOff':'soundOn'));$('sound').title=t(sound?'soundOff':'soundOn');$('sound').setAttribute('aria-pressed',String(sound)); }
$('sound').addEventListener('click',()=>{sound=!sound;updateSound();try{pageStorage().setItem('boopland-cloud-leap-sound',sound?'on':'off');}catch{}if(sound)tone(660,.2);});updateSound();
window.addEventListener('boopland:languagechange',()=>{updateChargeUI(state==='charging');updateSound();hud();if(toastKey)$('toast').textContent=t(toastKey,toastValues);if(!overlay.hidden)renderModal();else wake();});

function background() {
  const sky=ctx.createLinearGradient(0,0,0,height);
  sky.addColorStop(0,'#e8eee1');sky.addColorStop(.48,'#fdf2dc');sky.addColorStop(1,'#fbefd9');
  ctx.fillStyle=sky;ctx.fillRect(0,0,width,height);
}
function flower(x,y,r=4,color='#f6e2c5') {for(let i=0;i<5;i++){let a=i*Math.PI*2/5;ellipse(x+Math.cos(a)*r*.7,y+Math.sin(a)*r*.45,r*.52,r*.38,color);}ellipse(x,y,r*.23,r*.18,'#c1a66b');}
function grass(x,y,s=1){line([[x-4*s,y-1],[x-3*s,y-6*s],[x,y],[x+2*s,y-8*s],[x+3*s,y],[x+7*s,y-4*s]],'#829a61',1.3);}
function tree(x,y,s=1){ctx.save();ctx.translate(x,y);ctx.scale(s,s);line([[0,0],[-2,-26],[0,-60]],'#8a8871',5);line([[-1,-27],[-16,-42],[-22,-58]],'#8a8871',3);line([[-1,-39],[17,-55]],'#8a8871',3);const blobs=[[-21,-63,21],[-5,-76,25],[18,-65,23],[-23,-48,18],[1,-53,24],[28,-49,15]];for(let i=0;i<blobs.length;i++){const [a,b,r]=blobs[i];ellipse(a,b,r,r*.7,['#dfbfae','#e7c9b8','#efddca'][i%3]);}for(let i=0;i<16;i++){const a=Math.sin(i*34)*30,b=-45-Math.abs(Math.cos(i*11))*38;ellipse(a,b,2.8,1.8,'#f7e7d0');}ctx.restore();}
function lantern(x,y){line([[x,y],[x,y-34]],'#8c8e6d',3);ellipse(x,y-36,10,12,'#e9c58c');line([[x-6,y-46],[x+6,y-46]],'#9e9068',2);line([[x,y-47],[x,y-56],[x-18,y-56],[x-18,y]],'#7e8a69',2);line([[x,y-27],[x,y-19]],'#bca274',1.5);ellipse(x-2,y-38,4,8,'#f8dfa5');}
function island(p,isTarget) {
  const point=screen(p.x,p.y);ctx.save();ctx.translate(point.x,point.y);ctx.scale(scale,scale);
  const r=p.rx,ry=p.ry,depth=53+Math.sin(p.seed)*12;
  ellipse(6,depth+45,r*.9,ry*.42,'#6f967414');
  const ledge = sketches[p.kind % 2 ? 'autumn' : 'meadow'];
  if (p.cloud && art) art.bank(p,reducedMotion?0:now);
  else if (ledge?.naturalWidth) {
    const h = depth + ry + 22;
    ctx.drawImage(ledge, -r-1, -ry, 2*r+2, h);
  } else {
    path([[-r,0],[-r*.87,depth*.53],[-r*.47,depth*.82],[-r*.1,depth+16],[r*.18,depth-1],[r*.57,depth*.74],[r*.87,depth*.36],[r,0]],'#c1bc9c');
    path([[-r,0],[-r*.87,depth*.53],[-r*.47,depth*.82],[-r*.25,depth*.42],[-r*.12,3]],'#d9d4b8');
    path([[-r*.12,3],[-r*.25,depth*.42],[-r*.1,depth+16],[r*.18,depth-1],[r*.45,depth*.1]],'#b3b497');
    path([[r*.45,0],[r*.18,depth-1],[r*.57,depth*.74],[r*.87,depth*.36],[r,0]],'#a0a78d');
    line([[-r*.7,depth*.27],[-r*.5,depth*.34],[-r*.44,depth*.6]],'#b5b496',1);line([[r*.65,depth*.29],[r*.49,depth*.34]],'#949e81',1);
    path([[-r,0],[-r*.7,-ry*.7],[0,-ry],[r*.7,-ry*.7],[r,0],[r*.7,ry*.7],[0,ry],[-r*.7,ry*.7]],'#c8d3a1');
    for (let i = 0; i < 7; i++) {
      const x = r * (-.6 + i * .17), y = depth * (.3 + (i % 3) * .095);
      line([[x - 5,y - 3],[x,y + 1],[x + 4,y + 2]], i < 4 ? '#958e70' : '#808d73', .85);
    }
    // Ragged moss edges and fine grass keep the little islands handmade.
    for(let i=0;i<13;i++){let a=i/12*Math.PI,x=Math.cos(a)*(r-3),y=Math.sin(a)*(ry-1);ellipse(x,y+2,3+(i%3),3+(i%4),'#9cb37c');}
    for(let i=0;i<8;i++){const a=p.seed+i*14.2,x=Math.sin(a)*(r-13),y=Math.cos(a*1.3)*(ry-9);if(Math.abs(x)>24)grass(x,y,.65);}
  }
  if(isTarget){
    const light = ctx.createRadialGradient(0,0,3,0,0,33);
    light.addColorStop(0,'#fff6b9e0');light.addColorStop(1,'#fff6b900');
    ctx.fillStyle=light;ctx.fillRect(-33,-33,66,66);
    if(art) {
      const clock=reducedMotion?0:now;
      art.daisy(clock);
      if(p.finish)art.mailbox(.66*r,-5,false);
      else if(p.stamp){
        const shift=state==='charging'?26:0;
        art.stamp(shift,-57+(reducedMotion?0:4*Math.sin(clock*.004)));
      }
      else if(course&&Math.abs(wind)>=3&&!p.cloud)art.flag(-.68*r,-4,Math.sign((p.x-platforms[current].x)*wind),clock);
    }else flower(0,0,12,'#fff8df');
  }
  // The painted islands already have flowers and foliage surrounding the feet.
  if (p.cloud&&art||ledge?.naturalWidth) {ctx.restore();return;}
  if (!isTarget) flower(0,0,5,'#e7dfb9');
  if(p.kind===0){tree(-r*.55,-ry*.34,.68);flower(r*.57,7,3);flower(r*.65,0,3);}
  if(p.kind===1){lantern(r*.61,-ry*.22);flower(-r*.65,2,4);flower(-r*.5,8,3,'#e9caba');}
  if(p.kind===2){ellipse(-r*.58,-8,13,7,'#838655');ellipse(-r*.62,-12,9,6,'#c3c7ab');grass(r*.58,4,1.1);flower(r*.48,-5,3);}
  if(p.kind===3){tree(r*.58,-ry*.24,.54);flower(-r*.5,8,4);}
  if(p.kind===4){path([[-r*.62,-3],[-r*.42,-3],[-r*.42,-18],[-r*.62,-18]],'#c5bf9d');path([[-r*.66,-18],[-r*.52,-26],[-r*.38,-18]],'#7b9075');ellipse(-r*.52,-10,3,4,'#ece3b7');grass(r*.6,6,1.1);}
  // A trailing vine.
  const vineX=-r*.7;ctx.beginPath();ctx.moveTo(vineX,14);ctx.bezierCurveTo(vineX-5,31,vineX+5,35,vineX-3,49);ctx.strokeStyle='#8b9e72';ctx.lineWidth=1.4;ctx.stroke();for(let i=0;i<4;i++)ellipse(vineX+(i%2?3:-3),23+i*6,4,2,'#91a475');
  ctx.restore();
}
// Joint positions and masks use the 188 × 300 coordinates of xia.webp.
// The far limbs reuse the unobstructed sleeve and shoe from the near side.
const parts = xiaArt && {
  arm: new Path2D('M76 158 L105 123 Q123 126 117 146 L111 171 L107 171 L101 189 Q109 205 95 211 L76 211 Z'),
  leg: new Path2D('M99 224 L119 225 L112 253 L111 263 Q119 264 117 276 Q132 279 131 300 H80 L82 256 Z'),
  body: new Path2D('M0 0 H188 V124 H141 L151 162 L155 187 L152 187 L153 217 Q144 222 129 222 L128 225 Q108 228 85 220 L90 210 Q109 205 101 189 L113 164 L119 146 Q123 126 105 123 L76 151 H0 Z'),
  shirt: new Path2D('M107 133 Q99 162 94 188 Q102 192 117 191 L123 131 Z')
};
function drawXia(stride, crouch, idle) {
  function limb(mask, x, y, angle, pivotX, pivotY, mirror=1) {
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(angle);
    ctx.scale(mirror,1);
    ctx.translate(-pivotX,-pivotY);
    ctx.clip(mask);
    ctx.drawImage(xiaArt,0,0);
    ctx.restore();
  }
  // Keep the feet centred on the landing point. Bend below the hips so the
  // head keeps its proportions as the player charges and leaves the island.
  ctx.scale(101/300,101/300);
  ctx.translate(-119,-300);
  ctx.save();
  ctx.translate(0,300);
  ctx.scale(1,1-.32*crouch);
  ctx.translate(0,-300);
  limb(parts.leg,134,217,-.12-.48*stride,109,224);
  limb(parts.leg,109,221,.53*stride,109,221);
  ctx.restore();

  ctx.translate(120,220+25*crouch+idle);
  ctx.rotate(.10*stride+.14*crouch);
  ctx.translate(-120,-220);
  limb(parts.arm,131,138,-.78*stride,109,137,-1);
  // Continue the fabric behind the swinging arm with texture from the shirt.
  path([[89,213],[94,185],[112,187],[109,214]],'#c66a4b','#74412c',2);
  ctx.save();
  ctx.clip(parts.shirt);
  ctx.drawImage(xiaArt,119,131,24,61,93,131,32,61);
  ctx.restore();
  ctx.strokeStyle='#71503b';
  ctx.lineWidth=2;
  ctx.stroke(parts.shirt);
  ctx.save();
  ctx.clip(parts.body);
  ctx.drawImage(xiaArt,0,0);
  ctx.restore();
  limb(parts.arm,109,137,.76*stride+.2*crouch,109,137);
}
// Five columns, four rows. Every pair of soles is anchored at (112,276).
function drawCrouch(amount) {
  const frame = Math.round(clamp(amount,0,1) * 19);
  ctx.scale(101/270,101/270);
  ctx.drawImage(sketches['xia-crouch'], frame%5*224, Math.floor(frame/5)*280, 224,280, -112,-276,224,280);
}
// Keep knee and arm movement legible at phone sizes.
function characterScale() {return clamp(.8/scale,1,1.18);}
function girl(x,y,z,charge=0) {
  const p=screen(x,y);ctx.save();ctx.translate(p.x,p.y);ctx.scale(scale,scale);
  // Finish absorbing the landing before turning to face the next island.
  const facing=flight ? (flight.end.x>=flight.start.x?1:-1) :
    landBounce>.5 ? landingFacing : (platforms[current+1].x>=player.x?1:-1);
  if(state!=='falling')ellipse(0,3,18*(1-z/400),6*(1-z/400),`rgba(65,83,59,${.2*(1-z/300)})`);
  ctx.translate(0,-z);if(state==='falling'){ctx.rotate(Math.min((now-flight.fallStart)/700,.75)*facing);ctx.globalAlpha=clamp(1-(now-flight.fallStart)/650,0,1);}
  const size=characterScale();
  ctx.scale(facing*size,size);const idle=reducedMotion?0:Math.sin(now*.003)*1.2;
  const air=state==='jumping';
  const progress=air?clamp((now-flight.startTime)/flight.duration,0,1):0;
  const stride=Math.sin(progress*Math.PI);
  const impact=reducedMotion||state!=='settling'?0:.44*Math.sin(Math.PI*landBounce**2);
  const crouch=air ? power*Math.max(0,1-progress/.09) : charge+impact;
  // Uncoil briefly on takeoff, then use the original articulated flight.
  if (sketches['xia-crouch']?.naturalWidth && (state==='charging' || impact>0 || (air && progress<.09))) {
    drawCrouch(crouch);
    ctx.restore();
    return;
  }
  if (xiaArt?.naturalWidth) {
    drawXia(stride,crouch,idle);
    ctx.restore();
    return;
  }
  ctx.scale(1+crouch*.05,1-crouch*.2);
  const flutter=air?Math.sin((now-flight.startTime)*.016)*5:Math.sin(now*.004)*2;
  // Ponytail, tied with a little coral ribbon.
  ctx.beginPath();ctx.moveTo(-10,-79);ctx.bezierCurveTo(-26,-81,-20-flutter,-55,-31-flutter,-55);ctx.bezierCurveTo(-9,-50,-7,-70,-8,-76);ctx.fillStyle='#494337';ctx.fill();
  path([[-15,-77],[-23,-83],[-23,-73]],'#bf7771');path([[-15,-77],[-12,-85],[-8,-79]],'#cf8980');ellipse(-15,-77,3,3,'#db9c8c');
  // Legs and soft red shoes.
  const kick=12*stride;
  line([[-8,-23],[-9-kick*.6,-12],[-10-kick, -5]],'#e3bc96',7);line([[7,-23],[9+kick*.4,-13],[11+kick,-5-kick*.3]],'#efd1a9',7);
  ellipse(-10-kick,-3,7,3.4,'#985e4f');ellipse(13+kick,-3-kick*.3,8,3.6,'#aa6754');line([[-16-kick,-1],[-5-kick,-1]],'#d5b092',1.2);line([[7+kick,-1-kick*.3],[19+kick,-1-kick*.3]],'#d5b092',1.2);
  path([[-15,-37],[14,-37],[13,-22],[1,-22],[-1,-28],[-3,-21],[-14,-22]],'#b87964');path([[-15,-37],[-3,-35],[-3,-22],[-14,-22]],'#a56b58');
  // Cream shirt with a sage band.
  path([[-12,-63],[10,-63],[17,-47],[14,-34],[-17,-34],[-18,-47]],'#f4edd8','#b8b89a',.8);
  path([[-18,-48],[16,-48],[16,-40],[-18,-40]],'#829678');path([[-14,-35],[13,-35],[14,-31],[-15,-31]],'#e7dfc5');
  // Sleeves and arms respond to the leap.
  const armY=-41-21*stride;
  line([[-13,-56],[-23,-49],[-25,armY]],'#ebc69f',6);line([[13,-56],[23,-48],[27,armY+1]],'#f0cfaa',6);
  line([[-12,-56],[-20,-50]],'#ede6cf',10);line([[12,-56],[20,-50]],'#f8f0dd',10);
  ellipse(-25,armY,3,4,'#e9c7a3');ellipse(27,armY+1,3,4,'#f2d1ab');
  // Round face, chestnut bangs, and a wind-touched cheek.
  ctx.translate(0,idle);ellipse(0,-76,17,20,'#4b4438');ellipse(3,-73,14,16,'#efd0a8');ellipse(15,-72,3,4,'#e8bf97');
  ctx.beginPath();ctx.moveTo(-15,-76);ctx.bezierCurveTo(-17,-98,12,-99,17,-81);ctx.lineTo(17,-71);ctx.lineTo(11,-79);ctx.lineTo(8,-86);ctx.lineTo(4,-78);ctx.lineTo(-1,-84);ctx.lineTo(-6,-76);ctx.lineTo(-10,-80);ctx.lineTo(-11,-65);ctx.closePath();ctx.fillStyle='#4a4337';ctx.fill();
  line([[-12,-87],[-7,-91],[2,-92]],'#796a51',1.5);
  line([[-6,-86],[-2,-90],[4,-90]],'#8a765a',.8);
  line([[5,-89],[10,-87],[13,-82]],'#867258',.85);
  line([[-10,-60],[-8,-49],[-10,-39]],'#8f8c73',.95);
  line([[6,-45],[11,-46],[13,-48]],'#d4dbc2',.95);ellipse(7,-73,1.3,2,'#4e4d3b');ellipse(-1,-73,1.2,1.8,'#4e4d3b');ellipse(11,-68,3,1.6,'#db9e8160');
  line([[5,-65],[8,-65.5]],'#b5886a',.8);ctx.restore();
}
function preview(){
  if(!art)return;
  const here=platforms[current],goal=platforms[current+1];
  const a=screen(here.x,here.y),b=screen(goal.x,goal.y);
  const clock=reducedMotion?0:now;
  if(course&&Math.abs(wind)>=3){
    ctx.save();ctx.translate((a.x+b.x)/2,(a.y+b.y)/2+(course.shelter?81:-36)*scale);
    ctx.scale(scale,scale);art.wind(0,0,Math.sign(wind*(goal.x-here.x)),clock);ctx.restore();
  }
  if(review>=0){
    const s=shots[review],start=screen(s.start.x,s.start.y),end=screen(s.end.x,s.end.y);
    const v=reducedMotion ? .52 : Math.min(1,((now-ghostAt)%2200)/1500);
    const h=liftLimit(s)*scale/4;
    const arc=u=>{
      const k=Post.fraction(u,s.brake);
      return [start.x+(end.x-start.x)*k,start.y+(end.y-start.y)*k-4*h*u*(1-u)];
    };
    ctx.save();ctx.globalAlpha=practice ? .38 : .75;ctx.setLineDash([3,6]);
    line(Array.from({length:41},(_,i)=>arc(i/40)),'#8b5b43',1.8);
    ctx.setLineDash([]);
    if(s.brake!=null)ellipse(...arc(s.brake),5,5,'#53775c');
    const [x,y]=arc(v);
    if(xiaArt?.naturalWidth&&!practice){
      ctx.save();ctx.globalAlpha=.48;ctx.translate(x,y);ctx.scale(Math.sign(end.x-start.x)*scale*characterScale(),scale*characterScale());
      drawXia(Math.sin(Math.PI*v),0,0);ctx.restore();
    }
    line([[end.x-6,end.y-6],[end.x+6,end.y+6]],'#85452e',2);
    line([[end.x+6,end.y-6],[end.x-6,end.y+6]],'#85452e',2);
    ctx.restore();
  }
  // The last letter comes to rest in the slot after the feet touch down.
  if(state==='arrived'&&flight.dest.finish&&flight.result!=='miss'){
    const v=reducedMotion?1:clamp((now-flight.startTime-flight.duration)/420,0,1);
    const from=screen(flight.end.x,flight.end.y);
    const dest=screen(goal.x+.66*goal.rx-8,goal.y-50);
    ctx.save();ctx.translate(from.x+(dest.x-from.x)*v,from.y-52*scale+(dest.y-from.y+52*scale)*v-scale*40*Math.sin(Math.PI*v));
    art.letter(0,0,scale*(1-.5*v),-.26*v);ctx.restore();
  }
  if(state==='jumping' && flight.brake!=null){
    const p=screen(flight.end.x,flight.end.y);
    ellipse(p.x,p.y,11*scale,5*scale,'#416a59');
    ellipse(p.x,p.y,6*scale,2*scale,'#fff3d9');
  }
  if((run||practice)&&state==='charging'){
    const shot=calculate(),p=screen(shot.end.x,shot.end.y);
    const size=Math.max(.63,scale);
    ctx.save();ctx.translate(p.x,p.y);
    ctx.scale(size,size);
    ellipse(0,0,13,5,shot.result==='miss'?'#65473966':'#23604e');
    line([[0,-16],[0,-1]],'#845331',1.6);
    art.letter(0,-24,1.12,Math.sin(clock*.006)*.13);
    ctx.restore();
  }
}

function update(dt) {
  if(state==='ready'&&course&&!practice){
    wind=Post.windAt(course.wind,now-gustStart);weather();
  }
  if(state==='charging')power=chargePower(now-chargeStart);
  if(state==='arrived'&&now-flight.startTime-flight.duration>460){
    state='over';showModal(practice?'over':'delivered');
  }
  if(state==='jumping'){
    const t=clamp((now-flight.startTime)/flight.duration,0,1);
    const k=Post.fraction(t,flight.brake);
    player.x=flight.start.x+(flight.end.x-flight.start.x)*k;
    player.y=flight.start.y+(flight.end.y-flight.start.y)*k;
    if(t>=1)land();
  }
  if(state==='falling'&&now-flight.fallStart>630){state='over';showModal('over');}
  if(state==='settling'||state==='ready'||state==='charging'){
    const desired=cameraTarget();const ease=reducedMotion?1:1-Math.exp(-dt*8);camera.x+=(desired.x-camera.x)*ease;camera.y+=(desired.y-camera.y)*ease;
    if(state==='settling'&&Math.abs(camera.x-desired.x)<8&&Math.abs(camera.y-desired.y)<5){state='ready';jumpButton.disabled=false;updateChargeUI(false);if(run)$('first-hint').style.opacity='1';}
  }
  landBounce=Math.max(0,landBounce-dt*3);
  for(const p of particles){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vz-=120*dt;}
  particles=particles.filter(p=>p.life>0);
  if(toastUntil && now>toastUntil){toastUntil=0;$('toast').classList.remove('show');}
}
function liftLimit(shot) {
  const top=Math.max(chapterBottom,course?(height<460?46:88):0)+110*scale*characterScale();
  const clearance=point=>Math.max(0,(screen(point.x,point.y).y-top)/scale);
  const limit=(Math.sqrt(clearance(shot.start))+Math.sqrt(clearance(shot.full||shot.end)))**2;
  return Math.min(4*(100+shot.p*90+Post.lift(shot.here.cloud)),limit);
}
function jumpLift(t){return t*(1-t)*liftLimit(flight);}
function draw(){
  ctx.clearRect(0,0,width,height);background(now);
  for(let i=platforms.length-1;i>=Math.max(0,current-1);i--){const p=platforms[i],s=screen(p.x,p.y);if((i===current||i===current+1||s.x-p.rx*scale>0&&s.x+p.rx*scale<width)&&s.y>-100&&s.y<height+180){ctx.save();if(i!==current+1&&i!==current)ctx.globalAlpha=i===current+2 ? .32 : .13;island(p,i===current+1);ctx.restore();}}
  if(course?.shelter)island(course.shelter,true);
  preview();
  let z=0;
  if(state==='jumping'){const t=clamp((now-flight.startTime)/flight.duration,0,1);z=jumpLift(t);}
  if(state==='falling')z=-Math.pow((now-flight.fallStart)/630,2)*200;
  if(state!=='over'&&state!=='review')girl(player.x,player.y,z,state==='charging'?power:0);
  for(const part of particles){const p=screen(part.x,part.y-part.z);ctx.save();ctx.globalAlpha=Math.min(part.life,1);ctx.translate(p.x,p.y);ctx.rotate(part.life*4);ellipse(0,0,part.size*scale,part.size*.5*scale,part.color);ctx.restore();}

}
function wake(){
  if(framePending||document.hidden||!overlay.hidden)return;
  framePending=true;
  requestAnimationFrame(frame);
}
function frame(time){
  framePending=false;
  if(document.hidden||!overlay.hidden)return;
  now=gameTime();
  const dt=Math.min((time-lastFrame)/1000,.05);lastFrame=time;
  update(dt);draw();
  // A changing gust is gameplay information, even with reduced motion.
  const gust=state==='ready'&&course?.wind==='*'&&!practice;
  if(!reducedMotion||(state!=='ready'&&state!=='review')||gust||particles.length||toastUntil)wake();
}
for(const img of Object.values(sketches))img.addEventListener?.('load',wake,{once:true});
reset();resize();
})();
