(() => {
  'use strict';
  if (!window.BooplandProgress) return;
  const localProgress = window.BooplandProgress({
    scores:{awards:'max'},
    merge(next, other) {
      if (Number.isSafeInteger(other.best)) next.best = Math.max(next.best, other.best);
    }
  });
  const $ = id => document.getElementById(id);
  const {stage,fresh,advance,zone,xRatio,center,preview}=Court;
  const t=(key,values)=>BooplandI18n.t('hoop.'+key,values);
  const feed=window.BooplandFeed;
  const key='boopland:rebound-hoop:1';
  const field=$('field');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const integer=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
  function read(){
    try{return JSON.parse((feed?.storage??localProgress).getItem(key))||{}}
    catch{return {}}
  }
  const saved=read();
  const awards=Array.from({length:Court.count},(_,i)=>integer(saved.awards?.[i],2)?saved.awards[i]:0);
  let best=integer(saved.best,1e6)?saved.best:0;
  let sound=saved.sound!==false, audio=null;
  let level,s,phase='ready',modal='',options={},turns=[],countdown=0,settle=0;
  let duo=false,connected=false,lastFrame=0,handle=0,dirty=true;
  let pointer=null,queued=null,held='',keyTime=0,priorHint='',priorState='',lastPreview=null;
  function save(setting){
    const data={id:level.id,mirror:level.mirror,lap:level.lap,duo,sound,best,awards,
      used:s.used,turns,queued,hoop:s.hoop,time:s.t,phase:phase==='over'||s.outcome?'over':phase};
    try{(feed?.storage??localProgress).setItem(key,JSON.stringify(data),setting)}catch{}
  }
  // Reconstruct from legal catches. A stored arbitrary trajectory is never trusted.
  function restore(list,time,hoop,used){
    s=fresh(level);turns=[];queued=null;
    if(!Array.isArray(list)||list.length>level.limit||!Number.isFinite(time)||time<0||time>1||
      !Number.isFinite(hoop))return false;
    for(const x of list){
      if(!Number.isFinite(x))return false;
      s.hoop=center(level,x);
      advance(level,s,s.flight.duration,()=>{});
      if(s.outcome)return false;
      turns.push(s.hoop);
    }
    s.hoop=center(level,hoop);s.used=!!used;
    advance(level,s,s.flight.duration*time,()=>{});
    return true;
  }
  function load(){
    const id=feed?.pick(Court.count)??(integer(saved.id,Court.count-1)?saved.id:0);
    level=stage(id,saved.mirror===true,integer(saved.lap,1e6)?saved.lap:0);
    duo=saved.duo===true;
    if(!restore(saved.turns,saved.time,saved.hoop,saved.used)){
      s=fresh(level);turns=[];queued=null;
    }
    phase=s.outcome?'over':saved.phase==='play'?'play':'ready';
    if(canQueue()&&Number.isFinite(saved.queued))queued=center(level,saved.queued);
    if(phase==='play')open('pause');
    if(phase==='over')open('result');
  }
  function unlock(){
    if(!sound||!window.AudioContext)return;
    try{
      if(!audio)audio=new AudioContext();
      if(audio.state==='suspended')audio.resume().catch(()=>{});
    }catch{}
  }
  function fx(name){
    if(!sound||!audio||audio.state!=='running'||document.hidden)return;
    const [start,end,span,volume,type]=({
      catch:[195,66,.13,.11,'sine'],star:[790+s.chain*34,1330+s.chain*40,.135,.053,'sine'],
      bank:[370,150,.085,.072,'triangle'],won:[610,1430,.29,.059,'sine'],
      miss:[164,57,.22,.062,'triangle'],tap:[410,330,.07,.037,'sine']
    })[name];
    const clock=audio.currentTime,o=audio.createOscillator(),g=audio.createGain();
    o.type=type;o.frequency.setValueAtTime(start,clock);o.frequency.exponentialRampToValueAtTime(end,clock+span);
    g.gain.setValueAtTime(.0001,clock);g.gain.linearRampToValueAtTime(volume,clock+.008);
    g.gain.exponentialRampToValueAtTime(.0001,clock+span);
    o.connect(g);g.connect(audio.destination);o.start();o.stop(clock+span+.02);
  }
  function stopInput(){
    held='';
    if(pointer!=null&&field.hasPointerCapture(pointer))field.releasePointerCapture(pointer);
    pointer=null;
  }
  function reset(id=level.id,mirror=level.mirror,lap=level.lap){
    stopInput();level=stage(id,mirror,lap);s=fresh(level);turns=[];queued=null;
    phase='ready';countdown=0;settle=0;HoopArt.reset();close();save();
  }
  function run(lap){
    const chapter=Math.min(3,Math.floor((lap-1)/2));
    let id=chapter*6+Math.floor(Math.random()*6);
    if(id===level.id)id=chapter*6+(id+1)%6;
    reset(id,Math.random()<.5,lap);
  }
  function retry(){
    if(level.lap)run(1);else reset();
  }
  function go(){
    unlock();fx('tap');
    if(phase==='ready')phase='play';
    close(true);save();
  }
  function rewind(){
    if(level.lap||s.used)return;
    const miss=s.outcome==='left'||s.outcome==='right';
    let i=miss?turns.length:Math.max(0,turns.length-1);
    const history=turns;
    const fallback=xRatio(s.flight.to);
    do {
      restore(history.slice(0,i),0,history[i]??fallback,true);
      --i;
    } while(i>=0&&!Court.recoverable(level,s));
    phase='ready';countdown=0;settle=0;HoopArt.reset();close();save();
  }
  function event(name,p){
    if(name==='launch'){
      turns.push(s.hoop);
      // Commit only after the old rim determined the bounce and entered the replay.
      if(queued!=null){s.hoop=queued;queued=null}
      if(duo)stopInput();
      save();return;
    }
    HoopArt.event(name,p,s.chain);
    if(name==='catch'||name==='star'||name==='bank'){fx(name);return}
    stopInput();
    const won=name==='won';
    fx(won?'won':'miss');
    if(won){
      if(level.lap)best=Math.max(best,level.lap);
      else awards[level.id]=Math.max(awards[level.id],s.jumps<=level.par&&!s.used?2:1);
    }
    phase='over';settle=won ? .73 : .48;save();
  }
  function canQueue(){
    return !duo&&phase==='play'&&!s.outcome&&s.jumps<level.limit&&
      Court.landingScore(s)<level.goals.length&&zone(level,s.flight.to,s.hoop)!=null;
  }
  function stageNext(){
    if(modal||!canQueue())return;
    stopInput();queued=queued==null?s.hoop:null;
    field.focus({preventScroll:true});hud();save();update();
  }
  function hint(){
    if(queued!=null)return 'place';
    if(s.outcome)return s.outcome==='won'?'won':s.outcome==='empty'?'empty':'miss';
    if(zone(level,s.flight.to,s.hoop)==null)return 'outside';
    if(s.score===level.goals.length)return 'last';
    if(s.jumps===level.limit||Court.landingScore(s)===level.goals.length)return 'aim';
    const token=[s.flight.to,Court.landingScore(s),level.id,level.mirror,zone(level,s.flight.to,s.hoop)].join();
    if(token!==priorState){priorState=token;lastPreview=preview(level,s)}
    if(lastPreview?.hits.length)return phase==='ready'&&level.id===0?'drag':'aim';
    if(!s.jumps&&level.id===0&&!level.mirror)return 'first';
    if(phase==='ready'){
      const g=level.goals[Court.landingScore(s)];
      return g?.board?'bank':level.goals[Court.landingScore(s)+1]?.twin?'pair':level.chapter?'short':'drag';
    }
    if(level.goals[Court.landingScore(s)]?.from!==s.flight.to)return 'shift';
    if(Math.abs(level.goals[Court.landingScore(s)]?.x-s.flight.to)<.01)return 'direct';
    return 'drag';
  }
  function label(el,key){
    el.title=t(key);el.setAttribute('aria-label',el.title);
  }
  function setText(el,text){if(el.textContent!==text)el.textContent=text}
  function hud(){
    const n=level.id+1;
    setText($('round'),(level.lap?'∞ '+level.lap:(level.mirror?'↔ ':'')+t('level',{n})));
    $('select').setAttribute('aria-label',t('select')+' · '+$('round').textContent);
    setText($('count'),s.score+' / '+level.goals.length);
    setText($('jumps'),t('jumps',{n:level.limit-s.jumps}));
    $('budget').classList.toggle('urgent',s.jumps>=level.limit-1&&s.score<level.goals.length);
    $('turn').hidden=!duo;
    setText($('turn'),s.jumps%2?'P2':'P1');
    $('turn').classList.toggle('second',s.jumps%2===1);
    $('main').hidden=phase!=='ready';setText($('main'),t(s.used?'resume':'start'));
    $('queue').hidden=duo||phase!=='play'||s.jumps>=level.limit||Court.landingScore(s)>=level.goals.length;
    $('queue').disabled=!canQueue();
    $('queue').setAttribute('aria-pressed',String(queued!=null));
    setText($('queue'),t(queued==null?'queue':'cancel'));
    label($('queue'),'prep');
    $('sound').setAttribute('aria-pressed',String(sound));label($('sound'),sound?'quiet':'sound');
    const name=hint();
    const text=t(name);
    if(priorHint!==text){
      priorHint=text;setText($('tip'),text);$('tip').classList.toggle('bad',['outside','miss','empty'].includes(name));
    }
    $('pause').disabled=phase==='over'||modal==='pause';
    $('help').disabled=modal==='how';
    $('bar').inert=!!modal;field.inert=!!modal;
    $('hud').inert=!!modal;
    dirty=false;
  }
  function update(){
    dirty=true;
    if(!handle&&connected&&!document.hidden)handle=requestAnimationFrame(frame);
  }
  function close(focus=false){
    stopInput();modal='';$('veil').hidden=true;
    lastFrame=0;hud();update();
    if(focus)field.focus({preventScroll:true});
    else $('main').focus({preventScroll:true});
  }
  function dismiss(){
    if(phase==='over')open('result');
    else if(phase==='play'){countdown=2;close(true)}
    else close();
  }
  function open(which,refresh=false){
    stopInput();modal=which;countdown=0;
    if(which==='select'&&!refresh)options={duo,mirror:level.mirror};
    const card=$('card'),content=$('content'),actions=$('actions');
    $('veil').hidden=false;card.classList.toggle('wide',which==='select');
    content.replaceChildren();actions.replaceChildren();
    function node(tag,txt,cls,parent=content){
      const el=document.createElement(tag);
      if(txt)el.textContent=txt;
      if(cls)el.className=cls;
      parent.append(el);return el;
    }
    const para=(txt,cls)=>node('p',txt,cls);
    function btn(name,cb,cls='secondary',parent=actions){
      const b=node('button',t(name),cls,parent);b.onclick=cb;return b;
    }
    const title=key=>$('caption').textContent=t(key);
    const back=()=>btn('close',dismiss);
    const levelButton=()=>btn('select',()=>open('select'));
    if(which==='how'){
      title('how');
      const diagram=node('canvas','','scheme');diagram.width=440;diagram.height=123;HoopArt.diagram(diagram);
      const ul=node('ul');
      for(let key of ['rule1','rule2','rule3','prep','rescue','medal','coop'])node('li',t(key),'',ul);
      back();
    }else if(which==='select'){
      title('select');
      const settings=node('div','','setting');
      const solo=btn('normal',()=>setDuo(false),'',settings);
      const pair=btn('duo',()=>setDuo(true),'',settings);
      const flip=btn('flip',()=>{options.mirror=!options.mirror;flip.setAttribute('aria-pressed',options.mirror)},'',settings);
      flip.setAttribute('aria-pressed',options.mirror);
      const info=para('','mini');
      function setDuo(d){
        options.duo=d;solo.setAttribute('aria-pressed',!d);pair.setAttribute('aria-pressed',d);
        info.textContent=t(d?'coop':'pick');
      }
      setDuo(options.duo);
      const list=node('div');list.id='levels';
      for(let i=0;i<Court.count;i++){
        const b=node('button',String(i+1),['','done','gold'][awards[i]],list);
        const state=['',t('won'),t('perfect')][awards[i]];
        b.setAttribute('aria-label',t('level',{n:i+1})+' '+state);
        if(level.id===i&&!level.lap)b.setAttribute('aria-current','true');
        b.onclick=()=>{duo=options.duo;reset(i,options.mirror,0)};
      }
      para(t('hard'),'mini');
      if(best)para(t('streak',{n:Math.max(0,level.lap-1),p:best}),'mini');
      const notice=(feed??window.BooplandStorage)?.saveNote;
      if(notice)para(notice,'mini');
      back();
      btn('challenge',()=>{duo=options.duo;run(1)},'primary');
    }else if(which==='pause'){
      title('pause');
      para(t('level',{n:level.id+1})+'　·　'+$('count').textContent);
      if(level.lap)para(t('streak',{n:level.lap-1,p:best}));
      const notice=(feed??window.BooplandStorage)?.saveNote;
      if(notice)para(notice,'mini');
      btn('resume',dismiss,'primary wide');
      if(!level.lap&&!s.used&&turns.length)btn('rewind',rewind);
      btn('retry',retry);levelButton();
    }else{
      const won=s.outcome==='won', perfect=won&&s.jumps<=level.par&&!s.used;
      title(won?(!level.lap&&awards.every(Boolean)?'complete':perfect?'perfect':'won'):
        s.outcome==='empty'?'empty':'miss');
      if(won){
        const medal=node('img','','medal');medal.src=perfect?'star.webp':'pup.webp';medal.alt='';
      }
      para('★  '+s.score+' / '+level.goals.length,'record');
      if(level.lap)para(t('streak',{n:level.lap-(won?0:1),p:best}));
      if(won)para(t('stats',{n:s.jumps,p:s.peak}));
      else para(t(s.outcome==='empty'?'drag':s.outcome));
      if(won&&!perfect&&!level.lap)para(t('medal'),'mini');
      if(won){
        const end=level.id===Court.count-1;
        if(!level.lap&&end&&awards.every(Boolean))btn('challenge',()=>run(1),'primary wide');
        else btn('next',()=>level.lap?run(level.lap+1):reset(end?awards.indexOf(0):level.id+1,level.mirror,0),'primary wide');
        btn('retry',retry);
      }else{
        if(!level.lap&&!s.used)btn('rewind',rewind,'primary wide');
        btn('retry',retry,(level.lap||s.used)?'primary':'secondary');
      }
      levelButton();
    }
    content.scrollTop=0;
    hud();
    const first=actions.querySelector('.primary')||actions.querySelector('button');
    first?.focus({preventScroll:true});
    save();update();
  }
  function move(x){
    if(modal||s.outcome)return;
    if(queued==null)s.hoop=center(level,x);else queued=center(level,x);
    update();
  }
  function drag(e){
    if(e.pointerId!==pointer)return;
    const box=field.getBoundingClientRect();
    move((e.clientX-box.left)/box.width);
  }
  field.addEventListener('pointerdown',e=>{
    if(pointer!=null||modal||s.outcome||e.button!==0||e.isPrimary===false)return;
    unlock();held='';pointer=e.pointerId;
    field.setPointerCapture(pointer);drag(e);
  });
  field.addEventListener('pointermove',drag);
  for(const type of ['pointerup','pointercancel','lostpointercapture']){
    field.addEventListener(type,e=>{
      if(pointer!==e.pointerId)return;
      pointer=null;
      if(type!=='pointerup'&&phase==='play'&&!modal&&!s.outcome)open('pause');
    });
  }
  $('main').onclick=go;
  $('queue').onclick=stageNext;
  $('help').onclick=()=>open('how');
  $('select').onclick=()=>open('select');
  $('pause').onclick=()=>open('pause');
  $('sound').onclick=()=>{sound=!sound;if(sound){unlock();fx('tap')}else audio?.suspend().catch(()=>{});hud();save('sound')};
  function sign(key){return key==='ArrowLeft'||key==='KeyA'?-1:1}
  window.addEventListener('keydown',e=>{
    if(e.metaKey||e.altKey||e.ctrlKey||e.isComposing)return;
    if(e.code==='Escape'&&!e.repeat){
      if(modal&&modal!=='result')dismiss();
      else if(!modal&&!s.outcome)open('pause');
      return;
    }
    if(modal||s.outcome)return;
    if(e.code==='Enter'&&e.target===field&&canQueue()){
      e.preventDefault();if(!e.repeat)stageNext();return;
    }
    if(['Space','KeyP'].includes(e.code)&&!(e.code==='Space'&&e.target.closest('a,button'))){
      e.preventDefault();
      if(!e.repeat){if(phase==='ready')go();else open('pause')}
      return;
    }
    if(!['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code))return;
    e.preventDefault();
    if(e.repeat||duo&&e.code.startsWith('Arrow')!==!!(s.jumps%2))return;
    if(e.target!==field)field.focus({preventScroll:true});
    unlock();held=e.code;keyTime=0;
    move((queued??s.hoop)+sign(held)*level.half/3);
  });
  window.addEventListener('keyup',e=>{if(e.code===held)held=''});
  function suspend(){
    if(!connected)return;
    stopInput();
    if(phase==='play'&&!modal)open('pause');
    save();lastFrame=0;
    if(document.hidden){
      cancelAnimationFrame(handle);handle=0;
      audio?.suspend().catch(()=>{});
    }
  }
  document.addEventListener('freeze',suspend);
  document.addEventListener('resume',()=>{lastFrame=0;update()});
  window.addEventListener('pagehide',suspend);
  window.addEventListener('blur',suspend);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)suspend();
    else{lastFrame=0;update()}
  });
  window.addEventListener('pageshow',()=>{lastFrame=0;update()});
  window.addEventListener('boopland:languagechange',()=>{
    if(!connected)return;
    hud();if(modal)open(modal,true);update();
  });
  let wide=window.innerWidth>window.innerHeight;
  new ResizeObserver(()=>{
    if(!connected)return;
    const isWide=window.innerWidth>window.innerHeight;
    if(isWide!==wide){wide=isWide;suspend()}
    HoopArt.resize();update();
  }).observe(field);
  function frame(stamp){
    handle=0;
    if(!connected||document.hidden)return;
    let dt=lastFrame?Math.max(0,(stamp-lastFrame)/1000):0;
    lastFrame=stamp;
    if(dt>.4&&phase==='play'&&!modal){open('pause');dt=0}
    dt=Math.min(.125,dt);
    if(!modal){
      if(held){
        keyTime+=dt;
        if(keyTime>.14)move((queued??s.hoop)+sign(held)*dt*.7);
      }
      if(countdown>0)countdown=Math.max(0,countdown-dt*1.65);
      else if(phase==='play'){
        const beforeScore=s.score,beforeJumps=s.jumps;
        advance(level,s,dt,event);
        if(beforeScore!==s.score||beforeJumps!==s.jumps||s.outcome)dirty=true;
      }
      if(phase==='over'&&settle>0){
        settle-=dt;
        if(settle<=0)open('result');
      }
    }
    if(dirty)hud();
    HoopArt.draw(level,s,modal?0:dt,phase==='ready',countdown,queued);
    if(!modal&&!handle&&(phase!=='ready'||held||!reduced.matches))handle=requestAnimationFrame(frame);
  }
  const ready=HoopArt.ready.then(()=>{
    load();connected=true;hud();HoopArt.resize();update();
    document.addEventListener('click',e=>{
      if(e.target.closest('button')&&sound)unlock();
    },true);
  });
  window.BooplandLoader?.waitFor(ready);
})();
