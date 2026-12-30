(() => {
  'use strict';
  if (!window.BooplandProgress) return;
  const localProgress = window.BooplandProgress();
  if(!window.CometScene||!window.CometRoutes||!window.BooplandI18n)return;
  const E=CometEngine,S=CometScene,charts=CometRoutes,I=BooplandI18n,feed=window.BooplandFeed;
  const $=id=>document.getElementById(id), T=(key,n)=>I.t('comet.'+key,{n}),key='boopland-comet-tail-v1';
  const app=$('app'),board=$('board'),layer=$('layer'),content=$('contents'),pad=$('pad');
  const label=(name,id)=>{const el=$(id);el.title=T(name);el.setAttribute('aria-label',el.title)};
  const valid=i=>Number.isInteger(i)&&i>=-1&&i<charts.length;
  const format=t=>t.toFixed(2),caption=i=>i<0?T('rain'):T('level',i+1);
  let store,data={},temporary=false;
  try{
    store=feed?.storage??localProgress;
    data=JSON.parse(store.getItem(key)||'{}')||{};
  }catch{}
  const initial=feed?.pick(charts.length)??(valid(data.index)?data.index:0);
  let record=charts.map((_,i)=>{
    const r=data.record?.[i];
    return r?.pass?{pass:true,fast:!!r.fast,clean:!!r.clean,best:Number.isFinite(r.best)&&r.best>0?r.best:null}:{};
  });
  let high=Number.isSafeInteger(data.high)?data.high:0, sound=data.sound!==false;
  const seed=()=>Math.floor(Math.random()*4294967296);
  let s=E.start(initial,!feed&&Number.isInteger(data.seed)?data.seed:seed());
  let phase='ready',modal='',aim=null,pointer=null,auto=false,portrait=false;
  let history=[],debt=0,last=0,note='',until=0,notice='',audio,stamp=0,steps=0;
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
  let frameId=0;
  const held=new Set();
  function restorable(q){
    const loc=p=>p&&Number.isFinite(p.x)&&p.x>=0&&p.x<=E.W&&Number.isFinite(p.y)&&p.y>=0&&p.y<=E.H;
    return q && q.index===s.index && q.t>0 && Number.isFinite(q.t) && !q.won && !q.dead &&
      loc(q.bunny)&&Number.isInteger(q.count)&&q.count>=0&&Number.isFinite(q.speed)&&
      Array.isArray(q.stars)&&q.stars.length&&q.stars.every(loc)&&
      Array.isArray(q.track)&&q.track.every(loc)&&Array.isArray(q.cups)&&q.cups.every(loc)&&
      Array.isArray(q.balls)&&q.balls.every(b=>loc(b)&&Number.isFinite(b.dx)&&Number.isFinite(b.dy)&&
        Number.isFinite(b.born)&&Array.isArray(b.path)&&b.path.length&&b.path.every(loc));
  }
  if(!feed && restorable(data.run)){
    s={...data.run,rails:s.rails};
  }
  function save(setting){
    try{
      // Keep awards earned in another tab when this tab is closed later.
      if(!store)return;
      let existing;
      try{existing=JSON.parse(store.getItem(key))}catch{}
      if(Number.isSafeInteger(existing?.high))high=Math.max(high,existing.high);
      record.forEach((r,i)=>{
        const other=existing?.record?.[i];
        if(!other?.pass)return;
        r.pass=true;
        if(other.fast)r.fast=true;
        if(other.clean)r.clean=true;
        if(Number.isFinite(other.best)&&other.best>0)r.best=Math.min(r.best||Infinity,other.best);
      });
      const run=s.t&&!s.dead&&!s.won?s:null;
      store.setItem(key,JSON.stringify({index:s.index,seed:s.initial,high,sound,record,run}),setting);
      temporary=false;
    }catch{temporary=true}
  }
  function audioOn(){
    if(!sound || !window.AudioContext)return;
    try{
      audio??=new AudioContext();
      if(audio.state==='suspended')audio.resume().catch(()=>{});
    }catch{}
  }
  // Short non-musical pops, only in response to an action.
  function fx(type){
    if(!audio||!sound||audio.state!=='running'||document.hidden)return;
    const hz={get:910,catch:620,hit:178,win:1270,click:460,near:280}[type];
    if(!hz)return;
    const t=audio.currentTime,osc=audio.createOscillator(),gain=audio.createGain();
    const duration=type==='hit'?.21:type==='win'?.31:.105;
    osc.type=type==='hit'?'triangle':'sine';osc.frequency.setValueAtTime(hz,t);
    osc.frequency.exponentialRampToValueAtTime(hz*(type==='hit'?.28:1.64),t+duration);
    gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(type==='hit'?.09:.047,t+.008);
    gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
    osc.connect(gain).connect(audio.destination);osc.start(t);osc.stop(t+duration+.01);
  }
  function geometry(){
    const box=$('safe'),cs=getComputedStyle(box);
    const width=box.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);
    const height=box.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom);
    const narrow=width<height*1.06,short=!narrow&&height<503;
    const bar=narrow?(height<680?44:54):short?48:62;
    app.classList.toggle('narrow',narrow);
    app.classList.toggle('short',short);
    app.classList.toggle('compact',height<626||width<890);
    app.style.setProperty('--bar',bar+'px');
    let w,h;
    if(narrow){
      const available=height-(height<680?202:254);
      portrait=available>width;
      w=Math.min(width,portrait?698:916);
      h=Math.min(height,(portrait?1.38:.73)*w+(height<680?202:288));
    }else{
      portrait=false;
      const gap=short?10:parseFloat(getComputedStyle(app).columnGap);
      const side=short?E.clamp(width*.31,182,238):E.clamp(width*.245,235,306);
      app.style.setProperty('--side',side+'px');
      const fieldWidth=Math.min((height-(short?0:bar))*584/424,width-side-gap,1100);
      w=side+gap+fieldWidth;
      h=Math.max(Math.min(short?295:540,height),fieldWidth*424/584+(short?0:bar));
    }
    app.style.width=Math.floor(w)+'px';app.style.height=Math.floor(h)+'px';
    fitBoard();
  }
  function fitBoard(){
    const field=$('field').getBoundingClientRect();
    const rotate=app.classList.contains('narrow')&&field.height>field.width;
    S.resize(rotate);portrait=rotate;
    S.draw(s,phase,aim,performance.now(),0);
  }
  const total=()=>record.filter(r=>r.pass).length;
  function setButton(id,icon,text,show=true){
    const el=$(id);el.querySelector('use').setAttribute('href','#'+icon);
    el.querySelector('span').textContent=show?T(text):'';label(text,id);
  }
  function parry(){
    if(phase!=='play'||modal)return;
    advance();
    if(phase!=='play'||modal)return;
    if(E.deflect(s)){
      S.effect('catch',s.parry);fx('catch');save();
      note='parried';
    }else note=s.charged?'guardTip':'charge';
    until=s.t+.82;text();
  }
  function counters(){
    $('guard').hidden=phase!=='play';
    $('guard').classList.toggle('hot',!!E.incoming(s));
    $('guard').disabled=!s.charged;
    const clock=format(s.t);
    if($('timer').textContent!==clock)$('timer').textContent=clock;
    const num=s.index<0?String(s.count):s.count+' / '+charts[s.index].stars.length;
    if($('count').textContent!==num)$('count').textContent=num;
  }
  function text(){
    const n=s.index,route=charts[n],r=record[n],lost=phase==='lost',won=phase==='won';
    app.dataset.phase=phase;
    const name=caption(n);
    $('choose').querySelector('span').textContent=name;
    $('choose').setAttribute('aria-label',T('map')+' · '+name);
    label(sound?'mute':'sound','audio');
    $('audio').querySelector('use').setAttribute('href',sound?'#sound':'#mute');
    let a,b,extra=n<0?T('score',high):r.best?T('best',format(r.best)):T('fast',route.par.toFixed(1));
    if(won){
      a=T(total()===charts.length?'full':!s.assisted&&!s.near&&s.t<=route.par?'perfect':'done');
      b=s.assisted?T('noRecord'):(s.near?T('grazes',s.near):T('clean'))+'  ·  '+(s.t<=route.par?'✓ ':'')+T('fast',route.par.toFixed(1));
      if(s.assisted)extra=T('practice');
    }else if(lost){
      a=T('hit',s.dead);
      b=n<0?T('score',high):T('tip');
    }else if(phase==='ready'&&s.t){
      a=T('again');b=T(s.assisted?'noRecord':'dodge');
    }else if(note){
      if(note==='guardTip'||note==='charge'){a=T('guard');b=T(note)}
      else {a=T(note);b=T(note==='parried'?'charge':note==='near'?'dodge':'soon')}
    }else if(phase==='play'&&s.count){
      a=T(s.assisted?'practice':'running');b=T(s.count===1?'launch':s.count===2?'soon':'dodge');
    }else if(n<0){a=T('rain');b=T('unlimited')}
    else if(n>=18){a=T('late');b=T('dodge')}
    else if(n>=12){a=T('pocket');b=T('cup')}
    else if(n>=6){a=T('rail');b=T('board')}
    else if(n>=2){a=T('angle');b=T('launch')}
    else {a=T('drag');b=T('intro')}
    if(phase==='play'&&s.charged&&!note)b=T('guardTip');
    $('headline').textContent=a;
    $('hint').textContent=b;
    $('record').textContent=extra;
    S.diagram($('vignette').getContext('2d'),phase);
    counters();
    setButton('minor',lost&&n>=0?'rewind':'retry',lost&&n>=0?'rewind':'retry',lost&&n>=0||won);
    $('minor').hidden=!!(lost&&(s.assisted||n<0||!history.length));
    if(won)setButton('primary',n===charts.length-1?'levels':'next',n===charts.length-1?'map':'next');
    else if(lost)setButton('primary','retry','retry');
    else if(phase==='play')setButton('primary','pause','pause');
    else setButton('primary','play',s.t?'resume':'start');
  }
  function resetInput(){
    aim=null;auto=false;held.clear();pointer=null;debt=0;
  }
  function select(i,newSeed=seed()){
    closeDialog();resetInput();history=[];steps=0;
    s=E.start(i,newSeed);phase='ready';note='';S.reset();save();text();
    S.draw(s,phase,null,performance.now(),0);
  }
  function rewind(){
    if(phase!=='lost'||!history.length||s.assisted||s.index<0)return;
    s=history[0];s.assisted=true;phase='ready';note='';history=[];S.reset();text();save();
    S.draw(s,phase,null,performance.now(),0);
  }
  function finish(){
    resetInput();
    if(s.won){
      const r=record[s.index];
      r.pass=true;
      if(!s.assisted){
        r.best=Math.min(r.best||Infinity,s.t);
        if(!s.near)r.clean=true;
        if(s.t<=charts[s.index].par)r.fast=true;
      }
      fx('win');phase='won';
    }else{
      fx('hit');phase='lost';
    }
    save();text();
    // A pointer sample can end the run between paints. Freeze the contact
    // frame together with the result controls.
    S.draw(s,phase,null,performance.now(),0);
  }
  function freeze(){
    if(phase==='play'){resetInput();phase='ready';note='';text();save()}
    last=0;
  }
  function start(){
    if(modal||phase!=='ready')return;
    audioOn();phase='play';note='';last=performance.now();debt=0;text();wake();
  }
  function mainAction(){
    if(modal)return;
    audioOn();
    if(phase==='ready'){
      start();
      if(!s.t){aim=s.stars[0];auto=true}
    }else if(phase==='play')dialog('paused');
    else if(phase==='lost')select(s.index,s.initial);
    else if(s.index===charts.length-1)dialog('map');
    else select(s.index+1);
  }
  function emit(type,p){
    S.effect(type,p);fx(type);
    if(type==='near'||type==='catch'){note=type==='near'?'near':'caught';until=s.t+.85;notice='message'}
    if(type==='get'){
      if(auto){aim=null;auto=false}
      if(s.index<0&&s.count>high)high=s.count;
      notice='get';
    }
  }
  // Consume elapsed time under the OLD aim before applying a new pointer
  // sample. An input between frames must not steer the preceding interval.
  function advance(now=performance.now()){
    const elapsed=last?Math.max(0,(now-last)/1000):0;
    last=Math.max(last,now);
    if(phase==='play'){
      if(elapsed>.46){dialog('paused')}
      else{
        debt+=elapsed;
        while(debt+1e-9>=E.STEP){
          if(s.index>=0 && !s.assisted&&steps++%12===0){
            history.push(JSON.parse(JSON.stringify(s)));
            if(history.length>16)history.shift();
          }
          if(held.size){
            let dx=Number(held.has('ArrowRight'))-Number(held.has('ArrowLeft'));
            let dy=Number(held.has('ArrowDown'))-Number(held.has('ArrowUp'));
            aim=portrait?{x:s.bunny.x-dy*30,y:s.bunny.y-dx*30}:{x:s.bunny.x+dx*30,y:s.bunny.y+dy*30};
          }
          E.step(s,aim,emit);debt-=E.STEP;
          if(s.won||s.dead){finish();break}
        }
        if(note&&s.t>=until){note='';notice='end'}
        if(notice){notice='';text()}
        counters();
      }
    }
  }
  function wake(){
    if(!frameId&&!modal&&!document.hidden&&(phase==='play'||!reducedMotion.matches))
      frameId=requestAnimationFrame(frame);
  }
  function frame(now){
    frameId=0;
    if(document.hidden||modal)return;
    advance(now);
    const elapsed=(now-stamp)/1000;
    if(!modal&&(phase==='play'||(!reducedMotion.matches&&now-stamp>32))){
      S.draw(s,phase,aim,now,Math.min(.12,elapsed),pointer?.touch);stamp=now;
    }
    wake();
  }
  // Use the same one-to-one coordinate map for touch and mouse.
  function handle(e){
    const pt=S.map(e.clientX,e.clientY);
    aim={x:E.clamp(pt.x,16,E.W-16),y:E.clamp(pt.y,16,E.H-16)};
  }
  board.addEventListener('pointerdown',e=>{
    if(e.isPrimary===false)return;
    if(phase==='play')advance();
    if(modal||pointer||e.button!==0||phase==='lost'||phase==='won')return;
    e.preventDefault();board.focus({preventScroll:true});
    pointer={id:e.pointerId,touch:e.pointerType==='touch'};
    board.setPointerCapture(e.pointerId);
    held.clear();auto=false;start();handle(e);
  });
  board.addEventListener('pointermove',e=>{
    if(pointer?.id!==e.pointerId)return;
    advance();if(pointer)handle(e);
  });
  function release(e){
    if(pointer?.id!==e.pointerId)return;
    advance();
    if(!pointer)return;
    pointer=null;aim=null;
    if(e.type!=='pointerup')dialog('paused');
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])board.addEventListener(name,release);
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    if(e.key==='Escape'){
      e.preventDefault();
      if(e.repeat)return;
      if(modal)closeDialog();else if(phase==='play')dialog('paused');
      return;
    }
    if(modal){
      if(e.key==='Tab'){
        const all=layer.querySelectorAll('button,.manual');
        if(e.shiftKey&&document.activeElement===all[0]){e.preventDefault();all[all.length-1].focus()}
        else if(!e.shiftKey&&document.activeElement===all[all.length-1]){e.preventDefault();all[0].focus()}
      }
      return;
    }
    if(e.key.startsWith('Arrow')&&(phase==='ready'||phase==='play')&&!pointer){
      e.preventDefault();advance();
      if(modal||s.won||s.dead)return;
      auto=false;held.add(e.key);start();
    }
    if(e.code==='Space'&&!e.repeat&&!e.target.closest('button,a')){e.preventDefault();mainAction()}
    if(e.code==='KeyX'&&!e.repeat)parry();
    if(e.code==='KeyR'&&!e.repeat)select(s.index,s.initial);
  });
  window.addEventListener('keyup',e=>{if(held.has(e.key))advance();if(held.delete(e.key)&&!held.size)aim=null});
  function add(tag,cls,value,parent=content){
    const el=document.createElement(tag);el.className=cls;
    if(value)el.textContent=value;parent.append(el);return el;
  }
  function preview(mode,parent,cls=''){
    const canvas=add('canvas',cls,'',parent);canvas.width=260;canvas.height=133;
    canvas.setAttribute('aria-hidden','true');S.diagram(canvas.getContext('2d'),mode);
  }
  let origin;
  function closeDialog(){
    if(!modal)return;
    layer.hidden=true;modal='';pad.inert=false;board.inert=false;
    origin?.focus({preventScroll:true});last=0;
    if(reducedMotion.matches)S.draw(s,phase,null,performance.now(),0);
    wake();
  }
  function dialog(mode){
    if(!modal)origin=document.activeElement;
    freeze();modal=mode;layer.hidden=false;pad.inert=true;board.inert=true;
    $('heading').textContent=T(mode);content.replaceChildren();
    if(mode==='map'){
      add('p','legend',T('completed',total())+' · '+T('marks'));
      const grid=add('div','picks');
      record.forEach((r,i)=>{
        const button=add('button',(s.index===i?'selected ':'')+(r.pass?'passed':''),String(i+1),grid);
        const rating=add('span','dots','',button);
        for(const mark of [r.pass,r.fast,r.clean])add('i',mark?'earned':'','',rating);
        button.title=caption(i)+(r.best?' · '+T('best',format(r.best)):'')+' · '+T('fast',charts[i].par.toFixed(1));
        button.setAttribute('aria-label',button.title);
        button.onclick=()=>select(i);
      });
      add('button','newGame',T('rain')+' · '+T('score',high)).onclick=()=>select(-1);
      if(feed||temporary||!store)add('p','legend',feed?.saveNote||T('temporary'));
    }else{
      if(mode==='help'){
        const guide=add('div','manual');guide.tabIndex=0;
        for(const [pic,desc] of [['rabbit','guide'],['launch','launch'],['board','board'],['cup','cup']]){
          const row=add('div','row','',guide);
          preview(pic,row);add('span','',T(desc),row);
        }
        add('p','',T('guardTip')+' '+T('charge'),guide);
        add('p','',T('medals'),guide);add('p','',T('recover'),guide);
      }else{
        preview('rabbit',content,'preview');
        add('p','',caption(s.index)+' · '+s.count+' ★ · '+format(s.t));
        const best=record[s.index]?.best;
        add('p','',s.index<0?T('score',high):[T('fast',charts[s.index].par.toFixed(1)),best&&T('best',format(best))].filter(Boolean).join(' · '));
        add('p','',T('again'));
      }
      const ok=add('button','green',T(mode==='help'?'ok':'resume'));
      ok.onclick=closeDialog;
    }
    $('paper').scrollTop=0;$('contents').scrollTop=0;$('dismiss').focus({preventScroll:true});
  }
  $('choose').onclick=()=>dialog('map');
  $('help').onclick=()=>modal==='help'?closeDialog():dialog('help');
  $('audio').onclick=()=>{sound=!sound;audioOn();fx('click');save('sound');text()};
  $('dismiss').onclick=closeDialog;
  layer.onclick=e=>{if(e.target===layer)closeDialog()};
  $('guard').onpointerdown=e=>{if(e.button===0){e.preventDefault();parry()}};
  $('guard').onclick=e=>{if(!e.detail)parry()};
  $('primary').onclick=mainAction;
  $('minor').onclick=()=>phase==='lost'?rewind():select(s.index,s.initial);
  function leave(){
    if(phase==='play')dialog('paused');
    save();if(audio?.state==='running')audio.suspend().catch(()=>{});
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)leave();else wake()});
  window.addEventListener('pageshow',wake);
  reducedMotion.addEventListener('change',wake);
  window.addEventListener('pagehide',leave);
  window.addEventListener('blur',()=>{if(phase==='play')leave()});
  window.addEventListener('resize',()=>{
    if(phase==='play')freeze();
    geometry();
  });
  window.addEventListener('boopland:languagechange',()=>{text();geometry();if(modal)dialog(modal)});
  new ResizeObserver(geometry).observe($('safe'));
  new ResizeObserver(fitBoard).observe($('field'));
  text();geometry();wake();
})();
