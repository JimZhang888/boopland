(() => {
  'use strict';
  if (!window.OfficeSlacker || !window.OfficeBook || !window.BooplandI18n) return;
  const $ = id => document.getElementById(id);
  const t = (key, values) => BooplandI18n.t('slacker.' + key, values);
  const game = new OfficeSlacker.Game();
  const shell = document.querySelector('.game-shell');
  const stage = $('stage'), action = $('action'), overlay = $('overlay'), dialog = $('help-dialog');
  const album=$('book'), E=OfficeSlacker;
  let frame=0, lastTime=0, pointer=null, spaceDown=false, desk=0, isDaily=false;
  let reactionKey='', reactionUntil=0, result=null, sound=false, audio=null;
  function text(id, value) { const node = $(id); if (node.textContent !== String(value)) node.textContent = value; }
  function attribute(node,key,value) {
    if (node.getAttribute(key)!==String(value)) node.setAttribute(key,value);
  }
  function hidden(node,value) {
    if (node.hidden!==value) node.hidden=value;
  }
  function beep(type) {
    if (!sound || document.hidden || game.paused || dialog.open) return;
    try {
      audio ||= new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume().catch(() => {});
      const notes = { start:[440,660], approach:[260,330], turn:[330,260,330], watch:[220], fake:[440,520], caught:[180,130], dodge:[660], finished:[440,550,660], fired:[240,180,120], toggle:[520] }[type];
      if (!notes) return;
      notes.forEach((frequency, i) => {
        const osc = audio.createOscillator(), gain = audio.createGain(), at = audio.currentTime + i * .1;
        osc.type = 'sine'; osc.frequency.value = frequency; gain.gain.setValueAtTime(0, at);
        gain.gain.linearRampToValueAtTime(.065, at + .012); gain.gain.exponentialRampToValueAtTime(.001, at + .13);
        osc.connect(gain); gain.connect(audio.destination); osc.start(at); osc.stop(at + .15);
        osc.onended = () => { osc.disconnect(); gain.disconnect(); };
      });
    } catch { sound = false; }
  }
  function stopSound() { if (audio?.state === 'running') audio.suspend().catch(() => {}); }
  function release(manual=false) {
    game.hold(false,manual); spaceDown=false;
    const id=pointer; pointer=null;
    if (id!==null && action.hasPointerCapture?.(id)) action.releasePointerCapture(id);
  }
  function react(key, duration=1600) { reactionKey=key; reactionUntil=game.elapsed+duration; }
  function ready() {
    stopLoop(); release(); game.reset(desk,isDaily?E.dayKey():''); result=null;
    render(); action.focus({preventScroll:true});
  }
  function start() {
    release(); game.start(desk,isDaily?E.dayKey():''); result=null; reactionKey='';
    beep('start'); render(); action.focus({preventScroll:true}); run();
  }
  function pause(value=true) {
    if (game.state!=='playing') return;
    release(); game.pause(value); stopSound(); render();
    if (value) stopLoop(); else { action.focus({preventScroll:true}); run(); }
  }
  function drawSetup() {
    const {plan}=game, data=OfficeBook.data;
    $('classic').setAttribute('aria-pressed',!isDaily); $('daily').setAttribute('aria-pressed',isDaily);
    $('prev').disabled=$('next').disabled=isDaily;
    for (let i=0;i<3;i++) {
      const icon=$('preview'+i);
      icon.setAttribute('href','#'+game.taskAt(i).id);
      text('label'+i,t(game.taskAt(i).id));
    }
    text('station',t('desk'+plan.desk)+(data.stamps.includes(plan.desk)?' ✓':''));
    text('perk',t('perk'+plan.desk)); text('best',data.best);
    text('daily-goal',isDaily ? plan.date.slice(5)+' · '+t('tasks')+' 3 · '+t('runs')+' '+plan.need+
      (data.date===plan.date && data.cleared?' ✓':'') : t('control'));
    $('storage-note').hidden=OfficeBook.saved;
    text('storage-note',t('memoryOnly'));
  }
  function drawTask() {
    const {task,beat,meter:m,plan}=game;
    const hit=m.hit&&!game.watching;
    const flight=task.id==='flight';
    const dailyNeed=isDaily?' / '+plan.need:'';
    const icon=$('task-icon');
    if (icon.getAttribute('href')!=='#'+task.id) icon.setAttribute('href','#'+task.id);
    text('task-total',t('tasks')+' '+game.tasks+(isDaily?'/3':''));
    text('runs',t('runs')+' '+game.runs+dailyNeed+(isDaily&&game.peak>=plan.need?' ✓':''));
    const swap=$('swap-task'), queued=game.deferred, next=game.taskAt(1);
    const stored=queued && game.tasks===queued.start, preview=queued && !stored ? task : next;
    const progress=stored ? ' '+queued.beat+'/'+next.beats.length : '';
    const label=stored ? t('onHold') : queued ? t('backOn') : t('swapTask');
    text('queue',t('nextTask')+'  '+t(next.id)+progress+'  →  '+t(game.taskAt(2).id));
    swap.disabled=!game.canSwap;
    attribute(swap,'data-stored',!!queued);
    attribute($('swap-icon'),'href','#'+preview.id);
    text('swap-sign',stored ? '⏸' : queued ? '↪' : '⇅');
    text('swap-label',label+progress);
    attribute(swap,'title',t('swapGuide'));
    attribute(swap,'aria-label',label+' · '+t(preview.id)+progress);
    text('task-title',t(task.id)); text('beat',beat+'/'+task.beats.length+' · +'+task.points);
    text('task-tip',t(flight?'send':task.id==='stretch'?'stretchTip':'band'));
    $('zone').style.left=100*m.lo/m.period+'%';
    $('zone').style.right=Math.max(0,100-100*m.hi/m.period)+'%';
    $('cursor').style.left=Math.min(100,100*m.ms/m.period)+'%';
    attribute($('active'),'data-hit',hit);
    const timing=m.hi===Infinity ? '≥ '+(m.lo/1000)+' s' : (m.lo/1000)+'–'+(m.hi/1000)+' s';
    const cue=game.watching?t('tip2'):hit?t('release'):m.ms>m.hi?(task.id==='bubble'?'↻ '+timing:t('late')):timing;
    text('pace',hit?'✓ '+cue:cue);
    text('venue',t('desk'+plan.desk)); text('power',t('perk'+plan.desk));
  }
  function report() {
    const paused=game.paused, fired=game.state==='fired', good=game.won;
    const face=paused?'work':fired?'caught':good?'break':'glance';
    $('result-face').src='./'+face+'.webp';
    text('overlay-kicker',t(paused?'pauseKicker':result?.high?'newBest':'endKicker'));
    text('overlay-title',t(paused?'pausedTitle':fired?'loseTitle':good?'winTitle':isDaily?'dailyFail':'doneTitle'));
    text('overlay-note',t(paused?'pausedNote':fired?'loseNote':good?'winNote':isDaily?'dailyHelp':'doneNote'));
    text('overlay-action',t(paused?'resume':'again'));
    $('result-stats').hidden=paused;
    if (paused) return;
    text('result-score',Math.floor(game.score)+' / '+game.target);
    text('result-dodges',game.dodges);
    text('breakdown',t('tasks')+' '+game.tasks+(isDaily?'/3':'')+' (+'+game.taskScore+') · '+
      t('runs')+' '+game.peak+(isDaily?'/'+game.plan.need:'')+' (+'+game.riskScore+')');
    const errors=game.log.filter(x=>x.caught);
    const lines=errors.map(x=>Math.floor(x.at/1000)+'s · '+t(x.cue==='turn'?'returnCue':'firstCue')+
      ' · '+t('redHeld',{n:(x.held/1000).toFixed(2)}));
    if (!errors.length) lines.push(game.tiredTime>2000?t('tiredReview',{n:(game.tiredTime/1000).toFixed(1)}):
      game.tasks<3?t('taskHelp'):t('perfectTotal',{n:game.perfects}));
    text('review',lines.join('\n'));
    text('reward',!OfficeBook.saved?t('memoryOnly'):result?.earned.length?'✓ '+result.earned.map(id=>t('medal'+E.badges.indexOf(id))).join(' · '):'');
  }
  function paintMeter(id,value) {
    const n=Math.round(value);
    attribute($(id),'aria-valuenow',n); $(id+'-fill').style.width=n+'%'; text(id+'-value',n+'%');
  }
  function render() {
    const playing=game.state==='playing', setup=game.state==='ready', ended=!playing&&!setup;
    const variant=game.task.pose;
    const activity=game.caughtFor>0?'caught':game.slacking?'slack':'work';
    attribute(shell,'data-state',game.state);
    attribute(shell,'data-paused',game.paused||dialog.open||album.open||document.hidden);
    attribute(stage,'data-phase',game.phase);
    attribute(stage,'data-activity',activity);
    attribute(stage,'data-variant',variant);
    attribute(stage,'data-desk',game.plan.desk);
    hidden($('setup'),!setup); hidden($('active'),setup); hidden($('storage-note'),!setup||OfficeBook.saved);
    if (setup) drawSetup(); else drawTask();
    if (album.open) OfficeBook.render(t);
    text('score',Math.floor(game.score)); text('target','/ '+game.target);
    const coffee=game.plan.desk===1&&game.phase==='fake';
    text('combo','×'+Number((game.multiplier*(coffee?2:game.energy<=0 ? .35 : 1)).toFixed(2)));
    const seconds=Math.ceil(game.remaining/1000);
    text('timer',String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0'));
    $('timer').classList.toggle('urgent',seconds<=10);
    attribute($('strikes'),'aria-label',t('strikeLabel',{count:game.strikes}));
    [...$('strikes').children].forEach((node,i)=>node.classList.toggle('used',i<game.strikes));
    paintMeter('risk',game.suspicion); paintMeter('energy',game.energy);
    $('energy').classList.toggle('low',game.energy<=20);
    $('clock-hand').setAttribute('d','M0 0v17M0 0l'+Math.sin(game.elapsed/E.SHIFT*Math.PI*2)*23+' '+(-Math.cos(game.elapsed/E.SHIFT*Math.PI*2)*23));
    const caught=game.caughtFor>0;
    const statusKey=caught?'caughtStatus':setup?'readyHint':game.phase+'Status';
    text('status',t(statusKey));
    text('signal',caught?'×':setup?'☆':({safe:'✓',approach:'!',turn:'↶',watch:'×',fake:'☕',leave:'→'})[game.phase]);
    text('countdown',setup?'':(Math.ceil((caught?game.caughtFor:game.left)/100)/10).toFixed(1)+'s');
    $('cue-fill').style.transform='scaleX('+(setup?1:caught?game.caughtFor/1400:game.left/game.duration)+')';
    text('caption',setup?t('readyCaption'):caught?t('caughtCaption'):game.slacking?t('slack'+variant):t('workCaption'));
    const flash=game.flash;
    let reaction=reactionKey&&game.elapsed<reactionUntil?t(reactionKey):'';
    if (flash && game.elapsed<flash.until) {
      reaction=t(flash.key,{...flash.data,name:flash.data.name?t(flash.data.name):''});
      if (flash.data.flight) reaction+=' · '+t('flight')+' +'+flash.data.flight;
    }
    if (game.warning) reaction=game.riskTime>=300?'★ '+t(game.left<=450?'release':'bank'):t('riskCue');
    if (game.watching) reaction=game.slacking ? t('suspicion')+' ↑ '+Math.round(game.suspicion)+'%' : game.riskTime>=300?'★ '+t('banked'):game.cue==='turn'?t('turnCaption'):t('workCaption');
    if (caught) reaction=t('caughtCaption');
    hidden($('reaction'),!playing||!reaction); text('reaction',reaction);
    action.classList.toggle('is-held',game.slacking);
    action.classList.toggle('alert',game.watching&&!caught);
    if (playing) attribute(action,'aria-pressed',game.slacking); else action.removeAttribute('aria-pressed');
    action.disabled=game.paused||ended||caught;
    text('action-label',t(ended?'again':game.paused?'pausedButton':caught?'caughtButton':
      setup?'start':game.watching?(game.slacking?'release':'wait'):game.slacking?'slacking':'hold'));
    text('action-hint',t(setup?'roundLength':game.watching?'tip2':game.energy<=5?'low':game.slacking?'releaseHint':'holdHint'));
    $('pause').disabled=!playing;
    attribute($('pause'),'aria-label',t(game.paused?'resume':'pause'));
    attribute($('pause').querySelector('path'),'d',game.paused?'m8 5 11 7-11 7Z':'M8 5v14M16 5v14');
    attribute($('sound'),'aria-pressed',sound); attribute($('sound'),'aria-label',t(sound?'soundOff':'soundOn'));
    const show=ended||game.paused;
    $('setup').inert=show;
    const opening=show&&overlay.hidden;
    hidden(overlay,!show);
    if (show) {
      report();
      if (opening) { $('overlay-action').focus({preventScroll:true}); overlay.firstElementChild.scrollTop=0; }
    }
  }
  function tick(now) {
    frame=0;
    if (document.hidden||game.paused||dialog.open||album.open||game.state!=='playing') return;
    const events=game.tick(lastTime?now-lastTime:0); lastTime=now;
    for (const event of events) {
      beep(event);
      if (event==='caught') { release(); react('caughtCaption',1400); }
      if (event==='fake') react('fakeCaption',1550);
      if (event==='turn') react('turnCaption',850);
      if (event==='dodge'&&game.caughtFor<=0) react('dodgeCaption',1100);
      if (event==='finished'||event==='fired') { release(); result=OfficeBook.save(game); }
    }
    render();
    if (game.state==='playing') frame=requestAnimationFrame(tick);
  }
  function stopLoop() { cancelAnimationFrame(frame); frame=0; lastTime=0; }
  function run() {
    if (!frame&&!document.hidden&&!game.paused&&!dialog.open&&!album.open&&game.state==='playing') {
      lastTime=0; frame=requestAnimationFrame(tick);
    }
  }
  action.addEventListener('pointerdown',event=>{
    if (event.button!==0||!event.isPrimary||pointer!==null||spaceDown||game.state!=='playing'||game.paused||game.caughtFor>0) return;
    pointer=event.pointerId;
    try { action.setPointerCapture(pointer); } catch { /* Window also receives releases. */ }
    game.hold(true); render();
  });
  for (const type of ['pointerup','pointercancel','lostpointercapture']) window.addEventListener(type,event=>{
    if (event.pointerId===pointer) { release(type==='pointerup'); render(); }
  });
  action.addEventListener('contextmenu',event=>event.preventDefault());
  action.addEventListener('click',()=>{ if (game.state==='ready') start(); });
  function swapTasks() {
    if (!game.swap()) return;
    render();
    action.focus({preventScroll:true});
  }
  $('swap-task').onclick=swapTasks;
  $('classic').onclick=()=>{ isDaily=false; ready(); };
  $('daily').onclick=()=>{ isDaily=true; ready(); };
  $('prev').onclick=()=>{ desk=(desk+2)%3; ready(); };
  $('next').onclick=()=>{ desk=(desk+1)%3; ready(); };
  $('home').onclick=ready;
  $('pause').onclick=()=>pause(!game.paused);
  $('overlay-action').onclick=()=>game.paused?pause(false):start();
  $('sound').addEventListener('click', () => { sound = !sound; if (sound) beep('toggle'); else stopSound(); render(); });
  for (const [button,panel,close] of [['help',dialog,'close-help'],['album',album,'close-book']]) {
    $(button).onclick=()=>{ pause(); release(); panel.showModal(); panel.scrollTop=0; stopSound(); render(); };
    $(close).onclick=()=>panel.close();
    panel.addEventListener('close',()=>{ render(); run(); });
  }
  $('help-done').onclick=()=>dialog.close();
  document.addEventListener('keydown',event=>{
    if (dialog.open||album.open||event.altKey||event.ctrlKey||event.metaKey) return;
    if (event.code==='KeyE'&&!event.repeat) swapTasks();
    if (event.code==='Space') {
      if (event.target.closest('button,a,input,select,textarea')&&event.target!==action) return;
      event.preventDefault();
      if (event.repeat||spaceDown||pointer!==null) return;
      if (game.state!=='playing') start();
      else if (!game.paused&&!game.caughtFor) { spaceDown=true; game.hold(true); render(); }
    }
    if ((event.code==='KeyP'||event.code==='Escape')&&!event.repeat&&game.state==='playing') {
      event.preventDefault(); pause(!game.paused);
    }
  });
  document.addEventListener('keyup',event=>{ if (event.code==='Space'&&spaceDown) { release(true); render(); } });
  function suspend() { release(); pause(); stopLoop(); stopSound(); }
  window.addEventListener('blur',suspend);
  document.addEventListener('visibilitychange',()=>{ if (document.hidden) suspend(); render(); });
  window.addEventListener('pagehide',suspend);
  window.addEventListener('pageshow',()=>{ render(); run(); });
  window.BooplandDay?.onChange(() => {
    if(isDaily&&game.state==='ready'){game.reset(desk,E.dayKey());render();}
    else if(album.open)OfficeBook.render(t);
  });
  window.addEventListener('boopland:languagechange',()=>{ document.title=t('pageTitle'); render(); });
  document.title=t('pageTitle'); render();
})();
