(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const B=Balance, art=Sketch, I=BooplandI18n;
  const text=(key,values)=>I.t('seesaw.'+key,values);
  const name=id=>text('cats').split(',')[id];
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const board=$('play'), panel=document.querySelector('dialog');
  if(!window.BooplandProgress)return;
  const localProgress=window.BooplandProgress({
    scores:{records:'max'},
    merge(next,other){
      if(valid(other.best,1e9))next.best=Math.max(next.best,other.best);
      if(valid(other.found,511))next.found|=other.found;
    }
  });
  const key='boopland:cat-seesaw:1', valid=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max;
  let best=0,found=0,records=B.levels.map(()=>0),memoryOnly=false;
  let s,level=-1,round=0,seed=0,bank=0,aim=110,dir=1,guide,pointer=null,screen='';
  let clock=0,wait=0,toast=0,discovery=false,raf=0,prev=0,lag=0,loaded=false;
  const busy=()=>s.phase==='drop'||s.phase==='rock';
  const total=()=>bank+s.points;
  const title=i=>i<0?text('endless'):text('challenge',{n:i+1});
  const rating=count=>'★'.repeat(count)+'☆'.repeat(3-count);
  const cfg=()=>level<0?B.endless(seed,round):B.levels[level];
  const weight=id=>B.cats[id].m.toLocaleString(I.language)+' kg';
  function tilt(a){
    const angle=Math.abs(a)/B.rad;
    // Round up so 2.03 degrees never reads as a qualifying 2 degrees.
    return (angle<1e-8?'':a>0?'↘ ':'↙ ')+
      (Math.ceil(angle*10-1e-9)/10).toLocaleString(I.language,{maximumFractionDigits:1})+'°';
  }
  function store(){
    try {
      const current=s.phase==='aim'?{level,round,seed,bank,moves:s.moves,swap:s.swap}:null;
      (window.BooplandFeed?.storage ?? localProgress).setItem(key,JSON.stringify({best,found,records,current}));
      memoryOnly=false;
    }catch{ memoryOnly=true }
  }
  function restore(){
    let data;
    try{data=JSON.parse((window.BooplandFeed?.storage ?? localProgress).getItem(key))}catch(e){memoryOnly=!(e instanceof SyntaxError)}
    if (!data) return false;
    if(valid(data.best,1e9))best=data.best;
    if(valid(data.found,511))found=data.found;
    if(Array.isArray(data.records)) records=records.map((_,i)=>valid(data.records[i],3)?data.records[i]:0);
    // Rebuild from legal placements only. Never accept positions, velocities
    // or a pending win from storage.
    const c=data.current;
    if(!c||!(c.level===-1||valid(c.level,B.levels.length-1))||!valid(c.round,1e6)||
       !valid(c.bank,150*c.round)||!valid(c.seed,4294967295)||!Array.isArray(c.moves))return false;
    ({level,round,bank,seed}=c);
    s=B.create(cfg());
    if(c.moves.length>=s.q.length)return false;
    if(c.swap!=null&&(!Array.isArray(c.swap)||!valid(c.swap[0],c.moves.length)))return false;
    for(const m of c.moves){
      if(c.swap?.[0]===s.moves.length&&!B.swap(s,c.swap[1]))return false;
      if(!Array.isArray(m)||m[0]!==s.q[s.moves.length]||!Number.isFinite(m[1])||Math.abs(m[1])>B.half-B.cats[m[0]].w*.25||!B.drop(s,m[1],m[2]))return false;
      while(busy())B.tick(s);
      if(s.phase!=='aim')return false;
    }
    return c.swap?.[0]!==s.moves.length||B.swap(s,c.swap[1]);
  }
  function newGame(i,keepSeed=false){
    level=i;round=bank=0;
    if(!keepSeed)seed=Math.floor(Math.random()*4294967296);
    s=B.create(cfg());setup();
  }
  function setup(){
    pointer=null;wait=lag=toast=0;dir=1;
    aim=s.moves.length?s.pivot:level<0&&!round?110:s.pivot+(s.a>0?-75:75);
    updateGuide();store();refresh();dismiss();
  }
  function updateGuide(){
    if (s.phase!=='aim')return;
    const cap=B.half-B.cats[s.q[s.moves.length]].w*.25;
    aim=B.clamp(aim,-cap,cap);
    guide=B.preview(s,aim,dir);
  }
  function change(slot){
    if(pointer!==null||panel.open||!B.swap(s,slot))return;
    toast=0;updateGuide();refresh();render();store();
  }
  function refresh(){
    $('mode').firstElementChild.textContent=title(level);
    $('progress').textContent=(level<0?text('round',{n:round+1})+' · ':'')+s.moves.length+'/'+s.q.length;
    $('hud').classList.toggle('trial',level>=0);
    $('points').textContent=level<0?total():rating(records[level]);
    $('points').title=level<0?text('score'):text('stars');
    $('best').style.display=level<0?'flex':'none';
    $('best').title=text('best');
    $('best').lastElementChild.textContent=best;
    $('album').lastElementChild.textContent=found.toString(2).replace(/0/g,'').length+'/9';
    $('mirror').disabled=$('place').disabled=s.phase!=='aim';
    $('queue').replaceChildren();
    const offset=s.moves.length+1;
    const maySwap=s.phase==='aim'&&(!s.swap||s.swap[0]===s.moves.length);
    $('next').firstElementChild.textContent=text(maySwap?s.swap?'unpick':'swap':'next');
    for (const [index,i] of s.q.slice(offset,offset+2).entries()){
      const slot=index+1,available=maySwap&&(!s.swap||s.swap[1]===slot);
      const item=document.createElement(available?'button':'div');
      if(available){
        item.onclick=()=>change(slot);
        item.setAttribute('aria-pressed',!!s.swap);
        item.ariaLabel=text(s.swap?'unpick':'swap')+' · '+name(i)+' · '+weight(i);
      }
      item.append(art.icon(i),weight(i));
      item.title=name(i);
      $('queue').append(item);
    }
    $('next').classList.toggle('final',!$('queue').childElementCount);
    info();
  }
  function info(){
    const active=s.phase==='aim';
    const tiltText=tilt(active?guide.a:s.a);
    if(level>=0&&active){
      const possible=guide.risk?0:s.moves.length+1===s.q.length?
        (Math.abs(guide.a)>6*B.rad?1:s.peak>10||Math.abs(guide.a)>2*B.rad?2:3):
        s.peak>10||Math.abs(guide.a)>10*B.rad?2:3;
      const stars=rating(possible);
      if($('points').textContent!==stars)$('points').textContent=stars;
    }
    if($('tilt').textContent!==tiltText)$('tilt').textContent=tiltText;
    const danger=active?guide.risk:s.phase==='lost'||s.row.some(b=>b.v!==0);
    $('line').classList.toggle('danger',danger);
    let hint;
    if(!active)hint=text(busy()?'rock':s.phase==='lost'?'lost':'win');
    else if(danger)hint=text('danger');
    else if(toast>0) hint=(level<0?'+'+s.gain+'  ':'')+(discovery?text('record',{name:name(s.contact.b.id)}):
      level<0&&s.combo?text('balance',{n:s.combo}):text('steady'));
    else hint=text(s.moves.length?'steady':'start');
    if($('hint').textContent!==hint)$('hint').textContent=hint;
    const value=String(Math.round(aim));
    const description=active?[name(guide.b.id),weight(guide.b.id),tiltText,hint].join(' · '):hint;
    if(board.getAttribute('aria-valuenow')!==value)board.setAttribute('aria-valuenow',value);
    if(board.getAttribute('aria-valuetext')!==description)board.setAttribute('aria-valuetext',description);
  }
  function settle(){
    wait=0;
    if(s.phase!=='lost'){
      const id=s.contact.b.id;
      discovery=!(found&(1<<id));
      found|=1<<id;
      if(discovery)$('album').classList.add('new');
      if(level<0)best=Math.max(best,total());
      if(s.phase==='won'&&level>=0)records[level]=Math.max(records[level],B.stars(s));
      if(s.phase==='aim'){
        dir=1;aim=s.pivot;
        // Offer an empty spot on the lighter side after each successful drop.
        const sign=s.a>0?-1:1;
        for(const distance of [100,160,210,50]){
          const x=s.pivot+distance*sign;
          if(Math.abs(x)<240 && s.row.every(b=>Math.abs(b.x-x)>b.w*.65)){aim=x;break}
        }
        updateGuide();toast=1.4;
      }
    }
    if(s.phase==='won'&&level<0){
      // Checkpoint the next round before the short celebration finishes.
      const old=s,oldBank=bank;
      bank=total();round++;s=B.create(cfg());store();s=old;round--;bank=oldBank;
    }else store();
    refresh();
  }
  function render(){
    if(loaded)art.draw(s,guide,clock,wait,reduced.matches);
  }
  function loop(now){
    raf=0;
    if(panel.open||document.hidden||!loaded)return;
    const elapsed=prev?Math.min(.08,(now-prev)/1000):0;
    prev=now;clock+=elapsed;
    if(busy()){
      lag+=elapsed;
      while(lag>=B.dt && busy()){
        B.tick(s);lag-=B.dt;
      }
      if(!busy())settle();
      else info();
    }else if(s.phase==='lost'||s.phase==='won'){
      wait+=elapsed;
      if(wait>(s.phase==='lost'?.68:1.08)){
        if(s.phase==='won'&&level<0){
          bank=total();round++;s=B.create(cfg());setup();
        }else show('result');
      }
    }else if(toast>0 && (toast-=elapsed)<=0)info();
    if (busy()||s.phase!=='aim'||now-lastPaint>=50){
      render();lastPaint=now;
    }
    if(!panel.open && (!reduced.matches||s.phase!=='aim'||toast>0))start();
  }
  let lastPaint=0;
  function start(){
    if(!raf&&loaded&&!panel.open&&!document.hidden)raf=requestAnimationFrame(loop);
  }
  function drop(){
    if(panel.open||document.hidden||!loaded||pointer!==null||!B.drop(s,aim,dir))return;
    toast=lag=0;prev=0;refresh();start();
  }
  function move(x){
    if(s.phase!=='aim'||panel.open||!Number.isFinite(x))return;
    aim=x;toast=0;updateGuide();info();render();
  }
  function point(e){
    const box=board.getBoundingClientRect();
    move(Math.round(((e.clientX-box.left)/box.width-.5)*650));
  }
  board.addEventListener('pointerdown',e=>{
    if(!loaded||panel.open||s.phase!=='aim'||pointer!==null||e.button!==0||!e.isPrimary)return;
    pointer=e.pointerId;board.setPointerCapture(pointer);point(e);
  });
  board.addEventListener('pointermove',e=>{
    if(e.pointerId===pointer)point(e);
  });
  board.addEventListener('pointerup',e=>{
    if(e.pointerId!==pointer)return;
    pointer=null;
    const r=board.getBoundingClientRect();
    if(e.clientX<r.left-12||e.clientX>r.right+12||e.clientY<r.top-8||e.clientY>r.bottom+8)return;
    point(e);drop();
  });
  function cancel(){pointer=null}
  for (const event of ['pointercancel','lostpointercapture'])board.addEventListener(event,e=>{
    if(e.pointerId===pointer) cancel();
  });
  board.oncontextmenu=e=>e.preventDefault();
  $('place').onclick=drop;
  $('mirror').onclick=()=>{
    if(pointer===null&&s.phase==='aim'){dir=-dir;move(aim)}
  };
  window.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!panel.open){e.preventDefault();show('pause');return}
    if(panel.open||pointer!==null||e.altKey||e.ctrlKey||e.metaKey||s.phase!=='aim')return;
    if(['1','2'].includes(e.key)&&!e.repeat)change(Number(e.key));
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();board.focus();move(aim+(e.key==='ArrowRight'?1:-1)*(e.shiftKey?1:5));
    }else if((e.key===' '||e.key==='Enter')&&[board,document.body].includes(e.target)){
      e.preventDefault();if(!e.repeat)drop();
    }
  });
  function dismiss(){
    if(panel.open)panel.close();
    screen='';prev=0;render();start();
  }
  function show(id){
    if(!loaded)return;
    cancel();
    if((s.phase==='lost'||s.phase==='won'&&level>=0)&&!panel.open)id='result';
    screen=id;
    const sheet=$('sheet'),acts=$('actions');
    sheet.replaceChildren();acts.replaceChildren();
    const win=s.phase==='won',result=id==='result',won=win&&result;
    $('heading').textContent=text(result?win?'win':'lost':id);
    $('closePanel').style.visibility=result?'hidden':'visible';
    function para(str,cls=''){
      const p=document.createElement('p');p.textContent=str;p.className=cls;sheet.append(p);
    }
    function btn(label,fn,cls='',target=acts){
      const b=document.createElement('button');b.className=cls;b.textContent=label;b.onclick=fn;target.append(b);return b;
    }
    function grid(cls){
      const div=document.createElement('div');div.className=cls;sheet.append(div);return div;
    }
    const resume=()=>btn(text('resume'),dismiss,'orange');
    const retry=cls=>btn(text('retry'),()=>newGame(level,true),cls);
    if(result){
      sheet.append(art.icon(win?s.contact.b.id:s.fallen.id));
      if(level<0){
        para(text('score')+'  '+total()+'   ·   '+text('best')+'  '+best,'summary');
      }else{
        para(title(level)+'   '+(win?rating(B.stars(s))+'   '+tilt(s.a):s.moves.length+'/'+s.q.length),'summary');
      }
      if(!win)para(text(s.row.some(b=>b.v!==0)?'tip':'edge'),'center');
      if(won && B.stars(s)<3)para(text('stars'),'note');
      btn(text('select'),()=>show('select'));
      retry(win?'cream':'orange');
      if(win&&level+1<B.levels.length)btn(text('advance'),()=>newGame(level+1),'orange');
    }else if(id==='help'){
      sheet.append(art.icon(4));
      for(const k of ['how','queue','physics','rules','stars'])para(text(k));
      resume();
    }else if(id==='pause'){
      sheet.append(art.icon(3));
      para(title(level)+' · '+s.moves.length+'/'+s.q.length,'summary');
      para(level<0?text('score')+'  '+total()+'    ·    '+text('best')+'  '+best:text('goal',{n:s.q.length}),'center');
      btn(text('select'),()=>show('select'));retry('cream');resume();
    }else if(id==='select'){
      para(text('reset'),'note');
      const endless=btn(text('endless')+'   ·   '+text('best')+' '+best,()=>newGame(-1),'cream',sheet);
      endless.style.width='100%';
      const list=grid('level');
      B.levels.forEach((config,i)=>{
        const b=btn(title(i),()=>newGame(i),level===i?'current':'',list);
        const small=document.createElement('small');
        small.textContent=text('goal',{n:config[3].length});
        const stars=document.createElement('span');stars.textContent=rating(records[i]);stars.className='rating';
        b.append(small,stars);
      });
      para(text('stars'),'note');
    }else if(id==='album'){
      $('album').classList.remove('new');para(text('collect'),'note');
      const list=grid('grid');
      B.cats.forEach((cat,i)=>{
        const known=found&(1<<i);
        const item=document.createElement('div'),pic=art.icon(i);
        if(!known)pic.classList.add('secret');
        item.className='center';
        item.append(pic,known?name(i):'?',document.createElement('br'),weight(i));
        list.append(item);
      });
      resume();
    }
    if(memoryOnly)para(text('late'),'warn');
    if(!panel.open)panel.showModal();
    sheet.scrollTop=0;
    (result?acts.querySelector('.orange')||acts.lastElementChild:$('closePanel')).focus({preventScroll:true});
  }
  function back(){
    if(screen==='result')return;
    if(s.phase==='lost'||s.phase==='won'&&level>=0)return show('result');
    dismiss();
  }
  panel.oncancel=e=>{e.preventDefault();back()};
  $('closePanel').onclick=back;
  for(const i of ['mode','pause','help','album'])$(i).onclick=()=>show(i==='mode'?'select':i);
  window.addEventListener('boopland:languagechange',()=>{
    if(!loaded)return;
    refresh();render();if(panel.open)show(screen);
  });
  function interrupt(){
    cancel();prev=0;
    if(loaded&&!panel.open&&(busy()||s.moves.length||round))show('pause');
    if(raf)cancelAnimationFrame(raf);raf=0;
  }
  document.addEventListener('visibilitychange',()=>document.hidden?interrupt():start());
  window.addEventListener('pagehide',interrupt);
  window.addEventListener('pageshow',start);
  window.addEventListener('blur',()=>{if(loaded&&busy())interrupt();else cancel()});
  reduced.addEventListener('change',()=>{render();start()});
  new ResizeObserver(()=>{cancel();art.resize();render()}).observe($('stage'));
  const init=art.ready.then(()=>{
    art.resize();loaded=true;
    if(restore())setup();else newGame(window.BooplandFeed?.pick(B.levels.length) ?? -1);
  });
  window.BooplandLoader?.waitFor(init);
})();
