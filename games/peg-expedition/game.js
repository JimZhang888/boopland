(function () {
  'use strict';
  const E = window.PegExpedition, I = window.BooplandI18n;
  const $ = id => document.getElementById(id), t = (key, values) => I.t('peg.' + key, values);
  const canvas = $('board'), ctx = canvas.getContext('2d'), panel = $('panel'), overlay = $('overlay');
  const SAVE_KEY = 'boopland-peg-expedition-v1';
  const art = window.PegArt;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const motifs = ['grove', 'ridge', 'camp', 'market', 'ruins', 'summit', 'heal', 'gold',
    'lens', 'satchel', 'seed', 'bell', 'feather', 'compass', 'upgrade', 'letter'];
  function illustration(type) {
    if (E.TYPES.includes(type)) return art.token(type);
    const index = motifs.indexOf(type);
    const icon = node('span', null, 'motif');
    icon.style.backgroundPosition = (index % 4 * 100 / 3) + '% ' + (Math.floor(index / 4) * 100 / 3) + '%';
    icon.setAttribute('aria-hidden', 'true');
    return icon;
  }
  const mapArt = ['moss-post-valley', 'wind-letter-slope', 'star-box-summit'].map(loadArt);
  const castArt = loadArt('expedition-cast');
  const castCells = { traveler: 0, mossling: 1, inkwing: 2, bramble: 3, sentinel: 4, stag: 5, moth: 6, golem: 7 };
  const routePositions = [[109, 443], [217, 391], [124, 340], [239, 287], [144, 233], [220, 182], [162, 128], [262, 76]];
  let raw = null, canSave = true;
  if (!window.BooplandProgress) return;
  const storage = window.BooplandProgress();
  try { raw = storage.getItem(SAVE_KEY); } catch (_) { canSave = false; }
  const loaded = E.restore(raw), corrupt = !!raw && !loaded;
  const freshSeed = () => Date.now().toString(36).toUpperCase();
  let state = loaded || E.newRun(freshSeed()), angle = .14, selected = 0, started = false, dialogKind = '', lastFocus = null, dialogData = null;
  let lastTime = 0, saveClock = 0, trail = [], lastShotTime = -1, dragging = false;
  function node(tag, text, className) { const el = document.createElement(tag); if (text != null) el.textContent = text; if (className) el.className = className; return el; }
  function button(text, fn, cls, disabled = false) { const el = node('button', text, cls); el.type = 'button'; el.disabled = disabled; el.addEventListener('click', fn); return el; }
  function save() {
    if (!started) return;
    try { storage.setItem(SAVE_KEY, E.serialize(state)); canSave = true; } catch (_) { canSave = false; }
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
    overlay.dataset.kind = kind;
    $('dialog-title').textContent = title; $('dialog-body').replaceChildren(); $('dialog-actions').replaceChildren();
    $('dialog-body').scrollTop = 0;
    bodyFn($('dialog-body'));
    for (const action of actions) $('dialog-actions').append(button(action.text, action.fn, action.primary ? 'primary' : ''));
    const back = node('a', I.t('common.back')); back.href = I.withLanguage('../../games.html'); $('dialog-actions').append(back);
    overlay.hidden = false; document.querySelector('.game-shell').inert = true;
    requestAnimationFrame(() => $('dialog-actions').querySelector('button').focus());
  }
  function closeDialog() { overlay.hidden = true; dialogKind = ''; document.querySelector('.game-shell').inert = false; lastTime = 0; schedule(); lastFocus?.focus?.(); }
  function begin() {
    // A run may have progressed while this welcome screen was open.
    try {
      const latest = storage.getItem(SAVE_KEY);
      if (latest !== raw) state = E.restore(latest) || E.newRun(freshSeed());
    } catch { canSave = false; }
    started = true; closeDialog(); save(); render();
  }
  function introduction(initial) {
    if (initial) {
      dialog(t('title'), body => {
        body.append(node('p', t('subtitle'), 'subtitle'));
        if (corrupt) body.append(node('p', t('corrupt'), 'notice'));
        body.append(node('p', t(loaded ? 'continueText' : 'intro1')));
      }, [
        { text: t(loaded ? 'resume' : 'start'), fn: begin, primary: true },
        { text: t('help'), fn: () => introduction(false) }
      ], 'intro');
      return;
    }
    dialog(t('help'), body => {
      GamePace.mount(body);
      const cover = node('img', null, 'cover aim-example');
      cover.src = './study.webp'; cover.alt = '';
      const ul = node('ol');
      for (let i = 1; i <= 5; i++) ul.append(node('li', t('intro' + i)));
      ul.append(node('li', t('gustTip')));
      body.append(cover, ul, node('p', t('duration'), 'duration'));
    }, [{ text: t('close'), fn: started ? closeDialog : () => introduction(true), primary: true }], 'help');
  }
  function pauseMenu() {
    if (!started) return;
    save(); dialog(t('paused'), body => { GamePace.mount(body); body.append(node('p', t('continueText'))); statNodes(body); body.append(node('p', t('seedLabel', { seed: state.seed }))); }, [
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
        item.append(art.token(o.type), detail); list.append(item);
      }
      body.append(list);
      body.append(node('h3', t('relics')));
      if (!state.relics.length) body.append(node('p', t('noRelics')));
      for (const r of state.relics) {
        const item = node('div', null, 'inventory-item'), detail = node('div');
        detail.append(node('b', t(r)), node('small', t(r + 'Desc')));
        item.append(illustration(r), detail); body.append(item);
      }
    }, [{ text: t('close'), fn: closeDialog, primary: true }], 'inventory');
  }
  function chooseOrbAction(mode, callback) {
    dialog(t(mode === 'remove' ? 'remove' : 'selectUpgrade'), body => {
      if (mode === 'remove') body.append(node('p', t('removeDesc')));
      const list = node('div', null, 'inventory-list');
      for (const orb of state.deck) {
        const b = button('', () => { if (callback(orb.id) !== false) { closeDialog(); save(); render(); } }, 'inventory-item', mode === 'upgrade' && orb.level === 3 || mode === 'remove' && state.deck.length <= 2);
        b.append(art.token(orb.type), node('span', t(orb.type) + ' · ' + t('level', { n: orb.level })));
        b.dataset.orbId = orb.id; list.append(b);
      } body.append(list);
    }, [{ text: t('close'), fn: closeDialog }], 'orbAction', { mode, callback });
  }
  function offer(type, isRelic, callback, cost) {
    dialog(t(type), body => {
      const description = node('p', isRelic ? t(type + 'Desc') : orbDescription({ type, level: 1 }));
      const item = node('div', null, 'inventory-item');
      item.append(illustration(type), description); body.append(item);
      if (cost) body.append(node('p', t('price', { name: t(type), n: cost })));
    }, [{ text: t('claim'), fn: () => { if (callback() !== false) { closeDialog(); save(); render(); } }, primary: true }, { text: t('close'), fn: closeDialog }], 'offer', { type, isRelic, callback, cost });
  }
  function endDialog() {
    const won = state.phase === 'won';
    dialog(t(state.phase), body => {
      const scene = node('div', null, 'ending');
      scene.append(illustration(won ? 'upgrade' : 'camp'));
      body.append(scene, node('p', t(won ? 'winText' : 'loseText')));
      statNodes(body);
    }, [
      { text: t('restart'), fn: () => startNew(false), primary: true }, { text: t('retry'), fn: () => startNew(true) }, { text: t('close'), fn: closeDialog }
    ], 'end');
  }
  function choice(icon, name, desc, fn, disabled) {
    const b = button('', fn, 'choice', disabled), stamp = illustration(icon);
    stamp.setAttribute('aria-hidden', 'true'); b.append(stamp);
    const detail = node('span'); detail.append(node('strong', name)); if (desc) detail.append(node('small', desc)); b.append(detail); return b;
  }
  function renderStatus() {
    document.title = t('title') + ' · Boopland';
    $('hp').replaceChildren(illustration('heal'), state.hp + '/' + state.maxHp); $('hp').setAttribute('aria-label', t('health') + ' ' + state.hp + '/' + state.maxHp);
    $('gold').replaceChildren(illustration('gold'), String(state.gold)); $('gold').setAttribute('aria-label', t('gold') + ' ' + state.gold);
    $('progress').textContent = t('progress', { act: state.act + 1, node: state.node + 1 }); $('phase').textContent = t(state.phase);
    $('seed-label').textContent = t('seedLabel', { seed: state.seed }); $('save-status').textContent = t(canSave ? 'saveOk' : 'saveUnavailable');
    for (const key of ['inventory', 'help', 'pause']) $(key).title = t(key);
    panel.setAttribute('aria-label', t(state.phase));
    const hud = $('enemy-hud'); hud.replaceChildren();
    const enemies = ['combat', 'shot', 'enemy'].includes(state.phase) ? state.enemies.filter(e => e.hp > 0) : [];
    hud.hidden = !enemies.length;
    for (const enemy of enemies) {
      const item = node('div', null, 'enemy-stat'), move = E.intent(enemy, state.act);
      item.append(node('b', t(enemy.type)), node('span', '♡ ' + enemy.hp + '/' + enemy.maxHp + (enemy.shield ? ' · ◇' + enemy.shield : '')), node('span', (move.kind === 'guard' ? '◇ ' : '⚔ ') + t(move.kind, { n: move.amount })));
      item.style.setProperty('--health', 100 * enemy.hp / enemy.maxHp + '%');
      hud.append(item);
    }
  }
  function heading(title, hint) {
    const chapter = node('p', t('chapter' + state.act), 'chapter-label');
    chapter.prepend(illustration('compass'));
    panel.append(chapter, node('h2', title));
    if (hint) panel.append(node('p', hint, 'map-tip'));
  }
  function renderPanel() {
    panel.replaceChildren(); panel.dataset.phase = state.phase;
    if (['combat', 'shot', 'enemy'].includes(state.phase)) {
      heading(t('turn', { n: state.turn + 1 }));
      const live = node('p', state.shot ? t('live', { hits: state.shot.hits, damage: E.shotDamage(state) }) : state.last ? t('live', { hits: state.last.hits, damage: state.last.damage }) : t('aimNote')); live.id = 'shot-live'; panel.append(live);
      const row = node('div', null, 'orb-row');
      // Keep the launched marble in its slot until flight ends.
      const hand = state.hand.slice();
      if (state.shot) hand.splice(selected, 0, state.shot.orb.id);
      hand.forEach((id, index) => {
        const orb = E.orbFor(state, id), b = button('', () => { selected = index; renderPanel(); draw(); }, 'orb' + (selected === index ? ' selected' : ''), state.phase !== 'combat');
        b.dataset.handIndex = index; b.setAttribute('aria-pressed', String(selected === index)); b.setAttribute('aria-label', t(orb.type) + ', ' + t('level', { n: orb.level }) + ', ' + orbDescription(orb));
        const marble = art.token(orb.type); b.append(marble, node('span', t(orb.type) + ' ' + t('level', { n: orb.level }))); row.append(b);
      }); panel.append(row);
      const selectedOrb = state.shot?.orb || E.orbFor(state, state.hand[selected]);
      panel.append(node('p', selectedOrb ? orbDescription(selectedOrb) : '', 'orb-desc'));
      const controls = node('div', null, 'aim-controls'), slider = node('input'); slider.type = 'range'; slider.min = '-112'; slider.max = '112'; slider.step = '1'; slider.value = String(Math.round(angle * 100)); slider.id = 'aim'; slider.setAttribute('aria-label', t('aim')); slider.disabled = state.phase !== 'combat'; slider.addEventListener('input', () => setAim(+slider.value / 100));
      const fire = button(t(state.phase === 'combat' ? 'fire' : state.phase), fireShot, 'primary', state.phase !== 'combat'); fire.id = 'fire';
      if (state.phase === 'shot') {
        controls.classList.add('gust-controls');
        const meter = node('strong', t('gust')+' ×'+(state.shot.gust ? 0 : 1));
        meter.setAttribute('role','status');
        for (const dir of [-1,1]) {
          const arrow = dir<0 ? '←' : '→';
          const push = button(arrow, () => useGust(dir), 'primary', !!state.shot.gust);
          push.setAttribute('aria-label', t('gust')+' '+arrow);
          push.title = t('gustTip'); push.dataset.gust = dir;
          controls.append(push); if (dir<0) controls.append(meter);
        }
      } else controls.append(slider, fire);
      panel.append(controls);
      const legend = node('div', null, 'legend');
      for (const [kind, key] of [['normal', 'normal'], ['crit', 'critical'], ['refresh', 'refresh']]) {
        const label = node('span');
        label.append(art.token(kind), t(key)); legend.append(label);
      }
      panel.append(legend);
      if (state.last) panel.append(node('p', t('last', { damage: state.last.damage, hurt: state.last.enemyDamage, block: state.last.blocked }), 'turn-note'));
      panel.append(node('p', t('intro3'), 'wide-only turn-note'));
      return;
    }
    if (state.phase === 'map') {
      heading(t('map'), t('routeNote')); const list = node('div', null, 'choices');
      E.routeOptions(state).forEach((r, i) => {
        const desc = r.kind === 'elite' ? 'eliteDesc' : r.path + 'Desc'; const b = choice(r.path, t(r.path), t(desc), () => perform(() => E.chooseRoute(state, i))); b.dataset.route = i; b.dataset.kind = r.kind; list.append(b);
      }); panel.append(list); return;
    }
    if (state.phase === 'reward') {
      heading(t('reward'), t('rewardNote')); const list = node('div', null, 'choices reward');
      state.rewards.forEach((r, i) => {
        const icon = ['recruit', 'relic'].includes(r.kind) ? r.type : r.kind;
        const name = r.kind === 'gold' ? t('gainGold', { n: 30 }) : t(r.kind);
        const desc = r.kind === 'upgrade' ? t('upgradeDesc') : r.kind === 'heal' ? t('healDesc', { n: 30 }) : r.kind === 'recruit' || r.kind === 'relic' ? t(r.type) : '';
        const b = choice(icon, name, desc, () => r.kind === 'upgrade' ? chooseOrbAction('upgrade', id => E.takeReward(state, i, id)) : ['relic', 'recruit'].includes(r.kind) ? offer(r.type, r.kind === 'relic', () => E.takeReward(state, i)) : perform(() => E.takeReward(state, i))); b.dataset.reward = i; b.dataset.kind = r.kind; list.append(b);
      }); panel.append(list); return;
    }
    if (state.phase === 'rest') {
      heading(t('camp'), t('campDesc')); const list = node('div', null, 'choices');
      list.append(choice('heal', t('heal'), t('healDesc', { n: 40 }), () => perform(() => E.rest(state, 0))), choice('upgrade', t('upgrade'), t('upgradeDesc'), () => chooseOrbAction('upgrade', id => E.rest(state, 1, id)), state.deck.every(o => o.level === 3))); panel.append(list); return;
    }
    if (state.phase === 'event') {
      const all = state.relics.length === E.RELICS.length;
      heading(t('event'), t(all ? 'allRelicsEvent' : 'eventText')); const list = node('div', null, 'choices');
      list.append(choice('gold', t('gainGold', { n: 30 }), '', () => perform(() => E.eventChoice(state, 0))), choice(all ? 'gold' : 'letter', t(all ? 'tradeGold' : 'trade'), '', () => perform(() => E.eventChoice(state, 1)), state.hp <= 12)); panel.append(list); return;
    }
    if (state.phase === 'shop') {
      heading(t('shop')); const list = node('div', null, 'shop-grid');
      const icon = { heal: 'heal', upgrade: 'upgrade', recruit: state.shop.type, relic: state.shop.relic || 'letter', remove: 'satchel' };
      for (const kind of ['heal', 'upgrade', 'recruit', 'relic', 'remove']) {
        const name = kind === 'heal' ? t('healDesc', { n: 35 }) : kind === 'recruit' ? t(state.shop.type) : kind === 'relic' ? t(state.shop.relic || 'allRelics') : t(kind);
        const bought = state.shop.bought.includes(kind), disabled = bought || state.gold < E.PRICES[kind] || kind === 'upgrade' && state.deck.every(o => o.level === 3) || kind === 'heal' && state.hp === state.maxHp || kind === 'remove' && state.deck.length <= 2 || kind === 'recruit' && state.deck.length >= 8 || kind === 'relic' && !state.shop.relic;
        const b = button(bought ? name + ' · ' + t('bought') : t('price', { name, n: E.PRICES[kind] }), () => ['upgrade', 'remove'].includes(kind) ? chooseOrbAction(kind, id => E.buy(state, kind, id)) : ['relic', 'recruit'].includes(kind) ? offer(kind === 'relic' ? state.shop.relic : state.shop.type, kind === 'relic', () => E.buy(state, kind), E.PRICES[kind]) : perform(() => E.buy(state, kind)), '', disabled);
        b.prepend(illustration(icon[kind])); b.dataset.buy = kind; list.append(b);
      }
      const leave = button(t('leave'), () => perform(() => E.leaveShop(state)), 'primary');
      leave.id = 'leave-shop';
      list.append(leave); panel.append(list); return;
    }
    heading(t(state.phase), t(state.phase === 'won' ? 'winText' : 'loseText')); panel.append(button(t('restart'), () => startNew(false), 'primary'), button(t('retry'), () => startNew(true)));
  }
  function render() { I.apply(); renderStatus(); renderPanel(); draw(); if (started && ['won', 'lost'].includes(state.phase) && overlay.hidden) endDialog(); }
  function fireShot() {
    if (!overlay.hidden || !started || state.phase !== 'combat') return;
    if (!E.launch(state, angle, selected)) return;
    trail = []; lastShotTime = -1; lastTime = 0; schedule();
    save(); render();
  }
  function useGust(direction) {
    if (!overlay.hidden || !started || document.hidden || !E.gust(state,direction)) return;
    save(); renderPanel(); draw();
  }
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
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    if (e.repeat && ['Escape', 'KeyP', 'Space'].includes(e.code)) return;
    if (!overlay.hidden) {
      if (e.key === 'Escape' && !started && dialogKind === 'help') { introduction(true); return; }
      if (e.key === 'Escape' && started && dialogKind !== 'intro') { e.preventDefault(); closeDialog(); }
      if (e.key === 'Tab') { const items = [...overlay.querySelectorAll('button:not(:disabled),a,.game-pace select')]; const first = items[0], last = items.at(-1); if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); } }
      return;
    }
    if (e.key === 'Escape' || e.key.toLowerCase() === 'p') { e.preventDefault(); pauseMenu(); return; }
    if (['ArrowLeft', 'ArrowRight'].includes(e.key) && state.phase === 'shot') {
      e.preventDefault(); if (!e.repeat) useGust(e.key === 'ArrowRight' ? 1 : -1);
      return;
    }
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
      if (current) {
        disc(x, y, 22, '#fff8e4ed', '#8e5b2c', 1.4);
        disc(x, y, 19, null, '#cf8d41', 1.5);
      }
      disc(x, y, 15, current ? '#b65f32' : passed ? '#496d52' : boss ? '#f5ce76' : '#fff7de', '#6f7054', 1.4);
      disc(x, y, 12, null, '#8a775b60', .65);
      mark(passed ? '✓' : boss ? '★' : String(i + 1), x, y + .5, 15, current || passed ? '#fffaf0' : '#4e4938');
    });
    const [x, y] = routePositions[state.node];
    const facesRight = x < 180;
    const companion = x + (facesRight ? -55 : 55);
    disc(companion, y - 5, 30, '#fff8e8e0', '#886339', 1.3);
    portrait('traveler', companion, y + 22, 57, !facesRight);
  }

  function aimGuide(type) {
    // Preview the first contact with the same fixed step and wall rules as a shot.
    const simulation = E.clone(state);
    E.launch(simulation, angle, selected);
    const ball = simulation.shot;
    for (let i = 1; i <= 64; i++) {
      E.advance(simulation, E.DT);
      if (ball.hits) {
        const target = simulation.pegs.find((p, index) => state.pegs[index].active && !p.active);
        if (target) disc(target.x, target.y, 12, null, '#b56a2b', 1.5);
        break;
      }
      if (i % 3 === 0) disc(ball.x, ball.y, 2, '#ac5e2f', '#fff7de', .65);
    }
    paint(new Path2D('M165 20 Q180 7 195 20 M170 21 Q180 13 190 21'), null, '#aa7745', 1.25);
    art.bead(ctx, type, 180, 26, 8);
  }

  let lit = [], sparks = [];
  function drawShot(ball) {
    if (ball.time !== lastShotTime) {
      trail.push([ball.x, ball.y]);
      if (trail.length > 12) trail.shift();
      lastShotTime = ball.time;
      if (!reduceMotion.matches) {
        for (const p of state.pegs) {
          if (!p.active && lit[p.id]) sparks.push({ peg: p, time: ball.time });
          lit[p.id] = p.active;
        }
      }
    }
    sparks = sparks.filter(s => ball.time - s.time < .28);
    for (const { peg, time } of sparks) {
      const k = (ball.time - time) / .28;
      ctx.save();
      ctx.translate(peg.x, peg.y);
      ctx.globalAlpha = 1 - k;
      const ink = { refresh: '#398fb4', crit: '#e38c1a', normal: '#80a154' }[peg.type];
      for (let i = 0; i < 6; i++) {
        ctx.rotate(Math.PI / 3);
        pencil([[6 + k * 9, 0], [10 + k * 11, 0]], ink, 2);
      }
      ctx.restore();
    }
    if (trail.length > 1) pencil(trail, ball.crit ? '#efa222ad' : '#ac643785', 2.8);
    if (ball.gust && ball.time-ball.gust.time < .36 && !reduceMotion.matches) {
      const fade = 1 - (ball.time-ball.gust.time)/.36;
      ctx.save(); ctx.globalAlpha = fade;
      for (const i of [-1,0,1]) {
        const x=ball.x-12*ball.gust.direction, y=ball.y+i*5;
        pencil([[x, y], [x-ball.gust.direction*(i ? 14 : 24)*fade, y+2]], '#28726f', 2.2);
      }
      ctx.restore();
    }
    disc(ball.x, ball.y, 9, '#fff9ed', ball.crit ? '#de8d12' : '#69462b', 1);
    art.bead(ctx, ball.orb.type, ball.x, ball.y, 7);
  }

  function drawBattle() {
    ctx.fillStyle = '#e6e7d5';
    ctx.fillRect(0, 0, 360, 80);
    paint(new Path2D('M0 65 Q46 69 82 63 Q115 60 158 68 Q248 74 288 63 Q329 56 360 65 V81 H0 Z'), '#e8dfc3', '#a0a185', 1.2);
    portrait('traveler', 66, 82, 84);
    if (state.phase === 'reward') {
      const prize = new Path2D('M247 23 l5 11 13 1 -10 9 3 12 -11 -6 -11 6 2 -12 -9 -9 13 -1 Z');
      paint(prize, '#ffdb76', '#a25d2c', 1.6);
      mark('✦', 222, 30, 17, '#955f2c');
      mark('✦', 273, 49, 13, '#955f2c');
    }
    const living = state.enemies.filter(enemy => enemy.hp > 0);
    for (const [i, enemy] of living.entries()) {
      const x = living.length === 1 ? 259 : 226 + 82 * i;
      portrait(enemy.type, x, 80, 81, enemy.type === 'inkwing' || enemy.type === 'stag');
    }

    ctx.save();
    ctx.translate(0, 80);
    art.board(ctx, state.pegs);
    if (state.phase === 'combat') {
      lit = state.pegs.map(p => p.active);
      sparks = [];
      aimGuide(E.orbFor(state, state.hand[selected]).type);
    }
    if (state.shot) drawShot(state.shot);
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
  function resize() { const box = $('canvas-wrap').getBoundingClientRect(), scale = Math.min(box.width / 360, box.height / 520), dpr = Math.min(Math.max(1.5, window.devicePixelRatio || 1), 2); canvas.style.width = Math.max(1, 360 * scale) + 'px'; canvas.style.height = Math.max(1, 520 * scale) + 'px'; canvas.width = Math.max(360, Math.round(360 * scale * dpr)); canvas.height = Math.max(520, Math.round(520 * scale * dpr)); draw(); }
  new ResizeObserver(resize).observe($('canvas-wrap'));
  let scheduled = false;
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(frame);
  }
  function frame(now) {
    scheduled = false;
    const dt = lastTime ? Math.min(.06, (now - lastTime) / 1000) : 0; lastTime = now;
    if (started && overlay.hidden && !document.hidden) {
      const oldPhase = state.phase; E.advance(state, oldPhase === 'shot' ? dt * GamePace.rate : dt); saveClock += dt;
      if (oldPhase !== state.phase) {
        if (oldPhase === 'shot') selected = 0;
        save(); render();
      }
      else if (state.shot) {
        $('shot-live').textContent = t('live', { hits: state.shot.hits, damage: E.shotDamage(state) }) + (state.shot.crit ? ' ★' : '');
        draw();
      }
      if (saveClock > .6) { if (['shot', 'enemy'].includes(state.phase)) save(); saveClock = 0; }
    }
    if (started && overlay.hidden && ['shot', 'enemy'].includes(state.phase)) schedule();
  }
  // Read-only inspection hook for browser verification and assistive integrations.
  window.PegGame = Object.freeze({ snapshot: () => E.clone(state), saveKey: SAVE_KEY });
  render(); introduction(true); resize();
})();
