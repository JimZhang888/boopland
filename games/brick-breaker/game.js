/* Presentation and inputs. Simulation is entirely in engine.js. */
(() => {
  'use strict';
  const E = window.PencilBreaker, I = window.BooplandI18n, $ = id => document.getElementById(id);
  const t = (key, values) => I.t('brickBreaker.' + key, values), storeKey = 'boopland-brick-breaker-v1';
  const canvas = $('board'), ctx = canvas.getContext('2d'), stage = $('stage');
  let saved = null, storageOK = true;
  try { saved = E.restore(localStorage.getItem(storeKey)); } catch { storageOK = false; }
  let state = saved || E.create({ seed: (Date.now() ^ 718391) >>> 0 });
  let screen = 'intro', priorScreen = null, restoreFocus = null, toastKey = null, toastValues = {}, toastUntil = 0;
  let keys = new Set(), hold = 0, dragging = false, previousFrame = null, particles = [], trails = new Map();
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const color = ['#afc79b', '#9dbdc7', '#e9ae84', '#c8b0c0', '#e3dfbd', '#d7e1d6', '#d5dce8'];
  const fmtTime = n => `${Math.floor(n / 60).toString().padStart(2, '0')}:${Math.floor(n % 60).toString().padStart(2, '0')}`;
  function persist() {
    try { localStorage.setItem(storeKey, JSON.stringify(E.save(state))); } catch { storageOK = false; }
  }
  function toast(key, values = {}) {
    toastKey = key; toastValues = values; toastUntil = performance.now() + 2300;
    $('toast').textContent = t(key, values); $('toast').hidden = false;
    $('announcement').textContent = t(key, values);
  }
  function focusGame() { canvas.focus({ preventScroll: true }); }
  function show(mode, focus = true) {
    if (focus) restoreFocus = document.activeElement;
    screen = mode; keys.clear(); hold = 0; dragging = false;
    $('overlay').hidden = !mode;
    $('board').tabIndex = mode ? -1 : 0;
    renderUI();
    if (mode && focus) $('primary').focus({ preventScroll: true });
    if (!mode) { focusGame(); previousFrame = null; }
  }
  function resultText() { return t('results', { score: Math.floor(state.score).toLocaleString(I.language), time: fmtTime(state.elapsed) }); }
  function renderUI() {
    document.title = t('pageTitle');
    $('chapter').textContent = t('chapter' + (Math.floor((state.level - 1) / 6) + 1));
    $('level').textContent = `${String(state.level).padStart(2, '0')} / 24`;
    $('level').setAttribute('aria-label', t('levelFormat', { level: state.level }));
    $('score').textContent = Math.floor(state.score).toLocaleString(I.language);
    $('lives').textContent = '♡ ' + state.lives;
    $('lives').setAttribute('aria-label', t('livesFormat', { count: state.lives }));
    $('pause').disabled = Boolean(screen) || !['ready', 'playing'].includes(state.status);
    $('launch').disabled = Boolean(screen) || state.status !== 'ready';
    $('left').disabled = $('right').disabled = Boolean(screen) || !['ready', 'playing'].includes(state.status);
    $('serve-hint').hidden = Boolean(screen) || state.status !== 'ready';
    const badges = [];
    if (state.effects.wide > 0) badges.push(t('powerWide', { seconds: Math.ceil(state.effects.wide) }));
    if (state.balls.length > 1) badges.push(t('powerMulti', { count: state.balls.length }));
    if (state.effects.slow > 0) badges.push(t('powerSlow', { seconds: Math.ceil(state.effects.slow) }));
    const badgeText = badges.join('|');
    if ($('power-status').dataset.value !== badgeText) {
      $('power-status').dataset.value = badgeText;
      $('power-status').replaceChildren(...badges.map(v => { const span = document.createElement('span'); span.textContent = v; return span; }));
    }
    if (!screen) return;
    let title = 'title', text = 'intro', primary = 'start', secondary = null, note = 'note', values = { level: state.level };
    if (screen === 'intro' && saved) primary = 'continue';
    if (screen === 'intro' && saved) secondary = 'newRun';
    if (screen === 'paused') { title = 'paused'; text = 'pauseText'; primary = 'resume'; secondary = 'newRun'; note = 'checkpoint'; }
    if (screen === 'help') { title = 'help'; text = null; primary = 'close'; note = null; }
    if (screen === 'restart') { title = 'restartConfirm'; text = 'restartText'; primary = 'newRun'; secondary = 'cancel'; note = null; }
    if (screen === 'cleared') { title = 'levelClear'; text = 'clearText'; primary = 'next'; note = state.level % 6 === 0 ? 'chapterReward' : 'checkpoint'; values.level = state.level + 1; }
    if (screen === 'won') { title = 'victory'; text = 'victoryText'; primary = 'newRun'; note = 'best'; values.score = state.best.toLocaleString(I.language); }
    if (screen === 'lost') { title = 'gameOver'; text = 'gameOverText'; primary = 'retry'; secondary = 'newRun'; note = 'checkpoint'; }
    $('overlay-title').textContent = t(title, { ...values, level: state.level });
    $('overlay-text').textContent = text ? t(text, values) : '';
    $('overlay-text').hidden = !text;
    $('primary').textContent = t(primary, values);
    $('secondary').hidden = !secondary;
    if (secondary) $('secondary').textContent = t(secondary, values);
    $('overlay-kicker').textContent = screen === 'intro' ? t('kicker') : t('levelFormat', { level: state.level });
    $('overlay-note').textContent = !storageOK ? t('noSave') : note ? t(note, values) : '';
    $('help-content').hidden = screen !== 'help';
    document.querySelector('.intro-art').style.display = ['intro', 'won'].includes(screen) ? '' : 'none';
    $('result-strip').hidden = !['cleared', 'won', 'lost', 'paused'].includes(screen);
    $('result-strip').textContent = resultText();
    $('card').dataset.screen = screen;
  }
  function restartRun() {
    E.restart(state); saved = null; particles = []; trails.clear(); persist(); show(null);
  }
  function beginRestart() {
    priorScreen = screen;
    if (!screen) E.pause(state); show('restart');
  }
  function primaryAction() {
    if (screen === 'intro') { show(null); persist(); return; }
    if (screen === 'paused') { E.resume(state); show(null); return; }
    if (screen === 'help') { closeHelp(); return; }
    if (screen === 'restart' || screen === 'won') { restartRun(); return; }
    if (screen === 'cleared') { E.nextLevel(state); particles = []; trails.clear(); persist(); show(null); return; }
    if (screen === 'lost') { E.retry(state); particles = []; trails.clear(); persist(); show(null); return; }
    if (!screen && E.launch(state)) { focusGame(); renderUI(); }
  }
  function cancelRestart() {
    if (priorScreen) show(priorScreen);
    else { E.resume(state); show(null); }
    priorScreen = null;
  }
  function openHelp() {
    if (screen === 'help' || screen === 'restart') return;
    priorScreen = screen; if (!screen) E.pause(state); show('help');
  }
  function closeHelp() {
    if (priorScreen) show(priorScreen);
    else { E.resume(state); show(null); }
    priorScreen = null;
  }
  function pauseGame() {
    if (!screen && E.pause(state)) show('paused');
    else if (screen === 'paused') { E.resume(state); show(null); }
  }
  $('primary').addEventListener('click', primaryAction);
  $('secondary').addEventListener('click', () => screen === 'restart' ? cancelRestart() : beginRestart());
  $('restart').addEventListener('click', () => { if (screen !== 'restart' && screen !== 'help') beginRestart(); });
  $('launch').addEventListener('click', primaryAction);
  $('pause').addEventListener('click', pauseGame);
  $('help').addEventListener('click', openHelp);
  function pointerPosition(event) {
    const rect = canvas.getBoundingClientRect();
    E.setPaddle(state, (event.clientX - rect.left) / rect.width * state.width);
  }
  canvas.addEventListener('pointerdown', event => {
    if (screen) return; event.preventDefault(); dragging = true; canvas.setPointerCapture(event.pointerId); pointerPosition(event); focusGame();
  });
  canvas.addEventListener('pointermove', event => { if (!screen && (event.pointerType === 'mouse' || dragging)) pointerPosition(event); });
  canvas.addEventListener('pointerup', () => { dragging = false; });
  canvas.addEventListener('pointercancel', () => { dragging = false; });
  for (const [id, direction] of [['left', -1], ['right', 1]]) {
    $(id).addEventListener('pointerdown', event => { event.preventDefault(); if (!screen) { hold = direction; $(id).setPointerCapture(event.pointerId); E.setPaddle(state, state.paddle.x + direction * 18); } });
    $(id).addEventListener('pointerup', () => { hold = 0; });
    $(id).addEventListener('pointercancel', () => { hold = 0; });
    $(id).addEventListener('click', event => { if (event.detail === 0) E.setPaddle(state, state.paddle.x + direction * 45); });
  }
  window.addEventListener('keydown', event => {
    const key = event.key.toLowerCase();
    if (key === 'tab' && screen) {
      // Keep the game controls out of a modal's tab sequence while retaining a route to the lobby.
      const controls = [$('primary'), ...(!$('secondary').hidden ? [$('secondary')] : []), document.querySelector('.back'), $('help')];
      const at = controls.indexOf(document.activeElement);
      event.preventDefault(); controls[(at + (event.shiftKey ? -1 : 1) + controls.length) % controls.length].focus(); return;
    }
    if (['arrowleft', 'arrowright', 'a', 'd', ' ', 'p', 'escape'].includes(key)) {
      if (key === ' ' && document.activeElement.tagName === 'BUTTON') return;
      event.preventDefault();
      if (event.repeat && [' ', 'p', 'escape'].includes(key)) return;
      if (key === 'escape' && screen === 'help') closeHelp();
      else if (key === 'escape' && screen === 'restart') cancelRestart();
      else if (key === 'p' || key === 'escape') pauseGame();
      else if (key === ' ' && !screen) primaryAction();
      else if (!screen) keys.add(key);
    }
  });
  window.addEventListener('keyup', event => keys.delete(event.key.toLowerCase()));
  function blurPause() { keys.clear(); hold = 0; dragging = false; previousFrame = null; if (!screen && E.pause(state)) show('paused', false); }
  window.addEventListener('blur', blurPause);
  document.addEventListener('visibilitychange', () => { if (document.hidden) blurPause(); });
  window.addEventListener('pagehide', persist);
  window.addEventListener('boopland:languagechange', () => {
    renderUI(); if (toastKey) $('toast').textContent = t(toastKey, toastValues);
  });
  function resize() {
    const width = stage.clientWidth, height = stage.clientHeight;
    if (!width || !height) return;
    E.resize(state, Math.max(430, Math.min(1040, 720 * height / width)));
    const scale = Math.min(width / state.width, height / state.height), dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.style.width = Math.floor(state.width * scale) + 'px'; canvas.style.height = Math.floor(state.height * scale) + 'px';
    canvas.width = Math.round(state.width * scale * dpr); canvas.height = Math.round(state.height * scale * dpr);
    trails.clear(); previousFrame = null; draw();
  }
  new ResizeObserver(resize).observe(stage);
  function roughRect(x, y, w, h, id, fill) {
    const n = (id % 5 - 2) * 0.35;
    ctx.fillStyle = fill; ctx.strokeStyle = '#76654b'; ctx.lineWidth = 1.25;
    ctx.beginPath(); ctx.moveTo(x + 1, y + 1); ctx.lineTo(x + w - 1, y + n); ctx.lineTo(x + w + n, y + h - 1); ctx.lineTo(x + 1, y + h); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.clip();
    ctx.strokeStyle = '#fff1cb9c'; ctx.lineWidth = 0.8;
    ctx.beginPath();
    for (let p = x + 5; p < x + w; p += 6) {
      ctx.moveTo(p - 2, y + h - 1); ctx.lineTo(p + 3, y + h - 7);
    }
    ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = '#75816a55'; ctx.lineWidth = 0.7;
    ctx.beginPath(); ctx.moveTo(x + 4, y + 4); ctx.lineTo(x + w - 5, y + 3.5); ctx.moveTo(x + 4, y + h - 2); ctx.lineTo(x + w - 2, y + h - 3); ctx.stroke();
  }
  function draw() {
    const w = state.width, h = state.height;
    ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
    ctx.clearRect(0, 0, w, h); ctx.fillStyle = '#fffaed'; ctx.fillRect(0, 0, w, h);
    ctx.lineWidth = 0.6; ctx.strokeStyle = '#c6d3c455';
    for (let y = 36; y < h; y += 36) { ctx.beginPath(); ctx.moveTo(10, y); ctx.lineTo(w - 10, y); ctx.stroke(); }
    ctx.strokeStyle = '#ddc3b777'; ctx.beginPath(); ctx.moveTo(22, 10); ctx.lineTo(22, h - 10); ctx.stroke();
    ctx.strokeStyle = '#9fa58d'; ctx.lineWidth = 1; ctx.setLineDash([3, 8]); ctx.beginPath(); ctx.moveTo(30, h - 11); ctx.lineTo(w - 30, h - 11); ctx.stroke(); ctx.setLineDash([]);
    for (const b of state.bricks) if (b.hp > 0) {
      roughRect(b.x, b.y, b.w, b.h, b.id, color[b.row % color.length]);
      ctx.strokeStyle = '#596650'; ctx.lineWidth = 1.6;
      for (let n = 0; n < b.hp; n++) { const x = b.x + b.w / 2 + (n - (b.hp - 1) / 2) * 8; ctx.beginPath(); ctx.moveTo(x + 1, b.y + b.h * 0.37); ctx.lineTo(x - 1, b.y + b.h * 0.67); ctx.stroke(); }
      if (b.hp < b.maxHp) { ctx.strokeStyle = '#7b796aa0'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(b.x + b.w * .77, b.y); ctx.lineTo(b.x + b.w * .72, b.y + b.h * .35); ctx.lineTo(b.x + b.w * .83, b.y + b.h * .6); ctx.stroke(); }
    }
    for (const p of state.powers) {
      roughRect(p.x - 14, p.y - 12, 28, 24, p.id, p.type === 'multi' ? '#e9d7cf' : p.type === 'wide' ? '#dce5d8' : '#d2dfe2');
      ctx.fillStyle = '#424c40'; ctx.font = 'bold 19px "Segoe UI", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(p.type === 'wide' ? '↔' : p.type === 'multi' ? '••' : '◷', p.x, p.y);
    }
    const p = state.paddle, x = p.x - p.w / 2;
    ctx.fillStyle = state.effects.wide > 0 ? '#c7d6b7' : '#e8b34e'; ctx.strokeStyle = '#57614e'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x + 8, p.y); ctx.lineTo(x + p.w - 15, p.y - 1); ctx.lineTo(x + p.w, p.y + p.h / 2); ctx.lineTo(x + p.w - 15, p.y + p.h); ctx.lineTo(x + 8, p.y + p.h + 1); ctx.lineTo(x, p.y + p.h / 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#efcc96';
    ctx.beginPath(); ctx.moveTo(x + p.w - 15, p.y - 1); ctx.lineTo(x + p.w - 1, p.y + p.h / 2);
    ctx.lineTo(x + p.w - 15, p.y + p.h); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#fff2bf'; ctx.beginPath(); ctx.moveTo(x + 13, p.y + 4); ctx.lineTo(x + p.w - 16, p.y + 3.5); ctx.moveTo(x + p.w - 15, p.y); ctx.lineTo(x + p.w - 15, p.y + p.h); ctx.stroke();
    ctx.strokeStyle = '#9b80546b'; ctx.lineWidth = .8;
    ctx.beginPath(); ctx.moveTo(x + 14, p.y + p.h - 3); ctx.quadraticCurveTo(x + p.w / 2, p.y + p.h - 5, x + p.w - 16, p.y + p.h - 3); ctx.stroke();
    ctx.fillStyle = '#57614e'; ctx.beginPath(); ctx.moveTo(x + p.w - 5, p.y + 3); ctx.lineTo(x + p.w, p.y + p.h / 2); ctx.lineTo(x + p.w - 5, p.y + p.h - 3); ctx.fill();
    for (const b of state.balls) {
      const path = trails.get(b.id) || [];
      if (!screen && state.status === 'playing' && !reducedMotion) { path.push({x:b.x,y:b.y}); if (path.length > 7) path.shift(); trails.set(b.id,path); }
      if (!reducedMotion && path.length) {
        ctx.strokeStyle = '#747e608c'; ctx.lineWidth = 2; ctx.setLineDash([2,4]); ctx.beginPath(); ctx.moveTo(path[0].x, path[0].y); path.forEach(v => ctx.lineTo(v.x, v.y)); ctx.stroke(); ctx.setLineDash([]);
      }
      ctx.fillStyle = '#424c40'; ctx.beginPath(); ctx.arc(b.x, b.y, state.radius, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fffef7'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(b.x - 1, b.y - 1, 3, 3.5, 5.2); ctx.stroke();
    }
    for (const v of particles) { ctx.globalAlpha = v.life; ctx.strokeStyle = v.color; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(v.x, v.y); ctx.lineTo(v.x + v.vx * .025, v.y + v.vy * .025); ctx.stroke(); } ctx.globalAlpha = 1;
  }
  function processEvents() {
    for (const event of state.events) {
      if (event.type === 'hit' && !reducedMotion) for (let i = 0; i < 3; i++) particles.push({x:event.x,y:event.y,vx:Math.cos(i * 2.1) * 65,vy:Math.sin(i * 2.1) * 65,life:.75,color:'#879576'});
      if (event.type === 'life') { trails.clear(); toast('lifeLost'); persist(); }
      if (event.type === 'power') toast(event.power === 'wide' ? 'gotWide' : event.power === 'multi' ? 'gotMulti' : 'gotSlow');
      if (['cleared', 'lost', 'won'].includes(event.type)) {
        persist(); show(event.type); $('announcement').textContent = t(event.type === 'cleared' ? 'levelClear' : event.type === 'won' ? 'victory' : 'gameOver', {level:state.level});
      }
    }
    state.events = [];
  }
  function frame(now) {
    const dt = previousFrame === null ? 0 : Math.min(0.05, (now - previousFrame) / 1000); previousFrame = now;
    if (!document.hidden && !screen) {
      const direction = hold || (keys.has('arrowright') || keys.has('d') ? 1 : 0) - (keys.has('arrowleft') || keys.has('a') ? 1 : 0);
      if (direction) E.setPaddle(state, state.paddle.x + direction * 670 * dt);
      E.tick(state, now); processEvents();
      particles.forEach(v => { v.x += v.vx * dt; v.y += v.vy * dt; v.life -= dt * 2.8; }); particles = particles.filter(v => v.life > 0);
    }
    if (!$('toast').hidden && now > toastUntil) $('toast').hidden = true;
    renderUI(); draw(); requestAnimationFrame(frame);
  }
  renderUI(); resize(); show('intro', false); requestAnimationFrame(frame);
})();
