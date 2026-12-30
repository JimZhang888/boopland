(() => {
  'use strict';
  const $=id=>document.getElementById(id), tr=BooplandI18n.t, F=MailFlight, view=MailView($('world'));
  const key='boopland:glider-mail:v1', reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const feed=window.BooplandFeed, number=n=>String(n+1).padStart(2,'0');
  if(!window.BooplandProgress)return;
  const localProgress=window.BooplandProgress({
    merge(next,other,before){
      if(typeof other.silent==='boolean'&&before.silent===next.silent)next.silent=other.silent;
      for(const {id} of F.levels){
        const prior=readRecord(other.records?.[id]);
        if(!prior)continue;
        const here=next.records[id]??={stars:0};
        here.stars=Math.max(here.stars,prior.stars);
        // Keep the ghost with its own flight time, independently of stars.
        if(prior.best&&(!here.best||prior.best<here.best)){
          here.best=prior.best;
          if(prior.trace)here.trace=prior.trace;
          else delete here.trace;
        }else if(prior.trace&&prior.best===here.best&&!here.trace)here.trace=prior.trace;
      }
    }
  });
  function readRecord(r){
    if(!r||typeof r!=='object'||Array.isArray(r))return;
    const item={stars:Number.isInteger(r.stars)?F.clamp(r.stars,0,3):0};
    if(Number.isFinite(r.best)&&r.best>0&&r.best<100){
      item.best=r.best;
      if(Array.isArray(r.trace)&&r.trace.length<2500&&r.trace.length%4===0&&r.trace.every(n=>Number.isSafeInteger(n)&&Math.abs(n)<10000))item.trace=r.trace;
    }
    return item;
  }
  let store,temporary=false;
  const save={id:0,race:false,silent:false,records:{}};
  try {
    store=feed?.storage??localProgress;
    const data=JSON.parse(store.getItem(key));
    if(data&&typeof data==='object'){
      if(Number.isInteger(data.id)&&F.levels[data.id])save.id=data.id;
      save.race=data.race===true;save.silent=data.silent===true;
      for(const level of F.levels){
        const item=readRecord(data.records?.[level.id]);
        if(item)save.records[level.id]=item;
      }
    }
  }catch{temporary=true}
  function persist(setting){try{store.setItem(key,JSON.stringify(save),setting);temporary=false}catch{temporary=true}}
  let scene='ready',dialog='',level,p,cp,trace,t=.29,finish=0,elapsed=0,firstFrame=0,raf=0,flash='',flashUntil=0,ac;
  let checkpoints=[],pickup=-5;
  let intent=null,drag=null,pointers=new Map(),keys=new Set(),previousFocus;
  const record=()=>save.records[level.id]||{};
  const count=()=>level.stamps.filter(o=>p.stamp&o.bit).length;
  const label=(el,msg)=>{el.title=msg;el.setAttribute('aria-label',msg)};
  const text=(el,v)=>{if(el.textContent!==v) el.textContent=v};
  function audioOn(){
    if(save.silent)return;
    try {
      ac??=new (window.AudioContext||window.webkitAudioContext)();
      if(ac.state==='suspended')ac.resume().catch(()=>{});
    } catch{}
  }
  // Single, short tactile cues. No soundtrack or continuing audio loop.
  function chirp(start=440,end=810,duration=.1,vol=.055){
    if(!ac||save.silent||document.hidden)return;
    try{
      const osc=ac.createOscillator(),gain=ac.createGain(),now=ac.currentTime;
      osc.type='sine';osc.frequency.setValueAtTime(start,now);
      osc.frequency.exponentialRampToValueAtTime(end,now+duration);
      gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(vol,now+.013);
      gain.gain.exponentialRampToValueAtTime(.0001,now+duration);
      osc.connect(gain);gain.connect(ac.destination);osc.start(now);osc.stop(now+duration);
    }catch{}
  }
  function display(){
    document.body.className=scene+(p.race?' race':'');
    $('pause').disabled=scene!=='fly'&&dialog!=='pause';
    $('mode').disabled=scene!=='ready'&&dialog!=='routes';
    $('veil').hidden=!dialog;
    $('launch').inert=!!dialog;$('controls').inert=!!dialog;
    $('clock').hidden=!p.race;
    $('split').hidden=!p.race||!record().best||scene!=='fly';
  }
  function refresh(){
    text($('routeNo'),number(level.id));text($('routeName'),tr('route'+level.id));
    document.querySelector('#mode use').setAttribute('href',p.race?'#i-race':'#i-leaf');
    document.querySelector('#mode span').textContent=tr(p.race?'race':'practice');
    label($('mode'),tr('practice')+' / '+tr('race'));
    document.querySelector('#audio use').setAttribute('href',save.silent?'#i-silent':'#i-sound');
    label($('audio'),tr(save.silent?'sound':'mute'));
    document.querySelector('.bag use').setAttribute('href',level.heavy?'#i-parcel':'#i-letter');
    text($('cargo'),tr(level.heavy?'cargo':'light'));
    const route=tr('route'+level.id);
    text($('name'),level.id===0?tr('title'):route+'  ·  '+tr(level.heavy?'cargo':'light'));
    const tips=['objective','steer','tuck','lift','tunnel','weight','lowWind','fork','tuck','weight','tunnel','fork','lowWind','weight','lift','lowWind','fork','weight','lowWind','tunnel'];
    text($('tip'),tr(tips[level.id])+(p.race&&record().best?'  '+tr('best',{time:record().best.toFixed(2)}):''));
    if(dialog)show(dialog,false);
    hud();
  }
  let flarePending=false;
  function resetInput(){
    flarePending=false;
    intent=null;drag=null;pointers.clear();keys.clear();
    for(const b of document.querySelectorAll('.held'))b.classList.remove('held')
  }
  function load(id,race=save.race){
    save.id=id;save.race=race;level=F.levels[id];p=F.launch(level,race);
    finish=0;scene='ready';dialog='';flash='';cp=null;checkpoints=[];pickup=-5;trace=[];elapsed=0;
    resetInput();firstFrame=0;
    $('posts').replaceChildren();
    if(!p.race)for(const o of level.posts){
      const flag=document.createElement('i');
      flag.style.left=o.z/level.goal.z*100+'%';$('posts').append(flag);
    }
    display();refresh();persist();paint();schedule();
  }
  function fly(){
    if(document.hidden)return;
    audioOn();chirp(315,640,.14);
    scene='fly';dialog='';firstFrame=0;
    if(document.activeElement instanceof HTMLElement)document.activeElement.blur();
    resetInput();display();hud();paint();schedule();
  }
  function restart(){load(level.id);fly()}
  function undo(){
    if(!cp||p.race)return;
    p={...cp};flash='';finish=0;elapsed=0;pickup=-5;fly()
  }
  function menu(type){
    if(scene==='delivering')return;
    if(scene==='fly')scene='paused';
    if(dialog===type&&type!=='fail'&&type!=='won')return close();
    show(type)
  }
  function close(){
    if(dialog==='pause')return fly();
    if(scene==='paused')return show('pause');
    if(scene==='fail'||scene==='won')return show(scene);
    dialog='';display();if(previousFocus?.isConnected) previousFocus.focus({preventScroll:true});
    schedule()
  }
  function show(type,focus=true){
    const panel=$('panel'),old=focus?-1:Array.from(panel.querySelectorAll('button')).indexOf(document.activeElement);
    const scroll=focus?0:panel.scrollTop;
    const draftRace=!focus&&type==='routes'&&panel.querySelector('.switch button:last-child')?.getAttribute('aria-pressed');
    if(!dialog)previousFocus=document.activeElement;
    resetInput();dialog=type;display();
    const head=type==='won'?'success':type==='fail'?'failed':type;
    text($('headline'),tr(head));
    const content=$('content'),actions=$('actions');
    $('panel').className=type;
    content.replaceChildren();actions.replaceChildren();$('panel').scrollTop=0;
    $('close').hidden=type==='fail'||type==='won';
    function add(tag,msg='',cls='',parent=content) {
      const el=document.createElement(tag);el.textContent=msg;el.className=cls;parent.append(el);return el;
    }
    function action(name,fn,main=false){
      const el=add('button',tr(name),main?'accent':'',actions);el.id='act-'+name;el.onclick=fn;
    }
    const flightName=number(level.id)+' · '+tr('route'+level.id);
    const details=()=>tr('stamps')+' '+count()+'/3   ·   '+p.time.toFixed(2)+' s';
    if(type==='routes'){
      const total=Object.values(save.records).reduce((sum,r)=>sum+r.stars,0);
      const switches=add('div','','switch');
      let race=draftRace?draftRace==='true':save.race;
      const practice=add('button',tr('practice'),'',switches),timed=add('button',tr('race'),'',switches);
      const hint=add('p'),grid=add('div','','grid');
      function rebuild(next){
        race=next;
        practice.classList.toggle('selected',!race);timed.classList.toggle('selected',race);
        practice.setAttribute('aria-pressed',String(!race));timed.setAttribute('aria-pressed',String(race));
        hint.textContent=tr(race?'raceRule':'cpRule');
        grid.replaceChildren();
        for(const l of F.levels){
          const r=save.records[l.id]||{},stars=r.stars||0;
          const el=add('button',number(l.id),level===l?'selected':'',grid);
          label(el,number(l.id)+' · '+tr('route'+l.id)+' · '+tr(l.heavy?'cargo':'light'));
          el.dataset.level=l.id;
          el.append(document.querySelector('.bag svg').cloneNode(true));
          el.querySelector('use').setAttribute('href',l.heavy?'#i-parcel':'#i-letter');
          add('span',race?r.best?r.best.toFixed(2)+'s':'—':'★'.repeat(stars)+'☆'.repeat(3-stars),'',el);
          el.onclick=()=>load(l.id,race);
        }
      }
      practice.onclick=()=>rebuild(false);timed.onclick=()=>rebuild(true);rebuild(race);
      add('p','★ '+total+' / '+F.levels.length*3);
    }else if(type==='help'){
      for(const msg of ['objective','tuck','flareRule','tunnel','gauge','lowWind','weight','starsRule'])add('p',tr(msg),'rule');
      add('p',tr(p.race?'raceRule':'cpRule'));
      action('close',close,true)
    }else if(type==='pause'){
      add('p',flightName,'seal');add('p',details());
      action('resume',fly,true);
      if(cp&&!p.race)action('rewind',undo);
      action('again',restart);action('routes',()=>show('routes'));
    }else if(type==='fail'){
      add('p',tr(p.reason));
      add('small',flightName+' · '+Math.floor(p.z)+' / '+level.goal.z+' m');
      if(cp&&!p.race)action('rewind',undo,true);
      action('again',restart,!cp||p.race);action('routes',()=>show('routes'));
    }else if(type==='won'){
      const n=F.medals(p);
      add('strong','★'.repeat(n)+'☆'.repeat(3-n),'medals');
      add('p',flightName+(p.perfect?' · '+tr('centre'):''),'seal');
      add('p',details());
      if(p.race)add('p',(p.record?tr('newBest')+' · ':'')+tr('best',{time:record().best.toFixed(2)}));
      if(n<3)add('small',tr('starsRule'));
      if(level.id<F.levels.length-1)action('next',()=>load(level.id+1),true);
      action('again',restart);action('routes',()=>show('routes'),level.id===F.levels.length-1);
    }
    if((type==='pause'||type==='fail')&&checkpoints.length>1){
      const row=add('div','','flags');
      for(const [index,saved] of checkpoints.entries()){
        const button=add('button','',saved===cp?'selected':'',row);
        button.append(document.querySelector('#routes svg').cloneNode(true));
        button.querySelector('use').setAttribute('href','#i-flag');
        add('span',Math.floor(saved.z)+' m','',button);
        label(button,tr('rewind')+' '+(index+1));
        button.onclick=()=>{cp=saved;checkpoints.length=index+1;undo()};
      }
    }
    if((feed||temporary)&&type!=='help')add('p',feed?.saveNote??tr('temporary'));
    panel.scrollTop=scroll;
    if(focus||old>=0){
      let target=panel.querySelectorAll('button')[old]||actions.querySelector('.accent')||$('close');
      const b=target.getBoundingClientRect(),frame=panel.getBoundingClientRect();
      if(focus&&!$('close').hidden&&(b.bottom>frame.bottom||b.top<frame.top))target=$('close');
      target.focus({preventScroll:true});
      target.scrollIntoView({block:'nearest',behavior:'instant'});
    }
    paint()
  }
  function success(){
    const r=save.records[level.id]??={};
    r.stars=Math.max(r.stars||0,F.medals(p));
    if(p.race&&(!r.best||p.time<r.best)) {
      r.best=p.time;r.trace=trace;p.record=true
    }
    persist();resetInput();scene='delivering';finish=.001;display();chirp(460,1280,.31,.078)
  }
  function readInput(){
    const values=[...pointers.values()];
    const left=keys.has('ArrowLeft')||keys.has('KeyA')||values.includes('left');
    const right=keys.has('ArrowRight')||keys.has('KeyD')||values.includes('right');
    const dive=keys.has('Space')||keys.has('ArrowDown')||keys.has('KeyS')||values.includes('dive');
    let turn=Number(right)-Number(left);
    if(intent!==null&&!left&&!right) turn=F.clamp((intent-p.x-p.vx*.08)*1.75,-1,1);
    $('left').classList.toggle('held',turn<-.1);$('right').classList.toggle('held',turn>.1);
    $('dive').classList.toggle('held',dive);
    const flare=flarePending;flarePending=false;
    return {turn,dive,flare}
  }
  function simulate(){
    const prev=p.stamp,lift=p.lift,old=p.cp;
    if(p.race&&Math.round(p.time/F.step)%15===0)trace.push(...[p.x,p.y,p.z,p.tuck].map(n=>Math.round(n*20)));
    F.tick(level,p,readInput());
    if(p.stamp!==prev){
      pickup=p.time;flash='stamps';flashUntil=p.time+.67;chirp(770,1440,.14)
    }
    if(p.lift>0&&!lift)chirp(213,680,.4,.04);
    if(old!==p.cp&&!p.race){
      cp={...p};checkpoints[p.cp-1]=cp;flash='checkpoint';flashUntil=p.time+.68;chirp(544,823,.13)
    }
    if(p.status==='won')success();
    else if(p.status==='fail'){scene='fail';chirp(208,83,.25);show('fail')}
  }
  function hud(){
    text($('distance'),Math.ceil(level.goal.z-p.z)+' m');
    text($('stamps'),count()+'/3');text($('clock'),p.time.toFixed(2)+' s');
    $('bar').style.transform='scaleX('+F.clamp(p.z/level.goal.z,0,1)+')';
    if(scene!=='fly')return;
    $('flare').disabled=!F.canFlare(p);
    $('flare').classList.toggle('climbing',p.flare>1.1);
    text($('height'),Math.floor(p.y*10)/10+' m');text($('speed'),Math.round(p.speed)+' m/s');
    $('alt').classList.toggle('low',p.y<2.5);
    document.querySelector('#rail i').style.transform='translateY(calc(50% - var(--rail-height) * '+F.clamp(p.y/F.top,0,1)+'))';
    if(!$('split').hidden){
      const rival=ghost(),gap=Math.round(p.z-(rival?.z??level.goal.z));
      text($('split'),(gap>0?'+':'')+gap+' m');
      $('split').classList.toggle('behind',gap<0)
    }
    const guide=F.guidance(level,p);
    if(!guide)return;
    const {target,lo,hi,dist,lower}=guide;
    $('band').style.bottom=lo*100/F.top+'%';$('band').style.height=(hi-lo)*100/F.top+'%';
    const dx=target.x-p.x,arrow=Math.abs(dx)>2?(dx>0?' →':' ←'):'';
    const obstacle=level.objects.find(o=>o.kind==='tree'&&o.z>p.z&&o.z-p.z<22&&F.hit(o,p.x+p.vx*.1,p.y-.08*(o.z-p.z)));
    let msg=p.flare>1.1?'flare':p.lift?'rising':p.tuck>.5&&p.y<3.4?'glide':obstacle?'avoid':
      lower?'lower':
      p.tuck>.52?'glide':({arch:'gate',goal:'aim',wind:'warm',stamp:'stamps'})[target.kind];
    const warning=msg==='lower'||msg==='avoid';
    $('advice').classList.toggle('warn',warning);
    const prefix=tr(msg);
    text($('advice'),flash&&p.time<flashUntil&&!warning?tr(flash)+(flash==='stamps'?' +1':''):
      prefix+(['rising','avoid','glide','flare'].includes(msg)?'':arrow+'  ·  '+Math.ceil(dist)+' m'));
  }
  function ghost(){
    const a=record().trace;
    if(!a||!p.race||scene!=='fly'||p.time>=record().best)return;
    const i=Math.floor(p.time*8),u=p.time*8-i;
    if(i*4+7>=a.length)return;
    const row=j=>(a[i*4+j]*(1-u)+a[i*4+4+j]*u)/20;
    return {x:row(0),y:row(1),z:row(2),tuck:row(3),vx:0,lift:0}
  }
  function paint(){
    view.render({p,level,t,ready:scene==='ready',finished:finish,pickup:p.time-pickup,motion:!reduced.matches,ghost:ghost()})
  }
  function schedule(){
    if(!raf&&!document.hidden&&!dialog&&(scene!=='ready'||!reduced.matches))raf=requestAnimationFrame(frame)
  }
  function frame(now){
    raf=0;
    if(dialog||document.hidden)return;
    if(firstFrame&&now-firstFrame<(scene==='ready'?40:11))return schedule();
    const dt=firstFrame?F.clamp((now-firstFrame)/1000,0,.125):0;
    firstFrame=now;t+=dt;
    if(scene==='fly'){
      elapsed+=dt*(p.race?1:.75);
      while(elapsed>=F.step&&scene==='fly'){simulate();elapsed-=F.step}
      hud();
    }else if(scene==='delivering'){
      finish=Math.min(1,finish+dt*(reduced.matches?4:1.12));
      if(finish>=1){scene='won';show('won');return}
    }
    paint();schedule()
  }
  function interrupt(){
    resetInput();firstFrame=0;
    if(scene==='fly'){scene='paused';show('pause')}
    if(scene==='delivering'){finish=1;scene='won';show('won')}
    if(raf){cancelAnimationFrame(raf);raf=0}
    if(document.hidden&&ac?.state==='running')ac.suspend().catch(()=>{});
  }
  $('go').onclick=fly;
  function flare(){
    if(scene==='fly'&&!dialog&&F.canFlare(p))flarePending=true;
  }
  $('flare').onpointerdown=e=>{if(e.button===0){e.preventDefault();flare()}};
  $('flare').onclick=e=>{if(!e.detail)flare()};
  $('close').onclick=close;
  $('routes').onclick=()=>menu('routes');
  $('help').onclick=()=>menu('help');
  $('pause').onclick=()=>menu('pause');
  $('mode').onclick=()=>{if(scene==='ready')load(level.id,!save.race)};
  $('audio').onclick=()=>{
    if(scene==='fly')$('audio').blur();
    save.silent=!save.silent;persist('silent');
    if(!save.silent){audioOn();chirp()}
    label($('audio'),tr(save.silent?'sound':'mute'));
    document.querySelector('#audio use').setAttribute('href',save.silent?'#i-silent':'#i-sound');
  };
  for(const id of ['left','right','dive','world']){
    const el=$(id);
    el.addEventListener('pointerdown',e=>{
      if(e.button!==0||scene!=='fly')return;
      e.preventDefault();el.setPointerCapture(e.pointerId);
      if(id==='world'){
        drag={id:e.pointerId,x:e.clientX,at:p.x};intent=p.x
      }else{
        if(id!=='dive')intent=null;
        pointers.set(e.pointerId,id);
      }
    });
    el.addEventListener('contextmenu',e=>e.preventDefault());
    for(const type of ['lostpointercapture','pointerup','pointercancel']){
      el.addEventListener(type,e=>{
        pointers.delete(e.pointerId);
        if(drag?.id===e.pointerId){drag=null;intent=null}
      });
    }
  }
  $('world').addEventListener('pointermove',e=>{
    if(scene!=='fly'||drag?.id!==e.pointerId)return;
    const span=Math.min($('world').clientWidth*.75,525);
    intent=F.clamp(drag.at+(e.clientX-drag.x)*22/span,-F.limit,F.limit);
  });
  addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    if((e.code==='Escape'||e.code==='KeyP')&&!e.repeat){
      if(dialog)close();else if(scene==='fly')menu('pause');
      e.preventDefault();return;
    }
    if(e.code==='KeyR'&&!e.repeat&&['fly','fail','won','paused'].includes(scene)&&(!dialog||dialog===scene||dialog==='pause')){restart();return}
    if(dialog)return;
    const field=e.target.closest?.('button,a');
    if(scene==='ready'&&['Space','Enter'].includes(e.code)&&!e.repeat&&!field){e.preventDefault();fly();return}
    if(scene==='fly'&&['ArrowUp','KeyW'].includes(e.code)){e.preventDefault();if(!e.repeat)flare();return}
    if(scene==='fly'&&['ArrowLeft','KeyA','ArrowRight','KeyD','ArrowDown','KeyS','Space'].includes(e.code)){
      // A held takeoff key or an input released on pause needs a fresh press.
      if(e.repeat&&!keys.has(e.code))return;
      if(e.code==='Space'&&field&&e.target.closest('header')&&e.target.matches(':focus-visible'))return;
      e.preventDefault();keys.add(e.code);
    }
  });
  addEventListener('keyup',e=>keys.delete(e.code));
  addEventListener('blur',interrupt);
  addEventListener('focus',schedule);
  addEventListener('pagehide',()=>{interrupt();persist()});
  addEventListener('pageshow',schedule);
  document.addEventListener('visibilitychange',()=>document.hidden?interrupt():schedule());
  addEventListener('boopland:languagechange',refresh);
  reduced.addEventListener?.('change',schedule);
  new ResizeObserver(()=>{view.resize();paint()}).observe($('stage'));
  document.querySelector('#score canvas').getContext('2d').drawImage(MailArt.badge(),0,0,60,60);
  view.resize();load(feed?.pick(F.levels.length)??save.id);
})();
