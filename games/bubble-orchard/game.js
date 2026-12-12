(() => {
  'use strict';
  const E = window.BubbleOrchard, I = window.BooplandI18n, S = window.OrchardStorage;
  const $ = id => document.getElementById(id), t = (key, values) => I.t('bubble-orchard.' + key, values);
  const canvas = $('board'), ctx = canvas.getContext('2d'), overlay = $('overlay');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let local = null; try { local = window.localStorage; } catch { /* Play remains available. */ }
  const store = S.open(local);
  let progress = store.data, storageIssue = store.issue, hasGame = !!progress.game;
  let state = progress.game || E.createGame(), angle = 0, flight = null, particles = [];
  let dialogType = null, helpReturn = 'home', lastTime = 0, frameId = 0, toastTimer = 0, aimHold = 0, pointerId = null;
  let toastKey = null, toastValues = {}, scale = 1, pixelRatio = 1;
  const colors = ['#da8a77', '#e1c364', '#ae91ba', '#82acca', '#eaa776', '#9dbb7b'];
  const outlines = ['#8f554c', '#8c793a', '#715b7c', '#526d84', '#996445', '#637c46'];
  const fruitShapes = [
    'M0-5C-9-12-13-1-8 6Q-4 12 0 9Q5 13 9 5C14-4 8-11 0-5Z',
    'M0-11C5-11 4-5 8 0C17 12-15 15-8 1C-6-4-6-11 0-11Z',
    'M-1-10C7-12 12-6 10 2Q8 11 0 11C-8 11-13 4-10-4Q-8-10-1-10Z',
    'M-4-9a4 4 0 1 1 0 8a4 4 0 1 1 0-8M4-8a4 4 0 1 1 0 8a4 4 0 1 1 0-8M0-1a5 5 0 1 1 0 10a5 5 0 1 1 0-10',
    'M0-7Q9-12 11-3C13 5 6 10 0 12C-8 9-13 2-10-4Q-6-12 0-7Z',
    'M0-12Q10-6 11 0Q11 11 0 11Q-11 11-11 0Q-10-6 0-12Z'
  ].map(d => new Path2D(d));
  function save() {
    if (!hasGame) return;
    progress = S.record(progress, state);
    if (!store.save(progress)) { storageIssue = 'storageOff'; $('hint').textContent = t('storageOff'); }
  }
  function say(key, values = {}) {
    clearTimeout(toastTimer); toastKey = key; toastValues = values;
    $('toast').textContent = t(key, values);
    toastTimer = setTimeout(() => { toastKey = null; $('toast').textContent = ''; }, 2600);
  }
  function update() {
    const cfg = E.config(state), left = E.cells(state.grid, state.phase).length;
    $('chapter').textContent = state.mode === 'endless' ? t('endlessChapter', { wave: state.wave }) : t('chapter', { season: t('season' + cfg.season), level: state.level });
    $('score').textContent = state.score.toLocaleString(I.language);
    $('remaining').textContent = left;
    $('descent').textContent = Math.max(0, cfg.descent - state.turnShots);
    $('descent-stat').classList.toggle('urgent', cfg.descent - state.turnShots <= 2);
    canvas.setAttribute('aria-label', t('canvasLabel') + ' ' + t('boardSummary', { count: left, fruit: t('fruit' + state.current), next: t('fruit' + state.next), turns: cfg.descent - state.turnShots }));
    document.title = t('title');
    $('hint').textContent = t(storageIssue === 'storageOff' ? 'storageOff' : 'aimHint');
    const blocked = state.status !== 'playing' || !!dialogType || !!flight;
    ['left-button', 'right-button', 'swap-button', 'fire-button'].forEach(id => { $(id).disabled = blocked; });
    $('pause-button').disabled = !!dialogType || !['playing', 'paused'].includes(state.status);
    requestFrame();
  }
  function start(game) {
    state = game; hasGame = true; flight = null; particles = []; angle = 0;
    closeDialog(); save(); update(); say('readyToast');
  }
  function resume() {
    state = E.pause(state, false); closeDialog(); update(); save();
    if (state.status === 'won' || state.status === 'lost') showDialog('result');
  }
  function openPause(type = 'pause') {
    if (!hasGame) { showDialog('home'); return; }
    state = E.pause(state, true); aimHold = 0; save(); showDialog(type);
  }
  function node(tag, text, className) {
    const el = document.createElement(tag); if (text != null) el.textContent = text;
    if (className) el.className = className; return el;
  }
  function action(label, fn, primary = false, disabled = false) {
    const b = node('button', label, primary ? 'primary' : ''); b.type = 'button'; b.disabled = disabled;
    b.addEventListener('click', fn); $('dialog-actions').append(b); return b;
  }
  function closeDialog() {
    overlay.hidden = true; dialogType = null; lastTime = 0;
    $('board').focus({ preventScroll: true });
  }
  function showDialog(type, keepFocus = false) {
    dialogType = type; overlay.hidden = false; aimHold = 0;
    const body = $('dialog-body'), actions = $('dialog-actions'); body.replaceChildren(); actions.replaceChildren();
    let title = '';
    if (type === 'home') {
      title = t('title');
      const artwork = node('img', '', 'menu-study');
      artwork.src = 'cover-play.webp';
      artwork.alt = '';
      body.append(artwork, node('p', t('intro')));
      body.append(node('p', t('progress', { count: progress.stars.filter(Boolean).length, stars: progress.stars.reduce((a, b) => a + b, 0) }), 'dialog-body-summary'));
      body.append(node('p', t('timeNote'), 'small'));
      body.append(node('p', t(storageIssue || 'saveReady'), storageIssue ? 'save-warning' : 'small'));
      if (progress.best) body.append(node('p', t('best', { score: progress.best }), 'small'));
      if (hasGame) action(t('continue'), resume, true);
      action(t('campaign'), () => showDialog('map'), !hasGame);
      action(t('endless'), () => showDialog('endless'));
      action(t('help'), () => { helpReturn = 'home'; showDialog('help'); });
    } else if (type === 'map') {
      title = t('map');
      for (let season = 0; season < 4; season++) {
        body.append(node('p', t('seasonTitle', { season: t('season' + season), start: season * 6 + 1, end: season * 6 + 6 }), 'season-label'));
        const grid = node('div', null, 'levels');
        for (let level = season * 6 + 1; level <= season * 6 + 6; level++) {
          const stars = progress.stars[level - 1], locked = level > S.unlocked(progress);
          const b = node('button', String(level), hasGame && state.mode === 'campaign' && state.level === level ? 'current' : '');
          b.append(node('span', locked ? '· · ·' : stars ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : '○'));
          b.disabled = locked; b.setAttribute('aria-label', t(locked ? 'locked' : 'levelStars', { level, stars }));
          b.addEventListener('click', () => start(E.createGame({ level })));
          grid.append(b);
        }
        body.append(grid);
      }
      action(t('close'), () => showDialog('home'));
    } else if (type === 'endless') {
      title = t('endless'); body.append(node('p', t('ruleSave')), node('p', t('best', { score: progress.best }), 'dialog-body-summary'));
      action(t('startEndless'), () => start(E.createGame({ mode: 'endless', seed: (Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0 })), true);
      action(t('close'), () => showDialog('home'));
    } else if (type === 'pause') {
      title = t('pausedTitle'); body.append(node('p', t('pausedBody')));
      body.append(node('p', t('starsRule', { par: E.config(state).par, silver: Math.floor(E.config(state).par * 1.6) }), 'small'));
      action(t('resume'), resume, true);
      action(t('undoLabel', { count: state.undos }), doUndo, false, !state.history || !state.undos);
      action(t('restart'), () => start(E.restart(state)));
      action(t('help'), () => { helpReturn = 'pause'; showDialog('help'); });
      action(t('backMenu'), () => showDialog('home'));
    } else if (type === 'help') {
      title = t('helpTitle'); const list = node('ol', null, 'help-list');
      ['ruleAim', 'ruleMatch', 'ruleDrop', 'ruleDescent', 'ruleKeys', 'ruleUndo', 'ruleSave'].forEach(k => list.append(node('li', t(k))));
      body.append(list);
      const legend = node('div', null, 'fruit-key');
      const symbols = ['♥', '◇', '♧', '✦', '≋', '△'];
      for (let i = 0; i < 6; i++) legend.append(node('span', symbols[i] + ' ' + t('fruit' + i)));
      body.append(legend); action(t('close'), () => showDialog(helpReturn), true);
    } else if (type === 'result') {
      const won = state.status === 'won';
      title = won ? state.mode === 'endless' ? t('waveWonTitle', { wave: state.wave }) : t(state.level === 24 ? 'allWonTitle' : 'wonTitle') : t('lostTitle');
      if (won && state.mode === 'campaign') body.append(node('div', '★'.repeat(E.stars(state)) + '☆'.repeat(3 - E.stars(state)), 'result-stamp'));
      body.append(node('p', t(won ? 'wonBody' : 'lostBody', { shots: state.shots, score: state.score, fallen: state.fallen })));
      if (won && (state.mode === 'endless' || state.level < 24)) action(t(state.mode === 'endless' ? 'nextWave' : 'nextLevel'), () => start(E.advance(state)), true);
      if (!won && state.history && state.undos) action(t('undoLabel', { count: state.undos }), doUndo, true);
      action(t('restart'), () => start(E.restart(state)), !won && (!state.history || !state.undos));
      action(t('map'), () => showDialog('map'));
      action(t('backMenu'), () => showDialog('home'));
    }
    $('dialog-title').textContent = title;
    const exit = node('a', I.t('common.back'), 'dialog-back');
    exit.href = I.withLanguage('../../games.html'); actions.append(exit);
    update();
    if (!keepFocus) { $('dialog').scrollTop = 0; $('dialog').focus({ preventScroll: true }); }
  }
  function doUndo() {
    state = E.undo(E.pause(state, false)); flight = null; particles = []; closeDialog(); update(); save();
  }
  function fire() {
    if (dialogType || flight || state.status !== 'playing') return;
    const trace = E.traceShot(state, angle);
    if (!trace?.cell) { say('noShot'); return; }
    const distances = trace.points.slice(1).map((p, i) => Math.hypot(p.x - trace.points[i].x, p.y - trace.points[i].y));
    flight = { angle, trace, distances, length: distances.reduce((a, b) => a + b, 0), distance: 0, color: state.current };
    aimHold = 0; update();
  }
  function resolveFlight() {
    const result = E.shoot(state, flight.angle); flight = null;
    if (!result.accepted) { update(); return; }
    const phase = state.phase;
    state = result.state;
    if (!reducedMotion.matches) {
      particles = [...result.matched.map(p => ({ ...p, fall: false })), ...result.dropped.map(p => ({ ...p, fall: true }))]
        .map((p, i) => ({ ...E.center(p.r, p.c, phase), color: p.color, fall: p.fall, age: 0, vx: ((i % 5) - 2) * 21 }));
    }
    if (result.dropped.length) say('dropToast', { matched: result.matched.length, dropped: result.dropped.length });
    else if (result.matched.length) say('harvestToast', { count: result.matched.length });
    else if (result.descended) say('descendToast');
    save(); update();
    if (state.status === 'won' || state.status === 'lost') showDialog('result');
  }
  function swap() {
    if (dialogType || flight || state.status !== 'playing') return;
    state = E.swap(state); save(); update();
  }
  function resize() {
    const rect = $('stage').getBoundingClientRect();
    document.documentElement.style.setProperty('--modal-top', document.querySelector('.header').getBoundingClientRect().bottom + 8 + 'px');
    scale = Math.max(0.05, Math.min(rect.width / E.WIDTH, rect.height / E.HEIGHT));
    pixelRatio = Math.min(2.5, window.devicePixelRatio || 1);
    canvas.style.width = E.WIDTH * scale + 'px'; canvas.style.height = E.HEIGHT * scale + 'px';
    canvas.width = Math.round(E.WIDTH * scale * pixelRatio); canvas.height = Math.round(E.HEIGHT * scale * pixelRatio);
    requestFrame();
  }
  function fruit(x, y, color, radius = E.R, alpha = 1) {
    ctx.save(); ctx.translate(x, y); ctx.globalAlpha = alpha; ctx.scale(radius / E.R, radius / E.R);
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const a = i * Math.PI / 20, r = 16.6 + Math.sin(a * 3 + color) * .55;
      const px = Math.cos(a) * r, py = Math.sin(a) * r; if (!i) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fillStyle = colors[color] + '57'; ctx.fill();
    ctx.strokeStyle = outlines[color]; ctx.lineWidth = 1.05; ctx.stroke();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.fillStyle = colors[color]; ctx.fill(fruitShapes[color]);
    ctx.lineWidth = .9; ctx.stroke(fruitShapes[color]);
    ctx.beginPath(); ctx.moveTo(-6, -2); ctx.lineTo(-5, -3.5);
    ctx.lineWidth = 1.15; ctx.strokeStyle = '#fff9e3b0'; ctx.stroke();
    ctx.strokeStyle = outlines[color]; ctx.lineWidth = .9;
    ctx.beginPath();
    if (color === 2) { ctx.moveTo(3, -7); ctx.quadraticCurveTo(7, 1, 2, 8); }
    if (color === 4) { ctx.moveTo(0, -5); ctx.bezierCurveTo(-4, -1, 4, 5, 0, 10); }
    ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-1, -8); ctx.quadraticCurveTo(-2, -12, 1, -14);
    ctx.strokeStyle = '#62684c'; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(4, -12, 3.5, 1.6, -.5, 0, Math.PI * 2);
    ctx.fillStyle = '#9dab84'; ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#fffef7bd'; ctx.beginPath(); ctx.arc(0, 0, 13.5, 3.5, 4.12); ctx.stroke();
    ctx.strokeStyle = outlines[color] + '8c'; ctx.lineWidth = .65; ctx.beginPath();
    ctx.arc(0, 0, 14.4, .22, .8); ctx.stroke();
    ctx.restore();
  }
  function flightPoint() {
    let left = flight.distance;
    for (let i = 0; i < flight.distances.length; i++) {
      if (left <= flight.distances[i]) {
        const f = flight.distances[i] ? left / flight.distances[i] : 1, a = flight.trace.points[i], b = flight.trace.points[i + 1];
        return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
      }
      left -= flight.distances[i];
    }
    return flight.trace.points[flight.trace.points.length - 1];
  }
  function draw() {
    ctx.setTransform(canvas.width / E.WIDTH, 0, 0, canvas.height / E.HEIGHT, 0, 0);
    ctx.clearRect(0, 0, E.WIDTH, E.HEIGHT);
    ctx.fillStyle = '#fff9ec'; ctx.fillRect(0, 0, E.WIDTH, E.HEIGHT);
    ctx.lineWidth = .6; ctx.strokeStyle = '#a2ac8c16';
    for (let y = 13; y < E.HEIGHT; y += 22) { ctx.beginPath(); ctx.moveTo(8, y); ctx.lineTo(E.WIDTH - 8, y + .4); ctx.stroke(); }
    ctx.strokeStyle = '#a4b18d'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(6, 10); ctx.quadraticCurveTo(173, 4, 354, 10); ctx.stroke();
    ctx.strokeStyle = '#a9b49b80'; ctx.beginPath(); ctx.moveTo(4, 17); ctx.lineTo(5, 435); ctx.moveTo(355, 17); ctx.lineTo(354, 435); ctx.stroke();
    const dangerY = E.DANGER_Y;
    ctx.fillStyle = '#d8b59d0e'; ctx.fillRect(6, dangerY, 348, 61);
    ctx.setLineDash([5, 6]); ctx.lineWidth = 1; ctx.strokeStyle = '#ab766185'; ctx.beginPath(); ctx.moveTo(9, dangerY); ctx.lineTo(351, dangerY); ctx.stroke(); ctx.setLineDash([]);
    ctx.font = '10px "Segoe UI",sans-serif'; ctx.textAlign = 'right'; ctx.fillStyle = '#8e6757'; ctx.fillText(t('danger'), 347, dangerY + 14);
    const trace = !flight && !dialogType && state.status === 'playing' ? E.traceShot(state, angle) : null;
    if (trace?.cell) {
      ctx.strokeStyle = outlines[state.current]; ctx.lineWidth = 1.8; ctx.setLineDash([3, 7]); ctx.lineCap = 'round';
      ctx.beginPath(); trace.points.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.stroke(); ctx.setLineDash([]);
      const ghost = E.center(trace.cell.r, trace.cell.c, state.phase); fruit(ghost.x, ghost.y, state.current, E.R, .28);
    }
    for (const p of E.cells(state.grid, state.phase)) { const q = E.center(p.r, p.c, state.phase); fruit(q.x, q.y, p.color); }
    for (const p of particles) fruit(p.x + p.vx * p.age, p.y + (p.fall ? 180 * p.age * p.age : -40 * p.age), p.color, p.fall ? E.R : E.R * (1 - p.age * .8), Math.max(0, 1 - p.age * 1.7));
    ctx.strokeStyle = '#817252'; ctx.lineWidth = 1.4; ctx.fillStyle = '#e3b676';
    ctx.beginPath(); ctx.moveTo(147, 491); ctx.quadraticCurveTo(180, 479, 213, 491); ctx.lineTo(207, 527); ctx.quadraticCurveTo(180, 532, 153, 527); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#9b8968'; ctx.lineWidth = .9;
    ctx.beginPath();
    for (let y = 499; y < 526; y += 5) {
      ctx.moveTo(153, y); ctx.quadraticCurveTo(180, y + 5, 207, y);
    }
    for (let x = 161; x < 204; x += 9) {
      ctx.moveTo(x, 493); ctx.quadraticCurveTo(x, 512, 180 + (x - 180) * .87, 528);
    }
    ctx.stroke();
    ctx.save(); ctx.translate(E.SHOOTER.x, E.SHOOTER.y); ctx.rotate(angle); ctx.strokeStyle = '#667d53'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-6, -25); ctx.lineTo(0, -36); ctx.lineTo(6, -25); ctx.stroke(); ctx.restore();
    if (!flight) fruit(E.SHOOTER.x, E.SHOOTER.y, state.current, 20);
    else { const p = flightPoint(); fruit(p.x, p.y, flight.color); }
    fruit(79, 502, state.next, 15); ctx.font = '11px "Segoe UI",sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#68765c'; ctx.fillText(t('next'), 79, 529, 100);
    ctx.font = '11px "Segoe UI",sans-serif'; ctx.fillText(t('shots', { count: state.shots }), 284, 516, 100);
    ctx.strokeStyle = '#74825c60'; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(234, 493); ctx.quadraticCurveTo(270, 486, 321, 495); ctx.stroke();
  }
  function requestFrame() { if (!frameId && !document.hidden) frameId = requestAnimationFrame(tick); }
  function tick(now) {
    frameId = 0; const dt = lastTime ? Math.min(.04, (now - lastTime) / 1000) : .016; lastTime = now;
    if (!dialogType && state.status === 'playing') {
      if (aimHold && !flight) angle = Math.max(-E.MAX_ANGLE, Math.min(E.MAX_ANGLE, angle + aimHold * dt * .8));
      if (flight) { flight.distance += dt * (reducedMotion.matches ? 12000 : 1050); if (flight.distance >= flight.length) resolveFlight(); }
      particles.forEach(p => { p.age += dt; }); particles = particles.filter(p => p.age < .58);
    }
    draw();
    if (!dialogType && state.status === 'playing' && (flight || aimHold || particles.length)) requestFrame();
    else lastTime = 0;
  }
  function pointerAim(e) {
    const r = canvas.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * E.WIDTH, y = (e.clientY - r.top) / r.height * E.HEIGHT;
    angle = Math.max(-E.MAX_ANGLE, Math.min(E.MAX_ANGLE, Math.atan2(x - E.SHOOTER.x, Math.max(10, E.SHOOTER.y - y)))); requestFrame();
  }
  canvas.addEventListener('pointerdown', e => {
    if (dialogType || flight || state.status !== 'playing' || !e.isPrimary || e.button > 0) return;
    pointerId = e.pointerId; canvas.setPointerCapture(e.pointerId); pointerAim(e); canvas.focus({ preventScroll: true });
  });
  canvas.addEventListener('pointermove', e => { if (!dialogType && !flight && state.status === 'playing' && (e.pointerType === 'mouse' || pointerId === e.pointerId)) pointerAim(e); });
  canvas.addEventListener('pointerup', e => { if (pointerId !== e.pointerId) return; pointerId = null; pointerAim(e); if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId); fire(); });
  canvas.addEventListener('pointercancel', () => { pointerId = null; });
  canvas.addEventListener('lostpointercapture', () => { pointerId = null; });
  function aimButton(id, direction) {
    const b = $(id);
    b.addEventListener('pointerdown', e => { if (b.disabled) return; aimHold = direction; b.setPointerCapture(e.pointerId); angle = Math.max(-E.MAX_ANGLE, Math.min(E.MAX_ANGLE, angle + direction * .035)); requestFrame(); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(name => b.addEventListener(name, () => { aimHold = 0; }));
    b.addEventListener('click', e => { if (!e.detail) { angle = Math.max(-E.MAX_ANGLE, Math.min(E.MAX_ANGLE, angle + direction * .04)); requestFrame(); } });
  }
  aimButton('left-button', -1); aimButton('right-button', 1);
  $('fire-button').addEventListener('click', fire); $('swap-button').addEventListener('click', swap);
  $('pause-button').addEventListener('click', () => openPause());
  $('menu-button').addEventListener('click', () => { if (dialogType) showDialog('home'); else openPause('home'); });
  document.addEventListener('keydown', e => {
    if (dialogType) {
      if (e.key === 'Escape' && hasGame) { e.preventDefault(); resume(); }
      if (e.key === 'Tab') {
        const items = [...$('dialog').querySelectorAll('button:not(:disabled), a[href]')], first = items[0], last = items[items.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === $('dialog'))) { e.preventDefault(); last?.focus(); }
        else if (!e.shiftKey && (document.activeElement === last || document.activeElement === $('dialog'))) { e.preventDefault(); first?.focus(); }
      }
      return;
    }
    if (['ArrowLeft', 'ArrowRight'].includes(e.key)) { e.preventDefault(); if (!flight) { aimHold = e.key === 'ArrowLeft' ? -1 : 1; requestFrame(); } }
    else if ((e.key === ' ' || e.key === 'Enter') && !e.repeat && e.target.tagName !== 'BUTTON' && e.target.tagName !== 'A') { e.preventDefault(); fire(); }
    else if (e.key.toLowerCase() === 'x' && !e.repeat) { e.preventDefault(); swap(); }
    else if (['p', 'P', 'Escape'].includes(e.key) && !e.repeat) { e.preventDefault(); openPause(); }
  });
  document.addEventListener('keyup', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') aimHold = 0; });
  window.addEventListener('blur', () => { pointerId = null; aimHold = 0; if (!dialogType && state.status === 'playing' && hasGame) openPause(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (!dialogType && hasGame) openPause(); if (frameId) cancelAnimationFrame(frameId); frameId = 0; } else { lastTime = 0; requestFrame(); } });
  window.addEventListener('pagehide', save);
  window.addEventListener('boopland:languagechange', () => { update(); if (dialogType) showDialog(dialogType, true); if (toastKey) $('toast').textContent = t(toastKey, toastValues); });
  new ResizeObserver(resize).observe($('stage'));
  resize(); update(); showDialog('home');
})();
