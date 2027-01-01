(() => {
  'use strict';
  const F = WoodlandField, Art = WoodlandArt, $ = id => document.getElementById(id);
  const t = (key, values) => BooplandI18n.t('woodland-shutter.' + key, values);
  const ns = 'http://www.w3.org/2000/svg';
  const two = n => String(n).padStart(2,'0');
  const stage = $('stage'), dialog = $('dialog'), body = $('dialog-body');
  const J=WoodlandJournal;
  let memory=false;
  const pendingWrites=new Set();
  const read=k=>{try{return (window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(k)}catch{memory=true;return null}};
  const save=(k,v)=>{try{(window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).setItem(k,v);pendingWrites.delete(k)}catch{pendingWrites.add(k)}memory=pendingWrites.size>0};
  let today=F.daily(), outingDay=today.day;
  const book=J.load(read,today),best=book.best;
  let state=book.state,view,ready=false;
  let sound=read(J.legacy+'.audio')==='on',audio=null;
  let latest=state.shots.at(-1),noteTimer=0,phaseKey='',locked=false;
  let previousTime=null,raf=0,dialogView=null,pointer=null;
  const held=new Set();
  let waiting=!state.shots.length&&!state.time;
  if(waiting)state.time=3.65;
  function persist(){
    if(!ready||waiting)return;
    if(outingDay!==today.day){
      // A roll can span midnight. Merge its photos without replacing a newer outing.
      let peer;
      try { peer=JSON.parse(read(J.key)); } catch {}
      if(peer?.daily?.day===today.day && peer.state?.route===today.route){
        J.merge(book,J.load(read,today));
        J.save({...book,state:peer.state},save);
        return;
      }
    }
    J.save(book,save);
  }
  const put=(el,value)=>{if(el.textContent!==value)el.textContent=value};
  const label=(el,value)=>{el.title=value;el.setAttribute('aria-label',value)};
  const routeName=r=>t('site'+Math.floor(r/3))+' · '+t('time'+r%3);
  const goal=()=>F.brief(state.route,state.route===today.route?today:null);
  const count=()=>best.filter(Boolean).length+' / 18';
  const stars=n=>'★'.repeat(n)+'☆'.repeat(3-n);
  function checkDay(){
    const date=F.daily();
    if(today.day===date.day)return;
    today=date;book.daily={day:today.day,stars:0};translate();
  }
  function unlockSound() {
    if (!sound) return;
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!audio && Audio) audio = new Audio();
      if (audio?.state === 'suspended') audio.resume().catch(()=>{});
    } catch { /* All game cues are visible in the scene. */ }
  }
  function tone(type) {
    if (!sound || !audio || audio.state !== 'running' || document.hidden) return;
    const osc = audio.createOscillator(), gain = audio.createGain(), now = audio.currentTime;
    const shutter = type === 'shot', duration = shutter ? .065 : .16;
    osc.type = shutter ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(shutter ? 240 : type==='focus' ? 590 : 1070,now);
    osc.frequency.exponentialRampToValueAtTime(shutter ? 52 : type==='focus' ? 700 : 1460,now+duration);
    gain.gain.setValueAtTime(.0001,now);
    gain.gain.exponentialRampToValueAtTime(shutter ? .09 : .045,now+.012);
    gain.gain.exponentialRampToValueAtTime(.0001,now+duration);
    osc.connect(gain); gain.connect(audio.destination);
    osc.onended=()=>{osc.disconnect();gain.disconnect();};
    osc.start(now); osc.stop(now+duration);
  }
  function artSvg(inner, box, cls='') {
    const svg=document.createElementNS(ns,'svg');
    svg.setAttribute('viewBox',box); svg.setAttribute('aria-hidden','true');
    if (cls) svg.setAttribute('class',cls);
    svg.innerHTML=inner;
    return svg;
  }
  function textNode(tag,content,cls) {
    const el=document.createElement(tag); if(cls) el.className=cls; el.textContent=content; return el;
  }
  function button(label, action, className='') {
    const btn=textNode('button',label,className); btn.type='button'; btn.onclick=action; return btn;
  }
  function speciesName(index){ return t(index===null?'empty':'bird'+index); }
  function printLabel(shot){return t('photo',{name:speciesName(shot.index),n:shot.total});}
  function birdDrawing(p,focus) {
    if (!p) return '';
    const blur=(1-focus)*.48;
    return '<g style="filter:blur('+blur.toFixed(2)+'px)">'+Art.liveBird(p)+'</g>';
  }

  const live=()=>F.fieldView(state,view);
  function resize(){
    const w=stage.clientWidth,h=stage.clientHeight;
    if(w<1||h<1)return;
    view=F.world(w,h);
    $('land').setAttribute('viewBox','0 0 '+view.w+' '+view.h);
    stamp='';refreshScene();
  }
  function makePrint(shot,cls=''){
    const {camera:c,view:v,time,i,focus}=shot;
    return artSvg(Art.scene(i,v)+birdDrawing(F.pose(i,time,v),focus)+Art.foreground(i,v)+
      (time<F.cueEnd?Art.sign(i,v,time):''),[c.x-c.w/2,c.y-c.h/2,c.w,c.h].join(' '),cls);
  }
  const portrait=(i,active=false)=>artSvg(Art.bird(i,active?{wave:1,beak:1}:{}),'-53 -48 100 82');
  function card(i){
    const b=button('',()=>openPanel('species',i),'card'+(best[i]?' caught':''));
    b.dataset.bird=i;
    const rare=F.rare.includes(i);
    b.append(textNode('span',rare?'✦ '+t('rare'):two(i+1),'number'),
      portrait(i),textNode('strong',speciesName(i)),textNode('span',best[i]?'✓':'','seal'));
    label(b,[speciesName(i),t('act'+i),best[i]?t('best',{n:best[i]}):t('unknown')].join(' · '));
    return b;
  }
  function journal(){
    put($('count'),count()+' ›');
    put($('visitors'),t('visitors'));
    $('guide').replaceChildren(...F.routes[state.route].map(card));
    stamp='';
  }
  function summary(){
    const r=state.route,daily=r===today.route;
    put($('daily'),(book.daily.stars===3?'✓ ':'✦ ')+t('daily'));
    put($('route').querySelector('span'),routeName(r));
    const g=goal();
    put($('mission'),stars(F.stars(state.shots,g))+'  '+(daily?t('daily'):t('mission'))+' ›');
    label($('mission'),speciesName(g.target)+' · '+t('act'+g.target));
    label($('route'),t('routes')+' · '+routeName(r));
    put($('print-note'),latest?printLabel(latest):t('rule'));
  }
  function roll() {
    $('film').textContent=two(state.film);
    const strip=$('strip'); strip.replaceChildren();
    for(let i=0;i<6;i++){
      const shot=state.shots[i];
      if(!shot) strip.append(textNode('span',two(i+1),'slot'));
      else {
        const b=button('',()=>openPanel('print',i),'slot'); b.append(makePrint(shot));
        b.setAttribute('aria-label',t('frame',{n:i+1})+' · '+printLabel(shot)); strip.append(b);
      }
    }

    summary();
    $('next').disabled=$('focus').disabled=!state.film;
    const shotLabel=$('shoot').querySelector('span');
    shotLabel.dataset.i18n='woodland-shutter.'+(state.film?'shutter':'review');
    put(shotLabel,t(state.film?'shutter':'review'));
    put($('next').querySelector('span'),t('next'));
    label($('next'),t('skip'));label($('film-button'),t('review'));
    label($('pause'),t('pause'));label($('count'),t('guide'));
  }
  function audioButton(){
    const b=$('sound'), label=t(sound?'mute':'unmute');
    b.setAttribute('aria-label',label); b.title=label;b.setAttribute('aria-pressed',String(sound));
    $('speaker').setAttribute('href',sound?'#ic-sound':'#ic-muted');
    $('book-button').title=t('guide');
  }

  let stamp='';
  function caption(b,cam){
    const i=F.current(state);
    const phase=b?(b.moment?'moment':b.ready?'ready':'perched'):state.time<F.cueEnd?F.birds[i].cue:'departed';
    if(phaseKey!==i+'-'+phase){
      if(phase==='moment'||(!b&&state.time<F.cueEnd))tone('sign');
      phaseKey=i+'-'+phase;
    }
    const args={name:speciesName(i),action:t('act'+i)};
    const hint=waiting?t('start'):b&&!state.focusing&&!b.moment?t('tap',{name:args.name}):
      b&&state.focusing&&!b.moment&&!b.ready?t('watch',{action:args.action}):t(phase,args);
    put($('cue'),latest&&noteTimer>0?printLabel(latest)+' · '+advice(latest):hint);
    const estimate=F.score(b,cam,state.focus,F.leaves(i,live()));
    const mode=!estimate.visible?t('aim'):estimate.visible<.97?t('hidden'):t(estimate.lead?'lead':'center')+' '+estimate.position+'/40';
    put($('framing'),mode);
    put($('pose'),b?.moment?'✦ '+args.action:!waiting&&b?.ready?'… '+args.action:'');
    $('pose').classList.toggle('now',!!b?.moment);
  }
  function advice(s){
    if(!s.visible)return t('aim');
    if(s.visible<.97)return t('hidden');
    if(s.clarity<37)return t('needFocus');
    if(s.position<35)return t('aim');
    if(!s.action)return t('timing');
    return '✦ '+t('act'+s.index);
  }
  function focusIndicator() {
    const isLocked=state.focus>=.995;
    if(!locked && isLocked) tone('focus');
    locked=isLocked;
    $('focus-light').classList.toggle('on',locked); $('finder').classList.toggle('locked',locked);
    $('meter').style.transform='scaleX('+state.focus.toFixed(3)+')';
    $('finder').classList.toggle('panning',state.panning);
    $('focus').classList.toggle('panning',state.panning);
    $('focus').title=t('panHelp');
    const label=state.panning?'✓ '+t('pan'):t(locked?'pan':state.focusing?'focusing':'focus');
    if($('focus-label').textContent!==label) $('focus-label').textContent=label;
    $('focus').setAttribute('aria-pressed',String(locked?state.panning:state.focusing));
  }

  function refreshScene(){
    if(!view)return;
    const i=F.current(state),v=live(),key=i+'-'+state.drift;
    if(key!==stamp){
      $('land-use').innerHTML=Art.scene(i,v);
      $('leaves').innerHTML=Art.foreground(i,v);
      $('guide').querySelectorAll('button').forEach(b=>b.classList.toggle('active',+b.dataset.bird===i));
      stamp=key;
    }
    const b=F.pose(i,state.time,v),cam=F.viewfinder(state,v);
    $('creature').innerHTML=birdDrawing(b,waiting?1:state.focus);
    $('signal').innerHTML=state.time<F.cueEnd?Art.sign(i,v,state.time):'';
    $('finder').setAttribute('transform','translate('+cam.x+' '+cam.y+')');
    $('lead').setAttribute('cx',-F.birds[i].face*cam.w/6);
    $('timeline').firstElementChild.style.transform='scaleX('+(state.time/F.visitEnd)+')';
    focusIndicator();caption(b,cam);
  }
  function resetInputs(){ held.clear();pointer=null;previousTime=null; }
  function stopLoop(){cancelAnimationFrame(raf);raf=0;resetInputs();}
  function startLoop(){if(ready && !waiting && !raf && !dialogView && !document.hidden && state.film) raf=requestAnimationFrame(loop);}
  function loop(now){
    raf=0;
    if(document.hidden||dialogView||!state.film) {previousTime=null;return;}
    const dt=previousTime===null ? 0 : Math.min((now-previousTime)/1000,.08);
    // Advance the simulation and paint together. Shutter presses between
    // frames then always score the exact pose visible on screen.
    if(previousTime!==null && dt<.031){startLoop();return}
    previousTime=now;
    const dx=Number(held.has('ArrowRight'))-Number(held.has('ArrowLeft'));
    const dy=Number(held.has('ArrowDown'))-Number(held.has('ArrowUp'));
    if(dx||dy){
      const cam=F.viewfinder(state,view), dist=dt*225/Math.hypot(dx,dy);
      F.aimAt(state,cam.x+dx*dist,cam.y+dy*dist,view);
    }
    if(!view){startLoop();return} F.tick(state,dt,view); noteTimer-=dt; refreshScene();if(now-dayChecked>5000){dayChecked=now;checkDay()}startLoop();
  }

  let dayChecked=0;
  function engage(){waiting=false;startLoop()}
  function focus(allowPan=true){
    if(!ready||dialogView||!state.film)return;
    if(allowPan&&view&&state.focus>=.995)F.pan(state,view);
    engage();unlockSound();state.focusing=true;noteTimer=0;refreshScene();
  }
  function shoot(){
    if(!ready||dialogView||!view)return;
    if(!state.film){openPanel('results');return;}
    engage();unlockSound();checkDay();
    latest=F.shoot(state,view);noteTimer=1.65;
    J.record(book,today);persist();
    if(latest.total>=40)journal();
    tone('shot');
    const flash=$('flash');flash.classList.remove('fired');void flash.offsetWidth;flash.classList.add('fired');
    roll();refreshScene();
    if(!state.film)openPanel('results');
  }
  function newOuting(r=state.route,target=null){
    checkDay();
    outingDay=today.day;
    state=book.state=F.outing(Math.random,true,r,target??(r===today.route?today.target:null));
    latest=null;noteTimer=0;phaseKey='';locked=false;waiting=false;
    persist();journal();roll();refreshScene();closePanel();
  }
  function requestTrip(r,target){
    if(state.shots.length&&state.film)return openPanel('confirm',{r,target});
    newOuting(r,target);
  }
  function briefPanel(r,day,shots){
    const g=F.brief(r,day),lines=F.progress(shots,g);
    const box=textNode('div','','brief');
    const target=textNode('div','','target');
    target.append(portrait(g.target,true),textNode('h3',speciesName(g.target)+' · '+t('act'+g.target)));
    box.append(target);
    [t('variety'),t('task',{n:g.min}),t('style'+g.style,{n:g.min})].forEach((str,i)=>{
      const [n,max]=lines[i],line=textNode('div','','task'+(n>=max?' done':''));
      line.append(textNode('span',str),textNode('b',(n>=max?'✓ ':'')+Math.min(n,max)+'/'+max));
      box.append(line);
    });
    return box;
  }
  function scoreDetails(s){
    const table=textNode('dl','','scores');
    for(const [k,m] of [['position',40],['clarity',40],['action',20]]){
      const row=document.createElement('div');
      row.append(textNode('dt',t(k)+(k==='position'&&s.visible?' · '+t(s.lead?'lead':'center'):'')),textNode('dd',s[k]+' / '+m));table.append(row);
    }
    return table;
  }
  function panelContents(){
    if(!dialogView)return;
    const {mode,index}=dialogView,r=state.route;
    const title=$('dialog-title'),p=str=>textNode('p',str,'plate-desc');
    const primary=(str,fn)=>button(str,fn,'primary');
    const link=(str,fn)=>button(str,fn,'link');
    const go=m=>()=>openPanel(m);
    const resume=()=>primary(t(state.film?'resume':'review'),state.film?closePanel:go('results'));
    body.replaceChildren();dialog.dataset.mode=mode;
    if(mode==='help'){
      title.textContent=t('help');
      const list=textNode('ol','','help-list');
      for(let i=0;i<6;i++)list.append(textNode('li',t('helpStep'+i)));
      list.append(textNode('li',t('panHelp')));
      body.append(list,primary(t('okay'),closePanel));
    }else if(mode==='routes'){
      title.textContent=t('routes');
      for(let site=0;site<3;site++){
        const row=textNode('div','','route-list');
        body.append(textNode('h3',t('site'+site)),row);
        for(let j=0;j<3;j++){
          const k=3*site+j,d=k===today.route;
          const btn=button('',()=>openPanel('trip',k),k===r?'chosen':'');
          btn.dataset.route=k;
          btn.append(textNode('strong',(d?'✦ ':'')+t('time'+j)),portrait(F.routes[k][0]),textNode('span',stars(book.records[k])));
          row.append(btn);
        }
      }
      body.append(p(t('rareHelp')),link(t('daily'),go('daily')));
    }else if(['trip','daily','mission'].includes(mode)){
      const k=mode==='trip'?index:mode==='daily'?today.route:r;
      const day=k===today.route&&mode!=='trip'?today:null;
      title.textContent=day?t('daily'):t('mission');
      body.append(p(routeName(k)+'   '+stars(day?book.daily.stars:book.records[k])),
        briefPanel(k,day,state.route===k?state.shots:[]));
      const visitors=textNode('div','','visitors');
      for(const i of F.routes[k])visitors.append(card(i));
      body.append(visitors,p(t('criteria')));
      if(k===r&&state.film)body.append(resume());
      const travel=primary(t(k===r?'retry':'travel'),async()=>{
        if(k!==r){
          travel.disabled=true;
          travel.textContent=t('travel')+'…';
          try{await loadRoute(k)}
          catch{
            travel.disabled=false;
            travel.textContent=t('retryLoad');
            return;
          }
          // Closing or changing the panel cancels a pending departure.
          if(!dialog.open||!travel.isConnected)return;
        }
        requestTrip(k,F.brief(k,day).target);
      });
      body.append(travel);
      if(k===today.route)body.append(link(t(day?'mission':'daily'),()=>openPanel(day?'trip':'daily',k)));
      body.append(link(t('routes'),go('routes')));
    }else if(mode==='confirm'){
      title.textContent=t('retry');
      body.append(p(t('replace')),primary(t('travel'),()=>newOuting(index.r,index.target)),resume());
    }else if(mode==='pause'){
      title.textContent=t('pause');
      body.append(p(routeName(r)),resume(),link(t('review'),go('results')),link(t('retry'),()=>requestTrip(r)),link(t('guide'),go('guide')));
    }else if(mode==='guide'){
      title.textContent=t('guide')+' · '+count();
      body.append(p(t('rule')),p(t('rareHelp')));
      for(let j=0;j<3;j++){
        const grid=textNode('div','','visitors');
        grid.append(...F.birds.slice(j*6,j*6+6).map((_,k)=>card(j*6+k)));
        body.append(grid);
      }
      body.append(link(t('review'),go('results')));
    }else if(mode==='species'){
      const s=book.album[index];
      title.textContent=speciesName(index);
      if(s)body.append(makePrint(s,'large-print'),p(routeName(s.view.route)+' · '+printLabel(s)),scoreDetails(s));
      else body.append(artSvg(Art.bird(index,{wave:1,beak:1}),'-53 -51 102 87','detail-art'));
      body.append(p(t('act'+index)+' · '+(best[index]?t('best',{n:best[index]}):t('unknown'))));
      if(best[index]&&!s)body.append(p(t('legacy')));
      body.append(p(t('find')));
      F.routes.forEach((pool,k)=>{if(pool.includes(index))body.append(link(routeName(k)+' ›',()=>openPanel('trip',k)))});
      body.append(primary(t('guide'),go('guide')));
    }else if(mode==='print'){
      const shot=state.shots[index];title.textContent=t('frame',{n:two(index+1)});
      body.append(makePrint(shot,'large-print'),p(printLabel(shot)),scoreDetails(shot),p(advice(shot)),primary(t('review'),go('results')));
    }else{
      title.textContent=t('roll');
      const total=textNode('div','','total-line');
      total.append(textNode('span',t('total')),textNode('b',String(state.shots.reduce((s,p)=>s+p.total,0))+' / 600'));
      const grid=textNode('div','','print-grid');
      state.shots.forEach((shot,i)=>{
        const b=button('',()=>openPanel('print',i),'print');
        b.append(makePrint(shot),textNode('span',two(i+1)+' · '+printLabel(shot)));grid.append(b);
      });
      body.append(total,grid);
      if(!state.shots.length)body.append(p(t('start')));
      const tasks=[null,...(today.route===r?[today]:[])];
      for(const day of tasks){
        const n=F.stars(state.shots,F.brief(r,day));
        body.append(textNode('h3',t(day?'daily':'mission')+' · '+stars(n),'outcome'),briefPanel(r,day,state.shots));
      }
      body.append(state.film?resume():primary(t('retry'),()=>newOuting()),link(t('routes'),go('routes')),link(t('guide')+' · '+count(),go('guide')));
    }
    if(memory)body.prepend(p(t('memory')));
  }

  function openPanel(mode,index=null){
    stopLoop();dialogView={mode,index};panelContents();
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;$('dismiss').focus({preventScroll:true});
  }
  function closePanel(){if(dialog.open) dialog.close();}
  dialog.addEventListener('close',()=>{dialogView=null;resetInputs();startLoop();});
  let pressedBackdrop=false;
  function onBackdrop(e){
    const r=dialog.getBoundingClientRect();
    return e.target===dialog && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom);
  }
  dialog.addEventListener('pointerdown',e=>{pressedBackdrop=onBackdrop(e);});
  dialog.addEventListener('click',e=>{
    if(pressedBackdrop && onBackdrop(e))closePanel();
    pressedBackdrop=false;
  });
  function aim(e){
    if(!view||dialogView||!state.film)return;
    const box=$('land').getBoundingClientRect();
    F.aimAt(state,(e.clientX-box.left)*view.w/box.width,(e.clientY-box.top)*view.h/box.height,view);
    refreshScene();
  }
  stage.addEventListener('pointerdown',e=>{
    if(e.button!==0||pointer!==null)return;
    unlockSound();pointer=e.pointerId;stage.setPointerCapture(e.pointerId);aim(e);focus(false);
  });
  stage.addEventListener('pointermove',e=>{if(pointer===e.pointerId) aim(e);});
  stage.addEventListener('lostpointercapture',e=>{if(pointer===e.pointerId)pointer=null;});
  let shutterKeyHeld=false;
  document.addEventListener('keydown',e=>{
    if(e.code==='Space' && shutterKeyHeld){e.preventDefault();return;}
    if(dialogView || e.altKey || e.ctrlKey || e.metaKey)return;
    if(e.code.startsWith('Arrow')){e.preventDefault();engage();held.add(e.code);}
    else if(e.code==='KeyF'){e.preventDefault();if(!e.repeat)focus();}
    else if(e.code==='Space'){
      if(document.activeElement?.closest('button,a') && document.activeElement!==$('shoot') && document.activeElement!==$('focus'))return;
      e.preventDefault();if(!e.repeat){shutterKeyHeld=true;shoot();}
    }
  });
  document.addEventListener('keyup',e=>{
    held.delete(e.code);
    if(e.code==='Space' && shutterKeyHeld){e.preventDefault();shutterKeyHeld=false;}
  });
  window.addEventListener('blur',()=>{shutterKeyHeld=false;resetInputs();});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){persist();stopLoop();if(audio?.state==='running')audio.suspend().catch(()=>{});}
    else {checkDay();unlockSound();startLoop();}
  });
  window.addEventListener('pagehide',()=>{persist();stopLoop()});window.addEventListener('pageshow',startLoop);
  // Expose on the press edge, including a second finger while the first holds the frame.
  // A touch can synthesize its click on the newly opened results sheet.
  // Require a fresh press before allowing any pointer action on that sheet.
  let openedOnPress=false;
  document.addEventListener('pointerdown',()=>{openedOnPress=false},true);
  document.addEventListener('click',e=>{
    if(openedOnPress && e.detail && dialog.contains(e.target)){
      e.preventDefault();e.stopImmediatePropagation();openedOnPress=false;
    }
  },true);
  function cameraControl(element, action) {
    element.addEventListener('pointerdown',event=>{
      if(event.button!==0 || element.disabled)return;
      event.preventDefault();element.focus({preventScroll:true});action();openedOnPress=dialog.open;
    });
    // Keyboard and assistive activation dispatch a click without a pointer press.
    element.addEventListener('click',event=>{if(event.detail===0)action();});
  }
  cameraControl($('shoot'),shoot);cameraControl($('focus'),focus);
  $('help').onclick=()=>openPanel('help');$('book-button').onclick=()=>openPanel('guide');
  $('dismiss').onclick=closePanel;
  $('sound').onclick=()=>{sound=!sound;save(J.legacy+'.audio',sound?'on':'off');unlockSound();audioButton()};
  $('pause').onclick=()=>openPanel('pause');
  $('daily').onclick=()=>{checkDay();openPanel('daily')};
  $('route').onclick=()=>openPanel('routes');
  $('mission').onclick=()=>openPanel('mission');
  $('film-button').onclick=()=>openPanel('results');
  $('count').onclick=()=>openPanel('guide');
  $('next').onclick=()=>{
    if(dialogView||!state.film)return;
    engage();F.next(state);noteTimer=0;refreshScene();
  };
  function translate(){audioButton();journal();roll();refreshScene();panelContents()}
  window.BooplandDay?.onChange(()=>{
    const choices=()=>document.querySelectorAll('#dialog-body button');
    const focus=[...choices()].indexOf(document.activeElement);
    checkDay();
    if(focus>=0)choices()[focus]?.focus();
  });
  window.addEventListener('boopland:languagechange',translate);
  window.addEventListener('storage',event=>{
    if(event.key!==J.key)return;
    J.merge(book,J.load(read,today));
    translate();
  });
  // Every visit on a route uses the same six birds. The field guide and
  // contact prints request their own SVG images as those panels open.
  const plates=new Map();
  function loadRoute(route,loader){
    const names=F.routes[route].flatMap(i=>Art.assets(i));
    names.push(route%3===2?'autumn':'hazel');
    if(route<3)names.push('oak','birch','reed','rock');
    else if(route<6){
      names.push('reed');
      if(F.routes[route].includes(3))names.push('rock');
      if(F.routes[route].includes(1))names.push('oak');
    }else{
      names.push('rowan');
      if(F.routes[route].includes(2))names.push('birch');
    }
    return Promise.all(names.map(name=>{
      if(!plates.has(name)){
        const img=new Image();
        img.src='./'+name+'.webp?art=c209542c030f';
        plates.set(name,img.decode().catch(error=>{plates.delete(name);throw error}));
      }
      const decoded=plates.get(name);
      loader?.waitFor(decoded);
      return decoded;
    }));
  }
  resize();new ResizeObserver(resize).observe(stage);translate();
  const loading=loadRoute(state.route,window.BooplandLoader);
  const initialized=loading.then(()=>{
    ready=true;
    if(!state.film)openPanel('results');
    else startLoop();
  });
  window.BooplandLoader?.waitFor(initialized);
})();
