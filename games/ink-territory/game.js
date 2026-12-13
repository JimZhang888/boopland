(() => {
  'use strict';
  const sketches = Object.create(null);
  if (typeof Image === 'function') {
    for (const key of ['ink-blue','ink-plum','garden','pencil','paper']) {
      const image = new Image();
      image.onload = () => { terrainDirty = true; render(); };
      image.src = './' + key + '.webp';
      sketches[key] = image;
    }
  }
  const E = window.InkTerritory, I = window.BooplandI18n;
  const $ = id => document.getElementById(id), t = (key, values) => I.t('ink.' + key, values);
  const canvas = $('board'), ctx = canvas.getContext('2d'), terrain = document.createElement('canvas');
  const modal = $('modal'), SAVE_KEY = 'boopland-ink-territory-v1';
  const STEP = 1 / 60, MOVE_INTERVAL = 0.09;
  const keyDirections = { ArrowUp:'up', ArrowRight:'right', ArrowDown:'down', ArrowLeft:'left', w:'up', d:'right', s:'down', a:'left' };
  let game = E.create({ seed: Date.now() >>> 0 }), records = Array(12).fill(null);
  let started = false, paused = true, modalKind = 'welcome', helpReturn = 'welcome', confirmReturn = '';
  let saveMessage = 'saveOk', saved = null, terrainDirty = true, widthPx = 0, heightPx = 0;
  let raf = 0, lastTime = 0, accumulator = 0, moveTimer = 0, saveTimer = 0, lastClock = -1;
  const heldKeys = new Map();
  let pointerDirection = '', pointerId = null;

  function formatTime(seconds) {
    const value = Math.floor(seconds);
    return String(Math.floor(value / 60)).padStart(2, '0') + ':' + String(value % 60).padStart(2, '0');
  }
  const percent = () => (Math.floor(E.ratio(game) * 1000) / 10).toFixed(1);
  function validRecord(record, i) {
    return record === null || (record && record.level === i + 1 && Number.isFinite(record.elapsed) && record.elapsed >= 0 && record.elapsed <= 1e8 &&
      Number.isInteger(record.cuts) && record.cuts >= 1 && Number.isInteger(record.deaths) && record.deaths >= 0 && Number.isFinite(record.percent) && record.percent >= E.TARGETS[i] && record.percent <= 100);
  }
  function readSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      if (raw.length > 250000) throw new Error('save size');
      const data = JSON.parse(raw), restored = E.restore(data.game);
      if (data.version !== 1 || !restored || restored.width !== E.WIDTH || restored.height !== E.HEIGHT || !Array.isArray(data.records) || data.records.length !== 12 || !data.records.every(validRecord)) throw new Error('save');
      for (let i = 0; i < restored.level - 1; i++) if (!data.records[i]) throw new Error('missing page');
      return { game: restored, records: data.records };
    } catch (error) {
      saveMessage = error.name === 'SecurityError' || error.name === 'QuotaExceededError' ? 'saveOff' : 'saveBad';
      return null;
    }
  }
  function save() {
    if (!started) return;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({ version: 1, game: E.serialize(game), records }));
      saveMessage = 'saveOk';
    } catch { saveMessage = 'saveOff'; }
    $('save-notice').textContent = t(saveMessage);
  }
  function announce(message) { $('live-status').textContent = message; }
  function releaseInput() {
    heldKeys.clear(); pointerDirection = ''; pointerId = null; moveTimer = 0;
    document.querySelectorAll('.dir').forEach(b => b.classList.remove('is-held'));
  }
  function stopLoop() { if (raf) cancelAnimationFrame(raf); raf = 0; releaseInput(); }
  function closeDialog() { if (modal.open) modal.close(); modalKind = ''; }
  function run() {
    closeDialog(); paused = false; releaseInput(); updateUI(); render();
    lastTime = performance.now(); accumulator = 0;
    if (!raf) raf = requestAnimationFrame(frame);
    canvas.focus({ preventScroll: true });
  }
  function finishState() {
    if (game.status === 'playing') run();
    else showDialog(game.status === 'won' ? (game.level === 12 ? 'complete' : 'won') : game.status);
  }
  function startNew() {
    records = Array(12).fill(null); saved = null;
    game = E.create({ seed: (Date.now() ^ Math.floor(performance.now() * 1000)) >>> 0 });
    started = true; terrainDirty = true; lastClock = -1; save(); run();
  }
  function loadSaved() {
    if (!saved) return startNew();
    game = saved.game; records = saved.records; saved = null; started = true; terrainDirty = true; lastClock = -1;
    if (game.status === 'won') recordPage();
    updateUI(); render(); finishState();
  }
  function restartPage() {
    game = E.restart(game);
    records = records.map((record, i) => i >= game.level - 1 ? null : record);
    terrainDirty = true; lastClock = -1; save(); run();
  }
  function recordPage() {
    records[game.level - 1] = { level: game.level, elapsed: game.elapsed, cuts: game.cuts, deaths: game.deaths, percent: E.ratio(game) * 100 };
  }
  function nextPage() {
    const next = E.next(game);
    if (!next) return;
    game = next; terrainDirty = true; lastClock = -1; save(); run();
  }
  function askRestart(origin = '') { confirmReturn = origin; showDialog('confirm'); }
  function backFromHelp() {
    if (helpReturn) showDialog(helpReturn);
    else finishState();
  }
  function backFromConfirm() {
    if (confirmReturn) showDialog(confirmReturn);
    else finishState();
  }
  function showHelp(origin = '') { helpReturn = origin; showDialog('help'); }
  function showDialog(kind) {
    paused = true; stopLoop(); modalKind = kind;
    save(); updateUI(); render(); populateDialog();
    if (!modal.open) modal.showModal();
    modal.scrollTop = 0;
    $('modal-actions').querySelector('button')?.focus({ preventScroll: true });
  }
  function populateDialog() {
    const kind = modalKind, actions = [];
    let title = '', body = '', note = '', art = false, rules = false;
    const add = (key, fn, id = key) => actions.push({ key, fn, id });
    $('modal-eyebrow').textContent = kind === 'welcome' ? t('bookProgress', { n: saved ? saved.records.filter(Boolean).length : 0 }) : t('ready', { n: game.level }) + ' · ' + t('page' + game.level);
    $('result-stats').replaceChildren(); $('result-stats').hidden = true;
    if (kind === 'welcome') {
      title = t('welcomeTitle'); body = t('welcomeBody'); note = t('bookNote'); art = true;
      if (saved) add('continue', loadSaved);
      add(saved ? 'newBook' : 'start', startNew, 'start'); add('help', () => showHelp('welcome'));
    } else if (kind === 'help') {
      title = t('helpTitle'); body = ''; rules = true; art = true; note = t('bookNote');
      add('close', backFromHelp);
    } else if (kind === 'pause') {
      title = t('pausedTitle'); body = t('pausedBody'); note = t(saveMessage);
      add('resume', run); add('restart', () => askRestart('pause')); add('help', () => showHelp('pause'));
    } else if (kind === 'confirm') {
      title = t('confirmTitle'); body = t('confirmBody');
      add('cancel', backFromConfirm); add('confirmYes', restartPage);
    } else if (kind === 'hit') {
      title = t('hitTitle'); body = t(game.cause === 'self' ? 'hitSelf' : 'hitEnemy'); note = t('lives', { n: game.lives });
      add('resume', () => { E.resume(game); save(); run(); }); add('restart', () => askRestart('hit'));
    } else if (kind === 'lost') {
      title = t('lostTitle'); body = t('lostBody'); showStats(false);
      add('restart', restartPage); add('help', () => showHelp('lost'));
    } else if (kind === 'won') {
      title = t('winTitle'); body = t('winBody', { percent: percent(), target: game.target }); note = t('lifeReward'); art = true;
      showStats(false); add('next', nextPage); add('restart', () => askRestart('won'));
    } else if (kind === 'complete') {
      title = t('completeTitle'); body = t('completeBody'); note = t('bookProgress', { n: 12 }); art = true;
      showStats(true); add('newBook', startNew); add('restart', () => askRestart('complete'));
    }
    $('modal-title').textContent = title; $('modal-body').textContent = body;
    $('modal-body').hidden = !body; $('modal-note').textContent = note;
    $('mini-art').hidden = !art; $('rules').hidden = !rules; $('keyboard-note').hidden = !rules;
    $('page-dots').replaceChildren();
    const current = kind === 'welcome' && saved ? saved.game.level : game.level;
    const past = kind === 'welcome' && saved ? saved.records : records;
    for (let i = 0; i < 12; i++) {
      const dot = document.createElement('span');
      dot.className = 'page-dot' + (past[i] ? ' done' : '') + (i + 1 === current ? ' current' : '');
      $('page-dots').append(dot);
    }
    $('modal-actions').replaceChildren();
    actions.forEach((action, i) => {
      const button = document.createElement('button'); button.textContent = t(action.key);
      button.dataset.action = action.id; button.className = i === 0 ? 'primary' : '';
      button.addEventListener('click', action.fn); $('modal-actions').append(button);
    });
  }
  function showStats(total) {
    const stats = total ? records.filter(Boolean).reduce((sum, r) => ({ elapsed: sum.elapsed + r.elapsed, cuts: sum.cuts + r.cuts, deaths: sum.deaths + r.deaths }), { elapsed: 0, cuts: 0, deaths: 0 }) : game;
    $('result-stats').hidden = false;
    for (const [label, value] of [['timeStat', formatTime(stats.elapsed)], ['cutsStat', stats.cuts], ['deathsStat', stats.deaths]]) {
      const box = document.createElement('div'), number = document.createElement('strong'), caption = document.createElement('span');
      box.className = 'result-stat'; number.textContent = value; caption.textContent = t(label);
      box.append(number, caption); $('result-stats').append(box);
    }
  }
  function updateUI() {
    document.title = t('title');
    $('page-number').textContent = t('page', { n: game.level }); $('page-name').textContent = t('page' + game.level);
    $('percent').textContent = percent() + '%'; $('target').textContent = t('goal', { n: game.target });
    $('meter-fill').style.width = percent() + '%'; $('meter-goal').style.left = game.target + '%';
    $('meter').setAttribute('aria-valuenow', percent()); $('meter').setAttribute('aria-valuetext', percent() + '%, ' + t('goal', { n: game.target }));
    $('hearts').textContent = '♡'.repeat(game.lives) + '·'.repeat(Math.max(0, 4 - game.lives));
    $('lives').textContent = t('lives', { n: game.lives });
    const drawing = game.trail.length > 0;
    $('draw-label').textContent = t(drawing ? 'drawing' : game.armed ? 'armed' : 'draw');
    $('draw').setAttribute('aria-pressed', String(game.armed));
    $('draw').disabled = !started || paused || drawing;
    $('hint').textContent = t(drawing ? 'hintDrawing' : game.armed ? 'hintArmed' : 'hintSafe');
    $('page-tip').textContent = t('tip' + (Math.floor((game.level - 1) / 3) + 1));
    $('save-notice').textContent = t(saveMessage);
    $('board-page').textContent = String(game.level).padStart(2, '0') + ' / 12';
    $('clock').textContent = formatTime(game.elapsed);
    canvas.setAttribute('aria-label', t('boardLabel') + ' ' + t('statusLabel', { level: game.level, percent: percent(), target: game.target, lives: game.lives }));
  }
  function outcome(event) {
    if (event.type === 'capture' || event.type === 'won') {
      terrainDirty = true;
      announce(t('captureNotice', { n: (event.cells / game.total * 100).toFixed(1) }));
      if (event.type === 'won') { recordPage(); save(); showDialog(game.level === 12 ? 'complete' : 'won'); }
      else save();
    } else if (event.type === 'hit' || event.type === 'lost') {
      announce(t('hitNotice', { n: game.lives })); save(); showDialog(event.type);
    }
    if (event.type !== 'tick' && event.type !== 'idle') updateUI();
  }
  function moveOnce(direction) { if (!paused && started) { outcome(E.move(game, direction)); render(); } }
  function arm() {
    if (!paused && E.setArmed(game, !game.armed)) { announce(t(game.armed ? 'hintArmed' : 'hintSafe')); updateUI(); render(); }
  }
  function direction() { return pointerDirection || [...heldKeys.values()].at(-1) || ''; }
  function frame(now) {
    raf = 0;
    if (paused || document.hidden) return;
    accumulator += Math.min(0.06, Math.max(0, (now - lastTime) / 1000)); lastTime = now;
    while (accumulator >= STEP && !paused) {
      accumulator -= STEP; outcome(E.advance(game, STEP));
      if (paused) break;
      const dir = direction();
      if (dir) { moveTimer += STEP; if (moveTimer >= MOVE_INTERVAL) { moveTimer -= MOVE_INTERVAL; moveOnce(dir); } }
      else moveTimer = 0;
      saveTimer += STEP;
      if (saveTimer >= 4) { saveTimer = 0; save(); }
    }
    const second = Math.floor(game.elapsed);
    if (second !== lastClock) { lastClock = second; $('clock').textContent = formatTime(game.elapsed); }
    render(); if (!paused) raf = requestAnimationFrame(frame);
  }
  function resize() {
    const box = $('stage'), css = getComputedStyle(box);
    const availableW = box.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight);
    const availableH = box.clientHeight - parseFloat(css.paddingTop) - parseFloat(css.paddingBottom);
    const scale = Math.max(1, Math.min(availableW / (game.width + 2), availableH / (game.height + 2)));
    widthPx = Math.floor((game.width + 2) * scale); heightPx = Math.floor((game.height + 2) * scale);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.style.width = widthPx + 'px'; canvas.style.height = heightPx + 'px';
    canvas.width = Math.round(widthPx * dpr); canvas.height = Math.round(heightPx * dpr);
    terrain.width = canvas.width; terrain.height = canvas.height; terrainDirty = true; render();
  }
  function paintTerrain() {
    const c = terrain.getContext('2d'), w = game.width, h = game.height;
    const sx = terrain.width / (w + 2), sy = terrain.height / (h + 2);
    c.setTransform(sx, 0, 0, sy, sx, sy);
    c.fillStyle = '#fff7e6'; c.fillRect(-1, -1, w + 2, h + 2);
    if (sketches.paper?.naturalWidth) {
      c.save();
      c.globalAlpha = .21;
      c.drawImage(sketches.paper, -1, -1, w + 2, h + 2);
      c.restore();
    }
    c.strokeStyle = '#d6bf97'; c.lineWidth = 0.025;
    c.beginPath();
    for (let x = 0; x <= w; x++) { c.moveTo(x, 0); c.lineTo(x, h); }
    for (let y = 0; y <= h; y++) { c.moveTo(0, y); c.lineTo(w, y); }
    c.stroke();
    // Reveal the same part of the painting after each capture, even after resizing.
    const garden = sketches.garden;
    if (garden?.naturalWidth) {
      c.save();
      c.beginPath();
      for (let y = 1; y < h - 1; y++) {
        let x = 1;
        while (x < w - 1) {
          if (!game.cells[y*w+x]) { x++; continue; }
          const first = x++;
          while (x < w - 1 && game.cells[y*w+x]) x++;
          c.rect(first,y,x-first,1);
        }
      }
      c.clip();
      const extent = Math.max(w, h);
      c.drawImage(garden, (w - extent*2)/2, (h - extent)/2, extent*2, extent);
      c.restore();
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!game.cells[y * w + x]) continue;
      const edge = x === 0 || y === 0 || x === w - 1 || y === h - 1;
      c.fillStyle = edge ? '#91a859' : garden?.naturalWidth ? '#7bad5933' : ['#d2e19f','#d5e3a5','#d6e4a7','#d4e2a4'][(x*17+y*11)%4];
      c.fillRect(x, y, 1.015, 1.015);
      if (!edge && (x + y) % 4 === 0) {
        c.strokeStyle = '#a5bd78'; c.lineWidth = .035; c.beginPath();
        c.moveTo(x + .1, y + .77); c.lineTo(x + .8, y + .17); c.stroke();
      }
      if (!garden?.naturalWidth && !edge && (x * 7 + y * 13) % 61 === 0) {
        c.save();c.translate(x+.5,y+.43);
        c.strokeStyle='#72944a';c.lineWidth=.1;c.beginPath();
        c.moveTo(-.27,.32);c.lineTo(0,.49);c.lineTo(.36,.27);c.stroke();
        c.fillStyle='#fffce5';
        for(let i=0;i<5;i++){
          c.rotate(Math.PI*2/5);c.beginPath();c.ellipse(0,.24,.13,.21,0,0,Math.PI*2);c.fill();
        }
        c.beginPath();c.arc(0,0,.14,0,Math.PI*2);c.fillStyle='#ecac35';c.fill();c.restore();
      }
      c.strokeStyle = edge ? '#758b65' : '#8fa47c'; c.lineWidth = .055; c.beginPath();
      if (x > 0 && !game.cells[y * w + x - 1]) { c.moveTo(x, y); c.lineTo(x, y + 1); }
      if (x < w - 1 && !game.cells[y * w + x + 1]) { c.moveTo(x + 1, y); c.lineTo(x + 1, y + 1); }
      if (y > 0 && !game.cells[(y - 1) * w + x]) { c.moveTo(x, y); c.lineTo(x + 1, y); }
      if (y < h - 1 && !game.cells[(y + 1) * w + x]) { c.moveTo(x, y + 1); c.lineTo(x + 1, y + 1); }
      c.stroke();
    }
    // Sparse, stable pencil speckles: no random flicker or external texture.
    c.fillStyle = '#69785814';
    for (let i = 0; i < 280; i++) {
      const x = ((i * 71 + 19) % 997) / 997 * w, y = ((i * 47 + 7) % 991) / 991 * h;
      c.fillRect(x, y, .05, .05);
    }
    c.strokeStyle = '#697c58'; c.lineWidth = .07; c.strokeRect(.22, .2, w - .44, h - .4);
    terrainDirty = false;
  }
  function render() {
    if (!widthPx) return;
    if (terrainDirty) paintTerrain();
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.drawImage(terrain, 0, 0);
    const sx = canvas.width / (game.width + 2), sy = canvas.height / (game.height + 2);
    ctx.setTransform(sx, 0, 0, sy, sx, sy);
    if (game.trail.length) {
      ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = '#c05533'; ctx.lineWidth = .33;
      ctx.beginPath(); ctx.moveTo(game.anchor % game.width + .5, Math.floor(game.anchor / game.width) + .5);
      for (const cell of game.trail) ctx.lineTo(cell % game.width + .5, Math.floor(cell / game.width) + .5);
      ctx.stroke(); ctx.setLineDash([.14, .46]); ctx.strokeStyle = '#f3e4cb'; ctx.lineWidth = .07; ctx.stroke(); ctx.setLineDash([]);
    }
    game.enemies.forEach((e, i) => {
      ctx.save(); ctx.translate(e.x, e.y); ctx.rotate((i * .63) + Math.sin(game.elapsed * 1.5 + i) * .12);
      // Keep hazards legible when the complete board fits a short phone screen.
      const blotScale = Math.max(1.15, 14 / (widthPx / (game.width + 2) * 1.52));
      ctx.scale(blotScale, blotScale);
      const stain = sketches[i % 2 ? 'ink-plum' : 'ink-blue'];
      if (stain?.naturalWidth) {
        ctx.drawImage(stain, -.76, -.72, 1.52, 1.44);
        ctx.restore();
        return;
      }
      ctx.beginPath();
      for (let k = 0; k < 16; k++) {
        const a = k * Math.PI / 8, r = k % 2 ? .43 : .58;
        if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath(); ctx.fillStyle = ['#4e7288', '#596571', '#786480'][i % 3]; ctx.fill();
      ctx.strokeStyle = '#4a5e68'; ctx.lineWidth = .06; ctx.stroke();
      ctx.strokeStyle = '#c2d3ce80'; ctx.lineWidth = .035;
      ctx.beginPath(); ctx.moveTo(-.32,.24); ctx.quadraticCurveTo(-.13,.44,.18,.32); ctx.stroke();
      ctx.fillStyle = '#fffef7'; ctx.beginPath(); ctx.arc(-.15, -.06, .095, 0, Math.PI * 2); ctx.arc(.14, -.06, .095, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });
    const px = game.player.x + .5, py = game.player.y + .5;
    ctx.save(); ctx.translate(px, py);
    // The point stays on the exact cell. Angle the barrel inward at the paper edges.
    const unit = widthPx / (game.width + 2);
    const drawing = game.armed || game.trail.length > 0;
    const ink = drawing ? '#b54c2a' : '#526938';
    const radius = Math.max(.5, 4 / unit);
    ctx.lineWidth = Math.max(.12, 1.25 / unit);
    ctx.strokeStyle = ink; ctx.fillStyle = '#fffce7';
    ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);ctx.fill();ctx.stroke();
    const length = Math.max(2.25, 19 / unit);
    const dx = game.width - px < length ? -1 : 1;
    const dy = py < length ? 1 : -1;
    ctx.scale(dx * length / 24, -dy * length / 24);
    if (sketches.pencil?.naturalWidth && !drawing) {
      ctx.drawImage(sketches.pencil, 0, -22, 20.5, 22);
      ctx.restore();
      return;
    }
    ctx.rotate(.57);
    ctx.lineJoin = 'round';ctx.lineWidth = 1.15;
    ctx.strokeStyle = '#695035';
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-3.6,-6);ctx.lineTo(3.6,-6);ctx.closePath();
    ctx.fillStyle='#f4d59c';ctx.fill();ctx.stroke();
    ctx.fillStyle=ink;ctx.beginPath();ctx.moveTo(0,.4);ctx.lineTo(-1.8,-3);ctx.lineTo(1.8,-3);ctx.fill();
    ctx.fillStyle=drawing?'#ed9862':'#b5c867';ctx.fillRect(-3.5,-19,7,13);ctx.strokeRect(-3.5,-19,7,13);
    ctx.fillStyle='#fff6ad';ctx.fillRect(-2,-18,1.4,11);
    ctx.fillStyle='#61472755';ctx.fillRect(1.2,-18,1.6,11);
    ctx.beginPath();ctx.moveTo(-3.5,-21);ctx.quadraticCurveTo(-4,-27,3.3,-24);
    ctx.lineTo(3.5,-21);ctx.closePath();ctx.fillStyle='#db826f';ctx.fill();ctx.stroke();
    ctx.fillStyle='#f7e2af';ctx.fillRect(-3.8,-21,7.6,2.6);ctx.strokeRect(-3.8,-21,7.6,2.6);
    ctx.restore();
  }

  $('draw').addEventListener('click', arm);
  $('pause').addEventListener('click', () => { if (started) showDialog('pause'); });
  $('help').addEventListener('click', () => showHelp(started ? '' : 'welcome'));
  $('restart').addEventListener('click', () => { if (started) askRestart(); });
  document.querySelectorAll('[data-dir]').forEach(button => {
    button.addEventListener('pointerdown', event => {
      if (paused || event.button > 0) return;
      event.preventDefault(); releaseInput(); pointerId = event.pointerId; pointerDirection = button.dataset.dir;
      button.setPointerCapture(event.pointerId); button.classList.add('is-held'); moveOnce(pointerDirection);
    });
    const end = event => { if (event.pointerId === pointerId) releaseInput(); };
    button.addEventListener('pointerup', end); button.addEventListener('pointercancel', end); button.addEventListener('lostpointercapture', end);
    button.addEventListener('click', event => { if (event.detail === 0) moveOnce(button.dataset.dir); });
  });
  window.addEventListener('keydown', event => {
    if (modal.open || !started) return;
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (Object.hasOwn(keyDirections, key)) {
      event.preventDefault();
      if (!heldKeys.has(key)) { heldKeys.set(key, keyDirections[key]); moveTimer = 0; moveOnce(keyDirections[key]); }
    } else if (!event.repeat && (key === ' ' || key === 'p' || key === 'Escape' || key === 'r')) {
      event.preventDefault();
      if (key === ' ') arm(); else if (key === 'r') askRestart(); else showDialog('pause');
    }
  });
  window.addEventListener('keyup', event => { heldKeys.delete(event.key.length === 1 ? event.key.toLowerCase() : event.key); });
  modal.addEventListener('cancel', event => {
    event.preventDefault();
    if (modalKind === 'pause') run();
    else if (modalKind === 'help') backFromHelp();
    else if (modalKind === 'confirm') backFromConfirm();
  });
  window.addEventListener('blur', () => { if (started && !paused) showDialog('pause'); else releaseInput(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && started && !paused) showDialog('pause'); });
  window.addEventListener('pagehide', save);
  document.querySelectorAll('a[href]').forEach(link => link.addEventListener('click', save));
  window.addEventListener('boopland:languagechange', () => {
    updateUI(); if (modal.open) populateDialog(); resize();
  });
  saved = readSave(); updateUI(); new ResizeObserver(resize).observe($('stage'));
  resize(); showDialog('welcome');
})();
