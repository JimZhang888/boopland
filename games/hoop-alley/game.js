(() => {
'use strict';
const $=id=>document.getElementById(id), T=(k,v)=>BooplandI18n.t('hoop.'+k,v);
const icons={
  back:'M20 12H4M11 4l-8 8 8 8',close:'M5 5l14 14M19 5L5 19',
  flag:'M5 21V4Q9 1 13 4T21 4V14Q17 17 13 14T5 14',
  clock:'M20 14a8 8 0 1 1 -16 0a8 8 0 0 1 16 0M10 2h4m-2 0v4m6 2 2-2m-8 8 3-4',
  infinite:'M12 12C7 3 2 6 2 12S7 21 12 12 22 6 22 12 17 21 12 12Z',
  pause:'M6 4h3v16H6zM15 4h3v16h-3z',help:'M22 12a10 10 0 1 1 -20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3q-1 .6 -1 2m0 3v.3',
  sound:'M3 9h4l6-5v16l-6-5H3zM17 9q3 3 0 6m2-9q6 6 0 12',
  mute:'M3 9h4l6-5v16l-6-5H3zM17 10l5 5m-5 0 5-5',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  cup:'M6 4h12v3q0 8 -6 8T6 7zM6 6H2q0 6 6 6m10-6h4q0 6 -6 6m-4 3v5m-4 0h8',
  sun:'M17 12a5 5 0 1 1 -10 0a5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  distance:'M2 12h20M6 8l-4 4 4 4m12-8 4 4 -4 4M3 20h18M3 4h18',
  gate:'M3 12h18M12 9V2m-4 4 4-4 4 4M12 15v7m-4-4 4 4 4-4',
  moving:'M3 7h17l-4 -4M21 17H4l4 4',
  star:'M12 2l3.1 6.5L22 9.4l-5 5 1.3 7.2L12 18l-6.4 3.5L7 14.4l-5-5 7-.9Z',
  ball:'M22 12a10 10 0 1 1 -20 0 10 10 0 1 1 20 0M12 2v20M2 12h20M5 5q6 7 0 14M19 5q-6 7 0 14',
  retry:'M4 11a8 8 0 1 1 2 7M4 5v6h6',next:'M3 12h17m-7 -7 7 7 -7 7',
  lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3'
};
function icon(k,cl=''){return '<svg aria-hidden="true" class="'+cl+'" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>'}
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)));
document.documentElement.style.setProperty('--grain',Alley.grain());
const clamp=(a,x,b)=>Math.max(a,Math.min(x,b));
const view=$('view'),ctx=view.getContext('2d'),bg=document.createElement('canvas');
const dialog=document.querySelector('dialog'),modes=[...document.querySelectorAll('[data-mode]')];
const reduce=matchMedia('(prefers-reduced-motion:reduce)');
const store='boopland.hoop-alley.v1';
if(!window.BooplandProgress)return;
const book=window.BooplandFeed?.storage ?? window.BooplandProgress();
let save={};
try {save=JSON.parse(book.getItem(store))||{}}catch{}
const positive=n=>Number.isSafeInteger(n)&&n>=0?n:0;
const data={
  stars:Array.from({length:12},(_,i)=>Math.min(3,positive(save.stars?.[i]))),
  best:Array.from({length:14},(_,i)=>positive(save.best?.[i])),
  sound:save.sound!==false, seen:!!save.seen, level:positive(save.level)
};
function readRecords(){
  try {
    const saved=JSON.parse(book.getItem(store));
    // Another open court may have set a record since this tab was opened.
    if(saved)for(const k of ['stars','best']){
      data[k]=data[k].map((value,i)=>Math.max(value,Math.min(k==='stars'?3:Number.MAX_SAFE_INTEGER,positive(saved[k]?.[i]))))
    }
    if(saved?.seen)data.seen=true;
  }catch{}
}
function persist(setting){
  readRecords();
  try {book.setItem(store,JSON.stringify(data),setting)}catch{}
}
let audio;
function enableSound(){
  if(!data.sound||!window.AudioContext)return;
  try {audio??=new AudioContext(); if(audio.state==='suspended')audio.resume().catch(()=>{})}catch{}
}
function sound(f,end,vol,len,delay=0,type='sine'){
  if(!audio||!data.sound||document.hidden)return;
  const t=audio.currentTime+delay,osc=audio.createOscillator(),gain=audio.createGain();
  osc.type=type;osc.frequency.setValueAtTime(f,t);osc.frequency.exponentialRampToValueAtTime(end,t+len);
  gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(vol,t+.005);
  gain.gain.exponentialRampToValueAtTime(.0001,t+len);
  osc.connect(gain).connect(audio.destination);osc.start(t);osc.stop(t+len+.01)
}
function soundLabel(){
  const k=data.sound?'sound':'mute';
  $('sound').innerHTML=icon(k);$('sound').title=T(k);$('sound').setAttribute('aria-label',T(k))
}
$('sound').onclick=()=>{data.sound=!data.sound;enableSound();sound(660,740,.08,.16);soundLabel();persist('sound')};
// Task, target, shots, start distances (fraction of lane), horizontal and vertical travel, speed.
const challenges=[
  ['hit',3,5,[.43]],['hit',4,6,[.54,.7,.4,.82]],
  ['swish',2,6,[.38,.95,.46],0,.56,1.45],['run',3,7,[.5,.74,.94,.57],.34,0,1.9],
  ['hit',4,7,[.63,.94],.47,0,1.8],['bank',1,6,[.65]],
  ['swish',3,7,[.65,.84,.56],0,.85,1.7],['run',4,9,[.86,.7,.99],.44,0,1.85],
  ['bank',2,7,[.6,.78,.92]],['hit',5,8,[1,.78,.65],.58,.78,2.1],
  ['pure',2,9,[.89,.64,.98],.36,.55,1.6],['run',5,10,[1,.71,.87,.68],.59,.93,2.36]
];
const unlocked=()=>{let first=data.stars.indexOf(0);return first<0?11:first};
let level=window.BooplandFeed?.pick(data.stars.length) ?? Math.min(data.level,unlocked()),mode=0,practice={scene:0,dist:1,move:false,gate:false};
let W,H,scale,ox,oy,ground,layout,frameTime=0,acc=0,clock=0,stamp=0,overlay='';
let state,drag,shot,spawn,trail=[],particles=[],bounce=0,flash,readyTime=0;
const STEP=1/180,R=30,G=2090;
function scene(){return mode===2?practice.scene:mode===1?Math.min(2,Math.floor(state.tries/6)):Math.floor(level/4)}
function rule(){
  if(mode===2)return ['hit',0,0,[[.36,.68,1][practice.dist]],practice.move ? .5 : 0,practice.move ? .65 : 0,1.95];
  if(mode===1){
    const i=Math.min(3,Math.floor(state.tries/4));
    return ['hit',0,0,[.48,.6,.88,.71,1,.81,.67,.93],[0,.33,.48,.56][i],i>1 ? .7 : 0,1.5+i*.25]
  }
  return challenges[level]
}
function id(){return mode?11+mode:level}
function reset(m=mode,l=level,initial=false){
  hide();mode=m;level=l;
  if(!mode){data.level=l;if(!initial)persist()}
  state={side:0,pairs:0,tries:0,hits:0,swish:0,bank:0,run:0,pure:0,high:0,longest:0,score:0,time:30,started:false,old:data.best[id()]};
  clock=0;particles=[];bounce=0;flash=null;drag=null;shot=null;
  $('practice').hidden=mode!==2;resize();refresh()
}
function prepare(repainting=false){
  const [, , ,distances,ax=0,ay=0,speed=0]=rule();
  const d=distances[state.tries%distances.length];
  const lane=W-236;
  const dx=ax*Math.min(165,lane*.38);
  const right=W-149-dx;
  spawn={
    x:Math.max(62,right-(lane-dx)*(.52+.48*d)), y:H-102,
    cx:right,cy:H*(.45+.04*Math.sin(d*8+state.tries*1.9)*(mode===2||(!mode&&!level)?0:1)),
    ax:dx,ay:ay*Math.min(62,H*.097),speed
  };
  if(gated()){
    // Centre the band on an ordinary shot for the current aspect ratio.
    // Place its line before even the closest point of a travelling hoop.
    const f=.48*(1-dx/(right-spawn.x)),rise=spawn.y-spawn.cy;
    const t=Math.sqrt(2*(rise+113)/G)+Math.sqrt(226/G);
    spawn.gx=spawn.x+f*(right-spawn.x);
    spawn.gy=spawn.y-f*rise-G*t*t*f*(1-f)/2;
  }
  shot=null;trail=[];readyTime=clock;drag=null;
  if(!repainting&&layout!==scene())paintStreet()
}
function gated(){return mode===2&&practice.gate}
function band(t){return spawn.gy+76*Math.sin(t*(2.15+.21*practice.dist)+practice.scene*2)}
function hoop(t){
  const {cx,cy,ax,ay,speed}=spawn,p=t*speed;
  return {x:cx+ax*Math.sin(p),y:cy+ay*Math.sin(p*1.23+.5),vx:ax*speed*Math.cos(p),vy:ay*speed*1.23*Math.cos(p*1.23+.5)}
}
function paintStreet(){
  if(!state)return;
  const m=bg.getContext('2d');
  m.setTransform(scale,0,0,scale,ox,oy);layout=scene();
  Alley.backdrop(m,W,H,-ox/scale-2,view.width/scale-ox/scale+2,-oy/scale-2,view.height/scale-oy/scale+2,layout)
}
function resize(){
  const {width:w,height:h}=view.getBoundingClientRect(),dpi=Math.min(2.5,devicePixelRatio||1);
  if(!w||!h)return;
  // Keep physics invariant while rotating the device in mid-flight.
  if(!shot){
    W=clamp(540,w/h*540,1080);H=clamp(540,h/w*540,900);ground=H-53;
    if(state)prepare(true)
  }
  view.width=bg.width=Math.round(w*dpi);view.height=bg.height=Math.round(h*dpi);
  scale=Math.min(view.width/W,view.height/H);
  ox=(view.width-W*scale)/2;oy=(view.height-H*scale)/2;
  drag=null;paintStreet();if(state)draw()
}
function aim(){
  const h=hoop(clock);
  const dx=h.x-spawn.x,dy=spawn.y-h.y;
  const angle=drag.angle-Math.atan2(dy,dx);
  // Angle sets range, swipe length sets arc. Straight shots receive soft assistance.
  const easy=!mode&&level===0;
  const tolerance=easy ? .38 : !mode&&level<4 ? .11 : .047;
  // On wide courts a shallow swipe still needs enough range for the backboard.
  const horizontal=clamp(1,.45/Math.atan2(dy,dx),2.6);
  const extra=Math.max(0,Math.abs(angle)-tolerance)*(angle<0&&!easy?horizontal:1);
  const miss=Math.sign(-angle)*(Math.min(Math.abs(angle),tolerance)*(easy?16:44)+extra*(easy?175:284)+extra*extra*180);
  const arc=clamp(57,64+(drag.len-22)*.67+Math.max(0,dx-380)*.11,Math.min(177,h.y-38));
  const vy=-Math.sqrt(2*G*(arc+dy));
  const t=(Math.sqrt(2*G*arc)-vy)/G;
  return {x:spawn.x,y:spawn.y,vx:Math.max(28,(dx+miss)/t),vy,spin:-.4,age:0,
    rim:false,board:false,through:false,scored:false,done:0,tip:'short'}
}
function impact(b,kind){
  if(b!==shot||b.age-(b.last||-1)<.065)return;
  b.last=b.age;bounce=kind==='board'?-4:2.5;
  if(kind==='board')sound(215,66,.18,.14,0,'triangle');
  else {sound(660,590,.075,.14);sound(917,815,.048,.18)}
  burst(b.x+R*.6,b.y+R*.4,5,false)
}
// Integrate against the translating board and circular rim ends in their local frame.
function advance(b,h,dt,now=clock){
  b.age+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt+.5*G*dt*dt;b.vy+=G*dt;b.spin-=dt*(3+b.vx*.005);
  if(gated()&&b.side==null&&b.x>=spawn.gx&&b.vx>0){
    // Interpolate the crossing, including the travel of the band, before
    // any backboard response. A bank shot cannot change its route twice.
    const back=(b.x-spawn.gx)/b.vx;
    b.cross=b.y-b.vy*back+.5*G*back*back;
    const dy=b.cross-band(now-back);
    b.side=Math.abs(dy)<=R+7?0:dy<0?1:2;
    if(b===shot)burst(spawn.gx,b.cross,6,!!b.side);
  }
  let x=b.x-h.x,y=b.y-h.y;
  if(!b.scored){
    const by=clamp(-130,y,5);
    const bx=x-81,bd=Math.hypot(bx,y-by);
    if(bd<R&&bd>0){
      const nx=bx/bd,ny=(y-by)/bd,v=(b.vx-h.vx)*nx+(b.vy-h.vy)*ny;
      b.x+=nx*(R-bd);b.y+=ny*(R-bd);
      if(v<0){b.vx-=1.64*v*nx;b.vy-=1.64*v*ny;
        if(!b.rim)b.board=true;impact(b,'board')}
    }
    for(const side of [-56,56]){
      const rx=b.x-h.x-side,ry=b.y-h.y,d=Math.hypot(rx,ry);
      if(d>=R+4||!d)continue;
      const nx=rx/d,ny=ry/d,v=(b.vx-h.vx)*nx+(b.vy-h.vy)*ny;
      b.x+=nx*(34-d);b.y+=ny*(34-d);
      if(v<0){
        b.vx-=1.61*v*nx;b.vy-=1.61*v*ny;b.rim=true;impact(b,'rim');
        b.tip='rim'
      }
    }
    x=b.x-h.x;y=b.y-h.y;
    if(y<0)b.above=true;
    if(b.above&&y>=0&&b.vy>h.vy){
      b.through=Math.abs(x)<26;b.above=false;
      b.tip=b.rim?'rim':x<0?'short':'long'
    }
    if(b.through&&y>29&&Math.abs(x)<49&&b.vy>h.vy){
      b.scored=true;b.netTime=b.age;
      b.vx=h.vx+(b.vx-h.vx)*.33;
      if(b===shot)score()
    }
  }else{
    b.vx+=(h.vx-b.vx-11*x)*dt*34;b.vy+=(h.vy+336-b.vy)*dt*25
  }
  if(b.scored && b.age-b.netTime>.25)b.done=1;
  if(!b.scored&&(b.y>=ground-R||b.x<-R||b.x>W+R||b.age>2.55)){
    b.done=1;
    if(b===shot){missed();sound(158,45,.13,.16)}
  }
}

