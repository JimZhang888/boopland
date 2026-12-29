(() => {
  'use strict';
  // Keep the loader's retry screen in control if an earlier download failed.
  if (!window.BooplandI18n || typeof NightWatch==='undefined' || typeof Quilt==='undefined' || typeof BedtimeArt==='undefined' ||
      BooplandI18n.t('cozy-cat-quilt.title')==='cozy-cat-quilt.title') return;
  const $=id=>document.getElementById(id);
  const Q=Quilt,W=NightWatch, t=(key,values)=>BooplandI18n.t('cozy-cat-quilt.'+key,values);
  const bed=$('bed'), ctx=bed.getContext('2d'), modal=$('modal'), content=$('content');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const key='boopland:cozy-cat-quilt:v1';
  let level, sheet, stats, grips, gesture, undo=[], pulls=0, won=false, saved=true;
  let suggestion=null, warmedAt=[];
  let page=null, frame=0, last=0, seconds=0, dirty=true, startedAt=0;
  // Fractional coordinates preserve edge cases across restarts. Album entries
  // use the same pose, pattern seed and drape as the final print.
  function pack(points){return points.flatMap(p=>[p.x,p.y]);}
  function unpack(grid) {
    if(!Array.isArray(grid)||grid.length!==Q.count*2||
       !grid.every((v,i)=>Number.isFinite(v)&&v>=(i%2?90:25)&&v<=(i%2?689:616))) return null;
    return Array.from({length:Q.count},(_,i)=>({x:grid[i*2],y:grid[i*2+1]}));
  }
  const valid=n=>Number.isSafeInteger(n)&&n>=0&&n<1e8;
  const tabSave = window.BooplandProgress({
    merge(next, other, before) {
      if (other.v !== 1 || !Array.isArray(other.photos)) return;
      if (valid(other.frontier)) next.frontier = Math.max(next.frontier,other.frontier);
      const incoming = other.photos.filter(p => valid(p?.id) && valid(p.pulls) && valid(p.best) && unpack(p.grid));
      const byId = photos => new Map(photos.map(p => [p.id,p]));
      const prior = byId(Array.isArray(before.photos) ? before.photos : []);
      const merged = byId(incoming);
      for (const photo of next.photos) {
        const old = prior.get(photo.id), saved = merged.get(photo.id);
        if (!saved) {
          merged.set(photo.id,photo);
          continue;
        }
        // A favourite belongs to its original pose, even if a replay used fewer pulls.
        const unchanged = JSON.stringify(photo) === JSON.stringify(old);
        const keep = unchanged || saved.starred && !old?.starred ||
          (saved.score?.stars || 0) > (photo.score?.stars || 0) && !photo.starred;
        const chosen = keep ? saved : photo;
        chosen.best = Math.min(photo.best,saved.best);
        if (!!photo.starred !== !!old?.starred) chosen.starred = !!photo.starred;
        else if (!saved.starred) delete chosen.starred;
        merged.set(photo.id,chosen);
      }
      next.photos = [...merged.values()].sort((a,b) => a.id-b.id);
    }
  });
  function read(){
    try {
      const data=JSON.parse(tabSave.getItem(key));
      if(data?.v===1 && Array.isArray(data.photos)) {
        const photos=data.photos.filter(p=>valid(p?.id)&&valid(p.pulls)&&valid(p.best)&&unpack(p.grid));
        return {photos,current:data.current,frontier:valid(data.frontier)?data.frontier:0};
      }
    } catch { /* Storage is optional. */ }
    return {photos:[],frontier:0};
  }
  const book=read();
  // v1 photos stay readable. The optional watch is a checkpoint, independent
  // of the album. Reconstruct the pose from the schedule, never from wall time.
  let mode='guard',plan,clock,slide,portrait,braces=[];
  function shufflePlan(previous=0){
    const choices=[1,2,3,4,5,6].filter(i=>i!==previous);
    return W.plan(level,choices[Math.floor(Math.random()*choices.length)]);
  }
  const nextMove=()=>plan.events.findIndex(e=>e.start>clock.time);
  const tug=(from,event)=>W.tug(level,from,event,braces.includes(plan.events.indexOf(event)));
  const warm=()=>stats.every(s=>s.warm);
  const guarding=()=>!!clock&&!won;
  const currentEvent=()=>plan.events.find(e=>clock.time>=e.at&&clock.time<e.stop);
  const moving=()=>guarding()&&clock.time>=currentEvent()?.start;
  const progress=e=>Q.clamp((clock.time-e.start)/(e.stop-e.start),0,1);
  const result=()=>W.result(clock);
  // Keep the last fully tucked pose for the print, even on a restless
  // night. The score always covers the entire watch, including its end.
  function remember(){
    if(!clock||!warm()||moving()||gesture)return;
    portrait={grid:pack(sheet),pose:plan.events.filter(e=>clock.time>=e.stop).length};
    if(plan.variant)portrait.variant=plan.variant;
  }
  function save(){
    try {
      const current={id:level.id,grid:pack(gesture?.cancel||gesture?.start||sheet),pulls,won,mode};
      if(plan.variant){current.variant=plan.variant;current.braces=braces;}
      if(clock){
        current.watch=clock;
        current.portrait=portrait;
        if(slide)current.from=pack(slide.from);
      }
      tabSave.setItem(key,JSON.stringify({v:1,current,photos:book.photos,frontier:book.frontier}));
      saved=true;
    } catch {saved=false;}
  }
  function check(){
    const poly=Q.outline(sheet),previous=stats;
    stats=level.cats.map(c=>Q.coverage(c,poly));
    if(gesture)stats.forEach((s,i)=>{
      if(s.warm&&!previous[i].warm)warmedAt[i]=seconds;
    });
    suggestion=null;
    grips=Q.grips(level,sheet,stats);
    dirty=true;
  }
  function openNight(id,record) {
    abort();
    for(const animation of bed.getAnimations())animation.cancel();
    level=Q.level(id);level.pillows=level.cats;
    const prior=plan?.variant;
    plan=W.plan(level,record?.variant);
    if(mode==='mix'&&!record)plan=shufflePlan(prior);
    if(mode==='mix'&&!plan.variant)mode='guard';
    braces=[];slide=portrait=null;
    const grid=unpack(record?.grid);
    sheet=grid||level.rest;
    pulls=valid(record?.pulls)?record.pulls:0;
    clock=grid&&W.restore(record.watch,plan.end);
    if(clock){
      mode=plan.variant?'mix':'guard';
      if(plan.variant&&Array.isArray(record.braces)){
        braces=[...new Set(record.braces.filter(i=>Number.isInteger(i)&&i>=0&&i<plan.events.length))]
          .slice(0,plan.braces);
      }
      const photo=record.portrait;
      if(valid(photo?.pose)&&photo.pose<=plan.events.length&&unpack(photo.grid))portrait=photo;
      for(const e of plan.events){
        if(clock.time>=e.stop)level.cats=e.to;
        else if(clock.time>=e.start){
          level.cats=W.pose(e,reduced.matches?Number(progress(e)>=.5):progress(e));
          const from=unpack(record.from);
          if(from)slide={from,...tug(from,e)};
        }
      }
    }
    check();
    if(clock&&!portrait)remember();
    won=clock?clock.time>=plan.end:!!record?.won&&warm();
    undo=[];warmedAt=[];startedAt=seconds;
    save();label();paint();
  }
  function finish() {
    remember();
    won=true;
    slide=null;
    const id=level.id;
    book.frontier=Math.max(book.frontier,id+1);
    const prev=book.photos.find(p=>p.id===id);
    const photo=prev?.starred ? prev : {id,pulls,...(portrait||{grid:pack(sheet)})};
    if(clock&&!prev?.starred)photo.score=result();
    photo.best=Math.min(pulls,prev?.best??Infinity);
    book.photos=book.photos.filter(p=>p.id!==id).concat(photo).sort((a,b)=>a.id-b.id);
    save();label();invalidate();
    if(!reduced.matches)bed.animate([
      {transform:'scale(1)',filter:'brightness(1)'},
      {transform:'scale(.99)',filter:'brightness(1.16)',offset:.24},
      {transform:'rotate(-1.6deg) scale(.93)',filter:'brightness(1)'}
    ],{duration:490,easing:'ease-out'});
  }
  function say(id,text){
    if($(id).textContent!==text)$(id).textContent=text;
  }
  function message(key,tone='',values={}){
    say('hint',t(key,values));
    $('hint').dataset.tone=tone;
  }
  function feedback(){
    const n=stats.length,x=stats.filter(s=>s.warm).length;
    say('count',won&&clock?t('exposed',{n:Math.round(clock.loss*10)/10}):t(clock?'warmCount':'count',{x,n}));
    if(won)return;
    if(!clock){
      if(warm()&&gesture)message(mode==='easy'?'release':'begin','warm');
      else if(mode==='mix'&&!pulls)message('mixIntro');
      else if(!level.id&&!pulls)message('start');
      else message(grips.length&&pulls?'paw':pulls>=3?'tip':'pull');
      return;
    }
    const event=currentEvent(),left=Math.ceil(plan.end-clock.time);
    say('timer',t('timer',{n:left}));
    if(plan.variant){
      const next=nextMove(),reserved=braces.includes(next);
      $('brace').disabled=next<0||moving()||(!reserved&&braces.length===plan.braces);
      $('brace').setAttribute('aria-pressed',String(reserved));
      say('brace',reserved?t('unbrace'):t('brace',{n:plan.braces-braces.length}));
    }
    $('elapsed').style.width=(clock.time/plan.end*100)+'%';
    if(event&&(warm()||moving()||!clock.cold))message(event.kind,'alert');
    else if(!warm()){
      if(clock.cold>=W.wake)message('awake','alert');
      else if(clock.cold>=W.grace)message('chilly','cold',{n:Math.ceil(W.wake-clock.cold)});
      else message('fix','cold',{n:Math.ceil(W.grace-clock.cold)});
    }else if(clock.time<plan.events[0].at)message('started','warm');
    else if(clock.time<plan.events[1].at)message('goal','warm');
    else message(left<=6?'soon':'quiet','warm');
  }
  function label(){
    document.querySelector('main').classList.toggle('won',won);
    say('night',t('night',{n:level.id+1}));
    $('goodnight').hidden=!won;
    $('score').hidden=!won||!clock;
    $('modes').hidden=won||!!clock;
    $('watch').hidden=!guarding();
    $('brace').hidden=!guarding()||!plan.variant;
    if(!guarding())say('timer','');
    if(!won)say('goodnight','');
    if(!won||!clock)say('score','');
    $('pause').hidden=!guarding();
    $('undo').hidden=won||!!clock;
    $('undo').disabled=!undo.length;
    $('next').hidden=!won;
    $('next').firstElementChild.textContent=t(level.id+1>=Q.nights?'extra':'next');
    say('guard',t('guard',{n:plan.end}));
    for(const id of ['guard','mix','easy'])$(id).setAttribute('aria-pressed',String(mode===id));
    feedback();
    if(won){
      const kept=book.photos.some(p=>p.id===level.id&&p.starred);
      if(clock){
        const r=result(),stars=document.createElement('span');
        stars.id='stars';
        stars.textContent='★'.repeat(r.stars)+'☆'.repeat(3-r.stars);
        $('goodnight').replaceChildren(stars,' '+t('sleep'+r.stars));
        say('score',t('score',r));
        const tip=r.stars===3?(kept?'favorite':'great'):r.wakes?'faster':'warmer';
        message(saved?tip:'lost');
      }else{
        say('goodnight',t('done'));
        message(!saved?'lost':kept?'retained':pulls===1?'photoOne':'photo','',{x:pulls});
      }
    }
  }
  function hint() {
    if(gesture||won||warm()||moving())return null;
    if(!pulls&&!level.id&&!clock)return {k:Q.N,to:{x:526,y:305}};
    if(!guarding()&&seconds-startedAt<5&&!reduced.matches)return null;
    suggestion??=Q.suggest(level,sheet,stats,grips,radius())||false;
    return suggestion;
  }
  function paint(){
    if(won&&portrait){
      printFrame(ctx,level.id,portrait);
      dirty=false;return;
    }
    const pins=gesture?gesture.fixed:grips;
    const fx={};
    if(gesture?.drop&&!warm())fx.drop=gesture.drop;
    if(guarding()){
      const event=currentEvent();
      fx.cold=clock.cold/W.wake;fx.awake=clock.cold>=W.wake;fx.sleepy=!fx.awake;
      if(event){
        const u=progress(event);
        fx.i=event.i;fx.kind=event.kind;
        fx.cue=!u&&!reduced.matches?Math.sin((clock.time-event.at)*Math.PI*4):0;
        fx.lift=u&&!reduced.matches?Math.sin(u*Math.PI):0;
        fx.p=slide?sheet[slide.k]:Q.local(level.cats[event.i],0,60);
      }
    }
    BedtimeArt.render(ctx,level,sheet,stats,pins,reduced.matches||won?0:seconds,gesture?.k,hint(),won,warmedAt,fx);
    dirty=false;
  }
  function fit(){
    suggestion=null;
    const stage=$('stage'), size=Math.min(stage.clientWidth/640,stage.clientHeight/740);
    bed.style.width=640*size+'px';bed.style.height=740*size+'px';
    const ratio=Q.clamp(size*devicePixelRatio,1,2);
    bed.width=Math.round(640*ratio);bed.height=Math.round(740*ratio);
    ctx.setTransform(bed.width/640,0,0,bed.height/740,0,0);
    paint();
  }
  // A stationary finger follows the moving cloth. A real drag catches it
  // and takes over that fold, without stopping the cats or the night clock.
  function commit(){
    const g=gesture;
    if(!g)return;
    gesture=null;
    if(bed.hasPointerCapture(g.id))bed.releasePointerCapture(g.id);
    if(!g.moved)return;
    slide=null;
    if(!clock){
      undo.push(g.start);
      if(undo.length>80)undo.shift();
    }
    pulls++;startedAt=seconds;
  }
  function advance(dt){
    const before=clock.time,after=Math.min(plan.end,before+dt);
    const event=plan.events.find(e=>before<e.stop&&after>=e.start);
    if(event){
      if(before<event.start){
        if(gesture?.moved){
          pulls++;
          gesture.moved=false;
          gesture.p=gesture.last;
          gesture.cancel=null;
        }
        if(gesture)gesture.drop=null;
        slide={from:sheet,...tug(sheet,event)};
      }
      const u=Math.min(1,(after-event.start)/(event.stop-event.start));
      const progress=reduced.matches?Number(u>=.5):u;
      level.cats=W.pose(event,progress);
      if(slide){
        const grid=W.drape(slide.from,slide.to,progress);
        if(gesture?.moved)gesture.cancel=grid;
        else{
          sheet=grid;
          if(gesture)gesture.start=grid;
        }
      }
      check();
      if(u===1)slide=null;
    }
    W.tick(clock,after-before,warm(),!!event);
    if(event&&after>=event.stop)remember();
    if(after===plan.end){
      commit();finish();
    }else{
      feedback();
      if(Math.floor(before)!==Math.floor(after))save();
    }
  }
  function loop(now) {
    frame=0;
    if(document.hidden||modal.open)return;
    const elapsed=last?now-last:0;
    if(!last||dirty||elapsed>=33) {
      const dt=Q.clamp(elapsed/1000,0,.2);
      seconds+=dt;last=now;
      if(guarding())advance(dt);
      if(dirty||guarding()||(!won&&!reduced.matches))paint();
    }
    if(guarding()||(!won&&!reduced.matches))frame=requestAnimationFrame(loop);
  }
  function invalidate(){
    dirty=true;
    if(!frame&&!document.hidden&&!modal.open)frame=requestAnimationFrame(loop);
  }
  const radius=()=>Q.clamp(24*640/bed.clientWidth,36,63);
  function pointer(e) {
    const b=bed.getBoundingClientRect();
    return {x:(e.clientX-b.left)*640/b.width,y:(e.clientY-b.top)*740/b.height};
  }
  bed.addEventListener('pointerdown',e=>{
    if(gesture||won||modal.open||e.button!==0)return;
    const p=pointer(e);
    const grab=Q.grabAt(sheet,grips,p,radius());
    if(!grab)return;
    const guide=hint();
    const drop=guide&&Q.dist(sheet[guide.k],p)<=radius()?guide.to:null;
    gesture={id:e.pointerId,...grab,p,start:sheet,moved:false,drop};
    bed.setPointerCapture(e.pointerId);
    invalidate();
  });
  function move(e) {
    if(e.pointerId!==gesture?.id)return;
    const {k,p,start,fixed}=gesture,q=pointer(e);
    if(Q.dist(p,q)<4&&!gesture.moved)return;
    gesture.moved=true;
    const dx=Q.clamp(q.x-p.x,34-start[k].x,606-start[k].x);
    const dy=Q.clamp(q.y-p.y,102-start[k].y,679-start[k].y);
    sheet=Q.drag(level,start,k,dx,dy,fixed.map(g=>g.k));
    gesture.last=q;
    check();feedback();invalidate();
  }
  bed.addEventListener('pointermove',move);
  bed.addEventListener('pointerup',e=>{
    if(e.pointerId!==gesture?.id)return;
    move(e);
    const moved=gesture.moved;
    commit();
    if(moved&&!clock&&warm()){
      if(mode==='easy')return finish();
      clock=W.fresh();undo=[];last=0;
    }
    remember();save();label();invalidate();
  });
  function abort(e) {
    if(!gesture||e?.pointerId!=null&&gesture.id!==e.pointerId)return;
    const {start,id,cancel}=gesture;warmedAt=[];
    gesture=null;sheet=cancel||start;
    if(bed.hasPointerCapture(id))bed.releasePointerCapture(id);
    check();label();invalidate();
  }
  bed.addEventListener('lostpointercapture',abort);
  bed.addEventListener('pointercancel',abort);
  bed.addEventListener('contextmenu',e=>e.preventDefault());
  $('undo').onclick=()=>{
    abort();if(won||!undo.length)return;
    sheet=undo.pop();pulls--;startedAt=seconds;
    check();label();save();invalidate();
  };
  for(const id of ['guard','mix','easy'])$(id).onclick=()=>{
    if(clock||won)return;
    if(id!==mode){
      plan=id==='mix'?shufflePlan():W.plan(level);
      braces=[];mode=id;save();label();
    }
  };
  $('brace').onclick=()=>{
    if(!guarding()||!plan.variant||moving())return;
    const next=nextMove();
    if(next<0)return;
    if(braces.includes(next))braces=braces.filter(i=>i!==next);
    else if(braces.length<plan.braces)braces.push(next);
    save();feedback();invalidate();
  };
  function start(id){openNight(id);invalidate();}
  $('reset').onclick=()=>start(level.id);
  $('next').onclick=()=>start(level.id+1);
  function element(tag,text,parent=content) {
    const el=document.createElement(tag);
    if(text!=null)el.textContent=text;
    parent.appendChild(el);return el;
  }
  function action(name,callback,parent=content) {
    const b=element('button',t(name),parent);
    b.className='wide';b.onclick=callback;return b;
  }
  function printFrame(g,id,photo){
    const l=Q.level(id),s=unpack(photo.grid);
    if(photo.pose){
      l.pillows=l.cats;
      l.cats=W.plan(l,photo.variant).events[photo.pose-1]?.to||l.cats;
    }
    const poly=Q.outline(s),status=l.cats.map(c=>Q.coverage(c,poly));
    BedtimeArt.render(g,l,s,status,Q.grips(l,s,status),0,null,null,true);
  }
  function print(photo,scale) {
    const canvas=document.createElement('canvas'),g=canvas.getContext('2d');
    canvas.width=640*scale;canvas.height=740*scale;g.scale(scale,scale);
    printFrame(g,photo.id,photo);
    return canvas;
  }
  function dialog(name,photo) {
    abort();
    page={name,photo};
    $('heading').textContent=photo?t('night',{n:photo.id+1}):t(name);
    content.replaceChildren();
    last=0;
    if(guarding())save();
    if(name==='pause'||name==='help'){
      if(name==='pause'){
        element('p',t('timer',{n:Math.ceil(plan.end-clock.time)})+' · '+t('score',result()));
        action('resume',()=>modal.close()).classList.add('resume');
      }
      ['how','pull','paw','rules','mixGuide','rating','relax'].forEach((key,i)=>{
        const p=element('p');p.className='rule';
        element('b',i+1,p);p.append(t(key));
      });
      if(name==='help')action('resume',()=>modal.close());
      else action('again',()=>{modal.close();start(level.id);});
    } else if(photo) {
      const poster=print(photo,1.5);
      poster.id='picture';content.append(poster);
      if([1,2,3].includes(photo.score?.stars))element('p','★'.repeat(photo.score.stars)+' · '+t('score',photo.score));
      const best=t(photo.best===1?'bestOne':'best',{x:photo.best});
      element('p',photo.score?best+' · '+t('reference'):best);
      const buttons=element('div');buttons.id='actions';
      action('album',()=>dialog('album'),buttons);
      const heart=element('button',null,buttons);
      heart.className='round heart';
      function updateHeart(){
        heart.setAttribute('aria-pressed',String(!!photo.starred));
        heart.title=t(photo.starred?'unkeep':'keep');
        heart.setAttribute('aria-label',heart.title);
        heart.textContent=photo.starred?'♥':'♡';
      }
      updateHeart();
      heart.onclick=()=>{photo.starred=!photo.starred;updateHeart();save();label();};
      action('again',()=>{modal.close();start(photo.id);},buttons);
    } else {
      if(!book.photos.length)element('p',t('empty'));
      if(book.frontier>level.id+(won?1:0))action('resume',()=>{modal.close();start(book.frontier);});
      const grid=element('div');grid.id='photos';
      const sorted=book.photos.slice().sort((a,b)=>Number(!!b.starred)-Number(!!a.starred));
      let shown=0;
      function appendBatch(){
        for(const p of sorted.slice(shown,shown+12)) {
          const b=element('button',null,grid);
          b.setAttribute('aria-label',t('watch')+' · '+t('night',{n:p.id+1}));
          b.append(print(p,.375));element('span',(p.starred?'♥ ':'')+t('night',{n:p.id+1}),b);
          if([1,2,3].includes(p.score?.stars))element('span','★'.repeat(p.score.stars)+'☆'.repeat(3-p.score.stars),b).className='rating';
          b.onclick=()=>dialog('watch',p);
        }
        shown+=12;
        if(shown<sorted.length){
          const more=action('more',()=>{more.remove();appendBatch();});
        }
      }
      appendBatch();
    }
    if(!modal.open)modal.showModal();
    content.scrollTop=0;
    $('close').focus();
  }
  $('pause').onclick=()=>dialog('pause');
  $('help').onclick=()=>dialog('help');
  $('album').onclick=()=>dialog('album');
  $('close').onclick=()=>modal.close();
  modal.addEventListener('close',()=>{page=null;last=0;invalidate();});
  modal.onclick=e=>{
    const r=modal.getBoundingClientRect();
    if(e.target===modal&&(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom))modal.close();
  };
  // Fixed paper grain is independent of the animation frames.
  const tile=document.createElement('canvas');tile.width=tile.height=180;
  const tc=tile.getContext('2d'),grain=tc.createImageData(180,180);
  let seed=139;
  for(let i=0;i<grain.data.length;i+=4) {
    seed=Math.imul(seed,48271)>>>0;
    grain.data[i]=grain.data[i+1]=grain.data[i+2]=seed%183+73;
    grain.data[i+3]=255;
  }
  tc.putImageData(grain,0,0);
  document.documentElement.style.setProperty('--texture','url('+tile.toDataURL()+')');
  if(['easy','mix'].includes(book.current?.mode))mode=book.current.mode;
  openNight(valid(book.current?.id)?book.current.id:0,book.current);
  fit();invalidate();
  if(guarding())dialog('pause');
  new ResizeObserver(()=>{abort();fit();}).observe($('stage'));
  window.addEventListener('boopland:languagechange',()=>{
    abort();label();if(modal.open&&page)dialog(page.name,page.photo);
  });
  function suspend(){
    abort();last=0;
    if(guarding()){
      save();
      if(!modal.open)dialog('pause');
    }
  }
  window.addEventListener('blur',suspend);
  window.addEventListener('pagehide',suspend);
  window.addEventListener('pageshow',()=>{last=0;invalidate();});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)suspend();else {last=0;invalidate();}
  });
  window.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&guarding()&&!modal.open){e.preventDefault();dialog('pause');}
  });
  reduced.addEventListener('change',invalidate);
})();
