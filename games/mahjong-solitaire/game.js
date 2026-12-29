(function () {
  'use strict';
  const E = window.MahjongSolitaire, I = window.BooplandI18n;
  // The shared loader owns the retry UI if a startup dependency fails.
  if (!E || !I || !window.BooplandBook || !window.BooplandProgress) return;
  const t = (key, values) => I.t(`stackPairs.${key}`, values);
  const $ = id => document.getElementById(id);
  const SAVE_KEY = 'boopland-mahjong-solitaire-v1';
  const dialogs = [$('atlas'), $('menu-dialog'), $('help-dialog'), $('result-dialog')];
  const storage = window.BooplandBook({
    merge(next, other, before, { unchanged }) {
      const older = next.day && other.day === dayStamp() && next.day !== other.day;
      if (older || unchanged(next, before)) Object.assign(next, other);
    }
  });
  const settings = () => window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage;
  const loaded = E.readSave(storage, SAVE_KEY);
  let savedSession = loaded.session, session = null;
  let saveState = loaded.reason, selected = null, focused = null, hinted = [];
  let zoomed = false, smallTiles = false, builtTiles = null, tileElements = [], helpReturn = 'board';
  let message = { key: 'welcome', values: {} }, lastTick = performance.now(), fraction = 0;
  const preview = E.createGame('garden', 14403);

  const drawings = {
    sun: '<circle class="fill" cx="22" cy="24" r="10"/><path d="M22 5v5m0 28v5M3 24h5m28 0h5M9 10l4 4m18 21 4 4M8 39l5-5m18-20 5-5M17 19c3-2 6-2 9 1"/>',
    moon: '<path class="fill" d="M28 7c-21 0-25 29-5 33 9 2 16-5 17-11-17 10-29-8-12-22Z"/><path d="m8 11 2-5 2 5 5 1-5 2-2 4-2-4-4-2Z"/>',
    cloud: '<path class="fill" d="M9 34c-9-2-6-15 2-15 0-14 20-17 23-2 13-1 13 17 2 18Z"/><path d="M13 20c1-5 5-8 9-8M12 29h19"/>',
    rain: '<path class="fill" d="M22 6C17 16 9 23 10 31c2 17 27 14 25-1C34 22 26 14 22 6Z"/><path d="M15 29c-1 6 3 8 5 8m16-25 3 5m-31 0-3 4"/>',
    kite: '<path class="fill" d="m21 5 15 15-13 16L9 20Z"/><path d="m21 5 2 31M9 20h27m-13 16c10 4-7 6 0 10m-2-7-5-2 1 5"/>',
    quill: '<path class="fill" d="M11 34C5 17 28 2 35 6c4 14-11 29-24 28Z"/><path d="M7 43 29 13m-15 21 13-4m-9-3 14-6m-10 0-2-7"/>',
    ribbon: '<path class="fill" d="M20 22C-3-1-2 42 20 28m4-6C46-1 48 42 24 28Z"/><path d="m20 28-7 14 8-2 3 5 2-16 6 11M18 22h8v7h-8z"/>',
    'flower-1': '<path class="fill" d="M22 28C5 28 7 9 14 11L22 6l8 5c10-1 9 18-8 17Z"/><path d="M22 11v32m0-8c-7 0-10-3-11-7m11 11c7 0 10-3 11-7"/>',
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
    const sprite = numeric ? suit : face === 'flower-2' ? 'blossom' : '';
    const path = sprite
      ? `<image href="./${sprite}.webp" x="5" y="7" width="34" height="35"/>`
      : drawings[face];
    return `<span class="rank" aria-hidden="true">${badge}</span><svg class="motif" viewBox="0 0 44 48" aria-hidden="true">${path}</svg>`;
  }
  function currentGame() { return review?.game || session?.game || savedSession?.game || preview; }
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
    $('save-note').textContent = (window.BooplandFeed?.saveNote ?? t(saveState === 'unavailable' ? 'saveOff' : saveState === 'invalid' ? 'saveBad' : 'saveOk'));
  }
  function save() {
    if (!session) return;
    slots[session.day ? 'daily' : 'main'] = session;
    saveState = E.writeSave(storage, session.day ? DAILY_KEY : SAVE_KEY, session) ? 'ok' : 'unavailable';
    updateSaveNote();
  }
  function rememberSlot() {
    if (saveState !== 'ok') return;
    try { settings().setItem(SAVE_KEY + '-active', session.day ? 'daily' : 'main'); } catch {}
  }
  function newSeed() {
    try { return window.crypto.getRandomValues(new Uint32Array(1))[0]; }
    catch { return (Date.now() ^ Math.floor(Math.random() * 0x100000000)) >>> 0; }
  }
  const DAILY_KEY = SAVE_KEY + '-daily', RECORD_KEY = SAVE_KEY + '-scores';
  const slots = { daily: E.readSave(storage, DAILY_KEY).session, main: savedSession };
  if (!slots.daily?.day) slots.daily = null;
  let bests = {};
  function readBests() {
    try {
      const raw = settings().getItem(RECORD_KEY);
      if (!raw) { bests = {}; return; }
      if (raw.length < 100000) {
        const fresh = {};
        for (const [key, rec] of Object.entries(JSON.parse(raw))) {
          if (/^[a-z0-9-]+:[a-z]+$/.test(key) && [1,2,3].includes(rec?.stars) &&
              Number.isInteger(rec.seconds) && rec.seconds >= 0 && rec.seconds <= 315360000) fresh[key] = rec;
        }
        bests = fresh;
      }
    } catch { /* Continue with the in-memory book. */ }
  }
  const dayStamp = () => {
    const date = new Date();
    return [date.getFullYear(), date.getMonth()+1, date.getDate()].map(n => String(n).padStart(2, '0')).join('-');
  };
  let today = E.daily(dayStamp()), level = 'classic', page = 0, review = null, rescue = null;
  let confirm = false, lastSlot = 'main';
  try { lastSlot = settings().getItem(SAVE_KEY + '-active'); } catch {}
  const slot = () => $('mode').value === 'daily' ? 'daily' : 'main';
  const medal = s => s.hints ? 1 : s.undos ? 2 : 3;
  const stars = n => '★'.repeat(n) + '☆'.repeat(3-n);
  function scoreKey(s) { return (s.day || s.mode) + ':' + s.game.level; }
  function record(s) {
    readBests();
    const key = scoreKey(s), value = { stars: medal(s), seconds: s.seconds };
    const old = bests[key];
    if (old && (old.stars > value.stars || (old.stars === value.stars && old.seconds <= value.seconds))) return;
    bests[key] = value;
    const dates = Object.keys(bests).filter(k => /^\d/.test(k)).sort();
    for (const k of dates.slice(0,-90)) delete bests[k];
    try { settings().setItem(RECORD_KEY, JSON.stringify(bests)); }
    catch { saveState = 'unavailable'; }
  }
  function recordText(key) {
    const score = bests[key];
    return score ? stars(score.stars) + ' · ' + timeText(score.seconds) : '—';
  }
  function thumbnail(layout) {
    const tones = ['#e0d0ab','#99af81','#d29360','#72949a','#985e51'];
    const blocks = E.positions(layout).sort((a,b) => a.z-b.z || a.y-b.y).map(({x,y,z}) =>
      '<rect width="8.7" height="9" rx="1.5" x="'+(x*4.5+4-z*.78)+'" y="'+(y*4.6+10-z*2)+'" fill="'+tones[z]+'"/>');
    return '<svg viewBox="0 0 117 88" stroke="#725e48" stroke-width=".5" aria-hidden="true">'+blocks.join('')+'</svg>';
  }
  const art = Object.fromEntries(E.layoutIds.map(id => [id,thumbnail(id)]));
  function showAtlas() {
    const cleared = E.layoutIds.filter(id => bests[id+':'+level]).length;
    $('atlas-title').textContent = t('gallery') + ' · ' + t(level) + '  ' + cleared + '/24';
    $('sheet').textContent = (page+1) + ' / 4';
    $('plates').replaceChildren(...E.layoutIds.slice(page*6,page*6+6).map(id => {
      const btn = document.createElement('button');
      btn.dataset.layout = id;
      btn.innerHTML = art[id] + '<b></b><small></small>';
      btn.querySelector('b').textContent = t(id);
      btn.querySelector('small').textContent = recordText(id+':'+level);
      btn.addEventListener('click', () => {
        $('atlas').close(); $('mode').value = id; changeMode(); $('mode').focus();
      });
      return btn;
    }));
  }
  function setupMenu() {
    for (const id of ['journey','daily',...E.layoutIds]) $('mode').add(new Option(t(id),id));
    if (lastSlot === 'daily' && slots.daily) $('mode').value = 'daily';
    else if (savedSession) {
      $('mode').value = savedSession.mode;
      level = savedSession.game.level;
    } else if (slots.daily) $('mode').value = 'daily';
    for (const host of document.querySelectorAll('.bird,#guide')) host.append($('sparrow').content.cloneNode(true));
    $('trip').onclick = () => { $('mode').value = 'journey'; changeMode(); };
    $('today').onclick = () => { $('mode').value = 'daily'; changeMode(); };
    $('browse').onclick = () => {
      page = Math.floor(Math.max(0,E.layoutIds.indexOf($('mode').value))/6);
      showAtlas(); $('atlas').showModal();
    };
    $('atlas-back').onclick = () => $('atlas').close();
    $('earlier').onclick = () => { page = (page+3)%4; showAtlas(); };
    $('later').onclick = () => { page = (page+1)%4; showAtlas(); };
    for (const b of document.querySelectorAll('[data-level]')) b.onclick = () => {
      level = b.dataset.level; changeMode();
    };
  }
  function changeMode() {
    if (slot() === 'daily' && slots.daily?.day !== today.day) {
      const recent = E.readSave(storage, DAILY_KEY).session;
      if (recent?.day === today.day) slots.daily = recent;
    }
    confirm = false; updateMode();
  }
  function updateMode() {
    const mode = $('mode').value, journey = mode === 'journey', daily = mode === 'daily';
    const layout = journey ? 'garden' : daily ? today.mode : mode;
    const challenge = daily ? today.game.level : level;
    const saved = slots[slot()];
    for (const opt of $('mode').options) opt.textContent = t(opt.value);
    for (const id of ['trip','browse','today']) $(id).setAttribute('aria-pressed',id === (journey?'trip':daily?'today':'browse'));
    for (const b of document.querySelectorAll('[data-level]')) {
      b.disabled = daily;
      b.setAttribute('aria-pressed',challenge === b.dataset.level);
    }
    $('mini').innerHTML = art[layout];
    $('mode-description').textContent = daily ? today.day + ' · ' + t(layout) :
      journey ? t('journeyDesc') : '144 · ' + t('available') + ' × 72';
    const key = (daily ? today.day : mode) + ':' + challenge;
    $('best').textContent = t('best') + '  ' + recordText(key);
    $('challenge').textContent = t(challenge+'Tip');
    $('progress-note').textContent = saved ? [saved.day, t(saved.game.layout),t(saved.game.level),saved.game.history.length+'/72', timeText(saved.seconds)].filter(Boolean).join(' · ') : '';
    $('continue').hidden = !saved;
    $('resume').hidden = !saved;
    $('resume').textContent = t('resume');
    $('review').hidden = !saved?.game.history.length;
    $('restart').hidden = !session || session !== saved;
    $('start').classList.toggle('primary', !saved);
    $('start').textContent = t(confirm ? 'replace' : journey ? 'start' : 'startSingle');
    updateSaveNote();
    if ($('atlas').open) showAtlas();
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
      button.addEventListener('click', event => {
        if (event.detail && panPointer !== null && (!event.pointerId || event.pointerId === panPointer || event.pointerType === 'mouse' || event.sourceCapabilities?.firesTouchEvents)) { panPointer = null; return; }
        choose(tile.id);
      });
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
    const stepY = Math.min(42, Math.max(26, 39 * height / width));
    const designWidth = (Math.max(...state.tiles.map(tile => tile.x)) + 2) * 28 + 24 + maxZ * 3;
    const designHeight = (Math.max(...state.tiles.map(tile => tile.y)) + 2) * stepY + 24 + maxZ * 4.8;
    const fit = Math.min((width - 8) / designWidth, (height - 8) / designHeight, 1.5);
    const scale = Math.max(.08, zoomed ? Math.max(fit * 1.8, 44.1 / 54) : fit);
    const tiny = !zoomed && 54 * scale < 26;
    if (smallTiles !== tiny) { smallTiles = tiny; updateMessage(); }
    $('board').style.width = `${designWidth * scale}px`;
    $('board').style.height = `${designHeight * scale}px`;
    $('board').style.marginTop = `${Math.max(0, (height - designHeight * scale) / 2)}px`;
    $('board').style.setProperty('--rank-size', `${Math.max(9, 54 * scale * .36)}px`);
    for (const tile of state.tiles) {
      const button = tileElements[tile.id];
      if (!button) continue;
      button.style.width = `${54 * scale}px`;
      button.style.height = `${(2 * stepY - 2) * scale}px`;
      button.style.left = `${(tile.x * 28 + (maxZ - tile.z) * 3 + 12) * scale}px`;
      button.style.top = `${(tile.y * stepY + (maxZ - tile.z) * 4.8 + 12) * scale}px`;
      button.style.zIndex = tile.z * 1000 + tile.y * 10 + tile.x;
    }
  }
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function flutter(ids, kind) {
    if (reduced()) return;
    for (const id of ids) {
      const el = tileElements[id];
      if (kind === 'gone') {
        const ghost = el.cloneNode(true);
        ghost.removeAttribute('data-id'); ghost.removeAttribute('data-free');
        ghost.setAttribute('aria-hidden','true');
        ghost.className = 'tile ghost is-free';
        ghost.tabIndex = -1; ghost.inert = true;
        $('board').append(ghost);
        ghost.animate([{opacity:1},{opacity:0,transform:'translateY(-24%) rotate('+(id%2?-9:9)+'deg) scale(.78)'}],
          {duration:260,easing:'ease-out'}).finished.then(() => ghost.remove(), () => ghost.remove());
      } else {
        el.animate(kind === 'block' ? [{boxShadow:'inset 0 0 0 3px #b14d24',transform:'translateX(2px)'},{transform:'translateX(-1px)',offset:.23},{}] :
          [{boxShadow:'inset 0 0 0 3px #688742'},{}],{duration:620});
      }
    }
    $('guide').animate([{transform:'rotate(-8deg)'},{transform:'translateY(-5px) rotate(8deg)'},{}],300);
  }
  function refreshResult() {
    if (!session) return;
    const won = E.status(session.game) === 'won';
    const nextPage = won && session.mode === 'journey' && session.round < 2;
    const finalJourney = won && session.mode === 'journey' && session.round === 2;
    $('result-mark').replaceChildren($('sparrow').content.cloneNode(true));
    $('result-mark').classList.toggle('blocked', !won);
    $('result-chapter').textContent = $('round').textContent + ' · ' + t(session.game.level);
    $('result-title').textContent = t(won ? finalJourney ? 'journeyWon' : 'wonTitle' : 'stuckTitle');
    $('result-text').textContent = won
      ? t('wonText', { count: session.mode === 'journey' ? (session.round + 1) * 144 : 144, time: timeText(session.seconds), hints: session.hints })
      : t('stuckText', { count: E.remaining(session.game) });
    $('award').textContent = won ? stars(medal(session)) + ' · ' + t('undo') + ' × ' + session.undos +
      (nextPage ? '' : '  /  ' + t('best') + ' ' + recordText(scoreKey(session))) : '';
    $('rescue').hidden = !rescue;
    if (rescue) $('rescue').textContent = t('rescue',{n:rescue.count});
    $('next').textContent = t(nextPage ? 'next' : 'menu');
    $('next').classList.toggle('primary',won);
    $('result-undo').disabled = session.game.history.length === 0;
  }
  let previousZoom = false;
  function render() {
    endTrial();
    const state = currentGame(), active = session || savedSession;
    buildBoard(state);
    if (previousZoom !== zoomed) { previousZoom = zoomed; layoutBoard(); }
    const free = new Set(E.freeTiles(state).map(tile => tile.id));
    const removed = new Set(state.removed);
    if (!free.has(focused)) focused = free.values().next().value ?? null;
    const lens = review?.from === 'lens';
    const marked = lens ? [] : review ? session.game.history[review.index] : hinted;
    const z = lens ? review.levels[review.index] : null;
    const siblings = lens && selected !== null ? state.tiles.filter(t => t.z === z && !removed.has(t.id) && t.match === state.tiles[selected].match) : [];
    const release = marked?.length === 2 ? E.released(state,marked) : [];
    for (const tile of state.tiles) {
      const button = tileElements[tile.id], available = free.has(tile.id);
      const twin = available && E.coversTwin(state,tile.id);
      button.hidden = removed.has(tile.id) || (lens && tile.z !== z);
      button.classList.toggle('sibling', siblings.includes(tile));
      button.classList.toggle('is-free', available);
      button.classList.toggle('is-blocked', !available);
      button.classList.toggle('is-selected', !review && selected === tile.id);
      button.classList.toggle('is-hint', !!marked?.includes(tile.id));
      button.classList.toggle('is-twin', twin);
      button.classList.toggle('opening', release.includes(tile.id));
      button.dataset.free = String(available);
      button.setAttribute('aria-disabled', String(!available || !!review));
      button.setAttribute('aria-pressed', String(!review && selected === tile.id));
      button.tabIndex = !review && available && focused === tile.id ? 0 : -1;
      if (!button.hidden) {
        const reason = E.access(state, tile.id).reason;
        const description = t(!review && selected === tile.id ? 'selectedState' : reason);
        const label = t('tileLabel', { face: faceName(tile.face), layer: tile.z + 1, state: description }) + (twin ? ' · '+t('twin') : '');
        button.setAttribute('aria-label', label);
        button.title = label;
      }
    }
    $('board').tabIndex = free.size ? -1 : 0;
    $('remaining').textContent = E.remaining(state);
    $('pairs').textContent = E.pairs(state).length;
    $('time').textContent = timeText(active?.seconds || 0);
    $('round').textContent = active && active.mode !== 'journey' ? t(state.layout) :
      t('round', { current: (active?.round || 0) + 1, total: 3, layout: t(state.layout) });
    $('layers').textContent = [active?.day, t(state.level), t('hint') + ' × ' + (active?.hints || 0), t('undo') + ' × ' + (active?.undos || 0)].filter(Boolean).join(' · ');
    $('progress').value = state.history.length;
    $('undo').disabled = !session || state.history.length === 0;
    $('hint').disabled = !session || E.status(state) !== 'playing';
    $('zoom').disabled = !session;
    $('zoom').setAttribute('aria-pressed', String(zoomed));
    $('zoom-label').removeAttribute('data-i18n');
    $('zoom-label').textContent = t(zoomed ? 'zoomOut' : 'zoomIn');
    $('review-bar').hidden = !review;
    $('tools').hidden = !!review;
    $('help').hidden = !!review;
    $('board').inert = !!review;
    $('inspect').disabled = !!review && !lens;
    $('inspect').setAttribute('aria-pressed', String(lens));
    $('rewind').hidden = lens;
    $('review-bar').classList.toggle('lens', lens);
    $('timeline').setAttribute('aria-label',t(lens ? 'inspect' : 'review'));
    if (review) {
      $('leave').textContent = t(lens ? 'close' : review.from === 'menu' ? 'menu' : 'result');
      const index = review.index;
      if (lens) {
        $('timeline').max = review.levels.length - 1;
        $('timeline').value = index;
        $('previous').disabled = index === 0;
        $('forward').disabled = index === review.levels.length - 1;
        const n = state.tiles.filter(tile => tile.z === z && !removed.has(tile.id)).length;
        $('message').textContent = t('lensStatus',{z:z+1,n}) +
          (selected === null ? '' : ' · ' + faceName(state.tiles[selected].face) + ' × ' + siblings.length);
        return;
      }
      $('timeline').max = session.game.history.length-1;
      $('timeline').value = index;
      $('previous').disabled = index === 0;
      $('forward').disabled = index === session.game.history.length-1;
      const left = E.pairs(E.removePair(state,...marked).state).length;
      $('message').textContent = (index+1) + '/' + session.game.history.length + ' · ' + faceName(state.tiles[marked[0]].face) +
        ' · ' + t('opens',{n:release.length}) + ' · ' + t('available') + ' ' + E.pairs(state).length + ' → ' + left;
    } else updateMessage();
  }
  function checkEnd() {
    if (session && E.status(session.game) !== 'playing') {
      const won = !E.remaining(session.game);
      rescue = won ? null : E.recover(session.game);
      if (won && (session.mode !== 'journey' || session.round === 2)) record(session);
      refreshResult(); closeDialogs(); $('result-dialog').showModal();
      $('result-dialog').scrollTop = 0;
    }
  }
  // Hold a candidate to compare what it would open. No moves, hints or
  // undo entries are recorded. A short tap still commits immediately.
  let trial = null;
  function endTrial(event) {
    if (!trial || (event?.pointerId != null && trial.pointer !== event.pointerId)) return;
    clearTimeout(trial.timer);
    if (trial.shown) {
      if (trial.pointer != null) panPointer = trial.pointer;
      for (const id of trial.pair) tileElements[id].classList.remove('lifted');
      for (const id of trial.opens) tileElements[id].classList.remove('uncovered');
      updateMessage();
    }
    trial = null;
  }
  function tryPair(id, pointer = null) {
    if (trial || !session || selected === null || review || anyDialog()) return;
    const game = session.game, pair = [selected, id];
    const after = E.removePair(game, ...pair);
    if (!after.ok) return;
    trial = { pair, pointer };
    const show = () => {
      trial.shown = true;
      trial.opens = E.released(game, pair);
      for (const n of pair) tileElements[n].classList.add('lifted');
      for (const n of trial.opens) tileElements[n].classList.add('uncovered');
      $('message').textContent = t('opens', { n: trial.opens.length }) +
        ' · ' + t('available') + ' ' + E.pairs(game).length + ' → ' + E.pairs(after.state).length;
    };
    if (pointer === null) show();
    else trial.timer = setTimeout(show, 320);
  }
  $('board').addEventListener('pointerdown', event => {
    const tile = event.target.closest('.tile');
    if (tile && event.button === 0 && event.isPrimary) tryPair(+tile.dataset.id, event.pointerId);
  });
  $('board').addEventListener('contextmenu', event => {
    if (trial) event.preventDefault();
  });
  window.addEventListener('pointerup', endTrial);
  window.addEventListener('pointercancel', endTrial);
  window.addEventListener('blur', endTrial);
  $('board').addEventListener('keydown', event => {
    if (event.key === 'Shift' && !event.repeat) tryPair(focused);
  });
  window.addEventListener('keyup', event => {
    if (event.key === 'Shift' && trial?.pointer === null) endTrial();
  });
  function choose(id) {
    if (!session || anyDialog() || review) return;
    const game = session.game, tile = game.tiles[id], availability = E.access(game,id);
    if (!tile || availability.reason === 'removed') return;
    if (!availability.free) {
      flutter(E.blockers(game,id),'block');
      announce(availability.covered ? 'coveredMessage' : 'sidesMessage'); return;
    }
    const keyboardFocus = $('board').contains(document.activeElement) && document.activeElement.matches(':focus-visible');
    focused = id;
    if (selected === id) { selected = null; hinted = []; announce('welcome'); render(); return; }
    if (selected === null) {
      selected = id;
      if (hinted.includes(id)) {
        const other = hinted.find(n => n !== id);
        hinted = [other];
        if (zoomed) tileElements[other].scrollIntoView({ block:'center',inline:'center',behavior:'instant' });
      } else hinted = [];
      announce(E.coversTwin(game,id) ? 'twin' : 'selected',{ faceId: tile.face }); render(); return;
    }
    hinted = [];
    const pair = [selected,id], result = E.removePair(game,...pair);
    if (!result.ok) { selected = id; announce('different'); render(); return; }
    const opened = E.released(game,pair);
    flutter(pair,'gone');
    session = { ...session, game: result.state };
    selected = null;
    const trapped = session.game.tiles.some(other => other.match === tile.match && !session.game.removed.includes(other.id) && E.coversTwin(session.game,other.id));
    announce(trapped ? 'trap' : 'gain', { n: opened.length, count:E.remaining(session.game) });
    save(); render();
    flutter(opened,'free');
    if (keyboardFocus && focused !== null) tileElements[focused].focus({ preventScroll: !zoomed });
    checkEnd();
  }
  function rollback(game, path) {
    const count = session.game.history.length - game.history.length;
    session = { ...session, game, undos:session.undos + count, hints:session.hints + (path ? 1 : 0) };
    selected = null; hinted = path ? path[0] : [];
    review = null; rescue = null;
    closeDialogs();
    announce(path ? 'verified' : count === 1 ? 'undoDone' : 'rolled', {n:path ? E.released(game,path[0]).length : count});
    save(); render();
    if (zoomed) tileElements[hinted[0] ?? focused]?.scrollIntoView({ block:'center',inline:'center' });
  }
  function undo() {
    if (!session || !session.game.history.length) return;
    rollback(E.undo(session.game));
  }
  function showHint() {
    if (!session || anyDialog() || review) return;
    const suggestion = E.hint(session.game);
    if (!suggestion) { announce('noHint'); checkEnd(); return; }
    selected = null; hinted = suggestion.pair; focused = hinted[0];
    session = { ...session, hints: session.hints + 1 };
    announce(suggestion.certified ? 'verified' : 'hintLegal',{n:E.released(session.game,hinted).length});
    save(); render();
    if (zoomed) tileElements[hinted[0]].scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
  }
  function reviewStep(index) {
    const g = session.game;
    review.index = index;
    if (review.from === 'lens') { render(); return; }
    review.game = {...g, history:g.history.slice(0,index), removed:g.removed.slice(0,index*2)};
    render();
  }
  function openReview(from) {
    if (from === 'menu') activate();
    closeDialogs(); zoomed = false; selected = null; hinted = [];
    review = {from};
    reviewStep(session.game.history.length-1);
    $('timeline').focus();
  }
  function exitReview() {
    const from = review.from;
    review = null;
    if (from === 'lens') { render(); $('inspect').focus({preventScroll:true}); return; }
    announce('welcome'); render();
    if (from === 'menu') openMenu(); else checkEnd();
  }
  function openMenu() {
    readBests();
    closeDialogs();
    if (today.day !== dayStamp()) today = E.daily(dayStamp());
    if (session) {
      $('mode').value = session.day ? 'daily' : session.mode;
      if (!session.day) level = session.game.level;
      save();
    }
    render(); changeMode(); $('menu-dialog').showModal();
    ($('resume').hidden ? $('start') : $('resume')).focus({preventScroll:true});
  }
  function begin() {
    if (slot() === 'daily' && today.day !== dayStamp()) { today = E.daily(dayStamp()); changeMode(); }
    const previous = slots[slot()];
    if (previous?.game.history.length && E.remaining(previous.game) && !confirm) {
      confirm = true; updateMode(); return;
    }
    session = slot() === 'daily' ? E.daily(today.day) : E.createSession($('mode').value, newSeed(),level);
    savedSession = null; selected = null; focused = null; hinted = []; zoomed = false; fraction = 0;
    closeDialogs(); announce('welcome'); save(); rememberSlot(); render();
    $('viewport').scrollTo(0, 0);
  }
  function activate() {
    const next = slots[slot()];
    if (session !== next) {
      selected = null; focused = null; hinted = []; zoomed = false; fraction = 0;
      session = next; savedSession = null;
    }
  }
  function resume() {
    activate();
    if (!session) return;
    closeDialogs(); save(); rememberSlot(); if (!selected && !hinted.length) announce('welcome'); render(); checkEnd();
  }
  function restart() {
    if (!session) return;
    session = { ...session, game: E.restart(session.game), undos:session.undos + session.game.history.length };
    selected = null; focused = null; hinted = []; zoomed = false;
    closeDialogs(); announce('welcome'); save(); render();
  }
  $('rescue').onclick = () => { if (rescue) rollback(rescue.game,rescue.path); };
  $('inspect').onclick = () => {
    if (review) { exitReview(); return; }
    const g = session.game;
    const levels = [...new Set(g.tiles.filter(t => !g.removed.includes(t.id)).map(t => t.z))].sort((a,b)=>a-b);
    zoomed = false;
    review = { from:'lens', levels };
    reviewStep(selected === null ? levels.length-1 : levels.indexOf(g.tiles[selected].z));
    $('timeline').focus();
  };
  $('review').onclick = () => openReview('menu');
  $('result-review').onclick = () => openReview('result');
  $('timeline').oninput = e => reviewStep(+e.target.value);
  $('previous').onclick = () => reviewStep(review.index-1);
  $('forward').onclick = () => reviewStep(review.index+1);
  $('leave').onclick = exitReview;
  $('rewind').onclick = () => rollback(review.game);


  function showHelp(origin) {
    helpReturn = origin; closeDialogs();
    $('close-help').textContent = t(origin === 'menu' ? 'menu' : 'close');
    $('close-help').removeAttribute('data-i18n');
    $('help-dialog').showModal(); $('help-dialog').scrollTop = 0;
  }
  function closeHelp() {
    closeDialogs();
    if (helpReturn === 'menu' || !session) { changeMode(); $('menu-dialog').showModal(); }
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
  $('mode').addEventListener('change', changeMode);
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
  $('menu-dialog').addEventListener('cancel', event => { event.preventDefault(); if (session) { closeDialogs(); checkEnd(); } });
  $('help-dialog').addEventListener('cancel', event => { event.preventDefault(); closeHelp(); });
  $('result-dialog').addEventListener('cancel', event => { event.preventDefault(); });

  $('board').addEventListener('keydown', event => {
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    if (review || !event.key.startsWith('Arrow') || !session || anyDialog()) return;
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
    if (review) { if (event.key === 'Escape') { event.preventDefault(); exitReview(); } return; }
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
  let drag = null, panPointer = null;
  $('viewport').addEventListener('pointerdown', event => {
    panPointer = null;
    if (!zoomed || event.pointerType !== 'mouse' || event.button !== 0) return;
    drag = { x: event.clientX, y: event.clientY, left: $('viewport').scrollLeft, top: $('viewport').scrollTop, moved: false, pointer: event.pointerId };
  });
  window.addEventListener('pointermove', event => {
    if (!drag || event.pointerId !== drag.pointer) return;
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 6) return;
    endTrial(event);
    drag.moved = true;
    $('viewport').scrollLeft = drag.left - dx; $('viewport').scrollTop = drag.top - dy;
  });
  const stopDrag = event => {
    if (event.pointerId !== drag?.pointer) return;
    if (drag.moved && event.type === 'pointerup') panPointer = event.pointerId;
    drag = null;
  };
  window.addEventListener('pointerup', stopDrag); window.addEventListener('pointercancel', stopDrag);

  // The compact-tile hint can change the available height. Measure after layout.
  let boardFrame = 0;
  new ResizeObserver(() => {
    if (!boardFrame) boardFrame = requestAnimationFrame(() => {
      boardFrame = 0;
      layoutBoard();
    });
  }).observe($('viewport'));
  window.BooplandDay?.onChange(() => {
    today = E.daily(dayStamp());
    if ($('menu-dialog').open && slot() === 'daily') changeMode();
  });
  window.addEventListener('boopland:languagechange', () => {
    render(); updateMode(); if ($('result-dialog').open) refreshResult(); $('close-help').textContent = t(helpReturn === 'menu' ? 'menu' : 'close');
  });
  document.addEventListener('visibilitychange', () => { lastTick = performance.now(); if (document.hidden) save(); });
  window.addEventListener('pagehide', save);
  window.addEventListener('pageshow', () => { lastTick = performance.now(); });
  window.setInterval(() => {
    const now = performance.now(), delta = Math.min(2, (now - lastTick) / 1000);
    lastTick = now;
    if (!session || (review && review.from !== 'lens') || document.hidden || anyDialog() || E.status(session.game) !== 'playing') return;
    fraction += delta;
    const whole = Math.floor(fraction);
    if (whole) {
      fraction -= whole; session = { ...session, seconds: session.seconds + whole };
      $('time').textContent = timeText(session.seconds);
      if (session.seconds % 5 === 0) save();
    }
  }, 500);

  setupMenu(); I.apply();
  if (window.BooplandFeed) {
    $('mode').value = E.layoutIds[window.BooplandFeed.pick(E.layoutIds.length)];
    begin();
  } else openMenu();
})();
