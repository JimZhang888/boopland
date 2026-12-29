(() => {
  'use strict';
  const {orders,fresh,restore,step,lean,move,STEP,clamp}=ConePhysics;
  const art=ConeArt;
  const $=id=>document.getElementById(id);
  const t=(key,values)=>BooplandI18n.t('wobble-cone.'+key,values);
  const label=(el,str)=>{el.setAttribute('aria-label',str);el.title=str};
  const game=$('game'), shade=$('shade');
  const key='boopland:wobble-cone:v1';
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const tabSave = window.BooplandFeed?.storage ?? window.BooplandProgress({
    scores:{stars:'max'},
    merge(next, other, before) {
      if (Number.isSafeInteger(other.best)) next.best = Math.max(next.best, other.best);
      const run = ['slow','endless','level','round'];
      if (run.every(k => JSON.stringify(next[k]) === JSON.stringify(before[k])))
        for (const k of run) next[k] = other[k];
    }
  });
  let storage,badStore=false;
  let data={level:0,stars:orders.map(()=>0),best:0,slow:false,endless:false,sound:true};
  let saved;
  try{
    storage=tabSave;
    const prev=JSON.parse(storage.getItem(key));
    if(prev&&typeof prev==='object'){
      if(Number.isInteger(prev.level)&&orders[prev.level])data.level=prev.level;
      if(Array.isArray(prev.stars))data.stars=data.stars.map((v,i)=>[1,2,3].includes(prev.stars[i])?prev.stars[i]:0);
      if(Number.isSafeInteger(prev.best)&&prev.best>0)data.best=prev.best;
      for(const k of ['slow','endless','sound'])if(typeof prev[k]==='boolean')data[k]=prev[k];
      saved=restore(prev.round);
    }
  }catch{badStore=!storage}
  const pick=window.BooplandFeed?.pick(orders.length)??data.level;
  let s=saved||fresh(pick,data.endless,data.slow);
  let active=false,panel='',pending,frame=0,last=0,lag=0,time=0,grace=0;
  const panelHistory=[];
  let pointer=null, grip=null, held=0,keyboard=0,context,status='';
  const playing=()=>['fall','hold','serve'].includes(s.phase);
  const turning=()=>['spill','cherry'].includes(s.phase);
  const finished=()=>['lost','win'].includes(s.phase);
  const orderName=(i=s.level)=>t('order',{n:String(i+1).padStart(2,'0')});
  function save(){
    data.endless=s.endless;data.slow=s.slow;
    data.level=(s.phase==='cherry'||s.phase==='win')&&!s.slow&&s.level+1<orders.length?s.level+1:s.level;
    try{
      storage.setItem(key,JSON.stringify({...data,round:playing()?s:null}));
      badStore=false;
    }catch{badStore=true}
  }

  // Short synthesized effects, unlocked only by a player gesture.
  function unlock(){
    if(!data.sound)return;
    try{
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(Audio&&!context)context=new Audio();
      if(context?.state==='suspended')context.resume().catch(()=>{});
    }catch{}
  }
  function sound(kind){
    if(!data.sound||!context||context.state!=='running'||document.hidden)return;
    const tones={perfect:[550,1100,.16],catch:[410,710,.13],bump:[181,71,.13],
      miss:[340,121,.31],tip:[290,68,.45],wrong:[330,142,.24],
      cherry:[620,955,.32],click:[520,610,.065]};
    const note=tones[kind];
    if(!note)return;
    const [from,to,len]=note, now=context.currentTime;
    const o=context.createOscillator(),g=context.createGain();
    o.type=kind==='bump'?'triangle':'sine';
    o.frequency.setValueAtTime(from,now);
    o.frequency.exponentialRampToValueAtTime(to,now+len);
    g.gain.setValueAtTime(.0001,now);
    g.gain.exponentialRampToValueAtTime(.075,now+.011);
    g.gain.exponentialRampToValueAtTime(.0001,now+len);
    o.connect(g);g.connect(context.destination);
    o.start(now);o.stop(now+len+.01);
  }
  function setHint(){
    let str;
    const warning=s.danger>=.76&&playing();
    if(s.phase==='ready')str=s.endless?t('climb'):t('ready',{n:orders[s.level].lanes.length});
    else if(s.phase==='spill'||s.phase==='lost')str=t(s.reason);
    else if(warning)str=t(lean(s)<0?'easeL':'easeR');
    else if(s.phase==='win'||s.phase==='cherry')str=t('served');
    else if(s.phase==='hold'||s.phase==='serve'&&Math.abs(s.x-orders[s.level].plate)<=26)str=t('steady');
    else if(s.phase==='serve')str=t(s.mark<orders[s.level].bumps.length?'bumps':'serve');
    else if(s.flash>.13)str=t(s.strength===1?'perfect':'catch');
    else str=s.extra?t('choose',{f:t('f'+s.flavour)}):t('fall');
    if(status!==str){
      status=str;
      $('hint').textContent=str;
      $('hint').parentNode.classList.toggle('danger',warning||s.phase==='spill');
    }
    $('balance').style.visibility=playing()&&s.k?'visible':'hidden';
    $('balance').firstElementChild.style.left=(50+Math.sign(lean(s))*Math.min(1,s.danger)*49)+'%';
  }
  function sync(){
    $('orders').querySelector('span').textContent=s.endless?t('best',{n:data.best}):orderName();
    label($('orders'),t('orders'));
    label($('audio'),t(data.sound?'soundOff':'soundOn'));
    $('audio').querySelector('use').setAttribute('href',data.sound?'#i-sound':'#i-mute');
    $('audio').setAttribute('aria-pressed',data.sound);
    $('slow').setAttribute('aria-pressed',s.slow);
    label($('slow'),s.slow?t('normal'):t('slow'));
    $('endless').setAttribute('aria-pressed',s.endless);
    label($('endless'),s.endless?t('orders'):t('endless'));
    $('endless').querySelector('span').textContent=s.endless?t('orders'):t('endless');
    const total=orders[s.level].lanes.length;
    $('count').textContent=s.endless?String(s.k):s.k+' / '+total;
    label($('recipe'),s.endless?t('best',{n:data.best}):orders[s.level].flavours.map(i=>t('f'+i)).join(' · '));
    if(active)art.recipe(s);
    setHint();
  }
  function clearInput(){
    held=keyboard=0;
    if(pointer!==null && game.hasPointerCapture(pointer))game.releasePointerCapture(pointer);
    pointer=grip=null;
    $('left').classList.remove('down');$('right').classList.remove('down');
  }
  function stop(){
    if(frame)cancelAnimationFrame(frame);
    frame=last=lag=0;clearInput();
  }
  function refresh(){
    if(!active)return;
    art.draw(s,time,held||keyboard);
    setHint();
    if(!panel&&!document.hidden&&!frame&&!finished()&&(playing()||turning()||!reduced.matches))frame=requestAnimationFrame(tick);
  }
  function event(){
    sound(s.event);
    if(s.event==='catch'||s.event==='perfect'){
      if(s.endless&&!s.slow)data.best=Math.max(data.best,s.k);
      art.scatter(s);sync();save();
    }else if(s.event==='cherry'){
      if(!s.slow)data.stars[s.level]=Math.max(data.stars[s.level],rating());
      art.scatter(s);clearInput();save();
    }else if(s.event==='win'||s.event==='lost'){
      save();open(s.phase);
    }else if(s.phase==='spill'){clearInput();save()}
  }
  function tick(now){
    frame=0;
    if(panel||document.hidden)return;
    const dt=last?clamp((now-last)*.001,0,.22):0;
    last=now;time+=dt;
    if(grace>0)grace-=dt;
    else if(playing()||turning()){
      lag+=dt;
      while(lag>=STEP&&!panel){
        lag-=STEP;
        step(s,held||keyboard);
        if(s.event)event();
      }
    }
    refresh();
  }
  function reset(level=s.level,endless=s.endless,slow=s.slow){
    stop();art.clear();s=fresh(level,endless,slow);
    grace=0;close();sync();save();refresh();
  }
  function rating(){
    return 1+Number(s.clean===s.k)+Number(s.calm);
  }
  function initInput(x){
    const start=s.phase==='ready';
    grace=0;move(s,x);if(start)save();
    if(!frame)refresh();
  }
  function currentX(e){
    const box=game.getBoundingClientRect();
    return (e.clientX-box.left)/box.width*400;
  }
  const steering=e=>grip ? grip.base+(currentX(e)-grip.start)*.55 : currentX(e);
  const accepts=()=>active&&!panel&&(playing()||s.phase==='ready')&&!document.hidden;
  game.addEventListener('pointerdown',e=>{
    if(!accepts()||!e.isPrimary||e.button!==0||pointer!==null)return;
    e.preventDefault();
    keyboard=held=0;
    pointer=e.pointerId;game.setPointerCapture(pointer);
    game.focus({preventScroll:true});
    const start=currentX(e),box=game.getBoundingClientRect();
    grip=s.k>=2&&Math.abs(start-s.x)<=32&&e.clientY>=box.bottom-box.height*.21
      ?{start,base:s.x}:null;
    initInput(steering(e));
  });
  game.addEventListener('pointermove',e=>{
    if(pointer===e.pointerId&&accepts())move(s,steering(e));
  });
  function release(e){
    if(e.pointerId!==pointer)return;
    if(e.type==='pointerup'&&accepts())move(s,steering(e));
    pointer=grip=null;
  }
  for(const k of ['pointerup','pointercancel','lostpointercapture'])game.addEventListener(k,release);
  game.addEventListener('contextmenu',e=>e.preventDefault());
  for(const dir of [-1,1]){
    const el=$(dir<0?'left':'right');
    el.addEventListener('pointerdown',e=>{
      if(!accepts()||e.button!==0||!e.isPrimary||pointer!==null)return;
      el.setPointerCapture(e.pointerId);held=dir;
      initInput(s.x+dir*10);el.classList.add('down');
    });
    for(const type of ['lostpointercapture','pointerup','pointercancel'])el.addEventListener(type,()=>{
      if(held===dir)held=0;
      el.classList.remove('down');
    });
    el.addEventListener('click',e=>{if(!e.detail&&accepts())initInput(s.x+dir*20)});
  }

  // Panel buttons are rebuilt when language or view changes, never per frame.
  function paragraph(str,cls=''){
    const el=document.createElement('p');el.textContent=str;el.className=cls;
    $('body').append(el);return el;
  }
  function action(id,txt,fn,primary=false){
    const el=document.createElement('button');
    el.id=id;el.textContent=txt;
    if(primary)el.className='primary';
    el.onclick=fn;$('actions').append(el);
  }
  function exitPanel(){
    if(panelHistory.length){panel=panelHistory.pop();drawPanel();return}
    if(finished()){panel=s.phase;drawPanel();return}
    close();
  }
  function close(){
    panelHistory.length=0;panel='';shade.hidden=true;
    $('sheet').inert=false;document.querySelector('.tools').inert=false;
    if(playing())grace=.55;
    last=lag=0;
    if(active){game.focus({preventScroll:true});refresh()}
  }
  function choose(level,endless,slow,title){
    if(!playing()){reset(level,endless,slow);return}
    pending={level,endless,slow,title};open('confirm');
  }
  function drawPanel(){
    const body=$('body'),actions=$('actions');
    body.replaceChildren();actions.replaceChildren();$('card').scrollTop=0;
    const el=$('badge'),hasBadge=['win','lost','help','pause','saved'].includes(panel);
    el.hidden=!hasBadge;
    if(hasBadge)art.badge(el,panel,s);
    let heading=panel;
    $('close').hidden=panel==='win'||panel==='lost';
    if(panel==='orders'){
      paragraph(t('rating'),'muted');
      const list=document.createElement('div');list.className='choices';body.append(list);
      orders.forEach((row,i)=>{
        const el=document.createElement('button');
        el.className='choice'+(s.level===i&&!s.endless?' chosen':'');
        el.dataset.level=i+1;
        el.textContent=String(i+1).padStart(2,'0');
        const cv=document.createElement('canvas');cv.width=141;cv.height=45;
        art.stars(cv,data.stars[i]);el.append(cv);
        label(el,orderName(i)+' · '+data.stars[i]+'/3 · '+row.flavours.map(v=>t('f'+v)).join(', '));
        el.onclick=()=>choose(i,false,s.slow,'order');list.append(el);
      });
      paragraph(t('best',{n:data.best}),'muted');
      action('marathon',t('endless'),()=>choose(s.level,true,s.slow,'endless'));
      action('return',t('close'),exitPanel,true);
    }else if(panel==='help'){
      for(let i=1;i<=3;i++)paragraph(t('how'+i),'explain').dataset.num=i;
      paragraph(t('fine'),'explain').dataset.num=4;
      paragraph(t('practice'),'muted');
      action('return',t('close'),exitPanel,true);
    }else if(panel==='confirm'){
      paragraph(t('change'));
      action('cancel',t('cancel'),exitPanel);
      action('confirm',pending.title==='order'?orderName(pending.level):t(pending.title),
        ()=>reset(pending.level,pending.endless,pending.slow),true);
    }else if(panel==='pause'||panel==='saved'){
      paragraph((s.endless?t('endless'):orderName())+' · '+t('score',{n:s.k,c:s.clean}));
      if(s.endless)paragraph(t('best',{n:data.best}));
      if(s.slow)paragraph(t('practice'),'muted');
      if(badStore||window.BooplandFeed)paragraph(window.BooplandFeed?.saveNote||t('offline'),'muted');
      action('select',t('orders'),()=>open('orders'));
      action('retry',t('again'),()=>reset());
      action('resume',t('resume'),close,true);
    }else{
      if(panel==='win'){
        if(data.stars.every(n=>n)&&s.level===orders.length-1)heading='done';
        if(!s.slow){
          const cv=document.createElement('canvas');cv.id='stars';cv.width=417;cv.height=129;
          label(cv,rating()+'/3');art.stars(cv,rating());body.append(cv);
        }
      }else{
        heading=s.reason;
        const msg=s.reason==='tip'?'tipHint':s.reason==='wrong'?'choose':s.side<0?'missL':'missR';
        paragraph(t(msg,{f:t('f'+s.flavour)}));
      }
      paragraph(t('score',{n:s.k,c:s.clean}));
      if(s.endless){
        paragraph(t('best',{n:data.best})+' · '+t('record',{n:s.bestStreak}),'muted');
      }
      if(s.slow)paragraph(t('practice'),'muted');
      else if(panel==='win'&&rating()<3)paragraph(t('rating'),'muted');
      if(badStore||window.BooplandFeed)paragraph(window.BooplandFeed?.saveNote||t('offline'),'muted');
      action('select',t('orders'),()=>open('orders'));
      if(panel==='lost'||s.slow)action('practice',t(s.slow?'normal':'slow'),()=>reset(s.level,s.endless,!s.slow));
      action('retry',t('again'),()=>reset(),panel==='lost');
      if(panel==='win'){
        const last=s.level===orders.length-1;
        action('next',t(last?'endless':'next'),()=>reset(last?s.level:s.level+1,last),true);
      }
    }
    $('heading').textContent=t(heading);
    const primary=actions.querySelector('.primary');
    primary?.focus({preventScroll:true});
  }
  function open(name){
    if(panel&&panel!==name)panelHistory.push(panel);
    stop();panel=name;
    if(playing()&&!panelHistory.length)save();
    shade.hidden=false;
    $('sheet').inert=true;document.querySelector('.tools').inert=true;
    drawPanel();
  }
  $('close').onclick=exitPanel;
  $('orders').onclick=()=>{if(!turning())open('orders')};
  $('endless').onclick=()=>{
    if(turning())return;
    if(s.endless)open('orders');else choose(s.level,true,s.slow,'endless');
  };
  $('reset').onclick=()=>{if(!turning())choose(s.level,s.endless,s.slow,'again')};
  $('slow').onclick=()=>{if(!turning())choose(s.level,s.endless,!s.slow,s.slow?'normal':'slow')};
  $('pause').onclick=()=>{if(!turning())open('pause')};
  $('help').onclick=()=>{
    if(turning())return;
    if(panel==='help')exitPanel();
    else open('help');
  };
  $('audio').onclick=()=>{
    data.sound=!data.sound;unlock();sound('click');sync();save();
    if(!data.sound)context?.suspend().catch(()=>{});
  };
  window.addEventListener('pointerdown',()=>{game.classList.remove('key');unlock()},{passive:true});
  window.addEventListener('keydown',e=>{
    if(e.key==='Tab')game.classList.add('key');
    if(!active||e.ctrlKey||e.altKey||e.metaKey)return;
    const dir=e.key==='ArrowLeft'||e.code==='KeyA'?-1:e.key==='ArrowRight'||e.code==='KeyD'?1:0;
    if(!e.repeat)unlock();
    if(e.repeat&&(e.key==='Enter'||e.key===' ')){e.preventDefault();return}
    if(e.key==='Escape'||e.code==='KeyP'){
      if(e.repeat||turning())return;
      if(panel){if(!finished()||panel!==s.phase)exitPanel()}
      else open('pause');
      e.preventDefault();return;
    }
    if(panel)return;
    if(dir&&accepts()){
      e.preventDefault();
      if(!e.repeat&&pointer===null){
        keyboard=dir;initInput(s.x+dir*10);
        $(dir<0?'left':'right').classList.add('down');
      }
    }else if(!e.repeat&&e.code==='KeyR')$('reset').click();
    else if((e.code==='Space'||e.key==='Enter')&&[game,document.body].includes(e.target)&&!e.repeat){
      e.preventDefault();if(s.phase==='ready')initInput(s.x);else if(playing())open('pause');
    }
  });
  window.addEventListener('keyup',e=>{
    const dir=e.key==='ArrowLeft'||e.code==='KeyA'?-1:e.key==='ArrowRight'||e.code==='KeyD'?1:0;
    if(dir){if(keyboard===dir)keyboard=0;$(dir<0?'left':'right').classList.remove('down')}
  });
  function suspend(){
    if(!active)return;
    stop();
    if(playing()&&!panel)open('pause');
    context?.suspend().catch(()=>{});
  }
  window.addEventListener('pagehide',suspend);
  window.addEventListener('blur',suspend);
  document.addEventListener('visibilitychange',()=>document.hidden?suspend():refresh());
  window.addEventListener('pageshow',()=>{if(active)refresh()});
  window.addEventListener('focus',()=>{if(active)refresh()});
  window.addEventListener('boopland:languagechange',()=>{
    if(!active)return;
    sync();if(panel)drawPanel();refresh();
  });
  function resize(){
    if(!active)return;
    art.fit();art.recipe(s);refresh();
  }
  const init=art.ready.then(()=>{
    active=true;art.fit();sync();save();
    if(saved)open('saved');
    refresh();
    new ResizeObserver(resize).observe(game);
    window.addEventListener('resize',resize);
  });
  window.BooplandLoader?.waitFor(init);
})();
