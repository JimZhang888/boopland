(() => {
  'use strict';
  const localProgress = window.BooplandProgress({
    merge(next, other) {
      levels.forEach((_,i) => {
        const old=other.records?.[i], r=next.records[i];
        if (!legalTime(old?.time) || !old.time) return;
        next.records[i]={time:Math.min(r?.time??Infinity,old.time),all:!!r?.all||old.all===true,gold:!!r?.gold||old.gold===true};
      });
    }
  });
  const {levels,position,pace,joined,distance}=UmbrellaStreet;
  const {paint,fabrics}=RainInk;
  const $=id=>document.getElementById(id);
  const t=(key,values)=>BooplandI18n.t('umbrella-hitch.'+key,values);
  function put(el,value){if(el.textContent!==value)el.textContent=value}
  function node(parent,tag,txt,cls){
    const el=document.createElement(tag);
    if(txt!=null)el.textContent=txt;
    if(cls)el.className=cls;
    parent.appendChild(el);
    return el;
  }
  function icon(parent,name,k=1){
    const canvas=node(parent,'canvas');canvas.width=136;canvas.height=112;
    canvas.setAttribute('aria-hidden','true');
    const c=canvas.getContext('2d');
    if(name==='shop'||name==='cheese')paint(c,name,68,96,k*1.13);
    else if(name==='cookie')paint(c,name,68,55,k*1.5);
    else if(name==='m1')paint(c,name,78,92,k);
    else paint(c,name,68,49,k*.81);
  }
  const key='boopland-umbrella-hitch-v1', feed=window.BooplandFeed;
  let store,progress={index:0,part:0,bank:0,cookies:0,records:[]},temporary=!!feed;
  const legalTime=v=>Number.isFinite(v)&&v>=0&&v<86400;
  const inside=(n,a)=>Number.isInteger(n)&&n>=0&&n<a.length;
  try{
    store=feed?.storage??localProgress;
    const data=JSON.parse(store.getItem(key));
    if(data&&Array.isArray(data.records)){
      progress.records=levels.map((l,i)=>{
        const r=data.records[i];
        return r&&legalTime(r.time)&&r.time>0?
          {time:r.time,all:r.all===true,gold:r.gold===true}:null;
      });
      if(inside(data.index,levels)&&inside(data.part,levels[data.index].streets)&&legalTime(data.bank)
        &&Number.isInteger(data.cookies)&&data.cookies>=0&&data.cookies<=data.part){
        const {index,part,bank,cookies}=data;
        Object.assign(progress,{index,part,bank,cookies});
      }
    }
  }catch{if(!store)temporary=true}
  function save(){
    try{store.setItem(key,JSON.stringify(progress));temporary=!!feed;}
    catch{temporary=true}
  }
  const medals=(r,l)=>r?1+Number(r.all)+Number(r.time<=l.par):0;
  const stars=(r,l)=>'★'.repeat(medals(r,l))+'☆'.repeat(3-medals(r,l));
  const area=i=>(i+1)+' · '+t('areas').split('|')[i];
  const seconds=n=>n.toFixed(2);
  let m,overlay='',under='',lastFrame=0,req=0,dirty=true;
  let actions=[],win,firstResult=false;
  let sprintId=null,held=null,startY=0,dragBrake=false,keyBrake=false;
  function clear(){
    sprintId=held=null;
    keyBrake=dragBrake=false;
    if(m){m.boost=m.brake=false;m.target=null}
    $('go').classList.remove('brake');
    $('go').classList.remove('fast');
    lastFrame=0;
  }
  function controls(){
    const rides=$('rides');rides.replaceChildren(); actions=[];
    for(let i=0;i<m.p.length;i++){
      const end=i===m.p.length-1;
      const btn=node(rides,'button');
      icon(btn,end?(m.final?'cheese':'shop'):'u'+i);
      node(btn,'span',end?'0':i+1);
      btn.style.setProperty('--edge',end?'#bd975a':fabrics[i][4]);
      btn.dataset.to=i;
      btn.setAttribute('aria-label',end?t(m.final?'goal':'shop'):t('ride',{n:i+1}));
      actions.push(btn);
    }
    put($('area'),area(m.index));
    const count=m.level.streets.length;
    put($('page'),count>1?(m.part+1)+'/'+count:'');
    $('page').hidden=count<2;
    $('scores').title=t('par',{t:m.level.par});
  }
  function veil(visible){
    $('veil').hidden=!visible;
    $('street').inert=$('actions').inert=visible;
  }
  function start(index,part=0,bank=0,cookies=0){
    veil(false);
    if(overlay||document.activeElement?.closest('button'))$('board').focus({preventScroll:true});
    clear();
    overlay=under='';
    $('pause').disabled=false;$('help').disabled=false;
    const level=levels[index],street=level.streets[part];
    const clocks=street.cars.map(()=>0);
    m={index,part,level,street,bank,cookies,clocks,final:part===level.streets.length-1,
      p:street.cars.map(c=>position(c,0)).concat(street.end),ride:0,elapsed:0,
      ready:true,boost:false,brake:false,got:false,target:null,jump:null,pop:null,miss:0};
    Object.assign(progress,{index,part,bank,cookies});
    save();controls();dirty=true;refresh();schedule();
  }
  function retry(){start(m.index,m.part,m.bank,m.cookies)}
  function run(){
    if(m.ready){
      m.ready=false;lastFrame=performance.now();schedule();
      if(!m.index)jump(1);
    }
  }
  function freeze(){
    if(!overlay&&!m.ready&&!m.arrived)openPanel('pause');
    clear();
  }
  function message(){
    const pos=m.p[m.ride];
    if(pos.warning)return ['danger','red'];
    if(m.ready&&!m.index)return ['first'];
    if(m.brake)return ['slow'];
    if(m.boost&&m.target==null)return ['slide'];
    if(m.target!=null)return ['wait'];
    if(m.miss>m.elapsed)return ['gap','red'];
    if(m.arrived)return [m.final?'won':'save'];
    if(joined(pos,m.street.end))return [m.final?'land':'save'];
    if(!m.index)return [m.ride===2?'land':m.ride===0?'first':'third'];
    if(!m.part&&m.index===1&&!m.ride)return ['fork'];
    if(!m.ride&&!m.part&&m.index===2)return ['warn'];
    if(m.ready&&!m.final)return ['save'];
    if(m.ready)return [m.index%2?'turn':'look'];
    if(m.ride&&m.index>=3&&!m.street.cars[m.ride].fold)return ['flip'];
    if(m.street.cars[m.ride].fold)return ['warn'];
    return [m.index===1&&m.ride===1?'land':m.ride?'turn':'look'];
  }
  function refresh(){
    const now=m.arrived?m.arrived.time:m.bank+m.elapsed;
    put($('time'),now.toFixed(1)+' / '+m.level.par+' s');
    $('time').classList.toggle('past',now>m.level.par);
    put($('total'),(m.cookies+(m.got?1:0))+'/'+m.level.streets.length);
    const [key,tone='']=message();
    put($('tip'),t(key));
    if($('tip').dataset.tone!==tone)$('tip').dataset.tone=tone;
    const slowing=m.brake&&!m.p[m.ride].warning;
    put($('go').querySelector('span'),t(m.ready?'go':slowing?'brake':'dash'));
    $('go').classList.toggle('brake',slowing);
    $('go').classList.toggle('fast',m.boost&&!m.brake&&!m.p[m.ride].warning);
    actions.forEach((btn,i)=>{
      btn.classList.toggle('here',m.ride===i);
      const canTurn=!m.ready&&m.ride===i&&!m.arrived&&!m.street.cars[i]?.fold;
      if(btn.classList.toggle('turn',canTurn)!==!!btn.dataset.currentLabel){
        btn.dataset.currentLabel=canTurn?'1':'';
        btn.setAttribute('aria-label',canTurn?t('reverse'):t('ride',{n:i+1}));
      }
      btn.classList.toggle('aim',m.target===i);
    });
    RainScene.render(m,m.ready?performance.now()/1000:m.elapsed);
    dirty=false;
  }
  function collect(){
    if(!m.got&&!m.arrived&&distance(m.p[m.ride],m.street.crumb)<=m.p[m.ride].r){
      m.got=true;m.pop={start:m.elapsed,at:m.street.crumb,cookie:true};
    }
  }
  function jump(dest){
    if(m.arrived||dest===m.ride||m.jump||!joined(m.p[m.ride],m.p[dest]))return false;
    m.jump={from:m.p[m.ride],start:m.elapsed};
    m.ride=dest;m.miss=0;
    m.target=null;held=null;
    m.pop={start:m.elapsed,at:m.p[dest]};
    if(dest===m.p.length-1){
      m.arrived={time:m.bank+m.elapsed};
      clear();
    }else collect();
    return true;
  }
  function finish(){
    const count=m.cookies+(m.got?1:0);
    const time=Number(m.arrived.time.toFixed(2));
    if(!m.final){
      start(m.index,m.part+1,time,count);
      return;
    }
    const old=progress.records[m.index],all=count===m.level.streets.length;
    firstResult=!old;
    win={time,count,gold:all&&time<=m.level.par};
    progress.records[m.index]={time:Math.min(time,old?.time??Infinity),
      all:all||!!old?.all,gold:win.gold||!!old?.gold};
    Object.assign(progress,{index:Math.min(levels.length-1,m.index+1),part:0,bank:0,cookies:0});
    save();openPanel('win');
  }
  // Integrate in small steps so a buffered hop cannot miss the first
  // contact between two rendered frames. Large stalls slow the game.
  function step(dt){
    m.elapsed+=dt;
    if(m.jump&&m.elapsed-m.jump.start>=.235)m.jump=null;
    if(m.arrived){
      if(m.elapsed+m.bank-m.arrived.time>.48)finish();
      return;
    }
    m.street.cars.forEach((car,i)=>{
      m.clocks[i]+=dt*pace(m.p[i],m.boost&&i===m.ride,m.brake&&i===m.ride);
      m.p[i]=position(car,m.clocks[i]);
    });
    collect();
    if(m.target!=null)jump(m.target);
    if(m.p[m.ride].r===0)openPanel('loss');
  }
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  still.addEventListener?.('change',()=>{dirty=true;schedule()});
  let idleDraw=0;
  function tick(ts){
    req=0;
    if(document.hidden||overlay)return;
    if(!m.ready){
      let dt=Math.max(0,Math.min((ts-(lastFrame||ts))/1000,.12));
      lastFrame=ts;
      while(dt>.000001&&!overlay&&!m.ready){
        const slice=Math.min(dt,1/120);
        step(slice);dt-=slice;
      }
      dirty=true;
    }
    if(dirty||ts-idleDraw>50){refresh();idleDraw=ts}
    if(!m.ready||!still.matches)schedule();
  }
  function schedule(){
    if(!req&&!overlay&&!document.hidden)req=requestAnimationFrame(tick);
  }
  function press(dest,id){
    if(overlay||m.arrived)return;
    if(m.ready&&!m.index&&dest!==1&&dest!==-2&&dest!==-1){
      $('tip').animate?.([{opacity:.3},{opacity:1}],{duration:260});
      return;
    }
    const wasReady=m.ready;
    run();
    if(dest===-2){
      if(sprintId!==null)return;
      sprintId=id;m.boost=true;
    }else if(dest>=0&&dest!==m.ride&&m.p[dest]){
      if(!jump(dest)){
        held=id;
        m.target=dest;
        m.miss=m.elapsed+1;
      }
    }else if(!wasReady&&dest===m.ride&&!m.jump){
      const car=m.street.cars[dest];
      // Reflect time around the nearest end without shifting the footprint.
      if(!car.fold && (m.turned==null||m.elapsed-m.turned>.32)){
        m.clocks[dest]=(4-m.p[dest].phase-car.phase)%2*car.seconds;
        m.p[dest]=position(car,m.clocks[dest]);
        m.turned=m.elapsed;
        m.pop={start:m.elapsed,at:m.p[dest]};
      }
    }
    dirty=true;refresh();
  }
  function release(id){
    if(held===id){held=null;m.target=null}
    if(sprintId===id){sprintId=null;m.boost=dragBrake=false}
    if(id==='KeyB')keyBrake=false;
    m.brake=dragBrake||keyBrake;
    dirty=true;
  }
  function down(e){
    if(e.button!==0||overlay||m.arrived)return;
    const btn=e.target.closest('button');
    const dest=btn?btn.id==='go'?-2:Number(btn.dataset.to):RainScene.hit(m,e.clientX,e.clientY);
    if(!Number.isInteger(dest))return;
    e.preventDefault();
    if(e.currentTarget===$('actions')&&!btn)return;
    e.currentTarget.setPointerCapture(e.pointerId);
    if(dest===-2&&sprintId===null)startY=e.clientY;
    press(dest,e.pointerId);
  }
  for(let el of [$('board'),$('actions')]){
    el.addEventListener('pointerdown',down);
    el.addEventListener('lostpointercapture',e=>release(e.pointerId));
    el.addEventListener('contextmenu',e=>e.preventDefault());
  }
  // Separate thresholds allow a steady brake on a small touch screen.
  $('actions').addEventListener('pointermove',e=>{
    if(sprintId!==e.pointerId||overlay)return;
    dragBrake=startY-e.clientY>(dragBrake?16:32);
    m.brake=dragBrake||keyBrake;
  });
  $('actions').addEventListener('click',e=>{
    const btn=e.target.closest('button');
    if(btn&&!e.detail){press(btn.id==='go'?-2:Number(btn.dataset.to),'click');release('click')}
  });
  for(let ev of ['pointerup','pointercancel'])window.addEventListener(ev,e=>release(e.pointerId));
  function vignette(type){
    const c=$('vignette').getContext('2d');
    c.clearRect(0,0,470,172);$('vignette').hidden=type==='map'||type==='help';
    const happy=type==='win';
    c.fillStyle='#d6dcc2';c.beginPath();c.ellipse(235,138,164,19,0,0,Math.PI*2);c.fill();
    if(happy){
      paint(c,'m1',173,130,1.72);
      paint(c,'cheese',329,138,1.5);
    }else{
      if(type==='loss'){
        paint(c,'u'+m.ride,146,55,.4,false,3.2,-.28);
        c.lineWidth=5;c.strokeStyle='#a75438';c.lineCap='round';
        c.beginPath();c.moveTo(210,28);c.lineTo(231,50);c.moveTo(232,28);c.lineTo(210,50);c.stroke();
      }else paint(c,'u0',186,53,1.23);
      paint(c,type==='loss'?'m2':'m0',280,145,1.33);
    }
  }
  function options(label,fn,primary=false){
    const btn=node($('options'),'button',t(label),primary?'green':'');
    btn.onclick=fn;
  }
  function openPanel(next){
    if(next==='map'&&overlay&&overlay!=='map')under=overlay;
    else if(next!=='map')under='';
    overlay=next;clear();drawPanel();
    $('card').focus({preventScroll:true});
  }
  function close(){
    if(!overlay)return;
    if(under){openPanel(under);return}
    if(['win','loss'].includes(overlay))return;
    veil(false);overlay='';
    $('board').focus({preventScroll:true});
    $('pause').disabled=false;$('help').disabled=false;
    lastFrame=0;dirty=true;schedule();
  }
  function drawPanel(){
    const el=$('details');
    el.replaceChildren();$('options').replaceChildren();
    $('card').dataset.mode=overlay;
    veil(true);$('close').hidden=['win','loss'].includes(overlay);
    $('pause').disabled=$('close').hidden;
    $('help').disabled=['loss','win','map'].includes(overlay);
    const r=progress.records[m.index];
    function note(){if(temporary)node(el,'p',feed?.saveNote||t('temp'),'note')}
    function result(){
      const b=node(el,'p',null,'best');
      icon(b,'cookie');node(b,'span',win.count+'/'+m.level.streets.length+'   ·   '+seconds(win.time)+' s');
      node(el,'p',t('record',{t:seconds(r.time)})+'   ·   '+t('par',{t:m.level.par}));
      node(el,'p',stars(r,m.level)+'   '+(win.gold?t('gilded'):t('medals')));
      if(!win.gold)node(el,'p',t('gold'),'note');
    }
    let heading=t(overlay);
    vignette(overlay);
    if(overlay==='map'){
      const grid=node(el,'div',null,'grid');
      levels.forEach((l,i)=>{
        const rec=progress.records[i];
        const btn=node(grid,'button',String(i+1),(rec?.gold?'gold':rec?'done':'')+(i===m.index?' chosen':''));
        node(btn,'span',stars(rec,l));
        btn.title=area(i)+' · '+t('par',{t:l.par})+(rec?' · '+t('record',{t:seconds(rec.time)}):'');
        btn.setAttribute('aria-label',btn.title);
        btn.onclick=()=>start(i);
      });
      node(el,'p',t('medals'),'note');node(el,'p',t('gold'),'note');note();
      options('close',close,true);
    }else if(overlay==='win'){
      heading=t(firstResult&&levels.every((l,i)=>progress.records[i])?'all':'won');
      result();note();
      options('again',()=>start(m.index));
      if(m.index<levels.length-1)options('next',()=>start(m.index+1),true);
      else options('map',()=>openPanel('map'),true);
    }else if(overlay==='loss'){
      heading=t('closed');node(el,'p',t('advice'));
      if(m.part)options('again',()=>start(m.index));
      options('retry',retry,true);
    }else if(overlay==='help'){
      ['u1','m1','u0','cookie'].forEach((name,i)=>{
        const p=node(el,'p',null,'step');icon(p,name);node(p,'span',t('how'+(i+1)));
      });
      note();
      node(el,'p',t('slide')+' · B','note');
      node(el,'p',t('flip'),'note');
      node(el,'p',t('keys'),'note');
      options('resume',close,true);
    }else{
      node(el,'p',area(m.index)+'   ·   '+t('par',{t:m.level.par}));
      if(r)node(el,'p',t('record',{t:seconds(r.time)})+'   '+stars(r,m.level));
      note();
      options('again',()=>start(m.index));options('resume',close,true);
    }
    put($('caption'),heading);
    $('card').scrollTop=0;
  }
  $('map').onclick=()=>overlay==='map'?close():openPanel('map');
  $('help').onclick=()=>{if(overlay==='help')close();else if(!overlay)openPanel('help')};
  $('pause').onclick=()=>overlay?close():openPanel('pause');
  $('restart').onclick=retry;
  $('close').onclick=close;
  window.addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey||e.repeat)return;
    const k=e.code;
    if(k==='Escape'||k==='KeyP'){overlay?close():openPanel('pause');return}
    if(k==='KeyR'){retry();return}
    if(k==='Enter'&&!e.target.closest('button,a')){
      e.preventDefault();
      if(overlay)$('options').querySelector('.green')?.click();
      else run();
      return;
    }
    if(overlay)return;
    if(k==='KeyB'&&!m.arrived){
      e.preventDefault();run();keyBrake=m.brake=true;
    }
    if(k==='Space'){
      if(e.target.closest('button,a')&&e.target.matches(':focus-visible'))return;
      e.preventDefault();press(-2,k);
    }
    if(/^(Digit|Numpad)[0-5]$/.test(k)){
      const n=Number(k.at(-1));e.preventDefault();
      if(n<m.p.length)press(n?n-1:m.p.length-1,k);
    }
  });
  window.addEventListener('keyup',e=>release(e.code));
  window.addEventListener('blur',freeze);
  function resize(){
    document.querySelector('main').style.setProperty('--top',document.querySelector('header').getBoundingClientRect().bottom+'px');
    RainScene.size();dirty=true;refresh();
  }
  window.addEventListener('pagehide',freeze);
  window.addEventListener('pageshow',()=>{resize();schedule()});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)freeze();
    else{lastFrame=0;schedule()}
  });
  window.addEventListener('boopland:languagechange',()=>{
    clear();controls();refresh();
    if(overlay){
      const card=$('card'),index=Array.from(card.querySelectorAll('button')).indexOf(document.activeElement);
      const scroll=card.scrollTop;
      drawPanel();
      card.scrollTop=scroll;
      if(index>=0){
        const target=card.querySelectorAll('button')[index];
        target?.focus({preventScroll:true});
        target?.scrollIntoView({block:'nearest',behavior:'instant'});
      }
    }
    resize();
  });
  RainInk.prepare();RainScene.grain();
  paint($('treat').getContext('2d'),'cookie',36,38,1.26);
  start(feed?.pick(levels.length)??progress.index,progress.part,progress.bank,progress.cookies);
  resize();
  new ResizeObserver(resize).observe($('street'));
})();
