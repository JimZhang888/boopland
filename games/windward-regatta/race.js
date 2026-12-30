(() => {
  'use strict';
  const $=id=>document.getElementById(id), panel=$('panel'), water=$('water'), Art=RegattaArt;
  const {courses,dt,rad,clamp,flow,wrap}=Sea;
  const t=(key,values)=>BooplandI18n.t('regatta.'+key,values);
  const set=(id,str)=>{if($(id).textContent!==str)$(id).textContent=str};
  const fmt=n=>n==null?'—':n.toFixed(2);
  if(!window.BooplandProgress)return;
  const localProgress=window.BooplandProgress({
    merge(next,other,before){
      const log=Sea.logbook(other);
      next.trophy=Math.max(next.trophy,log.trophy);
      for(const [i,entry] of log.times.entries()){
        const r=next.times[i];
        if(entry&&(!r||entry.time<r.time||entry.time===r.time&&!r.trail&&entry.trail))next.times[i]=entry;
      }
      if(!next.cupReady&&!next.session?.cup&&JSON.stringify(next.cup)===JSON.stringify(before.cup||[]))next.cup=log.cup;
      if(next.show===(before.show!==false))next.show=log.show;
    }
  });
  const key='windward-regatta-v1';
  const read=()=>{try{return JSON.parse((window.BooplandFeed?.storage ?? localProgress).getItem(key))||{}}catch{return {}}};
  const db=Sea.logbook(read());
  const validIndex=n=>Number.isInteger(n)&&!!courses[n];
  const points=()=>db.cup.reduce((a,x)=>a+x,0);
  let c,b,bots,old,rank=1,phase='ready',cup=false,screen='',newBest=false,held=0,aimId=null,heldId=null;
  let bank=0,stamp=0,animation=0,lastHint='',lastPaint=0,dirty=true;
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  function save(){
    db.index=c.id;db.cupReady=cup&&phase==='ready';
    db.session=(phase==='running'||phase==='paused')?{boat:b,cup}:null;
    try{(window.BooplandFeed?.storage ?? localProgress).setItem(key,JSON.stringify(db))}catch{}
  }
  function clear(){held=0;aimId=heldId=null;bank=0}
  function load(id,isCup=false,resume=null){
    clear();c=courses[id];cup=isCup;
    phase=resume?'paused':'ready';b=resume||Sea.create();newBest=false;
    bots=[Sea.trial(c,1),Sea.trial(c,2)];
    old=db.times[id]?.trail?db.times[id]:null;
    lastHint='';dirty=true;
    close();refresh();save();
    if(resume)show('pause');
  }
  function place(){
    return 1+bots.filter(other=>b.done?other.time<b.time:other.time<=b.time||Sea.sample(other,b.time)[1]>b.y+.01).length;
  }
  function finish(){
    if(phase!=='running')return;
    phase='done';clear();rank=place();
    newBest=!db.times[c.id]||b.time<db.times[c.id].time;
    if(newBest)db.times[c.id]={trail:b.trail,time:b.time,splits:b.splits,rank};
    if(cup&&db.cup.length===c.id){
      db.cup.push(4-rank);
      if(db.cup.length===12)db.trophy=Math.max(db.trophy,points());
    }
    save();refresh();show('results');
  }
  function begin(){
    if(phase==='done')return;
    phase='running';stamp=performance.now();clear();close();refresh();
  }
  function pause(){
    if(phase==='running'){phase='paused';clear();save()}
  }
  function refresh(){
    rank=place();
    set('courses','☰  '+t('course')+' '+String(c.id+1).padStart(2,'0'));
    set('cup',t('cup')+(cup?' · '+points()+'/36':''));
    $('cup').classList.toggle('on',cup);
    set('rank',rank+' / 3');set('gate',b.n+' / '+c.gates.length);
    set('time',fmt(b.time));set('best',fmt(db.times[c.id]?.time));
    const f=flow(c,b.x,b.y);
    Art.compass($('compass'),f.wind,b.h);
    set('speed',(b.v/8).toFixed(1)+' kn');
    set('ghost',(db.show&&old?'✓ ':'')+t('ghost'));
    $('ghost').disabled=!old;
    $('ghost').classList.toggle('on',!!old&&db.show);
    $('pause').disabled=phase==='ready'||phase==='done';
    $('restart').disabled=phase==='done';
    set('sail',t(b.sail===1?'kite':b.sail===-1?'reef':'mainSail'));
    $('sail').dataset.mode=String(b.sail||0);
    set('tack',t(phase==='ready'?'start':phase==='paused'?'resume':'tack'));
    let note='',tip='steer';
    if(phase==='ready'){
      note=t('ready');tip='quick';
      if(Math.abs(f.wind)<30)tip='headwind';
    }else if(phase==='running'){
      if(b.miss){note=t('miss');tip='quick'}
      else if(b.stun||b.avoid){note=t('rock');tip='rocks'}
      else if(b.flash){
        note='✓ '+b.n+' / '+c.gates.length;
        if(old&&db.show){
          const split=b.splits[b.n-1]-old.splits[b.n-1];
          note+=' · '+(split>0?'+':'')+fmt(split)+' s';
        }
      }else if(Math.abs(wrap(b.h-f.wind))<31){note=t('slow');tip='headwind'}
      else if(f.boost>1.05){note=t('gust');tip='boost'}
      else if(Math.abs(f.current)>2){note=t('current')+(f.current>0?' →':' ←');tip='drift'}
      else if(Math.abs(f.wind)<40)tip='headwind';
      else if(c.id===0)tip='quick';
    }
    if(b.sail&&!b.stun&&!b.miss)tip='sailHelp';
    set('note',note);
    const gate=c.gates[b.n],view=Art.viewport(water);
    $('note').classList.toggle('under',!!gate&&(view.base-gate.y+b.y)*view.scale<61);
    if(tip!==lastHint){set('tip',t(tip));lastHint=tip}
    dirty=true;wake();
  }
  function close(){
    screen='';if(panel.open)panel.close();wake();
  }
  function back(){
    if(phase==='done')show('results');
    else if(phase==='paused')begin();
    else close();
  }
  function show(page){
    pause();refresh();screen=page;
    const content=$('content');content.replaceChildren();
    content.dataset.view=page;
    function add(tag,str,parent=content,cls=''){
      const item=document.createElement(tag);
      item.className=cls;item.textContent=str;parent.append(item);return item;
    }
    function row(){return add('div','',content,'choices')}
    function button(str,action,parent=row(),primary=false){
      const el=add('button',str,parent,primary?'primary':'');el.onclick=action;return el;
    }
    function summary(str){return add('p',str,content,'summary')}
    const crown=cup&&db.cup.length===12;
    add('h2',page==='results'?(crown?t(points()>=28?'champion':'total'):t('finish')):t(page)).id='panelTitle';
    if(page==='help'){
      const text=add('div','',content,'directions');
      text.tabIndex=0;
      for(const key of ['how','windHelp','sailHelp','rules','ghostHelp'])add('p',t(key),text);
    }else if(page==='courses'){
      const grid=add('div','',content,'routes-grid');
      courses.forEach((track,i)=>{
        const r=db.times[i];
        const btn=button('',()=>load(i),grid);
        btn.classList.toggle('selected',i===c.id);
        add('b',String(i+1).padStart(2,'0'),btn);add('small',fmt(r?.time),btn);
        add('small',r?'★'.repeat(4-r.rank)+'☆'.repeat(r.rank-1):'☆☆☆',btn,'medal');
      });
      summary(t('clear')+' · '+db.times.filter(Boolean).length+' / 12');
    }else if(page==='cup'){
      add('p',t('cupHelp'));
      summary(t('cup')+' · '+db.cup.length+' / 12 · '+points()+' / 36');
      summary(t('best')+' · '+db.trophy+' / 36');
      if(db.cup.length&&db.cup.length<12)button(t('resume')+' · '+(db.cup.length+1),()=>load(db.cup.length,true),row(),true);
      button(t('newCup'),()=>{if(db.cup.length&&db.cup.length<12)show('resetCup');else{db.cup=[];load(0,true)}},row(),!db.cup.length||db.cup.length===12);
    }else if(page==='resetCup'){
      button(t('newCup'),()=>{db.cup=[];load(0,true)});
    }else if(page==='pause'){
      summary(t('course')+' '+(c.id+1)+' · '+fmt(b.time)+' s');
      button(t('resume'),begin,row(),true);
      const r=row();button(t('retry'),()=>load(c.id,cup),r);button(t('help'),()=>show('help'),r);
      button(t('courses'),()=>show('courses'));button(t('cup'),()=>show('cup'));
    }else if(page==='results'){
      const results=add('div','',content,'results');
      for(const [label,value] of [['rank',rank+'/3'],['time',fmt(b.time)],['best',fmt(db.times[c.id].time)]]){
        const cell=add('div','',results);add('small',t(label),cell);add('b',value,cell);
      }
      const track=add('canvas','');track.width=640;track.height=232;
      track.setAttribute('aria-label',t('ghost'));Art.route(track,c,b,old);
      if(newBest)summary('★ '+t('record'));
      summary(t('review',{hits:b.hits,misses:b.misses,fast:b.fast.toFixed(1)}));
      if(cup)summary(t('cup')+' · '+points()+' / 36');
      if(!crown)button(t('next'),()=>load((c.id+1)%12,cup),row(),true);
      else button(t('newCup'),()=>{db.cup=[];load(0,true)},row(),true);
      const r=row();
      button(t(cup?'practice':'retry'),()=>load(c.id),r);
      button(t('courses'),()=>show('courses'),r);
      if(!cup)button(t('cup'),()=>show('cup'));
    }
    if(page!=='results'&&page!=='pause')button(t(phase==='paused'?'resume':'close'),back);
    if(!panel.open)panel.showModal();
    panel.scrollTop=0;
  }
  function tack(){
    if(phase!=='running'){begin();return}
    const wind=flow(c,b.x,b.y).wind;
    if(Math.abs(wind)<35)b.target=clamp(wind+(b.target>=wind?-46:46),-74,74);
    else b.target=Math.abs(b.target)<5?-42:-b.target;
  }
  function aim(e){
    const r=water.getBoundingClientRect(),a=Art.viewport(water);
    const dx=(e.clientX-r.left-a.left)/a.scale-b.x;
    const dy=a.base-(e.clientY-r.top)/a.scale;
    if(Math.hypot(dx,dy)<8)return;
    b.target=clamp(Math.atan2(dx,Math.max(24,dy))/rad,-74,74);
  }
  water.onpointerdown=e=>{
    if(aimId!==null||e.button!==0||phase==='done')return;
    if(phase!=='running')begin();
    aimId=e.pointerId;water.setPointerCapture(aimId);aim(e);
  };
  water.onpointermove=e=>{if(e.pointerId===aimId)aim(e)};
  water.onlostpointercapture=water.onpointerup=water.onpointercancel=e=>{if(e.pointerId===aimId)aimId=null};
  for(const [name,dir] of [['port',-1],['starboard',1]]){
    const btn=$(name);
    btn.onpointerdown=e=>{
      if(heldId!==null||e.button!==0)return;
      if(phase!=='running')begin();
      held=dir;b.target=clamp(b.target+dir*9,-74,74);
      heldId=e.pointerId;btn.setPointerCapture(heldId);
    };
    btn.onpointerup=btn.onpointercancel=btn.onlostpointercapture=e=>{
      if(e.pointerId===heldId){held=0;heldId=null}
    };
    btn.onclick=e=>{if(!e.detail){if(phase!=='running')begin();b.target=clamp(b.target+dir*13,-74,74)}};
  }
  $('help').onclick=()=>show('help');$('courses').onclick=()=>show('courses');
  $('cup').onclick=()=>show('cup');$('pause').onclick=()=>show('pause');
  $('restart').onclick=()=>load(c.id,cup);
  function switchSail(){
    if(phase==='done'||panel.open)return;
    b.sail=b.sail===1?-1:b.sail===-1?0:1;
    save();refresh()
  }
  $('sail').onclick=switchSail;
  $('tack').onclick=tack;
  $('ghost').onclick=()=>{db.show=!db.show;save();refresh()};
  panel.oncancel=e=>{e.preventDefault();back()};
  const arrows={ArrowLeft:-1,ArrowRight:1,KeyA:-1,KeyD:1};
  window.addEventListener('keydown',e=>{
    if(panel.open||e.altKey||e.metaKey||e.ctrlKey)return;
    if((arrows[e.code]||e.code==='ArrowUp')&&e.target.closest('button,a'))$('tack').focus({preventScroll:true});
    if(arrows[e.code]){
      e.preventDefault();if(phase!=='running')begin();
      held=arrows[e.code];
      if(!e.repeat)b.target=clamp(b.target+held*7,-74,74);
    }else if(!e.repeat){
      if(e.code==='KeyS')switchSail();
      if(e.code==='Space'&&!e.target.closest('button,a')){e.preventDefault();tack()}
      if(e.code==='ArrowUp'){e.preventDefault();if(phase!=='running')begin();b.target=0}
      if(e.code==='KeyP'||e.code==='Escape'){e.preventDefault();show('pause')}
      if(e.code==='KeyR')load(c.id,cup);
    }
  });
  window.addEventListener('keyup',e=>{if(arrows[e.code]===held)held=0});
  function hold(){if(phase==='running')show('pause')}
  document.addEventListener('visibilitychange',()=>{if(document.hidden)hold();else wake()});
  window.addEventListener('blur',hold);
  window.addEventListener('pagehide',()=>{hold();save()});
  window.addEventListener('boopland:languagechange',()=>{lastHint='';refresh();if(screen)show(screen)});
  let raf=0,idle=0;
  function wake(){
    clearTimeout(idle);
    if(!raf&&!document.hidden)raf=requestAnimationFrame(frame);
  }
  function invalidate(){dirty=true;wake()}
  new ResizeObserver(invalidate).observe(water);
  still.addEventListener('change',invalidate);
  function frame(now){
    const elapsed=clamp((now-stamp)/1000,0,.15);
    stamp=now;
    if(!still.matches&&!panel.open)animation+=elapsed;
    if(phase==='running'){
      bank+=elapsed;
      while(bank>=dt&&!b.done){
        bank-=dt;
        if(held)b.target=clamp(b.target+held*110*dt,-74,74);
        Sea.step(c,b);
        if(!b.done&&b.frames%300===0)save();
        if(b.done)finish();
      }
      if(now-lastPaint>=34||dirty)refresh();
    }
    if(dirty||phase==='running'||(phase==='ready'&&!panel.open&&!still.matches&&now-lastPaint>58)){
      Art.draw(water,c,b,bots,db.show?old:null,animation);dirty=false;
      if(now-lastPaint>=34)lastPaint=now;
    }
    raf=0;
    if(phase==='running')wake();
    else if(phase==='ready'&&!panel.open&&!still.matches)idle=setTimeout(wake,58);
  }
  const id=window.BooplandFeed?.pick(courses.length) ?? (validIndex(db.index)?db.index:0);
  const session=db.session, prior=session?.boat;
  if(Sea.canResume(courses[id],prior)){
    load(id,session.cup&&db.cup.length===id,prior);
  }else load(id,!!db.cupReady&&db.cup.length===id);
})();
