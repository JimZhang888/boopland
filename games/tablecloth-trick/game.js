(() => {
  'use strict';
  // Failed dependencies are handled by the site's retry dialog.
  if(typeof TableTrick==='undefined'||typeof LinenArt==='undefined'||!window.BooplandI18n) return;
  const T=TableTrick, art=LinenArt, $=id=>document.getElementById(id);
  const {t}=BooplandI18n, count=T.levels.length;
  const canvas=document.querySelector('canvas'), ctx=canvas.getContext('2d');
  const modal=document.querySelector('dialog');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const key='boopland:tablecloth-trick:1';
  let grip=null;
  let s, mode='ready', drag, checkpoint, history=[], mark=0, replay=0, playing=false;
  let scale,cx,cy,dpr,last=0,carry=0,ambient=0,painted=0,hold=0;
  const tabSave = window.BooplandFeed?.storage ?? window.BooplandProgress({ scores: { best: 'max' } });
  function read() {
    try {return JSON.parse(tabSave.getItem(key)) || {}} catch {return {}}
  }
  const data=read();
  const validScore=n=>Number.isInteger(n)&&n>=0&&n<=100?n:0;
  const best=T.levels.map((_,i)=>validScore(data.best?.[i]));
  function save() {
    const stored=read();
    best.forEach((n,i)=>best[i]=Math.max(n,validScore(stored.best?.[i])));
    const round=mode==='ready'?s:checkpoint;
    const pending=round?.pulls ? {
      left:round.left, pulls:round.pulls, hits:round.hits, x:round.x,y:round.y,a:round.a,
      dishes:round.dishes.map(({x,y,drift,peak,spin,fall})=>[x,y,drift,peak,spin,fall])
    }:null;
    try { tabSave.setItem(key,JSON.stringify({id:s.id,best,pending,...(grip?{grip}:{})})) } catch {}
  }
  function restore() {
    const id=window.BooplandFeed?.pick(count) ?? (Number.isInteger(data.id)&&data.id>=0&&data.id<count?data.id:0);
    const m=data.pending, state=T.create(id);
    if(!m || ![m.left,m.pulls,m.hits].every(Number.isSafeInteger) || m.left<1 || m.left>state.left ||
      m.pulls<1 || m.hits<0 || ![m.x,m.y,m.a].every(v=>Number.isFinite(v)&&Math.abs(v)<850) ||
      !Array.isArray(m.dishes) || m.dishes.length!==state.dishes.length) return state;
    const fresh=T.create(id);
    Object.assign(state,{left:m.left,pulls:m.pulls,hits:m.hits,x:m.x,y:m.y,a:m.a});
    if(T.edge(state,0,0)>355) return fresh;
    for(const [i,p] of state.dishes.entries()) {
      const d=m.dishes[i];
      if(!Array.isArray(d)||d.length!==6||!d.every(n=>Number.isFinite(n)&&Math.abs(n)<1e5)) return fresh;
      const [x,y,drift,peak,spin,fall]=d;
      if((fall&&p.k!=='jam')||(!fall&&(Math.abs(x)>270||Math.abs(y)>220))) return fresh;
      Object.assign(p,{x,y,drift,peak,spin,fall});
    }
    return state;
  }
  function snapshot() {
    return {...s,dishes:s.dishes.map(p=>({...p}))};
  }
  function stars(el,n) {
    const full=document.createElement('span');
    full.className='star'; full.textContent='★'.repeat(n);
    el.replaceChildren(full,'☆'.repeat(3-n));
  }
  const medals=n=>n>=92?3:n>=73?2:n>=50?1:0;
  const num=i=>String(i+1).padStart(2,'0');
  function menu() {
    const list=$('list'); list.replaceChildren();
    T.levels.forEach((_,i)=>{
      const b=document.createElement('button');
      const row=document.createElement('small'), medalsRow=document.createElement('span');
      row.textContent=num(i)+' · '+(best[i]||'–')+'/100';
      medalsRow.className='stars'; stars(medalsRow,medals(best[i]));
      b.append(row,t('name'+i),medalsRow);
      if(i===s.id) b.setAttribute('aria-current','true');
      b.onclick=()=>{modal.close(); if(s.id!==i) reset(i)};
      list.append(b);
    });
  }
  function refresh() {
    wake();
    $('number').textContent=num(s.id)+' / '+count;
    $('name').textContent=t('name'+s.id);
    stars($('medals'),medals(best[s.id]));
    const idle=mode==='ready', ended=mode==='over', watch=mode==='watch';
    $('controls').hidden=!ended; $('player').hidden=!watch;
    const status=$('status'), goal=$('goal');
    if(ended||watch) {
      const r=T.result(s);
      status.textContent=watch?t('slow')+'  × 0.3':t(r.reason);
      if(!watch && r.ok) {
        const el=document.createElement('span'); el.className='stars';
        stars(el,r.stars); status.append('  ',el);
      }
      // The table is 90 cm wide. Report the largest excursion of a protected
      // piece, including a dish that slid back near its starting point.
      const d=(r.slip/6).toLocaleString(BooplandI18n.language,{maximumFractionDigits:1});
      goal.textContent=t('tally',{a:r.safe,b:r.total,s:r.score})+' · '+t('drift',{d});
      $('next').hidden=!r.ok;
      $('next').querySelector('span').textContent=s.id===count-1?'↻ 1 / '+count:t('next');
      $('retry').className=r.ok?'paper':'green';
      $('play').setAttribute('aria-label',t(playing?'pause':'resume'));
      $('play').querySelector('use').setAttribute('href',playing?'#pause':'#slow');
    } else {
      const has=k=>s.dishes.some(p=>p.k===k);
      const jam=s.dishes.find(p=>p.k==='jam');
      const target=jam?.fall?(has('cat')?'savedJar':has('cake')?'tier':'keep'):jam?(has('cat')?'both':'prank'):
        has('cat')?'sleep':has('cake')?'tier':'keep';
      status.textContent=t(idle?(grip?'paired':s.x||s.y?'partial':'gesture'):'moving');
      goal.textContent=t(target)+(T.layers[s.id]>1?' · '+t('more',{n:s.left}):'');
    }
    if(modal.open) {
      modal.querySelector('h2').textContent=t($('tips').hidden?'menu':'help');
      if($('tips').hidden) menu();
    }
  }
  function reset(id=s.id) {
    grip=null;drag=null; checkpoint=null; history=[]; s=T.create(id); mode='ready';
    carry=0; playing=false; refresh(); save(); draw();
  }
  function draw() {
    if(!scale) return;
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.setTransform(dpr*scale,0,0,dpr*scale,dpr*cx,dpr*cy);
    const frame=mode==='watch'?history[Math.floor(replay)]:s;
    const idle=mode==='ready'&&!drag;
    art.draw(ctx,frame,frame.time+(idle&&!reduced.matches?ambient:0),
      idle && !grip && !s.pulls && !best[0] && s.id===0,idle?grip:null);
    if((frame.x||frame.y)&&(!frame.clear||frame.fade<.16)) {
      ctx.save();ctx.setTransform(1,0,0,1,0,0);
      ctx.globalCompositeOperation='destination-out';
      const w=canvas.width,h=canvas.height;
      for(const [x,y,u,v] of [[0,0,1,0],[0,0,0,1],[w,h,-1,0],[w,h,0,-1]]) {
        const a=ctx.createLinearGradient(x,y,x+24*scale*dpr*u,y+24*scale*dpr*v);
        a.addColorStop(0,'#000');a.addColorStop(1,'#0000');
        const band=24*scale*dpr;
        ctx.fillStyle=a;
        ctx.fillRect(u<0?w-band:0,v<0?h-band:0,u?band:w,v?band:h);
      }
      ctx.restore();
    }
  }
  function resize() {
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(drag&&(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr))) cancel();
    dpr=Math.min(devicePixelRatio||1,2.5);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    scale=Math.min(w/628,h/519,1.63);
    cx=w/2;cy=h/2-21*scale;
    draw();
  }
  function cancel() {
    if(!drag) return;
    s=checkpoint; checkpoint=null; history.length=mark; drag=null;
    refresh(); draw();
  }
  function interrupt() {
    cancel(); last=0;
    if(mode==='watch') {playing=false; refresh()}
  }
  function pos(e) {
    const r=canvas.getBoundingClientRect();
    return [(e.clientX-r.left-cx)/scale,(e.clientY-r.top-cy)/(.8*scale)];
  }
  function record() {
    history.push(snapshot());
    // Limit long presses without losing the currently visible frames.
    if(history.length>3600) { history.splice(0,600); mark=Math.max(0,mark-600) }
  }
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0||drag||mode!=='ready'||modal.open) return;
    const [x,y]=pos(e);
    if(!T.grab(s,x,y)) return;
    e.preventDefault(); canvas.setPointerCapture(e.pointerId);
    checkpoint=snapshot(); mark=history.length;
    s.time+=ambient;ambient=0;
    drag={id:e.pointerId,x,y,at:e.timeStamp,move:e.timeStamp,debt:0,recent:[]};
    T.start(s,x,y,grip); record(); draw();wake();
  });
  // Resample event intervals on the physics clock. A stationary release
  // retains the last flick only briefly. Waiting on the cloth stops it.
  function segment(x,y,time,flush=false) {
    const dx=(x-drag.x)*T.gain,dy=(y-drag.y)*T.gain;
    const dt=Math.max(0,time-drag.at);
    const elapsed=drag.debt+Math.min(120,dt)/(1000*T.dt);
    if(elapsed<.5 && !flush) return;
    const frames=Math.max(1,Math.round(elapsed));
    drag.debt=elapsed-frames;
    const steps=Math.max(frames,Math.ceil(Math.hypot(dx,dy)/(5300*T.dt)));
    if(dx||dy) drag.move=time;
    for(let i=0;i<steps;i++) {
      T.step(s,dx/steps,dy/steps);
      drag.recent.push([s.vx,s.vy,s.w]);
      if(drag.recent.length>5) drag.recent.shift();
      record();
    }
    Object.assign(drag,{x,y,at:time});
  }
  canvas.addEventListener('pointermove',e=>{
    if(e.pointerId!==drag?.id) return;
    const [x,y]=pos(e);
    if(Math.hypot(x-drag.x,y-drag.y)>.25) segment(x,y,e.timeStamp);
  });
  canvas.addEventListener('pointerup',e=>{
    if(e.pointerId!==drag?.id) return;
    const [x,y]=pos(e);
    if(Math.hypot(x-drag.x,y-drag.y)>.25) segment(x,y,e.timeStamp,true);
    if(s.path<5) {
      cancel();
      if(!T.grab(s,x,y))return;
      grip=grip&&Math.hypot(grip.x-x,grip.y-y)<33?null:{x,y};
      refresh();save();draw();return;
    }
    grip=null;
    const delay=e.timeStamp-drag.move;
    if(delay>55) segment(x,y,e.timeStamp,true);
    if(!s.clear) {
      const recent=drag.recent;
      const average=k=>recent.reduce((n,v)=>n+v[k],0)/recent.length;
      const retention=T.clamp((55-delay)/32);
      s.vx=average(0)*retention; s.vy=average(1)*retention; s.w=average(2)*retention;
    }
    T.release(s); drag=null; mode='settling'; carry=0; last=0; refresh(); draw();
  });
  for(const name of ['lostpointercapture','pointercancel'])
    canvas.addEventListener(name,e=>{if(e.pointerId===drag?.id) cancel()});
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  function finish() {
    T.settle(s); record(); checkpoint=null;
    if(s.clear||s.dishes.some(p=>p.k!=='jam'&&(p.fall||p.tipped))) {
      mode='over';
      best[s.id]=Math.max(best[s.id],T.result(s).score);
    } else mode='ready';
    save(); refresh();
  }
  let raf=0,idleTimer=0;
  function wake(){
    clearTimeout(idleTimer);
    if(!raf&&!away&&!document.hidden&&!modal.open)raf=requestAnimationFrame(loop);
  }
  reduced.addEventListener('change',()=>{draw();wake()});
  function loop(now) {
    raf=0;
    const delta=last?T.clamp((now-last)/1000,0,.083):0;
    last=now;
    if(away||document.hidden||modal.open) return;
    if(drag) {
      if(now-drag.at>70 && (s.vx||s.vy||s.rest<.075)) segment(drag.x,drag.y,now);
    } else if(mode==='settling') {
      carry+=delta;
      while(carry>=T.dt) {
        carry-=T.dt;
        const quiet=T.step(s); record();
        if(quiet) {finish();break}
      }
    } else if(mode==='watch'&&playing) {
      replay+=delta*.3/T.dt;
      if(replay>=history.length-1) {
        replay=history.length-1; hold+=delta;
        if(hold>.65) { playing=false; refresh() }
      }
      $('slider').value=Math.floor(replay);
    } else if(mode==='ready'&&!reduced.matches) {
      ambient+=delta;
      idleTimer=setTimeout(wake,42);
      if(now-painted<42)return;
    } else return;
    draw();painted=now;
    if(drag||mode==='settling'||mode==='watch'&&playing)wake();
  }
  $('reset').onclick=$('retry').onclick=()=>reset();
  $('before').onclick=()=>reset((s.id+count-1)%count);
  $('after').onclick=$('next').onclick=()=>reset((s.id+1)%count);
  function show(list) {
    interrupt(); $('list').hidden=!list;$('tips').hidden=list;
    modal.showModal();refresh();
    if(list) $('list').querySelector('[aria-current]')?.scrollIntoView({block:'nearest'});
    else $('tips').parentElement.scrollTop=0;
  }
  $('choose').onclick=()=>show(true); $('help').onclick=()=>show(false);
  $('ok').onclick=$('close').onclick=()=>modal.close();
  modal.addEventListener('close',()=>{last=0;draw();wake()});
  $('replay').onclick=()=>{
    mode='watch';replay=hold=0; playing=true; last=0;
    $('slider').max=history.length-1;$('slider').value=0;refresh();draw();
  };
  $('play').onclick=()=>{
    if(replay>=history.length-1) {
      replay=hold=0; $('slider').value=0; playing=true;
    } else playing=!playing;
    last=0;refresh();draw();
  };
  $('slider').oninput=e=>{playing=false;replay=+e.target.value;hold=0;refresh();draw()};
  $('done').onclick=()=>{mode='over';playing=false;refresh();draw()};
  window.addEventListener('boopland:languagechange',refresh);
  let away=false;
  window.addEventListener('blur',()=>{away=true;interrupt()});
  window.addEventListener('focus',()=>{away=false;last=0;wake()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)interrupt();else wake()});
  window.addEventListener('pagehide',()=>{ interrupt(); save() });
  window.addEventListener('pageshow',()=>{last=0;resize()});
  new ResizeObserver(resize).observe(canvas);
  s=restore();
  const saved=data.grip;
  if(saved&&[saved.x,saved.y].every(Number.isFinite)&&T.grab(s,saved.x,saved.y))
    grip={x:saved.x,y:saved.y};
  refresh(); resize();
})();
