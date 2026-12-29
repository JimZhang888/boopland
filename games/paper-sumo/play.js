(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const D=PaperDuel, view=SumoScene;
  const t=(key,values)=>BooplandI18n.t('paper-sumo.'+key,values);
  const storeKey='boopland.paper-sumo.v1', feed=window.BooplandFeed;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const inRange=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
  const stageOK=n=>inRange(n,D.total-1);
  const normal=()=>({stage:0,duo:false,stamps:Array(D.total).fill(0),best:0,streak:0,sound:true});
  const newMatch=(duo,stage)=>({score:[0,0],phase:'ready',g:D.create(stage,duo),medal:false});
  const poses=['stand','hop','hurt','drive','recoil','slip','parry'];
  function validMatch(m,duo,stage){
    if(!m || !Array.isArray(m.score)||m.score.length!==2||!m.score.every(n=>inRange(n,2))||m.score[0]+m.score[1]>3)return false;
    const g=m.g;
    if(!['ready','playing','end'].includes(m.phase)||g?.duo!==duo||g.stage!==stage ||
       !inRange(g.tick,10000000)||!inRange(g.seed,4294967295)||!inRange(g.plan,10002000)||
       !inRange(g.freeze,8)||!inRange(g.beat,1000000)||!Array.isArray(g.f)||g.f.length!==2)return false;
    if(m.phase==='end'){
      if(!inRange(g.result,2)|| (g.result<2 && !m.score[g.result]) ||
        (m.score.includes(2)&&m.score[g.result]!==2))return false;
    } else if(g.result!==null || m.score.includes(2))return false;
    if(m.phase==='ready'&&g.tick!==0)return false;
    return g.f.every((f,i)=> f && f.side===i && f.dir===(i?-1:1) && poses.includes(f.pose) &&
      inRange(f.life,150)&&inRange(f.age,10000001)&&inRange(f.air,f.life) &&
      (f.pose==='stand'?f.life===0:f.age<f.life) &&
      ['x','from','distance','last','hits','steps','misses','clean'].every(k=>Number.isFinite(f[k])) &&
      Math.abs(f.x)<=330 && Math.abs(f.from)<335 && Math.abs(f.distance)<350 &&
      (m.phase==='end'||Math.abs(f.x)<D.LIMIT));
  }
  const storage=feed?.storage??window.BooplandProgress();
  function restore(){
    const p=normal();
    let raw;
    try{raw=JSON.parse(storage.getItem(storeKey));}catch{}
    if(raw){
      if(stageOK(raw.stage))p.stage=raw.stage;
      p.duo=raw.duo===true;p.sound=raw.sound!==false;
      p.stamps=p.stamps.map((v,i)=>inRange(raw.stamps?.[i],2)?raw.stamps[i]:0);
      p.best=inRange(raw.best,999999)?raw.best:0;
      p.streak=inRange(raw.streak,p.best)?raw.streak:0;
    }
    p.stage=feed?.pick(D.total)??p.stage;
    p.matches=[false,true].map((duo,i)=>{
      const stage=duo?0:p.stage;
      const m=raw?.matches?.[i];
      if(!validMatch(m,duo,stage))return newMatch(duo,stage);
      m.g.events=[];
      return m;
    });
    return p;
  }
  const profile=restore();
  function syncOtherMatch(){
    try{
      const old=JSON.parse(storage.getItem(storeKey));
      if(!old)return;
      if(inRange(old.best,999999))profile.best=Math.max(profile.best,old.best);
      profile.stamps=profile.stamps.map((x,i)=>inRange(old.stamps?.[i],2)?Math.max(x,old.stamps[i]):x);
      const duo=!profile.duo, stage=duo?0:old.stage;
      const other=old.matches?.[+duo];
      if(stageOK(stage)&&validMatch(other,duo,stage)){
        other.g.events=[];
        profile.matches[+duo]=other;
        if(!duo){
          profile.stage=stage;
          if(inRange(old.streak,profile.best))profile.streak=old.streak;
        }
      }
    }catch{}
  }
  const save=setting=>{
    syncOtherMatch();
    try{storage.setItem(storeKey,JSON.stringify(profile),setting);}catch{}
  };
  const guards=[...document.querySelectorAll('.guard')];
  const pads=[$('left'),$('right')], marks=[...document.querySelectorAll('.marks')];
  let match=profile.matches[+profile.duo],g=match.g;
  let screen='',dialogOrigin=null,ready=0,count=0,mask=0,elapsed=0,lastTime=0,bank=0,saveIn=0;
  let hint='',hintTime=0,flash=[0,0],lastHint='',drawing=0;
  const finished=()=>match.score.includes(2);
  const redName=()=>t(profile.duo?'red':'rival'+(profile.stage+1));
  const announce=(key,life)=>{hint=key;hintTime=life;};
  // A wooden knock with a short noisy attack. No external audio or music.
  let audio=null,noise=null;
  function unlock(){
    if(!profile.sound)return;
    try{
      if(!audio){
        audio=new (window.AudioContext||window.webkitAudioContext)();
        noise=audio.createBuffer(1,Math.floor(audio.sampleRate*.18),audio.sampleRate);
        const samples=noise.getChannelData(0);
        for(let j=0;j<samples.length;j++)samples[j]=Math.random()*2-1;
      }
      if(audio.state==='suspended')audio.resume().catch(()=>{});
    }catch{}
  }
  function fx(k,i=0){
    if(!profile.sound||!audio||!noise||audio.state==='closed')return;
    const types={tap:[161,.18,.106],slip:[81,.09,.145],land:[212,.052,.063],smash:[100,.22,.157],
      block:[128,.164,.105],clash:[174,.21,.131],out:[80,.14,.165],count:[335,.085,.088]};
    if(!types[k])return;
    try{
      const [freq,volume,duration]=types[k], now=audio.currentTime;
      const hit=audio.createOscillator(),env=audio.createGain(),paper=audio.createBufferSource(),tone=audio.createBiquadFilter();
      const pitch=freq*(i?.82:1);
      hit.frequency.setValueAtTime(pitch*1.48,now);hit.frequency.exponentialRampToValueAtTime(pitch,now+.032);
      env.gain.setValueAtTime(volume,now);env.gain.exponentialRampToValueAtTime(.0001,now+duration);
      paper.buffer=noise;tone.type='bandpass';tone.frequency.value=k==='slip'?3200:pitch*6;
      paper.connect(tone);tone.connect(env);hit.connect(env);env.connect(audio.destination);
      hit.start(now);paper.start(now);hit.stop(now+duration);paper.stop(now+duration);
    }catch{}
  }
  function soundLabel(){
    const button=$('audio');
    button.title=t(profile.sound?'soundOff':'soundOn');
    button.setAttribute('aria-label',button.title);
    button.setAttribute('aria-pressed',profile.sound);
  }
  function sync(){
    const duo=profile.duo, ended=match.phase==='end';
    $('tourText').textContent=t('tour')+'  '+(profile.stage+1)+' / '+D.total;
    $('tour').setAttribute('aria-pressed',!duo);$('duo').setAttribute('aria-pressed',duo);
    $('pause').hidden=(match.phase==='ready'&&!count)||ended;
    $('blueName').textContent=t(duo?'blue':'you');
    $('redName').textContent=redName();
    $('score').setAttribute('aria-label',t('blue')+' '+match.score[0]+' · '+redName()+' '+match.score[1]);
    marks.forEach((el,i)=>Array.from(el.children).forEach((dot,j)=>dot.classList.toggle('won',j<match.score[i])));
    const winner=ended&&g.result<2;
    $('round').className=winner?'winner '+(g.result?'red':'blue'):'';
    $('round').textContent=ended?(winner?t('wins',{name:g.result?redName():t('blue')}):t('draw')):
      match.phase==='ready'&&!match.score.some(Boolean)?t('best'):t('round',{n:match.score[0]+match.score[1]+1});
    $('pads').hidden=ended;$('after').hidden=!ended;
    $('next').disabled=$('again').disabled=ended&&elapsed<.46;
    $('pads').classList.toggle('split',duo);
    $('right').hidden=!duo;
    for(const [i,b] of guards.entries()){
      b.hidden=!!i&&!duo;
      b.disabled=match.phase!=='playing'||!D.ready(g.f[i]);
      b.classList.toggle('active',D.parrying(g.f[i]));
      b.setAttribute('aria-label',t(i?'red':'blue')+' · '+t('parry'));
    }
    $('left').querySelector('kbd').textContent=duo?'F':t('space');
    for(const [i,b] of pads.entries()){
      const standingBy=duo && match.phase==='ready';
      const label=standingBy ? (ready&(1<<i)?'✓':t('ready')) : t('tap');
      b.querySelector('span').textContent=label;
      b.setAttribute('aria-label',t(i?'red':'blue')+' '+t(standingBy?'ready':'tap'));
    }
    if(ended){
      const advance=!duo&&finished()&&g.result===0;
      $('again').hidden=!advance;
      $('next').textContent=t(!finished()?'nextRound':duo?'rematch':advance?(profile.stage+1===D.total?'tour':'next'):'retry');
    }
    soundLabel();
    lastHint='';refreshHint();
  }
  function refreshHint(){
    const duo=profile.duo;
    let word,kind='';
    if(match.phase==='end'){
      word=match.score.join('  –  ');
      if(finished()&&!duo){
        if(g.result===0){
          kind='good';
          word+='　'+(match.medal?t('sweep'):t('record',{n:profile.streak,max:profile.best}));
        } else {
          word+='　'+t(g.f[0].misses?'step':'attack');
        }
      } else if(!duo && g.result===1 && g.f[0].misses)word+='　'+t('step');
    } else if(match.phase==='ready'){
      word=t(duo?'halves':match.score.some(Boolean)?'step':'goal');
    } else if(duo)word=t('both');
    else{
      const key=hintTime>0?hint:(g.f[0].steps<4?'step':'attack');
      kind=key==='slow'?'warn':(key==='clean'||key==='counter')?'good':'';
      word=t(key);
    }
    if(word!==lastHint){
      $('hint').textContent=word;$('hint').className=kind;lastHint=word;
    }
  }
  function activate(){
    match=profile.matches[+profile.duo];g=match.g;
    mask=ready=bank=count=hintTime=0;flash=[0,0];
    elapsed=match.phase==='end'?3:0;
    view.reset(g);sync();save();
    if(match.phase==='playing')openPanel('pause');
    redraw();wake();
  }
  function resetMatch(){
    profile.matches[+profile.duo]=newMatch(profile.duo,profile.duo?0:profile.stage);
    activate();
  }
  function next(){
    if(elapsed<.46)return;
    unlock();
    if(!finished()){
      match.phase='ready';match.g=D.create(g.stage,g.duo);
      activate();
    }else if(profile.duo||g.result===1)resetMatch();
    else if(profile.stage+1===D.total)openPanel('tour');
    else {profile.stage++;resetMatch();}
  }
  function endRound(){
    match.phase='end';elapsed=0;mask=0;
    if(g.result<2)match.score[g.result]++;
    $('round').setAttribute('aria-live','polite');
    if(finished()&&!g.duo){
      if(g.result===0){
        profile.streak=Math.min(999999,profile.streak+1);
        profile.best=Math.max(profile.streak,profile.best);
        match.medal=!profile.stamps[g.stage] && profile.stamps.filter(Boolean).length===D.total-1;
        profile.stamps[g.stage]=Math.max(profile.stamps[g.stage],match.score[1]===0?2:1);
      } else profile.streak=0;
    }
    sync();save();
  }
  function strike(i){
    if(screen||document.hidden)return;
    unlock();
    if(!profile.duo)i=0;
    if(match.phase==='end'||count>0)return;
    if(match.phase==='ready'&&!mask)lastTime=performance.now();
    wake();
    if(match.phase==='ready'){
      if(profile.duo){
        ready|=1<<i;flash[i]=.1;
        if(ready===3)count=1.42;
        fx('count',i);sync();return;
      }
      match.phase='playing';sync();
    }
    mask|=1<<i;
  }
  function defend(i){
    if(screen||document.hidden||match.phase!=='playing'||(!profile.duo&&i)||!D.ready(g.f[i]))return;
    unlock();mask|=4<<i;wake();
  }
  function processEvents(){
    for(const e of g.events){
      view.emit(e);fx(e.kind,e.i);
      if(e.kind==='tap'||e.kind==='slip')flash[e.i]=.105;
      if(e.kind==='slip'&&e.i===0)announce('slow',1.24);
      else if(e.kind==='smash'&&!e.i)announce(e.counter?'counter':'clean',.88);
      else if(e.kind==='block'&&e.i)announce('block',.84);
      else if(e.kind==='clash'&&(hint!=='slow'||!hintTime))announce('clash',.7);
    }
    g.events.length=0;
    if(g.result!==null)endRound();
  }
  function run(dt){
    elapsed+=dt;
    if(match.phase==='end'&&elapsed>=.46&&$('next').disabled)$('next').disabled=$('again').disabled=false;
    hintTime=Math.max(0,hintTime-dt);
    if(count>0){
      const prev=Math.ceil(count/.71);count=Math.max(0,count-dt);
      if(prev!==Math.ceil(count/.71))fx('count');
      if(!count){match.phase='playing';sync();elapsed=0;}
    }
    if(match.phase==='playing'){
      bank+=D.HZ*dt;
      while(bank>=1 && g.result===null){
        bank--;
        D.step(g,mask);mask=0;
        if(g.events.length)processEvents();
      }
      saveIn-=dt;
      if(saveIn<=0){save();saveIn=1.6;}
    }
    for(let i=0;i<2;i++){
      const f=g.f[i],steady=D.ready(f);
      flash[i]=Math.max(0,flash[i]-dt);
      guards[i].disabled=match.phase!=='playing'||!steady;
      guards[i].classList.toggle('active',D.parrying(f));
      pads[i].classList.toggle('busy',!steady);
      pads[i].classList.toggle('flash',flash[i]>0);
      const value=steady?'1':(f.age/f.life).toFixed(3);
      if(pads[i].style.getPropertyValue('--fill')!==value)pads[i].style.setProperty('--fill',value);
    }
    const digits=count?String(Math.ceil(count/.71)):g.duo&&match.phase==='playing'&&elapsed<.33?t('go'):'';
    if($('count').textContent!==digits)$('count').textContent=digits;
    refreshHint();
  }
  function redraw(){view.draw(g,0,elapsed);}
  function frame(now){
    drawing=0;
    if(!screen && !document.hidden && !count && !mask &&
       (match.phase==='ready'||(match.phase==='end'&&elapsed>2)) && now-lastTime<39){
      wake();return;
    }
    const dt=lastTime?Math.min(.065,(now-lastTime)/1000):0;lastTime=now;
    if(!screen&&!document.hidden){
      run(Math.max(dt,0));view.draw(g,Math.max(dt,0),elapsed);
      const idle=match.phase==='ready'&&!count&&!flash.some(Boolean)||
        match.phase==='end'&&elapsed>=2;
      if(!reduced.matches||!idle)wake();
    }
  }
  function wake(){if(!drawing&&!document.hidden&&!screen)drawing=requestAnimationFrame(frame);}
  function layout(){view.resize();redraw();}
  function element(tag,text,style){
    const el=document.createElement(tag);
    if(text)el.textContent=text;
    if(style)el.className=style;
    return el;
  }
  function closePanel(){
    if(!screen)return;
    screen='';$('shade').hidden=true;$('match').inert=false;
    if(dialogOrigin?.isConnected && !dialogOrigin.hidden && dialogOrigin!==$('tour'))dialogOrigin.focus({preventScroll:true});
    lastTime=0;wake();
  }
  function action(name,style,fn){
    const b=element('button',t(name),style);
    b.onclick=()=>{closePanel();fn?.();};
    $('actions').append(b);return b;
  }
  function lessons(details){
    for(let i=0;i<3;i++){
      const row=element('div','','lesson'),sample=element('canvas');
      sample.width=154;sample.height=166;sample.setAttribute('aria-hidden','true');
      const ctx=sample.getContext('2d');ctx.translate(i===2?91:76,147);ctx.scale(.49,.49);
      ctx.beginPath();ctx.ellipse(0,0,99,17,0,.4,i===2?3.5:Math.PI*2+.4);
      ctx.strokeStyle=i===2?'#b74b35':'#437595';ctx.lineWidth=8;ctx.stroke();
      if(i===2){ctx.scale(-1,1);ctx.rotate(-.28);ctx.translate(0,-20);}
      else if(!i){ctx.translate(-8,-15);ctx.rotate(.1);}
      PaperInk.figure(i===2?g.stage+1:0,i===2?1:0)(ctx);
      row.append(sample,element('span',t('help'+(i+1))));details.append(row);
    }
    details.append(element('p',t('parryHelp')),element('p',t('keys'),'note'));
    action('ok','primary');
  }
  function roster(details){
    syncOtherMatch();
    details.append(element('p',t('collection',{n:profile.stamps.filter(Boolean).length})));
    const list=element('div');list.id='roster';details.append(list);
    for(const [i,stamp] of profile.stamps.entries()){
      const b=element('button');
      const crest=element('canvas');crest.width=crest.height=64;crest.setAttribute('aria-hidden','true');
      PaperInk.crest(crest,i+1);
      b.append(element('b',String(i+1)),crest,element('span',t('rival'+(i+1))));
      if(!g.duo&&i===profile.stage)b.setAttribute('aria-current','true');
      if(stamp){
        const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');
        const use=document.createElementNS(icon.namespaceURI,'use');use.setAttribute('href','#award');
        if(stamp===2)icon.setAttribute('class','gold');
        icon.setAttribute('aria-label',t(stamp===2?'gold':'stamp'));
        icon.append(use);b.append(icon);
      }
      b.onclick=()=>{
        closePanel();
        const same=profile.stage===i,fromDuo=profile.duo;
        profile.duo=false;profile.stage=i;
        if(!same||(!fromDuo&&finished()))resetMatch();
        else if(fromDuo)activate();
      };
      list.append(b);
    }
    details.append(element('p',t('record',{n:profile.streak,max:profile.best}),'note'));
    if(feed)details.append(element('p',feed.saveNote,'note'));
  }
  function openPanel(name){
    if(!screen&&match.phase==='playing')save();
    if(!screen)dialogOrigin=document.activeElement;
    screen=name;mask=0;
    $('shade').hidden=false;$('match').inert=true;
    $('dialogTitle').textContent=t(name);
    const details=$('details');details.replaceChildren();$('actions').replaceChildren();
    if(name==='help')lessons(details);
    else if(name==='tour')roster(details);
    else{
      details.append(element('p',t('blue')+'　'+match.score.join(' – ')+'　'+redName()));
      action('restart','plain',resetMatch);
      action('resume','primary',unlock);
    }
    $('modal').scrollTop=0;
    ($('actions').querySelector('.primary')||$('close')).focus({preventScroll:true});
  }
  function pointer(e){
    if(e.button!==0||screen)return;
    e.preventDefault();
    const side=e.currentTarget===pads[0]?0:e.currentTarget===pads[1]?1:+(e.clientX>=innerWidth/2);
    strike(side);
  }
  for(const el of [$('surface'),$('hint'),...pads]){
    el.addEventListener('pointerdown',pointer);
    el.addEventListener('contextmenu',event=>event.preventDefault());
  }
  guards.forEach((b,i)=>{
    b.addEventListener('pointerdown',e=>{
      if(e.button===0){e.preventDefault();defend(i);}
    });
    b.onclick=e=>{if(!e.detail)defend(i);};
  });
  pads.forEach((b,i)=>b.onclick=e=>{if(!e.detail)strike(i);});
  $('pads').addEventListener('pointerdown',e=>{if(e.target===$('pads'))pointer(e);});
  $('next').onclick=next;
  $('again').onclick=()=>{if(elapsed>=.46)resetMatch();};
  $('audio').onclick=()=>{
    profile.sound=!profile.sound;
    if(profile.sound){unlock();fx('tap');}
    soundLabel();save('sound');
  };
  $('tour').onclick=()=>openPanel('tour');
  $('duo').onclick=()=>{
    if(profile.duo)return;
    // Preserve the last strikes since the timed checkpoint before changing modes.
    if(match.phase==='playing')save();else syncOtherMatch();
    profile.duo=true;activate();
  };
  $('pause').onclick=()=>screen?closePanel():openPanel('pause');
  $('help').onclick=()=>screen==='help'?closePanel():openPanel('help');
  $('close').onclick=closePanel;
  $('shade').onclick=e=>{if(e.target===$('shade'))closePanel();};
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.code==='Escape'||e.code==='KeyP'){
      if(e.repeat)return;
      if(screen)closePanel();
      else if(match.phase==='playing'||count)openPanel('pause');
      return;
    }
    if(screen)return;
    if(e.code==='KeyD'||e.code==='KeyK'){
      if(!e.repeat)defend(+(e.code==='KeyK'));
      return;
    }
    if(!['Space','KeyF','KeyJ','ArrowLeft','ArrowRight'].includes(e.code))return;
    if(e.code==='Space' && e.target.closest('a,button')&&!e.target.closest('.pad'))return;
    e.preventDefault();
    if(e.repeat)return;
    if(match.phase==='end'){if(e.code==='Space')next();return;}
    if(profile.duo&&e.code==='Space')return;
    strike(+(e.code==='KeyJ'||e.code==='ArrowRight'));
  });
  function sleep(){
    if((match.phase==='playing'||count)&&!screen)openPanel('pause');
    lastTime=0;
    if(drawing){cancelAnimationFrame(drawing);drawing=0;}
    audio?.suspend().catch(()=>{});
  }
  document.addEventListener('visibilitychange',()=>document.hidden?sleep():wake());
  $('back').addEventListener('click',sleep);
  window.addEventListener('blur',()=>{if(!screen&&(match.phase==='playing'||count))sleep();});
  window.addEventListener('pagehide',sleep);
  window.addEventListener('pageshow',()=>{layout();wake();});
  window.addEventListener('resize',layout);
  reduced.addEventListener?.('change',wake);
  if(window.ResizeObserver)new ResizeObserver(layout).observe($('surface'));
  window.addEventListener('boopland:languagechange',()=>{
    sync();if(screen)openPanel(screen);layout();
  });
  const grain=document.createElement('canvas');grain.width=grain.height=156;
  const paper=grain.getContext('2d');paper.fillStyle='#888';paper.fillRect(0,0,156,156);
  PaperInk.grain(paper,.8);
  document.documentElement.style.setProperty('--grain','url('+grain.toDataURL()+')');
  view.resize();activate();wake();
})();
