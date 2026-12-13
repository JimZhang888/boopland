(() => {
  'use strict';
  const E = window.RicochetEngine, I = window.BooplandI18n, $ = id => document.getElementById(id);
  const t = (key, values) => I.t('ricochet.' + key, values);
  const SAVE_KEY = 'boopland-ricochet-delvers-v1';
  let saved = null, damagedSave = false;
  try { const raw = localStorage.getItem(SAVE_KEY); if (raw) { saved = E.restore(raw); damagedSave = !saved; } } catch { /* Playing remains available. */ }
  let state = saved || E.createGame(726031), mode = 'welcome';
  const modeStack = [];
  let lastTime = 0, lastSave = 0, hudClock = 0, toastTimer = 0;
  let pointerFire = false, stickPointer = null, aimPointer = null, input = { moveX: 0, moveY: 0 };
  const keys = new Set(), field = $('field'), ctx = field.getContext('2d');
  const overlay = $('overlay'), body = $('modal-body'), actions = $('modal-actions');
  const sentinel = new Image();
  sentinel.src = './hero-boop.webp';
  function el(tag, text, className) {
    const node = document.createElement(tag); if (text !== undefined && text !== null) node.textContent = text;
    if (className) node.className = className; return node;
  }
  function action(label, run, kind = '', id) {
    const node = el('button', label, kind); node.type = 'button';
    if (id) node.dataset.action = id;
    node.addEventListener('click', run); return node;
  }
  function toast(message) { $('toast').textContent = message; $('toast').hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { $('toast').hidden = true; }, 3300); }
  function save(notify = false) {
    if (state.phase === 'ready') return;
    try { localStorage.setItem(SAVE_KEY, E.serialize(state)); saved = E.restore(E.serialize(state)); if (notify) toast(t('saved')); }
    catch { if (notify) toast(t('unavailable')); }
  }
  function stopInput() { keys.clear(); input.moveX = 0; input.moveY = 0; pointerFire = false; stickPointer = null; aimPointer = null; $('stick-knob').style.transform = ''; }
  function setMode(next) {
    mode = next; stopInput();
    overlay.hidden = !mode;
    if (mode) { body.replaceChildren(); actions.replaceChildren(); body.scrollTop = 0; renderModal(); }
    lastTime = 0; updateHud();
  }
  function activePhase() {
    if (state.phase === 'battle') { state.paused = false; setMode(null); }
    else setMode(state.phase === 'ready' ? 'welcome' : state.phase);
  }
  function freshRun() {
    const seed = (window.crypto?.getRandomValues ? window.crypto.getRandomValues(new Uint32Array(1))[0] : Date.now() >>> 0) || 1;
    modeStack.length = 0; state = E.createGame(seed); E.startWave(state); save(); activePhase();
  }
  function showPause() {
    if (mode === 'welcome') return;
    if (mode === 'pause') { activePhase(); return; }
    if (state.phase === 'battle') { E.pause(state, true); save(); setMode('pause'); }
  }
  function closeAuxiliary() {
    const back = modeStack.pop();
    if (back) setMode(back);
    else activePhase();
  }
  function showAuxiliary(next) {
    modeStack.push(mode);
    if (state.phase === 'battle') E.pause(state, true);
    setMode(next); save();
  }
  function orbDot(type) { const node = el('span', E.TYPES[type].glyph, 'orb-dot'); node.style.backgroundColor = (type === 'ember' ? '#f2a442' : E.TYPES[type].color) + '70'; node.setAttribute('aria-hidden', 'true'); return node; }
  function instruction(number, key) { const item = el('div', null, 'instruction'); item.append(el('b', number), el('p', t(key))); body.append(item); }
  function drawGuide(isWelcome) {
    $('modal-title').textContent = t(isWelcome ? 'introHeading' : 'help');
    if (isWelcome) { const image = el('img', null, 'welcome-cover'); image.src = './cover-play.webp'; image.alt = ''; body.append(image); }
    body.append(el('p', t('introLead'), 'lead'));
    ['howMove', 'howAim', 'howPulse', 'howBuild', 'howGoal'].forEach((key, index) => instruction(String(index + 1).padStart(2, '0'), key));
    body.append(el('p', t('duration'), 'muted'));
    if (isWelcome) {
      if (damagedSave) body.append(el('p', t('badSave'), 'lead'));
      if (saved) { body.append(el('p', t('savedContinue'), 'muted')); actions.append(action(t('newSeed'), freshRun, 'secondary', 'new-run')); actions.append(action(t('continue'), () => { state = saved; activePhase(); }, 'primary', 'continue')); }
      else actions.append(action(t('start'), freshRun, 'primary', 'start'));
    } else actions.append(action(t('close'), closeAuxiliary, 'primary', 'close'));
  }
  function inventory(readOnly) {
    body.append(el('p', t(readOnly ? 'recipeHint' : 'slotHint'), 'muted'));
    body.append(el('h3', t('loadout', { n: state.equipped.length }) + ' · ' + t('essence', { n: E.totalEssence(state) }), 'inventory-title'));
    const grid = el('div', null, 'inventory-grid');
    for (const orb of state.inventory) {
      const selected = state.equipped.includes(orb.type);
      const card = el(readOnly ? 'div' : 'button', null, 'orb-card' + (selected ? ' selected' : ''));
      const copy = el('span'); copy.append(el('strong', t(orb.type) + ' · ' + t('level', { n: E.level(orb) })), el('small', t(orb.type + 'Desc')),
        el('small', t('essence', { n: orb.mass }) + (orb.mass >= 3 ? ' · ' + t('evolved') : '') + (!readOnly ? ' · ' + t(selected ? 'unequip' : 'equip') : '')));
      card.append(orbDot(orb.type), copy);
      if (!readOnly) {
        card.dataset.orb = orb.type; card.setAttribute('aria-pressed', String(selected));
        card.addEventListener('click', () => { if (!E.equip(state, orb.type)) { if (!selected) toast(t('fullSlots')); } else { save(); setMode('forge'); } });
      }
      grid.append(card);
    }
    body.append(grid, el('h3', t('recipes'), 'inventory-title'), el('p', t('recipeHint'), 'muted'));
    for (let i = 0; i < E.RECIPES.length; i++) {
      const r = E.RECIPES[i], can = state.inventory.some(o => o.type === r.a) && state.inventory.some(o => o.type === r.b);
      const row = el('div', null, 'recipe' + (can ? ' available' : ''));
      const copy = el('div'); copy.append(el('strong', t(r.a) + ' + ' + t(r.b) + ' → ' + t(r.out)), el('small', t(r.out + 'Desc')));
      const button = action(t(can ? 'fuse' : 'unavailableRecipe'), () => { if (E.fuse(state, i)) { save(); setMode('forge'); } }, can ? 'secondary' : '', 'fuse-' + i);
      button.disabled = readOnly || !can; row.append(copy, button); body.append(row);
    }
  }
  function renderModal() {
    if (mode === 'welcome' || mode === 'help') { drawGuide(mode === 'welcome'); return; }
    if (mode === 'pause') {
      $('modal-title').textContent = t('pause');
      body.append(el('p', t('pausedLead'), 'lead'), el('p', resultText(), 'result-stats'), el('p', t('elapsed', { time: timeText() })), el('p', t('seedLabel', { n: state.seed }), 'muted'));
      const choices = el('div', null, 'choice-grid');
      choices.append(action(t('save'), () => save(true), 'secondary', 'save'), action(t('arsenal'), () => showAuxiliary('arsenal'), '', 'arsenal'));
      body.append(choices);
      actions.append(action(t('restart'), () => setMode('restart'), 'secondary', 'restart'), action(t('resume'), activePhase, 'primary', 'resume')); return;
    }
    if (mode === 'restart') {
      $('modal-title').textContent = t('newSeed'); body.append(el('p', t('savedContinue'), 'lead'));
      actions.append(action(t('close'), () => setMode('pause'), 'secondary', 'cancel'), action(t('restart'), freshRun, 'primary', 'confirm-restart')); return;
    }
    if (mode === 'reward') {
      $('modal-title').textContent = t('rewardTitle'); body.append(el('p', t('rewardIntro'), 'lead'));
      const grid = el('div', null, 'choice-grid');
      state.offers.forEach((offer, index) => {
        const card = action('', () => { if (E.chooseReward(state, index)) { save(); activePhase(); } }, 'choice', 'reward-' + index);
        const copy = el('span');
        if (offer.kind === 'orb') {
          const exists = state.inventory.find(o => o.type === offer.type);
          copy.append(el('strong', t(exists ? 'upgradeOrb' : 'addOrb', { name: t(offer.type) })), el('small', t(offer.type + 'Desc')), el('small', t('essence', { n: (exists?.mass || 0) + 1 })));
          card.append(orbDot(offer.type));
        } else { card.append(el('span', '⌂', 'building-icon')); copy.append(el('strong', t('repair')), el('small', t('repairDesc'))); }
        card.append(copy); grid.append(card);
      }); body.append(grid); actions.append(el('span', t('castle') + ' ' + Math.ceil(state.castle) + ' / ' + state.maxCastle, 'muted')); return;
    }
    if (mode === 'base') {
      $('modal-title').textContent = t('baseTitle'); body.append(el('p', t('baseIntro'), 'lead'));
      const grid = el('div', null, 'choice-grid');
      ['tower', 'garden', 'workshop'].forEach((kind, index) => {
        const card = action('', () => { if (E.chooseBase(state, kind)) { save(); activePhase(); } }, 'choice', 'base-' + kind);
        const copy = el('span'); copy.append(el('strong', t(kind)), el('small', t(kind + 'Desc')), el('small', t('baseLevel', { n: state.base[kind] + 1 })));
        card.append(el('span', ['♜', '❧', '⌂'][index], 'building-icon'), copy); grid.append(card);
      }); body.append(grid); actions.append(el('span', t('chapter', { n: E.chapter(state) + 1 }) + ' ✓', 'muted')); return;
    }
    if (mode === 'forge' || mode === 'arsenal') {
      $('modal-title').textContent = t('arsenal'); inventory(mode === 'arsenal');
      if (mode === 'forge') actions.append(action(t('nextWave') + ' · ' + state.wave + '/20', () => { if (E.startWave(state)) { save(); activePhase(); } }, 'primary', 'next-wave'));
      else actions.append(action(t('close'), closeAuxiliary, 'primary', 'close')); return;
    }
    if (mode === 'victory' || mode === 'defeat') {
      const victory = mode === 'victory'; $('modal-title').textContent = t(victory ? 'victoryTitle' : 'defeatTitle');
      const image = el('div', '', 'result-art');
      const keeper = el('img'); keeper.src = './hero-boop.webp'; keeper.alt = '';
      image.append(keeper, el('span', victory ? '✦' : '↻'));
      const keep = el('img'); keep.src = victory ? './keep.svg' : './keep-dusk.svg'; keep.alt = '';
      image.append(keep);
      image.setAttribute('aria-hidden', 'true');
      body.append(image, el('p', t(victory ? 'victoryLead' : 'defeatLead'), 'lead'), el('p', resultText(), 'result-stats'), el('p', t('elapsed', { time: timeText() })), el('p', t('seedLabel', { n: state.seed }), 'muted'));
      actions.append(action(t('arsenal'), () => showAuxiliary('arsenal'), 'secondary', 'arsenal'), action(t('newSeed'), freshRun, 'primary', 'new-run'));
    }
  }
  function resultText() { return t('result', { waves: state.stats.waves, bosses: state.stats.bosses, kills: state.stats.kills }); }
  function timeText() { const sec = Math.floor(state.tick / E.HZ); return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'); }
  let deckSignature = '';
  function updateHud() {
    document.title = t('title');
    const c = E.chapter(state) + 1;
    $('chapter-name').textContent = t('chapter', { n: c }); $('wave-label').textContent = t('wave', { n: (state.wave - 1) % 5 + 1 });
    $('wall-number').textContent = Math.ceil(state.castle) + ' / ' + state.maxCastle;
    $('wall-meter').style.width = state.castle / state.maxCastle * 100 + '%';
    $('wall-meter').style.background = state.castle < state.maxCastle * .3 ? '#bb8777' : '#8caa82';
    $('foe-count').textContent = t('enemies', { n: state.enemies.length });
    $('formation').textContent = t('waveProgress', { n: state.spawned, total: state.quota });
    $('fire-toggle').textContent = t(state.autoFire ? 'automatic' : 'manual'); $('fire-toggle').setAttribute('aria-pressed', String(state.autoFire));
    $('horn-label').textContent = state.pulseClock ? t('pulseWait', { n: Math.ceil(state.pulseClock / E.HZ) }) : t('pulse');
    $('horn').disabled = !!mode || state.phase !== 'battle' || state.pulseClock > 0;
    $('fire-toggle').disabled = !!mode || state.phase !== 'battle';
    $('bag').disabled = !!mode;
    $('pause').disabled = state.phase !== 'battle' || (mode && mode !== 'pause');
    $('region-name').textContent = t('chapter' + c);
    $('stage-caption').textContent = state.bossSpawned && !state.bossKilled ? t('boss' + c) : t('chapter' + c);
    const signature = I.language + JSON.stringify(state.inventory) + state.equipped.join() + state.wave + JSON.stringify(state.base);
    if (signature !== deckSignature) {
      deckSignature = signature; $('deck-strip').replaceChildren(); $('side-orbs').replaceChildren(); $('chapter-track').replaceChildren(); $('base-summary').replaceChildren();
      $('deck-heading').textContent = t('loadout', { n: state.equipped.length });
      for (let i = 1; i <= 4; i++) $('chapter-track').append(el('span', i, i < c ? 'done' : i === c ? 'current' : ''));
      for (const type of state.equipped) {
        const orb = state.inventory.find(o => o.type === type), button = action('', () => { if (!mode) showAuxiliary('arsenal'); }, 'deck-token');
        button.append(orbDot(type), el('span', t(type), 'orb-name'), el('span', '•'.repeat(E.level(orb)), 'tier-dot'));
        button.setAttribute('aria-label', t(type) + ', ' + t('level', { n: E.level(orb) }) + '. ' + t(type + 'Desc'));
        $('deck-strip').append(button);
        const side = el('div', null, 'side-orb'), copy = el('span'); copy.append(el('b', t(type)), el('span', t('level', { n: E.level(orb) }) + (orb.mass >= 3 ? ' · ' + t('evolved') : ''))); side.append(orbDot(type), copy); $('side-orbs').append(side);
      }
      for (const kind of ['tower', 'garden', 'workshop']) if (state.base[kind]) $('base-summary').append(el('div', t(kind) + ' × ' + state.base[kind]));
    }
  }
  // Pencil outlines and flat wash colors are drawn locally; no remote assets.
  function path(points, fill, stroke = '#626e57', width = 1.4, close = true) {
    ctx.beginPath(); ctx.moveTo(points[0][0], points[0][1]); for (const p of points.slice(1)) ctx.lineTo(p[0], p[1]);
    if (close) ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
  }
  function circle(x, y, r, fill, stroke = '#626e57', width = 1.2) {
    ctx.beginPath(); ctx.ellipse(x, y, r, r * .97, -.05, 0, Math.PI * 2); if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
  }
  function line(points, color = '#87927a', width = 1) { path(points, null, color, width, false); }
  const chapterWash = ['#faf1d9', '#eef0da', '#e6efed', '#f1e8df'];
  function scenery() {
    const c = E.chapter(state); ctx.fillStyle = chapterWash[c]; ctx.fillRect(0, 0, 600, 480);
    ctx.fillStyle = '#f5f3e781'; ctx.fillRect(22, 18, 556, 405);
    for (let i = 0; i < 120; i++) {
      const x = (i * 71 + 19) % 600, y = (i * 113 + 11) % 480;
      line([[x, y], [x + 3 + i % 8, y - 1]], '#838d7313', .7);
    }
    // Keep the playable side of each stone at the engine's reflection line.
    for (let n = 0; n < 16; n++) {
      const x = 18 + n * 35.25;
      path([[x, 3], [x+34, 4], [x+35, 15.5], [x, 16]], n%3 ? '#c5c9a7' : '#b5bf98', '#878661', 1);
      line([[x+3, 6], [x+26, 6]], '#f8eed2', 1.5);
    }
    for (const dir of [1,-1]) {
      ctx.save();
      if (dir < 0) { ctx.translate(600, 0); ctx.scale(-1, 1); }
      for (let n = 0; n < 13; n++) {
        const y = 4 + n * 31;
        path([[3,y+1],[17,y],[18,y+30],[2,y+31]], n%3 ? '#cad0ab' : '#baca9d', '#838660', 1.2);
        path([[17,y+1],[22,y+4],[22,y+31],[18,y+30]], '#84774e33', null);
        line([[6,y+25],[5,y+4],[13,y+3]], '#fff1ca', 1.7);
        line([[11,y+23],[14,y+19]], '#898865', .85);
        if(n%4===2)line([[5,y+17],[9,y+13],[9,y+8]],'#9c9e7a',.9);
      }
      ctx.restore();
    }
    // Chapter motifs remain behind the readable battle field.
    ctx.globalAlpha = .35;
    if (c === 0) {
      for (const side of [1, -1]) {
        ctx.save(); if (side<0) { ctx.translate(600, 0); ctx.scale(-1, 1); }
        for (const y of [112, 261, 354]) {
          line([[19,y+16],[33,y],[37,y-20]],'#879265',1.5);
          path([[31,y+3],[30,y-9],[24,y-17],[23,y-7]],'#9aaa64','#79814f',1);
          path([[34,y-3],[45,y-6],[52,y-16],[42,y-13]],'#adba76','#79814f',1);
        }
        ctx.restore();
      }
    } else if (c === 1) {
      for (const x of [44, 555]) { line([[x, 22], [x, 75]], '#899a8b'); path([[x - 10, 60], [x - 6, 47], [x + 7, 46], [x + 11, 60]], '#ceb98f'); line([[x, 61], [x + 2, 81]], '#778f83'); }
    } else if (c === 2) {
      for (let j = 0; j < 4; j++) { path([[32, 47 + j * 14], [66, 42 + j * 14], [66, 52 + j * 14], [32, 56 + j * 14]], '#96aeb2'); path([[535, 43 + j * 14], [568, 49 + j * 14], [568, 59 + j * 14], [535, 54 + j * 14]], '#b7a38d'); }
    } else { circle(528, 70, 28, '#d5bc92', '#b5a184'); circle(539, 60, 24, chapterWash[c], null); }
    ctx.globalAlpha = 1;
    // Front line, walkway and the town wall behind the movable guard.
    ctx.setLineDash([5, 7]); line([[27, 397], [573, 397]], '#b6a78a', 1.4); ctx.setLineDash([]);
    ctx.fillStyle = '#f1dfbb'; ctx.fillRect(0, 405, 600, 55);
    for (let x = 30; x < 575; x += 48) line([[x, 412], [x + 30, 412], [x + 31, 441], [x + 3, 443]], '#b4b49d60', 1);
    path([[2, 460], [599, 460], [600, 480], [0, 480]], '#d8bf99');
    for (let x = 4; x < 600; x += 42) {
      path([[x, 462], [x, 449], [x + 24, 448], [x + 26, 461]], '#e8ceaa');
      path([[x + 17, 451], [x + 24, 448], [x + 26, 461], [x + 19, 462]], '#cbab82', '#a2ae96', .6);
      line([[x + 3, 456], [x + 5, 452], [x + 18, 451]], '#e8ead9', 1);
      line([[x + 11, 459], [x + 15, 456]], '#899780', .65);
    }
    line([[0, 466], [600, 466]], '#89937b', 1.2);
    for (let x = 0; x < 600; x += 42) {
      line([[x+17, 467], [x+18, 480]], '#ac845e', 1.3);
      line([[x+4, 472], [x+8, 469]], '#af8b6a', 1);
      line([[x+9, 472], [x+13, 469]], '#b39474', .7);
    }
    for (const x of [15, 585]) {
      path([[x - 5, 446], [x - 6, 419], [x + 6, 419], [x + 5, 447]], '#b4a383');
      path([[x - 13, 420], [x, 410], [x + 13, 421]], '#9c866c');
      circle(x, 428, 4, '#ead7a5', '#93836b', 1);
    }
  }
  function drawEnemy(e) {
    const r = e.radius, x = e.x, y = e.y, c = E.chapter(state), boss = e.kind === 'boss';
    ctx.globalAlpha = .13; ctx.fillStyle = '#465239'; ctx.beginPath(); ctx.ellipse(x + 2, y + r - 2, r * 1.13, r * .42, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
    const fill = e.freeze > 0 ? '#c1dbe0' : e.poison > 0 ? '#bcc393' : ['#bacc87', '#9bc1ad', '#a0bac7', '#ceac91'][c];
    if (boss) {
      if (c === 1) {
        path([[x, y], [x - r * 1.7, y - r], [x - r * 1.9, y + 9], [x - r * .5, y + r]], '#c5cfbd');
        path([[x, y], [x + r * 1.7, y - r], [x + r * 1.9, y + 9], [x + r * .5, y + r]], '#d7cba9');
        for (const dir of [-1, 1]) { circle(x + dir * r, y, 8, '#92a695'); line([[x + dir * 9, y - 15], [x + dir * 27, y - 49], [x + dir * 32, y - 46]], '#6f7f67', 2); }
      } else if (c === 0) {
        for (const dir of [-1, 1]) { line([[x + dir * 16, y - 14], [x + dir * 24, y - 42], [x + dir * 35, y - 48]], '#7f8c69', 4); line([[x + dir * 23, y - 34], [x + dir * 35, y - 30]], '#7f8c69', 3); }
      } else if (c === 2) {
        path([[x - r, y + 8], [x - r - 17, y - 18], [x - 6, y - 30], [x + 6, y - 30], [x + r + 17, y - 18], [x + r, y + 8]], '#bdaf9a');
        for (let n = -2; n <= 2; n++) line([[x + n * 8, y], [x + n * 13, y - 26]], '#938f7c', 1.5);
      } else { path([[x - 23, y - 25], [x - 29, y - 51], [x - 8, y - 39], [x, y - 56], [x + 10, y - 40], [x + 28, y - 50], [x + 23, y - 25]], '#d5bd87'); }
      path([[x - r, y - 13], [x - r * .62, y - r], [x + r * .64, y - r], [x + r, y - 10], [x + r * .78, y + r * .7], [x + 9, y + r], [x - r * .8, y + r * .65]], fill, '#5c6b54', 2);
      line([[x - r + 4, y - 8], [x - r * .6, y - r + 4], [x + r * .52, y - r + 3]], '#eff0de', 1.2);
      circle(x, y + 12, r * .36, '#d8d6b7', '#859073');
      line([[x - 15, y - 5], [x - 9, y - 8]], '#49533f', 3); line([[x + 9, y - 8], [x + 15, y - 5]], '#49533f', 3);
      const barY = Math.max(35, y - r - 62); ctx.fillStyle = '#d4d5c3'; ctx.fillRect(x - 54, barY, 108, 6); ctx.fillStyle = '#9a806d'; ctx.fillRect(x - 54, barY, 108 * e.hp / e.maxHp, 6);
    } else {
      const step = Math.sin(e.age / 10 + e.wobble) * 2;
      const guard = e.kind === 'guard', runner = e.kind === 'runner';
      ctx.save(); ctx.translate(x,y); ctx.scale(r/12,r/12);
      for (const dir of [-1, 1]) {
        const foot = dir*step;
        line([[dir*8,4],[dir*12,7+foot]], '#76613d', 3);
        circle(dir*6,10+foot,2.9,'#866239','#695030',1);
      }
      const top = runner ? [[-12,-1],[0,-16],[12,-1]] : [[-12,-3],[-6,-11],[5,-12],[12,-5]];
      path([...top,[10,6],[4,10],[-6,10],[-12,4]],fill,'#675537',1.5);
      path([...top,[2,-6],[-5,-4]], '#fff2ad82', '#96784a77', .9);
      path([[11,-3],[9,5],[4,9],[-6,9],[-10,5],[2,6],[7,3]], '#63523445',null);
      line([[-10,-3],[-6,-8],[-2,-9]], '#fff3c4', 1.6);
      if (e.kind === 'archer') {
        path([[-10,-8],[0,-18],[10,-9]],'#d8864e','#7b542e');
        line([[11,-4],[16,2],[13,10]],'#815439',2);
      }
      for(const sign of [-1,1]){
        circle(sign*4,-1,1.9,'#46331e',null);
        circle(sign*7,2,1.8,'#e48f61',null);
      }
      if (guard) {
        path([[-9,2],[0,0],[9,2],[7,10],[0,14],[-7,10]],'#f2cf84','#816438',1.1);
        path([[0,2],[6,4],[5,9],[0,12]],'#af894a',null);
      } else line([[-1,3],[0,4],[2,3]],'#6b472e',1.15);
      ctx.restore();
      if (e.hp < e.maxHp) { ctx.fillStyle = '#c7ceba'; ctx.fillRect(x - r, y - r - 7, r * 2, 3); ctx.fillStyle = '#738663'; ctx.fillRect(x - r, y - r - 7, r * 2 * e.hp / e.maxHp, 3); }
    }
    if (e.freeze > 0) { line([[x - r - 3, y - 4], [x - r - 6, y - 12], [x - r - 2, y - 9]], '#80aab4', 1.7); }
    if (e.healMark) { ctx.font = '13px Georgia'; ctx.fillStyle = '#a77285'; ctx.fillText('✿', x + r - 3, y - r - 5); }
  }
  function drawHero() {
    const p = state.hero;
    if (p.invulnerable && Math.floor(p.invulnerable / 9) % 2 === 0) ctx.globalAlpha = .65;
    ctx.fillStyle = '#7e8b6b30'; ctx.beginPath(); ctx.ellipse(p.x, p.y + 9, 15, 5, 0, 0, Math.PI * 2); ctx.fill();
    const facing = state.aim.x < p.x ? -1 : 1;
    if (sentinel.complete && sentinel.naturalWidth) {
      const h = 52, w = h * sentinel.naturalWidth / sentinel.naturalHeight;
      ctx.save(); ctx.translate(p.x,p.y); ctx.scale(facing,1);
      ctx.drawImage(sentinel,-w/2,12-h,w,h); ctx.restore();
    } else {
      line([[p.x - 5, p.y + 3], [p.x - 7, p.y + 11]], '#716b55', 4); line([[p.x + 5, p.y + 3], [p.x + 7, p.y + 11]], '#716b55', 4);
      path([[p.x - 9, p.y - 10], [p.x, p.y - 15], [p.x + 10, p.y - 9], [p.x + 13, p.y + 6], [p.x - 13, p.y + 6]], '#98af88', '#5e7155', 1.4);
      circle(p.x, p.y - 18, 8, '#ddcba9', '#7c7962');
      line([[p.x - 5, p.y - 23], [p.x - 1, p.y - 20], [p.x - 3, p.y - 17]], '#8b755d', 1.1);
      circle(p.x + 3, p.y - 16, 1, '#564f40', null);
      line([[p.x + 1, p.y - 13], [p.x + 4, p.y - 12]], '#9d7660', .8);
      path([[p.x - 12, p.y - 19], [p.x - 5, p.y - 31], [p.x + 5, p.y - 28], [p.x + 13, p.y - 19]], '#789470');
      line([[p.x - 8, p.y - 20], [p.x + 9, p.y - 21]], '#becdb0');
      line([[p.x - 6, p.y - 5], [p.x - 7, p.y + 1], [p.x - 11, p.y + 2]], '#6c8667', .8);
      line([[p.x - 6, p.y + 3], [p.x + 7, p.y + 2]], '#bacc9d', .8);
    }
    // Use fire()'s minimum upward angle and launch height for the guide.
    const angle = Math.atan2(Math.min(-35, state.aim.y - p.y), state.aim.x - p.x);
    const dx = Math.cos(angle), dy = Math.sin(angle);
    const handX = p.x + facing * 8, handY = p.y - 13;
    const ex = handX + dx * 24 + facing * 6, ey = handY + dy * 24;
    line([[handX, handY],[ex, ey]], '#795434', 3.2);
    line([[handX, handY-1],[ex, ey-1]], '#eed29b', 1.1);
    circle(handX, handY, 3.4, '#ffd7a1', '#945638', 1);
    circle(ex, ey, 4.1, '#ffbf49', '#8a542c');
    ctx.globalAlpha = 1;
    if (!mode && state.phase === 'battle') {
      ctx.setLineDash([4,5]);
      line([[p.x+dx*31,p.y-15+dy*31],[p.x+dx*102,p.y-15+dy*102]], '#916332', 1.7);
      ctx.setLineDash([]);
      circle(state.aim.x, state.aim.y, 8, null, '#879c7b', 1); line([[state.aim.x - 12, state.aim.y], [state.aim.x - 5, state.aim.y]], '#879c7b'); line([[state.aim.x + 5, state.aim.y], [state.aim.x + 12, state.aim.y]], '#879c7b');
    }
  }
  function renderField() {
    const scale = field.width / 600; ctx.setTransform(scale, 0, 0, scale, 0, 0); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    scenery();
    for (const e of state.enemies) drawEnemy(e);
    for (const b of state.balls) {
      const type = E.TYPES[b.type];
      const tint = b.type === 'ember' ? '#f2a442' : type.color;
      line([[b.x - b.vx * .033, b.y - b.vy * .033], [b.x, b.y]], tint + '70', b.radius * 1.05);
      circle(b.x, b.y, b.radius + (b.mass >= 3 ? 1 : 0), tint, '#735638', 1); circle(b.x - 1.8, b.y - 2, 1.6, '#fffbea', null);
    }
    for (const b of state.bolts) path([[b.x, b.y + 6], [b.x - 4, b.y - 3], [b.x, b.y - 7], [b.x + 4, b.y - 3]], '#bd957f', '#866d5a');
    for (const fx of state.effects) {
      ctx.globalAlpha = fx.life / 32;
      if (fx.kind === 'line') line([[fx.x, fx.y], [(fx.x + fx.x2) / 2 + 5, (fx.y + fx.y2) / 2 - 7], [fx.x2, fx.y2]], fx.color, 2);
      else if (fx.kind === 'leaf') { for (let i = 0; i < 4; i++) { const a = i * 1.57, r = (32 - fx.life) * .7; line([[fx.x + Math.cos(a) * r, fx.y + Math.sin(a) * r], [fx.x + Math.cos(a) * (r + 5), fx.y + Math.sin(a) * (r + 5)]], fx.color, 2); } }
      else circle(fx.x, fx.y, fx.radius * (1 - fx.life / 45), null, fx.color, fx.kind === 'pulse' ? 5 : 2);
    }
    ctx.globalAlpha = 1; drawHero();
    if (!state.enemies.length && state.phase === 'battle' && state.waveTick < 120) { ctx.fillStyle = '#728365'; ctx.font = '15px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(t('incoming'), 300, 185); ctx.textAlign = 'left'; }
  }
  function resize() {
    const r = $('field-wrap').getBoundingClientRect(), size = Math.min(r.width / 600, r.height / 480);
    const w = Math.max(1, Math.floor(600 * size)), h = Math.max(1, Math.floor(480 * size));
    field.style.width = w + 'px'; field.style.height = h + 'px';
    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 1.5), 2); field.width = Math.round(w * dpr); field.height = Math.round(h * dpr);
    renderField();
  }
  function pointerAim(event) {
    const r = field.getBoundingClientRect(); input.aimX = (event.clientX - r.left) / r.width * 600; input.aimY = (event.clientY - r.top) / r.height * 480;
  }
  field.addEventListener('pointerdown', event => { if (mode) return; event.preventDefault(); field.focus({ preventScroll: true }); aimPointer = event.pointerId; field.setPointerCapture(event.pointerId); pointerAim(event); pointerFire = true; });
  field.addEventListener('pointermove', event => { if (!mode && (event.pointerType === 'mouse' || event.pointerId === aimPointer)) pointerAim(event); });
  function releaseAim(event) { if (event.pointerId === aimPointer) { pointerFire = false; aimPointer = null; } }
  field.addEventListener('pointerup', releaseAim); field.addEventListener('pointercancel', releaseAim); field.addEventListener('lostpointercapture', releaseAim);
  const stick = $('stick');
  function moveStick(event) {
    if (mode || event.pointerId !== stickPointer) return;
    const r = stick.getBoundingClientRect(), dx = event.clientX - r.left - r.width / 2, dy = event.clientY - r.top - r.height / 2;
    const length = Math.hypot(dx, dy), factor = Math.min(1, 20 / (length || 1));
    input.moveX = dx * factor / 20; input.moveY = dy * factor / 20;
    $('stick-knob').style.transform = 'translate(' + dx * factor + 'px,' + dy * factor + 'px)';
  }
  stick.addEventListener('pointerdown', event => { if (mode) return; event.preventDefault(); stickPointer = event.pointerId; stick.setPointerCapture(event.pointerId); moveStick(event); });
  stick.addEventListener('pointermove', moveStick);
  function releaseStick(event) { if (event.pointerId !== stickPointer) return; stickPointer = null; input.moveX = 0; input.moveY = 0; $('stick-knob').style.transform = ''; }
  stick.addEventListener('pointerup', releaseStick); stick.addEventListener('pointercancel', releaseStick); stick.addEventListener('lostpointercapture', releaseStick);
  $('fire-toggle').addEventListener('click', () => { state.autoFire = !state.autoFire; updateHud(); });
  $('horn').addEventListener('click', () => { E.pulse(state); updateHud(); });
  $('pause').addEventListener('click', showPause); $('help').addEventListener('click', () => { if (mode === 'help') closeAuxiliary(); else showAuxiliary('help'); });
  $('bag').addEventListener('click', () => showAuxiliary('arsenal'));
  window.addEventListener('keydown', event => {
    if (['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space'].includes(event.code)) event.preventDefault();
    if (event.code === 'Escape' && !event.repeat) { if (['help','arsenal'].includes(mode)) closeAuxiliary(); else showPause(); return; }
    if (mode) return; keys.add(event.code);
    if (event.code === 'Space' && !event.repeat) { E.pulse(state); updateHud(); }
    if (event.code === 'KeyP' && !event.repeat) showPause();
  });
  window.addEventListener('keyup', event => keys.delete(event.code));
  function suspend() {
    stopInput(); if (state.phase === 'battle' && !mode) { E.pause(state, true); setMode('pause'); } save(); lastTime = 0;
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) suspend(); });
  window.addEventListener('pagehide', suspend); window.addEventListener('blur', suspend);
  window.addEventListener('boopland:languagechange', () => { deckSignature = ''; updateHud(); if (mode) setMode(mode); });
  new ResizeObserver(resize).observe($('field-wrap'));
  function frame(now) {
    const delta = lastTime ? Math.min((now - lastTime) / 1000, .25) : 0; lastTime = now;
    if (!mode && state.phase === 'battle') {
      const was = state.phase;
      const moveX = input.moveX + (keys.has('ArrowRight') || keys.has('KeyD') ? 1 : 0) - (keys.has('ArrowLeft') || keys.has('KeyA') ? 1 : 0);
      const moveY = input.moveY + (keys.has('ArrowDown') || keys.has('KeyS') ? 1 : 0) - (keys.has('ArrowUp') || keys.has('KeyW') ? 1 : 0);
      E.advance(state, delta, { ...input, moveX, moveY, fire: pointerFire });
      if (was !== state.phase) { save(); activePhase(); }
      if (now - lastSave > 5000) { save(); lastSave = now; }
    }
    renderField(); if (now - hudClock > 90) { updateHud(); hudClock = now; }
    requestAnimationFrame(frame);
  }
  // Read-only observation supports browser verification without mutating game rules.
  window.RicochetGame = Object.freeze({ snapshot: () => JSON.parse(JSON.stringify(state)), get mode() { return mode; }, saveKey: SAVE_KEY });
  I.apply(); setMode('welcome'); resize(); requestAnimationFrame(frame);
})();
