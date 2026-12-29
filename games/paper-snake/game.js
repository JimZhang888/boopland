(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const i18n = window.BooplandI18n;
  const t = (key, values) => i18n.t('paperSnake.' + key, values);
  const art = window.SnakeArt;
  const game = new window.PaperSnake();
  const canvas = $('board'), context = canvas.getContext('2d');
  const overlay = $('overlay'), startButton = $('start'), dialog = $('help-dialog');
  const speedButtons = [...document.querySelectorAll('[data-speed]')];
  const bestKey = 'boopland-paper-snake-best-v1';
  let best = {}, selectedSpeed = 'normal', sound = false, audioContext;
  let frame = 0, previousTime = 0, size = 0, bestAtStart = 0, burst = null, pointer = null;
  const scoreStorage = () => (window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage);
  let pendingBest = false;
  function mergeBest() {
    try {
      const saved = JSON.parse(scoreStorage().getItem(bestKey));
      for (const mode of ['slow', 'normal', 'fast', 'rush']) {
        const value = saved?.[mode];
        if (Number.isInteger(value) && value >= 0 && value <= 3970) best[mode] = Math.max(best[mode] || 0, value);
      }
    } catch { /* Keep the best for each speed in memory. */ }
  }
  mergeBest();
  if (!context) {
    $('overlay-title').textContent = t('unavailable');
    startButton.disabled = true;
    $('restart').disabled = true;
    return;
  }
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const announce = message => { $('announcement').textContent = message; };
  function saveBest() {
    const score = game.score || 0;
    if (!pendingBest && score <= (best[game.speed] || 0)) return;
    mergeBest();
    if (score > (best[game.speed] || 0)) best[game.speed] = score;
    try { scoreStorage().setItem(bestKey, JSON.stringify(best)); pendingBest = false; }
    catch { pendingBest = true; }
  }
  function unlockAudio() {
    if (!sound) return;
    try {
      if (!audioContext) audioContext = new (window.AudioContext || window.webkitAudioContext)();
      if (audioContext.state === 'suspended') audioContext.resume().catch(() => {});
    } catch { /* Sound is optional. */ }
  }
  function tone(kind) {
    if (!sound || !audioContext || audioContext.state !== 'running') return;
    const now = audioContext.currentTime;
    const notes = kind === 'eat' ? [620, 830] : kind === 'over' ? [240, 170] : [480];
    notes.forEach((frequency, index) => {
      const oscillator = audioContext.createOscillator(), gain = audioContext.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(frequency, now + index * .08);
      gain.gain.setValueAtTime(0, now + index * .08);
      gain.gain.linearRampToValueAtTime(.045, now + index * .08 + .012);
      gain.gain.exponentialRampToValueAtTime(.001, now + index * .08 + .15);
      oscillator.connect(gain).connect(audioContext.destination);
      oscillator.start(now + index * .08); oscillator.stop(now + index * .08 + .16);
      oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
    });
  }
  function updateUI() {
    document.title = t('pageTitle');
    const score = String(game.score).padStart(2, '0');
    if ($('score').textContent !== score && game.score && !reducedMotion.matches) {
      $('score').animate?.([{ transform: 'scale(1.16)', color: '#ad4d2e' }, { transform: 'scale(1)' }], 260);
    }
    $('score').textContent = score;
    $('best').textContent = String(best[selectedSpeed] || 0).padStart(2, '0');
    const active = game.status === 'playing' || game.status === 'paused';
    speedButtons.forEach(button => {
      button.disabled = active;
      button.setAttribute('aria-pressed', String(button.dataset.speed === selectedSpeed));
    });
    $('speed-hint').textContent = t(active ? 'speedLocked' : 'speedHint');
    $('pause').disabled = !active;
    $('pause').setAttribute('aria-label', t(game.status === 'paused' ? 'resume' : 'pause'));
    $('pause-mark').setAttribute('d', game.status === 'paused' ? 'm8 4 12 8-12 8Z' : 'M8 5v14M16 5v14');
    $('sound').setAttribute('aria-pressed', String(sound));
    $('sound').setAttribute('aria-label', t(sound ? 'soundOff' : 'soundOn'));
    $('sound-mark').setAttribute('d', sound ? 'M17 8q5 4 0 8m3-11q7 7 0 14' : 'm17 9 5 6m0-6-5 6');
    overlay.dataset.state = game.status;
    overlay.hidden = game.status === 'playing';
    $('result').hidden = !['over', 'won'].includes(game.status);
    $('start-hint').hidden = game.status !== 'ready';
    if (overlay.hidden) return;
    let title = 'ready', description = selectedSpeed === 'rush' ? 'rushIntro' : 'intro', action = 'start';
    if (game.status === 'paused') { title = 'paused'; description = 'pausedDesc'; action = 'resume'; }
    if (game.status === 'over') { title = 'over'; description = game.reason; action = 'again'; }
    if (game.status === 'won') { title = 'won'; description = 'wonDesc'; action = 'again'; }
    $('overlay-title').textContent = t(title);
    $('overlay-description').textContent = t(description) + (pendingBest ? ' · ' + BooplandI18n.t('common.sessionOnly') : '');
    $('overlay-kicker').hidden = game.score <= bestAtStart || $('result').hidden;
    art.sketch($('sketch'), game.status, game.reason);
    $('result').textContent = t('result', { score: game.score, apples: game.score / 10 });
    startButton.textContent = t(action);
  }
  document.querySelectorAll('.apple-icon').forEach(icon => {
    art.apple(icon.getContext('2d'), icon.width / 2, icon.height / 2, icon.width);
  });
  const directions = [...document.querySelectorAll('[data-direction]')];
  let facing;
  const backgroundLayer = document.createElement('canvas');
  function resize() {
    const available = document.querySelector('.board-space');
    size = Math.max(1, Math.min(available.clientWidth, available.clientHeight));
    $('board-wrap').style.width = size + 'px';
    const pixels = Math.round(size * Math.min(window.devicePixelRatio || 1, 2.5));
    canvas.width = canvas.height = backgroundLayer.width = backgroundLayer.height = pixels;
    const background = backgroundLayer.getContext('2d');
    background.scale(pixels / size, pixels / size);
    art.grid(background, size, game.size);
    draw();
  }
  function draw(now = performance.now()) {
    if (!size) return;
    const direction = game.status === 'playing' ? game.direction : null;
    if (direction !== facing) {
      facing = direction;
      directions.forEach(button => button.classList.toggle('facing', button.dataset.direction === facing));
    }
    const cell = size / game.size, ratio = canvas.width / size;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.drawImage(backgroundLayer, 0, 0);
    if (game.status === 'ready') return;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    art.pieces(context, game, cell);
    if (burst) {
      const progress = (now - burst.time) / 380;
      if (reducedMotion.matches || progress >= 1) burst = null;
      else art.spark(context, burst.x, burst.y, cell, progress);
    }
  }
  function stopLoop() { cancelAnimationFrame(frame); frame=0; previousTime=0; }
  function tick(now) {
    frame=0;
    if(game.status!=='playing')return;
    const events=game.advance(previousTime ? now-previousTime : 0);previousTime=now;
    for(const event of events) {
      if(event==='eat'||event==='won') {
        burst={x:game.snake[0].x+.5,y:game.snake[0].y+.5,time:now};tone('eat');saveBest();
        announce(t('scoreAnnounce',{score:game.score,apples:game.score/10}));
      }
      if(event==='over'||event==='won') {tone(event==='over'?'over':'eat');saveBest();announce(t(event==='won'?'won':'over')+' '+t('result',{score:game.score,apples:game.score/10}));}
      if(event!=='move')updateUI();
    }
    if (events.length || burst) draw(now);
    if(game.status==='playing') frame=requestAnimationFrame(tick);
    else { previousTime=0; if(document.activeElement===canvas)startButton.focus({preventScroll:true}); }
  }
  function begin() {
    if (pendingBest) saveBest();
    unlockAudio();stopLoop();burst=null;announce('');
    if(game.status==='paused')game.resume();
    else {bestAtStart=best[selectedSpeed]||0;game.start(selectedSpeed);tone('start');}
    updateUI();draw();canvas.focus({preventScroll:true});frame=requestAnimationFrame(tick);
  }
  function pause() {
    if(game.status!=='playing')return;
    game.pause();stopLoop();burst=null;updateUI();draw();announce(t('paused'));
  }
  function togglePause() {if(game.status==='playing')pause();else if(game.status==='paused')begin();}
  startButton.addEventListener('click',begin);
  $('pause').addEventListener('click',togglePause);
  $('restart').addEventListener('click',()=>{stopLoop();game.reset();burst=null;announce('');updateUI();draw();startButton.focus({preventScroll:true});});
  $('sound').addEventListener('click',()=>{sound=!sound;unlockAudio();updateUI();if(sound)tone('start');});
  speedButtons.forEach(button=>button.addEventListener('click',()=>{
    if(['playing','paused'].includes(game.status))return;
    selectedSpeed=button.dataset.speed;updateUI();
  }));
  const keyDirections={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',s:'down',a:'left',d:'right'};
  document.addEventListener('keydown',event=>{
    if(dialog.open||event.ctrlKey||event.metaKey||event.altKey)return;
    const key=event.key.length===1?event.key.toLowerCase():event.key;
    if(keyDirections[key]) {event.preventDefault();game.turn(keyDirections[key]);}
    else if(key===' '||key==='p'||key==='Escape') {
      // A focused button keeps its native Space activation instead of triggering twice.
      if(key===' '&&event.target.closest('button,a'))return;
      event.preventDefault();if(!event.repeat)togglePause();
    }
  });
  directions.forEach(button=>button.addEventListener('click',()=>{
    game.turn(button.dataset.direction);if(game.status==='playing')canvas.focus({preventScroll:true});
  }));
  canvas.addEventListener('pointerdown',event=>{
    if(!event.isPrimary||game.status!=='playing')return;
    pointer={id:event.pointerId,x:event.clientX,y:event.clientY};canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove',event=>{
    if(!pointer||pointer.id!==event.pointerId)return;
    const dx=event.clientX-pointer.x,dy=event.clientY-pointer.y;
    if(Math.max(Math.abs(dx),Math.abs(dy))<Math.max(12,size/25))return;
    game.turn(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'));
    pointer.x=event.clientX;pointer.y=event.clientY;
  });
  const releasePointer=event=>{if(pointer?.id===event.pointerId)pointer=null;};
  canvas.addEventListener('pointerup',releasePointer);canvas.addEventListener('pointercancel',releasePointer);canvas.addEventListener('lostpointercapture',releasePointer);
  $('help').addEventListener('click',()=>{pause();dialog.showModal();});
  $('close-help').addEventListener('click',()=>dialog.close());$('help-done').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();audioContext?.suspend().catch(()=>{});}});
  window.addEventListener('blur',pause);window.addEventListener('pagehide',()=>{pause();audioContext?.suspend().catch(()=>{});});
  window.addEventListener('boopland:languagechange',()=>{updateUI();resize();});
  window.addEventListener('resize',resize);
  new ResizeObserver(resize).observe(document.querySelector('.board-space'));
  updateUI();resize();
})();
