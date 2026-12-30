'use strict';
const $=selector=>document.querySelector(selector);
const canvas=$('canvas'), board=canvas.getContext('2d'), stage=$('#stage');
const t=BooplandI18n.t;
const storageKey='boopland-sand-springs-1';
const dialog=$('dialog'), action=$('#action'), statusText=$('#status');
const map=$('#map'), choose=$('#choose'), hint=$('#hint');
const base=sheet(), sand=sheet(), mask=sheet(), scene=sheet();
board.scale(2,2);
board.lineJoin=board.lineCap='round';
let placing=false,gateStep=-1;
let page=0, solved=dunes.map(()=>0), level, sim, strokes=[], motes=[];
let showing=false, active=null, tapped=false, cursor=null;
let phase='dig', last=0, carry=0, winAt=0, clock=0, uiKey='', lastDig=0;
function restore(){
  try{
    const save=JSON.parse((window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(storageKey));
    if(!Array.isArray(save?.stars))return;
    solved=solved.map((_,i)=>[1,2].includes(save.stars[i])?save.stars[i]:0);
    if(dunes[save.page]&&Number.isInteger(save.page)&&(!save.page||solved[save.page-1]))page=save.page;
  }catch{}
}
function readStars(){
  try{
    const other=JSON.parse((window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(storageKey))?.stars;
    if(Array.isArray(other))solved=solved.map((n,i)=>[1,2].includes(other[i])?Math.max(other[i],n):n);
  }catch{}
}
function save(page){
  readStars();
  try{(window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).setItem(storageKey,JSON.stringify({stars:solved,page}));}catch{}
}
function fit(){
  const b=stage.getBoundingClientRect();
  const scale=Math.min(b.width/WIDTH,b.height/HEIGHT);
  canvas.style.width=WIDTH*scale+'px';
  canvas.style.height=HEIGHT*scale+'px';
}
function layer(c,tile){ c.drawImage(tile,0,0,WIDTH,HEIGHT); }
function clear(c){ c.clearRect(0,0,WIDTH,HEIGHT); }

function background(){
  clear(base);clear(sand);
  desert(base,level);
  path(base,edge,'#f8e1b8','#af7b53');
  strata(sand,page);
  for(const x of [42,134,259,369]){
    if(level.taps.every(tap=>Math.abs(tap-x)>69))grass(sand,x,88,x%2?.64:.86);
  }
}
function cut(x,y,u,v){
  line(mask,x,y,u+.001,v,'#fff',BRUSH*2);
}
function refreshMask(){
  clear(mask);
  for (const x of level.taps)oval(mask,x,77,35,35,'white');
  for (const [x,y] of level.pots){
    line(mask,x-19,y-7,x+19,y-7,'white',50);
    line(mask,x-9,y+21,x+9,y+21,'white',56);
  }
  for (const pair of level.shells)for (const [x,y] of pair)oval(mask,x,y,25,25,'white');
  for(const path of strokes){
    let [x,y]=path[0];
    for(const [u,v] of path){cut(x,y,u,v);x=u;y=v;}
  }
}
let dirty=true;
function compose(){
  clear(scene);layer(scene,base.canvas);
  // Cache the shadow on the exposed sand edge until a stroke changes it.
  const c=surface;
  clear(c);layer(c,sand.canvas);
  c.save();c.globalCompositeOperation='destination-out';layer(c,mask.canvas);c.restore();
  scene.save();scene.clip(new Path2D(edge));
  scene.shadowColor='#8e522ec9';scene.shadowBlur=5;scene.shadowOffsetY=6;
  layer(scene,c.canvas);scene.restore();
  layer(scene,c.canvas);
  level.rocks.forEach((stone,i)=>boulder(scene,stone,i));
  for(const x of level.taps)faucet(scene,x);
  level.shells.forEach((pair,i)=>pair.forEach(([x,y],j)=>shell(scene,x,y,j,i && page!==23)));
  scene.save();scene.globalCompositeOperation="source-atop";layer(scene,texture);scene.restore();
  dirty=false;
}
const surface=sheet();
function guide(c){
  c.save();
  for (const route of level.routes) {
    const p=new Path2D();
    for(const [x,y] of route)p.lineTo(x,y);
    c.setLineDash([4,8]);
    path(c,p,null,'#fff2d8',4.2);
    path(c,p,null,'#8d6036',2.15);
    c.setLineDash([]);
    const n=route.length-1,[x,y]=route[n],[u,v]=route[n-1];
    at(c,x,y-13,1,()=>path(c,'M-6 -6 L0 0 L6 -6',null,'#85552d',2.7),-Math.atan2(x-u,y-v));
  }
  c.restore();
}
function burst(x,y,bloom=false){
  if(quiet || motes.length>125)return;
  for(let i=0;i<(bloom?20:5);i++){
    motes.push({x,y,vx:Math.random()*150-75,vy:-Math.random()*100-20,life:bloom?.79:.31,bloom,i});
  }
}
function paint(dt){
  const c=board;
  if(dirty)compose();
  clear(c);layer(c,scene.canvas);
  const first=!page && !solved[0] && !strokes.length && phase==='dig';
  if(first||showing)guide(c);
  if(phase==='dig'||sim.blocked){
    for(const x of level.taps)droplet(c,x,75+(quiet?0:Math.sin(clock*4)*2),.85);
  }
  golden(c,...level.bud,sim.gold,sim.gold>=0?sim.time:clock);
  water(c,sim.drops);
  if(sim.gate||placing&&cursor){
    const {x,y,open}=sim.gate||{x:Math.max(37,Math.min(383,cursor[0])),y:Math.max(114,Math.min(490,cursor[1]))};
    c.save();c.translate(x,y);
    if(placing)c.globalAlpha=.65;
    for(const d of [-31,31]){
      line(c,d,-10,d,11,'#693c24',11);line(c,d,-10,d,9,'#cc8042',7);
      oval(c,d,-9,5,3,'#f7bc71','#693c24');
    }
    if(!open){
      line(c,-30,0,30,0,'#693c24',14);line(c,-30,0,30,0,'#e3a054',10);
      line(c,-29,-3,29,-3,'#ffe497',2);
      for(const d of [-26,26])oval(c,d,0,2,2,'#7e5131');
      path(c,'M-6 3L0 -4L6 3',null,'#663b28',2.8);
    }else{
      c.setLineDash([4,6]);line(c,-23,0,23,0,'#35706e',2);
    }
    c.restore();
  }
  sim.pots.forEach((pot,i)=>planter(c,pot,i+page,sim.time));
  if(first && !quiet){
    const n=(clock*.53)%1;
    const x=165+98*(.5-.5*Math.cos(Math.PI*n));
    const y=100+309*n;
    oval(c,x,y,12,12,'#fffefa88','#8a643e',1.5);
    oval(c,x,y,5,5,'#996b45');
  }
  for (const p of motes){
    p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=280*dt;p.life-=dt;
    c.globalAlpha=Math.min(1,Math.max(0,p.life*6));
    if(p.bloom){
      oval(c,p.x,p.y,3.2,1.8,['#fff9de','#ffa74c','#ed8469'][p.i%3],null,1,p.life*9);
    }else oval(c,p.x,p.y,1.7,1.3,p.i%2?'#b97a47':'#ffdd91');
  }
  c.globalAlpha=1;
  if(motes.length)motes=motes.filter(p=>p.life>0);
  if(cursor)oval(c,...cursor,BRUSH,BRUSH,'#fff8ed42','#815f36aa',1.5);
}
function redraw(){
  sim.rebuild(strokes);refreshMask();
  dirty=true;
}
function rewind(erase=false){
  placing=false;
  if(erase){strokes=[];gateStep=-1;sim.removeGate();redraw();}
  active=null;cursor=null;motes=[];
  sim.reset();phase='dig';winAt=lastDig=carry=0;
  sync();
}
function enter(i,initial=false){
  page=i;level=dunes[i];sim=new Spring(level);
  showing=false;background();rewind(true);
  if(!initial)save(i);
}
function report(){
  if(sim.won)return [page===dunes.length-1?'all':'bloom',page===dunes.length-1?'levels':'next','next'];
  if(phase==='dig'){
    let line='ready';
    if(strokes.length)line='release';
    else if(page===6)line='split';
    else if(page===7)line='cascade';
    else if(page===12)line='portal';
    return [line,'start','rain'];
  }
  if(phase==='pause')return ['paused','resume','play'];
  if(phase==='empty')return ['dry','refill','rewind'];
  const stuck=sim.time-Math.max(lastDig,sim.lastChange)>2.35 && sim.sent>=level.volume;
  if(stuck)return ['pool','refill','rewind'];
  return [sim.blocked?'stuck':'feed','pause','pause'];
}
function sync(){
  schedule();
  const [msg,label,icon]=report();
  const key=[BooplandI18n.language,page,msg,label,strokes.length,showing,sim.gold,placing,gateStep,sim.gate?.open].join('|');
  const remaining=(!sim.won && (phase==='run'||phase==='pause'))?100*(1-sim.sent/level.volume):0;
  action.querySelector('i').style.width=remaining.toFixed(1)+'%';
  if(key===uiKey)return;
  uiKey=key;
  const gold=sim.gold>=0?'★ ':'';
  statusText.textContent=placing&&!sim.won?t('placeGate'):gold+t(msg);
  $('#weir').textContent=t(placing?'close':sim.gate?(sim.gate.open?'shutGate':'openGate'):'gate');
  $('#weir').disabled=sim.won;
  $('#weir').classList.toggle('lit',placing||!!sim.gate&&!sim.gate.open);
  statusText.classList.toggle('win',sim.won);
  action.classList.toggle('done',sim.won);
  action.querySelector('use').setAttribute('href','#'+icon);
  action.querySelector('span').textContent=t(label);
  choose.querySelector('span').textContent=(page+1)+' / '+dunes.length;
  choose.setAttribute('aria-label',t('levels')+' '+(page+1)+' / '+dunes.length);
  hint.setAttribute('aria-pressed',String(showing));
  $('#undo').disabled=!strokes.length&&!sim.gate;
  $('#refill').disabled=phase==='dig';
}
function advance(){
  sim.step();
  if(sim.won && !winAt){
    winAt=sim.time;
    showing=false;active=null;cursor=null;
  }
  if(sim.won){
    const result=sim.gold<0?1:2;
    if(solved[page]<result){
      solved[page]=result;
      save(Math.min(page+1,dunes.length-1));
    }
    if(sim.time>winAt+.65 && (!sim.drops.length && sim.sent===level.volume || sim.time>7 || sim.time>winAt+2 && sim.gold>=0))phase='won';
  }else if(sim.sent>=level.volume&&sim.drops.length<sim.pots.reduce((sum,p)=>sum+p.need-p.got,0)){
    phase='empty';
  }
  if(sim.gold===sim.time)burst(...level.bud,true);
  for(const pot of sim.pots)if(pot.bloom===sim.time)burst(pot.x,pot.y-34,true);
}
let scheduled=false;
function schedule(){
  if(scheduled||dialog.open||document.hidden)return;
  scheduled=true;
  requestAnimationFrame(frame);
}
function frame(now){
  const dt=last?Math.min((now-last)*.001,.06):0;
  last=now;
  if(!dialog.open && !document.hidden){
    const before=clock;
    clock+=dt;
    if(phase==='run'){
      carry+=dt;
      while(carry>=STEP && phase==='run'){advance();carry-=STEP;}
      sync();
    }
    if(quiet || dirty || phase==='run' || motes.length || active!==null || cursor || Math.floor(before*30)!==Math.floor(clock*30))paint(dt);
  }
  scheduled=false;
  if(!quiet||phase==='run')schedule();
  if(!scheduled)last=0;
}
function switchWater(){
  if(sim.won){
    if(page===dunes.length-1)show('levels');
    else enter(page+1);
  }else if(phase==='empty'||report()[0]==='pool')rewind();
  else {
    phase=phase==='run'?'pause':'run';
    sync();
  }
}
function show(kind){
  const levels=kind==='levels';
  if(levels)readStars();
  $('#manual').hidden=levels;map.hidden=!levels;
  $('#heading').textContent=t(kind)+(levels?'  ★ '+solved.filter(n=>n===2).length+'/'+dunes.length:'');
  if(levels){
    map.replaceChildren();
    solved.forEach((win,i)=>{
      const b=document.createElement('button');
      b.textContent=i+1;
      if(i===page)b.setAttribute('aria-current','true');
      b.disabled=!window.BooplandFeed && !!i && !solved[i-1];
      if(win)b.className='played';
      if(win===2){
        const star=document.createElement('b');
        star.textContent='★';b.append(star);
      }
      b.setAttribute('aria-label',b.textContent+' '+(win?t('cleared'):b.disabled?t('locked'):''));
      b.onclick=()=>{dialog.close();enter(i);};
      map.append(b);
    });
  }
  if(!dialog.open)dialog.showModal();if(!levels)dialog.scrollTop=0;
}
$('#help').onclick=()=>show('help');
choose.onclick=()=>show('levels');
$('#close').onclick=()=>dialog.close();
dialog.addEventListener('close',schedule);
hint.onclick=()=>{showing=!showing;sync();};
$('#undo').onclick=()=>{
  if(strokes.length===gateStep){sim.removeGate();gateStep=-1;}
  else {strokes.pop();redraw();}
  rewind();
};
function weir(){
  if(sim.won||active!==null)return;
  if(sim.gate){
    const {x,y,open}=sim.gate;
    sim.setGate(x,y,!open);lastDig=sim.time;
  }else placing=!placing;
  sync();
}
function installGate(){
  sim.setGate(...cursor);gateStep=strokes.length;
  placing=false;lastDig=sim.time;sync();
}
$('#weir').onclick=weir;
document.addEventListener('keydown',e=>{
  if(e.code==='KeyB'&&!dialog.open&&!e.repeat&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
    e.preventDefault();weir();canvas.focus({preventScroll:true});
  }
});
$('#reset').onclick=()=>rewind(true);
$('#refill').onclick=()=>rewind();
action.onclick=switchWater;
function point(e){
  const box=canvas.getBoundingClientRect();
  return [Math.min(411,Math.max(9,(e.clientX-box.left)*WIDTH/box.width)),
          Math.min(537,Math.max(67,(e.clientY-box.top)*HEIGHT/box.height))];
}
function dig([x,y],start){
  if(start)strokes.push([[x,y]]);
  const trail=strokes[strokes.length-1];
  const [u,v]=trail[trail.length-1];
  if(!start && (u-x)**2+(v-y)**2<1)return;
  if(!start)trail.push([x,y]);
  trace(sim.sand,u,v,x,y,BRUSH);cut(u,v,x,y);
  lastDig=sim.time;
  dirty=true;
  if(sim.rock[Math.round(y/2)*STRIDE+Math.round(x/2)]>0)burst(x,y);
  sync();
}
canvas.onpointerdown=e=>{
  if(sim.won||e.button!==0||active!==null)return;
  active=e.pointerId;
  canvas.setPointerCapture(active);
  cursor=point(e);schedule();
  if(placing){tapped=false;return;}
  tapped=(e.clientY-canvas.getBoundingClientRect().top)>=canvas.clientHeight*.09 && cursor[1]<=86 && level.taps.some(x=>Math.abs(x-cursor[0])<26);
  if(!tapped)dig(cursor,true);
};
canvas.onpointermove=e=>{
  if(active!==e.pointerId)return;
  const p=point(e);
  if(placing){cursor=p;schedule();return;}
  if(tapped){
    if(Math.hypot(p[0]-cursor[0],p[1]-cursor[1])<5)return;
    tapped=false;
    dig(cursor,true);
  }
  cursor=p;dig(cursor,false);
};
function release(e){
  if(e && active!==e.pointerId)return;
  if(placing&&e?.type==='pointerup'&&!sim.won){cursor=point(e);installGate();}
  active=null;cursor=null;schedule();
  if(tapped&&e?.type==='pointerup')switchWater();
  tapped=false;
}
canvas.onpointercancel=canvas.onpointerup=canvas.onlostpointercapture=release;
canvas.onkeydown=e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  if(sim.won||active!==null)return;
  const dir={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(!dir&&e.key!==' '&&e.key!=='Enter')return;
  e.preventDefault();
  if(e.key==='Enter'){if(!e.repeat)switchWater();return;}
  schedule();
  if(!cursor)cursor=[level.taps[0],83];
  if(dir)cursor=[Math.max(9,Math.min(411,cursor[0]+dir[0]*9)),Math.max(67,Math.min(536,cursor[1]+dir[1]*9))];
  if(placing){if(e.key===' '&&!e.repeat)installGate();return;}
  if(e.key===' '||e.shiftKey)dig(cursor,!e.repeat||!strokes.length);
};
canvas.onblur=()=>release();
document.addEventListener('visibilitychange',()=>{last=0;release();});
window.addEventListener('boopland:languagechange',()=>{
  if(dialog.open)show(map.hidden?'help':'levels');
  sync();
});
restore();enter(window.BooplandFeed?.pick(dunes.length) ?? page,true);fit();
new ResizeObserver(fit).observe(stage);
