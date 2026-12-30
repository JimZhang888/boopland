(() => {
 'use strict';
  const localProgress = window.BooplandProgress({collection:{field:'pieces', limit:24, valid:p=>isPiece(p)}});
 const $=id=>document.getElementById(id), {t}=window.BooplandI18n, feed=window.BooplandFeed;
 const board=$('glass'), ctx=board.getContext('2d'), paint=ChimePaint;
 const limit=(n,min,max)=>Math.max(min,Math.min(max,n)), reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const storeKey='boopland:glass-chime:v1';
 const motifs=['koi','sakura','sprig','whale','bun','moon','snow','hills'];
 const isIndex=n=>Number.isInteger(n)&&n>=0&&n<8;
 const validStroke=p=>Array.isArray(p)&&p.length>0&&p.length<=220&&p.every(pair=>
  Array.isArray(pair)&&pair.length===2&&pair.every(n=>Number.isFinite(n)&&Math.abs(n)<250));
 const isFace=n=>n===undefined||Number.isInteger(n)&&n>=0&&n<360;
 const isPiece=o=>o&&isFace(o.face)&&isIndex(o.tag)&&isIndex(o.glass)&&Number.isFinite(o.size)&&o.size>=0&&o.size<=1&&
  Array.isArray(o.marks)&&o.marks.length<=12&&o.marks.every(a=>a&&isFace(a.face)&&isIndex(a.m)&&(a.dots?validStroke(a.dots):
  [a.x,a.y,a.z,a.r].every(Number.isFinite)&&Math.abs(a.x)<=146&&a.y>=10&&a.y<=220&&a.z>0&&a.z<=1.45));
 const fresh=n=>({glass:n%8,tag:(n*3)%8,size:0,marks:[]});
 let piece=fresh(feed?.pick(8)??0), phase=0, stamp=piece.glass, pieces=[], sound=true, temporary=false;
 let power=0, swing=0, clapper=0, velocity=0, clapperV=0, ringAge=10, ghost=null, drag=null;
 let audio, raf, transform, last=0, clock=0, hits=0, autoBlow=false, pen=false, beforeMix=null;
 function save(setting){
  try{(feed?.storage??localProgress).setItem(storeKey,JSON.stringify({piece,pieces,stamp,phase,sound}),setting);temporary=false;}
  catch{temporary=true}
 }
 try{
  const v=JSON.parse((feed?.storage??localProgress).getItem(storeKey));
  if(v){
   sound=v.sound!==false;
   if(Array.isArray(v.pieces))pieces=v.pieces.filter(isPiece).slice(0,24);
   if(isPiece(v.piece)){
    piece=v.piece;power=piece.size;
    stamp=isIndex(v.stamp)?v.stamp:piece.glass;
    if([0,1,2,3].includes(v.phase))phase=v.phase;
   }
  }
 }catch{temporary=true}
 function prime(){
  if(!sound||!window.AudioContext)return;
  try{audio??=new AudioContext();if(audio.state==='suspended')audio.resume().catch(()=>{})}catch{}
 }
 // Inharmonic glass partials. The diameter controls pitch, the tag changes decay.
 function ring(strength=1){
  ringAge=0;
  if(!audio||!sound||document.hidden||$('book').open)return;
  const start=audio.currentTime;
  for(const [partial,vol,damp] of [[1,.091,1.46],[2.71,.026,.55],[4.04,.012,.24],[1.009,.029,.86]]){
   const node=audio.createOscillator(),env=audio.createGain(),end=start+damp*(.84+piece.tag*.05);
   node.frequency.value=(1570-680*piece.size)*partial;
   env.gain.setValueAtTime(.0001,start);
   env.gain.exponentialRampToValueAtTime(.0001+vol*strength,start+.005);
   env.gain.exponentialRampToValueAtTime(.0001,end);
   node.connect(env).connect(audio.destination);node.start(start);node.stop(end+.02)
  }
 }
 function gust(speed=1){
  velocity=1.59*speed;clapperV=-3.2*speed;hits=0;ring(.86);wake()
 }
 function resetMotion(){
  swing=clapper=velocity=clapperV=hits=0;ringAge=10;ghost=null;drag=null;autoBlow=false
 }
 function motion(dt){
  if(phase<2)return;
  if(drag)return;
  const decay=reduced.matches?6:1;
  // Two coupled pendulums, stopped at the inner glass lip.
  velocity+=(-20*swing-1.53*velocity*decay+2.3*clapper)*dt;
  swing=limit(swing+velocity*dt,-.52,.52);
  clapperV+=(-51*clapper-1.52*clapperV*decay-21*swing)*dt;
  clapper+=clapperV*dt;
  if(Math.abs(clapper)>.39){
   clapper=Math.sign(clapper)*.39;
   if(ringAge>.21&&hits<3&&Math.abs(clapperV)>.8){ring(.32);hits++}
   clapperV*=-.63;
  }
 }
 function draw(){
  if(!transform)return;
  const {x,y,z}=transform;ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,board.width,board.height);
  ctx.setTransform(z,0,0,z,x,y);
  paint.scene(ctx,piece,{phase,power,t:clock,clapper,swing,ghost,ringAge})
 }
 function tick(time){
  raf=null;
  if(document.hidden||$('book').open)return;
  const dt=limit((time-last)/1000,0,.05);last=time;clock+=dt;ringAge+=dt;
  if(phase===0&&(drag||autoBlow)){
  const old=power;piece.size=power=limit(power+dt*.52,0,1);
   if(old<.14&&power>=.14)render();
  if(old<1&&power>=1){autoBlow=false;if(drag)drag.full=true;save()}
  }
  motion(dt/2);motion(dt/2);draw();
  if((phase===0&&!reduced.matches)||(drag&&!drag.full)||autoBlow||ringAge<.8||
   Math.abs(swing)+Math.abs(velocity)+Math.abs(clapper)+Math.abs(clapperV)>.003)wake()
 }
 function wake(){if(!raf&&!document.hidden&&!$('book').open)raf=requestAnimationFrame(tick)}
 function resize(){
  const w=board.clientWidth,h=board.clientHeight;
  if(!w||!h)return;
  const dpr=Math.min(3,window.devicePixelRatio||1);
  board.width=Math.round(w*dpr);board.height=Math.round(h*dpr);
  const z=Math.min(board.width/(phase===1?570:phase===0?515:565),board.height/520);
  transform={x:(board.width-640*z)/2,y:(board.height-520*z)/2,z};
  draw();wake()
 }
 function iconLabel(el,label){el.title=label;el.setAttribute('aria-label',label)}
 function badge(){
  $('count').textContent=String(pieces.length);
  $('sound').setAttribute('aria-pressed',String(sound));iconLabel($('sound'),t(sound?'soundOff':'soundOn'));
 }
 function options(){
  $('turn').hidden=phase!==1&&phase!==3;
  angleLabel();
  $('pen').hidden=phase!==1;$('photo').hidden=phase!==3;
  $('pen').setAttribute('aria-pressed',String(pen));
  iconLabel($('pen'),t(pen?'pattern':'pen'));
  const tool=phase===1&&pen?4:phase;
  $('options').hidden=phase===3;
  if(phase===3){$('options').replaceChildren();return}
  const chosen=[piece.glass,stamp,piece.tag][phase];
  for(let i=0;i<8;i++){
   let b=$('options').children[i];
   if(!b){
    b=document.createElement('button');
    const icon=document.createElement('canvas');icon.width=icon.height=144;b.append(icon);
    b.onclick=()=>{
     if(phase===0)piece.glass=i;
     if(phase===1)stamp=i;
     if(phase===2)piece.tag=i;
     render();save()
    };
    $('options').append(b)
   }
   if(b.dataset.phase!==String(tool)){
    const g=b.firstChild.getContext('2d');g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,72,72);
    paint.chip(g,i,tool);b.dataset.phase=String(tool)
   }
   iconLabel(b,tool===1?t(motifs[i]):t(tool===0?'glass':tool===4?'ink':'tag',{n:i+1}));
   b.setAttribute('aria-pressed',String(i===chosen))
  }
 }
 function render(){
  badge();options();
  $('progress').innerHTML=[0,1,2].map(i=>'<i class="'+(i<phase?'past':i===phase?'on':'')+'"></i>').join('');
  $('step').textContent=t(['blow','paint','tie','listen'][phase]);
  const hint=t(['inflate',piece.marks.length>=12?'full':pen?'doodle':'stamp','thread','touch'][phase]);
  $('hint').textContent=hint;
  board.setAttribute('aria-label',hint);
  $('undo').disabled=phase===0&&power===0;
  iconLabel($('undo'),t(phase===1&&piece.marks.length?'undo':'back'));
  iconLabel($('mix'),t(phase===3?'breeze':'mix'));
  $('mix').firstChild.firstChild.setAttribute('d',phase===3?'M2 8h11a3 3 0 1 0-3-3M3 12h16a2 2 0 1 0-2-2M4 16h9a3 3 0 1 1-3 3':'M3 7h3c5 0 7 10 12 10h3m-4 4 4-4-4-4M3 17h3l2-1m6-7q1-2 4-2h3m-4 4 4-4-4-4');
  $('next').textContent=t([power<.14?'start':'next','next','finish','another'][phase]);
  $('next').disabled=phase===1&&!piece.marks.length;
  $('next').setAttribute('aria-label',$('next').textContent);
  board.dataset.phase=String(phase);
  board.dataset.prints=String(piece.marks.length);
  resize()
 }
 function setPhase(n){
  resetMotion();phase=n;power=piece.size;pen=false;beforeMix=null;
  if(phase===3){
   const json=JSON.stringify(piece);
   pieces=[JSON.parse(json),...pieces.filter(item=>JSON.stringify(item)!==json)].slice(0,24);
   gust()
  }
  save();render()
 }
 function next(){
  prime();
  if(!phase&&power<.14){autoBlow=true;wake();return}
  if(phase===1&&!piece.marks.length)return;
  if(phase===3){piece=fresh((piece.glass+1)%8);stamp=piece.glass;setPhase(0)}
  else setPhase(phase+1)
 }
 function undo(){
  if(phase===1&&beforeMix){piece.marks=beforeMix;beforeMix=null;render();save();return}
  if(phase===1&&piece.marks.length){piece.marks.pop();render();save();return}
  if(phase===0)piece.size=0;
  setPhase(Math.max(0,phase-1))
 }
 function mix(){
  prime();const vary=j=>(j+1+Math.floor(Math.random()*7))%8;
  if(phase===3){gust(Math.sign(swing)||1);return}
  if(phase===0){piece.glass=vary(piece.glass);stamp=piece.glass}
  if(phase===1){
   const j=vary(stamp);stamp=j;
   pen=false;beforeMix=piece.marks;
   piece.marks=[mark(-64,108,1.12,.16),mark(66,160,.75,-.24,true),{...mark(44,57,.49,.15),m:(j+1)%8}]
  }
  if(phase===2)piece.tag=vary(piece.tag);
  render();save()
 }
 function mark(x,y,z,r,flip=false){return {x,y,z,r,flip,m:stamp,face:piece.face||0}}
 function pos(e){
  const b=board.getBoundingClientRect(),{x,y,z}=transform;
  return {x:((e.clientX-b.left)*board.width/b.width-x)/z,y:((e.clientY-b.top)*board.height/b.height-y)/z}
 }
 function stampAt(p){
  const x=(p.x-320)/(1.55*(.83+piece.size*.23)),y=(p.y-57)/(1.55*(.82+piece.size*.2))-7;
  const dx=x/120,dy=(y-127)/81,d=Math.max(1,Math.hypot(dx,dy));
  return mark(120*dx/d,127+81*dy/d,.86,-.12+piece.marks.length%4*.086,x>0&&(stamp===0||stamp===3))
 }
 function print(){
  if(!ghost)return;
  if(piece.marks.length>=12){ghost=null;render();return}
  beforeMix=null;
  piece.marks.push(ghost);ghost=null;render();save()
 }
 function drawTo(p){
  const x=(p.x-320)/(1.55*(.83+piece.size*.23));
  const y=(p.y-57)/(1.55*(.82+piece.size*.2))-7;
  const a=ghost.dots,prev=a.at(-1);
  if(prev&&Math.hypot(prev[0]-x,prev[1]-y)<2)return;
  if(a.length>=220)ghost.dots=a.filter((_,i)=>i%2===0);
  ghost.dots.push([Math.round(limit(x,-160,160)),Math.round(limit(y,12,227))])
 }
 // A stroke edits the glass. It must not start a browser fling that eats
 // the next tap on the controls after the work area changes size.
 board.addEventListener('touchmove',event=>{if(event.cancelable)event.preventDefault()},{passive:false});
 board.onpointerdown=e=>{
  if(e.button!==0||drag||turning)return;prime();board.setPointerCapture(e.pointerId);
  const p=pos(e);drag={...p,id:e.pointerId,moved:0,prev:p.x,speed:0};
  if(phase===0){autoBlow=false;piece.size=power=Math.min(1,power+.055);render()}
  if(phase===1&&piece.marks.length<12){
   ghost=stampAt(p);
   if(pen){ghost={m:stamp,face:piece.face||0,dots:[[Math.round(ghost.x),Math.round(ghost.y)]]}}
  }
  if(phase===3)clapper=limit((p.x-320)*-.0025,-.36,.36);
  wake()
 };
 board.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const p=pos(e),dx=p.x-drag.x,dy=p.y-drag.y;
  drag.speed=limit((p.x-drag.prev)*.052,-2,2);drag.prev=p.x;
  drag.moved=Math.hypot(dx,dy);
  if(phase===1&&ghost){
   if(ghost.dots)drawTo(p);
   else{ghost.z=limit(.8+drag.moved/183,.8,1.4);ghost.r=limit(dy*.005,-.8,.8)}
  }
  if(phase>=2){
   clapper=limit(-dx*.0015,-.235,.235);
   swing=limit(-dx*.0011,-.30,.30);
   if(dy>54&&phase===2)drag.tied=true
  }
  wake()
 };
 function release(e,cancel=false){
  if(!drag||drag.id!==e.pointerId)return;
  const v=drag;drag=null;
  if(cancel){ghost=null;save();render();return}
  if(phase===1)print();
  if(phase===2&&(v.tied||v.moved<12))setPhase(3);
  else if(phase===3){
   if(v.moved<12)gust(v.x>320?-1:1);
   else {velocity=-v.speed;clapperV=clapper>0?-2.5:2.5;hits=0;ring(.85)}
  }
  save();render()
 }
 board.onpointerup=e=>release(e);board.onlostpointercapture=board.onpointercancel=e=>release(e,true);
 const wheel=$('turn');
 let turning=null;
 function angleLabel(){
  wheel.querySelector('span').textContent=(piece.face||0)+'°';
  iconLabel(wheel,t('turnGlass')+' '+(piece.face||0)+'°');
 }
 function rotateTo(degrees){
  piece.face=(Math.round(degrees)%360+360)%360;
  angleLabel();draw();
 }
 wheel.addEventListener('touchmove',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
 wheel.onpointerdown=e=>{
  if(drag||turning||e.button!==0)return;
  wheel.setPointerCapture(e.pointerId);
  turning={id:e.pointerId,x:e.clientX,start:piece.face||0,moved:false};
  $('hint').textContent=t('turnGlass');
 };
 wheel.onpointermove=e=>{
  if(e.pointerId!==turning?.id)return;
  const dx=e.clientX-turning.x;
  if(Math.abs(dx)>4)turning.moved=true;
  if(turning.moved)rotateTo(turning.start+dx*1.35);
 };
 wheel.onpointerup=e=>{
  if(e.pointerId!==turning?.id)return;
  if(!turning.moved)rotateTo(turning.start+60);
  turning=null;save();render();
 };
 wheel.onpointercancel=wheel.onlostpointercapture=e=>{
  if(e.pointerId!==turning?.id)return;
  rotateTo(turning.start);turning=null;render();
 };
 wheel.onclick=e=>{if(!e.detail&&!drag&&!turning){rotateTo((piece.face||0)+60);save();}};
 board.onkeydown=e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  if(!wheel.hidden&&!drag&&!turning&&['ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault();rotateTo((piece.face||0)+(e.key==='ArrowLeft'?-15:15));save();return;
  }
  if(![' ','Enter'].includes(e.key))return;
  e.preventDefault();if(e.repeat)return;prime();
  if(!phase)autoBlow=true;
  if(phase===1){const i=piece.marks.length;ghost=mark(85*Math.sin(i*2.39),121+65*Math.cos(i*2.39),.89,.18*Math.sin(i));print()}
  if(phase===2)setPhase(3);else if(phase===3)gust();
  wake()
 };
 function album(){
  const rack=$('shelf');rack.replaceChildren();
  $('message').textContent=t(pieces.length?'review':'empty')+((temporary||feed)?' · '+t('ephemeral'):'');
  pieces.forEach((design,i)=>{
   const btn=document.createElement('button'),thumb=document.createElement('canvas');
   btn.append(thumb);rack.append(btn);thumb.width=320;thumb.height=304;
   const g=thumb.getContext('2d');g.scale(.63,.63);paint.setup(g);paint.bell(design,254,36,1,.07,-.18);
   iconLabel(btn,t('listen')+' '+(i+1));
   btn.onclick=()=>{
    prime();piece=JSON.parse(JSON.stringify(design));power=piece.size;
    phase=3;resetMotion();$('book').close();render();save();gust()
   }
  });
  if(!$('book').open)$('book').showModal()
 }
 $('pen').onclick=()=>{pen=!pen;render()};
 $('photo').onclick=()=>{
  const image=document.createElement('canvas'),g=image.getContext('2d');
  image.width=image.height=1200;
  g.fillStyle='#fcf2df';g.fillRect(0,0,1200,1200);g.scale(2.2,2.2);
  paint.setup(g);paint.bell(piece,248,76,1,-.031,-.167);
  const link=document.createElement('a');link.download='glass-chime.png';
  link.href=image.toDataURL('image/png');link.click()
 };
 $('album').onclick=()=>{if(!$('book').open)album()};
 $('album').onpointerup=e=>{
  if(e.pointerType==='touch'&&document.elementFromPoint(e.clientX,e.clientY)===$('album'))album()
 };
 $('close').onclick=()=>$('book').close();
 $('book').onclose=wake;
 $('undo').onclick=undo;$('next').onclick=next;$('mix').onclick=mix;
 $('sound').onclick=()=>{sound=!sound;if(!sound)audio?.suspend();else{prime();ring(.47);wake()}badge();save('sound')};
 function visibility(e){
  if(document.hidden||e.type==='blur'){
   drag=null;ghost=null;turning=null;autoBlow=false;audio?.suspend();cancelAnimationFrame(raf);raf=null;save()
  }else{if(sound&&audio)prime();wake()}
 }
 window.addEventListener('blur',visibility);
 window.addEventListener('focus',visibility);
 document.addEventListener('visibilitychange',visibility);
 window.addEventListener('pagehide',save);
 window.addEventListener('boopland:languagechange',()=>{render();if($('book').open)album()});
 new ResizeObserver(resize).observe(board);
 render()
})();
