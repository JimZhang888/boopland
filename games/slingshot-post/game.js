(() => {
  'use strict';
  const E=SlingshotPost, I=BooplandI18n, $=id=>document.getElementById(id), t=(key,values)=>I.t('slingPost.'+key,values);
  if (window.BooplandFeed) delete $('save-note').dataset.i18n;
  const storageKey='boopland-slingshot-post-v1';
  let stored=null, persistent=true;
  try { stored=JSON.parse((window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(storageKey)||'null'); } catch { persistent=false; }
  let save=E.cleanSave(stored), game=new E.Game(window.BooplandFeed?.pick(E.LEVELS.length) ?? save.current);
  const canvas=$('game'), scene=new SlingshotScene(canvas,$('stage'));
  let aim={angle:game.level.aim[0],power:game.level.aim[1]}, drag=null, hint='ready', hintValues={}, paused=false;
  let raf=0,lastTime=0,overlayKey='',sound=false,audio=null,dialogKind='help';

  function persist() {
    save.current=game.index;
    try { (window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).setItem(storageKey,JSON.stringify(save)); persistent=true; } catch { persistent=false; }
    $('save-note').textContent=window.BooplandFeed?.saveNote ?? t(persistent?'saved':'unsaved');
    if (!window.BooplandFeed) $('save-note').dataset.i18n=persistent?'saved':'unsaved';
  }
  function beep(kind) {
    if(!sound||!audio||audio.state!=='running'||document.hidden) return;
    const sequence=kind==='win'?[523,659,784]:kind==='switch'?[659,880]:kind==='bounce'?[440]:kind==='miss'?[196]:[330];
    sequence.forEach((frequency,i)=>{
      const now=audio.currentTime+i*.12,osc=audio.createOscillator(),gain=audio.createGain();
      osc.type='sine';osc.frequency.setValueAtTime(frequency,now);osc.frequency.exponentialRampToValueAtTime(frequency*(kind==='launch'?1.8:1),now+.1);
      gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(.06,now+.015);gain.gain.exponentialRampToValueAtTime(.001,now+.19);
      osc.connect(gain);gain.connect(audio.destination);osc.start(now);osc.stop(now+.2);
    });
  }
  function setHint(key,values={}) {hint=key;hintValues=values;$('play-hint').textContent=t(key,values);}
  function syncAim() {
    const shown=replay?.flight||aim;
    $('angle').value=Math.round(shown.angle);$('power').value=Math.round(shown.power);
    $('angle-value').textContent=Math.round(shown.angle)+'°';$('power-value').textContent=Math.round(shown.power)+'%';
  }
  let official=null, replay=null, phase=0, receipt=null;
  function readReceipt(){
    receipt=null;
    const recipe=save.receipts[game.index];
    if(!recipe)return;
    const flight=E.simulate(game.index,recipe);
    if(flight.state==='won')receipt=flight.last;
  }
  const total=()=>save.best.reduce((a,b)=>a+b,0);
  const stars=n=>'★'.repeat(n)+'☆'.repeat(3-n);
  function showOverlay() {
    const key=replay?'':paused?'pause':game.state==='won'?'won':game.state==='lost'?'lost':'';
    $('overlay').hidden=!key;$('overlay').classList.toggle('paused',key==='pause');
    if(!key){overlayKey='';return;}
    const final=game.index===E.LEVELS.length-1, complete=final&&save.best.every(Boolean), practice=game.practice;
    $('result-kicker').textContent=t(practice?'practice':'stamp');
    $('result-stamp').textContent=key==='pause'?'Ⅱ':key==='won'?'✓':'↻';
    $('result-title').textContent=t(key==='pause'?'pauseTitle':key==='lost'?'lostTitle':practice?'delivered':complete?'finishTitle':game.shots===1?'perfect':'delivered');
    $('result-note').textContent=t(key==='pause'?'pauseNote':key==='lost'?game.last.reason:practice?'training':complete?'finishNote':'result',
      {shots:game.shots,stars:complete?total():game.stars})+(final&&!practice&&key==='won'?' · '+collection():'');
    $('result-stars').textContent=key==='won'&&!practice?stars(game.stars)+(game.picked?'  ✦':''):'';
    $('result-main').textContent=t(key==='pause'?'resume':key==='lost'?'retry':practice?'returnRun':final?'replayRoute':'next');
    $('result-retry').hidden=key!=='won';
    if(overlayKey!==key){overlayKey=key;if(!$('dialog').open)$('result-main').focus({preventScroll:true});}
  }
  function collection(){return t('feathers')+' '+save.feathers.filter(Boolean).length+' / '+E.LEVELS.length;}
  function syncTimeline(){
    const period=E.cycle(game.level), seek=$('seek');
    const tuning=game.practice && game.state==='ready' && !!period;
    $('timeline').hidden=!replay&&!tuning;
    $('playback').hidden=!replay;
    $('time-label').textContent=replay?'':t('phase');
    $('playback').textContent=replay?.playing?'Ⅱ':'▷';
    $('playback').setAttribute('aria-label',t(replay?.playing?'pause':'review'));
    seek.setAttribute('aria-label',t(replay?'review':'phase'));
    seek.disabled=paused;
    if(replay || tuning){
      seek.max=replay?replay.flight.duration:period;
      seek.value=replay?replay.t:phase;
      $('clock').textContent=Number(seek.value).toFixed(2)+' s';
    }
    $('phase').hidden=!period;
    $('phase').classList.toggle('timed',!!game.level.window);
  }
  function updateUI() {
    const l=game.level,disabled=game.state!=='ready'||paused||$('dialog').open||!!replay;
    $('mini-guide').textContent=replay?'':game.last?Math.round(game.last.angle)+'°   /   '+Math.round(game.last.power)+'%   ·   '+game.last.duration.toFixed(2)+' s':t('collect');
    const n=String(game.index+1).padStart(2,'0');
    $('level-heading').textContent=n+' · '+t('level'+(game.index+1));
    $('postal-number').textContent=n+' / '+E.LEVELS.length;
    $('mission-text').textContent=t('mission'+(game.index+1));
    $('attempts').textContent=game.practice?'∞':t('count',{count:Math.max(0,3-game.shots)});
    $('bonus').textContent=(save.feathers[game.index]||game.picked?'✦ ':'◇ ')+t('feathers');
    $('bonus').classList.toggle('lit',game.picked||save.feathers[game.index]);
    scene.collected=save.feathers[game.index];
    $('level-best').textContent=stars(save.best[game.index]);
    $('total-stars').textContent=total()+' / '+E.LEVELS.length*3;
    $('wind-label').textContent=l.flows?l.flows.map(f=>f.period?'↕':f.ax?'←':f.ay>0?'↓':'↑').join(' ')+(l.wind?'  → '+Math.abs(l.wind)/10:''):t(l.wind>0?'tailwind':l.wind<0?'headwind':'calm',{value:Math.abs(l.wind)/10});
    $('wind-arrow').textContent=l.wind>0?'→':l.wind<0?'←':'⌁';
    $('play-hint').textContent=replay?Math.round(replay.flight.angle)+'° · '+Math.round(replay.flight.power)+'% · '+t(replay.flight.reason==='win'?'delivered':replay.flight.reason):t(hint,hintValues);
    $('stage').dataset.state=replay?'replay':paused?'paused':game.state;
    $('stage-note').hidden=game.index!==0||game.shots>0||!!drag||paused||!!replay||game.practice;
    for(const id of ['angle','power'])$(id).disabled=disabled;
    const flying=game.state==='flying'&&!replay;
    $('launch').disabled=flying ? paused||$('dialog').open||game.start.dive!==undefined : disabled;
    $('launch').firstElementChild.textContent=t(flying?'dive':'launch');
    $('launch').lastElementChild.textContent=flying?'↓':'↗';
    $('pause').disabled=!!replay||game.state==='won'||game.state==='lost';
    $('pause').textContent=paused?'▷':'Ⅱ';$('pause').setAttribute('aria-label',t(paused?'resume':'pause'));
    $('practice').textContent=t(game.practice?'returnRun':'practice');
    $('practice').setAttribute('aria-pressed',String(game.practice));
    $('practice').disabled=!!replay||paused||game.state==='flying';
    const archived=!game.last && receipt && !game.practice;
    $('review').disabled=(!game.last&&!archived)||paused||game.state==='flying';
    $('review').textContent=t(replay?'close':archived?'receipt':'review');
    $('review').setAttribute('aria-pressed',String(!!replay));
    $('sound').setAttribute('aria-label',t(sound?'soundOff':'soundOn'));
    $('sound').setAttribute('aria-pressed',String(sound));$('mute-mark').hidden=sound;
    $('save-note').textContent=window.BooplandFeed?.saveNote ?? t(persistent?'saved':'unsaved');
    syncAim();syncTimeline();showOverlay();
  }
  function processEvents() {
    const events=game.drainEvents();if(!events.length)return;
    for(const event of events){
      if(event==='launch')setHint('diveGuide');
      if(event==='dive')setHint('flying');
      if(event==='relay'||event==='switch'){
        const p=event==='switch'&&game.level.relay?game.level.relay:game.level.switch;
        setHint(event==='relay'?'secondBell':'switched');scene.burst(p.x,p.y,'switch');
      }
      if(event==='feather'){const f=game.level.feather;scene.burst(f.x,f.y,'switch');setHint('caught');}
      if(event==='bounce'){setHint('bounced');if(game.ball)scene.burst(game.ball.x,game.ball.y,'bounce');}
      if(event==='locked'||event==='closed')setHint(event);
      if(event==='miss'){
        setHint(game.last.reason);
        scene.burst(Math.max(18,Math.min(982,game.last.x)),game.last.y,'miss');
        if(game.practice)game.time=phase;
      }
      if(event==='win'){
        if(!game.practice){
          save.best[game.index]=Math.max(save.best[game.index],game.stars);
          if(game.picked)save.feathers[game.index]=true;
          save.receipts[game.index]={...game.start};receipt=game.last;
          save=E.cleanSave(save);persist();
        }
        setHint('delivered');
        const target=E.targetAt(game.level,game.time);scene.burst(target.x,target.y,'win');
      }
      if(['launch','switch','bounce','locked','miss','win','bump'].includes(event))beep(event);
    }
    updateUI();
  }
  function draw(dt=0){
    let shown=game;
    if(replay){
      replay.t=Math.min(replay.flight.duration,replay.t+(replay.playing?dt*.55:0));
      if(replay.t>=replay.flight.duration)replay.playing=false;
      shown=E.simulate(game.index,replay.flight,replay.t);
      syncTimeline();
    }
    const period=E.cycle(shown.level);
    if(period)$('phase').firstElementChild.style.left=100*(shown.time%period)/period+'%';
    scene.replaying=!!replay;
    scene.draw(shown,aim,!!drag,dt);
  }
  function frame(now) {
    raf=0;const dt=Math.min((now-lastTime)/1000,.08);lastTime=now;
    if(paused||$('dialog').open||document.hidden)return;
    if(!replay && !(game.practice&&game.state==='ready')){game.advance(dt);processEvents();}
    draw(dt);
    const moving=game.state==='ready'&&!game.practice&&(!scene.reduced||E.cycle(game.level));
    if(replay?replay.playing:moving||game.state==='flying'||scene.particles.length)raf=requestAnimationFrame(frame);
  }
  function startLoop() {if(!raf&&!document.hidden&&!paused&&!$('dialog').open){lastTime=performance.now();raf=requestAnimationFrame(frame);}}
  function stopLoop() {cancelAnimationFrame(raf);raf=0;draw();}
  function review(){
    if($('review').disabled)return;
    cancelDrag(false);scene.particles=[];
    replay=replay?null:{t:0,playing:true,flight:game.last||receipt};
    updateUI();draw();startLoop();
  }
  function switchMode(){
    if($('practice').disabled)return;
    cancelDrag(false);scene.particles=[];
    if(game.practice){
      game=official.game;
      if(game.state!=='ready')aim=official.aim;
      setHint(official.hint,official.hintValues);official=null;
    }else{
      official={game,aim:{...aim},hint,hintValues};
      game=new E.Game(game.index,true);
      phase=0;setHint('training');
    }
    updateUI();draw();startLoop();
  }
  $('review').addEventListener('click',review);
  $('practice').addEventListener('click',switchMode);
  $('seek').addEventListener('input',()=>{
    if(replay){replay.playing=false;replay.t=Number($('seek').value);}
    else if(game.practice && game.state==='ready'){phase=game.time=Number($('seek').value);}
    syncTimeline();draw();
  });
  $('playback').addEventListener('click',()=>{
    if(!replay)return;
    if(replay.t>=replay.flight.duration)replay.t=0;
    replay.playing=!replay.playing;syncTimeline();startLoop();
  });
  function cancelDrag(message=true) {
    if(!drag)return;const old=drag;drag=null;aim=old.initial;canvas.classList.remove('dragging');
    if(canvas.hasPointerCapture(old.id))canvas.releasePointerCapture(old.id);
    if(message)setHint('cancelAim');
    syncAim();updateUI();scene.draw(game,aim,false,0);
  }
  function loadLevel(index,fromMap=false) {
    if(index<0||index>=E.LEVELS.length||(!window.BooplandFeed && index>=save.unlocked))return;
    cancelDrag(false);paused=false;replay=null;
    if(fromMap && official){game=official.game;official=null;}
    game.reset(index);readReceipt();
    if(game.practice)game.time=phase;
    else aim={angle:game.level.aim[0],power:game.level.aim[1]};
    scene.particles=[];
    setHint(game.practice?'training':'ready');overlayKey='';if(!game.practice)persist();updateUI();draw();startLoop();canvas.focus({preventScroll:true});
  }
  function launch() {
    if($('dialog').open||paused||replay||drag)return;
    if(game.dive()){processEvents();draw();return;}
    if(game.launch(aim.angle,aim.power)){processEvents();startLoop();canvas.focus({preventScroll:true});}
  }
  function togglePause(force) {
    if(replay){replay.playing=false;syncTimeline();return;}
    if(game.state==='won'||game.state==='lost')return;
    cancelDrag(false);paused=typeof force==='boolean'?force:!paused;game.paused=paused||$('dialog').open;
    updateUI();if(paused){stopLoop();audio?.suspend().catch(()=>{});}else{if(sound)audio?.resume().catch(()=>{});startLoop();canvas.focus({preventScroll:true});}
  }
  function renderRoute() {
    $('collection').textContent='★ '+total()+' / '+E.LEVELS.length*3+'    ·    ✦ '+collection();
    $('route-grid').replaceChildren();
    E.LEVELS.forEach((level,index)=>{
      const button=document.createElement('button');button.type='button';button.className='route-stop'+(index===game.index?' current':'');
      button.disabled=!window.BooplandFeed && index>=save.unlocked;
      button.setAttribute('aria-label',t('stopLabel',{number:index+1,name:t('level'+(index+1)),stars:save.best[index]})+(button.disabled?' · '+t('lockedStop'):''));
      if(index===game.index)button.setAttribute('aria-current','step');
      const number=document.createElement('b'),name=document.createElement('span'),stars=document.createElement('small');
      number.textContent=String(index+1).padStart(2,'0');name.textContent=t('level'+(index+1));stars.textContent=button.disabled?t('lockedStop'):'★'.repeat(save.best[index])+'☆'.repeat(3-save.best[index]);
      if(save.feathers[index]){stars.textContent+=' ✦';button.setAttribute('aria-label',button.getAttribute('aria-label')+' · '+t('feathers'));}
      button.append(number,name,stars);button.addEventListener('click',()=>{$('dialog').close();loadLevel(index,true);});$('route-grid').append(button);
    });
  }
  function openDialog(kind) {
    cancelDrag(false);dialogKind=kind;game.paused=true;
    $('dialog-title').textContent=t(kind==='route'?'route':'help');$('help-content').hidden=kind!=='help';$('route-content').hidden=kind!=='route';
    if(kind==='route')renderRoute();$('dialog').showModal();$('dialog').scrollTop=0;if(kind==='route')$('route-grid').querySelector('.current')?.scrollIntoView({block:'nearest'});updateUI();stopLoop();audio?.suspend().catch(()=>{});
  }
  $('dialog').addEventListener('close',()=>{game.paused=paused;updateUI();if(!paused){if(sound)audio?.resume().catch(()=>{});startLoop();}});
  $('dialog').addEventListener('click',event=>{if(event.target!==$('dialog'))return;const r=$('dialog').getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)$('dialog').close();});
  $('close-dialog').addEventListener('click',()=>$('dialog').close());
  $('help').addEventListener('click',()=>openDialog('help'));$('route').addEventListener('click',()=>openDialog('route'));
  $('launch').addEventListener('click',launch);$('pause').addEventListener('click',()=>togglePause());
  $('restart').addEventListener('click',()=>loadLevel(game.index));$('result-retry').addEventListener('click',()=>loadLevel(game.index));
  $('result-main').addEventListener('click',()=>{
    if(paused)togglePause(false);
    else if(game.state==='lost')loadLevel(game.index);
    else if(game.practice)switchMode();
    else if(game.index===E.LEVELS.length-1)openDialog('route');
    else loadLevel(game.index+1);
  });
  $('sound').addEventListener('click',()=>{
    if(!sound){try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;audio??=new Audio();audio.resume().then(()=>beep('switch')).catch(()=>{});}catch{return;}}
    sound=!sound;if(!sound)audio?.suspend().catch(()=>{});updateUI();
  });
  for(const id of ['angle','power'])$(id).addEventListener('input',()=>{aim[id]=Number($(id).value);syncAim();setHint(game.practice?'training':'ready');startLoop();});
  function updateDrag(event) {
    // Keep the drag transform stable if a translated hint wraps midway.
    const dx=(drag.x-event.clientX)/drag.scale,dy=(event.clientY-drag.y)/drag.scale;
    const length=Math.hypot(dx,dy);
    drag.valid=dx>2&&Math.hypot(event.clientX-drag.x,event.clientY-drag.y)>6;
    aim={angle:Math.max(5,Math.min(80,Math.atan2(dy,Math.max(0,dx))*180/Math.PI)),power:Math.max(8,Math.min(100,length/drag.unit))};
    syncAim();setHint('aiming',{angle:Math.round(aim.angle),power:Math.round(aim.power)});
  }
  canvas.addEventListener('pointerdown',event=>{
    if(event.button===0 && event.isPrimary && game.state==='flying') {
      event.preventDefault(); launch(); return;
    }
    if(event.button!==0||drag||replay||game.state!=='ready'||paused||$('dialog').open)return;
    const p=scene.point(event);const direct=Math.hypot(p.x-E.ORIGIN.x,p.y-E.ORIGIN.y)<=Math.max(42,25/scene.scale);
    if(!direct && p.x<230)return;
    event.preventDefault();canvas.focus({preventScroll:true});drag={id:event.pointerId,valid:false,initial:{...aim},x:event.clientX,y:event.clientY,
      scale:scene.scale,unit:direct ? .92 : Math.min(1.6/scene.scale,3.2)};
    canvas.setPointerCapture(event.pointerId);canvas.classList.add('dragging');$('stage-note').hidden=true;startLoop();
  });
  canvas.addEventListener('pointermove',event=>{if(drag?.id!==event.pointerId)return;event.preventDefault();updateDrag(event);startLoop();});
  canvas.addEventListener('pointerup',event=>{
    if(drag?.id!==event.pointerId)return;event.preventDefault();updateDrag(event);const shouldLaunch=drag.valid,old=drag;
    drag=null;canvas.classList.remove('dragging');if(canvas.hasPointerCapture(event.pointerId))canvas.releasePointerCapture(event.pointerId);
    if(shouldLaunch)launch();else{aim=old.initial;setHint('cancelAim');updateUI();startLoop();}
  });
  canvas.addEventListener('pointercancel',e=>{if(drag?.id===e.pointerId)cancelDrag();});canvas.addEventListener('lostpointercapture',e=>{if(drag?.id===e.pointerId)cancelDrag();});
  window.addEventListener('keydown',event=>{
    if($('dialog').open||event.ctrlKey||event.metaKey||event.altKey)return;
    if(replay){
      if(event.key==='Escape'){event.preventDefault();review();}
      else if(event.code==='Space'&&event.target.tagName!=='BUTTON'){event.preventDefault();if(!event.repeat)$('playback').click();}
      return;
    }
    const tag=event.target.tagName;
    if(['TEXTAREA','SELECT'].includes(tag)||event.target.isContentEditable)return;
    if(event.key==='Escape'&&drag){event.preventDefault();cancelDrag();return;}
    if(event.key.toLowerCase()==='p'||event.key==='Escape'){event.preventDefault();if(!event.repeat)togglePause();return;}
    if(event.key.toLowerCase()==='r'){event.preventDefault();if(!event.repeat)loadLevel(game.index);return;}
    if(paused||drag||tag==='INPUT')return;
    if(event.code==='Space'&&tag!=='BUTTON'&&tag!=='A'){event.preventDefault();if(!event.repeat)launch();}
    if(game.state!=='ready')return;
    if(event.key.startsWith('Arrow')){
      event.preventDefault();if(event.key==='ArrowLeft')aim.angle=Math.min(80,aim.angle+1);if(event.key==='ArrowRight')aim.angle=Math.max(5,aim.angle-1);
      if(event.key==='ArrowUp')aim.power=Math.min(100,aim.power+1);if(event.key==='ArrowDown')aim.power=Math.max(8,aim.power-1);
      syncAim();setHint(game.practice?'training':'ready');startLoop();
    }
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden){togglePause(true);stopLoop();audio?.suspend().catch(()=>{});}else startLoop();});
  document.addEventListener('freeze',()=>{togglePause(true);stopLoop();audio?.suspend().catch(()=>{});});
  document.addEventListener('resume',()=>startLoop());
  window.addEventListener('blur',()=>{if(!$('dialog').open)togglePause(true);});
  window.addEventListener('pagehide',()=>{stopLoop();audio?.suspend().catch(()=>{});});
  window.addEventListener('pageshow',()=>startLoop());
  window.addEventListener('boopland:languagechange',()=>{updateUI();if($('dialog').open){$('dialog-title').textContent=t(dialogKind==='route'?'route':'help');if(dialogKind==='route')renderRoute();}draw();});
  window.addEventListener('resize',()=>cancelDrag());
  readReceipt();updateUI();persist();draw();startLoop();
})();
