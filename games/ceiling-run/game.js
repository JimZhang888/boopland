(() => {
  'use strict';
  const $=id=>document.getElementById(id), main=document.querySelector('main');
  const t=(k,v)=>BooplandI18n.t('ceiling-run.'+k,v);
  const canvas=$('game'), ctx=canvas.getContext('2d',{alpha:false});
  const {local,end,path,line,blob,parcel,glint,courier,fence}=Ink;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const key='boopland.ceiling-run.v1';
  const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
  const number=i=>String(i+1).padStart(2,'0');
  const icon=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
  if(!window.BooplandProgress)return;
  const book=window.BooplandFeed?.storage ?? window.BooplandProgress();
  function read(){
    let data;
    try{data=JSON.parse(book.getItem(key));}catch{}
    const safe=x=>Number.isSafeInteger(x)&&x>=0?x:0;
    return {at:clamp(safe(data?.at),0,23),audio:data?.audio!==false,best:safe(data?.best),
      stars:Array.from({length:24},(_,i)=>clamp(safe(data?.stars?.[i]),0,3))};
  }
  const saved=read();
  function readScores(){
    const old=read();
    saved.stars=saved.stars.map((n,i)=>Math.max(n,old.stars[i]));
    saved.best=Math.max(saved.best,old.best);
  }
  function save(setting){
    try{
      readScores();
      book.setItem(key,JSON.stringify(saved),setting);
    }catch{}
  }
  let sound;
  function unlock(){
    if(!saved.audio)return;
    try{sound??=new AudioContext();if(sound.state==='suspended')sound.resume().catch(()=>{});}catch{}
  }
  function note(f,seconds=.12,finish=f,delay=0){
    if(!saved.audio||!sound||sound.state!=='running'||document.hidden)return;
    const osc=sound.createOscillator(),env=sound.createGain(),start=sound.currentTime+delay;
    osc.frequency.setValueAtTime(f,start);osc.frequency.exponentialRampToValueAtTime(finish,start+seconds);
    env.gain.setValueAtTime(.0001,start);env.gain.linearRampToValueAtTime(.065,start+.012);
    env.gain.exponentialRampToValueAtTime(.0001,start+seconds);
    osc.connect(env);env.connect(sound.destination);osc.start(start);osc.stop(start+seconds);
  }
  let width,height,S,zoom,topY,base,px,scene,theme=-1,clock=0;
  let level= window.BooplandFeed?.pick(24) ?? saved.at, mode='normal', state='ready', modal='',run;
  let parts=[],last=0,landing=0,stun=0,comboTime=0,reason='',newRecord=false;
  function drawIcons(){
    Ink.use($('logo').getContext('2d'));
    local(71,43,2.31,-.21);
    for(const a of [-1,1]){local(0,0);ctxLogo().scale(a,1);local(-11,-2,.69,.24);Ink.wing();end();end();}
    Ink.mail(0,1,1,0);end();
    Ink.use($('mini').getContext('2d'));parcel(50,43,1.17);
    Ink.use(ctx);
    function ctxLogo(){return $('logo').getContext('2d');}
  }
  function district(){return mode==='endless'?Math.floor(run.x/4600)%4:Math.floor(level/6);}
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    const d=Math.min(window.devicePixelRatio||1,2.25);
    width=w;height=h;canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
    ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
    S=Math.min(w/525,h/460,1.43);
    zoom=Math.max(w/1240,Math.min(w/510,h/430));
    base=h*.885;topY=h-base;
    px=w*(w<h?.2:.18);
    theme=district();
    scene=Ink.scenery(ctx,w,h,topY,base,S,theme,d);
    draw();
  }
  function fy(y){return base-y*(base-topY);}
  function py(y){return base-54*S-y*(base-topY-108*S);}
  function bx(x){return px+(x-run.x)*zoom;}
  function by(y){return y===.5?height/2:fy(y)+(y?1:-1)*61*S;}
  function sprinkle(x,y,color,n,kind){
    if(motion.matches)return;
    for(let i=0;i<n;i++){
      const a=Math.random()*6.28,s=60+Math.random()*100;
      parts.push({x,y,vx:Math.cos(a)*s-60,vy:Math.sin(a)*s,color,life:.25+Math.random()*.23,kind});
    }
  }
  function event(type,item){
    if(type==='take'){
      note([523,659,784,880,1046][(run.streak-1)%5],.19);
      sprinkle(bx(item.x),by(item.y),'#ffd474',9,'star');
      comboTime=.63;
      $('goods').animate([{transform:'scale(1.13)'},{transform:'scale(1)'}],{duration:175});
    }else if(type==='land'){
      landing=.16;
      sprinkle(px,fy(run.to),'#fff8d9',5,'dust');
      note(125,.065,67);
    }else if(type==='bump'){
      note(232,.23,67);
      stun=.34;
      reason=item.kind==='gate'?'center':item.x<run.x?'early':'late';
      sprinkle(px,py(run.y),'#c85339',13,'bump');
    }
  }
  function start(i=level,m=mode){
    mode=m;level=i;state='ready';
    run=Streets.run(Streets.make(i,m==='endless'),m==='practice');
    parts=[];landing=stun=comboTime=0;reason='';newRecord=false;
    hide();
    if(mode==='normal'){saved.at=i;save();}
    if(theme!==district())resize();
    ui();draw();
    last=performance.now();
  }
  function flip(hold=null){
    if(modal||state==='over')return;
    unlock();
    if(state==='ready'){state='running';ui();last=performance.now();schedule();}
    run.flip(hold);note(run.to?298:564,.128,run.to?647:281);
    sprinkle(px,py(run.y)+(run.to?1:-1)*38*S,'#fff6cc',6,'dust');
    landing=0;hud();
  }
  function stars(){return run.count===run.level.total?3:run.count*2>=run.level.total?2:1;}
  function distance(){return Math.floor(run.x/8);}
  function finish(){
    state='over';
    if(mode==='normal'&&run.done==='win'){
      saved.stars[level]=Math.max(saved.stars[level],stars());
      saved.at=level===23?level:level+1;save();
    }
    if(mode==='endless'){
      newRecord=distance()>saved.best;
      saved.best=Math.max(saved.best,distance());save();
    }
    if(run.done==='win'){
      [523,659,784,1046].forEach((n,i)=>note(n,.27,n,i*.092));
      sprinkle(px,py(run.y),'#ffcf64',21,'star');
    }
    ui();
    // Hold the actual collision or delivery in view before the receipt covers it.
    const ended=run;
    setTimeout(()=>{if(run===ended&&!modal)show('result');},run.done==='win'?370:265);
  }
  const set=(n,value)=>{if(n.textContent!==value)n.textContent=value;};
  function hud(){
    const endless=mode==='endless';
    set($('goods').querySelector('b'),endless?String(run.count):run.count+' / '+run.level.total);
    if(endless)set($('meters'),distance()+' m');
    else {
      const percent=clamp(run.x/run.level.end)*100;
      $('track').firstChild.style.width=percent+'%';
      const value=String(Math.floor(percent));
      if($('track').getAttribute('aria-valuenow')!==value) $('track').setAttribute('aria-valuenow',value);
    }
    const active=state==='running';
    const cue=$('cue');
    let msg='';
    if(state==='ready')msg=mode==='practice'?t('slow'):endless?t('best')+'  '+saved.best+' m':t('prompt');
    else if(active){
      if(run.hover||run.x<205)msg=t('hover');
      if(level===0&&!endless&&run.x>325&&run.x<620&&run.flips===1)msg=t('tip');
      const mark=run.level.items.find(a=>a.y===.5&&!a.hit&&a.x-run.x<325&&a.x-run.x>135);
      if(mark&&(mode==='practice'||(!endless&&[9,12].includes(level))||endless&&run.x<5000)){
        msg=t(run.level.items.some(i=>i.x===mark.x&&i.kind==='gate')?'gate':'air');
      }
    }
    set(cue,msg);
    cue.style.top=active?'34%':'50%';
    set($('combo'),active&&comboTime>0&&run.streak>=2?'× '+run.streak:'');
  }
  function ui(){
    const endless=mode==='endless',practice=mode==='practice';
    main.classList.toggle('active',state!=='ready');
    $('mapBtn').querySelector('use').setAttribute('href','#'+(practice?'leaf':'map'));
    const label=endless?t('endless'):t('route',{n:number(level)});
    $('mapBtn').ariaLabel=t('map')+' · '+label;
    set($('mapBtn').querySelector('strong'),endless?'':number(level));
    set($('mapBtn').querySelector('span'),endless||practice?t(mode):t('d'+district()));
    $('track').ariaLabel=label;
    $('meter').hidden=endless;$('meters').hidden=!endless;
    $('goods').title=t('count');
    $('stop').disabled=state!=='running';
    for(const [id,alt,ic] of [['train','practice','leaf'],['infinite','endless','loop']]){
      const b=$(id);
      set(b.querySelector('span'),t(mode===alt?'normal':alt));
      b.querySelector('use').setAttribute('href','#'+(mode===alt?'map':ic));
    }
    $('audio').title=$('audio').ariaLabel=t(saved.audio?'mute':'unmute');
    $('audio').querySelector('use').setAttribute('href',saved.audio?'#sound':'#mute');
    hud();
  }
  function launch(x,y,sign,hot){
    local(x,y,S);ctx.scale(1,sign);
    path('M-29 0L29 0L22 -9L-21 -9Z','#518a68','#fff6de',2);
    for(let j=0;j<2;j++){
      local(0,-18-j*13);
      line('M-12 4L0 -5L12 4','#fffbe7',10);
      line('M-12 4L0 -5L12 4',hot?'#ce653b':'#30755c',5);
      end();
    }
    end();
  }
  function arrow(x,y,sign,scale){
    local(x,y,scale);ctx.scale(1,sign);
    const d='M-10 9L0 -2L10 9M-10 -3L0 -14L10 -3';
    line(d,'#fffae5',10);line(d,'#367657',5.2);end();
  }
  function guide(){
    const ready=state==='ready';
    if(!ready){
      const block=run.level.items.find(i=>i.kind==='block'&&i.x-run.x>0&&!i.hit);
      if(block&&block.y===run.to&&run.age>=run.duration&&(block.x-run.x-block.w/2)/run.speed<.86){
        arrow(px,py(run.to)+(run.to?1:-1)*(83+Math.sin(clock*12)*4)*S,run.to?-1:1,S*1.24);
      }
      return;
    }
    const ax=px+194*zoom,ay=by(1);
    ctx.save();
    ctx.lineWidth=2.8*S;ctx.strokeStyle='#42775c';ctx.setLineDash([6*S,7*S]);
    ctx.beginPath();ctx.moveTo(px+29*S,py(0)-57*S);
    ctx.bezierCurveTo(px+93*zoom,py(.56),px+55*zoom,ay+20*S,ax-59*S,ay+10*S);ctx.stroke();
    ctx.restore();
    local(ax-60*S,ay+10*S,S,-.2);
    line('M-10 -8L0 0L-10 8','#42775c',3.1);end();
  }
  function drawItems(){
    for(const i of run.level.items){
      const x=bx(i.x);
      if(x < -115*zoom||x>width+160*zoom)continue;
      if(i.kind==='block'){
        local(x,fy(i.y));ctx.scale(zoom/S,i.y?-1:1);
        if(i.hit)ctx.globalAlpha=.48;
        fence(0,0,S,i.w>70,run.to===i.y&&x>px?.56+.4*Math.sin(clock*12):0,false,i.y===1);
        end();
      }else if(i.kind==='gate'){
        for(const y of [0,1]){
          local(x,fy(y));ctx.scale(.74*zoom/S,(y?-1:1)*(base-topY)/S/257);
          fence(0,0,S,false,0,true);
          end();
        }
      }else if(!i.hit){
        if(i.y===.5){
          const offset=run.speed*Streets.flight*.55;
          for(const y of [0,1])launch(x-offset*zoom,fy(y),y?-1:1,Math.abs(i.x-run.x-offset)<33);
        }
        const y=by(i.y)+Math.sin(clock*4+i.id)*3*S;
        local(x,y,S*1.01);
        blob(0,0,39,39,'#fff6ce88');
        parcel(0,0,1.06,Math.sin(clock*10)*.24);
        glint(30,-26,.85+Math.sin(clock*6)*.18);
        glint(-30,17,.56);
        end();
      }
    }
    const flag=bx(run.level.end);
    if(flag<width+70){
      local(flag,base,S);
      const h=(base-topY)/S;
      ctx.setLineDash([10,9]);ctx.strokeStyle='#fffbeb';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-h);ctx.stroke();ctx.setLineDash([]);
      local(0,-h*.5,1.6);
      path('M0 -42L0 42','#fff','#766047',3);
      path('M0 -39C20 -47 33 -26 56 -36L55 0C33 10 23 -10 0 -2Z','#d86744');
      Ink.mail(28,-20,.82,.09);
      end();end();
    }
  }

  function player(){
    const air=run.age<run.duration, u=run.to?run.y:1-run.y;
    const tuck=Math.sin(u*Math.PI);
    const pose=state==='ready'?.9+Math.sin(clock*3)*.09:run.x/23;
    const y=py(run.y);
    const sign=run.to?-1:1;
    const r=motion.matches?0:Math.PI*(1-u);
    const turn=air&&!motion.matches?Math.max(.86,Math.abs(u-.5)*6):1;
    if(state==='running'&&!motion.matches){
      ctx.save();
      ctx.globalAlpha=.7;
      for(let n=0;n<5;n++){
        const ratio=((run.x*.007+n*.36)%1);
        const x=px-((64+ratio*100)*S);
        const yy=y+(n-2)*16*S;
        ctx.beginPath();ctx.moveTo(x,yy);ctx.lineTo(x-32*S,yy+.5);
        ctx.strokeStyle='#fffbe5';ctx.lineWidth=(n%2?1.7:2.6)*S;
        ctx.stroke();
      }
      ctx.restore();
    }
    if(run.hover){
      ctx.save();ctx.strokeStyle='#236954';ctx.lineCap='round';ctx.lineWidth=5*S;
      ctx.beginPath();ctx.arc(px,y,61*S,-Math.PI/2,2*Math.PI*run.float/Streets.reserve-Math.PI/2);ctx.stroke();
      ctx.restore();
      for(const offset of [-1,1]){
        local(px+offset*61*S,y+8*S,S);
        ctx.scale(offset,1);
        line('M-13 6Q17 5 30 -12L21 6L27 4Q19 22 -9 22','#fff7cd',5);
        end();
      }
    }
    if(air&&!motion.matches){
      local(px,y,S);
      ctx.globalAlpha=tuck*.83;
      for(let i=0;i<3;i++){
        local(-i*9-33,0,1,i*.23);
        ctx.scale(1,sign);
        line('M-32 -70Q-28 -35 5 -22',i===1?'#fff5c9':'#ffffff',3);
        end();
      }
      end();
    }
    blob(px,fy(run.y>.5?1:0),S*(34-20*tuck),S*4,'#71433142');
    local(px,y,S,stun>0?-.31*sign:0);
    ctx.scale(1,sign);
    ctx.rotate(-r);
    const squash=landing>0?Math.sin(landing/.16*Math.PI)*.105:0;
    ctx.translate(0,54*squash);
    ctx.scale((!motion.matches&&u<.46?-1:1)*Math.min(1,turn)*(1+squash*.55),1-squash);
    if(stun>0&&run.practice)ctx.globalAlpha=.61;
    if(!motion.matches && u>.405 && u<.595)Ink.roll();
    else courier(0,54,1,pose,tuck,Math.sin(clock*15),clock%4.1>3.98||stun>0);
    end();
  }
  function draw(){
    if(!scene)return;
    scene(run.x*zoom,motion.matches?0:clock);
    guide();
    drawItems();
    player();
    for(const p of parts){
      local(p.x,p.y,S);
      ctx.globalAlpha=clamp(p.life*4);
      if(p.kind==='star')glint(0,0,.4+p.life);
      else blob(0,0,6,4,p.color);
      end();
    }
    if(stun>0){
      ctx.strokeStyle='#ce5c42';ctx.lineWidth=8*stun;ctx.strokeRect(1,1,width-2,height-2);
    }
  }
  let scheduled = false;
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(frame);
  }
  function frame(now){
    scheduled = false;
    const dt=clamp((now-last)/1000,0,.065);last=now;
    if(!document.hidden&&!modal){
      if(!motion.matches||state==='running')clock+=dt;
      if(state==='running'){
        landing-=dt;stun-=dt;comboTime-=dt;
        for(let left=dt;left>0&&!run.done;left-=1/120)run.step(Math.min(left,1/120),event);
        parts=parts.filter(p=>{
          p.life-=dt;p.x+=p.vx*dt*S;p.y+=p.vy*dt*S;p.vy+=330*dt;
          return p.life>0;
        });
        hud();
        if(theme!==district())resize();
        if(run.done)finish();
      }
      if(state==='over'){
        stun=Math.max(0,stun-dt);
        for(const p of parts){p.life-=dt;p.x+=p.vx*dt*S;p.y+=p.vy*dt*S;}
      }
      if(!motion.matches||state==='running'||run.done)draw();
    }
    if (!modal && !document.hidden && (!motion.matches || state!=='ready')) schedule();
  }
  function hide(){
    const was=modal;modal='';returnTo='';schedule();
    $('veil').hidden=true;
    for(const n of main.children)if(n!==$('veil'))n.inert=false;
    if(was||document.activeElement.matches('button'))canvas.focus({preventScroll:true});
    last=performance.now();
  }
  function action(ic,key,handler,primary=false){
    const b=document.createElement('button');
    b.innerHTML=icon(ic);
    if(key)b.append(document.createTextNode(t(key)));
    else b.title=b.ariaLabel=t('map');
    if(primary)b.className='main';
    b.onclick=handler;$('actions').append(b);
  }
  function picture(kind){
    const art=$('picture'), c=art.getContext('2d');
    c.clearRect(0,0,320,156);
    Ink.use(c);
    if(kind==='help'){
      fence(186,151,1,false,0);
      parcel(252,41,1.12);
      local(83,76,1.2,-.42);courier(0,55,1,1.1,.6);end();
    }else if(kind==='result'&&run.done==='crash'){
      fence(221,148,1.45,false,1);
      local(125,84,1.12,-.28);courier(0,55,1,-.9,.35,0,true);end();
    }else {
      courier(125,145,1.24,.86);
      parcel(224,65,1.35);glint(257,113,1);glint(185,21,.78);
    }
    Ink.use(ctx);
  }
  let returnTo='';
  function close(){
    if(returnTo){const prev=returnTo;returnTo='';show(prev);}
    else if(state==='over')show('result');
    else hide();
  }
  function atlas(){
    const group=document.createElement('div');group.className='tiles';
    saved.stars.forEach((s,i)=>{
      const b=document.createElement('button');
      b.append(number(i));
      const stamp=document.createElement('small');
      stamp.textContent='★'.repeat(s)+'☆'.repeat(3-s);
      b.append(stamp);
      b.ariaLabel=t('route',{n:number(i)})+' · '+t('d'+Math.floor(i/6))+' '+s+'/3';
      if(i===level&&mode!=='endless')b.classList.add('selected');
      b.onclick=()=>start(i,mode==='practice'?'practice':'normal');
      group.append(b);
    });
    $('body').append(group);
  }
  function show(which){
    if(which==='map'&&modal!=='map')returnTo=modal;
    if(which!=='map')returnTo='';
    run.release(run.hold);
    modal=which;
    $('veil').hidden=false;
    for(const n of main.children)if(n!==$('veil'))n.inert=true;
    const atlasOpen=which==='map';
    $('sheet').classList.toggle('atlas',atlasOpen);
    $('picture').hidden=atlasOpen;
    $('close').hidden=which==='result';
    $('body').replaceChildren();$('actions').replaceChildren();
    if(!atlasOpen)picture(which);
    const row=(value,style='')=>{
      const el=document.createElement('p');
      el.className=style;el.textContent=value;$('body').append(el);
    };
    const retry=()=>{start();flip();};
    const mapAction=()=>action('map','',()=>show('map'));
    let title=which;
    if(which==='map'){
      readScores();
      title=mode==='practice'?'practice':'map';
      row(saved.stars.filter(Boolean).length+' / 24    ·    ★ '+saved.stars.reduce((a,b)=>a+b,0)+' / 72');
      atlas();
    }else if(which==='help'){
      for(const k of ['hint','goal','gate','float'])row(t(k));
      row(t('practice')+' · '+t('slow'));
      action('go',state==='running'?'resume':'start',()=>{hide();if(state==='ready')flip();},true);
    }else if(which==='pause'){
      row(mode==='endless'?t('best')+'  '+saved.best+' m':t('route',{n:number(level)})+' · '+t('d'+district()));
      mapAction();action('retry','retry',retry);
      action('go','resume',hide,true);
    }else {
      const crash=run.done==='crash',practice=mode==='practice';
      title=crash?'crash':practice?'finish':saved.stars.every(Boolean)&&level===23?'done':stars()===3?'perfect':'win';
      if(crash)row(t(reason));
      if(mode==='endless'){
        row(distance()+' m   ·   '+(newRecord?t('record'):t('best')+' '+saved.best+' m'));
        row(t('count')+'  '+run.count+'   ·   '+t('streak')+'  '+run.maxStreak);
      }else{
        if(!crash&&!practice)row('★'.repeat(stars())+'☆'.repeat(3-stars()),'stamps');
        row(t('route',{n:number(level)})+'  ·  '+t('count')+'  '+run.count+' / '+run.level.total);
        if(practice)row(t('bumps')+'  '+run.bumps);
        else if(!crash)row(t('streak')+'  '+run.maxStreak);
      }
      mapAction();
      if(crash){
        action('leaf','practice',()=>start(level,'practice'));
        action('retry','retry',retry,true);
      }else{
        action('retry','retry',retry);
        if(practice)action('go','normal',()=>start(level,'normal'),true);
        else if(level===23)action('loop','endless',()=>start(level,'endless'),true);
        else action('go','next',()=>start(level+1),true);
      }
    }
    set($('caption'),t(title));
    $('sheet').scrollTop=0;
    ($('actions').querySelector('.main')||$('close')).focus({preventScroll:true});
  }
  function pause(){
    if(state==='running'&&!modal)show('pause');
  }
  for(const n of [canvas,$('act')]){
    n.addEventListener('pointerdown',e=>{
      if(e.button!==0||!e.isPrimary)return;
      e.preventDefault();n.setPointerCapture(e.pointerId);flip(e.pointerId);
    });
    for(const type of ['pointerup','pointercancel','lostpointercapture'])n.addEventListener(type,e=>run.release(e.pointerId));
    n.addEventListener('click',e=>{if(!e.detail)flip();});
  }
  $('stop').onclick=pause;
  $('mapBtn').onclick=()=>show('map');
  $('how').onclick=()=>show(state==='over'?'result':'help');
  $('close').onclick=close;
  $('audio').onclick=()=>{saved.audio=!saved.audio;unlock();note(580);save('audio');ui();};
  $('train').onclick=()=>start(level,mode==='practice'?'normal':'practice');
  $('infinite').onclick=()=>start(level,mode==='endless'?'normal':'endless');
  document.addEventListener('keydown',e=>{
    if(e.metaKey||e.altKey||e.ctrlKey)return;
    if(e.code==='Escape'||e.code==='KeyP'){
      if(!e.repeat){if(modal)close();else pause();}
      return;
    }
    if(e.code==='KeyR'&&modal!=='map'){
      if(!e.repeat){start();flip();}return;
    }
    if(e.code!=='Space'&&e.code!=='ArrowUp'&&e.code!=='ArrowDown'&&e.code!=='Enter')return;
    if(modal||e.target.matches('button:not(#act),a'))return;
    e.preventDefault();
    if(!e.repeat)flip(e.code);
  });
  document.addEventListener('keyup',e=>run.release(e.code));
  window.addEventListener('blur',()=>run.release(run.hold));
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){pause();sound?.suspend().catch(()=>{});}
    else{last=performance.now();schedule();sound?.resume().catch(()=>{});}
  });
  window.addEventListener('pagehide',pause);
  window.addEventListener('boopland:languagechange',()=>{ui();if(modal)show(modal);});
  motion.addEventListener('change',()=>{draw();schedule()});
  drawIcons();start();new ResizeObserver(resize).observe($('scene'));

})();
