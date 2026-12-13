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
  const keys = new Set(), field = $('field');
  const overlay = $('overlay'), body = $('modal-body'), actions = $('modal-actions');
  const {icon} = window.KeepArt, renderField = KeepArt.create(field);
  $('horn').prepend(icon('horn')); $('bag').prepend(icon('bag'));
  document.querySelector('.chapter-status').prepend(icon('tower'));
  document.querySelector('.formation-status').append(icon('foe'));
  const sheetHeader = document.querySelector('.sheet-header');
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
    document.documentElement.dataset.mode = next || 'battle';
    document.querySelector('.shell').classList.toggle('at-start', mode === 'welcome' || (mode === 'help' && modeStack.includes('welcome')));
    for (const item of document.querySelectorAll('.shell > :not(.topbar)')) item.inert = !!mode;
    overlay.hidden = !mode;
    if (mode) {
      const symbol = mode === 'arsenal' || mode === 'forge' ? 'bag' : mode === 'help' ? 'aim' : mode === 'defeat' ? 'foe' : 'tower';
      sheetHeader.replaceChildren(icon(symbol), $('modal-title'));
      body.replaceChildren(); actions.replaceChildren(); body.scrollTop = 0; renderModal();
    }
    lastTime = 0; updateHud();
    if (mode && mode !== 'welcome') renderField(state, false);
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
  function orbDot(type) { return icon(type, 'orb-dot'); }
  function drawGuide(isWelcome) {
    $('modal-title').textContent = t(isWelcome ? 'introHeading' : 'help');
    if (isWelcome) {
      const art = el('img', null, 'welcome-cover');
      art.src = './cover-art-v2.webp'; art.alt = '';
      body.append(art, el('div', t('title'), 'game-name'), el('p', t('tagline'), 'tagline'));
      if (damagedSave) body.append(el('p', t('badSave'), 'notice'));
      if (saved) {
        body.append(el('p', t('savedContinue'), 'notice'));
        actions.append(action(t('newSeed'), freshRun, 'secondary', 'new-run'));
        actions.append(action(t('continue'), () => { state = saved; activePhase(); }, 'primary', 'continue'));
      } else {
        actions.append(action(t('help'), () => showAuxiliary('help'), 'secondary', 'guide'));
        actions.append(action(t('start'), freshRun, 'primary', 'start'));
      }
      body.append(el('p', t('duration'), 'muted'));
      return;
    }
    body.append(el('p', t('introLead'), 'lead'));
    const symbols = ['move', 'aim', 'horn', 'bag', 'tower'];
    ['howMove','howAim','howPulse','howBuild','howGoal'].forEach((key,i) => {
      const row = el('div', null, 'instruction');
      row.append(icon(symbols[i]), el('p', t(key))); body.append(row);
    });
    body.append(el('p', t('duration'), 'muted'));
    actions.append(action(t('close'), closeAuxiliary, 'primary', 'close'));
  }
  function inventory(readOnly) {
    if (!readOnly) body.append(el('p', t('slotHint'), 'muted'));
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
      button.disabled = readOnly || !can; row.append(orbDot(r.out), copy, button); body.append(row);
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
        } else { card.append(icon('tower')); copy.append(el('strong', t('repair')), el('small', t('repairDesc'))); }
        card.append(copy); grid.append(card);
      }); body.append(grid); actions.append(el('span', t('castle') + ' ' + Math.ceil(state.castle) + ' / ' + state.maxCastle, 'muted')); return;
    }
    if (mode === 'base') {
      $('modal-title').textContent = t('baseTitle'); body.append(el('p', t('baseIntro'), 'lead'));
      const grid = el('div', null, 'choice-grid');
      ['tower', 'garden', 'workshop'].forEach(kind => {
        const card = action('', () => { if (E.chooseBase(state, kind)) { save(); activePhase(); } }, 'choice', 'base-' + kind);
        const copy = el('span'); copy.append(el('strong', t(kind)), el('small', t(kind + 'Desc')), el('small', t('baseLevel', { n: state.base[kind] + 1 })));
        card.append(icon(kind), copy); grid.append(card);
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
      image.setAttribute('aria-hidden', 'true');
      const keeper = el('img'); keeper.src = './hero-boop.webp'; keeper.alt = '';
      image.append(keeper);
      if (!victory) image.append(icon('foe'),icon('runner'));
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
    $('wall-meter').classList.toggle('low', state.castle < state.maxCastle * .3);
    $('foe-count').textContent = t('enemies', { n: state.enemies.length });
    $('formation').textContent = t('waveProgress', { n: state.spawned, total: state.quota });
    $('fire-toggle').textContent = t(state.autoFire ? 'automatic' : 'manual'); $('fire-toggle').setAttribute('aria-pressed', String(state.autoFire));
    $('horn-label').textContent = state.pulseClock ? t('pulseWait', { n: Math.ceil(state.pulseClock / E.HZ) }) : t('pulse');
    $('horn').disabled = !!mode || state.phase !== 'battle' || state.pulseClock > 0;
    $('fire-toggle').disabled = !!mode || state.phase !== 'battle';
    $('bag').disabled = !!mode;
    $('pause').disabled = state.phase !== 'battle' || (mode && mode !== 'pause');
    $('region-name').textContent = t('chapter' + c);
    const boss = state.bossSpawned && !state.bossKilled;
    $('stage-caption').classList.toggle('boss', boss);
    $('stage-caption').textContent = boss ? t('boss' + c) : t('chapter' + c);
    const signature = I.language + JSON.stringify(state.inventory) + state.equipped.join() + state.wave + JSON.stringify(state.base);
    if (signature !== deckSignature) {
      deckSignature = signature; document.documentElement.dataset.chapter = c; $('deck-strip').replaceChildren(); $('side-orbs').replaceChildren(); $('chapter-track').replaceChildren(); $('base-summary').replaceChildren();
      $('deck-heading').textContent = t('loadout', { n: state.equipped.length });
      for (let i = 1; i <= 4; i++) $('chapter-track').append(el('span', i, i < c ? 'done' : i === c ? 'current' : ''));
      for (const type of state.equipped) {
        const orb = state.inventory.find(o => o.type === type), button = action('', () => { if (!mode) showAuxiliary('arsenal'); }, 'deck-token');
        button.append(orbDot(type), el('span', t(type), 'orb-name'), el('span', '•'.repeat(E.level(orb)), 'tier-dot'));
        button.setAttribute('aria-label', t(type) + ', ' + t('level', { n: E.level(orb) }) + '. ' + t(type + 'Desc'));
        $('deck-strip').append(button);
        const side = action('', () => showAuxiliary('arsenal'), 'side-orb');
        const copy = el('span'), heading = el('b', t(type));
        heading.append(el('small', t('level', { n: E.level(orb) }) + (orb.mass >= 3 ? ' · ' + t('evolved') : '')));
        copy.append(heading, el('span', t(type + 'Desc')));
        side.append(orbDot(type), copy); $('side-orbs').append(side);
      }
      for (const kind of ['tower', 'garden', 'workshop']) if (state.base[kind]) $('base-summary').append(el('div', t(kind) + ' × ' + state.base[kind]));
    }
  }
  function resize() {
    const r = $('field-wrap').getBoundingClientRect(), size = Math.min(r.width / 600, r.height / 480);
    const w = Math.max(1, Math.floor(600 * size)), h = Math.max(1, Math.floor(480 * size));
    field.style.width = w + 'px'; field.style.height = h + 'px';
    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 1.5), 2); field.width = Math.round(w * dpr); field.height = Math.round(h * dpr);
    renderField(state, !mode);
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
    if (!mode) {
      const incoming = !state.enemies.length && state.waveTick < 120;
      renderField(state, true, incoming ? t('incoming') : '');
    }
    if (!mode && now - hudClock > 90) { updateHud(); hudClock = now; }
    requestAnimationFrame(frame);
  }
  // Read-only observation supports browser verification without mutating game rules.
  window.RicochetGame = Object.freeze({ snapshot: () => JSON.parse(JSON.stringify(state)), get mode() { return mode; }, saveKey: SAVE_KEY });
  I.apply(); setMode('welcome'); resize(); requestAnimationFrame(frame);
})();
