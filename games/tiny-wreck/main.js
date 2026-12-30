(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const t=(key,v)=>BooplandI18n.t('tiny-wreck.'+key,v);
  const canvas=document.querySelector('canvas'),view=WreckView(canvas),cam=view.camera;
  const {world,step,pull,cut,result,clamp,dt}=WreckPhysics,plans=WreckPlans;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const key='tiny-wreck-v1';
  const storage=window.BooplandFeed?.storage??window.BooplandProgress();
  function load() {
    try{return JSON.parse(storage.getItem(key))||{}}catch{return {}}
  }
  const saved=load();
  let index=window.BooplandFeed?.pick(plans.length)??(Number.isInteger(saved.index)&&plans[saved.index]?saved.index:0);
  let muted=!!saved.muted;
  const best=plans.map((p,i)=>0);
  const medals=plans.map(()=>false),perPage=18;
  let chapter=0,assisted=false;
  // A medal certifies a clear even if the exact pull count is unavailable.
  const cleared=i=>!!best[i]||medals[i];
  const marked=cam.selected;
  const name=i=>i<perPage?t('stage'+i):t('chapter'+Math.floor(i/perPage))+' · '+t('stage'+i);
  function merge(s) {
    plans.forEach((p,i)=>{
      const n=s.best?.[i];
      if(s.medals?.[i]===true)medals[i]=true;
      if(Number.isInteger(n)&&n>0&&n<=p.moves){
        if(!best[i]||n<best[i])best[i]=n;
        // Preserve earned medals in legacy saves, which only held a pull count.
        if(n<=p.path.length&&!s.medals&&i<perPage)medals[i]=true;
      }
    });
  }
  merge(saved);
  function save(setting) {
    try{
      merge(load());
      storage.setItem(key,JSON.stringify({index,best,medals,muted}),setting);
    }catch{}
  }
  let audio,noise;
  function wake() {
    if(muted||document.hidden)return;
    try {
      if(!audio){
        const AC=window.AudioContext||window.webkitAudioContext;
        if(!AC)return;
        audio=new AC();
        noise=audio.createBuffer(1,Math.floor(audio.sampleRate*.4),audio.sampleRate);
        const data=noise.getChannelData(0);
        for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
      }
      if(audio.state==='suspended')audio.resume().catch(()=>{});
    }catch{}
  }
  function fx(kind,force=3) {
    if(!audio||muted||document.hidden||audio.state!=='running')return;
    const now=audio.currentTime;
    function hit(freq,dur,amp,isNoise=false) {
      const src=isNoise?audio.createBufferSource():audio.createOscillator();
      const gain=audio.createGain();
      if(isNoise){
        src.buffer=noise;
        const f=audio.createBiquadFilter();f.frequency.value=freq;src.connect(f);f.connect(gain);
      }else{
        src.frequency.value=freq;
        src.frequency.exponentialRampToValueAtTime(freq*.57,now+dur);
        src.connect(gain);
      }
      gain.gain.setValueAtTime(.001,now);
      gain.gain.linearRampToValueAtTime(amp,now+.004);
      gain.gain.exponentialRampToValueAtTime(.0001,now+dur);
      gain.connect(audio.destination);
      src.start(now);src.stop(now+dur+.02);
    }
    if(kind==='wood'){hit(362,.081,.11);hit(1830,.26,.132,true)}
    if(kind==='thud'){hit(132,.18,.016*force);hit(690,.18,.024*force,true)}
    if(kind==='hit'){hit(1190,.2,.06);hit(2350,.16,.023)}
    if(kind==='break'){hit(5300,.33,.15,true);hit(2740,.23,.054)}
    if(kind==='tick')hit(550,.074,.044);
  }
  let w,plan,history=[],outcome='',modal='',slow=false,playing=false,film=null;
  let delay=0,acc=0,raf=0,last=0,alive=false,notice='',noticeTime=0,drag=null,focus=-1;
  function board() {
    marked.clear();cam.overhead=false;
    cam.hover=cam.hint=focus=-1;
    release();
    view.clear();
    playing=alive=false;delay=acc=0;notice='';noticeTime=0;
  }
  function enter(n,keep=false) {
    board();
    index=n;plan=plans[index];history=[];outcome='';film=null;assisted=false;
    w=world(plan);
    if(!keep){cam.yaw=plan.yaw;cam.pitch=plan.pads?34:plan.mat?28:22}
    view.reset(w);refresh();paint();save();
  }
  function paint() {
    if(w)view.draw(w);
  }
  function resize() {
    const r=canvas.getBoundingClientRect();
    if(r.width<1||r.height<1)return;
    view.resize(r.width,r.height,Math.min(2.5,Math.max(r.width<700?1.5:1,window.devicePixelRatio||1)));
    paint();
  }
  function icon(button,text) {
    button.setAttribute('aria-label',text);button.title=text;
  }
  function say(s,seconds=2.3) {
    notice=s;noticeTime=seconds;refresh();schedule();
  }
  function status(key,em='',end='',values) {
    const el=$('status');
    el.className=outcome?(outcome==='won'?'good':'bad'):'';
    const text=document.createElement('span');
    if(key==='gold')text.innerHTML='<svg><use href="#medal"/></svg>';
    if(em){
      const b=document.createElement('b');
      b.textContent=t(em);text.append(b,' · ');
    }
    text.append(t(key,values),end);
    el.replaceChildren(text);
  }
  function refresh() {
    if(!w)return;
    const win=outcome==='won',finished=!!outcome;
    const gold=win&&!assisted&&w.turn<=plan.path.length;
    const staging=!!plan.batch&&!playing&&!film&&!finished;
    $('number').textContent=String(index+1).padStart(2,'0');
    $('total').textContent='/ '+plans.length;
    $('quick').hidden=w.turn>0||!!film||index>2;
    $('overhead').hidden=index<perPage||playing||!!film||finished;
    $('overhead').setAttribute('aria-pressed',String(cam.overhead));
    $('overhead').querySelector('span').textContent=cam.overhead?'3D':t('planView');
    icon($('overhead'),cam.overhead?'3D':t('planView'));
    $('levels').classList.toggle('cleared',cleared(index));
    $('name').textContent=t('stage'+index);
    const target=plan.order?(plan.pads?'sequenceMat':'sequence'):plan.pads?(plan.clocks>1?'match':'bullseye'):plan.mat?'mat':plan.clocks===1?'groundOne':'ground';
    $('goalText').textContent=t(target);
    $('count').textContent=w.hit.length+'/'+plan.clocks;
    const budget=staging?'marked':'pulls';
    $('budget').textContent=t(budget);
    $('amount').textContent=(staging?marked.size:plan.moves-w.turn)+'/'+plan.moves;
    $('limit').classList.toggle('armed',staging&&marked.size===plan.moves);
    icon($('limit'),t(budget)+' '+$('amount').textContent);
    icon($('levels'),t('levels')+' · '+(index+1)+' '+name(index));
    $('fire').hidden=!staging;$('fire').disabled=marked.size!==plan.moves;
    const jars=plan.blocks.filter(b=>b[0]==='vase').length;
    $('safety').hidden=!jars;
    $('safety').querySelector('span').textContent=t(jars>1?'protectMany':'protect');
    $('safety').classList.toggle('broken',w.broken);
    $('speed').textContent=slow?'0.4×':'1×';
    $('speed').setAttribute('aria-pressed',String(slow));
    $('sound').querySelector('use').setAttribute('href',muted?'#off':'#on');
    icon($('sound'),t(muted?'soundOn':'soundOff'));
    $('light').hidden=finished||!!film;
    $('light').disabled=playing;
    icon($('light'),index>=perPage?t('firstHint'):t('hint'));
    $('light').setAttribute('aria-pressed',String(cam.hint!==-1));
    $('rewind').disabled=!history.length;
    $('rewind').hidden=win||!!film||staging;
    $('replay').hidden=!finished;
    $('proceed').hidden=!win&&!film;
    $('proceed').querySelector('span').textContent=t(film?'stop':index===plans.length-1?'list':'next');
    $('again').classList.toggle('primary',finished&&!win);
    $('speed').hidden=finished;
    if(win)status(gold?'gold':assisted?'practiceWin':'won','', '  ·  '+t('used',{n:w.turn}));
    else if(outcome)status(outcome,'','',{n:w.failed,next:w.hit.length+1});
    else if(film)status('replay','',plan.batch?'':'  ·  '+w.turn+' / '+film.ids.length);
    else if(playing)status(w.broken?'broken':w.fault||'settle','','',{n:w.failed,next:w.hit.length+1});
    else if(cam.tug)status('aim');
    else if(notice)status(notice);
    else if(cam.hint!==-1)status(focus===-1?'hinted':'point');
    else if(staging)status(marked.size===plan.moves?'armed':'select','','',{n:plan.moves-marked.size});
    else if(plan.order)status(plan.pads?'nextMat':'nextClock','','',{n:w.hit.length+1});
    else if(plan.pads)status(plan.clocks>1?'firstPad':'firstLand');
    else if(w.turn&&plan.mat&&w.blocks.some(b=>b.kind==='clock'&&!w.hit.includes(b.id)&&b.p[1]<1.22))status('outside');
    else if(w.turn&&w.hit.length===0)status('keep');
    else status('hold','tap');
    if(modal)sheet();
  }
  function sheet() {
    $('heading').textContent=t(modal);
    $('manual').hidden=modal!=='help';
    $('book').hidden=modal!=='levels';
    if(modal!=='levels')return;
    merge(load());
    $('summary').textContent=t('record',{n:plans.filter((_,i)=>cleared(i)).length,m:medals.filter(Boolean).length,total:plans.length});
    $('tabs').replaceChildren(...Array.from({length:plans.length/perPage},(_,page)=>{
      const b=document.createElement('button'),range=document.createElement('small');
      b.textContent=t('chapter'+page);range.textContent=(page*perPage+1)+'–'+(page+1)*perPage;
      b.append(range);b.setAttribute('aria-pressed',String(page===chapter));
      b.onclick=()=>{chapter=page;sheet();$('tabs').children[page].focus({preventScroll:true})};
      return b;
    }));
    $('rule').textContent=t('rule'+chapter);
    $('note').textContent=[t('clean'),window.BooplandFeed?.saveNote].filter(Boolean).join(' · ');
    $('list').replaceChildren(...plans.slice(chapter*perPage,(chapter+1)*perPage).map((p,k)=>{
      const i=chapter*perPage+k;
      const b=document.createElement('button');
      b.textContent=String(i+1).padStart(2,'0');
      if(i===index)b.setAttribute('aria-current','true');
      b.classList.toggle('done',cleared(i));
      const gold=medals[i];
      if(gold)b.insertAdjacentHTML('beforeend','<svg aria-hidden="true"><use href="#medal"/></svg>');
      icon(b,[i+1,t('stage'+i),t('par',{n:p.path.length}),best[i]?t('used',{n:best[i]}):''].filter(Boolean).join(' · '));
      b.onclick=()=>{hide();enter(i)};
      return b;
    }));
  }
  function show(mode,page=Math.floor(index/perPage)) {
    chapter=page;
    cancelDrag();modal=mode;
    $('veil').hidden=false;$('levels').setAttribute('aria-expanded',String(mode==='levels'));
    document.querySelector('main').inert=true;
    sheet();$('sheet').scrollTop=0;$('close').focus({preventScroll:true});
  }
  function hide() {
    if(!modal)return;
    const from=modal;modal='';
    $('veil').hidden=true;
    $('levels').setAttribute('aria-expanded','false');
    document.querySelector('main').inert=false;
    $(from).focus({preventScroll:true});
    last=0;schedule();
  }
  function schedule() {
    if(!raf&&!modal&&!document.hidden){
      raf=requestAnimationFrame(frame);
    }
  }
  function event(e) {view.event(e,reduced.matches);fx(e.kind,e.force);alive=true}
  function choose(id) {
    if(!plan.batch){extract(id);return}
    if(!aiming())return;
    if(marked.has(id))marked.delete(id);
    else if(marked.size>=plan.moves){say('armed');return}
    else marked.add(id);
    cam.hint=cam.hover=focus=-1;notice='';noticeTime=0;
    fx('tick');refresh();paint();
  }
  function extract(id,tug=null) {
    if(playing||outcome||modal)return;
    if(!plan.batch&&(!w.blocks[id]||w.blocks[id].out||w.blocks[id].kind!=='wood'))return;
    release();
    const snapshot=film?null:JSON.parse(JSON.stringify(w));
    if(!(plan.batch?cut(w,id):pull(w,id,tug)))return;
    if(!film)history.push({snapshot,id,tug});
    marked.clear();
    if(cam.overhead){cam.overhead=false;paint()}
    notice='';noticeTime=0;acc=0;playing=true;
    cam.hint=cam.hover=focus=-1;
    canvas.style.cursor='grab';
    if(plan.batch){
      w.events.forEach(e=>view.event(e,reduced.matches));fx('wood');
    }else w.events.forEach(event);
    refresh();schedule();
  }
  function undo() {
    if(!history.length||film)return;
    board();outcome='';assisted=true;
    const {snapshot,id}=history.pop();w=snapshot;
    if(plan.batch)id.forEach(i=>marked.add(i));
    refresh();paint();
  }
  function endFilm() {
    if(!film)return;
    board();w=film.w;outcome=film.result;film=null;
    refresh();paint();
  }
  function replay() {
    if(!outcome||!history.length)return;
    film={ids:history.map(a=>a.id),tugs:history.map(a=>a.tug),w,result:outcome};
    board();outcome='';w=world(plan);view.reset(w);
    delay=.23;refresh();paint();schedule();
  }
  function settled() {
    playing=false;
    if(film){delay=plan.batch||w.turn===film.ids.length?.48:.34;return}
    outcome=result(w,plan);
    if(outcome==='won'){
      if(!best[index]||best[index]>w.turn)best[index]=w.turn;
      if(!assisted&&w.turn<=plan.path.length)medals[index]=true;
      save();
    }
    refresh();
  }
  function frame(now) {
    raf=0;
    if(document.hidden||modal){last=0;return}
    const delta=last?clamp((now-last)*.001,.001,.066):.016;
    last=now;
    const rate=slow?.4:1;
    if(noticeTime>0&&(noticeTime-=delta)<=0){notice='';refresh()}
    if(delay>0&&(delay-=delta)<=0&&film){
      if(w.turn>=film.ids.length)endFilm();else extract(film.ids[w.turn],film.tugs[w.turn]);
    }
    if(playing){
      // Skip through quiet residual rocking while keeping every physics step.
      const tail=w.tick>145&&w.motion<1.1&&!slow?3:1;
      acc+=delta*rate*tail;
      while(acc>=dt&&playing) {
        acc-=dt;
        const done=step(w);
        for(const e of w.events){
          event(e);if(e.kind==='hit'||e.kind==='break'||e.kind==='fault')refresh();
        }
        if(done)settled();
      }
    }
    alive=view.advance(delta*rate);
    // Finish camera easing before the next pick, even on a slow render frame.
    view.draw(w,playing?delta:0);
    if(playing||alive||delay>0||noticeTime>0)schedule();else last=0;
  }
  function rotate(a,b=0) {
    if(drag&&!drag.turn)cancelDrag();
    cam.yaw=(cam.yaw+a)%360;if(!cam.overhead)cam.pitch=clamp(cam.pitch+b,9,69);
    cam.hover=focus=-1;
    if(cam.hint!==-1){cam.hint=-1;refresh()}
    paint();
  }
  function reveal(id) {
    cam.overhead=false;
    const a=cam.yaw,e=cam.pitch;
    for(const yaw of [a,plan.yaw,a+45,a-45,a+90,a-90,a+135,a-135,a+180]){
      cam.yaw=yaw;cam.pitch=yaw===a?e:18;
      paint();
      if(view.pick(...view.project(w.blocks[id].p))===id)break;
    }
    cam.hint=id;refresh();paint();
  }
  function hint() {
    if(playing||film||outcome)return;
    cancelDrag();
    if(cam.hint>=0){cam.hint=focus=-1;refresh();paint();return}
    if(index>=perPage){
      if(history.length||marked.has(plan.path[0])){say('firstHint');return}
    }else if(!history.every((h,i)=>!h.tug&&h.id===plan.path[i])){say('backHint');return}
    assisted=true;notice='';focus=-1;reveal(plan.path[history.length]);
  }
  function point(e) {
    const r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];
  }
  function aiming() {return !playing&&!film&&!outcome&&!modal}
  function release() {
    clearTimeout(drag?.timer);
    drag=cam.tug=null;
    cam.hover=-1;canvas.style.cursor='grab';
  }
  function cancelDrag() {
    if(!drag)return;
    release();refresh();paint();
  }
  // Screen right and screen down map to right and near on the ground plane.
  // Store the world direction so another viewing angle never changes a replay.
  function aim(dx,dy,reach) {
    const d=Math.hypot(dx,dy);
    if(d<13)return null;
    const strength=clamp((d-10)/(reach-10),0,1)/d;
    const a=cam.yaw*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
    return [(c*dx+s*dy)*strength,(-s*dx+c*dy)*strength];
  }
  canvas.onpointerdown=e=>{
    if(drag||e.button!==0||modal)return;
    wake();canvas.setPointerCapture(e.pointerId);
    const contact=drag={id:e.pointerId,x:e.clientX,y:e.clientY,turn:false};
    if(plan.batch||!aiming())return;
    const [x,y]=point(e),beam=view.pick(x,y);
    if(w.blocks[beam]?.kind!=='wood')return;
    contact.timer=setTimeout(()=>{
      if(drag!==contact||contact.turn||!aiming())return;
      cam.hover=beam;
      cam.tug={beam,x,y,dx:0,dy:0,reach:clamp(canvas.clientWidth*.2,54,88)};
      canvas.style.cursor='crosshair';fx('tick');refresh();paint();
    },280);
  };
  canvas.onpointermove=e=>{
    if(!drag){
      if(!aiming()||e.pointerType==='touch')return;
      const i=view.pick(...point(e));
      const h=w.blocks[i]?.kind==='wood'?i:-1;
      if(h!==cam.hover){cam.hover=h;canvas.style.cursor=h===-1?'grab':'pointer';paint()}
      return;
    }
    if(e.pointerId!==drag.id)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(cam.tug){cam.tug.dx=dx;cam.tug.dy=dy;paint();return}
    if(!drag.turn&&Math.hypot(dx,dy)<6)return;
    clearTimeout(drag.timer);
    drag.turn=true;canvas.style.cursor='grabbing';
    rotate(-dx*.52,dy*.34);
    drag.x=e.clientX;drag.y=e.clientY;
  };
  canvas.onpointerup=e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const {turn,x:startX,y:startY}=drag,held=cam.tug;
    release();
    if(held){
      const tug=aim(e.clientX-startX,e.clientY-startY,held.reach);
      if(tug&&aiming())extract(held.beam,tug);
      else {refresh();paint()}
      return;
    }
    if(turn||!aiming())return;
    const [x,y]=point(e);
    let id=view.pick(x,y);
    if(id<0&&e.pointerType!=='mouse'){
      for(const [dx,dy] of [[7,0],[-7,0],[0,7],[0,-7]]){
        const n=view.pick(x+dx,y+dy);if(w.blocks[n]?.kind==='wood'){id=n;break}
      }
    }
    if(id>=0&&w.blocks[id].kind==='wood')choose(id);
    else say(id<0?'drag':'wrong');
  };
  canvas.onlostpointercapture=canvas.onpointercancel=e=>{if(drag?.id===e.pointerId)cancelDrag()};
  canvas.onpointerleave=()=>{if(!drag&&cam.hover!==-1){cam.hover=-1;paint()}};
  $('overhead').onclick=()=>{
    if(!aiming())return;
    cancelDrag();cam.overhead=!cam.overhead;cam.hint=cam.hover=focus=-1;notice='';
    refresh();paint();
  };
  $('quick').onclick=()=>show('levels',1);
  $('fire').onclick=()=>{wake();if(aiming()&&marked.size===plan.moves)extract([...marked])};
  $('levels').onclick=()=>show('levels');
  $('help').onclick=()=>show('help');
  $('close').onclick=hide;
  $('veil').onclick=e=>{if(e.target===$('veil'))hide()};
  $('sound').onclick=()=>{
    muted=!muted;
    if(muted)audio?.suspend().catch(()=>{});
    else {wake();fx('tick')}
    save('muted');refresh();
  };
  $('speed').onclick=()=>{slow=!slow;refresh()};
  $('ccw').onclick=()=>rotate(-45);
  $('cw').onclick=()=>rotate(45);
  $('rewind').onclick=undo;
  $('again').onclick=()=>enter(index,true);
  $('light').onclick=hint;
  $('replay').onclick=replay;
  $('proceed').onclick=()=>{
    if(film)endFilm();else if(index===plans.length-1)show('levels');else enter(index+1);
  };
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey)return;
    if(modal){if(e.key==='Escape')hide();return}
    if(e.key==='Escape'&&drag){cancelDrag();return}
    if(e.key==='Escape'&&film){endFilm();return}
    if(drag&&(e.key===' '||e.key==='Enter'))return;
    if(e.key.toLowerCase()==='r'){enter(index,true);return}
    if(e.key.startsWith('Arrow')){
      if(e.shiftKey&&!plan.batch){
        e.preventDefault();
        if(!e.repeat&&!drag&&aiming()&&cam.hint>=0){
          wake();
          const dx={ArrowLeft:-80,ArrowRight:80}[e.key]||0;
          const dy={ArrowUp:-80,ArrowDown:80}[e.key]||0;
          extract(cam.hint,aim(dx,dy,80));
        }
        return;
      }
      e.preventDefault();
      rotate(({ArrowLeft:-15,ArrowRight:15})[e.key]||0,({ArrowUp:6,ArrowDown:-6})[e.key]||0);
    }
    if(!aiming()||e.target.closest('button,a'))return;
    if(e.key===' '){
      e.preventDefault();
      const ids=w.blocks.filter(b=>!b.out&&b.kind==='wood').map(b=>b.id);
      focus=ids[(ids.indexOf(focus)+1)%ids.length];
      reveal(focus);
    }
    if(e.key==='Enter'&&!e.repeat){
      wake();
      if(cam.hint>=0)choose(cam.hint);
      else if(plan.batch&&marked.size===plan.moves)extract([...marked]);
    }
  });
  function pause() {
    if(raf)cancelAnimationFrame(raf);
    raf=last=0;cancelDrag();
    audio?.suspend().catch(()=>{});
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else schedule()});
  window.addEventListener('resize',cancelDrag);
  window.addEventListener('blur',pause);
  window.addEventListener('focus',schedule);
  window.addEventListener('pagehide',pause);
  window.addEventListener('pageshow',()=>{resize();schedule()});
  window.addEventListener('boopland:languagechange',refresh);
  new ResizeObserver(resize).observe(canvas);
  resize();enter(index);
})();
