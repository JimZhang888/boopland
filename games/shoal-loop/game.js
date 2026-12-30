(() => {
  'use strict';
  if (!window.BooplandProgress) return;
  const localProgress = window.BooplandProgress({
    merge(next, other) {
      next.best.forEach((n, i) => {
        const score = other.best?.[i];
        if (Number.isSafeInteger(score) && score > n && (i < levels.length || next.day === other.day)) next.best[i] = score;
      });
    }
  });
  const {levels,positions,daily,distance,net,inspect}=Shoal;
  const art=TideArt, $=q=>document.querySelector(q), root=document.documentElement;
  const t=(key,values)=>BooplandI18n.t('shoal-loop.'+key,values);
  const canvas=$('canvas'), sheet=$('#sheet'), page=$('#content'), actions=$('footer');
  const key='boopland-shoal-loop-v1';
  const today=()=>{
    const date=new Date();
    return date.getFullYear()*10000+(date.getMonth()+1)*100+date.getDate();
  };
  const spec=s=>levels[s.id] || daily(s.day);
  const fresh=id=>({id,day:today(),seed:id===levels.length?daily(today()).seed:Math.floor(Math.random()*65521),
    wave:0,time:0,score:0,haul:0,won:false});
  function valid(s) {
    return s && Number.isInteger(s.id) && s.id>=0 && s.id<=levels.length &&
      (s.id!==levels.length || s.day===today()) &&
      Number.isInteger(s.seed) && s.seed>=0 && s.seed<=65521 &&
      Number.isInteger(s.wave) && s.wave>=0 && s.wave<spec(s).stages.length &&
      Number.isFinite(s.time) && s.time>=0 && Number.isSafeInteger(s.score) && s.score>=0 && typeof s.won==='boolean';
  }
  let store, data, writable=true;
  try{
    store=window.BooplandFeed?.storage ?? localProgress;
    data=JSON.parse(store.getItem(key));
  }catch{writable=!!store}
  let state=valid(data?.state)?data.state:fresh(window.BooplandFeed?.pick(levels.length)??0);
  let previous=valid(data?.previous)&&data.previous.id===state.id?data.previous:null;
  for(const s of [state,previous]){
    const b=s?.bait;
    if(b&&!(b.x>=0&&b.x<=Shoal.W&&b.y>=0&&b.y<=Shoal.H&&b.at>=0&&b.at<=s.time&&
      [b.x,b.y,b.at].every(Number.isFinite)))delete s.bait;
  }
  let best=Array.from({length:levels.length+1},(_,i)=>{
    const value=data?.best?.[i];
    return Number.isSafeInteger(value)&&value>0&&(i!==levels.length||data?.day===today())?value:0;
  });
  let bestDay=today();
  let sound=data?.sound!==false, audio, level=spec(state);
  function checkDay(){
    const date=today();
    if(bestDay!==date){best[levels.length]=0;bestDay=date}
  }
  function save(setting){
    checkDay();
    // A net cast yesterday may finish after another tab has started today's fish.
    if(state.id===levels.length && state.day!==today() && !setting)return;
    try{store.setItem(key,JSON.stringify({state,previous,best,sound,day:bestDay}),setting);writable=true;}
    catch{writable=false}
  }
  function unlock() {
    if(!sound || !window.AudioContext)return;
    try {
      audio??=new AudioContext();
      if(audio.state==='suspended')audio.resume().catch(()=>{});
    }catch{}
  }
  function splash(good){
    if(!audio || !sound || audio.state!=='running')return;
    for(let i=0;i<(good?3:1);i++){
      const at=audio.currentTime+i*.065, osc=audio.createOscillator(), gain=audio.createGain();
      osc.frequency.setValueAtTime(good?410+i*140:270,at);
      osc.frequency.exponentialRampToValueAtTime(good?700+i*160:125,at+.11);
      gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(.044,at+.01);
      gain.gain.exponentialRampToValueAtTime(.0001,at+.15);
      osc.connect(gain).connect(audio.destination);osc.start(at);osc.stop(at+.17);
    }
  }

  let started=false, last=0, frame=0, school=[], past=[], line=null, preview=null, effect=null, panel='';
  const set=(selector,value)=>{
    const el=$(selector);
    if(el.textContent!==String(value))el.textContent=value;
  };
  function label(){
    return level.id===levels.length?t('daily'):t('level',{n:level.id+1});
  }
  function sync(){
    const s=$('#sound');
    s.title=t(sound?'silent':'audible');s.setAttribute('aria-label',s.title);
    s.querySelector('use').setAttribute('href',sound?'#volume':'#mute');
    set('#map span',label());
    $('#map').setAttribute('aria-label',label()+' · '+t('choose'));
    set('#goal',t(level.roster?'points':'fish'));
    set('#target','/ '+level.goal);
    $('#weight').hidden=!level.roster;
    $('#starFish').hidden=$('#triple').hidden=!level.roster.includes('3');
    const waves=level.stages.length;
    set('#chain',waves>1 ? t('streak',{n:state.wave+1,m:waves}) :
      level.roster?'':best[state.id]?t('best',{n:best[state.id]}):t('single'));
    $('#chain').hidden=!$('#chain').textContent;
    $('#undo').disabled=!previous;
  }
  function readout(){
    const q=preview;
    const status=q?.issue;
    const length=q?.length??(state.bait?Shoal.baitCost:0);
    const ready=q && !status;
    const warn=q && status && !['tiny','short'].includes(status);
    const objectiveClass=ready?'ready':warn?'warn':'';
    if($('#objective').className!==objectiveClass)$('#objective').className=objectiveClass;
    set('#signal',ready?'✓':warn?'×':'');
    set('#now',q?.total||0);
    set('#length',length+' / '+level.line);
    $('#meter').classList.toggle('over',length>level.line);
    $('#fill').style.width=Math.max(0,1-length/level.line)*100+'%';
    const key=effect ? effect.message : line ?
      status==='tiny'?'drawing':status||'release':
      state.bait?'lure':state.wave>0?'continueChain':level.roster?'valueHint':'guide';
    const values={n:Math.max(0,level.goal-(q?.total||0)),points:q?.score||0};
    set('#tip',t(key,values));
    const tipClass=ready?'good':q && (effect || warn)?'bad':'';
    if($('#tip').className!==tipClass)$('#tip').className=tipClass;
  }
  function fit(){
    const style=getComputedStyle(document.body);
    const n=key=>parseFloat(style[key])||0;
    // A landscape-sized canvas can still overflow during the first portrait
    // frame. Measure the layout viewport, not the old canvas's scroll extent.
    const w=root.clientWidth-n('paddingLeft')-n('paddingRight'),h=root.clientHeight-n('paddingTop')-n('paddingBottom');
    const wide=w/h>=1.16 || w>=900 && h>=600;
    root.classList.toggle('wide',wide);
    root.classList.toggle('tall',h>730);
    const short=h<515;
    const space=short?3:h<650?6:h>860?18:12;
    root.style.setProperty('--space',space+'px');

    const ratio=wide?620/480:480/620;
    const reserve=Math.max(44,$('#controls').offsetHeight,w<360?49:54);
    root.style.setProperty('--control-height',reserve+'px');
    const limit=()=>{
      // The sidebar width in vw is resolved by CSS. Temporarily size the
      // pool from available height, then use measured intrinsic text sizes.
      const header=$('header').offsetHeight;
      if(wide){
        const main=$('#shell').getBoundingClientRect().width;
        const board=$('#pool').getBoundingClientRect().width;
        return Math.min(1040, w-(main-board), (h-header-space)*ratio);
      }
      return Math.min(w,664,(h-header-$('#top').offsetHeight-$('#meter').offsetHeight-4*space-reserve)*ratio);
    };
    const put=bw=>{
      root.style.setProperty('--bw',Math.floor(bw)+'px');
      root.style.setProperty('--bh',Math.floor(bw/ratio)+'px');
    };
    put(wide?Math.min(240,w*.33):w);
    let bw=Math.max(180,limit());
    put(bw);
    root.classList.toggle('compact',wide && bw/ratio<460);
    if(!wide){bw=Math.max(180,limit());put(bw)}
    art.resize(!wide,level.roster.includes('3'));
  }
  function scene(){
    school=positions(level,state.wave,state.seed,state.time,state.bait);
    past=positions(level,state.wave,state.seed,state.time-.14,state.bait);
  }
  function paint(){
    if(line){
      if(line.dirty) {
        line.shape=net(line.points,level.line,line.out,state.bait);
        line.dirty=false;
      }
      preview=inspect(level,line.shape,school);
    }
    art.draw(school,past,state.time,preview,effect?1-effect.left/effect.duration:0,state.bait);
    if(line || effect)readout();
  }
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
  let paintAt=0;
  function loop(stamp) {
    frame=0;
    if(panel || document.hidden)return;
    // Keep the hit test on the visible school. While idle, advance both
    // together on the next paint and retain the entire elapsed interval.
    if(!line&&!effect){
      const interval=1000/(reducedMotion.matches?30:60);
      if(stamp+.4<paintAt){frame=requestAnimationFrame(loop);return}
      paintAt=(paintAt&&Math.abs(stamp-paintAt)<interval?paintAt:stamp)+interval;
    }else paintAt=0;
    const dt=last===0?0:Math.min(.125,Math.max(0,(stamp-last)/1000));
    last=stamp;
    if(effect) {
      effect.left-=dt;
      if(effect.left<=0)finishEffect();
    } else {
      state.time+=dt*(line ? .17 : 1);
      scene();
    }
    if(!panel){paint();frame=requestAnimationFrame(loop)}
  }
  function run(){
    last=paintAt=0;
    if(!panel && !frame && !document.hidden)frame=requestAnimationFrame(loop);
  }
  function resetView(){
    line=preview=effect=null;
    level=spec(state);
    sync();readout();fit();scene();paint();
    if(state.won)show('won');
    else run();
  }
  function choose(id){
    panel='';sheet.close();
    checkDay();
    previous=null;state=fresh(id);save();resetView();
  }
  function undo(){
    if(!previous || line || panel)return;
    state=previous;previous=null;save();resetView();
  }
  function finishEffect(){
    const before=state.wave;
    if(effect.next||effect.reset)delete state.bait;
    if(effect.next){
      state.wave++;state.time=0;
    }else if(effect.reset){
      state.wave=0;state.time=0;state.score=0;state.haul=0;
    }
    effect=preview=null;
    if(state.won){show('won');return}
    save();sync();readout();
    if(before!==state.wave)scene();
  }
  function cancelStroke(){
    if(!line)return;
    const id=line.id;
    line=preview=null;
    if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);
    readout();paint();
  }
  function begin(e){
    if(!started || panel || !e.isPrimary || e.button!==0 || line || state.won)return;
    if(effect) {
      if(effect.next || effect.reset)return;
      finishEffect();
    }
    unlock();
    const p=art.point(e);
    line={id:e.pointerId,points:[p],out:false,start:{...state},shape:net([p],level.line,false,state.bait)};
    canvas.setPointerCapture(e.pointerId);
    paint();
  }
  function move(e){
    if(!line || line.id!==e.pointerId)return;
    // Sample coalesced touch/pen events as a polyline, suppressing subpixel
    // jitter. A saturated line can't get shorter by drawing more.
    const samples=e.getCoalescedEvents?.()||[];
    const pts=line.points;
    for(const sample of samples.length?samples:[e]){
      const p=art.point(sample);
      if(p.out)line.out=true;
      if(distance(pts[pts.length-1],p)>=3 && pts.length<520)pts.push(p);
    }
    // Publish rope and fish together on the next animation frame. Chrome
    // sometimes releases coalesced moves just before the pointerup handler.
    line.dirty=true;
  }
  function end(e){
    if(!line || line.id!==e.pointerId)return;
    const p=art.point(e);
    line.out ||= p.out;
    if(!line.out&&distance(p,line.points[0])<13&&line.points.every(q=>distance(q,p)<13)){
      previous=line.start;
      if(state.bait&&distance(state.bait,p)<=42)delete state.bait;
      else state.bait={x:p.x,y:p.y,at:state.time};
      line=preview=null;
      sync();readout();scene();paint();save();
      return;
    }
    // Keep the last rendered catch. Out-of-bounds cancels even if the pointer
    // leaves in the last packet. A very fast gesture may fit in one frame.
    if(line.out || preview.issue==='tiny'){
      line.dirty=true;
      paint();
    }
    const {issue,score}=preview;
    const real=['','short','danger','long'].includes(issue);
    if(real)previous=line.start;
    line=null;
    const next=!issue && state.wave+1<level.stages.length;
    const reset=real && !!issue && state.wave>0;
    if(!issue){
      state.score+=score;
      state.haul=(state.haul||0)+preview.total;
      checkDay();
      if(!next){
        state.won=true;
        if(state.id!==levels.length||state.day===bestDay)best[state.id]=Math.max(best[state.id],state.score);
      }
    }
    const duration=issue?(reset?1.65:1.32):.75;
    const message=reset?issue+'Reset':issue||'caught';
    effect={left:duration,duration,next,reset,message};
    splash(!issue);
    sync();paint();
    if(!next && !reset)save();
  }
  function add(parent,tag,text,cls){
    const node=document.createElement(tag);
    if(cls)node.className=cls;
    if(text)node.textContent=text;
    parent.append(node);return node;
  }
  function image(parent,name,cls){
    const img=add(parent,'img','',cls);
    img.alt='';img.src=name+'.webp';
  }
  function button(parent,text,click,cls){
    const b=add(parent,'button',text,cls);
    b.onclick=click;return b;
  }
  function contents(){
    page.replaceChildren(); actions.replaceChildren();
    sheet.dataset.panel=panel;
    const icon=panel==='won'?'grid':'close';
    $('#dismiss use').setAttribute('href','#'+icon);
    $('#dismiss').setAttribute('aria-label',t(panel==='won'?'choose':'close'));
    set('#heading',t(panel==='won' && state.id<levels.length && best.slice(0,levels.length).every(Boolean)?'complete':panel));
    if(panel==='help'){
      for(const [img,key] of [['rope','drag'],['blue','guide'],['blue','lure'],['crab','avoid'],['gold','count'],['star','combo']]){
        const row=add(page,'div','','row');image(row,img);add(row,'span',t(key));
      }
      button(actions,t('resume'),resume);
    }else if(panel==='choose'){
      const chart=add(page,'div','','chart');
      levels.forEach(({id})=>{
        const b=button(chart,String(id+1),()=>choose(id),best[id]?'done':'');
        const text=best[id]?'✓ '+best[id]:'';
        if(text)add(b,'small',text);
        b.setAttribute('aria-label',t('level',{n:id+1})+' '+text);
        if(id===state.id)b.setAttribute('aria-current','true');
      });
      button(page,'',()=>choose(levels.length),'daily');
      refreshDaily();
      add(page,'p',t('dailyHint'));
      if(window.BooplandFeed||!writable)add(page,'small',window.BooplandFeed?.saveNote||t('noSave'));
    }else{
      const win=panel==='won';
      image(page,win?'fisher':'rope','illustration');
      add(page,'p',label()+'  ·  '+t(level.roster?'points':'fish')+' ≥ '+level.goal);
      if(win){
        if(state.haul)add(page,'p',state.haul+' × 100 + '+(state.score-state.haul*100));
        add(page,'strong',String(state.score));
        if(state.id!==levels.length||state.day===bestDay)add(page,'p',t('best',{n:best[state.id]}));
      }else{
        add(page,'p',t('guide'));
        if(level.stages.length>1)add(page,'p',t('streak',{n:state.wave+1,m:level.stages.length}));
      }
      button(actions,t('retry'),()=>choose(state.id));
      if(win) {
        const last=state.id>=levels.length-1;
        button(actions,t(last?'choose':'next'),()=>last?show('choose'):choose(state.id+1));
      }else button(actions,t('resume'),resume);
    }
    page.scrollTop=0;
  }
  function refreshDaily(){
    checkDay();
    const entry=page.querySelector('button.daily');
    if(!entry)return;
    const score=bestDay===today()?best[levels.length]:0;
    entry.textContent=t('daily')+(score?'  ·  '+t('best',{n:score}):'');
    if(state.id===levels.length&&state.day===today())entry.setAttribute('aria-current','true');
    else entry.removeAttribute('aria-current');
  }
  window.BooplandDay?.onChange(refreshDaily);
  if(!window.BooplandFeed)window.addEventListener('storage',event=>{
    if(event.key!==key || !event.newValue)return;
    let other;
    try{other=JSON.parse(event.newValue)}catch{return}
    if(!Array.isArray(other?.best))return;
    checkDay();
    const entries=page.querySelectorAll('.chart button');
    best.forEach((v,i)=>{
      const n=other.best[i];
      if(!Number.isSafeInteger(n)||n<=v||(i===levels.length&&other.day!==bestDay))return;
      best[i]=n;
      const entry=entries[i];
      if(!entry)return;
      entry.classList.add('done');
      (entry.querySelector('small')||add(entry,'small','')).textContent='✓ '+n;
      entry.setAttribute('aria-label',t('level',{n:i+1})+' ✓ '+n);
    });
    refreshDaily();
  });
  function show(type){
    cancelStroke();
    if(effect){
      if(state.won)type='won';
      else finishEffect();
    }
    effect=preview=null;
    cancelAnimationFrame(frame);frame=0;
    panel=type;contents();
    if(!sheet.open)sheet.showModal();
    page.scrollTop=0;
    (actions.lastElementChild||$('#dismiss')).focus({preventScroll:true});
    save();
  }
  function resume(){
    if(state.won && panel==='choose'){show('won');return}
    if(state.won){show('choose');return}
    panel='';sheet.close();run();paint();
  }
  function pause(){
    if(!started)return;
    if(!panel)show('pause');
    audio?.suspend().catch(()=>{});
    save();
  }
  function resized(){
    if(!started)return;
    cancelStroke();fit();paint();
  }
  $('#sound').onclick=()=>{sound=!sound;unlock();sync();save('sound');if(sound)splash(true)};
  $('#undo').onclick=undo;
  $('#restart').onclick=()=>choose(state.id);
  $('#help').onclick=()=>show('help');
  $('#map').onclick=()=>show('choose');
  $('#pause').onclick=()=>show('pause');
  $('#dismiss').onclick=resume;
  sheet.oncancel=e=>{e.preventDefault();resume()};
  canvas.onpointerdown=begin;canvas.onpointermove=move;canvas.onpointerup=end;
  canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(line?.id===e.pointerId)cancelStroke()};
  canvas.oncontextmenu=e=>e.preventDefault();
  window.addEventListener('blur',pause);
  window.addEventListener('pagehide',pause);
  document.addEventListener('freeze',pause);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  window.addEventListener('resize',resized);
  new ResizeObserver(resized).observe(document.body);
  window.addEventListener('boopland:languagechange',()=>{
    if(started){sync();readout();if(panel)contents();fit();paint()}
  });
  window.addEventListener('keydown',e=>{
    if(e.repeat&&e.key==='Escape'){e.preventDefault();return}
    if(panel || !started || e.repeat || e.ctrlKey || e.metaKey || e.altKey)return;
    if(e.key==='Escape')e.preventDefault();
    if(e.key==='Escape' && line)cancelStroke();
    else if(e.key==='Escape' || e.code==='KeyP')show('pause');
    else if(!line && e.code==='KeyZ')undo();
  });
  const boot=art.ready.then(()=>{
    started=true; resetView();
    if(document.hidden)pause();
    document.fonts?.ready.then(resized);
  });
  window.BooplandLoader?.waitFor(boot);
})();