function burst(x,y,n,win){
  if(reduce.matches)return;
  for(let i=0;i<n;i++){
    const a=Math.random()*6.283,v=80+Math.random()*(win?240:95);
    particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-120,life:win ? .63 : .25,
      color:['#e98343','#fbc75c','#59826b','#fff8dc'][i%4]})
  }
}
function notify(msg,second='',value=0){
  flash={msg,second,value,until:clock+(second?1.26:1.03)};
  message();$('feedback').classList.remove('pop');void $('feedback').offsetWidth;$('feedback').classList.add('pop')
}
function message(){
  const box=$('feedback');
  box.replaceChildren();if(!flash)return;
  const {msg,second,value}=flash;
  box.textContent=T(msg)+(value?'  +'+value:'');
  if(second){
    const el=document.createElement('small');el.textContent=T(second,{n:second==='hot'?state.pure:state.run});box.append(el)
  }
}
function score(){
  const clean=!shot.rim&&!shot.board;
  state.hits++;state.run++;state.pure=clean?state.pure+1:0;
  if(shot.board)state.bank++;if(clean)state.swish++;
  state.high=Math.max(state.high,state.run);state.longest=Math.max(state.longest,state.pure);
  const add=2+Number(clean||shot.board)+Math.min(3,state.run-1)+Number(state.pure>1);
  state.score+=add;
  const goal=rule()[0],wrong=!mode&&((goal==='bank'&&!shot.board)||(['pure','swish'].includes(goal)&&!clean));
  notify(clean?'swish':shot.board?'bank':'in',wrong?(goal==='bank'?'needBank':'needPure'):state.pure>1?'hot':state.run>1?'combo':'',add);
  if(gated()){
    if(!shot.side){state.side=0;notify('red','',add)}
    else if(state.side&&state.side!==shot.side){
      state.pairs++;state.side=0;
      notify('gate','',add);burst(spawn.gx,shot.cross,21,true)
    }else state.side=shot.side;
  }
  if(state.score>data.best[id()]){data.best[id()]=state.score;persist()}
  const freq=440*Math.pow(2,Math.min(7,state.run)/12);
  sound(freq,freq,.09,.22);sound(freq*1.5,freq*1.5,.08,.3,.065);
  if(clean)sound(freq*2,freq*2,.04,.24,.11);
  burst(shot.x,shot.y-25,clean?22:12,true);
  hud()
}
function missed(){
  state.side=0;state.run=state.pure=0;
  notify(shot.tip);hud()
}
function hud(){
  const [goal,need,total]=rule();
  modes.forEach((b,i)=>b.setAttribute('aria-pressed',i===mode));
  $('map').hidden=mode!==0;$('map').querySelector('span').textContent=String(level+1).padStart(2,'0');
  $('timer').hidden=mode!==1;$('timer').textContent=Math.ceil(state.time);
  $('practice').hidden=mode!==2;
  for(const btn of $('practice').children)btn.disabled=!!shot;
  $('dist').querySelector('span').textContent=T(['near','mid','far'][practice.dist]);
  $('dist').title=T('dist');$('scene').title=T('scene')+' · '+T('s'+practice.scene);
  $('scene').setAttribute('aria-label',$('scene').title);
  $('moving').setAttribute('aria-pressed',practice.move);
  $('gate').setAttribute('aria-pressed',practice.gate);
  $('progress').textContent=gated()?T('gate'):mode?T('hit'):T(goal);
  const b=document.createElement('b');
  b.textContent=gated()?'× '+state.pairs:mode?state.hits+' / '+state.tries:progress()+' / '+need;
  $('progress').append(b);
  $('shots').innerHTML=mode?'':Array.from({length:total},(_,i)=>icon('ball',i<total-state.tries?'':'out')).join('');
  if(mode)$('shots').textContent=T('combo',{n:state.run});
  if(gated())$('shots').textContent=(state.side===1?'✓':'○')+' ↑　'+(state.side===2?'✓':'○')+' ↓';
  const shots=gated()?T('gateTip'):mode?T('hot',{n:state.pure}):T('left',{n:total-state.tries});
  $('shots').title=shots;$('shots').setAttribute('aria-label',shots);
  $('score').textContent=state.score;$('score').title=T('score');
  $('best').innerHTML=icon('cup')+data.best[id()];$('best').title=T('best');
  $('best').setAttribute('aria-label',T('best')+' '+data.best[id()]);
  hint()
}
function progress(){
  const goal=rule()[0];
  return goal==='hit'?state.hits:state[goal]
}
function hint(){
  schedule();
  let key='';
  if(!drag&&!shot&&mode!==2){
    if(mode===1&&!state.started)key='start';
    else if(!mode){
      if(!level&&!state.hits)key='hint';
      else if(rule()[0]==='bank'&&!state.bank)key='bankTip';
      else if((spawn.ax||spawn.ay)&&!state.hits)key='lead';
      else if(rule()[0]==='pure'&&!state.pure)key='needPure'
    }
  }
  if(gated()&&!drag&&!shot&&!state.pairs&&!state.side)key='gateTip';
  $('hint').textContent=key?T(key):''
}
function settle(){
  state.ended=true;
  state.won=!mode&&progress()>=rule()[1];
  state.rating=0;
  if(state.won){
    const spare=rule()[2]-state.tries;
    state.rating=spare>=2?3:spare===1?2:1;
    data.stars[level]=Math.max(state.rating,data.stars[level]);
    data.level=Math.min(11,level+1);persist();
    [523,659,784,1047].forEach((f,i)=>sound(f,f,.07,.35,i*.085))
  }
  show('result')
}
function tick(){
  clock+=STEP;
  if(mode===1&&state.started){
    let last=Math.ceil(state.time);
    state.time=Math.max(0,state.time-STEP);
    if(Math.ceil(state.time)!==last){
      $('timer').textContent=Math.ceil(state.time);
      if(last<=6)sound(525,450,.045,.09)
    }
    if(!state.time&&!shot){settle();return}
  }
  if(flash&&flash.until<=clock){flash=null;message()}
  if(shot){
    const h=hoop(clock);
    if(shot.done){
      shot.done+=STEP;
      if(shot.done>(shot.scored?1.065:1.19)){
        if((!mode&&(progress()>=rule()[1]||state.tries>=rule()[2]))||(mode===1&&!state.time))settle();
        else {
          shot=null;
          if(stamp!==view.width/view.height){resize();stamp=view.width/view.height}
          else prepare();
          if(mode===2)hud();else hint()
        }
      }
    }else{
      advance(shot,h,STEP);
      if(!trail.length||shot.age-trail.at(-1).age>.019){
        trail.push({x:shot.x,y:shot.y,age:shot.age});if(trail.length>10)trail.shift()
      }
    }
  }
  bounce*=.9;
  if(particles.length)particles=particles.filter(p=>{p.x+=p.vx*STEP;p.y+=p.vy*STEP;p.vy+=620*STEP;p.life-=STEP;return p.life>0})
}
function dot(x,y,r,color,edge){
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();
  if(edge){ctx.lineWidth=1.3;ctx.strokeStyle=edge;ctx.stroke()}
}
function preview(){
  const b=aim();let next=0,landing,mark;
  for(let i=1;i<=280;i++){
    const h=hoop(clock+i*STEP);
    advance(b,h,STEP,clock+i*STEP);
    if(!landing&&b.vy>0&&b.y>h.y-12)landing=h;
    if(b.board&&!mark)mark={x:b.x+R,y:b.y};
    if(b.age>=next){
      next+=.048;
      dot(b.x,b.y,Math.max(3.2,6-b.age*2),b.board?'#ce692f':'#4e7567','#fff9dc')
    }
    if(b.scored||b.done||b.y>h.y+68&&b.vy>0)break
  }
  if(b.side!=null){
    dot(spawn.gx,b.cross,10,b.side?'#34786c':'#ae3324','#fffdeb');
    ctx.save();ctx.translate(spawn.gx,b.cross);ctx.lineWidth=2;ctx.strokeStyle='#fffdeb';
    ctx.stroke(new Path2D(b.side?'M-5 0l3 4L5-4':'M-4-4L4 4M-4 4L4-4'));ctx.restore();
  }
  if(mark)dot(mark.x,mark.y,7,'#e07331','#fff1cd');
  if(landing&&(spawn.ax||spawn.ay)){
    ctx.save();ctx.setLineDash([6,6]);ctx.lineWidth=3;
    ctx.strokeStyle='#476957';ctx.beginPath();
    ctx.ellipse(landing.x,landing.y,54,10,0,0,2*Math.PI);ctx.stroke();ctx.restore()
  }
  if(b.scored&&(!gated()||b.side)){
    const x=spawn.x,y=spawn.y-64;
    const perfect=!b.board&&!b.rim;
    dot(x,y,17,b.board?'#a84c29':'#36634e','#fff7d9');
    ctx.save();ctx.translate(x-12,y-12);ctx.strokeStyle='#fff8e6';ctx.lineWidth=3;
    ctx.stroke(new Path2D(perfect?icons.star:'M4 13l5 5L20 6'));ctx.restore()
  }
}
function drawGate(){
  const x=spawn.gx,y=band(clock);
  ctx.save();ctx.translate(x,y);
  ctx.strokeStyle='#fff7df';ctx.lineWidth=4;ctx.setLineDash([3,6]);
  ctx.beginPath();ctx.moveTo(0,-70);ctx.lineTo(0,70);ctx.stroke();ctx.setLineDash([]);
  ctx.lineJoin=ctx.lineCap='round';
  ctx.strokeStyle='#903c2e';ctx.lineWidth=15;ctx.beginPath();ctx.moveTo(0,-6);ctx.lineTo(0,6);ctx.stroke();
  ctx.strokeStyle='#e3613a';ctx.lineWidth=11;ctx.stroke();
  for(const sign of [-1,1]){
    const side=sign<0?1:2;
    const complete=state.side===side;
    ctx.save();ctx.translate(0,sign*54);
    dot(0,0,14,complete?'#31705a':'#fff8e5','#65452e');
    ctx.strokeStyle=complete?'#fffde8':'#376959';ctx.lineWidth=3;
    if(!complete)ctx.scale(1,-sign);
    ctx.stroke(new Path2D(complete?'M-6 0l4 5L7 -6':'M0 7V-7M-6-1L0-7 6-1'));
    ctx.restore();
  }
  ctx.restore();
}
function draw(){
  ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(bg,0,0);
  ctx.setTransform(scale,0,0,scale,ox,oy);
  if(!reduce.matches)Alley.wind(ctx,W*.32,H*.36,clock,layout);
  const h=hoop(clock),b=shot||spawn,f=shot?.scored;
  const d=f?shot.age-shot.netTime:0;
  const stretch=f?Math.sin(Math.min(1,d/.32)*Math.PI):0;
  const sway=f?clamp(-22,(b.x-h.x)*.95+Math.sin(d*18)*6,22):bounce*2;
  if(gated())drawGate();
  Alley.board(ctx,h.x,h.y,ground,bounce);
  Alley.net(ctx,h.x,h.y,false,stretch,sway);
  if(drag&&drag.valid)preview();
  if(!shot&&!drag&&(!data.seen||(!mode&&!level&&!state.hits)||(mode===1&&!state.started))){
    Alley.guide(ctx,b.x,b.y,h.x-b.x,h.y-b.y,reduce.matches?0:clock)
  }
  ctx.save();ctx.translate(b.x,ground);ctx.scale(1,.18);
  dot(0,0,clamp(14,39-(ground-b.y)*.06,40),'#74422a40');ctx.restore();
  if(shot&&!reduce.matches){
    if(state.pure>=2&&!shot.scored&&!shot.rim&&!shot.board){
      ctx.save();ctx.translate(b.x,b.y);ctx.rotate(Math.atan2(b.vy,b.vx));Alley.streak(ctx,0,0,.69);ctx.restore()
    }
    for(let i=0;i<trail.length;i++){
      const p=trail[i];ctx.globalAlpha=.09+i*.027;
      dot(p.x,p.y,2+i*1.3,state.run>=2?'#d75027':'#e59045')
    }
    ctx.globalAlpha=1
  }
  const grow=shot||reduce.matches?1:clamp(.4,(clock-readyTime)*8,1);
  if(!shot){
    ctx.beginPath();ctx.arc(b.x,b.y,R+9+(reduce.matches?0:Math.sin(clock*4)*2),0,Math.PI*2);
    ctx.strokeStyle=drag?'#bd542a':'#fff8df';ctx.lineWidth=3.5;ctx.stroke()
  }
  const inNet=shot&&(f||shot.through||Math.abs(b.x-h.x)<56&&b.y<h.y+15);
  if(!inNet)Alley.net(ctx,h.x,h.y,true,stretch,sway);
  Alley.ball(ctx,b.x,b.y,R*grow,shot?b.spin:-.42);
  if(inNet)Alley.net(ctx,h.x,h.y,true,stretch,sway);
  for(const p of particles){
    ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.life*9);ctx.globalAlpha=Math.min(1,p.life*5);
    ctx.fillStyle=p.color;ctx.fillRect(-3,-6,6,12);ctx.restore()
  }
}
let scheduled=false;
function schedule(){
  if(scheduled||overlay||document.hidden)return;
  scheduled=true;
  requestAnimationFrame(frame)
}
function frame(now){
  scheduled=false;
  if(!overlay&&!document.hidden){
    acc+=Math.min(.2,Math.max(0,(now-(frameTime||now))/1000));
    while(acc>=STEP&&!overlay){tick();acc-=STEP}
    draw()
  }
  const active=!reduce.matches||drag||shot||flash||particles.length||Math.abs(bounce)>.01||
    gated()||spawn.ax||spawn.ay||(mode===1&&state.started);
  frameTime=active?now:0;
  if(active)schedule()
}
function launch(){
  if(!drag?.valid||shot||overlay){drag=null;hint();return}
  enableSound();sound(250,112,.06,.09);
  shot=aim();stamp=view.width/view.height;
  drag=null;state.tries++;state.started=true;
  if(!data.seen){data.seen=true;persist()}
  flash=null;message();hud()
}
function cancel(){drag=null;hint()}
function move(e){
  if(drag?.id!==e.pointerId)return;
  let dx=e.clientX-drag.x,dy=drag.y-e.clientY;
  drag.len=Math.hypot(dx,dy);
  drag.valid=drag.len>=13&&dx>=-4&&dy>=-5;
  drag.angle=Math.atan2(dy,dx);hint()
}
view.onpointerdown=e=>{
  if(overlay||shot||e.button||drag?.id!==undefined)return;
  enableSound();view.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,valid:false};hint()
};
view.onpointermove=move;
view.onpointerup=e=>{if(e.pointerId===drag?.id){move(e);launch()}};
view.onlostpointercapture=view.onpointercancel=e=>{if(drag?.id===e.pointerId)cancel()};
view.oncontextmenu=e=>e.preventDefault();
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  if(overlay)return;
  if(e.key==='Escape'||e.key.toLowerCase()==='p'){
    e.preventDefault();if(e.repeat)return;
    if(drag)cancel();else show('pause');return
  }
  if(shot||drag?.id!==undefined||e.target.closest?.('a,button,select,input,textarea'))return;
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' ','Enter'].includes(e.key))return;
  e.preventDefault();if(e.repeat&&[' ','Enter'].includes(e.key))return;
  if(!drag){
    const h=hoop(clock);
    drag={angle:Math.atan2(spawn.y-h.y,h.x-spawn.x),len:95,valid:true};hint()
  }
  if(e.key==='ArrowLeft')drag.angle+=.022;
  else if(e.key==='ArrowRight')drag.angle-=.022;
  else if(e.key==='ArrowUp')drag.len=Math.min(170,drag.len+8);
  else if(e.key==='ArrowDown')drag.len=Math.max(15,drag.len-8);
  else {launch();return}
  drag.angle=clamp(0,drag.angle,Math.PI/2)
});

