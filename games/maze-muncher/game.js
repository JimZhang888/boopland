(() => {
  'use strict';
  const E = window.MazeMuncher, I = window.BooplandI18n;
  const $ = id => document.getElementById(id);
  const t = (key, values) => I.t('mazeMuncher.' + key, values);
  const canvas = $('board'), ctx = canvas.getContext('2d');
  const KEY = 'boopland-maze-muncher-v1';
  if (!window.BooplandProgress) return;
  const storage = window.BooplandFeed?.storage ?? window.BooplandProgress();
  const firstLevel = 1 + (window.BooplandFeed?.pick(E.LEVELS) ?? 0);
  let state = E.createGame(Date.now() >>> 0, firstLevel), storageOkay = true, savedOnce = false, badSave = false;
  try {
    const raw = storage.getItem(KEY);
    if (raw) {
      const restored = E.restore(raw);
      if (restored) { state = restored; savedOnce = true; }
      else badSave = true;
    }
  } catch { storageOkay = false; }
  let routeShown = false, routeCells = [], routeStamp = '', currentDialog = '', previousDialog = '';
  let pointer = null;
  let raf = 0, lastFrame = null, lastSave = 0, lastHud = 0, boardSize = 1, dpr = 1;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const art = window.MazeArt;
  for (const icon of document.querySelectorAll('[data-art]')) art.sketch(icon, icon.dataset.art);
  for (const button of document.querySelectorAll('[data-dir]')) {
    button.append(document.querySelector('.back svg').cloneNode(true));
  }
  const pageMarks = Array.from({ length: E.LEVELS }, () => document.createElement('i'));
  $('pages').append(...pageMarks);
  function save() {
    try { storage.setItem(KEY, E.serialize(state)); savedOnce = true; storageOkay = true; }
    catch { storageOkay = false; }
    updateHud();
  }
  let latestAnnouncement;
  function announce(key, values) {
    latestAnnouncement = [key, values];
    $('announcement').textContent = key ? t(key, values) : $('dialog-title').textContent;
  }
  function modeText() {
    if (state.phase === 'ready') return t('readyHint');
    if (state.lure) return t('lureTitle')+' · '+Math.ceil(state.lure.ms/1000);
    if (routeShown) return t('routeActive');
    if (state.powerMs > 0) return t('powerText', { seconds: Math.ceil(state.powerMs / 1000) });
    return t(state.levelMs % 26000 < 5500 ? 'scatter' : 'hunt');
  }
  function updateHud() {
    $('level').textContent = String(state.level).padStart(2, '0') + ' / 12';
    $('beans').textContent = state.remaining;
    $('lives').textContent = state.lives;
    pageMarks.forEach((mark, i) => {
      mark.className = i+1 === state.level ? 'current' : i >= firstLevel - 1 && i < state.level ? 'read' : '';
    });
    $('score').textContent = state.score.toLocaleString(I.language);
    $('chapter').textContent = t('act' + Math.ceil(state.level / 4));
    $('caption').textContent = modeText();
    $('save-state').textContent = window.BooplandFeed?.saveNote ?? (!storageOkay ? t('sessionOnly') : savedOnce ? t('saved') : '');
    $('power-strip').hidden = state.powerMs <= 0 || state.phase !== 'playing';
    $('power-text').textContent = t('powerText', { seconds: Math.ceil(state.powerMs / 1000) });
    $('power-meter').value = state.powerMs;
    $('pause').disabled = !['playing', 'paused'].includes(state.phase);
    $('pause').setAttribute('aria-label', t(state.phase === 'paused' ? 'resume' : 'pause'));
    $('pause').title = t(state.phase === 'paused' ? 'resume' : 'pause');
    $('help').textContent = currentDialog === 'help' ? '×' : '?';
    $('help').setAttribute('aria-label', t(currentDialog === 'help' ? 'close' : 'help'));
    $('help').title = t(currentDialog === 'help' ? 'close' : 'help');
    $('route').disabled = state.phase !== 'playing';
    const lure=$('lure');
    lure.disabled=state.phase!=='playing'||!!state.lure||!state.bait||state.powerMs>0;
    lure.classList.toggle('active',!!state.lure);
    lure.textContent=state.lure?'◷ '+Math.ceil(state.lure.ms/1000):
      state.bait?t('lureTitle'):((state.map.total-state.remaining)%64)+'/64';
    document.querySelectorAll('[data-dir]').forEach(b => { b.disabled = state.phase !== 'playing'; });
    canvas.setAttribute('aria-label', t('canvasState', { level: state.level, beans: state.remaining,
      lives: state.lives, score: state.score, mode: modeText() }));
    canvas.setAttribute('aria-description', t('canvas'));
  }
  function results() {
    const root = document.createElement('div'); root.className = 'result-row';
    [['score', state.score.toLocaleString(I.language)], ['time', t('minutes', { value: (state.totalMs / 60000).toFixed(1) })],
      ['captures', state.captures], ['lives', state.lives]].forEach(([label, value]) => {
      const item = document.createElement('div'), name = document.createElement('span'), number = document.createElement('strong');
      name.textContent = t(label); number.textContent = value; item.append(name, number); root.append(item);
    });
    return root;
  }
  function primary(key, action) { const b = $('primary'); b.textContent = t(key); b.onclick = action; }
  function extra(id, key, action) { const b = $(id); b.hidden = !key; b.textContent = key ? t(key) : ''; b.onclick = action || null; }
  function showDialog(kind, focus = true) {
    pointer = null;
    if (currentDialog !== kind) document.querySelector('.paper-card').scrollTop = 0;
    currentDialog = kind;
    document.body.dataset.view = kind;
    art.sketch($('vignette'), kind);
    $('overlay').hidden = false;
    $('dialog-kicker').textContent = t('kicker');
    $('dialog-detail').replaceChildren();
    extra('secondary'); extra('tertiary');
    const title = $('dialog-title'), body = $('dialog-body'), detail = $('dialog-detail');
    if (kind === 'ready') {
      title.textContent = t('introTitle'); body.textContent = badSave ? t('corrupted') : t('introBody');
      const note = document.createElement('div'); note.className = 'start-note'; note.textContent = t('startNote'); detail.append(note);
      primary('start', resume); extra('secondary', 'help', openHelp);
    } else if (kind === 'pause') {
      title.textContent = t('pauseTitle'); body.textContent = t('pauseBody'); detail.append(results());
      primary(savedOnce ? 'continue' : 'resume', resume); extra('secondary', 'restart', confirmRestart); extra('tertiary', 'help', openHelp);
    } else if (kind === 'clear') {
      title.textContent = t('clearTitle'); body.textContent = t('clearBody', { level: state.level, bonus: state.level % 2 === 0 ? t('bonus') : '' });
      detail.append(results()); primary('next', () => { if (E.nextLevel(state)) { routeStamp = ''; resume(); } }); extra('secondary', 'help', openHelp);
    } else if (kind === 'won' || kind === 'lost') {
      title.textContent = t(kind === 'won' ? 'winTitle' : 'lostTitle'); body.textContent = t(kind === 'won' ? 'winBody' : 'lostBody');
      detail.append(results()); primary('restart', newRun); extra('secondary', 'help', openHelp);
    } else if (kind === 'confirm') {
      title.textContent = t('confirmTitle'); body.textContent = t('confirmBody');
      primary('confirmRestart', newRun); extra('secondary', 'cancel', () => showDialog('pause'));
    } else if (kind === 'help') {
      title.textContent = t('helpTitle'); body.textContent = t('helpBody');
      const instructions = document.createElement('div'); instructions.className = 'instructions';
      ['goal', 'move', 'power', 'rivals', 'lure', 'save', 'score'].forEach(key => {
        const section = document.createElement('section'), h = document.createElement('h3'), p = document.createElement('p');
        h.textContent = t(key + 'Title'); p.textContent = t(key + 'Body'); section.append(h, p); instructions.append(section);
      });
      const figures = document.createElement('canvas');
      figures.setAttribute('aria-hidden', 'true');
      art.sketch(figures, 'rivals');
      instructions.children[3].querySelector('h3').append(figures);
      detail.append(instructions); primary('close', () => showDialog(previousDialog || phaseDialog()));
    }
    updateHud();
    // Start long instructions at the top and let Page Down scroll the sheet.
    if (focus) {
      const control = kind === 'help' ? document.querySelector('.paper-card') : $('primary');
      control.focus({ preventScroll: true });
    }
  }
  function phaseDialog() { return state.phase === 'paused' ? 'pause' : state.phase; }
  function resume() {
    E.start(state);
    if (state.phase !== 'playing') return;
    currentDialog = ''; $('overlay').hidden = true; document.body.dataset.view = 'playing';
    badSave = false; lastFrame = null; updateHud(); save();
    announce('levelAnnounce', { level: state.level });
    canvas.focus({ preventScroll: true });
    if (!raf) raf = requestAnimationFrame(frame);
  }
  function pause() {
    if (state.phase !== 'playing') return;
    E.pause(state);
    if (raf) cancelAnimationFrame(raf); raf = 0; lastFrame = null;
    save(); showDialog('pause'); draw(); announce('pauseAnnounce');
  }
  function togglePause() {
    if (state.phase === 'playing') pause();
    else if (state.phase === 'paused' && currentDialog === 'pause') resume();
  }
  function openHelp() {
    if (currentDialog === 'help') { showDialog(previousDialog || phaseDialog()); return; }
    if (state.phase === 'playing') pause();
    previousDialog = currentDialog || phaseDialog(); showDialog('help');
  }
  function confirmRestart() { showDialog('confirm'); }
  function newRun() { state = window.BooplandFeed ? E.createGame(state.seed, state.level) : E.restart(state); routeStamp = ''; routeShown = false; $('route').setAttribute('aria-pressed', 'false'); resume(); }
  function routeToggle() {
    if (state.phase !== 'playing') return;
    routeShown = !routeShown; routeStamp = '';
    $('route').setAttribute('aria-pressed', String(routeShown)); updateHud(); draw();
  }
  function resize() {
    $('overlay').style.top = Math.ceil(document.querySelector('.topbar').getBoundingClientRect().bottom + 6) + 'px';
    const stage = $('stage'), style = getComputedStyle(stage);
    const width = stage.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    const height = stage.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
    boardSize = Math.max(1, Math.min(width, height)); dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.style.width = boardSize + 'px'; canvas.style.height = boardSize + 'px';
    canvas.width = Math.max(1, Math.round(boardSize * dpr)); canvas.height = Math.max(1, Math.round(boardSize * dpr));
    draw();
  }
  function draw() {
    if (routeShown) {
      const stamp = [state.level, state.player.x, state.player.y, state.remaining].join(':');
      if (stamp !== routeStamp) {
        routeCells = E.escapePath(state);
        routeStamp = stamp;
      }
    }
    art.draw(ctx, state, routeShown ? routeCells : null, reducedMotion.matches);
  }
  function frame(timestamp) {
    raf = 0;
    if (state.phase !== 'playing') return;
    const elapsed = lastFrame === null ? 0 : Math.min(100, timestamp-lastFrame); lastFrame=timestamp;
    const events = E.advance(state,elapsed);
    if (events.includes('hit')) announce('hit',{lives:state.lives});
    else if (events.includes('power')) announce('powered');
    else if (events.includes('capture')) announce('capture');
    if (events.length || timestamp-lastHud > 180) { updateHud();lastHud=timestamp; }
    draw();
    if (state.phase !== 'playing') { save();showDialog(phaseDialog());announce();return; }
    if (events.length || timestamp-lastSave > 1800) { save();lastSave=timestamp; }
    raf = requestAnimationFrame(frame);
  }
  function turn(dir) { E.queueTurn(state,dir); }
  $('pause').addEventListener('click',togglePause);
  $('help').addEventListener('click',openHelp);
  $('route').addEventListener('click',routeToggle);
  function decoy() {
    if(!E.dropLure(state))return;
    announce('lureTitle');save();draw();
  }
  $('lure').addEventListener('click',decoy);
  document.querySelectorAll('[data-dir]').forEach(button => {
    button.addEventListener('pointerdown',event => { if (state.phase==='playing') {event.preventDefault();turn(button.dataset.dir);} });
    button.addEventListener('click',event => {if(event.detail===0)turn(button.dataset.dir);});
  });
  const keyDirections={ArrowLeft:'left',a:'left',A:'left',ArrowRight:'right',d:'right',D:'right',ArrowUp:'up',w:'up',W:'up',ArrowDown:'down',s:'down',S:'down'};
  window.addEventListener('keydown',event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if(keyDirections[event.key] && state.phase==='playing') {event.preventDefault();turn(keyDirections[event.key]);}
    else if(event.key==='p'||event.key==='P'||event.key==='Escape') {
      event.preventDefault();
      if (event.repeat) return;
      if(currentDialog==='help')showDialog(previousDialog||phaseDialog());
      else if(currentDialog==='confirm')showDialog('pause');
      else togglePause();
    } else if(!event.repeat && (event.key==='b'||event.key==='B'))decoy();
    else if(!event.repeat && (event.key==='h'||event.key==='H'))routeToggle();
  });
  canvas.addEventListener('pointerdown', event => {
    if (state.phase !== 'playing' || !event.isPrimary || event.button !== 0 || pointer) return;
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, swiped: false };
    canvas.setPointerCapture(event.pointerId);
  });
  function swipe(event) {
    if (pointer?.id !== event.pointerId) return;
    const dx = event.clientX - pointer.x, dy = event.clientY - pointer.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 12) return;
    turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
    pointer.swiped = true;
    pointer.x = event.clientX; pointer.y = event.clientY;
  }
  canvas.addEventListener('pointermove', swipe);
  canvas.addEventListener('pointerup', event => {
    if (pointer?.id !== event.pointerId) return;
    swipe(event);
    const tap = pointer;
    pointer = null;
    if (tap.swiped || state.phase !== 'playing') return;
    // Use the initial contact point so a little finger drift doesn't change corridors.
    const rect = canvas.getBoundingClientRect();
    const x = (tap.x - rect.left) * E.WIDTH / rect.width;
    const y = (tap.y - rect.top) * E.HEIGHT / rect.height;
    if (x < 0 || x >= E.WIDTH || y < 0 || y >= E.HEIGHT) return;
    const target = E.nearestCell(state.map, { x: x - .5, y: y - .5 }, 0);
    if (E.walkTo(state, target)) draw();
  });
  function release(event) { if (pointer?.id === event.pointerId) pointer = null; }
  canvas.addEventListener('pointercancel', release);
  canvas.addEventListener('lostpointercapture', release);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
  window.addEventListener('pagehide',()=>{if(state.phase==='playing')pause();else save();});
  window.addEventListener('pageshow',()=>{if(state.phase==='paused'&&!currentDialog)showDialog('pause');});
  window.addEventListener('resize',resize);
  new ResizeObserver(resize).observe($('stage'));
  window.addEventListener('boopland:languagechange',()=>{updateHud();if(currentDialog)showDialog(currentDialog,false);if(latestAnnouncement)announce(...latestAnnouncement);resize();});
  showDialog(phaseDialog(),false);resize();
})();
