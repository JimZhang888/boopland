'use strict';
(() => {
  const $=s=>document.querySelector(s);
  const canvas=$('#scene'),ctx=canvas.getContext('2d');
  const T=(key,values)=>BooplandI18n.t('shadow-gallery.'+key,values);
  const count=Works.count, wrap=x=>((x+180)%360+360)%360-180;
  const key='boopland:shadow-gallery:v1';
  const data={index:0,moon:false,day:0,night:0,roll:0,sound:true,pose:null,finished:false};
  let unavailable=false;
  const store=()=>window.BooplandFeed?.storage??window.BooplandStorage??localStorage;
  // Keep the original numeric stamps. Number bitwise operators would wrap exhibit 33 to 1.
  const stamped=(value,i)=>Math.floor(value/2**i)%2===1;
  function mergeStamps(saved){
    if(!saved)return;
    // A night stamp requires its day stamp. If the day mask was lost, the
    // night mask is still proof of those individual daytime clears.
    const mask=n=>Number.isSafeInteger(n)&&n>=0&&n<2**count;
    if(!mask(saved.day)&&mask(saved.night))saved={...saved,day:saved.night};
    for(const field of ['day','night','roll']){
      const n=saved[field];
      if(!mask(n))continue;
      for(let i=0;i<count;i++){
        if(stamped(n,i)&&!stamped(data[field],i)&&(field!=='night'||stamped(data.day,i)))
          data[field]+=2**i;
      }
    }
  }
  function read(){
    try {
      const s=JSON.parse(store().getItem(key));
      if(!s||typeof s!=='object') return;
      if(Number.isInteger(s.index)&&s.index>=0&&s.index<count)data.index=s.index;
      mergeStamps(s);
      data.moon=s.moon==='tilt'?'tilt':s.moon===true&&stamped(data.day,data.index);
      data.sound=s.sound!==false;
      data.finished=s.finished===true;
      if(Array.isArray(s.pose)&&s.pose.length===(data.moon==='tilt'?4:3)&&s.pose.every(n=>Number.isFinite(n)&&Math.abs(n)<=180))data.pose=s.pose;
    }catch{unavailable=true;}
  }
  read();
  const field=moon=>moon==='tilt'?'roll':moon?'night':'day';
  const has=(i,moon=false)=>stamped(data[field(moon)],i);
  let layout;
  const total=moon=>Array.from({length:count},(_,i)=>+has(i,moon)).reduce((a,b)=>a+b,0);
  const arrows=[...document.querySelectorAll('[data-dir]')];
  const bulb=$('#hint'),slider=$('#tilt'),dialog=$('#info');
  let p,pose,targets,current,scores,win=false,newly=false,assist=false,nightTab=false;
  let drag=null,hold=null,timer,frame,lampChanged=false,dirty=false,guide=-1,audio=null,seating=null;
  function save(){
    if(!p)return;
    data.pose=pose.slice();
    data.finished=win;
    try{
      const storage=store();
      let other;
      try {other=JSON.parse(storage.getItem(key));}catch{other=null;}
      // Stamps are monotone even if two gallery tabs are open.
      mergeStamps(other);
      storage.setItem(key,JSON.stringify(data));unavailable=false;
    } catch {unavailable=true;}
    const note=$('#note');
    note.hidden=!(window.BooplandFeed||unavailable);
    note.textContent=window.BooplandFeed?.saveNote??T('temporary');
  }
  function sound(kind='tick'){
    if(!data.sound||document.hidden)return;
    try {
      audio??=new (window.AudioContext||window.webkitAudioContext)();
      if(audio.state==='suspended')audio.resume().catch(()=>{});
      const t=audio.currentTime,osc=audio.createOscillator(),gain=audio.createGain();
      const duration=kind==='stamp'?.38:kind==='page'?.098:.044;
      const frequency=kind==='stamp'?780:kind==='page'?340:490;
      osc.type='sine';osc.frequency.setValueAtTime(frequency,t);
      osc.frequency.exponentialRampToValueAtTime(kind==='stamp'?1040:135,t+duration*.56);
      gain.gain.setValueAtTime(.001,t);
      gain.gain.exponentialRampToValueAtTime(kind==='stamp'?.088:.045,t+.004);
      gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
      osc.connect(gain);gain.connect(audio.destination);osc.start(t);osc.stop(t+duration);
    }catch{/* Effects are optional on browsers without Web Audio. */}
  }
  function stop(){
    drag=null;hold=null;lampChanged=false;clearTimeout(timer);
  }
  function load(i,moon=false,saved,restore=false){
    stop();win=false;assist=false;newly=false;seating=null;guide=-1;
    data.index=i;data.moon=moon==='tilt'?'tilt':moon&&has(i);
    p=Works.plate(i,data.moon);
    pose=saved?[wrap(saved[0]),p.axes>1?Studio.clamp(saved[1],-78,78):0,p.axes===3?Studio.clamp(Math.round(saved[2]),-36,36):0]:p.start.slice();
    if(p.tilt&&saved)pose.push(Studio.clamp(saved[3],-64,64));
    targets=p.lights.map(light=>Studio.project(p.mesh,p.goal,light));
    document.documentElement.classList.toggle('night',p.moon);
    document.body.classList.remove('finished');
    $('#playing').hidden=false;$('#won').hidden=true;
    $('#lamp').hidden=p.axes!==3;
    for(const button of arrows)button.hidden=+button.dataset.dir>1&&p.axes===1;
    slider.value=pose[2];
    labels();measure();resize();
    if(ready()&&restore&&has(i,p.moon))finish(true);
    else save();
  }
  function advance(dir,onlyMissing=false) {
    for(let k=1;k<=count;k++){
      const i=(p.index+count+k*dir)%count;
      if((p.moon!==true||has(i))&&(!onlyMissing||!has(i,p.moon))){
        load(i,p.moon);return;
      }
    }
    show('book');
  }
  function labels(){
    const work=$('#work'),num=document.createElement('small');
    num.textContent=String(p.index+1).padStart(2,'0');
    work.replaceChildren(num,T('work'+p.index));
    const amount=total(p.moon)+' / '+count;
    $('#book b').textContent=amount;
    $('#book use').setAttribute('href',p.moon?'#moon':'#album');
    $('#book').setAttribute('aria-label',T('book')+' '+T(p.tilt?'tilt':p.moon?'moon':'day')+' '+amount);
    $('#sound use').setAttribute('href',data.sound?'#audio':'#quiet');
    $('#sound').setAttribute('aria-pressed',String(data.sound));
    $('#threshold').textContent=(p.rule?T(p.rule)+' · ':'')+T('how3',{need:Math.round(p.need*100)});
    $('#note').textContent=window.BooplandFeed?.saveNote??T('temporary');
    $('#prev').disabled=$('#next').disabled=p.moon===true&&total(false)<2;
    if(win){
      const full=total(p.moon)===count;
      $('#won h3 span').textContent=full?T(p.moon?'mastered':'all'):T(newly?'done':'againFine',{name:T('work'+p.index)});
      $('#alternate use').setAttribute('href',p.moon?'#sun':'#moon');
      $('#alternate span').textContent=T(p.moon?'day':'moon');
      $('#forward span').textContent=T(full||(p.moon===true&&total(true)===total(false))?'book':'next');
    }
    if(dialog.open)refreshDialog();
  }
  function measure(){
    dirty=false;
    current=p.lights.map(light=>Studio.project(p.mesh,pose,light));
    scores=current.map((s,i)=>Studio.overlap(s.mask,targets[i].mask));
    $('#meter').textContent=T('match',{score:scores.map(x=>Math.floor(x*100)+'%').join(' · ')});
    updateGuidance();
  }
  function ready(){return scores.every(x=>x>=p.need);}
  function updateGuidance(){
    if(win)return;
    const prompt=$('#prompt');
    const near=Math.min(...scores)>=p.need-.09;
    const previous=guide;
    guide=-1;
    let message=T(p.rule||(p.axes===1?'one':p.axes===3?'beams':p.lights.length===2?'double':'two'));
    if(p.tilt)message=T('tiltTip');
    if(ready())message=T('aligned');
    else if(assist||near){
      const error=[wrap(p.goal[0]-pose[0]),p.goal[1]-pose[1],p.goal[2]-pose[2]];
      if(p.tilt)error.push(p.goal[3]-pose[3]);
      const mag=error.map(Math.abs);
      const lastAxis=Math.floor(previous/2);
      const axis=assist&&mag[lastAxis]>1.05?lastAxis:mag.indexOf(Math.max(...mag));
      guide=axis*2+(error[axis]>0?1:0);
      const dir=['←','→','↑','↓','☼ ←','☼ →','Q ←','E →'][guide];
      message=near?T('near',{dir})+'  ·  ≥'+Math.round(p.need*100)+'%':
        dir+'  '+(guide>=6?T('tilt'):guide>3?T('light'):T(['left','right','up','down'][guide]))+'  '+Math.round(mag[axis])+'°';
    }
    prompt.textContent=message;
    prompt.classList.toggle('emphasis',near||assist);
    bulb.setAttribute('aria-pressed',String(assist));
    for(const button of arrows)button.classList.toggle('guided',+button.dataset.dir===guide);
    $('#lamp').classList.toggle('guided',guide>3&&guide<6);
    $('#lamp b').textContent=pose[2]+'°';
  }
  function paint(){
    frame=0;
    if(dirty)measure();
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
    ctx.clearRect(0,0,w,h);
    let display=pose,projections=current,match=scores;
    if(seating){
      const f=Studio.clamp((performance.now()-seating.start)/224,0,1);
      if(f===1)seating=null;
      else {
        display=pose.map((v,i)=>v+seating.delta[i]*(1-f)**3);
        projections=p.lights.map(l=>Studio.project(p.mesh,display,l));
        match=projections.map((s,i)=>Studio.overlap(s.mask,targets[i].mask));
        request();
      }
    }
    layout=Hall.scene(ctx,{width:w,height:h,plate:p,pose:display,targets,current:projections,scores:match,
      win:win&&!seating,guide:win?-1:guide,moving:!!(drag||hold||seating)});
  }
  function request(){if(!frame&&!document.hidden)frame=requestAnimationFrame(paint);}
  function resize(){
    const ratio=Math.min(2.5,Math.max(1.35,window.devicePixelRatio||1));
    const w=Math.round(canvas.clientWidth*ratio),h=Math.round(canvas.clientHeight*ratio);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
    request();
  }
  function finish(silent=false){
    if(win||dialog.open||(document.hidden&&!silent))return;
    if(dirty)measure();
    if(!ready())return;
    stop();win=true;newly=!has(p.index,p.moon);
    if(newly)data[field(p.moon)]+=2**p.index;
    // Seat a nearby solution exactly. A different valid silhouette keeps its own pose.
    const delta=[wrap(pose[0]-p.goal[0]),pose[1]-p.goal[1],pose[2]-p.goal[2]];
    if(p.tilt)delta.push(pose[3]-p.goal[3]);
    const animate=!silent&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(Math.hypot(...delta)<24){
      if(animate)seating={start:performance.now(),delta};
      pose=p.goal.slice();measure();
    }
    document.body.classList.add('finished');
    $('#playing').hidden=true;$('#won').hidden=false;
    save();labels();resize();if(!silent)sound('stamp');
    if(animate)
      $('#won h3').animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:320});
  }
  function moved(){
    dirty=true;request();
  }
  function settle(){
    if(dirty)measure();
    if(!win&&ready())finish();
    else {request();save();}
  }
  function nudge(d){
    if(win||dialog.open||drag||(d>1&&p.axes===1))return;
    // Narrow edges (ropes, antennae) need a 1° step after a free drag in moonlight.
    const step=p.moon&&Math.min(...scores)>.8?1:2;
    if(d<2)pose[0]=wrap(pose[0]+(d?step:-step));
    else pose[1]=Studio.clamp(pose[1]+(d===3?step:-step),-78,78);
    moved();settle();
  }
  canvas.addEventListener('pointerdown',e=>{
    if(win||drag||hold||e.button!==0||dialog.open)return;
    canvas.setPointerCapture(e.pointerId);
    const r=canvas.getBoundingClientRect();
    const roll=p.tilt&&layout?.panels.some(([x,y])=>
      Math.max(Math.abs(e.clientX-r.left-x),Math.abs(e.clientY-r.top-y))<=layout.screen*.5);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,roll};
    sound();
  });
  canvas.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.id||win)return;
    const step=Studio.clamp(195/canvas.clientWidth,.365,.78);
    if(drag.roll)pose[3]=Studio.clamp(pose[3]+(e.clientX-drag.x)*step*.65,-64,64);
    else{
      pose[0]=wrap(pose[0]+(e.clientX-drag.x)*step);
      if(p.axes>1)pose[1]=Studio.clamp(pose[1]+(e.clientY-drag.y)*step*.8,-78,78);
    }
    drag.x=e.clientX;drag.y=e.clientY;moved();
  });
  function endPointer(e){
    if(e.pointerId!==drag?.id&&e.pointerId!==hold?.id)return;
    stop();settle();
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,endPointer);
  for(const button of arrows){
    const d=+button.dataset.dir;
    button.addEventListener('pointerdown',e=>{
      if(e.button!==0||drag||hold||win)return;
      button.setPointerCapture(e.pointerId);
      hold={id:e.pointerId};
      sound();nudge(d);
      function repeat(){
        if(!hold||win)return;
        nudge(d);timer=setTimeout(repeat,59);
      }
      timer=setTimeout(repeat,336);
    });
    for(const name of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(name,endPointer);
    button.addEventListener('click',e=>{if(e.detail===0)nudge(d);});
    button.addEventListener('contextmenu',e=>e.preventDefault());
  }
  window.addEventListener('keydown',e=>{
    if(dialog.open||win||e.ctrlKey||e.metaKey||e.altKey||e.target===slider)return;
    if(p.tilt&&!drag&&!hold&&['KeyQ','KeyE'].includes(e.code)){
      e.preventDefault();
      pose[3]=Studio.clamp(pose[3]+(e.code==='KeyQ'?-1:1),-64,64);
      moved();settle();return;
    }
    const d=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].indexOf(e.key);
    if(d<0)return;
    e.preventDefault();nudge(d);
  });
  slider.addEventListener('input',()=>{
    if(win||p.axes!==3)return;
    pose[2]=+slider.value;lampChanged=true;moved();
  });
  function releaseLamp(){
    if(!lampChanged)return;
    lampChanged=false;settle();
  }
  slider.addEventListener('change',releaseLamp);
  // WebKit can fire input without change when the range track is tapped.
  for(const event of ['touchend','touchcancel'])slider.addEventListener(event,e=>{
    if(!e.targetTouches.length)releaseLamp();
  },{passive:true});
  $('#reset').onclick=$('#again').onclick=()=>{load(p.index,p.moon);sound('page');};
  bulb.onclick=()=>{assist=!assist;updateGuidance();request();sound();};
  $('#prev').onclick=()=>{advance(-1);sound('page');};
  $('#next').onclick=()=>{advance(1);sound('page');};
  $('#forward').onclick=()=>{advance(1,true);sound('page');};
  $('#alternate').onclick=()=>{load(p.index,!p.moon);sound('page');};
  $('#sound').onclick=()=>{
    data.sound=!data.sound;labels();save();
    if(data.sound)sound();else audio?.suspend().catch(()=>{});
  };
  const roomSize=12;
  let room=0;
  const roomButtons=[...document.querySelectorAll('#rooms button')];
  roomButtons.forEach((button,i)=>{
    button.onclick=()=>{room=i;refreshDialog();dialog.scrollTop=0;sound('page');};
  });
  function refreshDialog(){
    const help=!$('#manual').hidden;
    $('#heading').textContent=T(help?'help':'book');
    if(help)return;
    for(const night of [false,true,'tilt']){
      const tab=$(night==='tilt'?'#rollTab':night?'#nightTab':'#dayTab');
      tab.setAttribute('aria-pressed',String(night===nightTab));
      tab.querySelector('span').textContent=T(night==='tilt'?'tilt':night?'moon':'day')+'  '+total(night)+' / '+count;
    }
    $('#albumTip').textContent=T(nightTab==='tilt'?'tiltTip':nightTab?'moonTip':'dayTip');
    roomButtons.forEach((button,i)=>{
      button.setAttribute('aria-pressed',String(i===room));
      button.querySelector('span').textContent=T('room'+i);
    });
    const plates=$('#plates');plates.replaceChildren();
    const start=room*roomSize;
    for(let i=start;i<Math.min(start+roomSize,count);i++){
      const done=has(i,nightTab),button=document.createElement('button');
      button.classList.toggle('acquired',done);
      button.classList.toggle('current',i===p.index&&nightTab===p.moon);
      button.disabled=nightTab===true&&!has(i);
      button.innerHTML='<small></small><canvas width="176" height="176"></canvas><span></span>';
      button.querySelector('small').textContent=String(i+1).padStart(2,'0');
      button.querySelector('span').textContent=T('work'+i);
      const c=button.querySelector('canvas').getContext('2d');
      const q=Works.plate(i,nightTab);
      if(done){
        c.drawImage(Studio.render(q.mesh,[i===3?-16:26,0,0],228).canvas,0,0,176,176);
        button.insertAdjacentHTML('beforeend','<svg><use href="#tick"/></svg>');
        button.setAttribute('aria-label',T('done',{name:T('work'+i)}));
      } else {
        c.scale(176/Studio.N,176/Studio.N);
        c.fillStyle=nightTab?'#858a96':'#9a9582';c.fill(Studio.project(q.mesh,q.goal,q.lights.at(-1)).path,'evenodd');
      }
      button.onclick=()=>{dialog.close();load(i,nightTab);sound('page');};
      plates.append(button);
    }
  }
  function show(type){
    stop();save();nightTab=p.moon;room=Math.floor(p.index/roomSize);
    $('#manual').hidden=type!=='help';$('#collection').hidden=type!=='book';
    refreshDialog();dialog.showModal();dialog.scrollTop=0;
  }
  $('#help').onclick=()=>show('help');
  $('#book').onclick=()=>show('book');
  $('#dayTab').onclick=()=>{nightTab=false;refreshDialog();};
  $('#rollTab').onclick=()=>{nightTab='tilt';refreshDialog()};
  $('#nightTab').onclick=()=>{nightTab=true;refreshDialog();};
  $('#dismiss').onclick=$('#manual button').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{
    const r=dialog.getBoundingClientRect();
    if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close();
  });
  window.addEventListener('boopland:languagechange',()=>{labels();measure();resize();});
  function suspend(){
    stop();save();audio?.suspend().catch(()=>{});
    if(frame){cancelAnimationFrame(frame);frame=0;}
  }
  window.addEventListener('pagehide',suspend);
  window.addEventListener('blur',()=>{if(drag||hold||lampChanged){stop();settle();}});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)suspend();else {resize();if(!win)settle();}
  });
  window.addEventListener('pageshow',resize);
  window.addEventListener('resize',resize);
  load(window.BooplandFeed?.pick(count)??data.index,data.moon,data.pose,data.finished);
  new ResizeObserver(resize).observe(canvas);
})();
