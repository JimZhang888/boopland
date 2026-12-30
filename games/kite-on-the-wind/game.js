(()=>{
  'use strict';
  if(!window.BooplandI18n||typeof KiteSky==='undefined'||!KiteSky||typeof FlightLog==='undefined'||!FlightLog)return;
  const $=id=>document.getElementById(id);
  const F=KiteFlight, book=FlightLog, log=book.data;
  const t=(key,values)=>BooplandI18n.t('kiteWind.'+key,values);
  const show=(el,on)=>{el.hidden=!on;};
  const say=(el,value)=>{if(el.textContent!==String(value))el.textContent=value;};
  const signs={rise:'↑',roll:'↻',dive:'↓','':''};
  const label=move=>signs[move]+' '+t(move);
  const legLabel=g=>signs[g.need]+g.height+(g.fork?'/'+g.fork:'')+' m';
  const stars=n=>'★'.repeat(n)+'☆'.repeat(3-n);
  const offsetText=value=>Math.abs(value)<.05?'0.0':(value>0?'+':'')+value.toFixed(1);
  const medalTotal=()=>F.routes.reduce((sum,_,i)=>sum+(book.get(i+1)?.stars||0),0);
  const courses=l=>l?F.routes[l-1]:F.courses;
  const title=l=>l>0?t('stage',{n:l}):t(l?'endless':'classic');
  const controls=[$('reel'),$('feed')], footer=document.querySelector('footer');
  const keys=new Set(),pointers=new Map();
  if (window.BooplandFeed) log.level = window.BooplandFeed.pick(F.routes.length) + 1;
  let mode='ready',previous='ready',s=F.launch(null,log.level,log.rig),unlocked=null;
  let frameId=0,bucket=0,last=0,refresh=0;
  const playing=()=>mode==='playing';
  function input(sign){
    return keys.has(sign===1?'ArrowUp':'ArrowDown')||[...pointers.values()].includes(sign);
  }
  function press(){
    controls.forEach((b,i)=>{
      const held=input(i?-1:1);
      b.classList.toggle('active',held);
      b.setAttribute('aria-pressed',String(held));
    });
  }
  function release(){keys.clear();pointers.clear();press();}
  function node(parent,tag,text,cls){
    const el=document.createElement(tag);
    if(cls)el.className=cls;
    if(text!==undefined)el.textContent=text;
    parent.append(el);
    return el;
  }
  function homePanel(){
    const l=log.level, best=book.get(l);
    say($('number'),title(l)+(l?' / 18':''));
    say($('record'),best?stars(best.stars)+' · '+best.score+'/100':t(F.rigs[log.rig].name));
    say($('name'),t(l?'level'+l:'classic'));
    const hint=!l||l===1?'intro':l===2?'brakeTip':l<=4?'gustTip':l<=6?'precisionTip':
      [11,13,17].includes(l)?'moveTip':[12,14,16,18].includes(l)?'forkTip':'trickTip';
    say($('intro'),t(hint));
    $('mini').src=KiteSky.kites[log.rig].src;
    $('route').replaceChildren();
    node($('route'),'img').src='piece.webp';
    for(const g of courses(l))node($('route'),'span',legLabel(g));
  }
  function panel(){
    const g=s.leg, total=s.level<0?'∞':courses(s.level).length;
    say($('count'),s.practice!==null?'◎ '+(s.section+1):(s.section+1)+'/'+total);
    say($('legName'),t(g.name));
    say($('altitude'),s.altitude.toFixed(1));
    say($('target'),legLabel(g));
    const clock=$('eta');
    const seconds=Math.max(0,F.remaining(s));
    say(clock,(g.need&&!s.trick?signs[g.need]+' ':'')+seconds.toFixed(1)+' s');
    clock.classList.toggle('urgent',seconds<=3);
    clock.style.setProperty('--time',Math.min(1,seconds/3));
    const arrow=a=>Math.abs(a)<.12?'·':(a>0?'→':'←').repeat(Math.ceil(Math.abs(a)*3));
    say($('weather'),arrow(F.wind(g.pattern,s.legTime)));
    say($('ahead'),arrow(F.forecast(s)));
    say($('points'),s.points);
    say($('combo'),'×'+s.combo);
    const low=s.tension<.24,high=s.tension>.85;
    say($('condition'),t(low?'loose':high?'tight':'stable')+' '+Math.round(100*s.tension)+'%');
    $('needle').style.left=(s.tension*100)+'%';
    const next=F.next(s);
    show($('preview'),!!next);
    if(next)say($('preview'),'›  ⚑ '+legLabel(next));
    $('needle').parentNode.dataset.aim=s.trick?'':g.need;
    const move=F.attitude(s), need=g.need, soon=F.remaining(s)<=3.0001;
    const key=low?'stall':high?'strain':s.noticeTime>0?s.notice:
      !s.trick&&need&&move!==need?'adjust':!s.trick&&soon?'trick':
      s.level===1||s.practice!==null?coach():'aim';
    const status=$('status');
    status.dataset.alert=String(['stall','strain','missed','noTrick','adjust'].includes(key));
    const n=key==='missed'?offsetText(s.offset):key==='linked'?s.combo:key==='strain'?Math.max(1,Math.ceil(3-s.strain)):g.fork?g.height+' / '+g.fork:g.height;
    say(status,key==='trick'?label(move)+' · '+t('trick'):t(key,{n,move:need?label(need):''}));
    const b=$('trick');
    b.classList.toggle('lit',F.ready(s)||F.canTrim(s));
    if(F.canTrim(s)){
      say(b.firstElementChild,'↷ '+t('trim'));
      say(b.lastElementChild,'×1 · '+(seconds-3).toFixed(1)+' s');
      b.setAttribute('aria-label',t('trim'));b.title=t('trimTip');return;
    }
    say(b.firstElementChild,s.trick?'✓ '+label(s.trick):label(move));
    say(b.lastElementChild,s.trick?'×'+(s.combo+(s.outcome?0:1)):soon?t('trick')+' !':t('trick')+' · 3 s');
    b.setAttribute('aria-label',t('trick')+' · '+label(move));
    b.title=t('tricks');
  }
  function coach(){
    const to=F.coast(s),g=s.leg;
    const goal=g.fork&&to>(g.height+g.fork)/2?g.fork:g.height;
    if(to<goal-2&&s.tension<.70)return 'up';
    if(to>goal+2&&s.tension>.33)return s.speed>0?'brake':'down';
    return 'safe';
  }
  const body=$('sheetBody'),actions=$('sheetActions');
  function button(parent,text,action,cls){
    const b=node(parent,'button',text,cls);
    b.onclick=action;
    return b;
  }
  function action(key,fn,primary=false){return button(actions,t(key),fn,primary?'primary':'secondary');}
  function report(rows){
    const box=node(body,'div',undefined,'report');
    for(const [key,value] of rows)node(node(box,'div',t(key)),'b',value);
  }
  const p=key=>node(body,'p',t(key));
  function sheet(focus){
    body.replaceChildren();actions.replaceChildren();
    const titles={guide:'guide',choose:'practice',routes:'map',hangar:'hangar',endless:'endless',paused:'pause',end:s.outcome};
    say($('sheetTitle'),t(titles[mode]));
    show($('close'),mode!=='end');
    if(mode==='routes')say($('sheetTitle'),t('map')+' · ★ '+medalTotal()+'/54');
    if(mode==='guide'){
      for(const key of ['help1','help2','gustTip','trimTip','help3','tricks','moveTip','forkTip','medals','endlessTip'])p(key);
      action(previous==='playing'?'resume':'close',back,true);
    }else if(mode==='routes'){
      const tiles=node(body,'div',undefined,'tiles');
      for(let i=1;i<=18;i++){
        const best=book.get(i),locked=!window.BooplandFeed && i>book.completed()+1;
        const b=button(tiles,i,()=>select(i),i===log.level?'chosen':'');
        b.disabled=locked;b.title=t('level'+i);
        b.setAttribute('aria-label',title(i)+' · '+b.title+(best?' '+stars(best.stars):''));
        node(b,'small',locked?'—':best?stars(best.stars):'▷');
      }
      const record=book.get(0);
      const b=button(body,t('classic'),()=>select(0),'pick'+(!log.level?' chosen':''));
      node(b,'small',record?stars(record.stars)+' '+record.score+'/100':'34 · 61 · 43 m');
      p('medals');
    }else if(mode==='hangar'){
      F.rigs.forEach((r,i)=>{
        const locked=r.unlock>book.completed();
        const b=button(body,'',()=>{log.rig=i;book.save();home();},'pick'+(i===log.rig?' chosen':''));
        b.disabled=locked;
        const img=node(b,'img');img.src=KiteSky.kites[i].src;img.alt='';
        const desc=node(b,'div',t(r.name));
        node(desc,'small',t(r.name+'Info'));
        if(locked)node(desc,'small',t('unlock',{n:r.unlock}));
        if(i===log.rig)node(b,'b','✓');
      });
    }else if(mode==='choose'){
      const l=previous==='end'?s.level:log.level;
      node(body,'strong',title(l));
      courses(l).forEach((leg,i)=>{
        const b=button(body,(i+1)+' · '+t(leg.name),()=>start(l,i),'pick');
        const record=book.get(l,i);
        node(b,'small',legLabel(leg)+(record?' · '+record.score+'/100':''));
      });
      if(l!==0)action('classic',()=>{select(0);open('choose');});
    }else if(mode==='endless'){
      p('endlessTip');
      report([['best',log.points],['gates',log.gates],['chain','×'+log.chain]]);
      p('trickTip');
      action('start',()=>start(-1),true);
    }else if(mode==='paused'){
      node(body,'strong',title(s.level)+' · '+t(s.leg.name)+' · '+legLabel(s.leg));
      p(s.leg.need?'trickTip':'help1');
      action('resume',()=>change('playing'),true);
      action('restart',retry);
      action('home',home);
    }else if(mode==='end'){
      const won=s.outcome==='finish', infinite=s.level<0, practice=s.practice!==null;
      if(won){
        const best=book.get(s.level,s.practice);
        node(body,'div',stars(F.stars(s))+'  '+F.score(s)+'/100','score');
        node(body,'p',(practice?t('practiced'):title(s.level))+' · '+t('best')+' '+best.score+'/100 · '+t('points')+' '+best.points);
        if(s.level===18&&!practice)node(body,'strong','⚑ 18 / 18    ·    ★ '+medalTotal()+' / 54');
        if(unlocked)node(body,'strong',t('unlocked',{kite:t(unlocked.name)}));
      }else if(s.outcome==='lost'){
        node(body,'p',s.notice==='noTrick'?t('noTrick',{move:label(s.leg.need)}):t('aim',{n:s.leg.height})+' · '+s.altitude.toFixed(1)+' m');
      }else p(s.outcome+'Tip');
      report([['gates',s.passed+(practice?' / 1':infinite?'':' / '+courses(s.level).length)],['points',s.points],['chain','×'+s.chain],['peak',Math.round(s.peak)+' m']]);
      if(infinite)node(body,'p',t('best')+' '+log.points+' · '+log.gates+' ⚑ · ×'+log.chain);
      if(s.log.length){
        const tags=node(body,'div',undefined,'tags');
        for(const r of s.log)node(tags,'span',(r.gold?'★ ':'')+signs[r.trick]+' '+offsetText(r.offset)+' m');
      }
      if(won&&!practice&&s.level>0&&s.level<18)action('next',()=>select(s.level+1),true);
      if(won&&practice)action('start',()=>start(s.level),true);
      action('restart',retry,!actions.children.length);
      if(infinite)action('newWind',()=>start(-1));
      else if(!won&&!practice)action('retryLeg',()=>start(s.level,s.section));
      else action('practice',()=>open('choose'));
      action('home',home);
    }
    if(book.blocked)p('blocked');
    let badge=$('badge');
    if(!badge){
      badge=node($('sheetTitle').parentNode,'img');
      badge.id='badge';badge.alt='';
    }
    show(badge,mode==='end');
    badge.src=KiteSky.kites[unlocked&&mode==='end'?F.rigs.indexOf(unlocked):s.rig].src;
    if(focus){
      body.scrollTop=0;
      (actions.querySelector('.primary')||$('close')).focus({preventScroll:true});
    }
  }
  function sync(focus){
    const overlay=mode!=='ready'&&!playing();
    const poster=mode==='ready'||overlay&&previous==='ready'&&!['end','paused'].includes(mode);
    show($('launch'),poster);show($('menu'),poster);show(footer,!poster);
    show($('instruments'),!poster);show($('pause'),playing());show($('veil'),overlay);
    $('guide').disabled=overlay;
    for(const el of [...controls,$('trick')])el.disabled=!playing();
    $('menu').inert=$('launch').inert=overlay;
    show($('eta'),!poster);
    if(poster)homePanel();else panel();
    KiteSky.draw(s,poster);
    if(overlay)sheet(focus);
    else if(focus)(playing()?$('reel'):$('start')).focus({preventScroll:true});
  }
  function change(next){
    cancelAnimationFrame(frameId);
    last=0;refresh=0;release();mode=next;
    sync(true);
    if(playing())frameId=requestAnimationFrame(frame);
  }
  function frame(time){
    if(!playing())return;
    if(last)bucket+=Math.min((time-last)/1000,.2);
    last=time;
    const pull=Number(input(1))-Number(input(-1));
    while(bucket+1e-10>=F.stepSize&&!s.outcome){
      F.advance(s,pull);bucket-=F.stepSize;
    }
    if(s.level<0&&(s.passed>log.gates||s.points>log.points||s.chain>log.chain)&&!s.outcome)book.finish(s);
    if(s.outcome){
      unlocked=book.finish(s);
      change('end');return;
    }
    if(time>=refresh){panel();refresh=time+42;}
    KiteSky.draw(s,false);
    frameId=requestAnimationFrame(frame);
  }
  function start(l,p=null,seed=Math.floor(Math.random()*4294967296)){
    s=F.launch(p,l,log.rig,seed);bucket=0;change('playing');
  }
  function retry(){start(s.level,s.practice,s.seed);}
  function select(l){log.level=l;book.save();home();}
  function home(){s=F.launch(null,log.level,log.rig);change('ready');}
  let returnControl;
  function open(next){
    returnControl=mode==='ready'?$(next):null;
    previous=mode;change(next);
  }
  function back(){
    if(mode==='paused')change('playing');
    else if(mode==='end')home();
    else if(!playing()&&mode!=='ready'){
      change(previous);
      if(mode==='ready')returnControl?.focus({preventScroll:true});
    }
  }
  $('start').onclick=()=>start(log.level);
  $('pause').onclick=()=>change('paused');
  for(const id of ['guide','choose','routes','hangar','endless'])$(id).onclick=()=>open(id);
  $('close').onclick=back;
  function trick(){if(playing()){if(!F.trim(s))F.stunt(s);panel();KiteSky.draw(s,false);}}
  $('trick').onclick=trick;
  controls.forEach((el,i)=>{
    el.addEventListener('pointerdown',e=>{
      if(!playing()||e.button!==0)return;
      e.preventDefault();el.setPointerCapture(e.pointerId);pointers.set(e.pointerId,i?-1:1);press();
    });
    for(const type of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(type,e=>{
      if(e.type==='lostpointercapture'&&e.target!==el)return;
      pointers.delete(e.pointerId);press();
    });
    el.addEventListener('contextmenu',e=>e.preventDefault());
  });
  window.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key==='Escape'){
      if(!e.repeat)playing()?change('paused'):back();
    }else if(playing()&&['ArrowUp','ArrowDown'].includes(e.key)){
      e.preventDefault();keys.add(e.key);press();
    }else if(playing()&&e.code==='Space'){
      if(e.target.closest('nav'))return;
      e.preventDefault();if(!e.repeat)trick();
    }
  });
  window.addEventListener('keyup',e=>{keys.delete(e.key);press();});
  function suspend(){
    if(playing())change('paused');
    if(mode==='guide'&&previous==='playing'){previous='paused';sheet();}
    release();
  }
  window.addEventListener('blur',suspend);
  window.addEventListener('pagehide',suspend);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();});
  window.addEventListener('boopland:languagechange',()=>sync(false));
  if(KiteSky.kites[log.rig].decode)window.BooplandLoader?.waitFor(KiteSky.kites[log.rig].decode());
  sync(false);
})();
