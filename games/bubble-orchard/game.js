(() => {
  'use strict';
  const E = window.BubbleOrchard, I = window.BooplandI18n, S = window.OrchardStorage;
  const $ = id => document.getElementById(id), t = (key, values) => I.t('bubble-orchard.' + key, values);
  const canvas = $('board'), ctx = canvas.getContext('2d'), overlay = $('overlay');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!window.BooplandProgress) return;
  const local = window.BooplandFeed?.storage ?? window.BooplandProgress({
    merge(next, other) {
      const { data } = S.parse(JSON.stringify(other));
      next.best = Math.max(next.best, data.best);
      next.stars = next.stars.map((value, i) => Math.max(value, data.stars[i]));
    }
  });
  const store = S.open(local);
  let progress = store.data, storageIssue = store.issue, hasGame = !!progress.game;
  let state = progress.game || E.createGame(), angle = 0, flight = null, particles = [];
  let dialogType = null, helpReturn = 'home', lastTime = 0, frameId = 0, toastTimer = 0, pointerId = null;
  const aimHolds = new Map();
  let grafting = false;
  let toastKey = null, toastValues = {}, scale = 1, pixelRatio = 1;
  const { outlines } = OrchardArt;
  function save() {
    if (!hasGame) return;
    progress = S.record(progress, state);
    if (!store.save(progress)) { storageIssue = 'storageOff'; $('hint').textContent = t('storageOff'); }
    else if (storageIssue === 'storageOff') { storageIssue = null; $('hint').textContent = t('aimHint'); }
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
    $('hint').textContent = t(storageIssue === 'storageOff' ? 'storageOff' : state.graft ? grafting ? 'graftAim' : 'graftReady' : 'aimHint');
    const blocked = state.status !== 'playing' || !!dialogType || !!flight;
    ['left-button', 'right-button', 'swap-button', 'fire-button'].forEach(id => { $(id).disabled = blocked; });
    $('graft-button').hidden = !state.graft;
    $('graft-button').disabled = blocked;
    $('graft-button').title = t('graftRule');
    $('graft-button').setAttribute('aria-pressed',String(grafting));
    $('pause-button').disabled = !!dialogType || !['playing', 'paused'].includes(state.status);
    requestFrame();
  }
  function start(game) {
    grafting = false; state = game; hasGame = true; flight = null; particles = []; angle = 0;
    closeDialog(); save(); update(); say('readyToast');
  }
  function resume() {
    state = E.pause(state, false); closeDialog(); update(); save();
    if (state.status === 'won' || state.status === 'lost') showDialog('result');
  }
  function openPause(type = 'pause') {
    if (!hasGame) { showDialog('home'); return; }
    state = E.pause(state, true); aimHolds.clear(); save(); showDialog(type);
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
    dialogType = type; overlay.hidden = false; aimHolds.clear();
    const body = $('dialog-body'), actions = $('dialog-actions'); body.replaceChildren(); actions.replaceChildren();
    let title = '';
    if (type === 'home') {
      title = t('title');
      const artwork = node('img', '', 'menu-study');
      artwork.src = 'cover-play.webp';
      artwork.alt = '';
      body.append(artwork, node('p', t('intro')));
      body.append(node('p', t('progress', { count: progress.stars.filter(Boolean).length, stars: progress.stars.reduce((a, b) => a + b, 0) }), 'dialog-body-summary'));
      if (!window.BooplandFeed) body.append(node('p', t('timeNote'), 'small'));
      body.append(node('p', window.BooplandFeed?.saveNote ?? t(storageIssue || 'saveReady'), storageIssue ? 'save-warning' : 'small'));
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
          const stars = progress.stars[level - 1], locked = !window.BooplandFeed && level > S.unlocked(progress);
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
      ['ruleAim', 'ruleMatch', 'ruleDrop', 'graftRule', 'ruleDescent', 'ruleKeys', 'ruleUndo', 'ruleSave'].forEach(k => list.append(node('li', t(k))));
      body.append(list);
      const legend = node('div', null, 'fruit-key');
      for (let i = 0; i < 6; i++) {
        const label = node('span', t('fruit' + i));
        label.prepend(OrchardArt.icon(i));
        legend.append(label);
      }
      body.prepend(legend); action(t('close'), () => showDialog(helpReturn), true);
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
    if (!keepFocus) { body.scrollTop = 0; $('dialog').focus({ preventScroll: true }); }
  }
  function doUndo() {
    grafting = false; state = E.undo(E.pause(state, false)); flight = null; particles = []; closeDialog(); update(); save();
  }
  function fire() {
    if (dialogType || flight || state.status !== 'playing') return;
    const trace = E.traceShot(state, angle);
    if (!trace?.cell) { say('noShot'); return; }
    const distances = trace.points.slice(1).map((p, i) => Math.hypot(p.x - trace.points[i].x, p.y - trace.points[i].y));
    flight = { angle, trace, grafting, distances, length: distances.reduce((a, b) => a + b, 0), distance: 0, color: state.current };
    aimHolds.clear(); update();
  }
  function resolveFlight() {
    const result = E.shoot(state, flight.angle, flight.grafting); flight = null;
    if (!result.accepted) { update(); return; }
    const phase = state.phase;
    state = result.state; grafting = false;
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
  function toggleGraft() {
    if (!state.graft || dialogType || flight || state.status!=='playing') return;
    grafting = !grafting;
    clearTimeout(toastTimer); toastKey=null; $('toast').textContent='';
    update(); canvas.focus({preventScroll:true});
  }
  $('graft-button').addEventListener('click',toggleGraft);
  function swap() {
    if (dialogType || flight || state.status !== 'playing') return;
    state = E.swap(state); save(); update();
  }
  function resize() {
    const rect = $('stage').getBoundingClientRect();
    document.documentElement.style.setProperty('--modal-top', document.querySelector('.header').getBoundingClientRect().bottom + 8 + 'px');
    scale = Math.max(0.05, Math.min(rect.width / E.WIDTH, rect.height / E.HEIGHT));
    pixelRatio = Math.min(2.5, Math.max(1.5, window.devicePixelRatio || 1));
    canvas.style.width = E.WIDTH * scale + 'px'; canvas.style.height = E.HEIGHT * scale + 'px';
    canvas.width = Math.round(E.WIDTH * scale * pixelRatio); canvas.height = Math.round(E.HEIGHT * scale * pixelRatio);
    requestFrame();
  }
  function fruit(x, y, color, radius = E.R, alpha = 1) {
    OrchardArt.fruit(ctx, x, y, color, radius, alpha);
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
    // The branch marks the supporting row. Keep the aiming corridor clear.
    ctx.strokeStyle = '#967248'; ctx.lineWidth = 2.1; ctx.lineCap = 'round';
    ctx.stroke(new Path2D('M5 10 Q90 2 144 6 T268 6 Q301 4 355 9'));
    ctx.fillStyle = '#93a468';
    for (const x of [36,108,180,252,324]) {
      ctx.save(); ctx.translate(x, 7);
      ctx.fill(new Path2D('M0 0 Q-5 -7 -14 -5 Q-11 2 0 0 M1 0 Q8 -7 13 -4 Q10 2 1 0'));
      ctx.restore();
    }
    ctx.strokeStyle = '#a9b49b80'; ctx.beginPath(); ctx.moveTo(4, 17); ctx.lineTo(5, 435); ctx.moveTo(355, 17); ctx.lineTo(354, 435); ctx.stroke();
    const dangerY = E.DANGER_Y;
    ctx.fillStyle = '#d8b59d0e'; ctx.fillRect(6, dangerY, 348, 61);
    ctx.setLineDash([5, 6]); ctx.lineWidth = 1; ctx.strokeStyle = '#b47258'; ctx.beginPath(); ctx.moveTo(9, dangerY); ctx.lineTo(351, dangerY); ctx.stroke(); ctx.setLineDash([]);
    // Keep the small canvas labels legible in landscape without moving the shot origin.
    const label = Math.min(19, Math.max(13, Math.ceil(10 / scale)));
    ctx.font = label + 'px "Segoe UI",sans-serif'; ctx.textAlign = 'right'; ctx.fillStyle = '#995336'; ctx.fillText(t('danger'), 347, dangerY + label + 4, 126);
    const trace = !flight && !dialogType && state.status === 'playing' ? E.traceShot(state, angle) : null;
    const exchange = grafting && trace?.cell && trace.target && state.current!==trace.target.color ? trace.target : null;
    if (trace?.cell) {
      ctx.strokeStyle = outlines[state.current]; ctx.lineWidth = 1.8; ctx.setLineDash([3, 7]); ctx.lineCap = 'round';
      ctx.beginPath(); trace.points.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.stroke(); ctx.setLineDash([]);
      const ghost = E.center(trace.cell.r, trace.cell.c, state.phase); fruit(ghost.x, ghost.y, exchange ? exchange.color : state.current, E.R, .55);
      ctx.setLineDash([4, 4]); ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(ghost.x, ghost.y, E.R - 1, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    }
    for (const p of E.cells(state.grid, state.phase)) { const q = E.center(p.r, p.c, state.phase); fruit(q.x, q.y, p.color); }
    if (exchange) {
      const q = E.center(exchange.r,exchange.c,state.phase);
      ctx.strokeStyle = '#954525'; ctx.lineWidth=2;
      ctx.beginPath();ctx.arc(q.x,q.y,E.R-1,0,Math.PI*2);ctx.stroke();
      ctx.fillStyle = '#fff9e6';ctx.beginPath();ctx.arc(q.x,q.y,E.R-3,0,Math.PI*2);ctx.fill();
      fruit(q.x,q.y,state.current,E.R-3);
    }
    for (const p of particles) fruit(p.x + p.vx * p.age, p.y + (p.fall ? 180 * p.age * p.age : -40 * p.age), p.color, p.fall ? E.R : E.R * (1 - p.age * .8), Math.max(0, 1 - p.age * 1.7));
    OrchardArt.basket(ctx);
    ctx.save(); ctx.translate(E.SHOOTER.x, E.SHOOTER.y); ctx.rotate(angle); ctx.strokeStyle = '#667d53'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-6, -25); ctx.lineTo(0, -36); ctx.lineTo(6, -25); ctx.stroke(); ctx.restore();
    if (!flight) {
      ctx.beginPath(); ctx.arc(E.SHOOTER.x, E.SHOOTER.y, 19, 0, Math.PI * 2);
      ctx.fillStyle = '#fffae9'; ctx.fill();
      fruit(E.SHOOTER.x, E.SHOOTER.y, state.current, 20);
    }
    else { const p = flightPoint(); fruit(p.x, p.y, flight.color); }
    fruit(79, 496, state.next, 17); ctx.textAlign = 'center'; ctx.fillStyle = '#68765c'; ctx.fillText(t('next'), 79, 529, 100);
    ctx.fillText(t('shots', { count: state.shots }), 284, 519, 100);
    ctx.strokeStyle = '#74825c60'; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(234, 493); ctx.quadraticCurveTo(270, 486, 321, 495); ctx.stroke();
  }
  function requestFrame() { if (!frameId && !document.hidden) frameId = requestAnimationFrame(tick); }
  function tick(now) {
    frameId = 0; const dt = lastTime ? Math.min(.04, (now - lastTime) / 1000) : .016; lastTime = now;
    if (!dialogType && state.status === 'playing') {
      if (aimHolds.size && !flight) {
      const direction = [...aimHolds.values()].at(-1);
      angle = Math.max(-E.MAX_ANGLE, Math.min(E.MAX_ANGLE, angle + direction * dt * .8));
    }
      if (flight) { flight.distance += dt * (reducedMotion.matches ? 12000 : 1050); if (flight.distance >= flight.length) resolveFlight(); }
      particles.forEach(p => { p.age += dt; }); particles = particles.filter(p => p.age < .58);
    }
    draw();
    if (!dialogType && state.status === 'playing' && (flight || aimHolds.size || particles.length)) requestFrame();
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
    b.addEventListener('pointerdown', e => { if (b.disabled) return; aimHolds.set(e.pointerId, direction); b.setPointerCapture(e.pointerId); angle = Math.max(-E.MAX_ANGLE, Math.min(E.MAX_ANGLE, angle + direction * .035)); requestFrame(); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(name => b.addEventListener(name, e => aimHolds.delete(e.pointerId)));
    b.addEventListener('click', e => { if (!e.detail) { angle = Math.max(-E.MAX_ANGLE, Math.min(E.MAX_ANGLE, angle + direction * .04)); requestFrame(); } });
  }
  aimButton('left-button', -1); aimButton('right-button', 1);
  $('fire-button').addEventListener('click', fire); $('swap-button').addEventListener('click', swap);
  $('pause-button').addEventListener('click', () => openPause());
  $('menu-button').addEventListener('click', () => { if (dialogType) showDialog('home'); else openPause('home'); });
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    if (dialogType) {
      if (e.key === 'Escape' && !e.repeat && hasGame) { e.preventDefault(); resume(); }
      if (e.key === 'Tab') {
        const items = [...$('dialog').querySelectorAll('button:not(:disabled), a[href]')], first = items[0], last = items[items.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === $('dialog'))) { e.preventDefault(); last?.focus(); }
        else if (!e.shiftKey && (document.activeElement === last || document.activeElement === $('dialog'))) { e.preventDefault(); first?.focus(); }
      }
      return;
    }
    if (['ArrowLeft', 'ArrowRight'].includes(e.key)) { e.preventDefault(); if (!flight) { aimHolds.set(e.key, e.key === 'ArrowLeft' ? -1 : 1); requestFrame(); } }
    else if ((e.key === ' ' || e.key === 'Enter') && !e.repeat && e.target.tagName !== 'BUTTON' && e.target.tagName !== 'A') { e.preventDefault(); fire(); }
    else if (e.key.toLowerCase() === 'g' && !e.repeat) { e.preventDefault(); toggleGraft(); }
    else if (e.key.toLowerCase() === 'x' && !e.repeat) { e.preventDefault(); swap(); }
    else if (['p', 'P', 'Escape'].includes(e.key) && !e.repeat) { e.preventDefault(); openPause(); }
  });
  document.addEventListener('keyup', e => { aimHolds.delete(e.key); });
  window.addEventListener('blur', () => { pointerId = null; aimHolds.clear(); if (!dialogType && state.status === 'playing' && hasGame) openPause(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (!dialogType && hasGame) openPause(); if (frameId) cancelAnimationFrame(frameId); frameId = 0; } else { lastTime = 0; requestFrame(); } });
  window.addEventListener('pagehide', save);
  window.addEventListener('boopland:languagechange', () => { update(); if (dialogType) showDialog(dialogType, true); if (toastKey) $('toast').textContent = t(toastKey, toastValues); });
  new ResizeObserver(resize).observe($('stage'));
  resize(); update();
  if (window.BooplandFeed) start(E.createGame({ level: window.BooplandFeed.pick(progress.stars.length) + 1 }));
  else showDialog('home');
})();
