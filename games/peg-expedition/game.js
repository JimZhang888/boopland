(function () {
  'use strict';
  const E = window.PegExpedition, I = window.BooplandI18n;
  const $ = id => document.getElementById(id), t = (key, values) => I.t('peg.' + key, values);
  const canvas = $('board'), ctx = canvas.getContext('2d'), panel = $('panel'), overlay = $('overlay');
  const SAVE_KEY = 'boopland-peg-expedition-v1';
  const coverPath = './assets/marble-waystation.webp';
  const symbols = { stone: '●', needle: '✧', ward: '◇', bloom: '✿', comet: '★' };
  const colors = { stone: '#8ca387', needle: '#e3cb95', ward: '#b3c39d', bloom: '#debcb5', comet: '#b8ced7' };
  const pegColors = { normal: '#b4c398', crit: '#efc56c', refresh: '#acd0d7' };
  const mapArt = ['moss-post-valley', 'wind-letter-slope', 'star-box-summit'].map(loadArt);
  const castArt = loadArt('expedition-cast');
  const castCells = { traveler: 0, mossling: 1, inkwing: 2, bramble: 3, sentinel: 4, stag: 5, moth: 6, golem: 7 };
  const routePositions = [[109, 443], [217, 391], [124, 340], [239, 287], [144, 233], [220, 182], [162, 128], [262, 76]];
  let raw = null, canSave = true;
  try { raw = localStorage.getItem(SAVE_KEY); } catch (_) { canSave = false; }
  const loaded = E.restore(raw), corrupt = !!raw && !loaded;
  const freshSeed = () => Date.now().toString(36).toUpperCase();
  let state = loaded || E.newRun(freshSeed()), angle = .14, selected = 0, started = false, dialogKind = '', lastFocus = null, dialogData = null;
  let lastTime = 0, saveClock = 0, trail = [], lastShotTime = -1, dragging = false;
  function node(tag, text, className) { const el = document.createElement(tag); if (text != null) el.textContent = text; if (className) el.className = className; return el; }
  function button(text, fn, cls, disabled = false) { const el = node('button', text, cls); el.type = 'button'; el.disabled = disabled; el.addEventListener('click', fn); return el; }
  function save() {
    if (!started) return;
    try { localStorage.setItem(SAVE_KEY, E.serialize(state)); canSave = true; } catch (_) { canSave = false; }
    $('save-status').textContent = t(canSave ? 'saveOk' : 'saveUnavailable');
  }
  function perform(fn) { if (fn() === false) return; selected = Math.min(selected, Math.max(0, state.hand.length - 1)); save(); render(); }
  function orbDescription(o) { return t(o.type + 'Desc', { power: E.orbPower(o), cap: 6 + o.level }); }
  function statNodes(parent) {
    const grid = node('div', null, 'result-stats');
    for (const [key, n] of [['nodesStat', state.stats.nodes], ['winsStat', state.stats.wins], ['shotsStat', state.stats.shots], ['damageStat', state.stats.damage]]) grid.append(node('span', t(key, { n })));
    parent.append(grid);
  }
  function dialog(title, bodyFn, actions, kind, data) {
    lastFocus = document.activeElement; dialogKind = kind; dialogData = data;
    $('dialog-title').textContent = title; $('dialog-body').replaceChildren(); $('dialog-actions').replaceChildren();
    bodyFn($('dialog-body'));
    for (const action of actions) $('dialog-actions').append(button(action.text, action.fn, action.primary ? 'primary' : ''));
    const back = node('a', I.t('common.back')); back.href = I.withLanguage('../../games.html'); $('dialog-actions').append(back);
    overlay.hidden = false; document.querySelector('.game-shell').inert = true;
    requestAnimationFrame(() => $('dialog-actions').querySelector('button').focus());
  }
  function closeDialog() { overlay.hidden = true; dialogKind = ''; document.querySelector('.game-shell').inert = false; lastTime = 0; lastFocus?.focus?.(); }
  function begin() { started = true; closeDialog(); save(); render(); }
  function introduction(initial) {
    dialog(t('title'), body => {
      const cover = node('img', null, 'cover aim-example'); cover.src = './study.webp'; cover.alt = ''; body.append(cover);
      body.append(node('p', t(initial && loaded ? 'continueText' : 'subtitle')));
      if (initial && corrupt) body.append(node('p', t('corrupt'), 'notice'));
      const ul = node('ul'); for (let i = 1; i <= 5; i++) ul.append(node('li', t('intro' + i))); body.append(ul);
      body.append(node('p', t('duration')));
    }, [{ text: t(initial ? loaded ? 'resume' : 'start' : 'close'), fn: initial ? begin : closeDialog, primary: true }], initial ? 'intro' : 'help');
  }
  function pauseMenu() {
    if (!started) return;
    save(); dialog(t('paused'), body => { body.append(node('p', t('continueText'))); statNodes(body); body.append(node('p', t('seedLabel', { seed: state.seed }))); }, [
      { text: t('resume'), fn: closeDialog, primary: true }, { text: t('restart'), fn: restartConfirm }
    ], 'pause');
  }
  function startNew(same) { state = E.newRun(same ? state.seed : freshSeed()); selected = 0; angle = .14; trail = []; started = true; closeDialog(); save(); render(); }
  function restartConfirm() {
    dialog(t('restartTitle'), body => body.append(node('p', t('restartText'))), [
      { text: t('retry'), fn: () => startNew(true) }, { text: t('restart'), fn: () => startNew(false), primary: true }, { text: t('close'), fn: pauseMenu }
    ], 'restart');
  }
  function inventory() {
    dialog(t('inventory'), body => {
      body.append(node('h3', t('deck') + ' · ' + state.deck.length + '/8'));
      const list = node('div', null, 'inventory-list');
      for (const o of state.deck) {
        const item = node('div', null, 'inventory-item'), detail = node('div');
        detail.append(node('b', t(o.type) + ' · ' + t('level', { n: o.level })), node('small', orbDescription(o)));
        item.append(marbleToken(o.type), detail); list.append(item);
      }
      body.append(list);
      body.append(node('h3', t('relics')));
      if (!state.relics.length) body.append(node('p', t('noRelics')));
      for (const r of state.relics) { const item = node('div', null, 'inventory-item'); item.append(node('b', '✧ ' + t(r)), node('small', t(r + 'Desc'))); body.append(item); }
    }, [{ text: t('close'), fn: closeDialog, primary: true }], 'inventory');
  }
  function chooseOrbAction(mode, callback) {
    dialog(t(mode === 'remove' ? 'remove' : 'selectUpgrade'), body => {
      if (mode === 'remove') body.append(node('p', t('removeDesc')));
      const list = node('div', null, 'inventory-list');
      for (const orb of state.deck) {
        const b = button('', () => { if (callback(orb.id) !== false) { closeDialog(); save(); render(); } }, 'inventory-item', mode === 'upgrade' && orb.level === 3 || mode === 'remove' && state.deck.length <= 2);
        b.append(marbleToken(orb.type), node('span', t(orb.type) + ' · ' + t('level', { n: orb.level })));
        b.dataset.orbId = orb.id; list.append(b);
      } body.append(list);
    }, [{ text: t('close'), fn: closeDialog }], 'orbAction', { mode, callback });
  }
  function offer(type, isRelic, callback, cost) {
    dialog(t(type), body => {
      const description = node('p', isRelic ? t(type + 'Desc') : orbDescription({ type, level: 1 }));
      if (isRelic) body.append(description);
      else {
        const item = node('div', null, 'inventory-item');
        item.append(marbleToken(type), description); body.append(item);
      }
      if (cost) body.append(node('p', t('price', { name: t(type), n: cost })));
    }, [{ text: t('claim'), fn: () => { if (callback() !== false) { closeDialog(); save(); render(); } }, primary: true }, { text: t('close'), fn: closeDialog }], 'offer', { type, isRelic, callback, cost });
  }
  function endDialog() {
    const won = state.phase === 'won';
    dialog(t(state.phase), body => { const img = node('img', null, 'cover'); img.src = coverPath; img.alt = ''; body.append(img, node('p', t(won ? 'winText' : 'loseText'))); statNodes(body); }, [
      { text: t('restart'), fn: () => startNew(false), primary: true }, { text: t('retry'), fn: () => startNew(true) }, { text: t('close'), fn: closeDialog }
    ], 'end');
  }
  function choice(icon, name, desc, fn, disabled) {
    const b = button('', fn, 'choice', disabled), stamp = node('span', icon, 'choice-icon');
    stamp.setAttribute('aria-hidden', 'true'); b.append(stamp);
    const detail = node('span'); detail.append(node('strong', name)); if (desc) detail.append(node('small', desc)); b.append(detail); return b;
  }
  function renderStatus() {
    document.title = t('title') + ' · Boopland';
    $('hp').textContent = '♡ ' + state.hp + '/' + state.maxHp; $('hp').setAttribute('aria-label', t('health') + ' ' + state.hp + '/' + state.maxHp);
    $('gold').textContent = '✦ ' + state.gold; $('gold').setAttribute('aria-label', t('gold') + ' ' + state.gold);
    $('progress').textContent = t('progress', { act: state.act + 1, node: state.node + 1 }); $('phase').textContent = t(state.phase);
    $('seed-label').textContent = t('seedLabel', { seed: state.seed }); $('save-status').textContent = t(canSave ? 'saveOk' : 'saveUnavailable');
    $('inventory').title = t('inventory'); panel.setAttribute('aria-label', t(state.phase));
    const hud = $('enemy-hud'); hud.replaceChildren();
    const enemies = ['combat', 'shot', 'enemy'].includes(state.phase) ? state.enemies.filter(e => e.hp > 0) : [];
    hud.hidden = !enemies.length;
    for (const enemy of enemies) {
      const item = node('div', null, 'enemy-stat'), move = E.intent(enemy, state.act);
      item.append(node('b', t(enemy.type)), node('span', '♡ ' + enemy.hp + '/' + enemy.maxHp + (enemy.shield ? ' · ◇' + enemy.shield : '')), node('span', (move.kind === 'guard' ? '◇ ' : '⚔ ') + t(move.kind, { n: move.amount })));
      hud.append(item);
    }
  }
  function heading(title, hint) { panel.append(node('p', t('chapter' + state.act), 'chapter-label'), node('h2', title)); if (hint) panel.append(node('p', hint, 'map-tip')); }
  function renderPanel() {
    panel.replaceChildren(); panel.dataset.phase = state.phase;
    if (['combat', 'shot', 'enemy'].includes(state.phase)) {
      heading(t('turn', { n: state.turn + 1 }));
      const live = node('p', state.shot ? t('live', { hits: state.shot.hits, damage: E.shotDamage(state) }) : state.last ? t('live', { hits: state.last.hits, damage: state.last.damage }) : t('aimNote')); live.id = 'shot-live'; panel.append(live);
      const row = node('div', null, 'orb-row');
      state.hand.forEach((id, index) => {
        const orb = E.orbFor(state, id), b = button('', () => { selected = index; renderPanel(); draw(); }, 'orb' + (selected === index ? ' selected' : ''), state.phase !== 'combat');
        b.dataset.handIndex = index; b.setAttribute('aria-pressed', String(selected === index)); b.setAttribute('aria-label', t(orb.type) + ', ' + t('level', { n: orb.level }) + ', ' + orbDescription(orb));
        const marble = marbleToken(orb.type); b.append(marble, node('span', t(orb.type) + ' ' + t('level', { n: orb.level }))); row.append(b);
      }); panel.append(row);
      const selectedOrb = state.shot?.orb || E.orbFor(state, state.hand[selected]);
      panel.append(node('p', selectedOrb ? orbDescription(selectedOrb) : '', 'orb-desc'));
      const controls = node('div', null, 'aim-controls'), slider = node('input'); slider.type = 'range'; slider.min = '-112'; slider.max = '112'; slider.step = '1'; slider.value = String(Math.round(angle * 100)); slider.id = 'aim'; slider.setAttribute('aria-label', t('aim')); slider.disabled = state.phase !== 'combat'; slider.addEventListener('input', () => setAim(+slider.value / 100));
      const fire = button(t(state.phase === 'combat' ? 'fire' : state.phase), fireShot, 'primary', state.phase !== 'combat'); fire.id = 'fire'; controls.append(slider, fire); panel.append(controls);
      const legend = node('div', null, 'legend');
      for (const [kind, icon, key] of [['normal', '·', 'normal'], ['crit', '★', 'critical'], ['refresh', '↻', 'refresh']]) {
        const token = node('i', icon);
        token.style.setProperty('--token-color', pegColors[kind]);
        token.setAttribute('aria-hidden', 'true');
        const label = node('span'); label.append(token, t(key)); legend.append(label);
      }
      panel.append(legend);
      if (state.last) panel.append(node('p', t('last', { damage: state.last.damage, hurt: state.last.enemyDamage, block: state.last.blocked }), 'turn-note'));
      panel.append(node('p', t('intro3'), 'wide-only turn-note'));
      return;
    }
    if (state.phase === 'map') {
      heading(t('map'), t('routeNote')); const list = node('div', null, 'choices');
      E.routeOptions(state).forEach((r, i) => {
        const icon = { battle: '⚔', elite: '♜', rest: '⌂', shop: '✦', event: '✉', boss: '♜' }[r.kind];
        const desc = r.kind === 'elite' ? 'eliteDesc' : r.path + 'Desc'; const b = choice(icon, t(r.path), t(desc), () => perform(() => E.chooseRoute(state, i))); b.dataset.route = i; b.dataset.kind = r.kind; list.append(b);
      }); panel.append(list); panel.append(node('p', t('duration'), 'wide-only turn-note')); return;
    }
    if (state.phase === 'reward') {
      heading(t('reward'), t('rewardNote')); const list = node('div', null, 'choices reward');
      state.rewards.forEach((r, i) => {
        const icon = { upgrade: '↑', recruit: symbols[r.type], heal: '♡', relic: '✧', gold: '✦' }[r.kind];
        const name = r.kind === 'gold' ? t('gainGold', { n: 30 }) : t(r.kind);
        const desc = r.kind === 'upgrade' ? t('upgradeDesc') : r.kind === 'heal' ? t('healDesc', { n: 30 }) : r.kind === 'recruit' || r.kind === 'relic' ? t(r.type) : '';
        const b = choice(icon, name, desc, () => r.kind === 'upgrade' ? chooseOrbAction('upgrade', id => E.takeReward(state, i, id)) : ['relic', 'recruit'].includes(r.kind) ? offer(r.type, r.kind === 'relic', () => E.takeReward(state, i)) : perform(() => E.takeReward(state, i))); b.dataset.reward = i; b.dataset.kind = r.kind; list.append(b);
      }); panel.append(list); return;
    }
    if (state.phase === 'rest') {
      heading(t('camp'), t('campDesc')); const list = node('div', null, 'choices');
      list.append(choice('♡', t('heal'), t('healDesc', { n: 40 }), () => perform(() => E.rest(state, 0))), choice('↑', t('upgrade'), t('upgradeDesc'), () => chooseOrbAction('upgrade', id => E.rest(state, 1, id)), state.deck.every(o => o.level === 3))); panel.append(list); return;
    }
    if (state.phase === 'event') {
      const all = state.relics.length === E.RELICS.length;
      heading(t('event'), t(all ? 'allRelicsEvent' : 'eventText')); const list = node('div', null, 'choices');
      list.append(choice('✦', t('gainGold', { n: 30 }), '', () => perform(() => E.eventChoice(state, 0))), choice('✧', t(all ? 'tradeGold' : 'trade'), '', () => perform(() => E.eventChoice(state, 1)), state.hp <= 12)); panel.append(list); return;
    }
    if (state.phase === 'shop') {
      heading(t('shop')); const list = node('div', null, 'shop-grid');
      for (const kind of ['heal', 'upgrade', 'recruit', 'relic', 'remove']) {
        const name = kind === 'heal' ? t('healDesc', { n: 35 }) : kind === 'recruit' ? t(state.shop.type) : kind === 'relic' ? t(state.shop.relic || 'allRelics') : t(kind);
        const bought = state.shop.bought.includes(kind), disabled = bought || state.gold < E.PRICES[kind] || kind === 'upgrade' && state.deck.every(o => o.level === 3) || kind === 'heal' && state.hp === state.maxHp || kind === 'remove' && state.deck.length <= 2 || kind === 'recruit' && state.deck.length >= 8 || kind === 'relic' && !state.shop.relic;
        const b = button(bought ? name + ' · ' + t('bought') : t('price', { name, n: E.PRICES[kind] }), () => ['upgrade', 'remove'].includes(kind) ? chooseOrbAction(kind, id => E.buy(state, kind, id)) : ['relic', 'recruit'].includes(kind) ? offer(kind === 'relic' ? state.shop.relic : state.shop.type, kind === 'relic', () => E.buy(state, kind), E.PRICES[kind]) : perform(() => E.buy(state, kind)), '', disabled); b.dataset.buy = kind; list.append(b);
      } panel.append(list); const leave = button(t('leave'), () => perform(() => E.leaveShop(state)), 'primary'); leave.id = 'leave-shop'; panel.append(leave); return;
    }
    heading(t(state.phase), t(state.phase === 'won' ? 'winText' : 'loseText')); panel.append(button(t('restart'), () => startNew(false), 'primary'), button(t('retry'), () => startNew(true)));
  }
  function marbleToken(type) {
    const marble = node('span', symbols[type], 'marble');
    marble.style.setProperty('--token-color', colors[type]);
    marble.setAttribute('aria-hidden', 'true');
    return marble;
  }
  function render() { I.apply(); renderStatus(); renderPanel(); draw(); if (started && ['won', 'lost'].includes(state.phase) && overlay.hidden) endDialog(); }
  function fireShot() { if (!overlay.hidden || !started || state.phase !== 'combat') return; trail = []; lastShotTime = -1; perform(() => E.launch(state, angle, selected)); selected = 0; }
  function setAim(value) {
    angle = Math.max(-1.12, Math.min(1.12, value));
    $('aim').value = Math.round(angle * 100);
    draw();
  }
  function aimAt(event) {
    if (state.phase !== 'combat' || !overlay.hidden) return;
    const r = canvas.getBoundingClientRect(), x = (event.clientX - r.left) * 360 / r.width, y = (event.clientY - r.top) * 520 / r.height - 80;
    setAim(Math.atan2(x - 180, Math.max(25, y - 26)));
  }
  canvas.addEventListener('pointerdown', event => { if (state.phase !== 'combat') return; dragging = true; canvas.setPointerCapture(event.pointerId); aimAt(event); });
  canvas.addEventListener('pointermove', event => { if (dragging) aimAt(event); });
  canvas.addEventListener('pointerup', event => { if (dragging) aimAt(event); dragging = false; }); canvas.addEventListener('pointercancel', () => dragging = false);
  $('help').addEventListener('click', () => introduction(false)); $('pause').addEventListener('click', pauseMenu); $('inventory').addEventListener('click', inventory);
  document.addEventListener('keydown', e => {
    if (!overlay.hidden) {
      if (e.key === 'Escape' && started && dialogKind !== 'intro') { e.preventDefault(); closeDialog(); }
      if (e.key === 'Tab') { const items = [...overlay.querySelectorAll('button:not(:disabled),a')]; const first = items[0], last = items.at(-1); if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); } }
      return;
    }
    if (e.key === 'Escape' || e.key.toLowerCase() === 'p') { e.preventDefault(); pauseMenu(); return; }
    if (['ArrowLeft', 'ArrowRight'].includes(e.key) && state.phase === 'combat') { e.preventDefault(); setAim(angle + (e.key === 'ArrowRight' ? .035 : -.035)); }
    if (e.code === 'Space' && !['BUTTON', 'A'].includes(document.activeElement.tagName)) { e.preventDefault(); fireShot(); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && started && overlay.hidden) pauseMenu(); lastTime = 0; });
  window.addEventListener('pagehide', save);
  window.addEventListener('boopland:languagechange', () => {
    const mode = dialogKind, data = dialogData; render();
    if (mode === 'intro') introduction(true); else if (mode === 'help') introduction(false); else if (mode === 'inventory') inventory(); else if (mode === 'pause') pauseMenu(); else if (mode === 'restart') restartConfirm(); else if (mode === 'end') endDialog(); else if (mode === 'orbAction') chooseOrbAction(data.mode, data.callback); else if (mode === 'offer') offer(data.type, data.isRelic, data.callback, data.cost);
  });
  // The illustrated board shares its coordinates with pointer input and physics.
  function loadArt(filename) {
    const image = new Image();
    image.addEventListener('load', draw);
    image.src = './assets/' + filename + '.webp';
    return image;
  }

  function paint(shape, fill, stroke, width = 1) {
    if (fill) { ctx.fillStyle = fill; ctx.fill(shape); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(shape); }
  }

  function pencil(points, stroke, width = 1) {
    const shape = new Path2D();
    shape.moveTo(...points[0]);
    for (const point of points.slice(1)) shape.lineTo(...point);
    paint(shape, null, stroke, width);
  }

  function disc(x, y, r, fill, stroke, width) {
    const shape = new Path2D();
    shape.arc(x, y, r, 0, Math.PI * 2);
    paint(shape, fill, stroke, width);
  }

  function mark(value, x, y, size, color = '#434c3d') {
    ctx.fillStyle = color;
    ctx.font = '600 ' + size + 'px "Segoe UI", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(value, x, y);
  }

  function portrait(type, x, base, size, mirror = false) {
    if (!castArt.naturalWidth) return;
    const cell = castCells[type], side = castArt.naturalWidth / 4;
    ctx.save();
    ctx.translate(x, base - size);
    if (mirror) ctx.scale(-1, 1);
    ctx.drawImage(castArt, cell % 4 * side, Math.floor(cell / 4) * side, side, side, -size / 2, 0, size, size);
    ctx.restore();
  }

  function drawMap() {
    const image = mapArt[state.act];
    const page = new Path2D('M7 5 Q167 0 352 6 L356 511 Q170 521 5 514 Z');
    paint(page, '#efe5ce');
    if (image.naturalWidth) {
      ctx.save();
      ctx.clip(page);
      ctx.drawImage(image, 3, 1, 355, 518);
      ctx.restore();
    }
    paint(page, null, '#786d56', 1);
    const route = new Path2D(), walked = new Path2D();
    route.moveTo(...routePositions[0]);
    walked.moveTo(...routePositions[0]);
    for (let i = 1; i < routePositions.length; i++) {
      const [x, y] = routePositions[i - 1], [nextX, nextY] = routePositions[i];
      const mid = (y + nextY) / 2;
      route.bezierCurveTo(x + 8, mid, nextX - 8, mid, nextX, nextY);
      if (i <= state.node) walked.bezierCurveTo(x + 8, mid, nextX - 8, mid, nextX, nextY);
    }
    paint(route, null, '#fffbecce', 7);
    ctx.setLineDash([4, 5]);
    paint(route, null, '#625e49', 2);
    ctx.setLineDash([]);
    paint(walked, null, '#526442', 3);
    routePositions.forEach(([x, y], i) => {
      const current = i === state.node, passed = i < state.node, boss = i === 7;
      disc(x + 1.3, y + 2.5, 15, '#49422b38');
      if (current) disc(x, y, 22, '#fff8e4d9', '#9c7044', 1.3);
      disc(x, y, 15, current ? '#efd19a' : passed ? '#c7d4ad' : '#f9f3df', '#6f7054', 1.4);
      disc(x, y, 12, null, '#8a775b60', .65);
      mark(passed ? '✓' : boss ? '★' : String(i + 1), x, y + .5, 15);
    });
    const [x, y] = routePositions[state.node];
    const facesRight = x < 180;
    portrait('traveler', x + (facesRight ? -50 : 50), y + 23, 62, !facesRight);
  }

  const boardFrame = new Path2D('M5 4 Q174 0 355 4 L358 420 Q358 432 345 434 Q185 439 11 434 Q3 433 3 424 Z');
  const boardSheet = new Path2D('M13 13 Q194 9 347 13 L348 419 Q192 426 12 422 Z');
  const boardGrain = new Path2D();
  for (let i = 0; i < 64; i++) {
    const x = 16 + (i * 73) % 328, y = 18 + (i * 91) % 397;
    boardGrain.moveTo(x, y);
    boardGrain.lineTo(x + 1.7, y - .7);
  }

  function drawBoard() {
    paint(boardFrame, '#c59c6e', '#765333', 1.5);
    pencil([[6, 10], [98, 7], [223, 8], [351, 7]], '#f3dcb2', 1.2);
    pencil([[345, 428], [266, 431], [144, 432], [12, 429]], '#8067488c', 1.4);
    pencil([[6, 19], [7, 128], [6, 277], [7, 413]], '#825f3f70');
    pencil([[352, 22], [352, 152], [354, 292], [352, 406]], '#846a4c88');
    paint(boardSheet, '#fbf4e1', '#8e7757', 1.25);
    pencil([[16, 17], [122, 14], [266, 16], [344, 16], [345, 409]], '#c6ae8280');
    for (let i = 0; i < 8; i++) {
      const y = 63 + i * 43;
      pencil([[15, y], [106, y + .6], [241, y - .6], [345, y]], '#a4835732', .75);
      pencil([[18 + i * 4, y + 11], [28 + i * 4, y + 10.5]], '#b49a6740', .7);
    }
    paint(boardGrain, null, '#8e77571d', .7);
    for (const x of [9, 351]) for (const y of [10, 426]) {
      disc(x, y, 2.1, '#a58255', '#785f44', .7);
      pencil([[x - .9, y + .6], [x + .9, y - .6]], '#765a3d', .65);
    }
    paint(new Path2D('M166 20 Q180 11 194 20 M169 23 Q180 16 191 23'), null, '#a99161', 1.2);
    paint(new Path2D('M150 420 Q159 407 180 407 Q201 407 210 420'), '#e0c99b', '#ad9067', 1.05);
    mark('↓', 180, 416, 12, '#745e43');
  }

  function marble(x, y, r, type) {
    disc(x + 1, y + 1.7, r, '#68533740');
    disc(x, y, r, colors[type], '#515d49', 1.35);
    const shading = new Path2D();
    shading.moveTo(x - r * .68, y + r * .2);
    shading.quadraticCurveTo(x - r * .04, y + r * 1.2, x + r * .67, y + r * .25);
    paint(shading, null, '#525d4966', .85);
    disc(x - r * .35, y - r * .4, r * .21, '#fff9e8');
  }

  function drawPeg(peg) {
    const { x, y, type, active } = peg;
    if (!active) {
      disc(x, y, 2.1, '#b8a37a45', '#a4896160', .65);
      return;
    }
    const special = type !== 'normal', radius = special ? 9 : 6.6;
    disc(x + .9, y + 1.9, radius, '#765b3852');
    disc(x, y, radius, pegColors[type], '#606b50', 1.25);
    pencil([[x - 3, y - 2.1], [x - 1.8, y - 3.3], [x + .4, y - 3.9]], '#fff8e4c9', .85);
    if (special) mark(type === 'crit' ? '★' : '↻', x, y + .5, 13, type === 'crit' ? '#73512d' : '#345968');
    else disc(x + .9, y + .8, 1.25, '#637252');
  }

  function drawBattle() {
    const art = mapArt[state.act];
    ctx.fillStyle = '#e6e7d5';
    ctx.fillRect(0, 0, 360, 80);
    if (art.naturalWidth) {
      ctx.drawImage(art, 0, art.naturalHeight * .12, art.naturalWidth, art.naturalWidth * 2 / 9, 0, 0, 360, 80);
      ctx.fillStyle = '#fff6dd78';
      ctx.fillRect(0, 0, 360, 80);
    }
    paint(new Path2D('M0 65 Q46 69 82 63 Q115 60 158 68 Q248 74 288 63 Q329 56 360 65 V81 H0 Z'), '#e8dfc3', '#a0a185', 1.2);
    portrait('traveler', 66, 79, 81);
    const living = state.enemies.filter(enemy => enemy.hp > 0);
    for (const [i, enemy] of living.entries()) {
      const x = living.length === 1 ? 259 : 226 + 82 * i;
      portrait(enemy.type, x, 75, 79, enemy.type === 'inkwing' || enemy.type === 'stag');
    }

    ctx.save();
    ctx.translate(0, 80);
    drawBoard();
    for (const peg of state.pegs) drawPeg(peg);
    if (state.phase === 'combat') {
      let x = 180, y = 26, vx = Math.sin(angle) * 430, vy = Math.cos(angle) * 430;
      for (let i = 0; i < 30; i++) {
        const dt = .018;
        x += vx * dt; vy += 420 * dt; y += vy * dt;
        if (x < 10 || x > 350) vx *= -1;
        if (i % 2 === 0) disc(x, y, 2, '#647653', '#fff5df', .6);
        if (state.pegs.some(peg => peg.active && Math.hypot(peg.x - x, peg.y - y) < 15)) break;
      }
      marble(180, 26, 7.2, E.orbFor(state, state.hand[selected])?.type || 'stone');
    }
    if (state.shot) {
      const ball = state.shot;
      if (ball.time !== lastShotTime) {
        trail.push([ball.x, ball.y]);
        if (trail.length > 15) trail.shift();
        lastShotTime = ball.time;
      }
      if (trail.length > 1) pencil(trail, '#94743b55', 2.4);
      marble(ball.x, ball.y, 6.4, ball.orb.type);
      if (ball.crit) disc(ball.x, ball.y, 10, null, '#9f7034', 1);
    }
    ctx.restore();
  }

  function draw() {
    ctx.setTransform(canvas.width / 360, 0, 0, canvas.height / 520, 0, 0);
    ctx.clearRect(0, 0, 360, 520);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (['combat', 'shot', 'enemy', 'reward'].includes(state.phase) && state.pegs.length) drawBattle();
    else drawMap();
  }
  function resize() { const box = $('canvas-wrap').getBoundingClientRect(), scale = Math.min(box.width / 360, box.height / 520), dpr = Math.min(window.devicePixelRatio || 1, 2); canvas.style.width = Math.max(1, 360 * scale) + 'px'; canvas.style.height = Math.max(1, 520 * scale) + 'px'; canvas.width = Math.max(360, Math.round(360 * scale * dpr)); canvas.height = Math.max(520, Math.round(520 * scale * dpr)); draw(); }
  new ResizeObserver(resize).observe($('canvas-wrap'));
  function frame(now) {
    const dt = lastTime ? Math.min(.06, (now - lastTime) / 1000) : 0; lastTime = now;
    if (started && overlay.hidden && !document.hidden) {
      const oldPhase = state.phase; E.advance(state, dt); saveClock += dt;
      if (oldPhase !== state.phase) { save(); render(); }
      else if (state.shot) {
        $('shot-live').textContent = t('live', { hits: state.shot.hits, damage: E.shotDamage(state) }) + (state.shot.crit ? ' ★' : '');
        draw();
      }
      if (saveClock > .6) { if (['shot', 'enemy'].includes(state.phase)) save(); saveClock = 0; }
    }
    requestAnimationFrame(frame);
  }
  // Read-only inspection hook for browser verification and assistive integrations.
  window.PegGame = Object.freeze({ snapshot: () => E.clone(state), saveKey: SAVE_KEY });
  render(); introduction(true); resize(); requestAnimationFrame(frame);
})();
