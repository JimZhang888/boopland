(() => {
  'use strict';
  const $=s=>document.querySelector(s);
  const {rooms,rad,dist,axis,delta,move,dock,icy,hasStairs}=Movers;
  const t=BooplandI18n.t,canvas=$('#floor canvas'),dialog=$('dialog');
  const reduce=matchMedia('(prefers-reduced-motion:reduce)');
  const icons={
    back:'M21 12Q12 11 3 12M10 5L3 12L10 19',
    pause:'M8 5L8 19M16 5L16 19',
    help:'M12 21A9 9 0 1 1 12.01 21M9 9C10 5 17 7 14 11L12 13V14M12 17v.2',
    levels:'M3 4h7v6H3z M14 4h7v6h-7z M3 14h7v6H3z M14 14h7v6h-7z',
    close:'M5 5L19 19M19 5L5 19',undo:'M9 4L3 10L9 15M4 10Q23 5 20 16Q19 20 10 20',
    retry:'M5 6A9 9 0 1 1 3 14M4 2L4 8L10 8',
    hint:'M9 16C9 13 5 13 5 8C5 0 19 0 19 8C19 13 15 13 15 16Z M9 19L15 19M11 22H13M12 16V11L10 9M12 11L14 9',
    move:'M12 2V22M2 12H22M8 6L12 2L16 6M8 18L12 22L16 18M6 8L2 12L6 16M18 8L22 12L18 16',
    anchor:'M12 21Q4 12 5 9A7 7 0 0 1 19 9Q20 12 12 21ZM9 9a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
    rotate:'M4 12C4 3 16 1 20 9L20 4M20 9H15M20 12C20 21 8 23 4 15V20M4 15H9M10 12H14',
    ice:'M2 12H22M7 3L17 21M7 21L17 3M4 9L7 12L4 15M20 9L17 12L20 15',
    lift:'M4 3H20V21H4Z M8 11L12 7L16 11M12 7V17',
    turn:'M4 5V19H19M4 11C9 1 23 5 19 13L16 16M16 11V16H21',
    scores:'M12 2L15 8L22 9L17 14L18 21L12 18L5 21L7 14L2 9L9 8Z',
    oops:'M12 3L12 13M12 18V19M5 5L8 12M19 5L16 12',
    locked:'M6 10h12v10H6zM8 10V6a4 4 0 0 1 8 0v4'
  };
  const icon=(name,fill='none',stroke='currentColor')=>'<svg viewBox="0 0 24 24" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+(name==='pause'?3:name==='scores'?1.25:1.8)+'"><path d="'+icons[name]+'"/></svg>';
  const stars=n=>[1,2,3].map(i=>i<=n?icon('scores','#f9c058','#aa692c'):icon('scores','#eeeadd','#b2aa98')).join('');
  document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)));
  const key='boopland:penguin-movers:1';
  let pinned=0;
  let index=0,room,p,hist=[],best=rooms.map(()=>0),state='',hint=false,ready=false,drag=null,slide=null,mode='';
  let lastHit=-1e4,lastMove=-1e4,lockedUntil=0,flash='',until=0,step=0,frame=0;
  const unlocked=()=>best.reduce((max,n,i)=>n?Math.min(rooms.length-1,i+1):max,0);
  const score=()=>p.bumps===0?3:p.bumps<3?2:p.bumps<5?1:0;
  const now=()=>performance.now();
  const pose=({x,y,a,bumps=0,turned=false,lifted=false})=>({x,y,a,bumps,turned,lifted});
  function clean(v) {
    if(!v||![v.x,v.y,v.a].every(Number.isFinite)||Math.abs(v.a)>1e4||!Number.isInteger(v.bumps)||v.bumps<0||v.bumps>=5)return null;
    if(typeof v.turned!=='boolean'||typeof v.lifted!=='boolean'||v.turned&&!room.stairs||v.lifted&&!room.lift)return null;
    if(room.upper&&room.stairs&&!hasStairs(room,v)&&v.turned!==v.lifted)return null;
    if(Movers.blocked(room,Movers.obstacles(room,v),v))return null;
    return pose(v);
  }
  function save(){
    if(!ready)return;
    try{
      const old=JSON.parse((window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(key)||'null');
      if(Array.isArray(old?.best))for(let i=0;i<rooms.length;i++)if([1,2,3].includes(old.best[i]))best[i]=Math.max(old.best[i],best[i]);
    }catch{}
    const won=state==='win';
    const data={index:won?Math.min(index+1,rooms.length-1):index,best,p:won?null:p,hist:won?[]:hist};
    try{(window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).setItem(key,JSON.stringify(data))}catch{}
  }
  function restore(){
    let data;
    try{data=JSON.parse((window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(key))}catch{}
    if(Array.isArray(data?.best))for(let i=0;i<rooms.length;i++)if([1,2,3].includes(data.best[i]))best[i]=data.best[i];
    if(Number.isInteger(data?.index)&&data.index>=0&&data.index<=unlocked())index=data.index;
    if (window.BooplandFeed) index = window.BooplandFeed.pick(rooms.length);
    room=rooms[index];
    const restored=clean(data?.p);
    p=restored||pose(room.start);
    if(restored&&Array.isArray(data.hist))hist=data.hist.slice(-80).map(clean).filter(Boolean);
  }
  function load(i){
    if(i<0||i>=rooms.length||(!window.BooplandFeed && i>unlocked()))return;
    index=i;room=rooms[i];p=pose(room.start);hist=[];hint=false;resetMotion();
    close();save();
  }
  function resetMotion(){
    pinned=0;state='';drag=slide=null;lastHit=-1e4;lastMove=-1e4;lockedUntil=until=step=0;flash='';
  }
  function undo(){
    if(!hist.length)return;
    p=hist.pop();resetMotion();close();save();
  }
  function message(){
    if(now()<until)return flash;
    if(pinned||index===0&&hist.length&&!hint)return 'anchor';
    if(hint)return 'hinting';
    if(hasStairs(room,p)&&!p.turned)return 'turn';
    if(room.lift&&!p.lifted)return 'lift';
    if(icy(room,p)||room.ice.length&&!hist.length)return 'ice';
    return index===0?'move':'rotate';
  }
  function status(){
    if(!ready)return;
    const msg=message();
    $('#message').textContent=t(msg);
    $('#clue').innerHTML=icon(({hinting:'hint',align:'rotate',done:'turn',rise:'lift',blocked:'oops',start:'locked'})[msg]||msg);
    $('#record .stars').innerHTML=stars(score());
    $('#record span').textContent=t('bumps')+' '+p.bumps+'/5';
    $('#undo').disabled=!hist.length;
    $('#hint').setAttribute('aria-pressed',String(hint));
    $('#levels b').textContent=t('choose',{n:index+1});
    $('#levels').setAttribute('aria-label',t('levels')+' · '+t('choose',{n:index+1}));
    const name=t(['sofa','piano','fish','board'][room.type]);
    $('#item span').textContent=name;
    canvas.setAttribute('aria-label',[t('choose',{n:index+1}),name,t(msg)].join(' · '));
    for(const el of document.querySelectorAll('button[data-icon]'))el.title=t(el.id);
  }
  function update(){
    status();Painter.sample($('#item canvas'),room);
    draw();
  }
  function close(){
    if(dialog.open)dialog.close();
    mode='';update();
  }
  function button(label,fn){
    const b=document.createElement('button');
    b.textContent=t(label);b.onclick=fn;b.dataset.action=label;
    $('footer').append(b);
  }
  function modal(which){
    drag=slide=null;
    mode=which;
    const result=which==='win'||which==='lose';
    $('#heading').textContent=t(which==='win'&&index===23?'end':which);
    $('#close').style.visibility=result?'hidden':'';
    const body=$('article');
    body.replaceChildren();$('footer').replaceChildren();
    if(which==='levels'){
      const grid=document.createElement('div');grid.id='jobs';
      best.forEach((n,i)=>{
        const b=document.createElement('button');b.disabled=!window.BooplandFeed && i>unlocked();
        b.innerHTML=b.disabled?icon('locked'):String(i+1)+'<div class="stars">'+stars(n)+'</div>';
        b.setAttribute('aria-label',t('choose',{n:i+1})+' · '+(b.disabled?t('locked'):n+'/3'));
        if(i===index)b.setAttribute('aria-current','true');
        b.onclick=()=>i===index&&!result&&!finished()?close():load(i);
        grid.append(b);
      });
      body.append(grid);body.insertAdjacentHTML('beforeend','<p>'+t('total',{n:best.reduce((a,b)=>a+b)})+'</p>');
    }else{
      const art=document.createElement('canvas');art.width=500;art.height=188;
      body.append(art);Painter.sample(art,room,true,which==='lose');
      if(which==='help'){
        const list=['move','rotate','anchor','turn','ice','lift','scores','tip'];
        body.insertAdjacentHTML('beforeend','<div class="instructions">'+list.map(k=>icon(k==='tip'?'hint':k)+'<span>'+t(k)+'</span>').join('')+'</div>');
        button('resume',close);
      }else if(which==='pause'){
        body.insertAdjacentHTML('beforeend','<p>'+t('choose',{n:index+1})+' · '+t('bumps')+' '+p.bumps+'/5</p>');
        button('retry',()=>load(index));button('resume',close);
      }else{
        if(which==='win')body.insertAdjacentHTML('beforeend','<div class="stars">'+stars(score())+'</div>');
        body.insertAdjacentHTML('beforeend','<p>'+t('bumps')+' '+p.bumps+'/5 · '+t('total',{n:best.reduce((a,b)=>a+b)})+'</p>');
        if(which==='lose')button('undo',undo);
        button('retry',()=>load(index));
        if(which==='win'){
          button('levels',()=>modal('levels'));
          if(index<23)button('next',()=>load(index+1));
        }
      }
    }
    if(!dialog.open)dialog.showModal();
    body.scrollTop=0;
    $('footer button:last-child')?.focus({preventScroll:true});
  }
  const finished=()=>p.bumps>=5||state==='win';
  function dismiss(){
    if(mode==='win'||mode==='lose')return;
    if(finished())modal(p.bumps>=5?'lose':'win');else close();
  }
  dialog.oncancel=e=>{e.preventDefault();dismiss()};
  $('#close').onclick=dismiss;
  $('#help').onclick=()=>modal('help');
  $('#pause').onclick=()=>modal('pause');
  $('#levels').onclick=()=>modal('levels');
  $('#undo').onclick=undo;
  $('#retry').onclick=()=>load(index);
  $('#hint').onclick=()=>{hint=!hint;until=0;status();draw()};
  function tell(k,ms=1600){
    flash=k;until=now()+ms;status();
  }
  function remember(){
    hist.push(pose(p));if(hist.length>80)hist.shift();
  }
  function play(dx,dy,da,action){
    if(!action.saved){remember();action.saved=true}
    const before={...p};
    if(dx||dy)pinned=0;
    const hit=action.pin?Movers.pivot(room,p,action.pin,da):move(room,p,dx,dy,da);
    const travel=dist(p,before)+Math.abs(p.a-before.a)*room.d;
    if(travel>.01){lastMove=now();step+=travel*.17}
    if(!hit&&action.hit){
      action.free=(action.free||0)+travel;
      if(action.free>=22)action.hit=false;
    }else if(hit)action.free=0;
    if(hit&&!action.hit){
      action.hit=true;p.bumps++;lastHit=now();tell('oops');
      if(p.bumps>=5){
        state='lose';drag=slide=null;lockedUntil=now()+390;
      }
    }
    draw();return hit;
  }
  function settle(){
    if(mode||finished())return;
    slide=drag=null;
    const result=dock(room,p);
    if(result==='win'||result==='turn'||result==='lift')pinned=0;
    if(result==='win'){
      state='win';best[index]=Math.max(best[index],score());
      lockedUntil=now()+(reduce.matches?60:520);
    } else if(result==='turn'||result==='lift'){
      state=result;lockedUntil=now()+(reduce.matches?30:460);
      tell(result==='turn'?'done':'rise');
    }else if(result)tell(result==='align'?'align':result==='locked'?'start':'oops');
    
    p.a=delta(0,p.a);
    status();save();draw();
  }
  function pointer(e){
    const r=canvas.getBoundingClientRect();
    return {x:(e.clientX-r.left)*400/r.width,y:(e.clientY-r.top)*500/r.height};
  }
  function begin(e){
    if(drag||mode||lockedUntil>now()||finished()||!e.isPrimary||e.button!==0)return;
    e.preventDefault();
    const braking=!!slide;
    slide=null;
    const q=pointer(e),x=q.x-p.x,y=q.y-p.y;
    const u=x*Math.cos(p.a)+y*Math.sin(p.a),v=-x*Math.sin(p.a)+y*Math.cos(p.a);
    const rot=Math.hypot(Math.abs(u)-room.d,v)<Math.min(34,Math.max(26,22*400/canvas.clientWidth));
    const end=rot?Math.sign(u):0,pin=rot&&end!==pinned?pinned:0;
    const center=pin?Movers.foot(room,p,pin):p;
    drag={id:e.pointerId,q,rot,end,pin,braking,angle:Math.atan2(q.y-center.y,q.x-center.x),raw:p.a,time:now(),vx:0,vy:0,va:0,saved:false};
    canvas.setPointerCapture(e.pointerId);
    until=0;status();draw();
  }
  function track(e){
    if (!drag||drag.id!==e.pointerId)return;
    const q=pointer(e),d=drag;
    if(dist(q,d.q)<(d.rot&&!d.saved?4:.05))return;
    if(d.rot&&!d.pin)pinned=0;
    let dx=q.x-d.q.x,dy=q.y-d.q.y,da=0;
    const dt=Math.max(8,now()-d.time);
    if(d.rot){
      const center=d.pin?Movers.foot(room,p,d.pin):p;
      if(dist(q,center)<15)return;
      const angle=Math.atan2(q.y-center.y,q.x-center.x);
      d.raw+=delta(d.angle,angle);d.angle=angle;
      const snap=Math.round(d.raw/(Math.PI/4))*Math.PI/4;
      da=(Math.abs(d.raw-snap)<5*rad?snap:d.raw)-p.a;
      dx=dy=0;
    }
    const hit=play(dx,dy,da,d);
    if(hit&&d.rot)d.raw=p.a;
    const speed=hit?0:1/dt;
    Object.assign(d,{q,time:now(),vx:dx*speed,vy:dy*speed,va:da*speed});
  }
  function release(e){
    if(!drag||e.pointerId!==drag.id)return;
    track(e);if(!drag)return;
    const d=drag;drag=null;
    if(!d.saved&&d.rot&&!d.braking){pinned=pinned===d.end?0:d.end;status();draw();return}
    if(!d.saved){if(d.braking)settle();else{save();draw()}return}
    const age=now()-d.time;
    const ice=icy(room,p);
    const speed=Math.hypot(d.vx,d.vy)+Math.abs(d.va)*room.d;
    const impulse=Math.min(1.25,speed)*Math.max(0,1-age/100);
    const length=impulse*room.mass*(ice?21:3.1);
    const aligned=d.rot&&Math.abs(Math.sin(4*p.a))<.001;
    if(length>.4&&!aligned&&!d.pin){
      const k=length/speed;
      slide={...d,start:now(),duration:ice?340:108,dx:d.vx*k,dy:d.vy*k,da:d.va*k*.52,f:0};
      draw();
    }else settle();
  }
  function cancel(e){
    if(!drag||e.pointerId!==drag.id)return;
    if(drag.saved&&hist.length)p=hist.pop();
    drag=null;lastHit=-1e4;until=0;save();update();
  }
  canvas.onpointerdown=begin;canvas.onpointermove=track;canvas.onpointerup=release;
  canvas.onpointercancel=canvas.onlostpointercapture=cancel;
  function paint(time){
    const delay=Math.max(0,lockedUntil-time),bump=time-lastHit;
    const walking=time-lastMove<120;
    const near={...p},k=(drag||slide)&&dock(room,near);
    Painter.render(index,room,p,{
      hint,pinned,near:k?(k==='align'?2:1):0,rotation:drag?.rot,
      guide:index===0&&!drag&&!hist.length,
      pulse:reduce.matches?0:Math.sin(time/340),
      walk:walking&&!reduce.matches?Math.sin(step):0,
      ouch:bump<390?(reduce.matches?.1:.35+.65*Math.sin(bump/390*Math.PI)):0,
      turn:state==='turn'&&!reduce.matches?1-(delay/460)**2:null,
      rise:state==='lift'&&!reduce.matches?1-delay/460:null,
      spark:state==='win'&&!reduce.matches?1-delay/520:0
    });
  }
  function tick(time){
    frame=0;if(document.hidden||!ready)return;
    if(!mode&&slide){
      const d=slide,u=Math.min(1,Math.max(0,(time-d.start)/d.duration));
      const f=1-(1-u)**3;
      const hit=play(d.dx*(f-d.f),d.dy*(f-d.f),d.da*(f-d.f),d);
      d.f=f;if(hit||u===1)settle();
    }
    if(until&&time>=until){until=0;status()}
    paint(time);
    if(!mode&&state&&time>=lockedUntil){
      if(finished()){modal(state);save()}else state='';
    }
    if(!mode&&(slide||state||time-lastHit<420||time-lastMove<150||until))draw();
    else if(!mode&&!reduce.matches&&!drag&&!document.hidden&&!frame)timer=setTimeout(draw,90);
  }
  let timer;
  function draw(){
    clearTimeout(timer);
    if(!frame&&ready)frame=requestAnimationFrame(tick);
  }
  addEventListener('keydown',e=>{
    if(mode||e.ctrlKey||e.metaKey||e.altKey||drag||!ready||finished()||lockedUntil>now())return;
    const k=e.key.toLowerCase();
    const controls={arrowleft:[-7,0,0],arrowright:[7,0,0],arrowup:[0,-7,0],arrowdown:[0,7,0],q:[0,0,-5*rad],e:[0,0,5*rad]};
    if(Object.hasOwn(controls,k)){
      e.preventDefault();slide=null;play(...controls[k],{pin:controls[k][2]?pinned:0});settle();
    }else if(!e.repeat){
      if(k==='escape'){e.preventDefault();modal('pause')}
      if(k==='a'||k==='d'){
        const side=k==='a'?-1:1;
        pinned=pinned===side?0:side;until=0;status();draw()
      }
      if(k==='z')undo();
      if(k==='h')$('#hint').click();
      if(k==='r')load(index);
    }
  });
  addEventListener('pagehide',save);
  function suspend(){
    if(!ready)return;
    if(!mode&&!finished())modal('pause');
    clearTimeout(timer);cancelAnimationFrame(frame);frame=0;
    save();
  }
  document.addEventListener('visibilitychange',()=>document.hidden?suspend():draw());
  document.addEventListener('freeze',suspend);
  document.addEventListener('resume',draw);
  addEventListener('boopland:languagechange',()=>{if(ready){update();if(mode)modal(mode)}});
  const boot=Painter.ready.then(()=>{
    restore();ready=true;Painter.size();update();
    new ResizeObserver(()=>{
      if(!$('#floor').clientWidth||!$('#floor').clientHeight)return;
      drag=null;Painter.size();paint(now());draw()
    }).observe($('#floor'));
  });
  window.BooplandLoader?.waitFor(boot);
})();
