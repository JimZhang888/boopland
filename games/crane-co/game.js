'use strict';
(() => {
  const {Yard,jobs,top}=CraneYard;
  const $=id=>document.getElementById(id), t=id=>BooplandI18n.t('crane-co.'+id);
  const canvas=$('yard'), scene=new CranePaint(canvas);
  const dialog=document.querySelector('dialog');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const key='boopland:crane-co:v1',feed=window.BooplandFeed;
  const fmt=n=>String(n).padStart(2,'0');
  const text=(el,s)=>{if(el.textContent!==s)el.textContent=s};
  const icon=(el,id)=>{
    const use=el.querySelector('use');
    if(use.getAttribute('href')!=='#'+id)use.setAttribute('href','#'+id);
  };
  const svg=(id,cls='')=>{
    const s=document.createElementNS('http://www.w3.org/2000/svg','svg');
    s.setAttribute('class',cls);
    const u=document.createElementNS(s.namespaceURI,'use');u.setAttribute('href','#'+id);s.append(u);return s;
  };
  const node=(tag,label='',cls='')=>{
    const el=document.createElement(tag);el.textContent=label;el.className=cls;return el;
  };
  const storage=feed?.storage??window.BooplandProgress();
  function read(){
    try{return JSON.parse(storage.getItem(key))||{}}catch{return {}}
  }
  const data=read(),start=feed?.pick(jobs.length);
  const valid=i=>Number.isInteger(i)&&!!jobs[i];
  const stars=jobs.map((_,i)=>[1,2,3].includes(data.stars?.[i])?data.stars[i]:0);
  const unlocked=i=>i===0||i===start||stars[i]>0||stars[i-1]>0;
  let m,muted=data.muted===true,mode='',warning='',until=0,previous=0,focusBefore;
  let audio;
  function save(setting){
    try{
      const other=read();
      for(let i=0;i<stars.length;i++)if([1,2,3].includes(other.stars?.[i]))stars[i]=Math.max(stars[i],other.stars[i]);
      const complete=m.done===m.items.length;
      if(complete)stars[m.index]=Math.max(stars[m.index],m.stars);
      const next=complete&&valid(m.index+1)?m.index+1:m.index;
      const snapshot=complete||m.misses>=3?null:m.snapshot();
      storage.setItem(key,JSON.stringify({stars,muted,next,snapshot}),setting);
    }catch{/* Private mode may disable both stores. */}
  }
  function prime(){
    if(muted)return;
    try{
      if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();
      if(audio.state==='suspended')audio.resume().catch(()=>{});
    }catch{}
  }
  // Short synthesized switch, ratchet and impact sounds. No continuous audio.
  function fx(kind){
    if(!audio||muted||document.hidden)return;
    const [freq,end,dur,amount,type]=({
      whirr:[173,275,.26,.024,'triangle'],click:[490,110,.092,.067,'triangle'],
      switch:[610,348,.08,.052,'sine'],place:[274,703,.17,.065,'sine'],
      miss:[175,60,.28,.057,'triangle'],won:[576,1075,.29,.053,'sine'],
      warn:[199,112,.106,.037,'sine']
    })[kind]||[];
    if(!freq)return;
    const o=audio.createOscillator(),g=audio.createGain(),a=audio.currentTime;
    o.type=type;o.frequency.setValueAtTime(freq,a);o.frequency.exponentialRampToValueAtTime(end,a+dur);
    g.gain.setValueAtTime(.0001,a);g.gain.linearRampToValueAtTime(amount,a+.007);
    g.gain.exponentialRampToValueAtTime(.0001,a+dur);
    o.connect(g).connect(audio.destination);o.start(a);o.stop(a+dur+.01);
  }
  function event(kind,msg){
    fx(kind);
    if(kind==='save'||kind==='place'||kind==='miss'||kind==='won'||kind==='lost')save();
    if(kind==='warn'||kind==='miss'){warning=msg||'miss';until=m.clock+(kind==='miss'?1.8:1.15)}
    if(kind==='won'||kind==='lost')show(kind);
  }
  const held=new Set(),stick={x:0,z:0};
  let drag=null,thumb=null;
  const hoists=new Map();
  function release(){
    held.clear();hoists.clear();drag=thumb=null;
    stick.x=stick.z=0;
    $('knob').style.transform='';
    for(const el of [$('raise'),$('lower')])el.classList.remove('pressed');
  }
  function resize(){
    release();
    const {width,height}=canvas.getBoundingClientRect();
    if(!width||!height)return;
    scene.fit(width,height,Math.min(2.5,Math.max(devicePixelRatio||1,Math.min(2,1300/width))));
    scene.draw(m,reduced.matches);
  }
  function load(index,snapshot){
    close();
    m=new Yard(index,event);
    m.restore(snapshot);
    warning='';until=0;
    $('tool').hidden=!m.hasMagnet;
    $('controls').classList.toggle('magnet',m.hasMagnet);
    $('number').textContent=fmt(index+1);
    hud();resize();save();
  }
  const timer=$('timer'),cue=$('cue'),act=$('act'),tool=$('tool');
  const cargo=$('progress').querySelector('b'),time=timer.querySelector('b');
  const lives=[...$('lives').children],label=cue.querySelector('span'),verb=act.querySelector('span'),toolLabel=tool.querySelector('span');
  function hud(){
    const g=m.guide(),remaining=Math.max(0,Math.ceil(m.par-m.elapsed));
    text(cargo,m.done+' / '+m.items.length);
    text(time,'0:'+fmt(remaining));
    timer.classList.toggle('late',!remaining);
    lives.forEach((el,i)=>el.classList.toggle('out',i>=3-m.misses));
    const ready=m.waiting && !!g.ok,plan=m.swingPlan();
    const hint=warning&&m.clock<until?warning:m.request?'wait':plan?.ok&&!ready?'swingNow':m.phase==='free'?g.msg:
      m.phase==='lower'?(m.load?'placing':'lifting'):m.load?'lifting':'done';
    const warn=warning&&m.clock<until||['wrong','needClaw','needMagnet'].includes(hint);
    const state=warn?'warn':ready||hint==='done'||hint==='swingNow'?'ok':'';
    if(cue.className!==state)cue.className=state;
    const need=hint==='needClaw'||hint==='needMagnet';
    icon(cue,need?(m.tool?'claw':'magnet'):hint==='done'?'box':hint==='wait'?'clock':'target');
    text(label,t(hint));
    icon(act,m.load?'downbox':m.tool?'magnet':'claw');
    text(verb,t(m.waiting?(m.load?'drop':'grab'):'busy'));
    act.classList.toggle('ready',ready);
    act.disabled=!m.waiting;
    const carrying=!!m.load;
    tool.hidden=!m.hasMagnet&&!carrying;
    $('controls').classList.toggle('magnet',!tool.hidden);
    if(!tool.hidden){
      tool.disabled=!m.waiting;
      tool.classList.toggle('lit',!carrying&&m.tool);
      tool.classList.toggle('need',!carrying&&need);
      tool.classList.toggle('swing',!!plan?.ok);
      icon(tool,carrying?'target':m.tool?'claw':'magnet');
      text(toolLabel,t(carrying?'swingDrop':m.tool?'claw':'magnet'));
      const title=t(carrying?'swingHelp':'tool');
      if(tool.title!==title)tool.title=tool.ariaLabel=title;
    }
    $('height').style.bottom=(m.y/top*90)+'%';
    icon($('sound'),muted?'silent':'speaker');
    const soundLabel=t(muted?'soundOn':'soundOff');
    if($('sound').title!==soundLabel){
      $('sound').title=soundLabel;
      $('sound').setAttribute('aria-label',soundLabel);
    }
  }
  function close(){
    if(dialog.open)dialog.close();
    mode='';release();previous=0;wake();
    if(focusBefore?.isConnected)focusBefore.focus({preventScroll:true});
    focusBefore=null;
  }
  function show(next){
    release();mode=next;
    const content=$('content'),buttons=$('buttons');
    const final=next==='won'||next==='lost';
    const completedAll=next==='won'&&m.index===jobs.length-1&&stars.every(Boolean);
    $('heading').textContent=t(completedAll?'all':next==='retry'?'again':next);
    content.replaceChildren();buttons.replaceChildren();
    $('dismiss').hidden=final;
    const button=(label,run,primary=false)=>{
      const b=node('button',t(label),primary?'primary':'');
      b.onclick=run;buttons.append(b);
    };
    if(next==='help'){
      ['target','claw','box','star'].forEach((name,i)=>{
        const row=node('div','','info');row.append(svg(name),node('span',t('info'+(i+1))));content.append(row);
      });
      content.append(node('p',t('swingHelp')),node('p',t('keys'),'keys'));
      button('play',close,true);
    }else if(next==='jobs'){
      const total=node('div','','total');
      total.append(svg('star'),node('span',stars.reduce((a,b)=>a+b,0)+' / '+jobs.length*3));content.append(total);
      const grid=node('div','','jobs');
      jobs.forEach((_,i)=>{
        const b=node('button',fmt(i+1),i===m.index?'selected':'');
        b.disabled=!unlocked(i);
        if(b.disabled)b.append(svg('lock'));
        else{
          const r=node('div');
          for(let j=0;j<3;j++)r.append(svg('star',stars[i]>j?'earned':''));
          b.append(r);
        }
        b.onclick=()=>{if(i===m.index&&!m.finished)close();else load(i)};
        grid.append(b);
      });
      content.append(grid);
      if(!m.finished)button('play',close,true);
      else button('retry',()=>load(m.index),true);
    }else if(next==='retry'){
      content.append(node('p',t('best')));
      button('play',close);button('retry',()=>load(m.index),true);
    }else if(final){
      if(next==='won'){
        const rating=node('div','','rating');
        for(let i=0;i<3;i++)rating.append(svg('star',i<m.stars?'earned':''));
        content.append(rating);
      }else content.append(node('p',t('mistake')));
      const record=(name,s,earned)=>{
        const row=node('div','','record');row.append(node('span',t(name)),svg('star',earned?'earned':''),node('b',s));content.append(row);
      };
      record('cargo',m.done+' / '+m.items.length,next==='won');
      record('missCount',String(m.misses),m.misses===0);
      record('speed',m.elapsed.toFixed(1)+' / '+m.par+' s',next==='won'&&m.elapsed<=m.par);
      button('jobs',()=>show('jobs'),next==='won'&&m.index===jobs.length-1);
      button('retry',()=>load(m.index),next==='lost');
      if(next==='won'&&valid(m.index+1))button('next',()=>load(m.index+1),true);
    }
    if(feed)content.append(node('p',feed.saveNote,'note'));
    if(!dialog.open){focusBefore=document.activeElement;dialog.showModal()}
    dialog.scrollTop=0;
    if(next==='help')content.scrollTop=0;
    buttons.querySelector('.primary')?.focus({preventScroll:true});
  }
  function dismiss(){if(m.finished)show(m.phase);else close()}
  $('dismiss').onclick=dismiss;
  dialog.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
  dialog.addEventListener('click',e=>{if(e.target===dialog)dismiss()});
  $('retry').onclick=()=>show('retry');
  $('help').onclick=()=>show('help');
  $('select').onclick=()=>show('jobs');
  $('sound').onclick=()=>{
    muted=!muted;
    if(!muted){prime();fx('switch')}else audio?.suspend().catch(()=>{});
    save('muted');hud();
  };
  let greenPress=null;
  act.onpointerdown=e=>{
    greenPress=e.button===0 && m.waiting && m.currentPad?.span && m.guide().ok ?
      {load:m.load,at:m.clock,target:m.target} : null;
  };
  act.onpointercancel=()=>{greenPress=null};
  act.onclick=()=>{
    prime();warning='';
    // Keep a brief on-green touch valid through release. A drag off the button cancels it.
    if(greenPress && greenPress.load===m.load && greenPress.target===m.target && m.clock-greenPress.at<.29)m.signal=m.clock;
    greenPress=null;
    m.action();hud();wake();
  };
  tool.onclick=()=>{prime();warning='';if(m.load)m.swingDrop();else m.change();hud();wake()};
  const local=e=>{
    const r=canvas.getBoundingClientRect();
    return {x:e.clientX-r.left,y:e.clientY-r.top};
  };
  canvas.addEventListener('pointerdown',e=>{
    if(drag||m.phase!=='free'||e.button!==0)return;
    prime();warning='';
    const {x,y}=local(e);
    canvas.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x,y,origin:scene.ground(x,y),target:{...m.target},moved:false};
  });
  canvas.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId)return;
    const {x,y}=local(e);
    if(Math.hypot(x-drag.x,y-drag.y)>7)drag.moved=true;
    if(!drag.moved)return;
    wake();
    const v=scene.ground(x,y);
    m.aim({x:drag.target.x+v.x-drag.origin.x,z:drag.target.z+v.z-drag.origin.z});
  });
  canvas.addEventListener('pointerup',e=>{
    if(drag?.id!==e.pointerId)return;
    if(!drag.moved){
      const p=scene.pick(drag.x,drag.y,m);
      m.aim(p);fx('switch');wake();
    }
    drag=null;
  });
  canvas.addEventListener('lostpointercapture',e=>{if(drag?.id===e.pointerId)drag=null});
  const joystick=$('stick');
  function steer(e){
    if(thumb!==e.pointerId)return;
    const r=joystick.getBoundingClientRect(),x=e.clientX-r.left-r.width*.5,y=e.clientY-r.top-r.height*.5;
    const ratio=Math.max(1,Math.hypot(x,y)/(r.width*.29));
    wake();
    stick.x=x/ratio/(r.width*.29);stick.z=y/ratio/(r.width*.29);
    $('knob').style.transform='translate('+(x/ratio*.75)+'px,'+(y/ratio*.75)+'px)';
  }
  joystick.onpointerdown=e=>{
    if(thumb!==null||e.button!==0)return;
    prime();warning='';thumb=e.pointerId;joystick.setPointerCapture(thumb);steer(e);wake();
  };
  joystick.onpointermove=steer;
  joystick.onlostpointercapture=e=>{
    if(thumb!==e.pointerId)return;
    thumb=null;stick.x=stick.z=0;$('knob').style.transform='';
  };
  for(const [id,dir] of [['raise',1],['lower',-1]]){
    const b=$(id);
    b.onpointerdown=e=>{
      if(e.button!==0)return;
      prime();hoists.set(e.pointerId,dir);wake();b.setPointerCapture(e.pointerId);b.classList.add('pressed');
    };
    b.onlostpointercapture=e=>{hoists.delete(e.pointerId);b.classList.remove('pressed')};
    b.onclick=e=>{if(e.detail===0&&m.waiting){m.start();m.y=CraneYard.clamp(m.y+dir*.48,m.clearance,top)}};
  }
  const actions=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyS','KeyA','KeyD','KeyQ','KeyE','KeyM','KeyF','Space'];
  window.addEventListener('keydown',e=>{
    if(mode||e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key==='Escape'){e.preventDefault();show('help');return}
    if(!actions.includes(e.code))return;
    if(e.code==='Space'&&e.target.matches('button:focus-visible,a:focus-visible')&&e.target!==act)return;
    e.preventDefault();
    if(e.repeat)return;
    prime();warning='';
    if(e.code==='Space')m.action();
    else if(e.code==='KeyM')m.change();
    else if(e.code==='KeyF')m.swingDrop();
    else held.add(e.code);
    wake();
  });
  window.addEventListener('keyup',e=>held.delete(e.code));
  window.addEventListener('blur',()=>{blurred=true;pause()});
  window.addEventListener('focus',()=>{blurred=false;previous=0;wake()});
  window.addEventListener('boopland:languagechange',()=>{
    hud();if(mode)show(mode);resize();
  });
  function pause(){
    previous=0;release();save();
    audio?.suspend().catch(()=>{});
  }
  window.addEventListener('pagehide',pause);
  document.addEventListener('visibilitychange',()=>{
    previous=0;if(document.hidden)pause();else wake();
  });
  const pressed=(a,b)=>Number(held.has(a)||held.has(b));
  let paintAt=0;
  let scheduled=false,idleTimer=0,blurred=false;
  function wake(){
    if(blurred||document.hidden||scheduled)return;
    if(idleTimer){clearTimeout(idleTimer);idleTimer=0;}
    scheduled=true;
    requestAnimationFrame(frame);
  }
  function frame(now){
    scheduled=false;
    if(mode||blurred||document.hidden)return;
    const delta=previous?Math.min(.1,(now-previous)/1000):0;
    previous=now;
    let dx=stick.x+pressed('ArrowRight','KeyD')-pressed('ArrowLeft','KeyA');
    let dz=stick.z+pressed('ArrowDown','KeyS')-pressed('ArrowUp','KeyW');
    const n=Math.max(1,Math.hypot(dx,dz));
    dx/=n;dz/=n;
    const X=dx*scene.c+dz*scene.s,Z=dz*scene.c-dx*scene.s;
    const lift=pressed('KeyQ')-pressed('KeyE')+[...hoists.values()].reduce((a,b)=>a+b,0);
    const steps=Math.ceil(delta*120);
    for(let j=0;j<steps;j++)m.step(delta/steps,X,Z,Math.sign(lift));
    // A moving rail and the scoring clock still need real simulation time.
    const settled=m.phase==='free'&&!m.hasRail&&!m.burst&&!lift&&!dx&&!dz&&!m.request&&m.speed<.005&&m.idle>.5;
    if(settled&&!m.started){
      if(reduced.matches)previous=0;
      else idleTimer=setTimeout(wake,45);
    }else{
      wake();
      if(settled&&now-paintAt<(reduced.matches?230:50))return;
    }
    scene.draw(m,reduced.matches);
    hud();paintAt=now;
  }
  document.body.style.setProperty('--grain','url('+scene.grain.toDataURL()+')');
  load(start??(valid(data.next)&&unlocked(data.next)?data.next:0),data.snapshot);
  new ResizeObserver(resize).observe(canvas);
  reduced.addEventListener('change',()=>{scene.draw(m,reduced.matches);wake();});
})();
