(() => {
  'use strict';
  // A failed dependency is reported and retried by the shared loader.
  if (!window.BooplandI18n || typeof Art==='undefined' || typeof Sand==='undefined' ||
    BooplandI18n.t('title')==='title')return;
  const {W,H,N,LINE,levels,shape,hit,clamp,landing,flow,settle,pour,links}=Sand;
  const $=selector=>document.querySelector(selector), board=$('#board'), dialog=$('dialog'), content=$('#content');
  const {t}=BooplandI18n;
  if(!window.BooplandProgress)return;
  const localProgress=window.BooplandProgress({
    scores:{stars:'min'},levels:['slots'],
    merge(next,other){
      if(isInt(other.best))next.best=Math.max(next.best,other.best);
    }
  });
  const key='boopland-sand-ribbons-v1';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const isInt=(n,max=1e10)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
  const validPiece=p=>Array.isArray(p)&&p.length===4&&isInt(p[0],4)&&p[0]&&isInt(p[1],7)&&isInt(p[2],3)&&isInt(p[3],4);
  function unpack(s) {
    if (!s || !isInt(s.id,levels.length) || !isInt(s.seed,4294967295) || !s.seed ||
      !['turn','score','ribbons','bestChain','streak','progress'].every(k=>isInt(s[k])) ||
      !isInt(s.x,W) || !isInt(s.y,H) || typeof s.swapped!=='boolean' || typeof s.started!=='boolean' ||
      !Array.isArray(s.q) || !s.q.every(validPiece) ||
      !Array.isArray(s.bag) || s.bag.length>8 || !s.bag.every(c=>isInt(c,4)&&c) ||
      typeof s.a!=='string'||s.a.length!==N || /[^0-4]/.test(s.a))return null;
    const left=s.id?levels[s.id-1].limit-s.turn:3;
    if(left<1||s.q.length!==Math.min(left,3))return null;
    const a=Uint8Array.from(s.a,Number);
    if (a.subarray(0,W*LINE).some(Boolean) || hit(a,s.q[0],s.x,s.y) || links(a).length || flow(a,0,1)()) return null;
    const tilt=s.tilt===undefined?0:s.tilt;
    if(![-1,0,1].includes(tilt)||tilt&&s.swapped)return null;
    return {...s,a,tilt};
  }
  let saved={}, memoryOnly=false;
  try { saved=JSON.parse((window.BooplandFeed?.storage ?? localProgress).getItem(key))||{}; } catch { /* A fresh tray is always playable. */ }
  const book={
    best:isInt(saved.best)?saved.best:0,
    stars:levels.map((l,i)=>isInt(saved.stars?.[i],l.limit)?saved.stars[i]:0),
    slots:[null,null], current:saved.current===1?1:0
  };
  for(let i=0;i<2;i++){
    const s=saved.slots?.[i], valid=unpack(s);
    if(valid && Number(!!s.id)===i)book.slots[i]=s;
  }
  function write() {
    try {(window.BooplandFeed?.storage ?? localProgress).setItem(key,JSON.stringify(book));memoryOnly=false;} catch {memoryOnly=true;}
  }
  let game,phase,preview,step,groups,depth,time,clock,lock,burst,particles,gesture,menu,previous,result;
  let raf=0,last=0,previewDirty=false;
  // One optional efficiency star per trial, earned without changing the puzzle.
  const par=[1,1,4,1,3,3,4,3,4,5,3,10];
  const given=()=>levels[game.id-1], slot=()=>Number(!!game.id);
  const pad=n=>String(n).padStart(2,'0');
  const label=id=>id?t('challenge')+' '+pad(id):t('endless');
  const goal=level=>t(['ribbons','red','blue','gold','violet','chain'][level.goal]);
  const goalText=()=>goal(given())+'  '+game.progress+' / '+given().n;
  const describe=p=>p?t('color'+p[0])+(p[3]?' + '+t('color'+p[3]):'')+' · '+t('shape'+p[1]):'—';
  const ready=()=>phase==='aim'&&!dialog.open;
  const swappable=()=>!game.swapped&&!game.tilt&&game.q.length>1;
  function lean(){
    if(!ready()||game.swapped)return;
    game.tilt=game.tilt===0?-1:game.tilt===-1?1:0;
    begin();predict();hud();draw();
  }
  function save(){
    // Animations keep the pre-impact checkpoint until the whole cascade
    // commits. Score, queue and sand can never come from different turns.
    if(phase==='aim'){
      book.current=slot();
      book.slots[slot()]={...game,q:game.q.map(p=>p.slice()),bag:game.bag.slice(),a:game.a.join('')};
    }
    write();
  }
  function spawn(g) {
    game=g; game.started=!!g.started;
    phase='aim'; time=clock=lock=depth=0; gesture=null; particles=[]; result=''; groups=[];
    clearBurst();
    Art.paintSand(game.a);
    predict(); hud(); draw(); save(); run();
  }
  function start(id) {
    closeMenu();
    spawn(Sand.create(id,1+Math.floor(Math.random()*4294967294)));
  }
  function predict(){
    const {q,x,y,a,turn}=game;
    const dest=landing(a,q[0],x,y), sim=a.slice();
    pour(sim,q[0],x,dest); settle(sim,dest,turn+17,game.tilt);
    preview={y:dest,links:links(sim)};previewDirty=false;
    Art.forecast(a,sim,preview.links.length>0);
    labelBoard();
  }
  function labelBoard(){
    const {q,x}=game;
    board.setAttribute('aria-label',result?t(result):describe(q[0])+' · '+t('position',{n:x+1})+(preview.links.length?' · '+t('connect'):''));
  }
  function hud(){
    $('#mode span').textContent=label(game.id);
    $('#mode').setAttribute('aria-label',label(game.id)+' · '+t('choose'));
    const target=given()?.goal;
    $('#metric').textContent=game.id?goal(given()):t('score');
    $('#metric').dataset.pigment=target||0;
    if(target>0 && target<5)$('#metric').textContent=['','★ ','≋ ','☀ ','◆ '][target]+goal(given());
    $('#score').textContent=game.id?game.progress+' / '+given().n:game.score;
    $('#record').textContent=game.id?t('left',{n:given().limit-game.turn}):Math.max(game.score,book.best);
    $('.record svg').style.display=game.id?'none':'';
    $('.record').setAttribute('aria-label',game.id?$('#record').textContent:t('best')+' '+$('#record').textContent);
    $('#next').setAttribute('aria-label',t('next')+' · '+(game.q.slice(1).map(describe).join(', ')||'—'));
    Art.queue(game.q);
    for(const id of ['rotate','swap','fall'])$('#'+id).setAttribute('aria-disabled',String(phase!=='aim'||(id==='swap'&&!swappable())));
    const tilt=$('#tilt');
    tilt.dataset.lean=game.tilt;
    tilt.setAttribute('aria-pressed',String(!!game.tilt));
    tilt.setAttribute('aria-disabled',String(phase!=='aim'||game.swapped));
    tilt.title=t('tilt')+' · '+['↙','↓','↘'][game.tilt+1];
    tilt.setAttribute('aria-label',tilt.title);
    $('#tip').textContent=phase!=='aim'?'':!game.started?t('aim')+'\n'+t('rule'):
      game.turn===1&&!game.id&&!game.swapped&&!burst&&time<2600?t('swapTip'):'';
  }
  function draw(){
    if(previewDirty && phase==='aim')predict();
    Art.render(game,{phase,preview,groups,time,particles,reduced:reduced.matches});
  }
  function resize(){
    Art.resize();Art.paintSand(game.a);
    if(phase==='aim')predict();
    hud();draw();
  }
  function clearBurst(){burst=null;$('#burst').textContent='';}
  function updateBurst(){
    if(!burst)return;
    const {points,d,streak}=burst;
    $('#burst').textContent=(d>1?t('chain')+' ×'+d+'  ':streak>1?t('streak')+' ×'+streak+'  ':'')+'+'+points;
    $('#announce').textContent=t('connect')+' '+$('#burst').textContent;
  }
  function sparkle(count,fn){
    if(reduced.matches)return;
    for(let i=0;i<count;i++)particles.push({...fn(i),t:0,vx:(Math.random()-.5)*12,vy:7+Math.random()*17});
  }
  function melt(){
    const {a,q,x,y,turn}=game, p=q[0],s=shape(p);
    pour(a,p,x,y);
    sparkle(22,i=>{
      const [u,v]=s.cells[i%s.cells.length];
      return {x:x+u*10+Math.random()*10,y:y+v*10+9,c:Sand.color(p,i%s.cells.length)};
    });
    step=flow(a,y,turn+17,game.tilt);phase='flow';time=0;clock=0;gesture=null;hud();
  }
  function finishTurn(){
    result=Sand.advance(game,depth);
    if(!game.id)book.best=Math.max(book.best,game.score);
    if(result){
      phase='end'; book.slots[slot()]=null;
      if(result==='won')book.stars[game.id-1]=Math.min(game.turn,book.stars[game.id-1]||Infinity);
      write(); labelBoard();hud();draw(); openMenu('end');return;
    }
    phase='aim';time=clock=depth=lock=0;
    predict();hud();save();
  }
  function settled(){
    groups=links(game.a);
    if(!groups.length){finishTurn();return;}
    phase='glow';time=0;
    const points=Sand.reward(game,groups,++depth);
    clearBurst();
    burst={points,d:depth,streak:game.streak,life:870};
    updateBurst();hud();
    if(!reduced.matches)$('#burst').getAnimations().forEach(a=>{a.currentTime=0;});
  }
  function tick(dt){
    time+=dt;
    if(burst && (burst.life-=dt)<=0){clearBurst();hud();}
    if(game.turn===1 && game.started && time>=2600 && $('#tip').textContent)$('#tip').textContent='';
    for(const s of particles)s.t+=dt/460;
    if(particles.length)particles=particles.filter(s=>s.t<1);
    if(phase==='aim' && game.started && !game.id){
      if(previewDirty)predict();
      const speed=Math.max(29,96-game.turn*1.35);
      clock+=dt;
      while(clock>=speed){clock-=speed;if(game.y<preview.y)game.y++;}
      if(game.y===preview.y){
        lock+=dt;
        if(lock>=540){save();melt();}
      } else lock=0;
    }else if(phase==='drop'){
      game.y=Math.min(preview.y,game.y+Math.ceil(dt*.56));
      if(game.y===preview.y)melt();
    }
    if(phase==='flow'){
      clock+=dt;
      let stable=false;
      for(let n=0;clock>=5 && n<12;n++){
        clock-=5;
        if(!step()){stable=true;break;}
      }
      Art.paintSand(game.a);
      if(stable)settled();
    }else if(phase==='glow'&& time>=440){
      for(const {grains,c} of groups) {
        sparkle(48,()=>{const i=grains[Math.floor(grains.length*Math.random())];return {x:i%W,y:i/W|0,c};});
        for(const i of grains)game.a[i]=0;
      }
      phase='flow'; time=clock=0;
      step=flow(game.a,0,game.turn+17+depth,game.tilt);
      Art.paintSand(game.a);
    }
  }
  function animate(now){
    raf=0;
    if(dialog.open || document.hidden)return;
    const dt=Math.min(64,Math.max(0,now-last));last=now;
    const before=game.y;
    tick(dt);
    if(phase!=='aim'||before!==game.y||particles.length||previewDirty||time<100)draw();
    if(phase!=='aim'||particles.length||burst||(!game.id&&game.started))run();
  }
  function run(){
    if(raf||dialog.open||document.hidden)return;
    if(!last || performance.now()-last>120)last=performance.now();
    raf=requestAnimationFrame(animate);
  }
  function begin(){
    if(!game.started){game.started=true;hud();}
    run();
  }
  function steer(to){
    if(!ready())return;
    begin();
    const p=game.q[0],target=clamp(Math.round(to),0,W-shape(p).w);
    const dir=Math.sign(target-game.x);
    while(game.x!==target&&!hit(game.a,p,game.x+dir,game.y)){game.x+=dir;previewDirty=true;}
  }
  function change(swap){
    if(!ready()||swap&&!swappable())return;
    const p=(swap?game.q[1]:game.q[0]).slice();
    if(!swap)p[2]=(p[2]+1)%4;
    const s=shape(p), old=shape(game.q[0]);
    const x=clamp(game.x+(old.w-s.w)/2,0,W-s.w);
    const y=Math.max(0,game.y+(old.h-s.h)/2);
    if(hit(game.a,p,x,y))return;
    if(swap){game.q[1]=game.q[0];game.swapped=true;}
    game.q[0]=p;game.x=x;game.y=y;previewDirty=true;
    begin();hud();draw();
  }
  function drop(){
    if(!ready())return;
    begin();if(previewDirty)predict();
    save();
    phase='drop';time=clock=0;gesture=null;hud();
  }
  function point(e){
    const r=board.getBoundingClientRect();
    return (e.clientX-r.left)/r.width*98-4-shape(game.q[0]).w/2;
  }
  board.addEventListener('pointerdown',e=>{
    if(!ready()||!e.isPrimary||e.button!==0)return;
    board.setPointerCapture(e.pointerId);
    gesture={id:e.pointerId,y:e.clientY};
    steer(point(e));
  });
  board.addEventListener('pointermove',e=>{
    if(gesture?.id===e.pointerId)steer(point(e));
  });
  board.addEventListener('pointerup',e=>{
    if(gesture?.id!==e.pointerId)return;
    steer(point(e));
    if(e.clientY-gesture.y>Math.max(28,board.clientHeight*.077))drop();
    gesture=null;
  });
  board.addEventListener('lostpointercapture',()=>{gesture=null;});
  $('#tilt').onclick=lean;
  $('#rotate').onclick=()=>change(false);
  $('#swap').onclick=()=>change(true);
  $('#fall').onclick=drop;
  $('#pause').onclick=()=>openMenu('pause');
  $('#help').onclick=()=>openMenu('help');
  $('#mode').onclick=()=>openMenu('choose');

  function node(tag,value,parent=content,css=''){
    const el=document.createElement(tag);
    if(css)el.className=css;
    if(value)el.textContent=value;
    parent.appendChild(el);return el;
  }
  function action(key,callback,css='',parent=content){
    const el=node('button',t(key),parent,css);el.onclick=callback;return el;
  }
  function closeMenu(){
    dialog.close();menu='';last=0;run();
  }
  function openMenu(name){
    gesture=null;
    save();
    if(!dialog.open)previous=document.activeElement;
    menu=name;
    showMenu();
    if(!dialog.open)dialog.showModal();
    const focus=name==='help'?$('#close'):content.querySelector('.main')||content.querySelector('button');
    (focus||$('#close')).focus({preventScroll:true});
    dialog.querySelector('#content').scrollTop=0;
  }
  function showMenu(){
    content.replaceChildren();
    $('#heading').textContent=t(menu==='end'?result:menu);
    $('#close').style.visibility=menu==='end'?'hidden':'';
    const again=()=>start(game.id);
    if(menu==='help'){
      for(const k of ['guide','physics','control','lean','scoring','keys'])node('p',t(k));
      action('resume',closeMenu,'main');
    }else if(menu==='choose'){
      const resume=id=>{
        const slot=book.slots[Number(!!id)];
        if(slot?.id===id){
          if(id===game.id&&phase!=='end')closeMenu();
          else {closeMenu();spawn(unpack(slot));}
        }else start(id);
      };
      const endless=action('endless',()=>resume(0),'main');
      if(book.slots[0]?.started)endless.textContent+=' · '+book.slots[0].score;
      const stars=book.stars.filter((n,i)=>n && n<=par[i]).length;
      node('div',t('challenge')+' · '+book.stars.filter(Boolean).length+' / '+levels.length+'     ★ '+stars);
      const list=node('div','',content,'levels');
      levels.forEach((level,i)=>{
        const button=node('button','',list,book.stars[i]?'solved':'');
        button.textContent=pad(i+1)+(book.stars[i]?(book.stars[i]<=par[i]?' ★':' ✓'):'');
        node('small',goal(level)+' ×'+level.n,button);
        const active=book.slots[1]?.id===i+1;
        button.setAttribute('aria-current',String(active));
        const record=(book.stars[i]?t('moves',{n:book.stars[i]})+' · ':'')+t('par',{n:par[i]});
        button.setAttribute('aria-label',label(i+1)+' · '+goal(level)+' ×'+level.n+' '+record);
        if(record)button.title=record;
        button.onclick=()=>resume(i+1);
      });
      if(book.slots[1]?.started)node('small',t('replace'));
    }else if(menu==='pause'){
      node('div',label(game.id)+' · '+(game.id?goalText():t('score')+' '+game.score));
      node('div',t('ribbons')+' '+game.ribbons+'   ·   '+t('chain')+' ×'+game.bestChain,content,'detail');
      if(game.id)node('small',t('par',{n:par[game.id-1]}));
      action('resume',closeMenu,'main');
      action('choose',()=>openMenu('choose'));
      action('again',again);
    }else{
      node('b',game.id?goalText():String(game.score));
      node('div',game.id?label(game.id)+' · '+t('moves',{n:game.turn}):t('best')+' '+book.best);
      node('div',t('ribbons')+' '+game.ribbons+'   ·   '+t('chain')+' ×'+game.bestChain,content,'detail');
      if(game.id)node('small',(result==='won' && game.turn<=par[game.id-1]?'✓ ':'')+t('par',{n:par[game.id-1]}),content,'medal');
      const next=result==='won'&&game.id<levels.length;
      if(next)action('continue',()=>start(game.id+1),'main');
      const pair=node('div','',content,'pair');
      action('again',again,next?'':'main',pair);
      action('choose',()=>openMenu('choose'),'',pair);
    }
    if(memoryOnly)node('small',t('memory'));
  }
  function dismiss(){
    if(phase==='end'){openMenu('end');return;}
    closeMenu();
    previous?.focus({preventScroll:true});
  }
  $('#close').onclick=dismiss;
  dialog.addEventListener('cancel',e=>{e.preventDefault();dismiss();});
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||window.BooplandLoader)return;
    const k=e.key.toLowerCase();
    if(dialog.open){
      if(k==='p'&&menu==='pause'&&!e.repeat)closeMenu();
      return;
    }
    if(k==='p'||k==='escape'){e.preventDefault();if(!e.repeat)openMenu('pause');return;}
    if(k===' '&&e.target.closest('a,button'))return;
    if(!['arrowleft','arrowright','arrowdown','arrowup',' ','r','c','t'].includes(k))return;
    e.preventDefault();
    if(!ready())return;
    if(k==='arrowleft'||k==='arrowright')steer(game.x+(k==='arrowleft'?-1:1)*(e.shiftKey?1:5));
    else if(!e.repeat){
      if(k===' '||k==='arrowdown')drop();
      else if(k==='t')lean();
      else change(k==='c');
    }
  });
  function suspend(){
    if(!dialog.open&&game.started&&phase!=='end')openMenu('pause');
    save();
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else run();});
  window.addEventListener('blur',()=>{if(game.started&&!dialog.open)suspend()});
  window.addEventListener('pagehide',suspend);
  window.addEventListener('pageshow',run);
  window.addEventListener('boopland:languagechange',()=>{
    hud();
    if(phase==='aim')predict();else labelBoard();
    if(dialog.open)showMenu();
    if(burst)updateBurst();else $('#announce').textContent='';
    draw();
  });
  Art.resize();
  const current=unpack(book.slots[book.current]) || unpack(book.slots[1-book.current]);
  spawn(current||Sand.create((window.BooplandFeed?.pick(levels.length) ?? -1) + 1,1+Math.floor(Math.random()*4294967294)));
  if(current?.started)openMenu('pause');
  new ResizeObserver(resize).observe(board);
  window.addEventListener('resize',resize);
})();
