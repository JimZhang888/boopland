(() => {
  'use strict';
  const localProgress = window.BooplandProgress({
    merge(next, other, before) {
      if (other.version!==1) return;
      if (uint(other.best)) next.best=Math.max(other.best,next.best);
      for (const field of ['medals','wins']) next[field].forEach((n,i) => {
        const prior=other[field]?.[i];
        if (uint(prior,field==='medals'?3:1e6)) next[field][i]=Math.max(prior,n);
      });
      for (const [m,len] of Object.entries(modes)) for (let i=0;i<len;i++) {
        const key=m+i;
        if (key===next.mode+next.id || JSON.stringify(next.slots[key])!==JSON.stringify(before.slots?.[key])) continue;
        if (other.slots?.[key]) next.slots[key]=other.slots[key];
        else delete next.slots[key];
      }
    }
  });
  const $=id=>document.getElementById(id), R=Rally;
  const t=(key,data)=>BooplandI18n.t('spin-pong.'+key,data);
  const ui=SpinArt.renderer($('table'));
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const feed=window.BooplandFeed, key='boopland:spin-pong:v1';
  let storage, temporary=false, save={};
  try {
    storage=feed?.storage??localProgress;
    const raw=JSON.parse(storage.getItem(key));
    if(raw?.version===1) save=raw;
  }catch{}
  const uint=(x,max=1e6)=>Number.isInteger(x)&&x>=0&&x<=max;
  const modes={duel:3,cup:R.cups.length,lesson:R.lessons.length};
  const valid=(m,i)=>Object.hasOwn(modes,m)&&uint(i,modes[m]-1);
  const data={version:1,mute:save.mute===true,slots:{},
    best:uint(save.best)?save.best:0,wins:[0,1,2].map(i=>uint(save.wins?.[i])?save.wins[i]:0),
    medals:R.cups.map((_,i)=>uint(save.medals?.[i],3)?save.medals[i]:0)};
  // Only point boundaries are persisted. Reopen a live rally at its serve.
  for(const [mode,len] of Object.entries(modes))for(let id=0;id<len;id++){
    const slot=mode+id,q=save.slots?.[slot],r=R.spec(mode,id);
    if(!q||!Array.isArray(q.score)||q.score.length!==2||
      !q.score.every(x=>uint(x,r.goal?r.goal+1:0))||
      !uint(q.tries,r.balls?r.balls-1:999)||!uint(q.made,r.rings?r.rings.length-1:2)||
      !uint(q.best)||!Number.isFinite(q.memory)||Math.abs(q.memory)>1)continue;
    data.slots[slot]={...R.fresh(mode,id),tries:q.tries,made:q.made,best:q.best,misses:uint(q.misses,q.tries)?q.misses:0,score:q.score,memory:q.memory,
      last:[-1,1].includes(q.last)?q.last:0,streak:uint(q.streak)?q.streak:0};
  }
  let game,rule,cpu,phase,shot,track,elapsed=0,post=0,hits=0,returns=0;
  let left=0,clock=0,last=0,paintAt=-1,dirty=true,playerX=0,otherX=0,plane=.977;
  let previous,queued=null,drag=null,stroke,flashKey,feedback,success,frameLog=[],clip=null,film=null;
  let popup='',audio=null;
  function saveNow(setting){
    if(!game)return;
    const {mode,id,result}=game;
    data.mode=mode;data.id=id;
    if(!result)data.slots[mode+id]=game;
    else delete data.slots[mode+id];
    try{if(setting==='passive' && storage.canCheckpoint?.(key)===false)return;
      storage.setItem(key,JSON.stringify(data),setting);temporary=false;}catch{temporary=true;}
  }
  function enableAudio(){
    if(data.mute)return;
    try{
      if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();
      if(audio.state==='suspended')audio.resume().catch(()=>{});
    }catch{}
  }
  // Short impact transients, started by user input only.
  function tap(hz,len=.075,vol=.07){
    if(!audio||data.mute||audio.state!=='running'||document.hidden)return;
    const osc=audio.createOscillator(),g=audio.createGain(),now=audio.currentTime;
    osc.frequency.setValueAtTime(hz,now);osc.frequency.exponentialRampToValueAtTime(hz*.52,now+len);
    g.gain.setValueAtTime(vol,now);g.gain.exponentialRampToValueAtTime(.0001,now+len);
    osc.connect(g);g.connect(audio.destination);osc.start(now);osc.stop(now+len);
  }
  function go(mode,id,resume=true){
    cancelDrag();
    rule=R.spec(mode,id);
    cpu=rule.cpu??0;
    game=(resume&&data.slots[mode+id])||R.fresh(mode,id);
    previous=clip=film=null;feedback=flashKey='';
    dismiss();prepare();saveNow();
  }
  const blank=()=>R.gesture(0,0);
  const canPlay=()=>!popup&&!film&&!queued&&['ready','in','out'].includes(phase);
  const target=()=>R.ring(rule,game,clock);
  function prepare(){
    phase='ready';post=0;shot=track=null;elapsed=hits=returns=0;
    queued=null;frameLog=[];stroke=blank();playerX=0;plane=.977;
    const ring=target();
    otherX=ring?(ring.guard??(ring.x>0?-.67:.68)):game.memory*.43;
    $('spin').value=0;
    sync();
  }
  function getPreview(){
    if(!rule.rings&&phase==='ready'&&R.serveByCpu(rule,game))return null;
    if(!canPlay()||phase==='out'||(!drag&&!stroke.cut&&!stroke.drive&&!stroke.spin))return null;
    const incoming=phase==='in'?shot:null;
    const s=R.player(incoming?.end||0,stroke,incoming,Math.max(.83,elapsed/(shot?.duration||1)),!incoming);
    if(s.out)s.stop=s.b;
    return s;
  }
  function begin(s){
    s.me=playerX;s.other=otherX;s.plane=plane;
    shot=s;elapsed=0;track=null;queued=null;feedback=flashKey='';
    phase=s.up?'out':'in';
    if(s.up){
      if(!rule.rings){
        track=R.footwork(s,cpu,otherX,game.memory);
        s.meet=track.meet;s.memory=game.memory;
        if(track.hit)s.stop=track.meet;
        if(!s.out)R.study(game,cpu,s.end);
      }
      if(s.out)s.stop=s.b;
      // Freeze the ring at its position at contact for judging and replay.
      s.ring=rule.drift?R.ring(rule,game,clock+s.duration):target();
      stroke=blank();$('spin').value=0;
    }
    if(!s.up)s.recover??=game.memory*.45;
    s.stop??=1;
    frameLog.push(s);if(frameLog.length>2)frameLog.shift();
    tap(s.up?575:470);sync();
  }
  function send(swing,when){
    const input=phase==='in'?shot:null;
    if(input){
      hits++;
      if(swing.cut)returns++;
    }
    begin(R.player(playerX,swing,input,when,!input));
  }
  function strike(value=stroke){
    if(!canPlay())return;
    enableAudio();
    if(phase==='ready'){
      if(R.serveByCpu(rule,game)){
        stroke=blank();$('spin').value=0;
        begin(R.opponent(cpu,otherX,game.tries,rule));
      }else send(value,.83);
    }else if(phase==='in'){
      const u=elapsed/shot.duration;
      if(u<.36){shot.early=true;feedback='wait';sync();return;}
      queued={value,when:u};
      if(u>=1)send(value,u);
      else sync();
    }
  }
  function finish(won,why){
    if(phase==='point')return;
    cancelDrag();
    elapsed=shot.duration*shot.stop;phase='point';success=won;
    post=0;left=won?.91:1.18;
    flashKey=why;feedback=why;
    previous=frameLog.findLast?.(s=>s.up) || frameLog.find(s=>s.up) || null;
    clip={frames:frameLog.slice(),why,won};
    const {mode,id}=game;
    const result=R.resolve(game,rule,won,hits);
    if(mode==='duel'){
      data.best=Math.max(data.best,hits);
      if(result===1)data.wins[id]++;
    }
    if(mode==='cup'&&result===1){
      data.medals[id]=Math.max(data.medals[id],Math.max(1,3-game.misses));
    }
    saveNow();
    tap(won?916:204,.17,.077);sync();
  }
  function endAway(){
    if(shot.out)return finish(false,'outside');
    if(rule.rings){
      const ring=shot.ring;
      if(ring.guard!=null&&Math.abs(shot.end-ring.guard)<.186)return finish(false,'blocked');
      const diff=shot.end-ring.x;
      return finish(Math.abs(diff)<=ring.r+1e-9,Math.abs(diff)<=ring.r+1e-9?'bull':diff>0?'lessRight':'lessLeft');
    }
    const task=rule.kind;
    if(task==='chop'&&returns<hits)return finish(false,'needCut');
    if(task==='rally'&&hits>=rule.count||task==='chop'&&returns>=rule.count)return finish(true,'complete');
    if(!track.hit) {
      if(task==='rally'||task==='chop')return finish(false,'stay');
      return finish(true,'winner');
    }
    if(task==='sprint'&&hits>=1)return finish(false,'two');
    const p=track.contact;
    const s=R.opponent(cpu,p.x,game.tries+hits+1,rule);
    s.startY=p.y;s.startZ=p.z;s.recover=game.memory*.55;
    begin(s);
  }
  function bat(s,u,ai){
    if(!s.up) {
      const me=R.clamp((u-.24)/.68,0,1);
      playerX=s.me+(s.end-s.me)*me*me*(3-2*me);
      otherX=s.other*(1-.63*u)+(s.recover??game.memory*.45)*.63*u;plane=s.plane+(.977-s.plane)*u;
    }else {
      playerX=s.me*(1-.66*u);
      otherX=ai?ai.at(u):s.other;
      plane=.977-(ai?Math.max(0,.90-ai.contact.y)*R.clamp((u-.3)/.43,0,1):0);
    }
  }
  function advance(dt){
    clock+=dt;
    if(phase==='point'){
      post+=dt;
      if(post>=left){
        if(game.result===1&&game.mode==='lesson'&&game.id<2)go('lesson',game.id+1,false);
        else if(game.result){phase='end';openPanel('result');}
        else prepare();
      }
      return;
    }
    if(phase==='ready'||phase==='end')return;
    const s=shot,was=elapsed/s.duration;
    // Slow the first lesson's return window while the player learns the bounce.
    elapsed+=game.mode==='lesson'&&!s.up&&was>.49?dt*.72:dt;
    const actual=elapsed/s.duration, u=Math.min(s.stop,actual);
    bat(s,u,track);
    if(was<s.b&&actual>=s.b)tap(817,.056,.047);
    if(!s.up){
      if(was<.36&&actual>=.36||was<.62&&actual>=.62||was<1&&actual>=1){feedback='';sync();}
      if(actual>=1&&queued)send(queued.value,queued.when);
      else if(actual>=1.11)finish(false,s.early?'early':'miss');
    }else if(actual>=s.stop)endAway();
  }
  function replay(){
    if(!clip)return;
    cancelDrag();
    const back=popup;
    dismiss();
    film={back,time:0,index:0,pose:[playerX,otherX,plane],hold:0};
    sync();
  }
  function endReplay(){
    const q=film;if(!q)return;
    [playerX,otherX,plane]=q.pose;film=null;
    if(q.back)openPanel(q.back);
    sync();
  }
  function playClip(dt){
    const s=clip.frames[film.index];
    if(film.hold>0){film.hold-=dt;if(film.hold<=0)endReplay();return;}
    film.time+=dt*.55;
    const u=Math.min(s.stop,film.time/s.duration);
    const ai=s.up&&!rule.rings?R.footwork(s,cpu,s.other,s.memory):null;
    bat(s,u,ai);
    if(u>=s.stop){
      if(film.index+1===clip.frames.length)film.hold=.88;
      else {film.index++;film.time=0;}
      sync();
    }
  }
  function draw() {
    dirty=false;
    const s=film?clip.frames[film.index]:shot;
    const u=s?Math.min(s.stop,(film?film.time:elapsed)/s.duration):0;
    const ring=film?s?.ring:phase==='ready'?target():rule.drift&&phase==='out'?target():s?.ring;
    const reaction=film?.hold?(clip.won?'oops':'smile'):phase==='point'?(success?'oops':'smile'):'rest';
    const guide=phase==='ready'&&rule.rings&&!drag&&!stroke.spin&&!film&&Math.sign(ring.x);
    ui.render({kind:cpu,tick:clock,me:playerX,other:otherX,plane,shot:s,action:reaction,u,
      preview:film?null:getPreview(),ring,guide,previous,queued:!!queued&&!film,
      pop:s?Math.max(0,1-u*4.3):0,fade:film?0:post,low:reduced.matches,
      noBall:phase==='ready'&&R.serveByCpu(rule,game),
      progress:film?(film.index+u/s.stop)/clip.frames.length:null});
  }
  let scheduled=false,idleTimer=0;
  function wake(){
    if(scheduled||document.hidden)return;
    if(idleTimer){clearTimeout(idleTimer);idleTimer=0;}
    scheduled=true;
    requestAnimationFrame(tick);
  }
  function tick(now){
    scheduled=false;
    const dt=last?Math.min(.12,Math.max(0,(now-last)/1000)):0;last=now;
    if(!popup&&!document.hidden){
      if(film)playClip(dt);
      else {
        // Small substeps keep boundary crossings ordered even on slow frames.
        let rest=dt;
        while(rest>1e-9&&!popup){const step=Math.min(rest,1/180);advance(step);rest-=step;}
      }
      if(phase!=='ready'||film||drag||rule.drift||!reduced.matches&&now-paintAt>40) dirty=true;
    }
    if(dirty){draw();paintAt=now;}
    if(popup||document.hidden)return;
    if(phase!=='ready'||film||drag||rule.drift)wake();
    else if(!reduced.matches)idleTimer=setTimeout(wake,38);
    else last=0;
  }


  function el(tag,cls,text=''){
    const node=document.createElement(tag);if(cls)node.className=cls;node.textContent=text;return node;
  }
  function phrase(k){return t(k,{n:rule.count,g:rule.goal,cap:rule.goal+2});}
  function advice(out){
    if(film)return film.hold?t(clip.why):t('slow');
    if(phase==='point'||phase==='end'){
      if(rule.goal)return t(success?'you':'cpu'+cpu)+'   +1';
      return t('replay')+'  ↺';
    }
    if(phase==='out'){
      if(shot.out)return t('outside');
      if(shot.cut)return t('cut');
      if(shot.quality<1)return t('weak');
      if(shot.hook)return t('hook');
      return t(Math.abs(shot.spin)>.25?'bend':'flat');
    }
    if(phase==='in'){
      if(queued)return t('armed');
      if(stroke.hook)return t('hook');
      const rel=elapsed/shot.duration;
      if(rule.kind==='chop')return t('down');
      if(cpu===2&&game.streak>=2&&rel>=.36)return t(game.memory>0?'openL':'openR');
      if(rel>=.62)return t('now');
      if(feedback==='wait')return t('wait');
      return t(Math.abs(shot.spin)<.36?'watch':shot.spin>0?'fromRight':'fromLeft');
    }
    if(drag||stroke.spin||stroke.cut||stroke.drive){
      if(drag?.cancel)return t('cancelled');
      if(out)return t('outside');
      if(stroke.hook)return t('hook');
      return t(stroke.cut?'cut':stroke.drive>.3?'drive':drag?'release':'press');
    }
    if(!success&&feedback&&!R.serveByCpu(rule,game))return t(feedback);
    if(rule.rings)return t(target().x>0?'swipeR':'swipeL');
    if(rule.kind==='chop')return t('down');
    if(R.serveByCpu(rule,game))return t('receive');
    if(game.memory>.46)return t('openL');
    if(game.memory<-.46)return t('openR');
    return t('swipe');
  }
  // Aiming changes the preview and hint, but does not change the scoreboard.
  function syncStroke(){
    dirty=true;wake();
    const preview=film?clip.frames[film.index]:['out','point','end'].includes(phase)?shot:queued?.value||stroke;
    const spin=Math.round(preview.spin*100),slider=$('spin'),value=$('spinValue');
    const label=preview.cut?t('cutWord'):spin===0?t('straight'):(spin>0?'↷ ':'↶ ')+Math.abs(spin)+'%';
    const spoken=spin===0?t('straight'):t(spin>0?'right':'left',{n:Math.abs(spin)});
    if(slider.value!==String(spin))slider.value=spin;
    if(value.textContent!==label)value.textContent=label;
    if(slider.getAttribute('aria-valuetext')!==spoken)slider.setAttribute('aria-valuetext',spoken);
    const hint=$('hint'),out=!film&&getPreview()?.out,text=advice(out);
    const tone=!film&&(!success&&!!feedback||out)?'bad':'';
    if(hint.textContent!==text)hint.textContent=text;
    if(hint.dataset.tone!==tone)hint.dataset.tone=tone;
  }
  function sync(){
    const {mode,id,tries,score}=game;
    for(const btn of document.querySelectorAll('[data-mode]'))btn.setAttribute('aria-pressed',btn.dataset.mode===mode);
    const sum=$('summary'),goal=$('goal');
    const name=t('cpu'+cpu), match=!!rule.goal;
    const total=rule.rings?.length||rule.count;
    const amount=rule.kind==='rally'?Math.min(hits,rule.count):rule.kind==='chop'?returns:game.made;
    const goalLine=match?t('race',{g:rule.goal,cap:rule.goal+2}):'';
    sum.replaceChildren();
    if(mode==='duel'){
      sum.append(el('span','you',t('you')),el('b','numbers',score.join('  ·  ')),el('span','cpu',name));
      goal.textContent=hits?t('rally',{n:hits})+'   ·   '+goalLine:goalLine;
    }else{
      sum.append(el('span','count',mode==='cup'?'# '+(id+1):(id+1)+' / 3'),el('span','',t((mode==='cup'?'c':'l')+id)));
      if(mode==='cup'){
        sum.append(el('strong','',match?score.join(' · '):amount+' / '+total));
        const label=match?name+' · '+goalLine:phrase('o'+id)+' · '+t('balls',{n:rule.balls-tries});
        goal.textContent=label;
      }else goal.textContent=phrase('step'+id)+(id===2?'  '+amount+'/2':'');
    }
    syncStroke();
    $('spin').disabled=!!film||!!queued||['point','end','out'].includes(phase)||(phase==='ready'&&R.serveByCpu(rule,game));
    $('strike').textContent=t(film?'close':phase==='in'?queued?'armed':'hit':phase==='ready'?R.serveByCpu(rule,game)?'start':'serve':phase==='end'?'result':'flight');
    $('strike').disabled=!film&&(!!queued||['point','out'].includes(phase));
    $('strike').dataset.ready=!film&&!queued&&phase==='in'&&elapsed>=shot.duration*.62;
    $('again').disabled=!!film;
    $('watch').disabled=!clip||!!film;
    $('audio').querySelector('use').setAttribute('href',data.mute?'#mute':'#sound');
    $('audio').setAttribute('aria-pressed',!data.mute);
    const msg=film?film.hold?clip.why:'replay':phase==='point'?flashKey:'';
    $('flash').hidden=!msg||!!film&&!film.hold;
    $('flash').textContent=msg?t(msg):'';
    $('flash').dataset.bad=!(film?clip.won:success);
  }
  const sheet=$('sheet'),details=$('details');
  function dismiss(){
    if(sheet.open){sheet.close();$('table').focus({preventScroll:true});}popup='';last=performance.now();dirty=true;wake();
  }
  function closePanel(){
    dismiss();
    if(phase==='end'&&!film)openPanel('result');
  }
  function button(text,fn,style='light'){
    const b=el('button',style,text);
    b.addEventListener('click',fn);details.append(b);return b;
  }
  function portrait(k,mood,cls=''){
    const c=el('canvas',cls);SpinArt.portrait(c,k,mood);return c;
  }
  function openPanel(type){
    cancelDrag();
    popup=type;dirty=true;wake();
    const {mode,id,result}=game,win=result===1;
    $('heading').textContent=t(type==='result'?(win?mode==='lesson'?'graduated':mode==='cup'?'cleared':'won':'lost'):type);
    details.replaceChildren();
    $('closeBtn').hidden=type==='result';
    const p=(txt,cls='')=>details.append(el('p',cls,txt));
    if(type==='duel'){
      for(let i=0;i<3;i++){
        const slot=data.slots['duel'+i];
        const b=button('',()=>go('duel',i),'option');
        const info=el('span');
        info.append(el('strong','',t('cpu'+i)+'  '+('★'.repeat(i+1))),
          el('small','',t('style'+i)),el('small','',slot?.tries?t('resume')+'  '+slot.score.join(' · '):t('wins',{n:data.wins[i]})));
        b.append(portrait(i,'smile'),info);
      }
      p(t('best',{n:data.best}),'summary');
    }else if(type==='cup'){
      const grid=el('div','grid');
      R.cups.forEach((_,i)=>{
        const b=button('',()=>go('cup',i),'option'+(data.medals[i]?' done':''));
        const label=el('span','',t('c'+i));
        if(data.medals[i])label.append(el('small','','★'.repeat(data.medals[i])));
        else if(data.slots['cup'+i]?.tries)label.append(el('small','',t('resume')));
        b.append(el('span','badge',String(i+1).padStart(2,'0')),label);
        grid.append(b);
      });
      p(t('stars'),'summary');details.append(grid);
    }else if(type==='lesson'){
      for(let i=0;i<3;i++){
        const b=button('',()=>go('lesson',i,false),'option');
        const span=el('span');
        span.append(el('strong','',t('l'+i)),el('small','',t('step'+i)));
        b.append(el('span','badge',String(i+1)),span);
      }
    }else if(type==='help'){
      ['↔','↗','↘','◎','⌨','⤺'].forEach((icon,i)=>{
        const row=el('p','guide');row.append(el('b','',icon),el('span','',t('h'+i)));details.append(row);
      });
      p(t('scoreRule'),'summary');
      button(t('resume'),closePanel,'strong');
    }else if(type==='pause'){
      p(t('best',{n:data.best})+'  ·  ★ '+data.medals.reduce((x,y)=>x+y,0)+'/30');
      button(t('resume'),closePanel,'strong');
      if(clip&&!film)button(t('replay'),replay);
      button(t('help'),()=>openPanel('help'));
      button(t('retry'),()=>go(mode,id,false));
    }else if(type==='reset'){
      p(t('resetMsg'));button(t('retry'),()=>go(mode,id,false),'strong');
      button(t('resume'),closePanel);
    }else if(type==='result'){
      details.append(portrait(cpu,win?'smile':'rest','result'));
      if(rule.goal)p(game.score.join('   ·   '),'tally');
      if(win&&mode==='cup')p('★'.repeat(Math.max(1,3-game.misses)),'tally');
      if(mode==='duel')p(t('best',{n:game.best}));
      else p(t(win?'complete':flashKey));
      if(win&&mode==='lesson')button(t('first'),()=>go('duel',0),'strong');
      else if(win&&id+1<modes[mode])button(t('next'),()=>go(mode,id+1),'strong');
      button(t('retry'),()=>go(mode,id,false),!win||id===modes[mode]-1&&mode!=='lesson'?'strong':'light');
      const grid=el('div','grid');
      if(clip)grid.append(button(t('replay'),replay));
      grid.append(button(t(mode==='lesson'?'lesson':mode),()=>openPanel(mode)));
      details.append(grid);
    }
    if(feed||temporary)p(feed?.saveNote||t('temp'),'summary');
    if(!sheet.open)sheet.showModal();
    const focusTarget=type==='help'?$('closeBtn'):details.querySelector('button')||$('closeBtn');
    focusTarget.focus({preventScroll:true});
    sheet.scrollTop=0;
  }
  // Gesture distances use the actual table width, independent of backing DPR.
  function cancelDrag(){
    if(!drag)return;
    const id=drag.id;
    drag=null;stroke=blank();$('spin').value=0;
    if($('table').hasPointerCapture(id))$('table').releasePointerCapture(id);
  }
  function move(e){
    if(!drag||e.pointerId!==drag.id)return;
    const x=(e.clientX-drag.x)/drag.span,y=(e.clientY-drag.y)/drag.span;
    const len=Math.hypot(x,y);
    if(len>.09)drag.moved=true;
    if(!drag.moved)return;
    drag.cancel=len<.065;
    stroke=R.brush(drag,x,y);
    syncStroke();
  }
  $('table').addEventListener('pointerdown',e=>{
    if(!canPlay()||drag||e.button!==0||!e.isPrimary||phase==='out')return;
    e.preventDefault();enableAudio();$('table').focus({preventScroll:true});$('table').setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,span:R.clamp(ui.width()*.34,76,165),moved:false};
    feedback='';syncStroke();
  });
  $('table').addEventListener('pointermove',move);
  $('table').addEventListener('pointerup',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    move(e);const stop=drag.cancel;drag=null;
    if(stop){stroke=blank();syncStroke();}
    else strike();
  });
  for(const k of ['lostpointercapture','pointercancel'])$('table').addEventListener(k,e=>{
    if(drag?.id===e.pointerId){cancelDrag();syncStroke();}
  });
  $('spin').addEventListener('input',()=>{
    if(!drag){stroke=R.gesture(Number($('spin').value)/100,0);feedback='';syncStroke();}
  });
  $('strike').onclick=()=>film?endReplay():phase==='end'?openPanel('result'):strike();
  $('again').onclick=()=>{
    if(game.tries&&!game.result)openPanel('reset');else go(game.mode,game.id,false);
  };
  $('watch').onclick=replay;
  $('audio').onclick=()=>{data.mute=!data.mute;enableAudio();tap(600);sync();saveNow('mute');};
  $('info').onclick=()=>openPanel('help');
  $('stop').onclick=()=>openPanel('pause');
  $('closeBtn').onclick=closePanel;
  sheet.oncancel=e=>{e.preventDefault();if(popup!=='result')closePanel();};
  for(const b of document.querySelectorAll('[data-mode]'))b.onclick=()=>openPanel(b.dataset.mode);
  document.addEventListener('keydown',e=>{
    if(popup||e.altKey||e.metaKey||e.ctrlKey)return;
    if(e.key==='Escape'||e.code==='KeyP'){e.preventDefault();if(!e.repeat)film?endReplay():openPanel('pause');return;}
    if((e.key==='Enter'||e.code==='Space')&&e.target.matches('a,button')&&e.target!==$('strike'))return;
    if(e.code==='Space'||e.key==='Enter'){
      e.preventDefault();if(!e.repeat)$('strike').click();return;
    }
    if(!canPlay()||drag||phase==='out'||$('spin').disabled)return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();
      const n=Number($('spin').value)+(e.key==='ArrowRight'?1:-1)*(e.shiftKey?1:10);
      $('spin').value=n;stroke=R.gesture(Number($('spin').value)/100,0);feedback='';syncStroke();
    }else if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault();
      const x=Number($('spin').value)/100;
      if(e.key==='ArrowUp'&&e.shiftKey&&x){
        const corner={x:-Math.sign(x)*.32,y:-.60};
        stroke=R.brush({corner},corner.x+Math.sign(x)*Math.max(.20,Math.abs(x)*.8),corner.y);
      }else stroke=R.gesture(x,e.key==='ArrowUp'?-.85:.95);
      syncStroke();
    }else if(e.code==='KeyR'&&!e.repeat&&clip)replay();
  });
  window.addEventListener('boopland:languagechange',()=>{sync();if(popup)openPanel(popup);});
  function suspend(){
    saveNow('passive');
    if(!popup&&(phase==='in'||phase==='out'||film))openPanel('pause');
    if(drag){cancelDrag();sync();}
    audio?.suspend().catch(()=>{});
  }
  window.addEventListener('pagehide',suspend);
  window.addEventListener('blur',suspend);
  document.addEventListener('freeze',suspend);
  document.addEventListener('visibilitychange',()=>{last=performance.now();if(document.hidden)suspend();else wake();});
  document.addEventListener('pointerdown',enableAudio,{passive:true});
  new ResizeObserver(()=>{cancelDrag();ui.resize();sync();}).observe($('court'));
  const pick=feed?.pick(R.cups.length);
  if(pick!=null)go('cup',pick);
  else if(valid(save.mode,save.id))go(save.mode,save.id);
  else go('lesson',0);
  reduced.addEventListener('change',()=>{dirty=true;wake();});
  wake();
})();
