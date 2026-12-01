(function () {
  'use strict';
  const E = window.MahjongSolitaire, I = window.BooplandI18n;
  const t = (key, values) => I.t(`stackPairs.${key}`, values);
  const $ = id => document.getElementById(id);
  const SAVE_KEY = 'boopland-mahjong-solitaire-v1';
  const dialogs = [$('menu-dialog'), $('help-dialog'), $('result-dialog')];
  let storage;
  try { storage = window.localStorage; } catch { storage = null; }
  const loaded = E.readSave(storage, SAVE_KEY);
  let savedSession = loaded.session, session = null;
  let saveState = loaded.reason, selected = null, focused = null, hinted = [];
  let zoomed = false, smallTiles = false, builtTiles = null, tileElements = [], helpReturn = 'board';
  let message = { key: 'welcome', values: {} }, lastTick = performance.now(), fraction = 0;
  const preview = E.createGame('garden', 14403);

  const drawings = {
    leaf: '<path class="fill" d="M11 37C4 20 14 11 34 9c0 20-6 30-23 28Z"/><path d="m11 37 18-20m-12 13-3-10m9 3 7 1M9 40l4-5"/>',
    stone: '<path class="fill" d="m8 29 3-12 12-7 12 9 2 13-11 7-12-2Z"/><path d="m11 18 14 5 10-3m-10 3 1 15M14 34l5 1"/>',
    star: '<path class="fill" d="m22 8 4 11 12 2-9 8 2 12-10-6-10 5 3-12-9-8 13-1Z"/><path d="m22 15 2 7 7 1m-15 7-2 5"/>',
    sun: '<circle class="fill" cx="22" cy="24" r="10"/><path d="M22 5v5m0 28v5M3 24h5m28 0h5M9 10l4 4m18 21 4 4M8 39l5-5m18-20 5-5M17 19c3-2 6-2 9 1"/>',
    moon: '<path class="fill" d="M28 7c-21 0-25 29-5 33 9 2 16-5 17-11-17 10-29-8-12-22Z"/><path d="m8 11 2-5 2 5 5 1-5 2-2 4-2-4-4-2Z"/>',
    cloud: '<path class="fill" d="M9 34c-9-2-6-15 2-15 0-14 20-17 23-2 13-1 13 17 2 18Z"/><path d="M13 20c1-5 5-8 9-8M12 29h19"/>',
    rain: '<path class="fill" d="M22 6C17 16 9 23 10 31c2 17 27 14 25-1C34 22 26 14 22 6Z"/><path d="M15 29c-1 6 3 8 5 8m16-25 3 5m-31 0-3 4"/>',
    kite: '<path class="fill" d="m21 5 15 15-13 16L9 20Z"/><path d="m21 5 2 31M9 20h27m-13 16c10 4-7 6 0 10m-2-7-5-2 1 5"/>',
    quill: '<path class="fill" d="M11 34C5 17 28 2 35 6c4 14-11 29-24 28Z"/><path d="M7 43 29 13m-15 21 13-4m-9-3 14-6m-10 0-2-7"/>',
    ribbon: '<path class="fill" d="M20 22C-3-1-2 42 20 28m4-6C46-1 48 42 24 28Z"/><path d="m20 28-7 14 8-2 3 5 2-16 6 11M18 22h8v7h-8z"/>',
    'flower-1': '<path class="fill" d="M22 28C5 28 7 9 14 11L22 6l8 5c10-1 9 18-8 17Z"/><path d="M22 11v32m0-8c-7 0-10-3-11-7m11 11c7 0 10-3 11-7"/>',
    'flower-2': '<path class="fill" d="M22 16c-11-17-22 1-9 7-18 4-4 23 5 9-1 20 21 13 13-1 18 9 22-13 5-15 5-17-14-17-14 0Z"/><circle cx="23" cy="24" r="5"/>',
    'flower-3': '<path d="M23 42V11c0-6 10-6 12-1m-12 9c-9-9-16-3-15 3"/><path class="fill" d="m5 21-2 12h13l-3-12Zm25-11-3 12h14l-3-12Z"/><path d="m23 36 8-6m-8 9-7-5"/>',
    'flower-4': '<path class="fill" d="m22 5 4 12 12-4-6 11 9 8-13 1-4 13-5-12-13 2 7-12-9-8 14 1Z"/><circle cx="23" cy="25" r="4"/>',
    'season-1': '<path class="fill" d="M22 26C7 25 6 15 6 10c13 0 18 9 16 16Zm0-3C22 8 31 6 39 6c0 13-8 21-17 17Z"/><path d="M22 18v25M9 43h26"/>',
    'season-2': '<path d="M21 44V6m0 13L9 12m12 18 14-7m-14 15-12-6"/><path class="fill" d="M9 12C3 15 2 7 3 4c8 0 10 3 6 8Zm26 11c-5-7 2-12 7-12 1 7-1 13-7 12ZM9 32c-7 4-9-5-8-9 7-1 11 3 8 9Z"/>',
    'season-3': '<path class="fill" d="M22 18C4 8-1 35 14 42c6 3 7-1 10 0 15 5 24-27 10-28-5 0-8 2-12 4Z"/><path d="M22 20c-1-9 3-14 8-15m-8 8C12 13 12 7 10 5c10-1 15 2 12 8M12 24c-3 4-2 8 0 10"/>',
    'season-4': '<path d="M22 3v42M4 14l36 21M4 35l36-21M17 7l5 5 5-5m-10 34 5-5 5 5M6 20l7-1-1-7m20 29-1-8 8-1M6 29l7 1-1 7m20-30-1 8 8 1"/>'
  };

  function faceName(face) {
    const parts = face.split('-');
    if (['leaf', 'stone', 'star'].includes(parts[0])) return t(parts[0], { n: parts[1] });
    if (['flower', 'season'].includes(parts[0])) return t(`${parts[0]}${parts[1]}`);
    return t(face);
  }
  function faceArt(face) {
    const [suit, rank] = face.split('-');
    const numeric = ['leaf', 'stone', 'star'].includes(suit);
    const badge = numeric ? rank : suit === 'flower' ? '✿' : suit === 'season' ? '◇' : '';
    const path = drawings[numeric ? suit : face];
    return `<span class="rank" aria-hidden="true">${badge}</span><svg class="motif" viewBox="0 0 44 48" aria-hidden="true">${path}</svg>`;
  }
  function currentGame() { return session?.game || savedSession?.game || preview; }
  function anyDialog() { return dialogs.some(dialog => dialog.open); }
  function closeDialogs() { dialogs.forEach(dialog => { if (dialog.open) dialog.close(); }); lastTick = performance.now(); }
  function timeText(seconds) {
    const minutes = Math.floor(seconds / 60);
    return `${String(minutes).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
  }
  function updateMessage() {
    const values = { ...message.values };
    if (values.faceId) values.face = faceName(values.faceId);
    $('message').textContent = t(smallTiles && message.key === 'welcome' ? 'zoomHelp' : message.key, values);
  }
  function announce(key, values = {}) { message = { key, values }; updateMessage(); }
  function updateSaveNote() {
    $('save-note').textContent = t(saveState === 'unavailable' ? 'saveOff' : saveState === 'invalid' ? 'saveBad' : 'saveOk');
  }
  function save() {
    if (!session) return;
    saveState = E.writeSave(storage, SAVE_KEY, session) ? 'ok' : 'unavailable';
    updateSaveNote();
  }
  function newSeed() {
    try { return window.crypto.getRandomValues(new Uint32Array(1))[0]; }
    catch { return (Date.now() ^ Math.floor(Math.random() * 0x100000000)) >>> 0; }
  }
  function updateMode() {
    const journey = $('mode').value === 'journey';
    $('mode-description').textContent = t(journey ? 'journeyDesc' : 'singleDesc');
    $('start').textContent = t(journey ? 'start' : 'startSingle');
  }
  function buildBoard(state) {
    if (builtTiles === state.tiles) return;
    builtTiles = state.tiles;
    const fragment = document.createDocumentFragment();
    tileElements = state.tiles.map(tile => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'tile';
      button.dataset.id = tile.id;
      button.dataset.face = tile.face;
      const suit = tile.face.split('-')[0];
      button.dataset.family = ['leaf', 'stone', 'star', 'flower', 'season'].includes(suit) ? suit : 'journal';
      button.innerHTML = faceArt(tile.face);
      button.addEventListener('click', () => { if (performance.now() >= suppressClickUntil) choose(tile.id); });
      button.addEventListener('focus', () => { focused = tile.id; });
      fragment.append(button);
      return button;
    });
    $('board').replaceChildren(fragment);
    layoutBoard();
  }
  function layoutBoard() {
    const state = currentGame(), viewport = $('viewport');
    const width = viewport.clientWidth, height = viewport.clientHeight;
    if (!width || !height || !builtTiles) return;
    const maxZ = Math.max(...state.tiles.map(tile => tile.z));
    const designWidth = (Math.max(...state.tiles.map(tile => tile.x)) + 2) * 28 + 24 + maxZ * 3;
    const designHeight = (Math.max(...state.tiles.map(tile => tile.y)) + 2) * 36 + 24 + maxZ * 7;
    const fit = Math.min((width - 8) / designWidth, (height - 8) / designHeight, 1.5);
    const scale = Math.max(.08, zoomed ? Math.max(fit * 1.8, 44 / 54) : fit);
    const tiny = !zoomed && 54 * scale < 26;
    if (smallTiles !== tiny) { smallTiles = tiny; updateMessage(); }
    $('board').style.width = `${designWidth * scale}px`;
    $('board').style.height = `${designHeight * scale}px`;
    $('board').style.marginTop = `${Math.max(0, (height - designHeight * scale) / 2)}px`;
    $('board').style.setProperty('--rank-size', `${Math.max(7, 54 * scale * .24)}px`);
    for (const tile of state.tiles) {
      const button = tileElements[tile.id];
      if (!button) continue;
      button.style.width = `${54 * scale}px`;
      button.style.height = `${70 * scale}px`;
      button.style.left = `${(tile.x * 28 + (maxZ - tile.z) * 3 + 12) * scale}px`;
      button.style.top = `${(tile.y * 36 + (maxZ - tile.z) * 7 + 12) * scale}px`;
      button.style.zIndex = tile.z * 1000 + tile.y * 10 + tile.x;
    }
  }
  function refreshResult() {
    if (!session) return;
    const won = E.status(session.game) === 'won';
    const nextPage = won && session.mode === 'journey' && session.round < 2;
    const finalJourney = won && session.mode === 'journey' && session.round === 2;
    $('result-mark').textContent = won ? '✧' : '↶';
    $('result-chapter').textContent = $('round').textContent;
    $('result-title').textContent = t(won ? finalJourney ? 'journeyWon' : 'wonTitle' : 'stuckTitle');
    $('result-text').textContent = won
      ? t('wonText', { count: session.mode === 'journey' ? (session.round + 1) * 144 : 144, time: timeText(session.seconds), hints: session.hints })
      : t('stuckText', { count: E.remaining(session.game) });
    $('next').textContent = t(nextPage ? 'next' : won ? 'newJourney' : 'menu');
    $('result-undo').disabled = session.game.history.length === 0;
  }
  function render() {
    const state = currentGame(), active = session || savedSession;
    buildBoard(state);
    const free = new Set(E.freeTiles(state).map(tile => tile.id));
    const removed = new Set(state.removed);
    if (!free.has(focused)) focused = free.values().next().value ?? null;
    for (const tile of state.tiles) {
      const button = tileElements[tile.id], available = free.has(tile.id);
      button.hidden = removed.has(tile.id);
      button.classList.toggle('is-free', available);
      button.classList.toggle('is-blocked', !available);
      button.classList.toggle('is-selected', selected === tile.id);
      button.classList.toggle('is-hint', hinted.includes(tile.id));
      button.dataset.free = String(available);
      button.setAttribute('aria-disabled', String(!available));
      button.setAttribute('aria-pressed', String(selected === tile.id));
      button.tabIndex = available && focused === tile.id ? 0 : -1;
      if (!button.hidden) {
        const reason = E.access(state, tile.id).reason;
        const description = t(selected === tile.id ? 'selectedState' : reason);
        const label = t('tileLabel', { face: faceName(tile.face), layer: tile.z + 1, state: description });
        button.setAttribute('aria-label', label);
        button.title = label;
      }
    }
    $('board').tabIndex = free.size ? -1 : 0;
    $('remaining').textContent = E.remaining(state);
    $('pairs').textContent = E.pairs(state).length;
    $('time').textContent = timeText(active?.seconds || 0);
    $('round').textContent = t('round', { current: (active?.round || 0) + 1, total: active?.mode === 'journey' || !active ? 3 : 1, layout: t(state.layout) });
    $('progress').value = state.history.length;
    $('undo').disabled = !session || state.history.length === 0;
    $('hint').disabled = !session || E.status(state) !== 'playing';
    $('zoom').disabled = !session;
    $('zoom').setAttribute('aria-pressed', String(zoomed));
    $('zoom-label').removeAttribute('data-i18n');
    $('zoom-label').textContent = t(zoomed ? 'zoomOut' : 'zoomIn');
    $('resume').hidden = !session && !savedSession;
    $('restart').hidden = !session;
    $('start').classList.toggle('primary', !session && !savedSession);
    updateMode(); updateMessage(); updateSaveNote(); refreshResult();
    layoutBoard();
  }
  function checkEnd() {
    if (session && E.status(session.game) !== 'playing') {
      refreshResult(); closeDialogs(); $('result-dialog').showModal();
    }
  }
  function choose(id) {
    if (!session || anyDialog()) return;
    const tile = session.game.tiles[id], availability = E.access(session.game, id);
    if (!tile || availability.reason === 'removed') return;
    if (!availability.free) { announce(availability.covered ? 'coveredMessage' : 'sidesMessage'); return; }
    const keyboardFocus = $('board').contains(document.activeElement);
    hinted = []; focused = id;
    if (selected === id) { selected = null; announce('welcome'); render(); return; }
    if (selected === null) {
      selected = id; announce('selected', { faceId: tile.face }); render(); return;
    }
    const result = E.removePair(session.game, selected, id);
    if (!result.ok) {
      selected = id; announce('different'); render(); return;
    }
    session = { ...session, game: result.state };
    selected = null;
    announce('matched', { count: E.remaining(session.game) });
    save(); render();
    if (keyboardFocus && focused !== null) tileElements[focused].focus({ preventScroll: !zoomed });
    checkEnd();
  }
  function undo() {
    if (!session || !session.game.history.length) return;
    session = { ...session, game: E.undo(session.game) };
    selected = null; hinted = [];
    closeDialogs(); announce('undoDone'); save(); render();
  }
  function showHint() {
    if (!session || anyDialog()) return;
    const suggestion = E.hint(session.game);
    if (!suggestion) { announce('noHint'); checkEnd(); return; }
    selected = null; hinted = suggestion.pair; focused = hinted[0];
    session = { ...session, hints: session.hints + 1 };
    announce(suggestion.certified ? 'hintSafe' : 'hintLegal');
    save(); render();
    if (zoomed) tileElements[hinted[0]].scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
  }
  function openMenu() {
    closeDialogs();
    if (session) { $('mode').value = session.mode; save(); }
    render(); $('menu-dialog').showModal();
  }
  function begin() {
    session = E.createSession($('mode').value, newSeed());
    savedSession = null; selected = null; focused = null; hinted = []; zoomed = false; fraction = 0;
    closeDialogs(); announce('welcome'); save(); render();
    $('viewport').scrollTo(0, 0);
  }
  function resume() {
    if (!session && savedSession) { session = savedSession; savedSession = null; }
    if (!session) return;
    closeDialogs(); announce('welcome'); render(); checkEnd();
  }
  function restart() {
    if (!session) return;
    session = { ...session, game: E.restart(session.game) };
    selected = null; focused = null; hinted = [];
    closeDialogs(); announce('welcome'); save(); render();
  }
  function showHelp(origin) {
    helpReturn = origin; closeDialogs();
    $('close-help').textContent = t(origin === 'menu' ? 'menu' : 'close');
    $('close-help').removeAttribute('data-i18n');
    $('help-dialog').showModal();
  }
  function closeHelp() {
    closeDialogs();
    if (helpReturn === 'menu' || !session) openMenu();
  }
  function toggleZoom() {
    if (!session || anyDialog()) return;
    zoomed = !zoomed; render();
    if (zoomed) {
      const id = selected ?? focused;
      if (id !== null) tileElements[id].scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
    } else $('viewport').scrollTo(0, 0);
  }

  $('start').addEventListener('click', begin);
  $('resume').addEventListener('click', resume);
  $('restart').addEventListener('click', restart);
  $('mode').addEventListener('change', updateMode);
  $('hint').addEventListener('click', showHint);
  $('undo').addEventListener('click', undo);
  $('zoom').addEventListener('click', toggleZoom);
  $('menu').addEventListener('click', openMenu);
  $('help').addEventListener('click', () => showHelp('board'));
  $('menu-help').addEventListener('click', () => showHelp('menu'));
  $('close-help').addEventListener('click', closeHelp);
  $('result-undo').addEventListener('click', undo);
  $('result-restart').addEventListener('click', restart);
  $('next').addEventListener('click', () => {
    const nextSession = E.advance(session);
    if (nextSession === session) { openMenu(); return; }
    session = nextSession; selected = null; hinted = []; focused = null; zoomed = false;
    closeDialogs(); announce('welcome'); save(); render(); $('viewport').scrollTo(0, 0);
  });
  $('menu-dialog').addEventListener('cancel', event => { event.preventDefault(); if (session) resume(); });
  $('help-dialog').addEventListener('cancel', event => { event.preventDefault(); closeHelp(); });
  $('result-dialog').addEventListener('cancel', event => { event.preventDefault(); });

  $('board').addEventListener('keydown', event => {
    if (!event.key.startsWith('Arrow') || !session || anyDialog()) return;
    event.preventDefault();
    const candidates = E.freeTiles(session.game);
    if (!candidates.length) return;
    const origin = session.game.tiles[focused] || candidates[0];
    const vectors = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const [vx, vy] = vectors[event.key];
    let target = null, score = Infinity;
    for (const tile of candidates) {
      if (tile.id === origin.id) continue;
      const dx = tile.x - origin.x - (tile.z - origin.z) * .11;
      const dy = tile.y - origin.y - (tile.z - origin.z) * .2;
      const forward = dx * vx + dy * vy;
      if (forward <= .01) continue;
      const cross = Math.abs(dx * vy - dy * vx);
      const distance = forward + cross * 4;
      if (distance < score) { score = distance; target = tile; }
    }
    if (!target) target = candidates.reduce((best, tile) => tile.x * vx + tile.y * vy < best.x * vx + best.y * vy ? tile : best, candidates[0]);
    focused = target.id; render(); tileElements[focused].focus({ preventScroll: !zoomed });
  });
  document.addEventListener('keydown', event => {
    if (event.ctrlKey || event.altKey || event.metaKey || !session || anyDialog() || event.repeat) return;
    const key = event.key.toLowerCase();
    if (key === 'h') { event.preventDefault(); showHint(); }
    if (key === 'u') { event.preventDefault(); undo(); }
    if (key === 'z') { event.preventDefault(); toggleZoom(); }
    if (key === 'escape') {
      event.preventDefault();
      if (selected !== null || hinted.length) { selected = null; hinted = []; announce('welcome'); render(); }
      else openMenu();
    }
  });

  // Mouse dragging pans only the enlarged board. Touch uses native scrolling.
  let drag = null, suppressClickUntil = 0;
  $('viewport').addEventListener('pointerdown', event => {
    if (!zoomed || event.pointerType !== 'mouse' || event.button !== 0) return;
    drag = { x: event.clientX, y: event.clientY, left: $('viewport').scrollLeft, top: $('viewport').scrollTop, moved: false, pointer: event.pointerId };
  });
  window.addEventListener('pointermove', event => {
    if (!drag) return;
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 6) return;
    drag.moved = true; suppressClickUntil = performance.now() + 250;
    $('viewport').scrollLeft = drag.left - dx; $('viewport').scrollTop = drag.top - dy;
  });
  const stopDrag = () => { if (drag?.moved) suppressClickUntil = performance.now() + 250; drag = null; };
  window.addEventListener('pointerup', stopDrag); window.addEventListener('pointercancel', stopDrag);

  new ResizeObserver(layoutBoard).observe($('viewport'));
  window.addEventListener('boopland:languagechange', () => {
    render(); $('close-help').textContent = t(helpReturn === 'menu' ? 'menu' : 'close');
  });
  document.addEventListener('visibilitychange', () => { lastTick = performance.now(); if (document.hidden) save(); });
  window.addEventListener('pagehide', save);
  window.addEventListener('pageshow', () => { lastTick = performance.now(); });
  window.setInterval(() => {
    const now = performance.now(), delta = Math.min(2, (now - lastTick) / 1000);
    lastTick = now;
    if (!session || document.hidden || anyDialog() || E.status(session.game) !== 'playing') return;
    fraction += delta;
    const whole = Math.floor(fraction);
    if (whole) {
      fraction -= whole; session = { ...session, seconds: session.seconds + whole };
      $('time').textContent = timeText(session.seconds);
      if (session.seconds % 5 === 0) save();
    }
  }, 500);

  I.apply(); render(); openMenu();
})();
