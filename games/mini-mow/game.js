(() => {
  'use strict';
  const leafArt = typeof Image === 'function' ? new Image() : null;
  if (leafArt) leafArt.src = './piece.webp';
  const sprites = {};
  for (const [kind, file] of Object.entries({ slime:'sprout', runner:'hare', brute:'boulder', boss:'crown', apple:'apple' })) {
    const image = sprites[kind] = new Image();
    image.onload = () => {
      if (game.mode !== 'running') render();
    };
    image.src = './' + file + '.webp';
  }
  const $ = id => document.getElementById(id);
  const t = (key, values) => BooplandI18n.t('mow.' + key, values);
  const game = new MeadowGame(), canvas = $('game'), ctx = canvas.getContext('2d');
  const stage = $('stage'), overlay = $('overlay'), panel = $('panel');
  const TAU = Math.PI * 2, reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const runner = new MeadowRunner(ctx, reduced);
  const icons = { power:'maple', haste:'feather', leaf:'piece', seed:'seeds',
    pulse:'ripples', magnet:'magnet', boots:'boots', heart:'apple' };
  const keys = new Set();
  let width = 0, height = 0, scale = 1, last = 0, animation = 0, uiKey = '', helpOpen = false, helpWasRunning = false;
  let effects = [], toastUntil = 0, pointer = null, stick = { x: 0, y: 0 }, soundEnabled = false, audio = null, best = { time: 0, kills: 0 };
  try {
    const saved = JSON.parse(localStorage.getItem('boopland-mini-mow-best'));
    if (saved && Number.isFinite(saved.time) && Number.isFinite(saved.kills)) best = { time: Math.min(180, Math.max(0, saved.time)), kills: Math.max(0, saved.kills) };
    soundEnabled = localStorage.getItem('boopland-mini-mow-sound') === '1';
  } catch { /* The game also works with storage disabled. */ }
  const formatTime = seconds => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
  function node(tag, text, className) { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (className) e.className = className; return e; }
  function button(text, action, className = 'primary') { const e = node('button', text, className); e.addEventListener('click', action); return e; }
  function resetInput() { keys.clear(); pointer = null; stick = { x: 0, y: 0 }; $('joystick').hidden = true; }
  function activateAudio() {
    if (!soundEnabled) return;
    try { if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === 'suspended') audio.resume().catch(() => {}); } catch { /* Optional sound. */ }
  }
  function tone(frequency, duration = .09, volume = .035) {
    if (!soundEnabled || !audio || audio.state !== 'running') return;
    const oscillator = audio.createOscillator(), gain = audio.createGain(), now = audio.currentTime;
    oscillator.type = 'sine'; oscillator.frequency.setValueAtTime(frequency, now); oscillator.frequency.exponentialRampToValueAtTime(Math.max(80, frequency * .65), now + duration);
    gain.gain.setValueAtTime(volume, now); gain.gain.exponentialRampToValueAtTime(.001, now + duration);
    oscillator.connect(gain); gain.connect(audio.destination); oscillator.start(now); oscillator.stop(now + duration);
    oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
  }
  function refreshSound() { $('sound').setAttribute('aria-pressed', String(soundEnabled)); $('sound').setAttribute('aria-label', t(soundEnabled ? 'soundOn' : 'soundOff')); }
  function start() { helpOpen = false; resetInput(); effects = []; game.start(); runner.reset(); $('toast').hidden = true; activateAudio(); uiKey = ''; sync(); canvas.focus({ preventScroll: true }); }
  function togglePause() {
    if (helpOpen) { closeHelp(); return; }
    if (game.mode === 'running') game.pause(); else if (game.mode === 'paused') { game.resume(); activateAudio(); }
    resetInput(); sync();
  }
  function openHelp() { if (helpOpen) return; helpWasRunning = game.mode === 'running'; game.pause(); helpOpen = true; resetInput(); sync(); }
  function closeHelp() { helpOpen = false; if (helpWasRunning) game.resume(); sync(); }
  function saveBest() {
    best.time = Math.max(best.time, Math.floor(game.time)); best.kills = Math.max(best.kills, game.kills);
    try { localStorage.setItem('boopland-mini-mow-best', JSON.stringify(best)); } catch { /* Optional persistence. */ }
  }
  function renderPanel() {
    panel.replaceChildren(); panel.className = 'paper-card';
    const mode = helpOpen ? 'help' : game.mode;
    const title = node('h2'); title.id = 'panel-title';
    if (mode === 'ready') {
      const art = node('img', undefined, 'intro-art'); art.src = './mow.webp'; art.alt = ''; panel.append(art);
      panel.append(node('p', t('eyebrow'), 'eyebrow')); title.textContent = t('title'); panel.append(title, node('p', t('intro'), 'panel-copy'));
      panel.append(button(t('start') + '  →', start), node('p', t('startNote'), 'small-note'));
      panel.append(node('p', t('best', { time: formatTime(best.time), kills: best.kills }), 'best-line'));
    } else if (mode === 'help') {
      title.textContent = t('helpTitle'); panel.append(title, node('p', t('helpCopy'), 'help-lines'), button(t('close'), closeHelp));
    } else if (mode === 'paused') {
      title.textContent = t('paused'); panel.append(title, node('p', t('pauseCopy'), 'panel-copy'), button(t('resume') + '  →', togglePause), node('br'), button(t('restart'), start, 'secondary'));
    } else if (mode === 'upgrade') {
      panel.classList.add('wide'); title.textContent = t('upgradeTitle');
      panel.append(node('p', t('level', { n: game.level }), 'eyebrow'), title, node('p', t('upgradeCopy'), 'panel-copy'));
      const grid = node('div', undefined, 'upgrade-grid');
      for (const id of game.choices) {
        const choice = button('', () => { resetInput(); activateAudio(); game.choose(id); tone(620, .15); sync(); if (game.mode === 'running') canvas.focus({ preventScroll: true }); }, 'upgrade');
        const icon = node('img', undefined, 'upgrade-icon');
        icon.src = './' + icons[id] + '.webp';
        icon.alt = '';
        choice.append(icon, node('strong', t(id)), node('small', t(id + 'Desc'))); grid.append(choice);
      }
      panel.append(grid);
    } else if (mode === 'won' || mode === 'lost') {
      const mark = node('img', undefined, 'result-mark');
      mark.src = mode === 'won' ? './mow.webp' : './crown.webp';
      mark.alt = '';
      panel.append(mark);
      title.textContent = t(mode + 'Title');
      panel.append(title, node('p', t(mode + 'Copy'), 'panel-copy'));
      const stats = node('div', undefined, 'result-stats');
      for (const [label, value] of [['time', formatTime(game.time)], ['kills', game.kills], ['levelLabel', game.level]]) {
        const item = node('div'); item.append(node('strong', value), node('span', t(label))); stats.append(item);
      }
      panel.append(stats, button(t('again') + '  ↗', start), node('p', t('best', { time: formatTime(best.time), kills: best.kills }), 'best-line'));
    }
    if (mode !== 'running') panel.querySelector('button')?.focus({ preventScroll: true });
  }
  function sync(force = false) {
    const p = game.player;
    $('hp-fill').style.width = (p.hp / p.maxHp * 100) + '%'; $('hp-value').textContent = Math.ceil(p.hp);
    $('timer').textContent = formatTime(game.time); $('kills').textContent = game.kills;
    $('level').textContent = t('level', { n: game.level }); $('wave').textContent = t('wave', { n: game.wave });
    $('xp-fill').style.width = Math.min(100, game.xp / game.nextXP * 100) + '%';
    $('dash').disabled = game.mode !== 'running' || p.dashCooldown > 0 || helpOpen;
    $('dash-label').textContent = p.dashCooldown > 0 ? Math.ceil(p.dashCooldown) + 's' : t('dash');
    $('dash').setAttribute('aria-label', t(p.dashCooldown > 0 ? 'dashWait' : 'dashReady', { s: Math.ceil(p.dashCooldown) }));
    $('pause').disabled = !['running', 'paused'].includes(game.mode) || helpOpen;
    $('pause').setAttribute('aria-label', t(game.mode === 'paused' ? 'resume' : 'pause'));
    const key = (helpOpen ? 'help' : game.mode) + ':' + game.level;
    if (force || key !== uiKey) {
      $('pause').innerHTML = game.mode === 'paused' ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 4 11 8-11 8Z"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>';
      const before = uiKey; uiKey = key; overlay.hidden = !helpOpen && game.mode === 'running';
      if (!overlay.hidden) { resetInput(); renderPanel(); }
      else if (before) canvas.focus({ preventScroll: true });
    }
  }
  function toast(key, values, duration = 3) { $('toast').textContent = t(key, values); $('toast').hidden = false; toastUntil = game.time + duration; }
  function events() {
    let popped = false;
    for (const event of game.drainEvents()) {
      if (event.type === 'pop') {
        popped = true;
        for (let i = 0; i < (reduced ? 3 : 7); i++) {
          const a = Math.random() * TAU, speed = 20 + Math.random() * 65;
          if (effects.length < 220) effects.push({ kind: 'petal', x: event.x, y: event.y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, life: .5, max: .5, color: event.typeName === 'runner' ? '#b28d76' : '#8c9f73' });
        }
      }
      if (event.type === 'pulse') { effects.push({ kind: 'ring', ...event, life: .5, max: .5 }); tone(190, .19); }
      if (event.type === 'dash') { effects.push({ kind: 'dash', ...event, angle: Math.atan2(game.player.dy, game.player.dx), life: .35, max: .35 }); tone(360, .12); }
      if (event.type === 'hurt') { effects.push({ kind: 'hurt', ...event, life: .3, max: .3 }); tone(95, .16, .065); }
      if (event.type === 'wave') toast('waveToast', { n: event.wave });
      if (event.type === 'boss') toast('bossToast', {}, 5);
      if (event.type === 'bossDown') toast('bossDown');
      if (event.type === 'heal') { effects.push({ kind: 'heal', ...event, life: .8, max: .8 }); tone(720, .12); }
      if (event.type === 'level') tone(800, .2);
      if (event.type === 'won' || event.type === 'lost') { $('toast').hidden = true; saveBest(); tone(event.type === 'won' ? 650 : 160, .4); }
    }
    if (popped) tone(260, .055, .018);
  }

  // Canvas artwork is drawn in world units, with stable irregular contours and fine pencil strokes.
  const hash = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
  function ellipse(x, y, rx, ry, fill, stroke, rotation = 0) {
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rotation, 0, TAU); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.stroke(); }
  }
  function path(points, color, lineWidth = 1) {
    ctx.beginPath(); ctx.moveTo(...points[0]); for (let i = 1; i < points.length; i++) ctx.lineTo(...points[i]); ctx.strokeStyle = color; ctx.lineWidth = lineWidth; ctx.stroke(); ctx.lineWidth = 1;
  }
  function leaf(x, y, a, size = 14, color = '#8da475') {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(-size, 0); ctx.quadraticCurveTo(-2, -size * .82, size, 0); ctx.quadraticCurveTo(2, size * .7, -size, 0); ctx.fillStyle = color; ctx.fill(); ctx.strokeStyle = '#5e7551'; ctx.stroke(); path([[-size + 3, 0], [size - 2, 0]], '#5e7551'); ctx.restore();
  }
  // These world-anchored grass marks show movement while the runner stays centered.
  let meadow;
  function meadowPattern() {
    const tile = document.createElement('canvas');
    const size = tile.width = tile.height = 896;
    const brush = tile.getContext('2d');
    brush.fillStyle = '#e6ebcb';
    brush.fillRect(0, 0, size, size);
    brush.strokeStyle = '#8aa06966';
    brush.lineCap = 'round';
    const mark = new Path2D('M-6 -6L-2 0M0 -8L1 -1M6 -5L4 -1');
    for (let i = 0; i < 64; i++) {
      const x = (i % 8 + .2 + .6*hash(i,31))*size/8;
      const y = (Math.floor(i/8) + .2 + .6*hash(i,65))*size/8;
      brush.setTransform(1,0,0,1,x,y);
      brush.rotate(hash(i,5) - .5);
      brush.stroke(mark);
    }
    return ctx.createPattern(tile,'repeat');
  }
  function scenery() {
    const p = game.player;
    ctx.save(); ctx.translate(width / 2 - p.x * scale, height / 2 - p.y * scale); ctx.scale(scale, scale);
    meadow ||= meadowPattern();
    ctx.fillStyle = meadow;
    ctx.fillRect(p.x - width / scale / 2 - 1, p.y - height / scale / 2 - 1, width / scale + 2, height / scale + 2);

    ctx.strokeStyle = '#a5b58c'; ctx.lineWidth = 2; ctx.setLineDash([6, 9]); ctx.strokeRect(42, 42, 2316, 1916); ctx.setLineDash([]); ctx.lineWidth = 1;
  }
  function drawEnemy(e, time) {
    const bob = reduced ? 0 : Math.sin(time * 6 + e.phase) * 1.7, r = e.r;
    ctx.save(); ctx.translate(e.x, e.y + bob);
    ellipse(0, r * .68 - bob, r * .87, r * .24, '#65774c34');
    const sprite = sprites[e.type];
    if (sprite?.naturalWidth) {
      const h = r * (e.type === 'runner' ? 2.65 : e.type === 'boss' ? 2.34 : 2.15);
      const w = h * sprite.naturalWidth / sprite.naturalHeight;
      ctx.save();
      if (e.type === 'runner' && e.x > game.player.x) ctx.scale(-1, 1);
      if (e.flash > 0) {
        ellipse(0, 0, r, r, '#fff6ce');
        ctx.globalAlpha = .48;
      }
      ctx.drawImage(sprite, -w/2, r*.85-h, w, h);
      ctx.restore();
    } else {
      ellipse(0, 0, r, r*.85, '#bbc98d', '#617454');
      ellipse(-r*.32, 0, 1.5, 2, '#4d5943');
      ellipse(r*.32, 0, 1.5, 2, '#4d5943');
    }
    if (e.type === 'boss' || (e.type === 'brute' && e.hp < e.maxHp)) {
      const top = -1.5 * r - 8;
      ctx.fillStyle = '#fff9db'; ctx.fillRect(-r-1, top-1, r*2+2, 6);
      ctx.fillStyle = '#905479'; ctx.fillRect(-r, top, r*2*e.hp/e.maxHp, 4);
    }
    ctx.restore();
  }
  function render() {
    ctx.setTransform(Math.min(devicePixelRatio || 1, 2), 0, 0, Math.min(devicePixelRatio || 1, 2), 0, 0);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; scenery();
    const p = game.player, time = game.mode === 'ready' ? 0 : game.time;
    // A pale clearing and a broken trail separate the runner from the grass.
    const glow = ctx.createRadialGradient(p.x,p.y,8,p.x,p.y,53);
    glow.addColorStop(0,'#fffadaaf'); glow.addColorStop(1,'#fffada00');
    ctx.fillStyle=glow;
    ctx.fillRect(p.x-56,p.y-56,112,112);
    for (const d of game.drops) {
      if (Math.abs(d.x - p.x) > width / scale / 2 + 20 || Math.abs(d.y - p.y) > height / scale / 2 + 20) continue;
      if (d.type === 'heal') {
        if (sprites.apple.naturalWidth) ctx.drawImage(sprites.apple, d.x-9, d.y-11, 18, 20);
        else ellipse(d.x, d.y, 6, 6, '#c78d7c', '#8f6657');
      }
      else { ellipse(d.x, d.y, 8, 8, '#fffadbc2'); ctx.beginPath(); ctx.moveTo(d.x, d.y - 5); ctx.lineTo(d.x + 4, d.y); ctx.lineTo(d.x, d.y + 6); ctx.lineTo(d.x - 4, d.y); ctx.closePath(); ctx.fillStyle = d.value > 3 ? '#53938b' : '#80a855'; ctx.fill(); ctx.strokeStyle = '#6c8861'; ctx.stroke(); }
    }
    if (game.mode === 'ready') {
      for (const [x, y, type, r] of [[-280,-90,'slime',16],[285,100,'slime',14],[-195,150,'runner',12],[220,-160,'brute',22],[-350,-210,'slime',13],[340,-45,'runner',12]]) drawEnemy({ x:p.x+x, y:p.y+y, type, r, phase:x, hp:1,maxHp:1,flash:0 }, 0);
    }
    for (const e of game.enemies) {
      if (Math.abs(e.x - p.x) > width / scale / 2 + 70 || Math.abs(e.y - p.y) > height / scale / 2 + 70) continue;
      drawEnemy(e, time);
    }
    for (const shot of game.shots) {
      path([[shot.x - shot.vx * .025, shot.y - shot.vy * .025], [shot.x, shot.y]], '#c3b481', 2);
      ellipse(shot.x, shot.y, 5, 2.8, '#e3cc88', '#8d875b', Math.atan2(shot.vy, shot.vx));
    }
    ctx.strokeStyle = '#596a38b0'; ctx.setLineDash([2, 5]); ctx.beginPath(); ctx.arc(p.x, p.y, 58, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
    runner.draw(p, time);
    for (let i = 0; i < p.leaves; i++) {
      const a = time * 2.8 * p.haste + i * TAU / p.leaves;
      const x = p.x + Math.cos(a) * 58, y = p.y + Math.sin(a) * 58;
      if (leafArt?.naturalWidth) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(p.x,p.y,58,a-.68,a-.05);
        ctx.strokeStyle='#fffbd1dd'; ctx.lineWidth=3; ctx.stroke();
        ctx.translate(x, y);
        ctx.rotate(a + 2.45);
        ctx.drawImage(leafArt, -20, -20, 40, 40);
        ctx.restore();
      } else {
        leaf(x, y, a + Math.PI / 2, 15, '#9cb77e');
      }
    }
    for (const effect of effects) {
      ctx.save(); ctx.globalAlpha = effect.life / effect.max;
      if (effect.kind === 'petal') leaf(effect.x, effect.y, effect.life * 3, 3, effect.color);
      if (effect.kind === 'ring') { ctx.strokeStyle = '#9ba970'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(effect.x, effect.y, effect.radius * (1 - effect.life / effect.max), 0, TAU); ctx.stroke(); }
      if (effect.kind === 'hurt') { ctx.strokeStyle = '#bc7c6a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(effect.x, effect.y, 25 + (1 - effect.life / effect.max) * 20, 0, TAU); ctx.stroke(); }
      if (effect.kind === 'dash') {
        ctx.translate(effect.x, effect.y); ctx.rotate(effect.angle);
        for (let i = -1; i <= 1; i++) path([[-18, i * 9], [16, i * 9]], '#b6c49a', 2);
      }
      if (effect.kind === 'heal') { path([[effect.x - 5, effect.y - 30], [effect.x + 5, effect.y - 30]], '#708d68', 3); path([[effect.x, effect.y - 35], [effect.x, effect.y - 25]], '#708d68', 3); }
      ctx.restore();
    }
    ctx.restore();
  }
  function resize() { const box = stage.getBoundingClientRect(); width = box.width - 2; height = box.height - 2; const ratio = Math.min(devicePixelRatio || 1, 2); canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio); scale = Math.max(.58, Math.min(width / 870, height / 570, 1.35)); render(); }
  function frame(now) {
    animation = 0;
    const dt = Math.min((now - (last || now)) / 1000, .05); last = now;
    if (game.mode === 'running') {
      const x = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
      const y = (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) - (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0);
      const p = game.player, oldX = p.x, oldY = p.y;
      game.step(dt, { x: x || stick.x, y: y || stick.y });
      runner.update(dt, p, p.x - oldX, p.y - oldY);
      events();
      for (const e of effects) { e.life -= dt; if (e.kind === 'petal') { e.x += e.vx * dt; e.y += e.vy * dt; } }
      effects = effects.filter(e => e.life > 0);
      if (game.time > toastUntil) $('toast').hidden = true;
    }
    sync(); render(); animation = requestAnimationFrame(frame);
  }
  const controlCodes = ['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'];
  window.addEventListener('keydown', e => {
    if (e.code === 'Escape' || e.code === 'KeyP') { if (!e.repeat) { e.preventDefault(); togglePause(); } return; }
    if (e.target.closest('button,a') && (e.code === 'Space' || e.code === 'Enter')) return;
    if (game.mode !== 'running' || helpOpen || !controlCodes.includes(e.code)) return;
    e.preventDefault(); activateAudio(); if (e.code === 'Space') { if (!e.repeat) game.dash(); } else keys.add(e.code);
  });
  window.addEventListener('keyup', e => keys.delete(e.code));
  function updateStick(e) {
    if (!pointer || e.pointerId !== pointer.id) return;
    const dx = e.clientX - pointer.x, dy = e.clientY - pointer.y, length = Math.hypot(dx, dy), distance = Math.min(34, length);
    stick = length < 4 ? { x: 0, y: 0 } : { x: dx / length * distance / 34, y: dy / length * distance / 34 };
    $('joystick').firstElementChild.style.transform = `translate(${stick.x * 28}px,${stick.y * 28}px)`;
  }
  canvas.addEventListener('pointerdown', e => {
    if (game.mode !== 'running' || pointer || e.button !== 0) return;
    e.preventDefault(); canvas.focus({ preventScroll: true }); canvas.setPointerCapture(e.pointerId);
    pointer = { id: e.pointerId, x: e.clientX, y: e.clientY }; const rect = stage.getBoundingClientRect();
    $('joystick').style.left = (e.clientX - rect.left - 45) + 'px'; $('joystick').style.top = (e.clientY - rect.top - 45) + 'px'; $('joystick').hidden = false;
    $('joystick').firstElementChild.style.transform = ''; activateAudio();
  });
  canvas.addEventListener('pointermove', updateStick);
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(event, e => { if (pointer?.id === e.pointerId) resetInput(); });
  $('dash').addEventListener('click', () => { activateAudio(); game.dash(); canvas.focus({ preventScroll: true }); });
  $('pause').addEventListener('click', togglePause); $('help').addEventListener('click', openHelp);
  $('sound').addEventListener('click', () => { soundEnabled = !soundEnabled; try { localStorage.setItem('boopland-mini-mow-sound', soundEnabled ? '1' : '0'); } catch {} activateAudio(); refreshSound(); tone(500); });
  function suspend() { game.pause(); resetInput(); sync(); if (audio?.state === 'running') audio.suspend().catch(() => {}); }
  window.addEventListener('blur', suspend);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { suspend(); cancelAnimationFrame(animation); animation = 0; }
    else { last = 0; if (!animation) animation = requestAnimationFrame(frame); }
  });
  window.addEventListener('pagehide', () => { suspend(); cancelAnimationFrame(animation); animation = 0; });
  window.addEventListener('pageshow', () => { last = 0; if (!animation && !document.hidden) animation = requestAnimationFrame(frame); });
  window.addEventListener('boopland:languagechange', () => { refreshSound(); $('toast').hidden = true; sync(true); });
  new ResizeObserver(resize).observe(stage);
  refreshSound(); sync(true); resize(); if (!document.hidden) animation = requestAnimationFrame(frame);
})();
