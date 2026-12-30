(() => {
  'use strict';
  const localProgress = window.BooplandProgress({
    merge(next, other) {
      R.tracks.forEach((c,i) => {
        const old=raceRecord(c,other.records?.[i]), now=next.records[i];
        if (!old) return;
        if (!now) next.records[i]=old;
        else {
          now.place=Math.min(now.place,old.place);
          if (old.time<now.time) {
            now.time=old.time;
            now.splits=old.splits;
          }
        }
      });
    }
  });
  if(!window.RoadRace || !window.RoadView || !window.BooplandI18n)return;
  const R=RoadRace,V=RoadView,I=BooplandI18n,$=id=>document.getElementById(id);
  const t=(key,values)=>I.t('slipstream-sprint.'+key,values);
  const put=(id,str)=>{if($(id).textContent!==String(str))$(id).textContent=str};
  const attr=(id,key,value)=>{
    const el=$(id),text=String(value);
    if(el.getAttribute(key)!==text)el.setAttribute(key,text);
  };
  const STORE='boopland:slipstream-sprint:v1';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let s,c,state='ready',sheet='',before,raf=0,last=0,lag=0,prev,stamp=0,ticks=0,actions=[];
  let touch=null,space=false,holding=false,saveOK=true;
  const count=R.tracks.length,valid=i=>Number.isInteger(i)&&i>=0&&i<count;
  function raceRecord(c,r){
    const trace=r?.splits;
    const splits=Array.isArray(trace)&&trace.length===1+Math.ceil(c.m/5)&&trace[0]===0&&
      trace.every((v,j)=>Number.isInteger(v)&&v>=0&&v<80000&&(!j||v>trace[j-1]))?trace:undefined;
    return Number.isFinite(r?.time)&&r.time>4&&r.time<80&&Number.isInteger(r.place)&&r.place>0&&r.place<=c.pack.length+1?{place:r.place,time:r.time,splits}:null;
  }
  function load(){
    try{
      const a=JSON.parse((window.BooplandFeed?.storage??localProgress).getItem(STORE));
      if(a && typeof a==='object'){
        const resume=valid(a.id);
        return {id:resume?a.id:0,ride:resume?a.ride:null,
          records:R.tracks.map((c,i)=>raceRecord(c,a.records?.[i]))};
      }
    }catch{ /* Fresh ride on invalid data. */ }
    return {id:0,records:Array(count).fill(null)};
  }
  const data=load();
  let legacy=0;
  function save(passive=false){
    const ride=state==='race'&&actions.length<700?{ticks,actions,legacy}:null;
    try{const store=window.BooplandFeed?.storage??localProgress;
      if(passive && store.canCheckpoint?.(STORE)===false)return;
      store.setItem(STORE,JSON.stringify({id:s.id,records:data.records,ride}));saveOK=true;}
    catch{saveOK=false}
  }
  function event(code){
    if(state!=='race'||sheet)return;
    if(actions.length<700)actions.push([ticks,code]);
    s.classic=actions.length<=legacy;
    if(Math.abs(code)===1)R.steer(s,code);else R.press(s,code===2);
  }
  function restore(ride){
    if(!ride||!Number.isInteger(ride.ticks)||ride.ticks<=0||ride.ticks>6500||!Array.isArray(ride.actions)||ride.actions.length>=700)return;
    let prior=-1;
    for(const a of ride.actions){
      if(!Array.isArray(a)||!Number.isInteger(a[0])||a[0]<prior||a[0]>ride.ticks||![-2,-1,1,2].includes(a[1]))return;
      prior=a[0];
    }
    // Replay old lane changes under their original rules, even after another save.
    legacy=Number.isInteger(ride.legacy)&&ride.legacy>=0&&ride.legacy<=ride.actions.length?ride.legacy:ride.actions.length;
    state='race';
    let i=0;
    for(ticks=0;ticks<=ride.ticks;ticks++){
      while(ride.actions[i]?.[0]===ticks)event(ride.actions[i++][1]);
      if(ticks<ride.ticks)R.step(s);
    }
    ticks--;
    if(s.bikes[0].done){reset(s.id);return}
    if(s.down)event(-2);
    open('paused');
  }
  function time(n){return n.toFixed(3)+' s'}
  function note(){return window.BooplandFeed?.saveNote||(!saveOK?t('local'):'')}
  function label(id){return (id<2?t('practice'):t('tour')+' '+String(id-1).padStart(2,'0'))+' · '+t('name'+id)}
  function medals(){return data.records.slice(2).filter(r=>r?.place===1).length}
  function conditions(sec){
    const wind=sec.side?'cross':sec.wind>0?'tail':sec.wind?'head':'calm';
    const hill=sec.hill>0?'uphill':sec.hill?'downhill':'';
    return (sec.side?(sec.side>0?'↓ ':'↑ '):'')+t(wind)+(hill?' · '+t(hill):'');
  }
  function tips(left){
    const p=s.bikes[0],id=s.id;
    const goal=[35,58,47,51,55,63,43,54,49,54][id];
    const sec=R.segment(c,p.x);
    const a=c.legs[c.legs.indexOf(sec)+1];
    if(state==='ready')return [t('fox'),t('intro'+id)];
    if(left<4 && p.hot)return [t('attack'),t('hold')];
    if(s.notice&&s.toast==='busy')return [t('blocked'),t('busy')];
    if(s.block)return [t('blocked'),t('open')];
    if(s.rest||s.down&&!s.held)return [t('tired'),t('rest')];
    if(s.window&&!p.shift)return [t('sling'),t('kick')];
    if(s.surge)return [t('sling'),t('attack')];
    if(s.reserve===1&&left<=goal+6&&left>10&&s.e>.5)return [t('sling'),t('cutOut')];
    if(s.notice&&s.toast==='pass')return [t('pass'),t(left>goal+8?'save':'hold')];
    if(p.hot)return [t('attack'),t(left<goal+6?'hold':'save')];
    if(left<=goal&&s.e>.25)return [t('now'),t('push')];
    if(left<goal+20&&id<2)return [t(s.e>c.cap-.05?'full':'join'),t('aim',{m:goal})];
    if(a&&a.x-p.x<15)return [t('soon'),conditions(a)+' · '+Math.ceil(a.x-p.x)+' m'];
    if(s.dr>.25)return [t(s.e>=c.cap-.05?'full':'draft'),id<2?t('aim',{m:goal}):t('tactic'+id)];
    if(!id&&p.to===1&&p.x<34)return [t('up'),t('join')];
    if(R.rank(s)===1)return [t('first'),t('auto')];
    if(!s.held && s.e>.55&&s.bikes.some(b=>b.x-p.x>4.5))return [t('chase'),t('pulse')];
    return [t('join'),t('follow')];
  }
  function hud(){
    const p=s.bikes[0],sec=R.segment(c,p.x),left=Math.ceil(c.m-p.tip);
    put('rank',R.rank(s));put('field','/ '+s.bikes.length);put('dist',Math.max(0,left));
    put('speed',Math.round(p.v*3.6));put('windText',conditions(sec));
    const level=s.e/c.cap;
    $('bar').firstElementChild.style.transform='scaleX('+level+')';
    attr('energy','aria-valuenow',Math.round(level*100));
    $('energy').classList.toggle('hot',p.hot);
    put('charge',(s.e/R.drain(sec)).toFixed(1));
    const [tag,tip]=tips(left);
    put('tag',tag);put('tip',tip);
    $('up').toggleAttribute('disabled',p.to===0);
    $('down').toggleAttribute('disabled',p.to===c.lanes-1);
    $('up').classList.toggle('mark',!s.id&&p.to===1&&p.x<34);
    $('boost').classList.toggle('lit',s.held);
    $('boost').classList.toggle('sling',!!s.surge||!!s.window&&!p.shift);
    $('boost').classList.toggle('lost',!!s.rest||s.down&&!s.held);
    attr('boost','aria-pressed',s.held);
    if(state==='race'){
      const last=s.splits.length-1;
      let extra=t('draftTime',{n:s.drafted.toFixed(1)});
      if(prev?.splits && last>0){
        const diff=s.splits[last]-prev.splits[last];
        extra=t('best')+' '+(Math.abs(diff)<5?'±':diff<0?'−':'+')+(Math.abs(diff)/1000).toFixed(2)+' s';
      }
      put('pb',Math.round(p.v*3.6)+' km/h    ·    '+s.t.toFixed(1)+' s    ·    '+extra);
    }
    V.route($('route'),s,prev?.splits);
  }
  function outcome(){
    const pos=R.rank(s),p=s.bikes[0],a=s.photo[0],b=a.id?s.photo.find(o=>!o.id):s.photo[1],gap=a.tip-b.tip;
    put('headline',pos===1?t(medals()===count-2&&s.id>=2?'champion':'win'):t('place',{n:pos}));
    put('resultName',label(s.id)+'  ·  '+c.m+' m');
    put('gap',t(pos===1?'ahead':'behind',{n:gap<.01?'<0.01':gap.toFixed(2)}));
    put('clock',time(p.done));
    put('delta',!prev?t('best'):prev.time>p.done?t('faster',{n:time(prev.time-p.done)}):t('best')+' '+time(prev.time));
    let why='again';
    if(pos!==1){
      if(s.drafted<1.8)why='noWake';
      else if(gap<.8)why='close';
      else if(s.rest||s.spent>10&&s.spent<90&&!p.hot)why='early';
      else if(!s.launch||s.launch<27)why='late';
      else if(!p.hot&&s.e>.3)why='hold';
      else why=s.id>=2?'pulse':'late';
    }
    const complete=pos===1&&s.id>=2&&medals()===count-2;
    const total=complete?data.records.slice(2).reduce((sum,r)=>sum+r.time,0):0;
    put('advice',complete?t('tour')+' · '+t('best')+'  Σ '+time(total):(s.launch?t('launched',{n:Math.round(s.launch)})+'  ·  ':'')+t(why));
    $('next').hidden=s.id===count-1;
    $('redo').classList.toggle('main',pos!==1||s.id===count-1);$('next').classList.toggle('main',pos===1);
    V.photo($('photo'),s);
  }
  function show(){
    $('main').hidden=state==='result';$('result').hidden=state!=='result';
    $('idle').hidden=state!=='ready';$('riding').hidden=state!=='race';
    $('stop').hidden=state!=='race';$('again').hidden=state!=='race';
    $('main').inert=$('result').inert=$('paper').querySelector('nav').inert=!!sheet;
    put('trackName',label(s.id));put('wins',medals()+'/'+(count-2));
    if(state==='ready'){
      const pb=data.records[s.id];
      put('pb',[pb?t('best')+'  '+time(pb.time):t('auto'),note()].filter(Boolean).join('  ·  '));
    }
    if(state==='result')outcome();
    else {hud();V.draw($('track'),s,s.t,state,t('you'))}
    $('shade').hidden=!sheet;
    if(sheet){
      for(const x of ['menu','guide','paused'])$(x).hidden=x!==sheet;
      put('caption',t(({menu:'choose',guide:'help',paused:'pause'})[sheet]));
      put('close',t(state==='race'?'resume':'back'));
      if(sheet==='paused')put('split',label(s.id)+' · '+Math.ceil(c.m-s.bikes[0].tip)+' m');
      if(sheet==='menu')buildMenu();
    }
  }
  function buildMenu(){
    const menu=$('menu'),focus=[...menu.querySelectorAll('button')].indexOf(document.activeElement);
    menu.replaceChildren();
    R.tracks.forEach((track,i)=>{
      const pb=data.records[i];
      if(i===0||i===2){
        const h=document.createElement('p');h.textContent=i?t('tour')+' · '+medals()+'/'+(count-2):t('practice');
        $('menu').append(h)
      }
      const button=document.createElement('button');
      button.innerHTML='<b></b><small></small>';
      if(pb?.place===1)button.insertAdjacentHTML('afterbegin','<svg aria-hidden="true"><use href="#cup"/></svg>');
      button.querySelector('b').textContent=(i>1?(i-1)+'. ':'')+t('name'+i);
      button.querySelector('small').textContent=track.m+' m'+(pb?' · '+time(pb.time):'');
      button.setAttribute('aria-current',String(s.id===i));
      button.onclick=()=>reset(i);menu.append(button);
    });
    const target=focus>=0?menu.querySelectorAll('button')[focus]:menu.querySelector('[aria-current=true]');
    if(focus>=0)target?.focus({preventScroll:true});
    target?.scrollIntoView({block:'nearest'});
  }
  function stopInput(){
    space=holding=false;touch=null;
    if(s?.down)event(-2);
  }
  function open(name){
    if(!sheet)before=document.activeElement;
    stopInput();sheet=name;cancelAnimationFrame(raf);save(true);show();
    if(name==='guide')$('guide').scrollTop=0;
    $('close').focus({preventScroll:true});
  }
  function close(){
    sheet='';show();before?.focus({preventScroll:true});loop();
  }
  function reset(id,play=false){
    stopInput();sheet='';state=play?'race':'ready';s=R.init(id);c=R.tracks[id];
    legacy=ticks=lag=0;actions=[];prev=data.records[id];show();save();loop();
  }
  function finish(){
    state='result';stopInput();
    const finishTime=s.bikes[0].done;
    data.records[s.id]={
      place:Math.min(prev?.place??99,R.rank(s)),time:Math.min(prev?.time??99,finishTime),
      splits:prev?.time<finishTime?prev.splits:s.splits
    };
    show();save();
  }
  function frame(now){
    if(sheet||state==='result'||document.hidden)return;
    const dt=last?Math.max(0,(now-last)*.001):0;last=now;
    if(state==='race'){
      if(dt>.65){open('paused');return}
      lag+=dt;
      // Stretch only the camera clock during the last four metres. Replays,
      // fatigue, crank rotation and timing still use the fixed race clock.
      while(true){
        const metres=c.m-s.bikes[0].tip;
        const cost=R.STEP*(1+Math.max(0,4-metres)*1.17);
        if(lag+1e-10<cost)break;
        R.step(s);ticks++;lag-=cost;
        if(s.bikes[0].done){finish();return}
      }
      hud();
    }else if(now-stamp<50){raf=requestAnimationFrame(frame);return}
    stamp=now;
    V.draw($('track'),s,state==='ready'?now*.001:s.t,state,t('you'));
    raf=requestAnimationFrame(frame);
  }
  function loop(){
    cancelAnimationFrame(raf);last=0;
    if(!sheet&&(state==='race'||state==='ready'&&!reduced.matches))raf=requestAnimationFrame(frame);
  }
  $('go').onclick=()=>reset(s.id,true);
  $('help').onclick=()=>open('guide');$('stop').onclick=()=>open('paused');
  for(const x of ['pick','tour','index','change'])$(x).onclick=()=>open('menu');
  for(const x of ['again','redo','restart'])$(x).onclick=()=>reset(s.id,true);
  $('next').onclick=()=>reset((s.id+1)%count);
  $('close').onclick=close;
  $('up').onclick=()=>event(-1);$('down').onclick=()=>event(1);
  function hold(on){
    holding=on;event(holding||space?2:-2);
  }
  for(const el of [$('boost'),$('track')]){
    el.addEventListener('pointerdown',e=>{
      if(state!=='race'||sheet||touch||!e.isPrimary||e.button!==0)return;
      touch={id:e.pointerId,y:e.clientY,boost:el===$('boost')};el.setPointerCapture(e.pointerId);
      if(touch.boost)hold(true);
    });
    el.addEventListener('pointermove',e=>{
      if(touch?.id!==e.pointerId)return;
      const dy=e.clientY-touch.y;
      if(Math.abs(dy)>28){event(Math.sign(dy));touch.y=e.clientY}
    });
    for(const type of ['pointercancel','lostpointercapture','pointerup'])el.addEventListener(type,e=>{
      if(touch?.id!==e.pointerId)return;
      if(touch.boost)hold(false);touch=null;
    });
    // Suppress the synthetic click after a long touch. The race can finish and
    // replace this button with Next before the player's finger comes up.
    el.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
    el.oncontextmenu=e=>e.preventDefault();
  }
  addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    const code=e.code;
    if(code==='Escape'||code==='KeyP'){
      if(!e.repeat){if(sheet)close();else if(state==='race')open('paused')}
      e.preventDefault();return;
    }
    if(sheet||document.hidden)return;
    if(code==='KeyR'){if(!e.repeat)reset(s.id,true);e.preventDefault();return}
    if(state!=='race'){
      if((code==='Space'||code==='Enter')&&!e.target.closest('button,a')){
        e.preventDefault();if(!e.repeat)reset(s.id,true)
      }
      return;
    }
    if(['ArrowUp','ArrowDown','KeyW','KeyS','Space'].includes(code)){
      if(code==='Space'&&e.target.closest('a'))return;
      e.preventDefault();
      if(e.repeat)return;
      if(code==='Space'){space=true;event(2)}
      else event(code==='KeyW'||code==='ArrowUp'?-1:1);
    }
  });
  addEventListener('keyup',e=>{if(e.code==='Space'){space=false;if(!holding)event(-2)}});
  function suspend(){
    if(state==='race'&&!sheet)open('paused');
    else stopInput();
    save(true);
  }
  addEventListener('blur',suspend);addEventListener('pagehide',suspend);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else loop()});
  addEventListener('pageshow',loop);
  addEventListener('boopland:languagechange',show);
  addEventListener('resize',show);
  reduced.addEventListener('change',loop);
  // One static grain tile for the paper and the illustrations.
  const tile=document.createElement('canvas');tile.width=tile.height=160;
  const g=tile.getContext('2d'),dots=g.createImageData(160,160);
  for(let i=0;i<dots.data.length;i+=4){
    const n=Math.floor(Math.random()*235);
    dots.data[i]=dots.data[i+1]=dots.data[i+2]=n;dots.data[i+3]=Math.floor(Math.random()*148);
  }
  g.putImageData(dots,0,0);document.body.style.setProperty('--grain','url('+tile.toDataURL()+')');
  const ride=data.ride;
  reset(window.BooplandFeed?.pick(count)??data.id);
  restore(ride);
})();
