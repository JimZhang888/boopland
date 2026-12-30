(() => {
'use strict';
const $=id=>document.getElementById(id), tr=(key,v)=>BooplandI18n.t(key,v);
const {patterns,shapes,colors,boards,N,thread,piece,draft,study}=Loom;
const {dyes}=Ink, motion=matchMedia('(prefers-reduced-motion: reduce)');
const board=$('board'), range=$('range'), sheet=$('sheet'), content=$('content');
const icons={
 back:'M22 12Q12 11 2 12M10 5Q8 8 2 12Q7 15 10 19',
 album:'M5 4Q12 1.8 20 3L21 20L6 22Q3 21 4 18ZM4 19Q5 17 8 17L20 16M8 4L8 17M10 19L18 18 M13 18L13 23L15 21L17 22L17 18',
 help:'M22 12C22 25 2 26 2 12C2 -1 22 -2 22 12ZM9 9C9 4 17 5 15 10C14 12 11 11 12 14M12 17L12 17.4',
 chevron:'M5 9L12 16L20 8', undo:'M3 11C10 2 22 6 21 14Q20 23 9 20M4 4L3 11L10 12',
 reset:'M20 10C16 -3 1 4 3 15C5 25 21 23 21 13M14 9L21 10L21 3',
 play:'M6 4Q6 1 9 3L21 11Q22 12 20 13L8 21Q6 22 6 19Z', pause:'M8 4L8 20M16 4L16 20',
 prev:'M5 4L5 20M19 4L8 12L19 20Z',next:'M19 4L19 20M5 4L16 12L5 20Z',
 raise:'M3 13L12 18L21 13M3 17L12 22L21 17M12 2L3 7L12 12L21 7Z',
 cut:'M8 15L19 3Q21 5 13 12M16 15L5 3Q3 5 11 12M9 18A3.4 3.4 0 1 0 2.2 18A3.4 3.4 0 1 0 9 18M22 18A3.4 3.4 0 1 0 15 18A3.4 3.4 0 1 0 22 18',
 eye:'M1 12Q12 -3 23 12Q12 27 1 12ZM16 12A4 4 0 1 0 8 12A4 4 0 1 0 16 12',
 check:'M4 13L10 19L21 5',plus:'M4 12L20 12M12 4L12 20',minus:'M5 12L19 12',
 hint:'M9 16C9 13 5 13 5 9C4 0 18 -1 19 8C19 13 15 14 15 16ZM9 19H15M11 22H13M10 9L12 12L14 9M12 12V16',
 download:'M12 2L12 16M6 10L12 16L18 10M3 15L3 21Q11 22 21 21L21 15',
 close:'M5 5L19 19M19 5L5 19', keep:'M5 4Q13 2 19 4L19 22L12 16L5 22ZM9 9L11 11L15 7',
 hand:'M12 2L18 21L2 9L22 9L6 21Z',
 loop:'M12 2C18 2 22 7 22 12C22 23 4 26 2 13L10 4L20 11L14 20L4 16L4 7L15 3L20 16L8 20L4 7',
 arrow:'M2 12Q14 13 22 12M15 5L22 12L15 19',remove:'M3 6H21M9 6V3H15V6M6 7L7 21H17L18 7M10 10V17M14 10V17'
};
function node(tag,className,value){
  const el=document.createElement(tag);if(className)el.className=className;if(value!=null)el.textContent=value;return el;
}
function svg(name,w=1.65) {
  const el=document.createElementNS('http://www.w3.org/2000/svg','svg');
  el.setAttribute('viewBox','0 0 24 24');el.setAttribute('aria-hidden','true');
  const d=icons[name]||'M2 13Q13 14 22 10';
  el.innerHTML='<path d="'+d+'" fill="'+(['play','prev','next'].includes(name)?'#bdc79e':'none')+'" stroke="currentColor" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
  if(name==='album') el.innerHTML+='<path d="M11 10Q8 7 12 7Q14 3 16 7Q20 8 17 11Q16 15 13 13Q9 14 11 10Z" stroke="#986042" stroke-width=".9" fill="#eea167"/><circle cx="14" cy="10" r="1.4" fill="#fff7c9"/>';
  return el;
}
function label(el,key,v){el.title=tr(key,v);el.setAttribute('aria-label',el.title)}
function pressed(el,yes){el.setAttribute('aria-pressed',String(yes))}
function button(icon,key,fn,caption=false,cls='') {
  const b=node('button',cls);b.onclick=fn;
  if(icon)b.append(svg(icon));
  if(key){label(b,key);if(caption)b.append(node('span','',tr(key)))}
  return b;
}
function setButton(id,icon,key) {
  const el=$(id);el.replaceChildren(svg(icon),node('span','',tr(key)));label(el,key);
}
function animate(el,frames,duration=320){
  if(!motion.matches)el.animate?.(frames,{duration,easing:'ease-out'});
}
document.querySelectorAll('[data-icon]').forEach(el=>el.prepend(svg(el.dataset.icon)));
const swatches=colors.map((color,i)=>{
  const el=button(null,null,()=>changeThread('color',i));
  const canvas=Ink.surface(180);Ink.spool(canvas,i);el.append(canvas);$('palette').append(el);return el;
});
const slots=Array.from({length:4},(_,i)=>{
  const b=button(null,null,()=>selectLayer(i));
  $('layers').append(b);return b;
});
const add=button('plus','add',()=>edit(()=>{
  const used=work().layers, last=active(), order=[0,1,2,4,3,5,6];
  const step=[last.step>15?10:19,15,9,20,6].find(k=>!used.some(l=>l.step===k));
  used.push(thread(step,order.find(i=>!used.some(l=>l.color===i)),used.length>2?0:1));
  state.free.active=used.length-1;
},true)); add.id='add';$('layers').append(add);

// The active challenge can be put down while editing the free piece.
const key='boopland:thread-bloom:v1', feed=window.BooplandFeed;
let storage,volatile=false;
const fresh=()=>({mode:'free',free:Loom.start(),study:study(0),scores:patterns.map(()=>0),album:[],undo:[],seen:false});
function read(){
  const base=fresh();
  try {
    storage=feed?.storage??window.BooplandStorage??localStorage;
    const s=JSON.parse(storage.getItem(key));
    if(s && typeof s==='object'){
      const valid=Loom.validPiece;
      if(valid(s.free))base.free=s.free;
      if(Loom.validStudy(s.study)){base.study=s.study;if(s.mode==='study')base.mode='study'}
      if(Array.isArray(s.scores))base.scores=patterns.map((_,i)=>[1,2].includes(s.scores[i])?s.scores[i]:0);
      for(const name of ['undo','album'])if(Array.isArray(s[name]))base[name]=s[name].filter(valid).slice(-64);
      base.seen=!!s.seen;
    }
  }catch{volatile=!storage}
  const n=feed?.pick(patterns.length);
  if(n!=null){base.mode='study';base.study=study(n)}
  return base;
}
const state=read(), copy=x=>JSON.parse(JSON.stringify(x));
let testUndo=[], lastSaved='',dirty=false;
const sameWork=(a,b)=>a.shape===b.shape&&JSON.stringify(a.layers)===JSON.stringify(b.layers);
// Keep the canvas local, but read the current gallery before an explicit edit.
// A deleted picture must not reappear when an older tab saves its brush settings.
function syncCollection(){
  if(feed||!storage||dirty)return;
  try{
    const raw=storage.getItem(key);
    if(!raw||raw===lastSaved)return;
    const stored=JSON.parse(raw);
    if(Array.isArray(stored?.album))state.album=stored.album.filter(Loom.validPiece).slice(-64);
    if(Array.isArray(stored?.scores))state.scores=state.scores.map((v,i)=>
      [1,2].includes(stored.scores[i])?Math.max(v,stored.scores[i]):v);
  }catch{}
}
function save(collectionEdit=false){
  if(!dirty&&lastSaved===JSON.stringify(state))return;
  if(!collectionEdit)syncCollection();
  const data=JSON.stringify(state);
  try{storage.setItem(key,data);lastSaved=data;dirty=false;volatile=false}
  catch{volatile=true;dirty=true}
}
const testing=()=>state.mode==='study', level=()=>patterns[state.study.level];
const complete=()=>testing()&&state.study.index===level().layers.length;
const work=()=>testing()?piece(state.study):state.free;
const active=()=>testing()?state.study.working:state.free.layers[state.free.active];
const goal=()=>level().layers[state.study.index];
const history=()=>testing()?testUndo:state.undo;
const snap=()=>copy(testing()?state.study:state.free);
let preview=false,clue=false,flash=null,flashTimer,focused=false,focusTimer;
let player=null,spin=null,raf=0,drag=null,slider=null,card=null,iconShape=null;
let size=0,hand=false;
function note(){
  let msg='',tone='';
  if(player)msg=tr('watch');
  else if(preview)msg=tr('original');
  else if(complete()&&flash){
    msg=tr(flash.key,flash.values);tone=flash.tone;
  }else if(complete()){
    msg=tr(state.study.clean?'perfect':'finished',{n:state.study.level+1});
    tone='good';
  }else if(flash){msg=tr(flash.key,flash.values);tone=flash.tone}
  else if(testing()){
    if(spin?.certified) {msg=tr('right');tone='good'}
    else if(clue)msg=tr('answer',{color:tr(colors[goal().color]),n:goal().step});
    else msg=tr(state.study.level===0?'lesson':'trace',{color:tr(colors[goal().color])});
  }else if(hand)msg=tr('knot',{n:active().knots?.length||0});
  else msg=tr(state.seen?'drag':'welcome');
  if(feed&&!flash&&!complete()&&!player)msg+=' · '+feed.saveNote;
  const m=$('message');m.textContent=msg;m.className=tone;
}
function say(key,tone='',values={},ms=2700){
  clearTimeout(flashTimer);flash=key?{key,tone,values}:null;note();
  if(!flash)return;
  if(tone==='bad')animate(board,[{transform:'translateX(-3px)'},{transform:'translateX(4px)'},{transform:'none'}],220);
  animate($('message'),[{opacity:.28},{opacity:1}],185);
  flashTimer=setTimeout(()=>{flash=null;note()},ms);
}
function draw(){
  const p=preview?piece(state.study,true):work();
  const opt={cssWidth:size,moving:!!spin||!!(player&&!player.paused),shine:spin?.shine};
  if(player)opt.count=player.pos;
  else if(spin)opt.count=spin.pos;
  else if(testing()&&!complete()&&!preview){
    opt.target=goal();opt.level=state.study.level;opt.reveal=clue;
  }
  opt.hand=hand&&!testing()&&!player&&!spin;
  opt.focus=!hand&&!spin&&!preview&&!player&&!complete()&&focused;
  Ink.draw(board,p,opt);
}
function resize(){
  const box=$('stage').getBoundingClientRect();
  size=Math.max(1,Math.floor(Math.min(box.width,box.height)));
  const resolution=Math.min(1960,Math.max(720,Math.round(size*Math.max(2,devicePixelRatio))));
  board.style.width=board.style.height=size+'px';
  if(board.width!==resolution)board.width=board.height=resolution;
  draw();
}
function updateValue(){
  const step=active().step;
  range.value=step;
  $('distance').textContent=step;range.style.setProperty('--pct',((step-1)/22*100)+'%');
  board.setAttribute('aria-valuenow',step);
  board.setAttribute('aria-valuetext',tr('by',{n:step}));
  $('less').disabled=range.disabled||step===1;
  $('more').disabled=range.disabled||step===23;
}
function update(){
  const isTest=testing(),done=complete(), p=work(), cur=active(), frozen=done||!!player||preview;
  $('page').style.setProperty('--dye',dyes[cur.color][0]);
  pressed($('free'),!isTest);pressed($('study'),isTest);
  $('select').querySelector('span').textContent=isTest?tr('pattern',{n:state.study.level+1}):tr('shape',{name:tr(shapes[p.shape]),n:boards[p.shape].length});
  label($('select'),isTest?'levels':'shapes');
  if(iconShape!==p.shape) {
    iconShape=p.shape;
    Ink.draw($('select').querySelector('canvas'),{shape:p.shape,layers:[thread(16,0)],active:0},{simple:true,bow:false,bold:2.1});
  }
  $('undo').disabled=!history().length||!!player||done||preview;
  $('reset').disabled=!!player;
  $('replay').disabled=!!player;
  $('arrange').hidden=isTest;
  $('cut').disabled=p.layers.length===1||!!player;
  $('raise').disabled=p.layers.length===1||!!player;
  $('eye').hidden=!isTest||done;
  $('eye').disabled=!!player;pressed($('eye'),preview);
  $('collect').hidden=!done;
  $('hint').hidden=!isTest||done;pressed($('hint'),clue);
  const howMany=isTest?level().layers.length:p.layers.length;
  slots.forEach((slot,i)=>{
    slot.hidden=i>=howMany;if(slot.hidden)return;
    const filled=isTest&&i<state.study.index;
    const l=isTest?level().layers[i]:p.layers[i];
    const r=node('span','ribbon');
    r.style.setProperty('--swatch',dyes[l.color][1]);
    r.style.height=[3,5,7][l.width]+'px';
    slot.replaceChildren(filled?svg('check'):node('span','',i+1),r);
    slot.disabled=isTest||!!player;
    slot.style.setProperty('--dye',dyes[l.color][0]);
    label(slot,'layer',{n:i+1,color:tr(colors[l.color])});
    pressed(slot,p.active===i&&!done);
  });
  add.hidden=isTest||howMany===4;add.disabled=!!player;
  label(add,'add');
  swatches.forEach((el,i)=>{pressed(el,i===cur.color);label(el,colors[i]);el.disabled=frozen});
  range.disabled=frozen;updateValue();
  board.setAttribute('aria-disabled',String(frozen));
  $('hand').hidden=isTest;pressed($('hand'),hand);
  $('gauge').hidden=isTest;
  if(!isTest){
    const k=['fine','silk','thick'][cur.width];
    $('gauge').replaceChildren(svg('gauge',[1.3,3.2,5.8][cur.width]));
    label($('gauge'),'weight',{w:tr(k)});
  }
  $('commit').classList.toggle('btn-next',done);
  $('commit').disabled=preview;
  if(done && state.study.level===patterns.length-1)setButton('commit','check','levels');
  else if(done)setButton('commit','arrow','advance');
  else if(isTest)setButton('commit','loop','wind');
  else setButton('commit','keep','save');
  $('tune').hidden=$('actions').hidden=!!player;
  $('player').hidden=!player;
  $('download').disabled=preview;
  if(player)updatePlayer();
  draw();note();
}
function markFocus(){
  clearTimeout(focusTimer);focused=true;
  focusTimer=setTimeout(()=>{focused=false;draw()},950);
}
function push(old){
  if(JSON.stringify(old)===JSON.stringify(snap()))return false;
  const stack=history();
  stack.push(old);if(stack.length>64)stack.shift();
  if(!testing())state.seen=true;
  return true;
}
function endTouch(){
  if(drag||slider) {
    const old=(drag||slider).old;drag=slider=null;
    push(old);save();update();
  }
}
function edit(fn,weave=false){
  endTouch();finishSpin();
  if(player||complete()||preview)return;
  const saved=snap();
  fn();say(null);
  if(!push(saved))return;
  save();
  if(weave)beginSpin(work().active,false);
  else{markFocus();update()}
}
function selectLayer(i) {
  endTouch();finishSpin();
  if(testing()||player||!state.free.layers[i])return;
  state.free.active=i;markFocus();save();update();
}
function changeThread(k,value){
  edit(()=>{active()[k]=value});
}
function changeStep(amount) {
  changeThread('step',Math.max(1,Math.min(23,active().step+amount)));
}
function undo(){
  endTouch();finishSpin();
  if(!history().length||complete()||player||preview)return;
  if(testing()){
    const clean=state.study.clean;state.study=testUndo.pop();state.study.clean=clean;
  }else state.free=state.undo.pop();
  focused=false;say(null);save();update();
}

// A manual replay is seekable. Brief automatic windings never delay saving
// a solved layer or require waiting before the next interaction.
function frame(now){
  raf=0;
  if(document.hidden)return;
  const anim=player||spin;
  if(!anim||anim.paused)return;
  const dt=Math.max(0,Math.min(54,now-(anim.time??now)));
  anim.time=now;
  anim.pos=Math.min(anim.total,anim.pos+dt*anim.rate);
  if(anim.pos>=anim.total){
    if(spin?.certified){
      anim.shine=(anim.shine||0)+dt/490;
      if(anim.shine<1){
        draw();raf=requestAnimationFrame(frame);return;
      }
    }
    if(player){anim.paused=true;updatePlayer();draw()}
    else finishSpin();
    return;
  }
  draw();if(player)showTime();
  raf=requestAnimationFrame(frame);
}
function queue(){cancelAnimationFrame(raf);raf=requestAnimationFrame(frame)}
function finishSpin(){
  if(!spin)return;
  cancelAnimationFrame(raf);spin=null;note();draw();
}
function beginSpin(i,certified){
  const n=boards[work().shape].length;
  focused=false;
  if(!motion.matches&&!document.hidden){
    spin={pos:n*i,total:n*(i+1),rate:n/(certified?860:1060),certified};
    queue();
  }
  update();
}
function showTime(){
  const x=Math.floor(player.pos);
  $('seek').value=x;$('seek').style.setProperty('--pct',x/player.total*100+'%');
  const label=x+' / '+player.total;
  if($('clock').textContent!==label)$('clock').textContent=label;
  $('prev').disabled=x===0;$('next').disabled=x===player.total;
}
function updatePlayer(){
  $('speed').textContent=player.speed+'×';
  $('seek').max=player.total;
  if(player.pos>=player.total)setButton('play','reset','replay');
  else if(player.paused)setButton('play','play','resume');
  else setButton('play','pause','pause');
  showTime();
}
function replay(){
  endTouch();finishSpin();preview=false;focused=false;
  const p=work();
  player={pos:0,total:p.layers.length*boards[p.shape].length,speed:1,rate:.014,paused:false};
  update();queue();
}
function stop(){
  if(!player)return;
  cancelAnimationFrame(raf);player=null;update();
}
function toggle(){
  if(!player){replay();return}
  if(player.pos>=player.total){player.pos=0;player.paused=true}
  player.paused=!player.paused;
  player.time=null;updatePlayer();
  if(!player.paused)queue();
}
function seek(t){
  player.paused=true;
  player.pos=Math.max(0,Math.min(t,player.total));updatePlayer();draw();
}
$('prev').onclick=()=>seek(Math.ceil(player.pos)-1);
$('next').onclick=()=>seek(Math.floor(player.pos)+1);
$('speed').onclick=()=>{
  player.speed=player.speed===4?.5:player.speed*2;
  player.rate=player.speed*.014;updatePlayer();
};
$('seek').oninput=e=>seek(Number(e.target.value));
$('play').onclick=toggle;$('stop').onclick=stop;
$('replay').onclick=replay;
$('undo').onclick=undo;
$('less').onclick=()=>changeStep(-1);
$('more').onclick=()=>changeStep(1);
$('hand').onclick=()=>{
  endTouch();finishSpin();
  if(testing()||player)return;
  hand=!hand;say(null);update();
};
$('gauge').onclick=()=>{
  changeThread('width',(active().width+1)%3);
  say(['fine','silk','thick'][active().width]);
};
$('cut').onclick=()=>edit(()=>{
  const p=work();
  p.layers.splice(p.active,1);p.active=Math.min(p.active,p.layers.length-1);
});
$('raise').onclick=()=>edit(()=>{
  const p=work();
  // A top layer wraps to the bottom.
  const el=p.layers.splice(p.active,1)[0];
  p.active=(p.active+1)%(p.layers.length+1);p.layers.splice(p.active,0,el);
});
function moveTo(v){
  if(!drag&&!slider)return;
  if(v!==active().step){active().step=v;flash=null;note();updateValue()}
  markFocus();draw();
}
range.onpointerdown=e=>{
  if(drag||slider||range.disabled||!e.isPrimary){e.preventDefault();return}
  finishSpin();slider={old:snap()};
};
range.oninput=()=>{
  if(range.disabled||drag){updateValue();return}
  if(!slider){finishSpin();slider={old:snap()}}
  moveTo(Number(range.value));
};
range.onchange=range.onblur=endTouch;
function pegAt(e){
  const rect=board.getBoundingClientRect();
  const x=(e.clientX-rect.left)/rect.width*1000,y=(e.clientY-rect.top)/rect.height*1000;
  let dist=Infinity,id=0;
  const shape=work().shape, pins=boards[shape];
  // Either ring can be used on a twin board.
  pins.forEach(([u,v],i)=>{
    const d=Math.hypot(x-u,y-v);if(d<dist){dist=d;id=i%N}
  });
  return {step:Math.min(id,N-id),dist,id};
}
// Consume a flick on the loom itself so touch browsers do not swallow
// the following tap as a request to stop momentum scrolling.
board.addEventListener('touchmove',e=>{if(drag&&e.cancelable)e.preventDefault()},{passive:false});
board.onpointerdown=e=>{
  if(e.button!==0||slider||drag||!e.isPrimary)return;
  finishSpin();
  if(player||complete()||preview)return;
  const peg=pegAt(e);
  if(hand&&!testing()){
    if(peg.dist>Math.max(50,23500/size))return;
    edit(()=>{
      const layer=active(), knots=layer.knots||[];
      const old=knots.indexOf(peg.id);
      if(!peg.id)knots.length=0;
      else if(old>=0)knots.length=old;
      else knots.push(peg.id);
      if(knots.length)layer.knots=knots;
      else delete layer.knots;
    });
    return;
  }
  board.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,old:snap(),step:active().step,x:e.clientX,y:e.clientY,pin:peg.dist<Math.max(50,23500/size),moved:false};
  if(drag.pin&&peg.step)moveTo(peg.step);
};
board.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>5)drag.moved=true;
  if(!drag.moved)return;
  if(drag.pin){const peg=pegAt(e);if(peg.step)moveTo(peg.step)}
  else moveTo(Math.max(1,Math.min(23,drag.step+Math.round((e.clientX-drag.x)*29/size))));
};
board.onpointerup=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const tap=!drag.pin&&!drag.moved;
  endTouch();
  if(tap)replay();
};
board.onlostpointercapture=board.onpointercancel=e=>{if(drag?.id===e.pointerId)endTouch()};
window.addEventListener('pointerup',()=>{if(slider)endTouch()});
window.addEventListener('pointercancel',()=>{if(slider)endTouch()});

