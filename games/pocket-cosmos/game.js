(() => {
  'use strict';
  const $=id=>document.getElementById(id), t=(key,values)=>BooplandI18n.t('cosmos.'+key,values);
  const {create,stars,step,predict,progress,circular,planet,pack,restore,clamp,TAU,DT,stages,growth,MODES,LIMIT}=Cosmos;
  const art=CosmosArt, {colors}=art;
  const canvas=$('space'), c=canvas.getContext('2d',{alpha:false}), dialog=document.querySelector('dialog');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const KEY='boopland:pocket-cosmos:v1', speeds=[1,2,4,.5];
  let s,paused=false,speed=1,noStorage=false, changed=false;
  const slots={}, undo={}, particles=[];
  let aim=null, popup='', inspected, message='', tone='', until=0, emotion='', emotionEnd=0;
  let fit=0,w=0,h=0,dpr=1,scale=1,cx=0,cy=0,sky,clock=0,then=0,acc=0,frameId=0,dirty=true,saveTime=0;
  let paintLayer=null, inkCount=0, inkHead=null, idleTimer=0, away=false;
  function wake() {
    clearTimeout(idleTimer);
    if(!frameId && !away && !document.hidden && !dialog.open) frameId=requestAnimationFrame(tick);
  }
  function invalidate() { dirty=true;wake(); }
  reduced.addEventListener('change',invalidate);
  const write=(el,v)=>{ if (el.textContent!==v) el.textContent=v; };
  const label=(el,key,values)=>{ el.title=t(key,values); el.setAttribute('aria-label',el.title); };
  const tabSave = window.BooplandProgress({
    merge(next, other, before) {
      if (other.version !== 1) return;
      // Starting the next tier outranks finishing the previous one. A deliberate
      // undo or restart is still allowed when the other page only changed speed.
      const progressOf = v => v ? v.level * 2 + Number(!!v.done) : -1;
      for (const mode of MODES) {
        const a = next.slots[mode], b = other.slots?.[mode];
        if (!b || !restore(b, mode)) continue;
        // Keep the entire orbit and its trails together, including completed tiers.
        const earned = progressOf(b) > Math.max(progressOf(a), progressOf(before.slots?.[mode]));
        if (earned || JSON.stringify(a) === JSON.stringify(before.slots?.[mode])) next.slots[mode] = b;
      }
      if (next.speed === before.speed && speeds.includes(other.speed)) next.speed = other.speed;
    }
  });
  function load() {
    let raw;
    try { raw=JSON.parse(tabSave.getItem(KEY)); } catch { noStorage=true; }
    if(raw?.version===1) {
      for(const mode of MODES) {
        const state=restore(raw.slots?.[mode],mode);
        if(state) slots[mode]=state;
      }
      if(speeds.includes(raw.speed)) speed=raw.speed;
      paused=raw.paused===true;
      if(MODES.includes(raw.mode)) s=slots[raw.mode];
    }
    if(!s) s=slots.free=create('free',true);
  }
  function save(force=false) {
    if(!force && !changed) return;
    const out={version:1,mode:s.mode,paused,speed,slots:{}};
    for(const mode of Object.keys(slots)) out.slots[mode]=pack(slots[mode]);
    try { tabSave.setItem(KEY, JSON.stringify(out)); noStorage=false; }
    catch { noStorage=true; }
    changed=false;
  }
  function cancel() {
    if (aim && canvas.hasPointerCapture(aim.id)) canvas.releasePointerCapture(aim.id);
    aim=null; invalidate();
  }
  function checkpoint() {
    const history=undo[s.mode] ||= [];
    if(history.length>=8) history.shift();
    history.push(pack(s));
  }
  function change(state) {
    cancel(); s=slots[state.mode]=state; particles.length=0; message=emotion='';
    paintLayer=null; acc=0; scale=fit/frameRadius(); sync(); save(true);
  }
  function sync() {
    invalidate();
    write($('mode').querySelector('span'),t(s.mode));
    $('mode').setAttribute('aria-label',t('modes')+' · '+t(s.mode));
    $('undo').disabled=!undo[s.mode]?.length;
    $('photo').hidden=s.mode!=='paint';
    $('speed').textContent=speed+'×'; label($('speed'),'speed',{v:speed});
    label($('pause'),paused?'resume':'pause');
    const path=$('pause').querySelector('path');
    path.setAttribute('d',paused?'M7 5L18 12L7 19Z':'M8 6L8 18M16 6L16 18');
    path.setAttribute('fill',paused?'currentColor':'none');
    path.setAttribute('stroke-width',paused?'2':'4');
    [...$('palette').children].forEach((button,i)=>{
      label(button,'color'+i);
      button.setAttribute('aria-pressed',s.color===i);
    });
    status();
  }
  function notify(key,mood='',duration=2.3) {
    message=key; tone=mood; until=performance.now()+duration*1000; invalidate();
  }
  function status() {
    let goal='',hint='',color='';
    if(s.mode==='free') goal=t('count',{n:s.bodies.length,max:LIMIT});
    else if(s.mode==='paint') goal=t('pen',{n:s.bodies.length});
    else {
      const g=progress(s);
      const count=Math.min(g.target,g.n)+' / '+g.target;
      goal=s.done?'✓ '+t('won'):t(s.mode+'Goal',{n:count});
      if(s.mode==='fleet' && !s.done) goal+=' · '+(Math.min(s.hold/120,g.seconds)).toFixed(1)+' / '+g.seconds+' s';
    }
    const duet=s.mode==='paint' && s.bodies.length===2;
    const interactive=s.done || duet;
    if($('result').hidden===interactive) {
      $('result').hidden=!interactive;
      $('goal').hidden=interactive;
    }
    write($(interactive?'result':'goal'),duet?'✿ '+t('duet'):goal);
    if(aim) {
      const result=aim.guess.result;
      color=result==='orbit'?'good':result==='drift'?'gold':'bad';
      const outside=s.mode==='life' && !inBelt(aim);
      if(outside && result==='orbit') color='gold';
      hint=t(aim.target && !aim.drag?'inspect':outside && result==='orbit'?'belt':aim.snap && result==='orbit'?'round':result);
    } else if(message && performance.now()<until) { hint=t(message); color=tone; }
    else if(paused) { hint=t('paused');color='gold'; }
    else if(!s.bodies.length || s.help) hint=t(s.mode==='free'?'tip':s.mode+'Tip');
    else if(s.mode==='free' && s.bodies.some(p=>p.life>.15 && p.life<.55)) hint=t('inspect');
    else if(s.mode==='paint') hint=t('paintTip');
    else if(s.mode!=='free' && !s.done) hint=t(s.mode+'Tip');
    write($('hint'),hint);
    if($('hint').dataset.tone!==color) $('hint').dataset.tone=color;
  }
  function inBelt(p) {
    const r=Math.hypot(p.x,p.y);
    return r>=110 && r<=224;
  }
  function frameRadius() {
    const edge=s.bodies.reduce((r,p)=>Math.max(r,Math.hypot(p.x,p.y)),0);
    const base=s.mode==='free'?218:260;
    return Math.max(base,edge+32);
  }
  function resize() {
    const box=canvas.getBoundingClientRect();
    if(!box.width || !box.height) return;
    if(w===box.width && h===box.height && dpr===Math.min(2,devicePixelRatio)) return;
    cancel(); w=box.width;h=box.height;dpr=Math.min(2,devicePixelRatio);
    cx=w*.5; cy=h*.5+(h>=410 && w<650?8:0);
    fit=Math.min(w-12,h-(h<=410?58:100))*.5;
    scale=fit/frameRadius();
    canvas.width=Math.round(w*dpr); canvas.height=Math.round(h*dpr);
    sky=art.background(w,h,dpr); paintLayer=null;
    draw();
  }
  function world(e) {
    const rect=canvas.getBoundingClientRect();
    return {x:(e.clientX-rect.left-cx)/scale,y:(e.clientY-rect.top-cy)/scale};
  }
  function pointerDown(e) {
    if(aim || dialog.open || e.button!==0 || !e.isPrimary) return;
    const pos=world(e), radius=Math.hypot(pos.x,pos.y);
    let best=Infinity,target;
    for(const p of s.bodies) {
      const d=Math.hypot(p.x-pos.x,p.y-pos.y);
      if(d<best && d<=Math.max(p.r+4, (e.pointerType==='touch'?20:12)/scale)) { target=p; best=d; }
    }
    if(!target && s.bodies.length>=LIMIT) { notify('full','gold'); return; }
    if(!target && stars(s.mode,s.ticks*DT).some(b=>Math.hypot(pos.x-b.x,pos.y-b.y)<b.r+4)) {
      emotion='joy'; emotionEnd=clock+1; burst(pos,3,'near'); notify('sun','gold'); return;
    }
    // Keep a short buffer before the escape boundary. Follow wide orbits with the camera.
    const factor=clamp(radius, s.mode==='twin'?94:71,325)/(radius||1);
    aim={id:e.pointerId,target,x:target?.x??(radius?pos.x*factor:100),y:target?.y??pos.y*factor,
      clientX:e.clientX,clientY:e.clientY,unit:clamp(scale*92,52,116),drag:false,color:target?.color??s.color};
    canvas.setPointerCapture(e.pointerId);
    aimAt(e);
  }
  function aimAt(e) {
    if(!aim || e.pointerId!==aim.id) return;
    const a=aim, dx=e.clientX-a.clientX,dy=e.clientY-a.clientY,d=Math.hypot(dx,dy);
    const tangent=circular(a.x,a.y, d>8 && a.x*dy-a.y*dx<0?-1:1);
    const v=Math.hypot(tangent.vx,tangent.vy)||1, unit=a.unit;
    const ratio=clamp(d/unit,0,3.25);
    a.drag=d>8;
    const align=(tangent.vx*dx+tangent.vy*dy)/(d*v||1);
    a.snap=!a.drag || (align>.94 && ratio>.72 && ratio<1.26);
    const speed=a.snap?v:v*ratio;
    const vel=a.target && !a.drag ? {vx:a.target.vx,vy:a.target.vy} :
      a.snap?tangent:{vx:dx/d*speed,vy:dy/d*speed};
    a.shot=planet(a.x,a.y,a.color,vel);
    a.guess=predict(s,a.shot,a.target);
    // Zoom out only as far as needed to keep the forecast on the page.
    // Lock the launch sensitivity for this gesture regardless of camera scale.
    for(const [x,y] of a.guess.path) {
      scale=Math.min(scale,(w/2-8)/(Math.abs(x)+10),(h/2-30)/(Math.abs(y)+10));
    }
    const length=Math.min(unit/v,Math.min(w,h)*.43/(Math.hypot(vel.vx,vel.vy)||1))/scale;
    a.arrow={x:vel.vx*length,y:vel.vy*length};
    status();invalidate();
  }
  function release(e) {
    if(!aim || aim.id!==e.pointerId) return;
    aimAt(e);
    const {target,shot,drag,guess}=aim;
    cancel();
    if(target && !drag) { inspected=target; show('inspect'); return; }
    checkpoint();
    if(target) {
      target.vx=shot.vx; target.vy=shot.vy; target.turns=0;
      target.trail=[]; s.hold=0;
    } else {
      s.bodies.push(shot); s.color=(s.color+1)%colors.length;
    }
    s.inkBreak=true;s.help=false;then=performance.now();
    burst(shot,shot.color,'born');
    if(s.mode==='life' && guess.result==='orbit' && !inBelt(shot)) notify('belt','gold');
    else notify(guess.result==='orbit'?'success':guess.result,guess.result==='orbit'?'good':'gold',1.4);
    sync();save(true);
  }
  function burst(p,color,kind) {
    const n=reduced.matches?4:kind==='near'?7:kind==='born'?12:27;
    for(let i=0;i<n;i++) {
      const a=TAU*(i+Math.random())/n, speed=20+Math.random()*(n<15?52:112);
      particles.push({x:p.x,y:p.y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,
        r:2+Math.random()*5,ttl:.48+Math.random()*.52,age:0,fill:i%3?colors[color][4]:'#ffe5a0',spark:i%3===0||kind==='near'});
    }
    if(particles.length>220) particles.splice(0,particles.length-220);
  }
  function event(kind,p) {
    if(kind==='won') { show('won'); save(true); return; }
    burst(p,p.color,kind);
    if(kind==='near') return;
    const loss=['fall','crash','escape'].includes(kind);
    emotion=loss?'oh':'joy'; emotionEnd=clock+.86;
    if(loss || !s.help) notify(kind+(loss?'Now':'Info'),loss?'gold':'good');
  }
  function tick(now) {
    const seconds=clamp((now-then)/1000,0,.075); then=now;
    const active=!paused && !dialog.open && !aim && !window.BooplandLoader;
    if(active) {
      acc+=seconds*speed;clock+=seconds;
      while(acc>=DT && !dialog.open) {
        step(s,event); acc-=DT;
      }
      for(let i=particles.length-1;i>=0;i--) {
        const p=particles[i];
        p.age+=seconds; p.x+=p.vx*seconds; p.y+=p.vy*seconds;
        if(p.age>=p.ttl) particles.splice(i,1);
      }
      if(s.bodies.length || s.mode==='twin') changed=true;
      if(s.bodies.length || particles.length || s.mode==='twin' || !reduced.matches || emotion) dirty=true;
      if(now-saveTime>=4500) { save(); saveTime=now; }
    }
    if(!aim && !dialog.open) {
      const target=fit/frameRadius();
      if(Math.abs(scale-target)>.0005) {
        scale=reduced.matches || paused ? target : scale+(target-scale)*(1-Math.exp(-seconds*(target<scale?14:2)));
        dirty=true;
      }
    }
    if(emotion && clock>emotionEnd) emotion='';
    if(message && now>=until) { message=''; dirty=true; }
    if(dirty) { status();draw();dirty=false; }
    frameId=0;
    if(dialog.open || away || document.hidden) return;
    if(paused || aim) {
      if(message) idleTimer=setTimeout(wake,Math.max(0,until-now));
      return;
    }
    // Keep the introductory orbit in real time with the same fixed steps.
    if(!s.bodies.length && s.mode!=='twin' && !particles.length && !emotion && Math.abs(scale-fit/frameRadius())<=.0005) {
      save();
      if(!reduced.matches) idleTimer=setTimeout(wake,38);
      else if(message) idleTimer=setTimeout(wake,Math.max(0,until-now));
    } else if(s.help && speed===1 && !particles.length) idleTimer=setTimeout(wake,reduced.matches?35:21);
    else wake();
  }
  function suspend() {
    away=true;
    cancelAnimationFrame(frameId);frameId=0;
    cancel();save(true);
  }
  function visibility() {
    if(document.hidden){suspend();return}
    away=false;cancel();acc=0;then=performance.now();
  }
  function curve(ctx,points,from,to,stroke,width,alpha=1) {
    if(to-from<2) return;
    ctx.globalAlpha=alpha;
    ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.beginPath();
    ctx.moveTo(...points[from]);
    for(let i=from+1;i<to;i++) ctx.lineTo(...points[i]);
    ctx.stroke();ctx.globalAlpha=1;
  }
  function trails() {
    for (const p of s.bodies) {
      if(p===aim?.target) continue;
      const n=p.trail.length, tint=colors[p.color][4];
      curve(c,p.trail,0,n,tint,1.4/scale,s.mode==='paint'?.09:.3);
      const tail=Math.min(n,47);
      for(let i=0;i<6;i++) {
        const from=n-tail+Math.floor(i*tail/6),to=Math.min(n,n-tail+Math.floor((i+1)*tail/6)+1);
        curve(c,p.trail,from,to,tint,2+i*.9,s.mode==='paint'?.12:.1+i*.075);
      }
    }
  }
  // Only newly sampled strokes touch the offscreen layer. A trim, undo,
  // orientation change or mode switch invalidates it and replays the bounded log.
  function painting(ctx=c) {
    const points=s.ink;
    if(!points.length) return;
    if(!paintLayer || inkHead!==points[0] || inkCount>points.length) {
      paintLayer=art.make(1536,1536);inkHead=points[0];inkCount=1;
    }
    if(inkCount<points.length) {
      const pen=paintLayer.getContext('2d');
      pen.setTransform(2,0,0,2,768,768);
      pen.lineCap='round'; pen.globalAlpha=.78;
      for(let i=inkCount;i<points.length;i++) {
        const [x,y,color,gap]=points[i];
        if(gap) continue;
        const [px,py]=points[i-1];
        pen.strokeStyle=colors[color][4];pen.lineWidth=1.75;
        pen.beginPath();pen.moveTo(px/10,py/10);pen.lineTo(x/10,y/10);pen.stroke();
      }
      inkCount=points.length;
    }
    ctx.drawImage(paintLayer,-384,-384,768,768);
    const [x,y]=points[points.length-1];
    art.glint(ctx,x/10,y/10,9,'#fff9e7');
  }
  function arrow(x,y,vx,vy,tint) {
    const a=Math.atan2(vy,vx),r=Math.hypot(vx,vy);
    c.save();c.translate(x,y);c.rotate(a);c.strokeStyle=tint;c.lineWidth=2.6/scale;
    c.beginPath();c.moveTo(0,0);c.lineTo(r,0);c.stroke();
    art.line(c,`M${r-10/scale} ${-6/scale}L${r+1/scale} 0L${r-10/scale} ${6/scale}`,null,tint,2.6/scale);
    c.restore();
  }
  function preview() {
    const {x,y,shot,arrow:v,guess}=aim;
    const tint=guess.result==='orbit'?'#a4f2d5':guess.result==='drift'?'#ffe09b':'#ff9c85';
    c.setLineDash([5/scale,6/scale]);
    curve(c,guess.path,0,guess.path.length,tint,1.9/scale,.94);
    c.setLineDash([]);
    if(['fall','crash'].includes(guess.result)) {
      const [px,py]=guess.path[guess.path.length-1];
      c.save();c.translate(px,py);c.scale(1/scale,1/scale);
      art.line(c,'M-6 -6L6 6M-6 6L6 -6',null,tint,3);c.restore();
    }
    arrow(x,y,v.x,v.y,'#ffda78');
    art.ellipse(c,x,y,shot.r+6,shot.r+6,null,tint,1.5/scale);
    art.planet(c,x,y,shot.r,shot.color,aim.target?.stage||0,1,Math.atan2(v.y,v.x),'joy');
  }
  function draw() {
    if(!sky) return;
    c.setTransform(1,0,0,1,0,0); c.drawImage(sky,0,0);
    c.setTransform(scale*dpr,0,0,scale*dpr,cx*dpr,cy*dpr);
    c.lineJoin=c.lineCap='round';
    const time=reduced.matches?1:clock, list=s.bodies;
    const suns=stars(s.mode,s.ticks*DT);
    if(s.mode==='life') {
      art.ellipse(c,0,0,167,167,null,'#91e5a31e',114);
      c.setLineDash([5,9]);
      for (const r of [110,224]) art.ellipse(c,0,0,r,r,null,'#b2f3b898',1.3/scale);
      c.setLineDash([]);
    }
    trails();
    if(s.mode==='paint') painting();
    for(const [i,sun] of suns.entries()) {
      const r=sun.r, g=c.createRadialGradient(sun.x,sun.y,r,sun.x,sun.y,r*2.85);
      g.addColorStop(0,i?'#91c4ff4a':'#ffd9694a');g.addColorStop(1,'#ffe8b200');
      art.ellipse(c,sun.x,sun.y,r*2.85,r*2.85,g);
      const target=aim||list[list.length-1];
      const angle=target?Math.atan2(target.y-sun.y,target.x-sun.x):-.65;
      art.sun(c,sun.x,sun.y,r,time+i,angle,emotion,!!i);
    }
    if(s.help && !aim && s.mode==='free' && !paused) {
      const x=-105,y=61;
      c.setLineDash([3/scale,5/scale]);
      art.ellipse(c,x,y,23,23,null,'#ffdda5de',1.5/scale);
      c.setLineDash([]);
      const len=82+(reduced.matches?0:9*Math.sin(time*3));
      arrow(x-15,y-25,-len*.48,-len*.87,'#ffda87');
      c.globalAlpha=.84;art.planet(c,x,y,16,s.color,0,1,-2);c.globalAlpha=1;
    }
    for(const p of list) {
      if(p===aim?.target) continue;
      if(s.mode==='life' && p.stage<3) {
        c.lineWidth=2/scale; c.strokeStyle=inBelt(p)?'#c4f4b7':'#ffac8b';
        c.beginPath(); c.arc(p.x,p.y,p.r+5,-TAU/4,TAU*(p.life/growth[3]-.25)); c.stroke();
      }
      const angle=Math.atan2(-p.y,-p.x);
      art.planet(c,p.x,p.y,p.r,p.color,p.stage,time+p.color,angle);
    }
    for(const p of particles) {
      c.globalAlpha=1-p.age/p.ttl;
      if(p.spark) art.glint(c,p.x,p.y,p.r,p.fill);
      else art.ellipse(c,p.x,p.y,p.r*.6,p.r*.7,p.fill);
    }
    c.globalAlpha=1;
    if(aim) preview();
    c.resetTransform();
  }

  function icon(kind,index=0) {
    const img=art.make(200,200), ctx=img.getContext('2d');
    ctx.scale(2,2);ctx.lineCap=ctx.lineJoin='round';
    if(kind==='free' || kind==='won') art.sun(ctx,50,50,31,1,-.4,'joy');
    if(kind==='fleet') {
      [[26,61],[68,64],[49,26]].forEach(([x,y],i)=>art.planet(ctx,x,y,18,i,0,1,-.5));
    }
    if(kind==='life') art.planet(ctx,50,62,34,0,3);
    if(kind==='paint') {
      ctx.translate(50,50);
      for(let i=0;i<5;i++) art.ellipse(ctx,0,0,44,20,null,colors[i][2],2.7,i*TAU/5);
    }
    if(kind==='twin') {
      art.sun(ctx,32,66,22,1,-.4,''); art.sun(ctx,67,32,21,1,2,'',true);
    }
    if(kind==='play') {
      art.planet(ctx,32,64,24,1,0);art.line(ctx,'M44 46L77 12M60 13L78 11L77 28',null,'#986434',4);
    }
    if(kind==='inspect') art.planet(ctx,50,56,30,inspected.color,inspected.stage,1);
    if(kind==='color') art.planet(ctx,50,50,index===2?30:32,index,0);
    return img;
  }
  function close() {
    dialog.close(); popup='';then=performance.now();invalidate();
  }
  function show(which) {
    cancel();popup=which;
    const content=$('content');
    content.replaceChildren();
    write($('caption'),t(which));
    function add(tag,txt,cls='',parent=content) {
      const el=document.createElement(tag);el.className=cls;
      if(txt) el.textContent=txt;
      parent.append(el);return el;
    }
    function action(txt,fn,cls='primary') {
      const button=add('button',txt,cls);
      button.onclick=()=>{close();fn?.();};
      return button;
    }
    if(which==='modes') {
      for(const mode of MODES) {
        const button=action('',()=> {
          if(mode!==s.mode) { paused=false; change(slots[mode]||create(mode,true)); }
        },'choice'+(mode===s.mode?' active':''));
        button.dataset.mode=mode;
        button.append(icon(mode));
        const text=add('div','','',button);
        add('strong',t(mode)+(slots[mode]?.done?' ✓':''),'',text);
        add('small',t(mode+'Tip'),'',text);
      }
      add('p',t(noStorage?'offline':'saved'),'note');
    } else if(which==='duet') {
      add('p',t('tune'),'note');
      const row=add('div','','ratios');
      for(const laps of [1,2,3]) {
        const pair=Cosmos.duet(s,laps);
        if(!pair)continue;
        const button=action((laps+1)+' ∶ '+laps,()=>{
          checkpoint();
          s.bodies=pair; s.inkBreak=true; s.near.clear(); s.help=false;
          message=''; sync(); save(true);
        },'ratio');
        button.dataset.laps=laps;
        const sample=art.make(160,160),pen=sample.getContext('2d');
        pen.translate(80,80);pen.lineWidth=3;pen.lineJoin='round';
        pen.strokeStyle=['#97633a','#49786d','#835581'][laps-1];
        const radius=pair.map(p=>Math.hypot(p.x,p.y));
        const size=72/(radius[0]+radius[1]);
        pen.beginPath();
        for(let i=0;i<=320;i++){
          let x=0,y=0;
          for(const [j,p] of pair.entries()){
            const cycles=radius[j]>radius[1-j]?laps:-(laps+1);
            const angle=Math.atan2(p.y,p.x)+cycles*TAU*i/320;
            x+=radius[j]*Math.cos(angle);y+=radius[j]*Math.sin(angle);
          }
          pen.lineTo(x*size,y*size);
        }
        pen.stroke();button.prepend(sample);row.append(button);
      }
      action(t('resume'),null);
    } else if(which==='guide') {
      for(const [name,tip] of [['play','how'],['fleet','steer'],['life','grow']]) {
        const row=add('div','','explain');
        row.append(icon(name));add('p',t(tip),'',row);
      }
      add('p',t(noStorage?'offline':'saved'),'note');
      action(t('modes'),()=>show('modes'));
    } else if(which==='reset') {
      add('p',t('clear'));
      if(s.mode==='paint' && s.ink.length) action(t('wipe'),()=>{
        checkpoint(); s.ink=[];s.inkBreak=true;paintLayer=null;
        sync();save(true);
      },'');
      action(t('reset'),()=>{
        checkpoint();
        const fresh=create(s.mode); fresh.level=s.done?0:s.level;
        paused=false;change(fresh);
      });
      action(t('cancel'),null,'');
    } else if(which==='inspect') {
      const img=icon(which);img.className='portrait';content.append(img);
      write($('caption'),t('color'+inspected.color));
      add('p',t(stages[inspected.stage]+'Info'));
      add('p',t('laps',{n:Math.abs(inspected.turns).toFixed(2)}),'note');
      const stage=inspected.stage;
      if(stage<4) {
        const n=Math.floor(100*(inspected.life-growth[stage])/(growth[stage+1]-growth[stage]));
        add('p',s.mode==='life' && !inBelt(inspected)?t('belt'):t('towards',{n:clamp(n,0,99)}),'note');
      }
      action(t('resume'),null);
      action(t('remove'),()=>{
        checkpoint();
        s.bodies.splice(s.bodies.indexOf(inspected),1);
        s.inkBreak=true;s.near.clear();s.hold=0;
        burst(inspected,inspected.color,'born'); sync();save(true);
      },'');
    } else if(which==='won') {
      const img=icon('won'); img.className='portrait';content.append(img);
      add('p',t(s.mode+'Win',{n:progress(s).target}));
      if(s.mode==='fleet' && s.level<2) action(t('next'),()=>{
        checkpoint();s.level++;s.hold=0;s.done=false;s.help=false;sync();save(true);
      });
      action(t('resume'),null,s.mode==='fleet' && s.level<2?'':'primary');
      action(t('modes'),()=>show('modes'),'');
    }
    if(!dialog.open) dialog.showModal();
    $('content').scrollTop=0;
  }
  function pause() {
    cancel(); paused=!paused; then=performance.now();message=''; sync(); save(true);
  }
  function rewind() {
    if(!undo[s.mode]?.length) return;
    change(restore(undo[s.mode].pop(),s.mode));
    notify('undone','good',1.4);
  }
  load();
  colors.forEach((_,i)=>{
    const button=document.createElement('button');
    button.append(icon('color',i));
    button.onclick=()=>{ cancel();s.color=i;sync();save(true); };
    $('palette').append(button);
  });
  $('guide').onclick=()=>show('guide');
  $('mode').onclick=()=>show('modes');
  $('close').onclick=close;
  dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
  dialog.addEventListener('click',e=>{if(e.target===dialog) close();});
  $('result').onclick=()=>show(s.mode==='paint'?'duet':'won');
  $('pause').onclick=pause;
  $('speed').onclick=()=>{speed=speeds[(speeds.indexOf(speed)+1)%speeds.length];sync();save(true);};
  $('undo').onclick=rewind;
  $('reset').onclick=()=>show('reset');
  $('photo').onclick=()=>{
    // Frame the complete drawing independently of the current screen's aspect ratio.
    const print=art.background(640,640,2), ctx=print.getContext('2d');
    const span=s.ink.reduce((r,[x,y])=>Math.max(r,Math.abs(x)/10,Math.abs(y)/10),145);
    const zoom=555/span;
    ctx.setTransform(zoom,0,0,zoom,640,640);ctx.lineCap=ctx.lineJoin='round';
    painting(ctx);
    art.sun(ctx,0,0,44,1,-.65,'joy');
    const a=document.createElement('a');
    a.download='pocket-cosmos.png';a.href=print.toDataURL('image/png');a.click();
  };
  canvas.addEventListener('pointerdown',pointerDown);
  canvas.addEventListener('pointermove',aimAt);
  canvas.addEventListener('pointerup',release);
  for(const type of ['lostpointercapture','pointercancel']) canvas.addEventListener(type,e=>{
    if(e.pointerId===aim?.id) cancel();
  });
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  window.addEventListener('keydown',e=>{
    if(dialog.open || e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
    if(e.code==='Escape') cancel();
    if(e.code==='Space' && !e.target.closest('button,a')) { e.preventDefault();pause(); }
    if(e.code==='KeyZ') rewind();
    if(/^[1-5]$/.test(e.key)) $('palette').children[+e.key-1].click();
  });
  window.addEventListener('boopland:languagechange',()=>{sync(); if(popup) show(popup);});
  document.addEventListener('visibilitychange',visibility);
  window.addEventListener('pagehide',suspend);
  window.addEventListener('pageshow',visibility);
  window.addEventListener('blur',suspend);
  window.addEventListener('focus',visibility);
  window.addEventListener('resize',resize);
  new ResizeObserver(resize).observe(canvas);
  resize();sync();visibility();
})();
