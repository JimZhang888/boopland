(() => {
  'use strict';
  const rockArt = typeof Image === 'function' ? new Image() : null;
  if (rockArt) rockArt.src = './rock.webp';
  const shipArt = typeof Image === 'function' ? new Image() : null;
  if (shipArt) shipArt.src = './ship.webp';
  const E = window.AsteroidPatrol, I = window.BooplandI18n;
  const $ = id => document.getElementById(id);
  const t = (key, values) => I.t('asteroidPatrol.' + key, values);
  const canvas = $('game'), ctx = canvas.getContext('2d'), stage = $('stage');
  const SAVE_KEY = 'boopland-asteroid-patrol-v1', BEST_KEY = 'boopland-asteroid-patrol-best';
  const keys = new Set(), pointers = new Map();
  const controls = [...document.querySelectorAll('[data-control]')];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let storageWorks = true, saved = null, best = 0;
  try {
    saved = E.restore(localStorage.getItem(SAVE_KEY));
    const n = Number(localStorage.getItem(BEST_KEY));
    best = Number.isSafeInteger(n) && n >= 0 && n <= 1e12 ? n : 0;
    localStorage.setItem(SAVE_KEY + '-probe', '1'); localStorage.removeItem(SAVE_KEY + '-probe');
  } catch { storageWorks = false; }
  let state = null, preview = E.createGame({ seed: 22 }), panel = 'menu', helpReturn = 'menu';
  let confirmAction = null, confirmReturn = 'pause';
  let particles = [], toast = null, view = { w: 960, h: 640, dpr: 1 }, last = 0, accumulated = 0;
  let lastHud = '', lastAria = '', saveAt = 0;

  function timeText(seconds) {
    const n = Math.floor(seconds);
    return String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0');
  }
  function targetCount(s) {
    return s.rootsLeft * 7 + s.rocks.reduce((n, a) => n + 2 ** a.size - 1, 0) + s.saucersLeft + s.saucers.length;
  }
  function clearInput() {
    keys.clear(); pointers.clear();
    controls.forEach(button => button.classList.remove('held'));
  }
  function isFlying() { return state && state.phase === 'playing' && !state.paused && !panel; }
  function input() {
    const held = new Set(pointers.values());
    const on = (name, ...codes) => held.has(name) || codes.some(k => keys.has(k));
    return {
      turn: Number(on('right', 'ArrowRight', 'KeyD')) - Number(on('left', 'ArrowLeft', 'KeyA')),
      thrust: on('thrust', 'ArrowUp', 'KeyW'), brake: on('brake', 'ArrowDown', 'KeyS'),
      fire: on('fire', 'Space', 'KeyJ'), shield: on('shield', 'ShiftLeft', 'ShiftRight', 'KeyX')
    };
  }
  function saveProgress() {
    if (!state) return;
    best = Math.max(best, state.score);
    saved = state.phase === 'lost' ? null : E.restore(E.serialize(state));
    try {
      localStorage.setItem(BEST_KEY, String(best));
      if (saved) localStorage.setItem(SAVE_KEY, E.serialize(state));
      else localStorage.removeItem(SAVE_KEY);
    } catch { storageWorks = false; }
  }
  function announce(text) { $('announcer').textContent = text; }
  function toastMessage(key, values, duration = 2.5) {
    toast = { key, values, until: (state?.elapsed || 0) + duration };
    $('toast').textContent = t(key, values); $('toast').hidden = false;
    announce(t(key, values));
  }
  function dimensions() {
    const r = stage.getBoundingClientRect();
    view.w = Math.max(1, r.width); view.h = Math.max(1, r.height);
    view.dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(view.w * view.dpr); canvas.height = Math.round(view.h * view.dpr);
    const ratio = view.w / view.h;
    // Short landscape phones need readable ships, not a desktop-sized map shrunk to a strip.
    const unit = ratio > 1 && view.h < 280 ? 340 : 720;
    const w = ratio >= 1 ? Math.min(1800, unit * ratio) : unit;
    const h = ratio >= 1 ? unit : Math.min(1800, unit / ratio);
    E.resize(preview, w, h);
    if (state) E.resize(state, w, h);
    draw();
  }
  function start(mode) {
    clearInput(); particles = []; toast = null;
    const seed = ((Date.now() >>> 0) ^ Math.floor(performance.now() * 1024)) >>> 0;
    state = E.createGame({ seed, mode, width: preview.width, height: preview.height });
    saveAt = 0; accumulated = 0; last = performance.now();
    showPanel(null); saveProgress(); toastMessage('toastWave', { wave: 1 });
    canvas.focus({ preventScroll: true });
  }
  function resumeSaved() {
    if (!saved) return;
    state = E.restore(E.serialize(saved));
    if (!state) { saved = null; showPanel('menu'); return; }
    E.resize(state, preview.width, preview.height);
    particles = []; toast = null; accumulated = 0; last = performance.now();
    if (state.phase === 'playing') { E.setPaused(state, false); showPanel(null); canvas.focus({ preventScroll: true }); }
    else showPanel(state.phase);
  }
  function pause() {
    if (!state || state.phase !== 'playing') return;
    clearInput(); E.setPaused(state, true); saveProgress(); showPanel('pause');
  }
  function resume() {
    if (!state || state.phase !== 'playing') return;
    clearInput(); E.setPaused(state, false); accumulated = 0; last = performance.now();
    showPanel(null); canvas.focus({ preventScroll: true });
  }
  function requestRestart() {
    confirmReturn = panel;
    confirmAction = () => start(state?.mode || 'campaign');
    showPanel('confirm');
  }
  function button(key, callback, css = '', values) {
    const b = document.createElement('button'); b.textContent = t(key, values); b.className = css;
    b.dataset.action = key; b.addEventListener('click', callback); $('panel-actions').append(b); return b;
  }
  function stats() {
    $('panel-stats').hidden = false;
    for (const [key, value] of [['resultScore', state.score.toLocaleString(I.language)], ['resultTime', timeText(state.elapsed)], ['resultWaves', state.wave]]) {
      const cell = document.createElement('div'), label = document.createElement('span'), strong = document.createElement('strong');
      label.textContent = t(key); strong.textContent = value; cell.append(label, strong); $('panel-stats').append(cell);
    }
  }
  function upgradeButton(key) {
    const full = key === 'repair' && state.lives >= 5;
    const b = button(key === 'shield' ? 'shieldUpgrade' : key, () => {
      if (E.chooseUpgrade(state, key)) {
        clearInput(); particles = []; toast = null; showPanel(null); saveProgress();
        toastMessage('toastWave', { wave: state.wave }); canvas.focus({ preventScroll: true });
      }
    }, 'upgrade');
    b.replaceChildren();
    const name = document.createElement('strong'); name.textContent = t(full ? 'repairFull' : key === 'shield' ? 'shieldUpgrade' : key);
    const rank = document.createElement('em'); rank.textContent = key === 'repair' ? '+1' : t('rank', { level: state.upgrades[key] + 1 });
    const desc = document.createElement('small'); desc.textContent = t(key === 'shield' ? 'shieldDesc' : key + 'Desc');
    b.append(name, rank, desc);
  }
  function renderPanel(focus = false) {
    $('overlay').hidden = !panel;
    $('card').dataset.panel = panel || 'flight';
    controls.forEach(b => { b.disabled = !isFlying(); });
    $('pause').disabled = !state || state.phase !== 'playing' || (panel !== null && panel !== 'pause');
    $('pause').textContent = state?.paused ? '▷' : 'Ⅱ';
    $('pause').setAttribute('aria-label', t(state?.paused ? 'resume' : 'pause'));
    $('pause').title = t(state?.paused ? 'resume' : 'pause');
    if (!panel) { updateHud(true); return; }
    $('panel-actions').replaceChildren(); $('panel-stats').replaceChildren(); $('panel-stats').hidden = true;
    $('intro-art').style.display = panel === 'menu' ? '' : 'none';
    $('panel-kicker').textContent = t('kicker');
    $('panel-body').textContent = ''; $('panel-foot').textContent = '';
    if (panel === 'menu') {
      $('panel-title').textContent = t('name'); $('panel-body').textContent = t('intro');
      if (saved) button('continueSave', resumeSaved, 'primary');
      button('campaign', () => start('campaign'), saved ? '' : 'primary');
      button('endless', () => start('endless'), 'secondary');
      $('panel-foot').textContent = t(storageWorks ? 'saveFoot' : 'noSaveFoot') + '\n' + t('best', { score: best.toLocaleString(I.language) });
    } else if (panel === 'help') {
      $('panel-title').textContent = t('helpTitle'); $('panel-body').textContent = t('helpText');
      button('backGame', closeHelp, 'primary'); $('panel-foot').textContent = t('helpFoot');
    } else if (panel === 'pause') {
      $('panel-title').textContent = t('pauseTitle'); $('panel-body').textContent = t('pauseBody');
      button('resume', resume, 'primary'); button('restart', requestRestart);
      button('menu', () => { saveProgress(); showPanel('menu'); });
      $('panel-foot').textContent = t(storageWorks ? 'resumeFoot' : 'noSaveFoot');
    } else if (panel === 'confirm') {
      $('panel-title').textContent = t('confirmTitle'); $('panel-body').textContent = t('confirmBody');
      button('cancel', () => showPanel(confirmReturn), 'primary'); button('startOver', () => confirmAction());
    } else if (panel === 'intermission') {
      $('panel-title').textContent = t('waveTitle', { wave: state.wave });
      $('panel-body').textContent = t('waveBody', { next: state.wave + 1 }) + (state.wave % 3 === 0 ? '\n' + t('repairBonus') : '');
      const choices = E.availableUpgrades(state);
      (choices.length ? choices : ['repair']).forEach(upgradeButton);
      $('panel-foot').textContent = t('best', { score: Math.max(best, state.score).toLocaleString(I.language) });
    } else if (panel === 'won' || panel === 'lost') {
      $('panel-title').textContent = t(panel + 'Title'); $('panel-body').textContent = t(panel + 'Body'); stats();
      if (panel === 'won') button('continueEndless', () => {
        E.continueEndless(state); showPanel('intermission'); saveProgress();
      }, 'primary');
      button('playAgain', () => start(state.mode), panel === 'lost' ? 'primary' : '');
      button('menu', () => showPanel('menu'));
      $('panel-foot').textContent = t('best', { score: best.toLocaleString(I.language) });
    }
    if (focus) { $('card').scrollTop = 0; $('card').focus({ preventScroll: true }); }
    updateHud(true);
  }
  function showPanel(next) { panel = next; clearInput(); renderPanel(true); }
  function showHelp() {
    if (panel === 'help') { closeHelp(); return; }
    helpReturn = panel;
    if (isFlying()) { E.setPaused(state, true); saveProgress(); }
    showPanel('help');
  }
  function closeHelp() { if (helpReturn === null) resume(); else showPanel(helpReturn); }
  function updateHud(force = false) {
    const s = state || preview, n = targetCount(s);
    const signature = [s.wave, s.score, s.lives, n, Math.floor(s.elapsed), panel, I.language, ...Object.values(s.upgrades)].join('|');
    if (signature !== lastHud || force) {
      lastHud = signature;
      $('wave').textContent = String(s.wave).padStart(2, '0') + (s.mode === 'campaign' ? ' / 12' : ' / ∞');
      $('score').textContent = String(s.score).padStart(6, '0'); $('lives').textContent = s.lives;
      $('targets').textContent = n; $('time').textContent = timeText(s.elapsed);
      $('objective').textContent = state ? t('objective', { count: n }) : t('ready');
      $('upgrade-status').textContent = t('upgradeStatus', { c: s.upgrades.cannon, e: s.upgrades.engine, s: s.upgrades.shield });
      const aria = t('canvasState', { name: t('name'), wave: s.wave, score: s.score, lives: s.lives, count: n });
      if (aria !== lastAria) { canvas.setAttribute('aria-label', aria); lastAria = aria; }
    }
    const cool = Math.ceil(s.ship.shieldCooldown), active = s.ship.invulnerable > 0 && s.ship.respawn <= 0;
    $('shield-clock').textContent = cool ? cool : '◇';
    const shieldButton = document.querySelector('[data-control="shield"]');
    shieldButton.title = t(cool ? 'shieldCooling' : 'shieldReady', { seconds: cool });
    shieldButton.setAttribute('aria-label', t('shieldLabel') + '. ' + shieldButton.title);
    $('shield-status').hidden = !state || !active || !!panel;
    if (active) $('shield-status').textContent = t('invulnerable', { seconds: Math.ceil(s.ship.invulnerable) });
    if (toast && s.elapsed < toast.until && !panel) { $('toast').hidden = false; $('toast').textContent = t(toast.key, toast.values); }
    else $('toast').hidden = true;
  }
  function eventEffects() {
    for (const event of state.events) {
      if (event.type === 'rock' || event.type === 'damage' || event.type === 'hit') {
        if (!reducedMotion.matches) for (let i = 0; i < (event.type === 'damage' ? 20 : 8); i++) {
          const angle = i * 2.39996 + state.elapsed, speed = 20 + (i % 4) * 18;
          particles.push({ x: event.x, y: event.y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
            born: state.elapsed, life: 0.5 + (i % 3) * 0.18, color: event.type === 'damage' ? '#986d60' : '#7b876a' });
        }
      }
      if (event.type === 'saucer') toastMessage('toastSaucer');
      if (event.type === 'respawn') toastMessage('toastRespawn');
      if (event.type === 'damage') announce(t('canvasState', { name: t('name'), wave: state.wave, score: state.score, lives: state.lives, count: targetCount(state) }));
    }
    if (state.phase !== 'playing') {
      saveProgress(); showPanel(state.phase);
      announce(t(state.phase === 'intermission' ? 'waveTitle' : state.phase + 'Title', { wave: state.wave }));
    }
  }

  function pencilPath(points, close = false) {
    ctx.beginPath(); points.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); if (close) ctx.closePath();
  }
  function drawRock(a) {
    ctx.save(); ctx.translate(a.x, a.y); ctx.rotate(a.angle);
    if (rockArt?.naturalWidth) {
      ctx.drawImage(rockArt, -a.radius, -a.radius, a.radius * 2, a.radius * 2);
      ctx.restore();
      return;
    }
    const points = a.shape.map((r, i) => [Math.cos(i / 11 * Math.PI * 2) * a.radius * r, Math.sin(i / 11 * Math.PI * 2) * a.radius * r]);
    pencilPath(points, true); ctx.fillStyle = ['','#dce6e7','#dce5d8','#e9e1cd'][a.size]; ctx.fill();
    ctx.strokeStyle = '#64715b'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.save(); ctx.clip(); ctx.strokeStyle = '#99a28b'; ctx.lineWidth = 0.75;
    for (let i = -3; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-a.radius, i * 7); ctx.lineTo(a.radius * 0.2, i * 7 - a.radius * 0.6); ctx.stroke(); }
    const r = a.radius;
    pencilPath([[-r*.28,-r*.57],[r*.1,-r*.23],[r*.3,-r*.29],[r*.52,-r*.03]]);
    ctx.strokeStyle = '#68705a82'; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(r*.19, r*.28, r*.2, r*.11, -.4, 0, Math.PI * 2);
    ctx.fillStyle = '#78826c45'; ctx.fill(); ctx.stroke();
    ctx.restore(); ctx.scale(0.92, 0.95); ctx.translate(0.7, -0.6);
    pencilPath(points, true); ctx.lineWidth = 0.65; ctx.strokeStyle = '#7d88726b'; ctx.stroke(); ctx.restore();
  }
  function drawSaucer(a) {
    ctx.save(); ctx.translate(a.x, a.y); const r = a.radius;
    ctx.strokeStyle = '#906f67'; ctx.lineWidth = 1.8; ctx.fillStyle = '#ead8cf';
    ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.35, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, -r * 0.16, r * 0.47, r * 0.48, 0, Math.PI, 0); ctx.stroke();
    pencilPath([[-r * 0.8, 0], [r * 0.8, 0]]); ctx.stroke();
    for (let i = 0; i < a.hp; i++) { ctx.beginPath(); ctx.arc((i - (a.hp - 1) / 2) * 7, r * 0.12, 1.6, 0, Math.PI * 2); ctx.fillStyle = '#906f67'; ctx.fill(); }
    ctx.restore();
  }
  function drawShip(p, s, scale) {
    if (p.respawn > 0) return;
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.angle + Math.PI / 2);
    // Keep the paper silhouette visible at small CSS sizes, independent of world physics.
    const span = Math.min(44, Math.max(32, 21 / scale));
    const ring = Math.max(25, span * .72);
    if (p.invulnerable > 0) {
      ctx.strokeStyle = '#457c8e'; ctx.lineWidth = Math.max(1.6, 1.2 / scale); ctx.setLineDash([6, 4]);
      ctx.beginPath(); ctx.arc(0, 0, ring, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    }
    if (isFlying() && input().thrust) {
      const extra = reducedMotion.matches ? 8 : 6 + Math.sin(s.elapsed * 35) * 4;
      const tail = span * .42;
      pencilPath([[-6,tail-5],[0,tail+extra+5],[6,tail-5]],true);
      ctx.fillStyle='#ffd27a';ctx.fill();ctx.strokeStyle='#b1662a';ctx.lineWidth=1.6;ctx.stroke();
    }
    if (shipArt?.naturalWidth) {
      ctx.scale(span / 32, span / 32);
      ctx.lineJoin = 'round';
      pencilPath([[0,-17],[15,13],[1,15],[-15,13]],true);
      ctx.lineWidth=4;ctx.strokeStyle='#fff8db';ctx.stroke();
      ctx.lineWidth=2;ctx.strokeStyle='#564931';ctx.stroke();
      ctx.drawImage(shipArt, -15, -17, 30, 32);
      ctx.beginPath();ctx.ellipse(0,-7.4,2.2,3.2,0,0,Math.PI*2);
      ctx.fillStyle='#6b9ca2';ctx.fill();ctx.strokeStyle='#364d49';ctx.lineWidth=1;ctx.stroke();
      pencilPath([[-.7,-9],[-.7,-7]]);ctx.strokeStyle='#fff5ca';ctx.stroke();
      ctx.restore();
      return;
    }
    pencilPath([[0,-17],[12,14],[0,8],[-12,14]],true); ctx.fillStyle = '#e6dfba'; ctx.fill(); ctx.strokeStyle = '#475f43'; ctx.lineWidth = 2; ctx.stroke();
    pencilPath([[0,-15],[10,12],[0,8]],true); ctx.fillStyle = '#a7bc9d'; ctx.fill();
    pencilPath([[0,-11],[0,8],[8,11]]); ctx.lineWidth = 0.8; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0,-.8,2.6,3.8,0,0,Math.PI*2); ctx.fillStyle='#809fa4'; ctx.fill(); ctx.stroke();
    pencilPath([[-7,9],[-5,6],[-3,7]]); ctx.strokeStyle='#a99662'; ctx.stroke();
    ctx.restore();
  }
  function wrapped(a, s, paint) {
    const margin = a.radius + 18;
    const xs = [0], ys = [0];
    if (a.x < margin) xs.push(s.width); else if (a.x > s.width - margin) xs.push(-s.width);
    if (a.y < margin) ys.push(s.height); else if (a.y > s.height - margin) ys.push(-s.height);
    for (const x of xs) for (const y of ys) { ctx.save(); ctx.translate(x, y); paint(a); ctx.restore(); }
  }
  function draw() {
    const s = state || preview;
    ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0); ctx.clearRect(0, 0, view.w, view.h);
    const scale = Math.min(view.w / s.width, view.h / s.height);
    const ox = (view.w - s.width * scale) / 2, oy = (view.h - s.height * scale) / 2;
    ctx.translate(ox, oy); ctx.scale(scale, scale);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, s.width, s.height); ctx.clip();
    // Soft ink washes keep the moving rocks and the player silhouette in front.
    ctx.fillStyle='#fff1d6';ctx.fillRect(0,0,s.width,s.height);
    ctx.save();
    ctx.translate(s.width*.73,s.height*.26);
    ctx.rotate(-.32);
    ctx.globalAlpha=.47;
    ctx.strokeStyle='#c7985a';ctx.fillStyle='#f3d391';ctx.lineWidth=1.4;
    ctx.beginPath();ctx.arc(0,0,49,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.save();ctx.clip();ctx.strokeStyle='#cb995a';ctx.lineWidth=1;
    for(let j=0;j<5;j++){
      ctx.beginPath();ctx.moveTo(-54,12+6*j);
      ctx.quadraticCurveTo(0,27+6*j,54,12+6*j);ctx.stroke();
    }
    ctx.restore();
    ctx.beginPath();ctx.ellipse(0,0,86,13,0,-.95,Math.PI+.95);
    ctx.lineWidth=8;ctx.strokeStyle='#fffbee';ctx.stroke();
    ctx.strokeStyle='#a77c47';ctx.lineWidth=1.5;ctx.stroke();
    ctx.restore();
    for (let i = 0; i < 82; i++) {
      const x = ((i * 0.61803398 + 0.07) % 1) * s.width, y = ((i * 0.41421356 + 0.23) % 1) * s.height;
      ctx.strokeStyle = i % 7 === 0 ? '#91683b' : '#a6a47c'; ctx.lineWidth = 0.8;
      const size = i % 7 === 0 ? 4.6 : 1.1;
      if (i % 11 === 0) {
        pencilPath([[x,y-8],[x+2,y-2],[x+6,y],[x+2,y+2],[x,y+8],[x-2,y+2],[x-6,y],[x-2,y-2]],true);
        ctx.fillStyle='#f6cf7a';ctx.fill();ctx.strokeStyle='#d69a45';ctx.stroke();
        continue;
      }
      pencilPath([[x-size,y],[x+size,y]]); ctx.stroke(); pencilPath([[x,y-size],[x,y+size]]); ctx.stroke();
    }
    ctx.strokeStyle = '#b7956557'; ctx.lineWidth = 1; ctx.setLineDash([3, 10]);
    ctx.beginPath(); ctx.ellipse(s.width / 2, s.height / 2, s.width * 0.32, s.height * 0.34, -0.15, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    for (const a of s.rocks) wrapped(a, s, drawRock);
    for (const a of s.saucers) wrapped(a, s, drawSaucer);
    for (const b of [...s.bullets, ...s.enemyBullets]) wrapped(b, s, a => {
      ctx.beginPath(); ctx.arc(a.x, a.y, a.radius, 0, Math.PI * 2); ctx.lineWidth = 1.8;
      if (a.type === 'bullet') { ctx.fillStyle = '#eda438'; ctx.fill(); ctx.strokeStyle='#975723';ctx.stroke(); }
      else { ctx.strokeStyle = '#a56a5c'; ctx.stroke(); }
    });
    wrapped(s.ship, s, p => drawShip(p, s, scale));
    if (state) {
      particles = particles.filter(p => s.elapsed - p.born < p.life);
      for (const p of particles) {
        const age = s.elapsed - p.born; ctx.globalAlpha = 1 - age / p.life;
        ctx.strokeStyle = p.color; ctx.lineWidth = 1.5;
        pencilPath([[p.x + p.vx * age, p.y + p.vy * age],[p.x + p.vx * (age + .045), p.y + p.vy * (age + .045)]]); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }
  function frame(now) {
    const dt = last ? Math.min((now - last) / 1000, 0.1) : 0; last = now;
    if (isFlying()) {
      accumulated += dt;
      while (accumulated >= 1 / 60 && isFlying()) {
        E.advance(state, input(), 1 / 60); accumulated -= 1 / 60; eventEffects();
      }
      if (state.elapsed - saveAt >= 5) { saveProgress(); saveAt = state.elapsed; }
    } else accumulated = 0;
    updateHud(); draw(); requestAnimationFrame(frame);
  }
  for (const b of controls) {
    b.addEventListener('pointerdown', event => {
      if (!isFlying()) return; event.preventDefault();
      b.setPointerCapture(event.pointerId); pointers.set(event.pointerId, b.dataset.control); b.classList.add('held');
    });
    const release = event => {
      pointers.delete(event.pointerId);
      if (![...pointers.values()].includes(b.dataset.control)) b.classList.remove('held');
    };
    b.addEventListener('pointerup', release); b.addEventListener('pointercancel', release); b.addEventListener('lostpointercapture', release);
    b.addEventListener('contextmenu', event => event.preventDefault());
    b.addEventListener('keydown', event => {
      if (isFlying() && ['Space', 'Enter'].includes(event.code)) {
        event.preventDefault(); event.stopPropagation(); pointers.set('key-' + b.dataset.control, b.dataset.control); b.classList.add('held');
      }
    });
    b.addEventListener('keyup', event => {
      if (['Space', 'Enter'].includes(event.code)) { pointers.delete('key-' + b.dataset.control); b.classList.remove('held'); }
    });
    b.addEventListener('blur', () => { pointers.delete('key-' + b.dataset.control); b.classList.remove('held'); });
  }
  const flightKeys = ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyD','KeyW','KeyS','Space','KeyJ','ShiftLeft','ShiftRight','KeyX'];
  window.addEventListener('keydown', event => {
    if (event.code === 'Escape' || event.code === 'KeyP') {
      if (event.repeat) return;
      if (panel === 'help') closeHelp(); else if (panel === 'pause') resume(); else if (isFlying()) pause();
      return;
    }
    if (isFlying() && flightKeys.includes(event.code) && !(event.code === 'Space' && event.target.tagName === 'BUTTON')) {
      event.preventDefault(); keys.add(event.code);
    }
  });
  window.addEventListener('keyup', event => keys.delete(event.code));
  $('pause').addEventListener('click', () => state?.paused ? resume() : pause());
  $('help').addEventListener('click', showHelp);
  function backgroundPause() { clearInput(); if (isFlying()) pause(); }
  document.addEventListener('visibilitychange', () => { if (document.hidden) backgroundPause(); });
  window.addEventListener('blur', backgroundPause);
  window.addEventListener('pagehide', () => { backgroundPause(); saveProgress(); });
  window.addEventListener('boopland:languagechange', () => { lastHud = ''; lastAria = ''; renderPanel(false); updateHud(true); });
  new ResizeObserver(dimensions).observe(stage);
  dimensions(); renderPanel(false); requestAnimationFrame(frame);
})();