function stars(n){
  return '<div class="stars">'+[1,2,3].map(j=>icon('star',j<=n?'':'dim')).join('')+'</div>'
}
function hide(){
  overlay='';dialog.close();acc=0;frameTime=0;schedule();
  if(document.activeElement!==document.body)view.focus({preventScroll:true})
}
function action(name,svg,fn,main=false){
  const el=document.createElement('button');
  el.title=T(name);el.setAttribute('aria-label',T(name));el.onclick=fn;
  el.innerHTML=icon(svg);
  if(main){el.className='primary';const label=document.createElement('span');label.textContent=T(name);el.append(label)}
  $('actions').append(el)
}
function show(key){
  cancel();overlay=key;
  const box=$('inside'),end=key==='result',win=end&&state.won,all=win&&level===11;
  $('close').hidden=end;
  $('heading').textContent=T(end?(win?(all?'finished':'win'):mode===1?'over':'lost'):key);
  box.replaceChildren();$('actions').replaceChildren();
  if(key==='levels'){
    readRecords();
    for(let i=0;i<3;i++){
      let p=document.createElement('p');p.textContent=T('s'+i);box.append(p);
      const grid=document.createElement('div');grid.className='grid';box.append(grid);
      for(let j=i*4;j<i*4+4;j++){
        const btn=document.createElement('button');btn.className='stamp';btn.disabled=!window.BooplandFeed && j>unlocked();
        btn.innerHTML=btn.disabled?icon('lock'):String(j+1).padStart(2,'0')+stars(data.stars[j]);
        btn.title=(j+1)+' · '+T(challenges[j][0])+' × '+challenges[j][1]+' · '+T('best')+' '+data.best[j];
        btn.setAttribute('aria-label',btn.title);btn.setAttribute('aria-current',j===level);
        btn.onclick=()=>reset(0,j);grid.append(btn)
      }
    }
  }else if(key==='help'){
    const article=document.createElement('article');box.append(article);
    const legend=document.createElement('div');legend.className='legend';
    legend.textContent='☆ '+T('swish')+'　✓ '+T('hit')+'　● '+T('bank');article.append(legend);
    for(const k of ['guide','skills','points','keys','gateTip']){
      const p=document.createElement('p');p.textContent=T(k);article.append(p)
    }
    action('resume','next',hide,true)
  }else{
    if(end&&!mode)box.innerHTML=stars(state.rating);
    box.innerHTML+='<div class="total">'+state.score+'</div><p>'+T(end&&state.score>state.old?'record':'best')+' · '+data.best[id()]+'</p>'+
      '<p>'+T('hit')+' '+state.hits+' / '+state.tries+'　'+T('swish')+' '+state.swish+'</p>'+
      '<p>'+T('combo',{n:state.high})+'　'+T('hot',{n:state.longest})+'</p>';
    if(end&&!win&&!mode){
      const goal=rule()[0];const p=document.createElement('p');p.textContent=T(goal)+' '+progress()+' / '+rule()[1];box.append(p)
    }
    if(!mode)action('levels','grid',()=>show('levels'));
    if(!end||win)action('retry','retry',()=>reset());
    if(!end)action('resume','next',hide,true);
    else if(win&&!all)action('next','next',()=>reset(0,level+1),true);
    else if(all)action('rush','clock',()=>reset(1),true);
    else action('again','retry',()=>reset(),true)
  }
  if(!dialog.open)dialog.showModal();
  const focusTarget=key==='help'?$('close'):dialog.querySelector('.primary')||$('close');
  focusTarget.focus({preventScroll:true});
  dialog.scrollTop=0
}
function refresh(){
  soundLabel();hud();message();if(overlay)show(overlay)
}
$('close').onclick=()=>{if(state.ended&&overlay==='levels')show('result');else hide()};
dialog.oncancel=e=>{e.preventDefault();if(overlay!=='result')$('close').click()};
$('pause').onclick=()=>show('pause');$('help').onclick=()=>show('help');$('map').onclick=()=>show('levels');
modes.forEach((btn,i)=>btn.onclick=()=>{if(mode!==i)reset(i);else show(!mode?'levels':'pause')});
for(let k of ['scene','dist','moving','gate'])$(k).onclick=()=>{
  if(shot)return;
  if(k==='gate')practice.gate=!practice.gate;
  else if(k==='moving')practice.move=!practice.move;
  else practice[k]=(practice[k]+1)%3;
  state.side=0;
  cancel();prepare();hud()
};
function suspend(){
  frameTime=0;
  if(!overlay&&(state.started||drag))show('pause');
  audio?.suspend().catch(()=>{})
}
function wake(){
  frameTime=0;
  schedule();
  if(data.sound&&!document.hidden&&audio)enableSound()
}
document.addEventListener('visibilitychange',()=>document.hidden?suspend():wake());
document.addEventListener('freeze',suspend);
document.addEventListener('resume',wake);
window.addEventListener('blur',suspend);
window.addEventListener('focus',wake);
reduce.addEventListener('change',schedule);
window.addEventListener('pagehide',suspend);
window.addEventListener('pageshow',wake);
window.addEventListener('boopland:languagechange',refresh);
reset(mode,level,true);new ResizeObserver(resize).observe(view)
})();
