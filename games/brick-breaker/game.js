/* Presentation and inputs. Simulation is entirely in engine.js. */
(() => {
  'use strict';
if (typeof BooplandI18n !== "undefined") BooplandI18n.register("brickAxis", {
  "zh-CN": {"guide": "击碎箭头砖，沿箭头整排减一层"},
  "en": {"guide": "Break arrows to strip one layer along the arrows"},
  "ja": {"guide": "矢印ブロックで縦か横の一列にダメージ"},
  "ko": {"guide": "화살표 벽돌로 한 줄을 한 겹씩 깨세요"},
  "fr": {"guide": "Brisez la flèche pour toucher toute la ligne"},
  "de": {"guide": "Pfeilstein trifft die ganze Reihe in Pfeilrichtung"},
  "es": {"guide": "Rompe la flecha para dañar toda la línea"},
  "pt-BR": {"guide": "Quebre a seta para atingir a linha inteira"},
  "vi": {"guide": "Phá gạch mũi tên để gỡ một lớp theo hướng mũi tên"},
  "tr": {"guide": "Oklu tuğlayı kır, ok yönünde bir kat sil"},
  "id": {"guide": "Pecahkan bata panah untuk mengikis satu lapis searah panah"},
  "zh-TW": {"guide": "擊碎箭頭磚，沿箭頭整排減一層"},
  "ru": {"guide": "Разбейте стрелку, чтобы снять слой вдоль неё"},
  "it": {"guide": "Rompi la freccia per togliere uno strato lungo la sua direzione"}
});
  GamePace.mount(document.getElementById('help-content'));
  const E = window.PencilBreaker, I = window.BooplandI18n, $ = id => document.getElementById(id);
  const t = (key, values) => I.t('brickBreaker.' + key, values), storeKey = 'boopland-brick-breaker-v1';
  const canvas = $('board'), ctx = canvas.getContext('2d'), stage = $('stage');
  if (!window.BooplandProgress) return;
  const storage = window.BooplandFeed?.storage ?? window.BooplandProgress({
    merge(next, other) {
      const checkpoint = E.restore(JSON.stringify(other));
      if (checkpoint) {
        next.best = Math.max(next.best, checkpoint.best);
        next.unlocked = Math.max(next.unlocked, checkpoint.unlocked);
      }
    }
  });
  let saved = null, storageOK = true;
  try { saved = E.restore(storage.getItem(storeKey)); } catch { storageOK = false; }
  let state = saved || E.create({ seed: (Date.now() ^ 718391) >>> 0, level: 1 + (window.BooplandFeed?.pick(E.LEVELS) ?? 0) });
  let screen = 'intro', priorScreen = null, restoreFocus = null, toastKey = null, toastValues = {}, toastTimer;
  let keys = new Set(), holds = new Map(), dragging = false, previousFrame = null, particles = [], beams = [], trails = new Map();
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const color = ['#b6c879', '#81b9cd', '#efa571', '#cca1ba', '#e8c074', '#80bb9e', '#a6afd2'];
  const fmtTime = n => `${Math.floor(n / 60).toString().padStart(2, '0')}:${Math.floor(n % 60).toString().padStart(2, '0')}`;
  function persist(passive = false) {
    try {
      if (passive && !window.BooplandFeed && !storage.canCheckpoint(storeKey)) return;
      storage.setItem(storeKey, JSON.stringify(E.save(state)));
      storageOK = true;
    } catch { storageOK = false; }
  }
  function toast(key, values = {}) {
    toastKey = key; toastValues = values; clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { $('toast').hidden = true; }, 2300);
    $('toast').textContent = t(key, values); $('toast').hidden = false;
    $('announcement').textContent = t(key, values);
  }
  function focusGame() { canvas.focus({ preventScroll: true }); }
  function show(mode, focus = true) {
    if (focus) restoreFocus = document.activeElement;
    screen = mode; beams = []; keys.clear(); holds.clear(); dragging = false;
    $('overlay').hidden = !mode;
    $('board').tabIndex = mode ? -1 : 0;
    renderUI();
    if (mode && focus) {
      $('card').scrollTop = 0;
      $('primary').focus({ preventScroll: true });
    }
    if (!mode) { focusGame(); previousFrame = null; schedule(); }
  }
  function resultText() { return t('results', { score: Math.floor(state.score).toLocaleString(I.language), time: fmtTime(state.elapsed) }); }
  let lastHud;
  function renderUI() {
    // Ball physics runs every frame. Only the values below affect the HUD.
    const hud = [state.level, state.status, state.lives, Math.floor(state.score),
      Math.ceil(state.effects.wide), Math.ceil(state.effects.slow), state.balls.length, I.language];
    if (!screen && lastHud && hud.every((value, i) => value === lastHud[i])) return;
    lastHud = screen ? null : hud;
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
    $('serve-hint').textContent=state.level>=7?BooplandI18n.t('brickAxis.guide'):t('serveHint');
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
    if (window.BooplandFeed) state = E.create({ seed: state.seed, height: state.height, level: state.level });
    else E.restart(state);
    saved = null; particles = []; trails.clear(); persist(); show(null);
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
    if (!screen && E.pause(state)) { persist(true); show('paused'); }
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
    $(id).addEventListener('pointerdown', event => { event.preventDefault(); if (!screen) { holds.set(event.pointerId, direction); $(id).setPointerCapture(event.pointerId); E.setPaddle(state, state.paddle.x + direction * 18); } });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      $(id).addEventListener(type, event => holds.delete(event.pointerId));
    }
    $(id).addEventListener('click', event => { if (event.detail === 0) E.setPaddle(state, state.paddle.x + direction * 45); });
  }
  window.addEventListener('keydown', event => {
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    const key = event.key.toLowerCase();
    if (key === 'tab' && screen) {
      // Keep the game controls out of a modal's tab sequence while retaining a route to the lobby.
      const controls = [document.querySelector('#help-content .game-pace select'), $('primary'),
        $('secondary'), document.querySelector('.back'), $('help')].filter(el => el && !el.disabled && el.getClientRects().length);
      const at = controls.indexOf(document.activeElement);
      event.preventDefault(); controls[(at + (event.shiftKey ? -1 : 1) + controls.length) % controls.length].focus(); return;
    }
    if (['arrowleft', 'arrowright', 'a', 'd', ' ', 'p', 'escape'].includes(key)) {
      if (event.target.closest?.('input,select,textarea') || (key === ' ' && event.target.closest?.('button,a'))) return;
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
  function blurPause() { keys.clear(); holds.clear(); dragging = false; previousFrame = null; if (!screen && E.pause(state)) { persist(true); show('paused', false); } }
  window.addEventListener('blur', blurPause);
  document.addEventListener('visibilitychange', () => { if (document.hidden) blurPause(); });
  window.addEventListener('pagehide', () => persist(true));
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
  canvas.addEventListener('contextrestored',draw);
  // The page only changes on resize or impact. Cache its pencil strokes
  // separately so a moving ball doesn't repaint the entire brick pattern.
  const page = document.createElement('canvas');
  let paintedBricks, paintedHits, paintedHeight;
  function block(c, x, y, w, h, id, fill) {
    const tilt = (id % 5 - 2) * .28, r = Math.min(h*.26, 5);
    c.save();
    c.translate(x, y);
    c.beginPath();
    c.moveTo(r, 0);
    c.quadraticCurveTo(w*.6, tilt, w-r, -tilt);
    c.quadraticCurveTo(w, -tilt, w, r);
    c.lineTo(w, h-r);
    c.quadraticCurveTo(w, h, w-r, h);
    c.lineTo(r, h+tilt);
    c.quadraticCurveTo(0, h, 0, h-r);
    c.lineTo(.4, r);
    c.quadraticCurveTo(0, 0, r, 0);
    c.closePath();
    c.translate(0, 1.9);
    c.fillStyle = '#78522a35'; c.fill();
    c.translate(0, -1.9);
    c.fillStyle = fill; c.fill();
    c.strokeStyle = '#826445'; c.lineWidth = 1.45; c.stroke();
    c.clip();
    const pigment = c.createLinearGradient(0, 0, 0, h);
    pigment.addColorStop(0, '#fffad5a6');
    pigment.addColorStop(.62, '#fff3cb1a');
    pigment.addColorStop(1, '#6b43232e');
    c.fillStyle = pigment; c.fillRect(0, -1, w, h+2);
    c.strokeStyle = '#fffbe7ba'; c.lineWidth = 1.45;
    c.beginPath(); c.moveTo(3, h*.5); c.quadraticCurveTo(3, 2, 6, 2.5);
    c.lineTo(w*.48, 2.3-tilt); c.stroke();
    c.strokeStyle = '#80543140'; c.lineWidth = .85;
    c.beginPath();
    for (let i = 0; i < 5; i++) {
      const x0 = w - i*4 - 5;
      c.moveTo(x0, h-1); c.lineTo(x0+5, h*.62 + (id+i)%3);
    }
    c.moveTo(4, h-2); c.lineTo(w-3, h-2.4+tilt); c.stroke();
    c.restore();
  }
  function paintPage(w, h) {
    if (paintedBricks === state.bricks && paintedHits === state.hits && paintedHeight === h &&
        page.width === canvas.width && page.height === canvas.height) return;
    paintedBricks = state.bricks;
    paintedHits = state.hits;
    paintedHeight = h;
    if (page.width !== canvas.width || page.height !== canvas.height) {
      page.width = canvas.width;
      page.height = canvas.height;
    }
    const c = page.getContext('2d');
    c.setTransform(page.width/w, 0, 0, page.height/h, 0, 0);
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.fillStyle = '#fff6e3'; c.fillRect(0, 0, w, h);
    c.beginPath();
    for (let y = 36; y < h; y += 36) { c.moveTo(0,y); c.lineTo(w,y); }
    for (let x = 36; x < w; x += 36) { c.moveTo(x,0); c.lineTo(x,h); }
    c.lineWidth = .85; c.strokeStyle = '#8eaa9d33'; c.stroke();
    // The rule and the ticks follow the actual playfield, including letterboxing.
    c.beginPath();
    for (const side of [0, w]) {
      const dir = side ? -1 : 1;
      for (let y = 18; y < h; y += 18) {
        c.moveTo(side, y); c.lineTo(side + dir*(y%90 ? 6 : 13), y);
      }
    }
    c.strokeStyle = '#99785891'; c.lineWidth = 1.3; c.stroke();
    c.strokeStyle = '#af805e'; c.setLineDash([4, 7]);
    c.beginPath(); c.moveTo(12,h-8); c.lineTo(w-12,h-8); c.stroke(); c.setLineDash([]);
    for (const b of state.bricks) if (b.hp > 0) {
      block(c, b.x, b.y, b.w, b.h, b.id, color[b.row % color.length]);
      c.strokeStyle = '#604c36'; c.lineWidth = 2.15;
      c.beginPath();
      for (let n = 0; n < b.hp; n++) {
        const x = b.x + b.w/2 + (n-(b.hp-1)/2)*8;
        c.moveTo(x+1.35, b.y+b.h*.33); c.lineTo(x-1.35, b.y+b.h*.68);
      }
      c.stroke();
      if (b.axis) {
        c.save();
        c.translate(b.x+b.w*.22,b.y+b.h*.5);
        if(b.axis==='column')c.rotate(Math.PI/2);
        const u=Math.min(6,b.h*.32);
        c.strokeStyle='#284b42';c.lineWidth=2.1;
        c.beginPath();c.moveTo(-u,0);c.lineTo(u,0);
        for(const dir of [-1,1]){
          c.moveTo(dir*u*.36,-u*.65);c.lineTo(dir*u,0);c.lineTo(dir*u*.36,u*.65);
        }
        c.stroke();c.restore();
      }
      if (b.hp < b.maxHp) {
        c.strokeStyle = '#77503b'; c.lineWidth = 1.6;
        c.beginPath(); c.moveTo(b.x+b.w*.77,b.y); c.lineTo(b.x+b.w*.7,b.y+b.h*.36);
        c.lineTo(b.x+b.w*.78,b.y+b.h*.58); c.lineTo(b.x+b.w*.74,b.y+b.h*.88); c.stroke();
      }
    }
  }
  function pencil(p) {
    const w = p.w, h = p.h, wide = state.effects.wide > 0;
    ctx.save();
    ctx.translate(p.x-w/2, p.y);
    ctx.beginPath();
    ctx.moveTo(4,0); ctx.lineTo(w-18,0); ctx.lineTo(w,h/2); ctx.lineTo(w-18,h);
    ctx.lineTo(4,h); ctx.quadraticCurveTo(0,h,0,h-4); ctx.lineTo(0,4);
    ctx.quadraticCurveTo(0,0,4,0); ctx.closePath();
    ctx.translate(0,2.4); ctx.fillStyle = '#7a552d38'; ctx.fill(); ctx.translate(0,-2.4);
    ctx.fillStyle = wide ? '#8db787' : '#f5b735'; ctx.fill();
    ctx.strokeStyle = '#754d2e'; ctx.lineWidth = 1.65; ctx.stroke();
    ctx.clip();
    ctx.fillStyle = '#ffefab8f'; ctx.fillRect(0,1,w,3.2);
    ctx.fillStyle = '#7e470f40'; ctx.fillRect(0,h-3,w,3);
    ctx.fillStyle = '#ffe0a6'; ctx.beginPath();
    ctx.moveTo(w-18,0); ctx.lineTo(w,h/2); ctx.lineTo(w-18,h);
    ctx.lineTo(w-16,h-3); ctx.lineTo(w-18,h/2); ctx.lineTo(w-16,3);
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#855734'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = '#4f473b'; ctx.fillRect(w-6,0,6,h);
    ctx.fillStyle = '#e3886a'; ctx.fillRect(0,0,9,h);
    ctx.fillStyle = '#c1b79a'; ctx.fillRect(9,0,8,h);
    ctx.strokeStyle = '#6f634e'; ctx.strokeRect(9,0,8,h);
    ctx.fillStyle = '#fff2cc'; ctx.fillRect(3,2,w-25,1.35);
    if (E.canCharge(state)) {
      const side = w*(1-E.EDGE)/2;
      for (const d of [-1,1]) {
        ctx.save();ctx.translate(d===1?w:0,h/2);ctx.scale(d,1);
        ctx.fillStyle='#ce553e';ctx.fillRect(-side,-h/2,side,h);
        ctx.strokeStyle='#fff4d2';ctx.lineWidth=2.4;ctx.beginPath();
        ctx.moveTo(-16,-4);ctx.lineTo(-10,0);ctx.lineTo(-16,4);ctx.stroke();
        ctx.restore();
      }
    }
    ctx.restore();
  }
  function draw() {
    const w = state.width, h = state.height;
    const banner = $('toast');
    if (!banner.hidden) {
      // A power-up message must never cover a ball crossing mid-court.
      const crosses = state.status === 'playing' && state.balls.some(b => Math.abs(b.y / h - .48) < .16);
      banner.style.opacity = crosses ? '.12' : '';
    }
    paintPage(w, h);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(page, 0, 0);
    ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
    ctx.lineCap = 'round';
    for (const p of state.powers) {
      block(ctx, p.x - 14, p.y - 12, 28, 24, p.id, p.type === 'multi' ? '#e9d7cf' : p.type === 'wide' ? '#dce5d8' : '#d2dfe2');
      ctx.fillStyle = '#424c40'; ctx.font = 'bold 19px "Segoe UI", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(p.type === 'wide' ? '↔' : p.type === 'multi' ? '••' : '◷', p.x, p.y);
    }
    pencil(state.paddle);
    for (const v of beams) {
      ctx.save();ctx.globalAlpha=v.life;ctx.strokeStyle='#d25938';ctx.lineWidth=4;
      ctx.beginPath();ctx.moveTo(v.from,v.y);ctx.lineTo(v.x,v.y);ctx.stroke();ctx.restore();
    }
    for (const b of state.balls) {
      const path = trails.get(b.id) || [];
      if (!screen && state.status === 'playing' && !reducedMotion) { path.push({x:b.x,y:b.y}); if (path.length > 7) path.shift(); trails.set(b.id,path); }
      if (!reducedMotion && path.length) {
        ctx.strokeStyle = '#427464b5'; ctx.lineWidth = 2.6; ctx.setLineDash([3,6]); ctx.beginPath(); ctx.moveTo(path[0].x, path[0].y); path.forEach(v => ctx.lineTo(v.x, v.y)); ctx.stroke(); ctx.setLineDash([]);
      }
      if (b.shot) {
        ctx.save();ctx.translate(b.x,b.y);ctx.scale(b.shot,1);ctx.strokeStyle='#ba452d';ctx.lineWidth=3;
        ctx.beginPath();ctx.moveTo(10,-6);ctx.lineTo(17,0);ctx.lineTo(10,6);ctx.stroke();ctx.restore();
      }
      const jade = ctx.createRadialGradient(b.x-2,b.y-3,1,b.x,b.y,state.radius);
      jade.addColorStop(0,'#8bbbab'); jade.addColorStop(.6,'#397766'); jade.addColorStop(1,'#225045');
      ctx.fillStyle = jade; ctx.strokeStyle = '#233d35'; ctx.lineWidth = 1.35;
      ctx.beginPath(); ctx.arc(b.x,b.y,state.radius,0,Math.PI*2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffe1'; ctx.beginPath(); ctx.arc(b.x-2,b.y-3,1.65,0,Math.PI*2); ctx.fill();
    }
    for (const v of particles) {
      ctx.save();
      ctx.translate(v.x, v.y);
      ctx.rotate(Math.atan2(v.vy, v.vx) + v.life);
      ctx.globalAlpha = v.life;
      ctx.fillStyle = v.color; ctx.strokeStyle = '#805933'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(-3, -2); ctx.lineTo(4, -1); ctx.lineTo(-1, 4);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
  }
  function processEvents() {
    for (const event of state.events) {
      if (event.type === 'beam') beams.push({...event,life:1});
      if (event.type === 'hit' && !reducedMotion) {
        const brick = state.bricks.find(b => Math.abs(b.y + b.h/2 - event.y) <= b.h/2 + state.radius &&
          Math.abs(b.x + b.w/2 - event.x) <= b.w/2 + state.radius);
        for (let i = 0; i < 3; i++) {
          particles.push({ x:event.x, y:event.y, vx:Math.cos(i * 2.1) * 65, vy:Math.sin(i * 2.1) * 65,
            life:.75, color:brick ? color[brick.row % color.length] : '#d9ab70' });
        }
      }
      if (event.type === 'life') { trails.clear(); toast('lifeLost'); persist(); }
      if (event.type === 'power') toast(event.power === 'wide' ? 'gotWide' : event.power === 'multi' ? 'gotMulti' : 'gotSlow');
      if (['cleared', 'lost', 'won'].includes(event.type)) {
        persist(); show(event.type); $('announcement').textContent = t(event.type === 'cleared' ? 'levelClear' : event.type === 'won' ? 'victory' : 'gameOver', {level:state.level});
      }
    }
    state.events = [];
  }
  let scheduled = false;
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(frame);
  }
  function frame(now) {
    scheduled = false;
    const dt = previousFrame === null ? 0 : Math.min(0.05, (now - previousFrame) / 1000); previousFrame = now;
    if (!document.hidden && !screen) {
      const direction = holds.size ? [...holds.values()].at(-1) : (keys.has('arrowright') || keys.has('d') ? 1 : 0) - (keys.has('arrowleft') || keys.has('a') ? 1 : 0);
      if (direction) E.setPaddle(state, state.paddle.x + direction * 670 * dt);
      E.tick(state, now, GamePace.rate); processEvents();
      beams = beams.filter(v=>(v.life-=dt*3.5)>0);
      particles.forEach(v => { v.x += v.vx * dt; v.y += v.vy * dt; v.life -= dt * 2.8; }); particles = particles.filter(v => v.life > 0);
      if (!screen) renderUI();
      draw();
    }
    if (!screen) schedule();
  }
  show('intro', false); resize();
})();
