(() => {
  'use strict';
  const $=s=>document.querySelector(s),canvas=$('canvas'),dialog=$('dialog'),body=$('#body'),
    actions=$('#actions'),lang=window.BooplandI18n,T=(k,v)=>lang.t('raindrop-trip.'+k,v),
    reduce=matchMedia('(prefers-reduced-motion:reduce)'),store='boopland:raindrop-trip:1';
  const N=Windows.length,ids=['up','right','down','left'],arrows=['↑','→','↓','←'];
  let level=0,l,s,best=Array(N).fill(0),history=[],path='',end='',sheet='',pointer=null,
      move=null,plan=null,guide='',notice='',queue='',frozen=0,lastDraw=0,dirty=true,loaded=false,blocked=false;
  const totalStars=()=>best.reduce((a,v,i)=>a+(v?Rain.stars(Windows[i],v):0),0);
  const badge=(n=3)=>[1,2,3].map(i=>'<svg aria-hidden="true" class="'+(n>=i?'on':'')+'"><use href="#star"/></svg>').join('');
  const number=n=>String(n).padStart(2,'0');
  function save(){
    try{(window.BooplandFeed?.storage ?? localStorage).setItem(store,JSON.stringify({level,best,path:end?'':move?.result?path.slice(0,-1):path}))}
    catch{blocked=true}
  }
  function restore(){
    let data;
    try{data=JSON.parse((window.BooplandFeed?.storage ?? localStorage).getItem(store))}catch{}
    if(Array.isArray(data?.best))best=best.map((_,i)=>{
      const n=data.best[i];return Number.isSafeInteger(n)&&n>=Windows[i].par&&n<=9999?n:0;
    });
    if(Number.isInteger(data?.level)&&data.level>=0&&data.level<N)level=data.level;
    if (window.BooplandFeed) level = window.BooplandFeed.pick(N);
    l=Windows[level];s=l.start;
    if(typeof data?.path==='string'&&/^[URDL]{1,9999}$/.test(data.path)){
      for(const d of data.path){
        const r=Rain.tilt(l,s,d);
        if(!r||r.result){s=l.start;path='';history=[];break}
        history.push(s);s=r.end;path+=d;
      }
    }
    if(path&&Rain.solve(l,s)===''){path='';s=l.start;history=[]}
    save();
  }
  function resize(){
    if(!loaded)return;
    pointer=null;plan=null;guide='';
    const stage=$('#stage'),scale=Math.min(stage.clientWidth/Glass.W,stage.clientHeight/Glass.H,1.38);
    canvas.style.width=Glass.W*scale+'px';canvas.style.height=Glass.H*scale+'px';
    Glass.background(canvas,l,Math.max(1,Math.min(3,scale*devicePixelRatio)));
    update();render(performance.now());
  }
  function render(now){
    if(!loaded||document.hidden)return;
    const t=sheet?frozen:now;
    const demo=!level&&!path&&!pointer&&!sheet&&!notice&&!guide&&!best[0];
    Glass.draw(l,s,demo?Rain.tilt(l,s,'R',true):plan,move,t,reduce.matches);dirty=false;lastDraw=t;
  }
  function update(){
    dirty=true;
    const n=path.length,water=l.quota-Rain.sum(s.need),stats={n,par:l.par,water,goal:l.quota,i:level+1};
    $('#map b').textContent=number(level+1)+' / '+N;
    $('#goal b').textContent=water+' / '+l.quota;
    $('#count b').textContent=n;
    $('#count strong').textContent=l.par;
    $('#count .stars').innerHTML=badge();
    $('#map').ariaLabel=T('levels')+' · '+T('stage',stats);
    $('#goal').ariaLabel=T('amount',stats);
    $('#count').ariaLabel=T('steps',stats);
    $('#prev').disabled=!n;
    const status=$('#status');
    status.className=notice?'warn':'';
    let tip=l.tip;
    if(level===0&&n&&!end){
      const dir=Rain.solve(l,s)?.[0];
      tip=dir==='D'&&s.drops[0].p===12?'finish':ids[Rain.dirs.indexOf(dir)]||'dew';
    }
    status.textContent=notice?T(notice):guide?arrows[Rain.dirs.indexOf(guide)]+'  '+T(ids[Rain.dirs.indexOf(guide)]):T(tip);
    canvas.ariaLabel=[T('board'),T('stage',stats),T('amount',stats),T('steps',stats),status.textContent].join(' · ');
    if(sheet)content();
  }
  function add(tag,text,root=body,cls=''){
    const el=document.createElement(tag);el.className=cls;el.textContent=text;root.append(el);return el;
  }
  function action(key,fn,main=false){
    const b=add('button',T(key),actions,'paper'+(main?' main':''));
    b.onclick=fn;
  }
  // After a fast flick Chrome can suppress the first synthesized click on
  // the results sheet. Accept a single, stationary tap on the same button.
  let press=null;
  actions.addEventListener('touchstart',e=>{
    const b=e.target.closest('button');
    press=b&&e.touches.length===1?{b,t:e.touches[0]}:null;
  },{passive:true});
  actions.addEventListener('touchcancel',()=>{press=null});
  actions.addEventListener('touchend',e=>{
    const start=press,t=e.changedTouches[0];press=null;
    if(!start||!e.cancelable||e.touches.length||t.identifier!==start.t.identifier)return;
    if(Math.hypot(t.clientX-start.t.clientX,t.clientY-start.t.clientY)>12)return;
    if(!start.b.contains(document.elementFromPoint(t.clientX,t.clientY)))return;
    e.preventDefault();
    start.b.click();
  },{passive:false});
  function content(){
    const old=document.activeElement;
    const focusIndex=[...dialog.querySelectorAll('button')].indexOf(old);
    body.replaceChildren();actions.replaceChildren();
    $('#heading').textContent=T(sheet==='won'&&level===N-1?'last':end===sheet&&sheet!=='won'?'fail':sheet);
    $('#exit').disabled=sheet===end;
    $('#local').hidden=!blocked;
    const summary=T('stage',{i:level+1})+' · '+T('steps',{n:path.length,par:l.par});
    if(sheet==='help'){
      for(const [kind,k] of [['drop','how'],['dew','collect'],[3,'stop'],[4,'danger'],['split','divide'],[0,'pot']]){
        const row=add('div','',body,'guide');row.append(Glass.icon(kind));add('span',T(k),row);
      }
      add('p',T('score',{n:l.par,m:l.par+2}));
      action('ok',resume,true);
    }else if(sheet==='pause'||sheet==='restart'){
      add('p',summary);
      add('p',T('score',{n:l.par,m:l.par+2}));
      if(sheet==='pause'){
        action('levels',()=>show('levels'));action('resume',resume,true);
      }else{action('cancel',resume);action('retry',()=>start(level),true)}
    }else if(sheet==='levels'){
      add('p','★ '+totalStars()+' / '+N*3);
      const grid=add('div','',body,'levels');
      Windows.forEach((w,i)=>{
        const stars=best[i]?Rain.stars(w,best[i]):0;
        const btn=add('button',number(i+1),grid,'paper'+(i===level?' current':''));
        add('i','',btn,'stars').innerHTML=badge(stars);
        btn.ariaLabel=T('stage',{i:i+1})+' · '+T('record',{s:stars,n:best[i]||'–'});
        btn.onclick=()=>i===level&&!end?resume():start(i);
      });
    }else if(sheet==='won'){
      const pic=Glass.icon(1+level%2);pic.style.width=pic.style.height='min(11dvh,100px)';
      body.append(pic);
      const score=add('div','',body,'stars'),stars=Rain.stars(l,path.length);
      score.innerHTML=badge(stars);score.setAttribute('role','img');score.ariaLabel=T('record',{s:stars,n:best[level]});
      add('p',summary);add('p',T('best',{n:best[level]})+' · ★ '+totalStars()+' / '+N*3);
      action('retry',()=>start(level));
      if(level===N-1)action('levels',()=>show('levels'),true);
      else action('next',()=>start(level+1),true);
    }else{
      const pic=Glass.icon(sheet==='dry'?4:0);pic.style.width=pic.style.height='min(12dvh,104px)';
      body.append(pic);add('p',T(sheet));add('p',summary);
      action('levels',()=>show('levels'));action('retry',()=>start(level));action('undo',undo,true);
    }
    if(dialog.open&&focusIndex>=0)dialog.querySelectorAll('button')[focusIndex]?.focus({preventScroll:true});
  }
  function show(name){
    if(!loaded)return;
    pointer=null;plan=null;guide='';queue='';notice='';
    if(!sheet)frozen=performance.now();
    sheet=name;update();if(!dialog.open)dialog.showModal();
    body.scrollTop=0;
    if(sheet==='levels')$('.current')?.scrollIntoView({block:'nearest'});
    ($('#actions .main')||$('.current')||$('#exit')).focus({preventScroll:true});
  }
  function resume(){
    if(end){show(end);return}
    if(sheet&&move)move.start+=performance.now()-frozen;
    sheet='';dialog.close();update();
  }
  function start(n){
    level=n;l=Windows[n];s=l.start;path='';history=[];end='';notice='';guide='';queue='';pointer=null;move=null;plan=null;
    resume();resize();save();
  }
  function undo(){
    if(!history.length)return;
    s=history.pop();path=path.slice(0,-1);move=null;plan=null;end='';notice='';guide='';queue='';pointer=null;
    resume();save();
  }
  function finish(){
    s=move.end;move=null;
    end=Rain.status(l,s);
    if(!end&&Rain.solve(l,s)==='')end='stuck';
    if(end==='won')best[level]=Math.min(best[level]||Infinity,path.length);
    save();update();render(performance.now());
    if(end)show(end);
    else if(queue){const d=queue;queue='';play(d)}
  }
  function play(dir){
    if(!loaded||sheet||end)return;
    if(move){queue=dir;return}
    plan=null;guide='';notice='';
    const r=Rain.tilt(l,s,dir,true);
    if(!r){notice='wall';update();return}
    history.push(s);path+=dir;
    move=r;move.start=performance.now();let time=0;
    for(const [i,step] of r.steps.entries()){
      step.time=time;step.ms=reduce.matches?12:Math.max(65,125-i*22);time+=step.ms;
      if(step.events.some(e=>e.type==='split'))time+=reduce.matches?0:160;
    }
    move.duration=time+(reduce.matches?10:r.result?460:140);
    save();update();
  }
  function hint(){
    if(sheet||!loaded)return;
    if(move){queue='';finish();if(sheet)return}
    const answer=Rain.solve(l,s);
    if(!answer){if(answer===''){end='stuck';show(end)}return}
    guide=answer[0];plan=Rain.tilt(l,s,guide,true);notice='';update();
  }
  function frame(now){
    requestAnimationFrame(frame);
    if(!loaded||sheet||document.hidden)return;
    if(move&&now>=move.start+move.duration)finish();
    if(dirty||move&&now-lastDraw>=12||!reduce.matches&&now-lastDraw>=100)render(now);
  }
  $('#pause').onclick=()=>show('pause');
  $('#info').onclick=()=>show('help');
  $('#map').onclick=()=>show('levels');
  $('#prev').onclick=undo;$('#hint').onclick=hint;
  $('#again').onclick=()=>{if(loaded)path?show('restart'):start(level)};
  $('#exit').onclick=resume;
  dialog.oncancel=e=>{e.preventDefault();resume()};
  canvas.addEventListener('pointerdown',e=>{
    if(!loaded||sheet||pointer||!e.isPrimary||e.button!==0)return;
    pointer={id:e.pointerId,x:e.clientX,y:e.clientY,dir:''};
    canvas.setPointerCapture(e.pointerId);
    guide='';notice='';plan=null;update();
  });
  function direction(e){
    const x=e.clientX-pointer.x,y=e.clientY-pointer.y;
    return Math.max(Math.abs(x),Math.abs(y))<Math.max(10,Math.min(22,canvas.clientWidth*.04))?'':Math.abs(x)>Math.abs(y)?x>0?'R':'L':y>0?'D':'U';
  }
  canvas.addEventListener('pointermove',e=>{
    if(pointer?.id!==e.pointerId)return;
    const dir=direction(e);
    if(pointer.dir===dir)return;
    pointer.dir=dir;plan=dir&&!move?Rain.tilt(l,s,dir,true):null;dirty=true;
  });
  canvas.addEventListener('pointerup',e=>{
    if(pointer?.id!==e.pointerId)return;
    const dir=direction(e);pointer=null;plan=null;dirty=true;
    if(dir)play(dir);
  });
  for(const name of ['pointercancel','lostpointercapture'])canvas.addEventListener(name,e=>{
    if(pointer?.id===e.pointerId){pointer=null;plan=null;dirty=true}
  });
  window.addEventListener('keydown',e=>{
    if(sheet||e.altKey||e.metaKey||e.ctrlKey||e.repeat)return;
    const d=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key);
    if(d>=0){e.preventDefault();play(Rain.dirs[d])}
    if(e.key==='Escape'){e.preventDefault();show('pause')}
    if(e.key==='Backspace'){e.preventDefault();undo()}
  });
  function hidden(){
    if(!loaded)return;
    if(!sheet&&(path||pointer))show('pause');
    save();
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)hidden()});
  window.addEventListener('pagehide',hidden);
  window.addEventListener('boopland:languagechange',()=>{if(loaded)update()});
  const init=Glass.ready.then(()=>{
    restore();loaded=true;resize();new ResizeObserver(resize).observe($('#stage'));requestAnimationFrame(frame);
    if(path)show('pause');
  });
  window.BooplandLoader?.waitFor(init);
})();