function switchMode(mode){
  endTouch();stop();finishSpin();focused=false;preview=clue=false;
  hand=false;state.mode=mode;flash=null;save();update();
}
function load(n){
  testUndo=[];state.study=study(n);
  switchMode('study');
}
$('free').onclick=()=>switchMode('free');
$('study').onclick=()=>testing()?open('levels'):switchMode('study');
$('select').onclick=()=>open(testing()?'levels':'shapes');
$('reset').onclick=()=>{
  if(testing())load(state.study.level);
  else {
    edit(()=>{state.free=Loom.blank()},true);
    say('new');
  }
};
$('eye').onclick=()=>{
  endTouch();finishSpin();
  preview=!preview;focused=false;flash=null;update();
};
$('hint').onclick=()=>{
  endTouch();finishSpin();preview=false;
  clue=!clue;flash=null;
  if(clue)state.study.clean=false;
  save();update();
};
function check(){
  const s=state.study;
  if(complete()){
    if(s.level+1===patterns.length)open('levels');
    else load(s.level+1);
    return;
  }
  if(!Loom.match(active(),goal())){
    s.clean=false;save();
    if(active().color!==goal().color)say('wrongColor','bad',{color:tr(colors[goal().color])});
    else say(active().step<goal().step?'higher':'lower','bad');
    return;
  }
  testUndo=[];clue=false;flash=null;focused=false;
  s.index++;
  if(complete()){
    state.scores[s.level]=Math.max(state.scores[s.level],s.clean?2:1);
    animate($('commit'),[{transform:'scale(.94)'},{transform:'scale(1.04)'},{transform:'none'}],480);
  }else s.working=draft(s.level,s.index);
  save();beginSpin(s.index-1,true);
}
$('commit').onclick=()=>{
  endTouch();finishSpin();
  if(testing())check();else collect();
};
$('collect').onclick=()=>{finishSpin();collect()};
function collect(){
  syncCollection();
  const p=copy(work());
  const found=state.album.findIndex(a=>sameWork(a,p));
  if(found>=0)state.album.splice(found,1);
  if(state.album.length>=64){say('full','bad');return}
  state.album.push(p);save(true);
  animate($('album'),[{transform:'rotate(-12deg)'},{transform:'rotate(10deg) scale(1.13)'},{transform:'none'}],480);
  say(volatile?'session':feed?'temporary':'kept',volatile?'bad':'good');
}
function download(p){
  try{
    const image=Ink.surface(2048);
    Ink.draw(image,p,{paper:true,simple:true});
    const a=node('a');a.href=image.toDataURL('image/png');a.download='thread-bloom-'+p.layers.map(l=>l.step).join('-')+'.png';
    (sheet.open?content:document.body).append(a);
    a.click();a.remove();
  }catch{if(sheet.open)content.append(node('p','warn',tr('exportFail')));else say('exportFail','bad')}
}
$('download').onclick=()=>download(work());
$('album').onclick=()=>open('album');$('help').onclick=()=>open('help');
function close(){sheet.close();card=null;content.replaceChildren()}
$('close').onclick=close;
sheet.oncancel=e=>{e.preventDefault();close()};
sheet.onclick=e=>{
  if(e.target!==sheet)return;
  const box=sheet.getBoundingClientRect();
  if(e.clientX<box.left||e.clientY<box.top||e.clientX>box.right||e.clientY>box.bottom)close();
};
function open(name,index=0){
  endTouch();finishSpin();
  if(name==='album')syncCollection();
  if(player&&!player.paused)toggle();
  card={name,index};fillSheet();
  if(!sheet.open)sheet.showModal();
  sheet.scrollTop=0;
}
function thumb(p,size=210){
  const c=Ink.surface(size);Ink.draw(c,p,{simple:true,bold:size<300?1.8:1});return c;
}
function fillSheet(){
  const {name,index}=card;
  content.replaceChildren();$('heading').textContent=tr(name);
  const row=node('div','row'),grid=node('div','grid');
  const note=text=>content.append(node('p','note',text));
  if(name==='shapes'){
    shapes.forEach((shape,i)=>{
      const b=button(null,shape,()=>{
        close();edit(()=>{state.free.shape=i});
      });
      pressed(b,state.free.shape===i);
      b.append(thumb({...state.free,shape:i}),node('span','',tr(shape)));grid.append(b);
    });
    content.append(grid);note(tr('twoRings'));
  }else if(name==='levels'){
    note('✓ '+state.scores.filter(Boolean).length+' / '+patterns.length+'　 ★ '+state.scores.filter(s=>s===2).length+'　 '+tr('stars'));
    grid.classList.add('levels');
    patterns.forEach((p,i)=>{
      const score=state.scores[i];
      const b=button(null,null,()=>{close();if(i!==state.study.level)load(i)},false,'tile');
      label(b,'pattern',{n:i+1});b.append(node('span','',i+1));
      if(score){b.classList.add(score===2?'gold':'won');b.append(node('i','',score===2?'★':'✓'))}
      b.classList.toggle('current',i===state.study.level);grid.append(b);
    });
    content.append(grid);
    if(state.scores.every(Boolean))note(tr('all'));
  }else if(name==='album'){
    if(!state.album.length){
      const empty=node('div','empty');empty.append(svg('album'),node('p','',tr('empty')));
      content.append(empty);
    }else{
      note(state.album.length+' / 64 · '+(feed?feed.saveNote:tr(volatile?'session':'local')));
      for(let i=state.album.length-1;i>=0;i--){
        const b=button(null,null,()=>open('work',i));
        label(b,'number',{n:i+1});b.append(thumb(state.album[i]));grid.append(b);
      }
      content.append(grid);
    }
  }else if(name==='work'||name==='delete'){
    const p=state.album[index],c=thumb(p,810);c.className='preview';content.append(c);
    if(name==='work'){
      row.append(button('back','album',()=>open('album')),button(null,'edit',()=>{
        close();switchMode('free');edit(()=>{state.free=copy(p)});
      },true,'primary'),button('download','download',()=>download(p)),button('remove','delete',()=>open('delete',index),false,'warn'));
    }else{
      row.append(button(null,'cancel',()=>open('work',index),true,'outlined'),button(null,'erase',()=>{
        syncCollection();
        const at=state.album.findIndex(a=>sameWork(a,p));
        if(at>=0){state.album.splice(at,1);save(true)}
        open('album');
      },true,'primary'));
    }
    content.append(row);
  }else{
    const ex=node('div','example');ex.append(thumb(Loom.blank(),240));content.append(ex);
    for(const [h,p] of [['step','rule'],['free','paint'],['hand','handHelp'],['study','how'],['keys','shortcuts']]){
      content.append(node('h3','',tr(h)),node('p','',tr(p)));
    }
    note(feed?feed.saveNote:tr(volatile?'session':'local'));
  }
}
function translate(){
  document.querySelectorAll('[data-tip]').forEach(el=>label(el,el.dataset.tip));
  flash=null;update();if(card)fillSheet();
}
window.addEventListener('boopland:languagechange',translate);
window.addEventListener('keydown',e=>{
  if(sheet.open||e.altKey||e.isComposing||drag||slider)return;
  const key=e.key.toLowerCase();
  if(key==='escape'){
    if(player)stop();else if(hand)$('hand').click();else if(preview)$('eye').click();else finishSpin();
    return;
  }
  if((e.ctrlKey||e.metaKey)&&(e.shiftKey||key!=='z'))return;
  if(e.target.tagName==='INPUT'&&['arrowleft','arrowright','arrowup','arrowdown','home','end'].includes(key))return;
  if(key===' '&&(e.target.closest('a,button')))return;
  if(key==='h'&&!e.repeat&&!player&&!testing()){$('hand').click();return}
  if(![' ','p','arrowleft','arrowright','arrowup','arrowdown','z','r','+','-','home','end','1','2','3','4','5','6','7','enter'].includes(key))return;
  if(key==='enter'&&e.target!==board&&e.target!==document.body)return;
  e.preventDefault();
  if(key===' '||key==='p'){if(!e.repeat)toggle();return}
  if(player){
    if(key==='arrowleft')$('prev').click();
    if(key==='arrowright')$('next').click();
    return;
  }
  if(key==='enter'){if(!e.repeat)$('commit').click();return}
  if(key==='r')$('reset').click();
  else if(key==='z')$('undo').click();
  else if(['arrowleft','arrowdown','-'].includes(key))changeStep(-1);
  else if(['arrowright','arrowup','+'].includes(key))changeStep(1);
  else if(key==='home'||key==='end')changeThread('step',key==='home'?1:23);
  else if(Number(key))swatches[Number(key)-1].click();
});
function suspend(){
  endTouch();finishSpin();cancelAnimationFrame(raf);
  if(player){player.paused=true;player.time=null;updatePlayer()}
  if(dirty)save();
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});
document.addEventListener('freeze',suspend);
window.addEventListener('pagehide',suspend);
window.addEventListener('blur',endTouch);
window.addEventListener('pageshow',resize);
new ResizeObserver(resize).observe($('stage'));
resize();translate();
if(!testing()&&!state.seen)beginSpin(state.free.layers.length-1,false);
save();
if(volatile)say('session','bad');
})();
