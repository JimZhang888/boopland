(function () {
  'use strict';
  const E = window.PegExpedition, I = window.BooplandI18n;
  const $ = id => document.getElementById(id), t = (key, values) => I.t('peg.' + key, values);
  const canvas = $('board'), ctx = canvas.getContext('2d'), panel = $('panel'), overlay = $('overlay');
  const SAVE_KEY = 'boopland-peg-expedition-v1';
  const coverPath = './assets/marble-waystation.webp';
  const symbols = { stone: '●', needle: '✧', ward: '◇', bloom: '✿', comet: '★' };
  const colors = { stone: '#c9d2c2', needle: '#d7c999', ward: '#aebea0', bloom: '#d9b6b2', comet: '#b1c5d1' };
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
      const cover = node('img', null, 'cover'); cover.src = coverPath; cover.alt = ''; body.append(cover);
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
      for (const o of state.deck) { const item = node('div', null, 'inventory-item'); item.append(node('b', symbols[o.type] + ' ' + t(o.type) + ' · ' + t('level', { n: o.level })), node('small', orbDescription(o))); list.append(item); } body.append(list);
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
        const b = button(symbols[orb.type] + ' ' + t(orb.type) + ' · ' + t('level', { n: orb.level }), () => { if (callback(orb.id) !== false) { closeDialog(); save(); render(); } }, 'choice', mode === 'upgrade' && orb.level === 3 || mode === 'remove' && state.deck.length <= 2);
        b.dataset.orbId = orb.id; list.append(b);
      } body.append(list);
    }, [{ text: t('close'), fn: closeDialog }], 'orbAction', { mode, callback });
  }
  function offer(type, isRelic, callback, cost) {
    dialog(t(type), body => {
      body.append(node('p', isRelic ? t(type + 'Desc') : orbDescription({ type, level: 1 })));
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
    const b = button('', fn, 'choice', disabled); b.append(node('span', icon, 'choice-icon'));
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
  function heading(title, hint) { panel.append(node('p', t('chapter' + state.act), 'eyebrow'), node('h2', title)); if (hint) panel.append(node('p', hint, 'map-tip')); }
  function renderPanel() {
    panel.replaceChildren(); panel.dataset.phase = state.phase;
    if (['combat', 'shot', 'enemy'].includes(state.phase)) {
      heading(t('turn', { n: state.turn + 1 }));
      const live = node('p', state.shot ? t('live', { hits: state.shot.hits, damage: E.shotDamage(state) }) : state.last ? t('live', { hits: state.last.hits, damage: state.last.damage }) : t('aimNote')); live.id = 'shot-live'; panel.append(live);
      const row = node('div', null, 'orb-row');
      state.hand.forEach((id, index) => {
        const orb = E.orbFor(state, id), b = button('', () => { selected = index; renderPanel(); }, 'orb' + (selected === index ? ' selected' : ''), state.phase !== 'combat');
        b.dataset.handIndex = index; b.setAttribute('aria-pressed', String(selected === index)); b.setAttribute('aria-label', t(orb.type) + ', ' + t('level', { n: orb.level }) + ', ' + orbDescription(orb));
        const marble = node('span', symbols[orb.type], 'marble'); marble.style.background = colors[orb.type]; b.append(marble, node('span', t(orb.type) + ' ' + t('level', { n: orb.level }))); row.append(b);
      }); panel.append(row);
      const selectedOrb = state.shot?.orb || E.orbFor(state, state.hand[selected]);
      panel.append(node('p', selectedOrb ? orbDescription(selectedOrb) : '', 'orb-desc'));
      const controls = node('div', null, 'aim-controls'), slider = node('input'); slider.type = 'range'; slider.min = '-112'; slider.max = '112'; slider.step = '1'; slider.value = String(Math.round(angle * 100)); slider.id = 'aim'; slider.setAttribute('aria-label', t('aim')); slider.disabled = state.phase !== 'combat'; slider.addEventListener('input', () => angle = +slider.value / 100);
      const fire = button(t(state.phase === 'combat' ? 'fire' : state.phase), fireShot, 'primary', state.phase !== 'combat'); fire.id = 'fire'; controls.append(slider, fire); panel.append(controls);
      const legend = node('div', null, 'legend'); for (const [icon, key] of [['●', 'normal'], ['★', 'critical'], ['↻', 'refresh']]) legend.append(node('span', icon + ' ' + t(key))); panel.append(legend);
      if (state.last) panel.append(node('p', t('last', { damage: state.last.damage, hurt: state.last.enemyDamage, block: state.last.blocked }), 'turn-note'));
      panel.append(node('p', t('intro3'), 'wide-only turn-note'));
      return;
    }
    if (state.phase === 'map') {
      heading(t('map'), t('routeNote')); const list = node('div', null, 'choices');
      E.routeOptions(state).forEach((r, i) => {
        const icon = { battle: '⚔', elite: '♜', rest: '⌂', shop: '✦', event: '✉', boss: '♜' }[r.kind];
        const desc = r.kind === 'elite' ? 'eliteDesc' : r.path + 'Desc'; const b = choice(icon, t(r.path), t(desc), () => perform(() => E.chooseRoute(state, i))); b.dataset.route = i; list.append(b);
      }); panel.append(list); panel.append(node('p', t('duration'), 'wide-only turn-note')); return;
    }
    if (state.phase === 'reward') {
      heading(t('reward'), t('rewardNote')); const list = node('div', null, 'choices reward');
      state.rewards.forEach((r, i) => {
        const icon = { upgrade: '↑', recruit: symbols[r.type], heal: '♡', relic: '✧', gold: '✦' }[r.kind];
        const name = r.kind === 'gold' ? t('gainGold', { n: 30 }) : t(r.kind);
        const desc = r.kind === 'upgrade' ? t('upgradeDesc') : r.kind === 'heal' ? t('healDesc', { n: 30 }) : r.kind === 'recruit' || r.kind === 'relic' ? t(r.type) : '';
        const b = choice(icon, name, desc, () => r.kind === 'upgrade' ? chooseOrbAction('upgrade', id => E.takeReward(state, i, id)) : ['relic', 'recruit'].includes(r.kind) ? offer(r.type, r.kind === 'relic', () => E.takeReward(state, i)) : perform(() => E.takeReward(state, i))); b.dataset.reward = i; list.append(b);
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
  function render() { I.apply(); renderStatus(); renderPanel(); draw(); if (started && ['won', 'lost'].includes(state.phase) && overlay.hidden) endDialog(); }
  function fireShot() { if (!overlay.hidden || !started || state.phase !== 'combat') return; trail = []; lastShotTime = -1; perform(() => E.launch(state, angle, selected)); selected = 0; }
  function aimAt(event) {
    if (state.phase !== 'combat' || !overlay.hidden) return;
    const r = canvas.getBoundingClientRect(), x = (event.clientX - r.left) * 360 / r.width, y = (event.clientY - r.top) * 520 / r.height - 80;
    angle = Math.max(-1.12, Math.min(1.12, Math.atan2(x - 180, Math.max(25, y - 26)))); if ($('aim')) $('aim').value = Math.round(angle * 100);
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
    if (['ArrowLeft', 'ArrowRight'].includes(e.key) && state.phase === 'combat') { e.preventDefault(); angle = Math.max(-1.12, Math.min(1.12, angle + (e.key === 'ArrowRight' ? .035 : -.035))); if ($('aim')) $('aim').value = Math.round(angle * 100); }
    if (e.code === 'Space' && !['BUTTON', 'A'].includes(document.activeElement.tagName)) { e.preventDefault(); fireShot(); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && started && overlay.hidden) pauseMenu(); lastTime = 0; });
  window.addEventListener('pagehide', save);
  window.addEventListener('boopland:languagechange', () => {
    const mode = dialogKind, data = dialogData; render();
    if (mode === 'intro') introduction(true); else if (mode === 'help') introduction(false); else if (mode === 'inventory') inventory(); else if (mode === 'pause') pauseMenu(); else if (mode === 'restart') restartConfirm(); else if (mode === 'end') endDialog(); else if (mode === 'orbAction') chooseOrbAction(data.mode, data.callback); else if (mode === 'offer') offer(data.type, data.isRelic, data.callback, data.cost);
  });
  // Canvas art uses the same 360 × 520 coordinates on every screen.
  function path(points, fill, stroke = '#68745f', width = 1.4, close = true) { ctx.beginPath(); points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); if (close) ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); } }
  function circle(x, y, r, fill, stroke = '#68745f', width = 1.2) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); } }
  function line(points, color = '#8c967f', width = 1) { path(points, null, color, width, false); }
  function text(str, x, y, size = 12, align = 'center', color = '#424c40') { ctx.fillStyle = color; ctx.font = `500 ${size}px "Segoe UI","Microsoft YaHei",sans-serif`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(str, x, y); }
  function paper() {
    ctx.fillStyle = '#f8f5e9'; ctx.fillRect(0, 0, 360, 520);
    ctx.strokeStyle = '#968b6b0c'; ctx.lineWidth = .6; for (let y = 7; y < 520; y += 7) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(360, y + 1.5); ctx.stroke(); }
    for (let i = 0; i < 130; i++) { const x = (i * 73 + 13) % 360, y = (i * 47 + 9) % 520; line([[x, y], [x + 2, y - 1]], '#8a806414', .6); }
  }
  function sprig(x, y, scale = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale); line([[0, 0], [0, -28]], '#819476'); path([[0, -10], [-9, -17], [-6, -22], [0, -16]], '#bbc8a8'); path([[0, -18], [8, -27], [10, -20], [0, -13]], '#b3c3a4'); ctx.restore(); }
  function traveler(x, y, scale = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
    ctx.fillStyle = '#87917420'; ctx.beginPath(); ctx.ellipse(0, 34, 27, 5, 0, 0, Math.PI * 2); ctx.fill();
    line([[-7, 19], [-9, 32], [-16, 33]], '#596550', 3); line([[6, 19], [10, 31], [16, 32]], '#596550', 3);
    path([[-13, -2], [12, -3], [17, 23], [-18, 22]], '#d2af7e', '#756249', 1.7);
    circle(0, -12, 10, '#ead2af');
    path([[-10, -8], [-12, -16], [-7, -22], [3, -23], [9, -18], [6, -15], [1, -17], [-4, -13], [-7, -13], [-7, -8]], '#876c52', '#655644');
    line([[-9, -17], [-5, -19], [2, -20]], '#b29675', .9);
    circle(5, -11, 1.1, '#424c40', null);line([[4, -6], [7, -7]], '#7b5d4e', 1);
    path([[-10, -2], [0, -3], [8, -5], [11, 1], [4, 3], [5, 11], [-1, 10], [-3, 4], [-10, 3]], '#9db6c3', '#596f73');
    line([[-10, 3], [12, 20]], '#806d52', 2); path([[7, 7], [24, 9], [23, 23], [8, 22]], '#c8a57c'); line([[9, 10], [16, 16], [23, 11]], '#806d52');
    line([[-13, 3], [-23, 11]], '#68745f', 3); circle(-25, 8, 5, '#e7cf91'); ctx.restore();
  }
  function creature(type, x, y, scale = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale); ctx.lineJoin = 'round';
    if (type === 'mossling' || type === 'bramble') {
      path([[-24, 12], [-28, 0], [-23, -13], [-16, -24], [-4, -27], [5, -31], [15, -22], [25, -16], [29, 0], [23, 15]], type === 'bramble' ? '#c5b8a0' : '#b0c09e');
      for (let i = 0; i < 4; i++) sprig(-18 + i * 12, -19, .45);
      line([[-17, 14], [-20, 20], [-11, 20]]); line([[12, 14], [18, 20], [24, 20]]);
    } else if (type === 'inkwing' || type === 'moth') {
      path([[-3, -10], [-32, -30], [-44, -18], [-28, 7], [-8, 10]], '#b4c5ca'); path([[3, -10], [32, -30], [44, -18], [28, 7], [8, 10]], '#d3d0b8');
      line([[-7, -6], [-32, -20], [-27, 2]], '#7a8d91'); line([[7, -6], [32, -20], [27, 2]], '#8f9479'); circle(0, -2, 12, '#a7b7b6'); line([[-5, -11], [-8, -24], [-13, -28]]); line([[5, -11], [8, -24], [13, -28]]);
    } else if (type === 'stag') {
      path([[-18, 13], [-23, -11], [-13, -25], [13, -25], [25, -10], [18, 13]], '#c9bb95');
      for (const d of [-1, 1]) { line([[d * 12, -22], [d * 23, -39], [d * 20, -53]], '#7e8863', 3); line([[d * 23, -37], [d * 35, -45], [d * 36, -54]], '#7e8863', 2); sprig(d * 21, -38, .55); }
      path([[-19, -18], [-32, -26], [-29, -13]], '#b3c2a1'); path([[19, -18], [32, -26], [29, -13]], '#b3c2a1');
    } else {
      path([[-24, -28], [23, -27], [27, 15], [-26, 17]], type === 'golem' ? '#b9c3b9' : '#d4c9ad');
      path([[-19, -21], [19, -20], [16, 8], [-18, 9]], '#e9e1c7'); line([[-17, -19], [0, -4], [17, -19]]); line([[-23, -2], [-34, 9], [-31, 18]], '#78836a', 4); line([[24, -2], [33, 9], [31, 18]], '#78836a', 4);
      line([[-13, 17], [-14, 24]], '#78836a', 4); line([[13, 17], [14, 24]], '#78836a', 4);
      if (type === 'golem') { circle(0, -35, 10, '#dec88a'); text('✧', 0, -35, 17); }
    }
    circle(-7, -7, 1.8, '#4d5948', null); circle(7, -7, 1.8, '#4d5948', null); line([[-3, 2], [0, 4], [4, 1]], '#65735c'); ctx.restore();
  }
  function scenery() {
    path([[0, 169], [42, 111], [71, 138], [123, 60], [172, 122], [209, 76], [263, 124], [310, 70], [360, 127], [360, 520], [0, 520]], ['#e0e6d5', '#dfe5e2', '#dde0e5'][state.act], '#b5c0a8');
    path([[0, 262], [57, 210], [119, 244], [168, 184], [233, 231], [289, 177], [360, 241], [360, 520], [0, 520]], ['#cedbbf', '#d4dfcf', '#d1d8d6'][state.act], '#bbc8ac');
    path([[0, 369], [73, 310], [147, 358], [230, 299], [298, 326], [360, 290], [360, 520], [0, 520]], '#e0dfc4', '#bbc4a5');
    for (let i = 0; i < 12; i++) sprig(15 + (i * 63) % 330, 190 + (i * 37) % 306, .5 + i % 3 * .2);
    circle(313, 42, 19, '#e8d39a', null); line([[20, 46], [67, 44], [81, 46]], '#b5bca9'); line([[241, 31], [268, 30]], '#b5bca9');
  }
  function drawMap() {
    scenery();
    const positions = [[80, 441], [237, 388], [110, 335], [250, 281], [105, 230], [239, 178], [111, 121], [234, 66]];
    ctx.setLineDash([5, 5]); line(positions, '#9b9f85', 2.5); ctx.setLineDash([]);
    if (state.node > 0) line(positions.slice(0, state.node + 1), '#738969', 3);
    positions.forEach(([x, y], i) => {
      if (i === state.node) circle(x, y, 25, '#fffdf0', '#a28c5e', 2);
      circle(x, y, i === 7 ? 19 : 16, i < state.node ? '#a6b996' : '#f3efda', '#7e8c6e', 1.5);
      text(i < state.node ? '✓' : i === 7 ? '★' : String(i + 1), x, y, 16);
      if (i === 2) { line([[x + 23, y + 7], [x + 35, y - 13], [x + 48, y + 7]], '#8c977a', 1.3); }
      if (i === 4) { path([[x - 48, y - 12], [x - 25, y - 12], [x - 25, y + 3], [x - 48, y + 3]], '#f5e4bc'); line([[x - 48, y - 12], [x - 36, y - 2], [x - 25, y - 12]]); }
    });
    traveler(40, 460, .9);
    path([[208, 471], [244, 412], [289, 469]], '#b9c4a5', '#748363'); path([[245, 414], [277, 473], [315, 471], [282, 414]], '#d2c7a4'); line([[246, 434], [231, 471], [265, 471]], '#748363');
    line([[325, 420], [325, 475]], '#7a8065', 2); path([[317, 426], [334, 426], [332, 442], [319, 442]], '#e2ce99');
    text(t('chapter' + state.act), 180, 505, 14);
  }
  function drawBattle() {
    const living = state.enemies.filter(e => e.hp > 0);
    path([[0, 64], [58, 54], [110, 65], [182, 53], [254, 61], [308, 49], [360, 61], [360, 79], [0, 79]], '#dae2cd', '#b8c4a6');
    traveler(38, 43, .63);
    const enemyXs = living.length > 1 ? [209, 302] : [260];
    living.forEach((e, i) => {
      const x = enemyXs[i]; creature(e.type, x, 37, ['stag', 'moth', 'golem'].includes(e.type) ? .57 : .66);
      const move = E.intent(e, state.act); text((move.kind === 'guard' ? '◇ ' : '⚔ ') + move.amount, x - 46, 21, 12, 'center');
      text(t(e.type), x, 8, 9);
      ctx.fillStyle = '#d1d5c4'; ctx.fillRect(x - 37, 61, 74, 5); ctx.fillStyle = '#a47d6a'; ctx.fillRect(x - 37, 61, 74 * e.hp / e.maxHp, 5);
      text(e.hp + '/' + e.maxHp + (e.shield ? ' ◇' + e.shield : ''), x, 74, 9);
    });
    ctx.save(); ctx.translate(0, 80);
    path([[3, 1], [355, 2], [357, 433], [4, 434]], '#d4b88e', '#918064', 1.5);
    path([[9, 8], [349, 7], [351, 422], [9, 425]], '#fbf5e4', '#a39170', 1.4);
    line([[12, 11], [346, 10], [348, 418]], '#c6b893', .8);
    for (let i = 0; i < 8; i++) {
      const y = 66 + i * 43;
      line([[12, y], [66 + i * 5, y - 1], [232, y + 2], [348, y + 1.5]], '#a98d5f2c', .8);
      line([[17 + i * 37, y + 5], [56 + i * 37, y + 4]], '#bfa57944', .65);
    }
    sprig(22, 407, .7); sprig(339, 407, .8);
    text('↓', 180, 423, 16, 'center', '#879477');
    for (const p of state.pegs) {
      if (!p.active) { circle(p.x, p.y, 1.7, '#b7c0ab55', null); continue; }
      const special = p.type !== 'normal', radius = special ? 8.5 : 6.5;
      const fill = p.type === 'crit' ? '#ead396' : p.type === 'refresh' ? '#b7cdd1' : '#cbd6b8';
      circle(p.x + 1, p.y + 2, radius, '#73634828', null);
      circle(p.x, p.y, radius, fill, '#657455', 1.2);
      if (special) text(p.type === 'crit' ? '★' : '↻', p.x, p.y + .2, 11);
      else {
        line([[p.x - 4, p.y + 1], [p.x, p.y + 3.5], [p.x + 4, p.y + 1]], '#84916d', .8);
        line([[p.x - 2.5, p.y - 2], [p.x, p.y - 3.1], [p.x + 2, p.y - 2.5]], '#fcfaec', 1);
      }
    }
    if (state.phase === 'combat') {
      let x = 180, y = 26, vx = Math.sin(angle) * 430, vy = Math.cos(angle) * 430;
      for (let i = 0; i < 30; i++) { const dt = .018; x += vx * dt; vy += 420 * dt; y += vy * dt; if (x < 10 || x > 350) vx *= -1; if (i % 2 === 0) circle(x, y, 1.4, '#758764', null); if (state.pegs.some(p => p.active && Math.hypot(p.x - x, p.y - y) < 15)) break; }
      circle(180, 26, 7, colors[E.orbFor(state, state.hand[selected])?.type || 'stone'], '#65765b', 1.5);
    }
    if (state.shot) {
      const b = state.shot;
      if (b.time !== lastShotTime) { trail.push([b.x, b.y]); if (trail.length > 15) trail.shift(); lastShotTime = b.time; }
      if (trail.length > 1) line(trail, '#b7ac8645', 3);
      circle(b.x, b.y, 6, colors[b.orb.type], '#596d50', 1.5); circle(b.x - 2, b.y - 2, 1.5, '#fffdf1', null);
      if (b.crit) circle(b.x, b.y, 10, null, '#b99e5a', .8);
    }
    ctx.restore();
  }
  function draw() { ctx.setTransform(canvas.width / 360, 0, 0, canvas.height / 520, 0, 0); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; paper(); if (['combat', 'shot', 'enemy', 'reward'].includes(state.phase) && state.pegs.length) drawBattle(); else drawMap(); }
  function resize() { const box = $('canvas-wrap').getBoundingClientRect(), scale = Math.min(box.width / 360, box.height / 520), dpr = Math.min(window.devicePixelRatio || 1, 2); canvas.style.width = Math.max(1, 360 * scale) + 'px'; canvas.style.height = Math.max(1, 520 * scale) + 'px'; canvas.width = Math.max(360, Math.round(360 * scale * dpr)); canvas.height = Math.max(520, Math.round(520 * scale * dpr)); draw(); }
  new ResizeObserver(resize).observe($('canvas-wrap'));
  function frame(now) {
    const dt = lastTime ? Math.min(.06, (now - lastTime) / 1000) : 0; lastTime = now;
    if (started && overlay.hidden && !document.hidden) {
      const oldPhase = state.phase; E.advance(state, dt); saveClock += dt;
      if (oldPhase !== state.phase) { save(); render(); }
      else if (state.shot && $('shot-live')) $('shot-live').textContent = t('live', { hits: state.shot.hits, damage: E.shotDamage(state) }) + (state.shot.crit ? ' ★' : '');
      if (saveClock > .6) { if (['shot', 'enemy'].includes(state.phase)) save(); saveClock = 0; }
    }
    draw(); requestAnimationFrame(frame);
  }
  // Read-only inspection hook for browser verification and assistive integrations.
  window.PegGame = Object.freeze({ snapshot: () => E.clone(state), saveKey: SAVE_KEY });
  render(); introduction(true); resize(); requestAnimationFrame(frame);
})();
