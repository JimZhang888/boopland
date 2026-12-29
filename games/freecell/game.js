(() => {
  'use strict';
  const E = window.FreeCellEngine, I = window.BooplandI18n;
  const $ = id => document.getElementById(id);
  const t = (key, values) => I.t(`freecell.${key}`, values);
  const SAVE_KEY = 'boopland-freecell-v1';
  const storage = window.BooplandProgress();
  const COURSE = [1, 617, 2];
  const SYMBOLS = ['♣', '♦', '♥', '♠'];
  let game = E.newGame(COURSE[0]), mode = 'notebook', page = 0, elapsed = 0;
  let selected = null, hintMove = null, hintIndex = 0, storageOkay = true;
  let message = { key: 'ready', values: {}, error: false };
  let dialogType = null, inspectIndex = 0, wonShown = false, stuckShown = false, previousFocus = null;
  let lastClock = performance.now(), lastSave = 0, lastCardClick = null;

  function restore() {
    try {
      const raw = storage.getItem(SAVE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (!data || data.version !== 1 || !['notebook', 'single', 'daily'].includes(data.mode) || !Number.isInteger(data.page) || data.page < 0 || data.page > 2 || !Number.isFinite(data.elapsed) || data.elapsed < 0 || data.elapsed > 31536000000) throw new Error('save');
      const loaded = E.deserialize(data.game);
      if (!loaded.ok || (data.mode === 'notebook' && loaded.game.board.seed !== COURSE[data.page])) {
        // Keep the notebook bookmark but never reuse an invalid turn history.
        if (data.mode === 'notebook') { page = data.page; game = E.newGame(COURSE[page]); }
        throw new Error('save');
      }
      game = loaded.game; mode = data.mode; page = data.page; elapsed = data.elapsed;
      message.key = 'saveRecovered';
    } catch (error) {
      if (error && (error.name === 'SecurityError' || error.name === 'QuotaExceededError')) storageOkay = false;
      else message.key = 'corruptSave';
    }
  }
  const dailySeed = (now=new Date()) => now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
  let sessionOnly=false;
  function persist(checkpoint = false) {
    try {
      if (checkpoint && storage.canCheckpoint?.(SAVE_KEY) === false) return;
      sessionOnly=false;
      const day=dailySeed();
      if(mode==='daily' && game.board.seed!==day){
        let peer;
        try { peer=JSON.parse(storage.getItem(SAVE_KEY)); } catch {}
        if(peer?.mode==='daily' && E.deserialize(peer.game).game?.board.seed===day){
          sessionOnly=true;
          renderSave();
          return;
        }
      }
      storage.setItem(SAVE_KEY, JSON.stringify({ version: 1, game: E.serialize(game), mode, page, elapsed }));
      storageOkay = true;
    } catch { storageOkay = false; }
    renderSave();
  }
  function renderSave() {
    $('save-mark').classList.toggle('unavailable', !storageOkay || sessionOnly);
    $('save-mark').textContent = storageOkay && !sessionOnly ? '✓' : '!';
    $('save-mark').title = sessionOnly ? BooplandI18n.t('common.sessionOnly') : t(storageOkay ? 'saved' : 'saveUnavailable');
    $('save-mark').setAttribute('aria-label', $('save-mark').title);
  }
  const shortRank = c => ({ 1: 'A', 11: 'J', 12: 'Q', 13: 'K' })[E.rank(c)] || String(E.rank(c));
  function cardName(c) {
    const r = E.rank(c), rank = ({ 1: 'rankA', 11: 'rankJ', 12: 'rankQ', 13: 'rankK' })[r];
    return t('cardName', { suit: t(`suit${E.suit(c)}`), rank: rank ? t(rank) : r });
  }
  const placeName = ref => ref.type === 'foundation' ? t('foundation', { suit: t(`suit${ref.index}`) }) : t(ref.type, { n: ref.index + 1 });
  function pip(suit, rank = '') {
    const icon = document.createElement('i');
    icon.className = 'ink-pip';
    icon.dataset.suit = SYMBOLS[suit];
    icon.dataset.rank = rank;
    icon.setAttribute('aria-hidden', 'true');
    return icon;
  }
  function face(node, c, exposed = true) {
    node.classList.add('occupied'); node.classList.toggle('red', E.red(c));
    const rank = document.createElement('span'); rank.className = 'rank-line'; rank.setAttribute('aria-hidden', 'true');
    const number = document.createElement('span'); number.textContent = shortRank(c);
    rank.append(number, pip(E.suit(c)));
    node.append(rank);
    if (exposed) {
      const center = pip(E.suit(c), shortRank(c));
      center.classList.add('center-suit');
      const corner = rank.cloneNode(true);
      corner.className = 'corner';
      node.append(center, corner);
    }
  }
  function makeButton(className, text, action) {
    const button = document.createElement('button'); button.type = 'button'; button.className = className;
    if (text) button.textContent = text;
    if (action) button.addEventListener('click', action);
    return button;
  }
  function refData(node, type, index, depth) {
    node.dataset.type = type; node.dataset.index = index;
    if (depth !== undefined) node.dataset.depth = depth;
    node.dataset.focus = `${type}-${index}-${depth ?? 'pile'}`;
  }
  function legalDestination(type, index) {
    return selected && E.checkMove(game.board, { from: { type: selected.type, index: selected.index }, to: { type, index }, count: selected.count }).ok;
  }
  function highlighted(type, index) { return hintMove && hintMove.to.type === type && hintMove.to.index === index; }
  function formatTime() {
    const s = Math.floor(elapsed / 1000);
    return `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;
  }
  function renderTime() { $('timer').textContent = formatTime(); $('timer').setAttribute('aria-label', t('time', { value: formatTime() })); }
  function render() {
    const board = game.board, focus = document.activeElement?.dataset.focus;
    document.title = t('pageTitle');
    $('journey').textContent = t(mode, { n: page + 1 });
    $('seed').textContent = `#${board.seed}`;
    $('seed-button').classList.toggle('long-seed', board.seed >= 10000);
    $('seed-button').setAttribute('aria-label', `${$('journey').textContent} · ${t('seed', { n: board.seed })}`);
    $('seed-button').title = t('seed', { n: board.seed });
    $('moves').textContent = t('moves', { n: board.moves });
    $('cell-label').textContent = t('freeCells', { n: board.cells.filter(c => c === null).length });
    $('foundation-label').textContent = t('foundations', { n: board.foundations.reduce((a, b) => a + b, 0) });
    renderTime(); renderSave();
    $('undo').disabled = game.history.length === 0;
    $('hint').disabled = E.isWon(board);
    $('collect').disabled = E.collectMoves(board).length === 0;
    $('piles').replaceChildren(); $('columns').replaceChildren();
    for (const type of ['cell', 'foundation']) for (let index = 0; index < 4; index++) {
      const b = makeButton(`pile ${type}`); refData(b, type, index);
      const c = type === 'cell' ? board.cells[index] : board.foundations[index] ? E.card(board.foundations[index], index) : null;
      if (c !== null) face(b, c);
      else if (type === 'foundation') b.append(pip(index));
      b.setAttribute('aria-label', `${placeName({ type, index })} · ${c === null ? t('empty') : cardName(c)}`);
      b.classList.toggle('selected', type === 'cell' && selected?.type === 'cell' && selected.index === index);
      b.setAttribute('aria-pressed', String(type === 'cell' && selected?.type === 'cell' && selected.index === index));
      b.classList.toggle('possible', !!legalDestination(type, index)); b.classList.toggle('hint-target', !!highlighted(type, index));
      $('piles').append(b);
    }
    board.columns.forEach((cards, index) => {
      const col = document.createElement('div'); col.className = 'column';
      const number = makeButton('column-number', null, () => showDialog('inspect', index));
      number.textContent = String(index + 1);
      number.setAttribute('aria-label', t('inspect', { n: index + 1 })); number.title = t('inspect', { n: index + 1 }); number.dataset.focus = `inspect-${index}`;
      const area = document.createElement('div'); area.className = 'column-area'; area.dataset.column = index;
      const blank = makeButton(`column-space${cards.length ? '' : ' empty'}`); refData(blank, 'column', index);
      if (cards.length) blank.tabIndex = -1;
      blank.setAttribute('aria-label', `${t('column', { n: index + 1 })} · ${cards.length ? t('table') : t('empty')}`); area.append(blank);
      cards.forEach((c, depth) => {
        const b = makeButton('card'); refData(b, 'column', index, depth); face(b, c, depth === cards.length - 1);
        const count = cards.length - depth;
        b.setAttribute('aria-label', t('cardLocation', { place: t('column', { n: index + 1 }), card: cardName(c), n: depth + 1, count: count <= E.runLength(cards) ? count : 0 }));
        b.classList.toggle('selected', selected?.type === 'column' && selected.index === index && depth >= cards.length - selected.count);
        b.setAttribute('aria-pressed', String(b.classList.contains('selected')));
        area.append(b);
      });
      const target = area.lastElementChild;
      target.classList.toggle('possible', !!legalDestination('column', index));
      target.classList.toggle('hint-target', !!highlighted('column', index));
      col.append(number, area); $('columns').append(col);
    });
    renderMessage(); layout();
    if (focus) document.querySelector(`[data-focus="${focus}"]`)?.focus({ preventScroll: true });
  }
  function layout() {
    const areas = document.querySelectorAll('.column-area');
    const { width, height } = areas[0].getBoundingClientRect();
    // Reserve six readable strips for the opening deal. Only compress longer columns.
    const cardHeight = Math.min(width * 1.65, Math.max(38, height * .39), height);
    const spacing = Math.min(cardHeight * .72, (height - cardHeight) / 6);
    areas.forEach((area, i) => {
      const strips = Math.max(1, game.board.columns[i].length - 1);
      // On short screens shorten the exposed card before squeezing ranks below 16px.
      const faceHeight = Math.min(cardHeight, Math.max(42, height - strips * 16));
      const step = Math.min(spacing, (height - faceHeight) / strips);
      area.style.setProperty('--card-height', `${faceHeight}px`);
      area.style.setProperty('--step', `${step}px`);
      area.classList.toggle('stacked', width < 68 && step >= 41);
      area.querySelectorAll('.card').forEach((node, n) => { node.style.top = `${n * step}px`; });
    });
  }
  function renderMessage() {
    const values = { ...message.values };
    if (message.key === 'hintText' && hintMove) {
      values.card = cardName(E.movingCards(game.board, hintMove)[0]);
      values.extra = hintMove.count > 1 ? t('hintExtra', { n: hintMove.count - 1 }) : '';
      values.place = placeName(hintMove.to);
    }
    $('feedback').textContent = t(message.key, values);
    $('feedback').classList.toggle('error', !!message.error);
    $('feedback').classList.toggle('suggestion', message.key === 'hintText');
  }
  function say(key, values = {}, error = false) { message = { key, values, error }; renderMessage(); }
  const errorKey = code => `error${code[0].toUpperCase()}${code.slice(1)}`;
  function explainError(result) { say(result.error === 'capacity' ? 'capacityNote' : errorKey(result.error), { capacity: result.capacity }, true); }
  function choose(type, index, depth) {
    const board = game.board;
    if (E.isWon(board)) { showDialog('won'); return; }
    if (selected && (selected.type !== type || selected.index !== index)) {
      const move = { from: { type: selected.type, index: selected.index }, to: { type, index }, count: selected.count };
      const result = E.play(game, move);
      if (result.ok) { commit(result.game, 'moveDone', { n: move.count }); return; }
      explainError(result); return;
    }
    if (type === 'foundation') { say('askSelect'); return; }
    const count = type === 'column' ? depth === undefined ? 1 : board.columns[index].length - depth : 1;
    if ((type === 'column' && !board.columns[index].length) || (type === 'cell' && board.cells[index] === null)) { say('askSelect'); return; }
    if (type === 'column' && count > E.runLength(board.columns[index])) {
      if (E.park(board, index, depth).length) showDialog('inspect', index);
      else say('errorSequence', {}, true);
      return;
    }
    const same = selected && selected.type === type && selected.index === index && selected.count === count;
    selected = same ? null : { type, index, count }; hintMove = null;
    message = { key: selected ? 'selected' : 'ready', values: { n: count } }; render();
  }
  function commit(next, key, values = {}) {
    const undoing = key === 'undone';
    const turn = (undoing ? game : next).history.at(-1);
    game = next; selected = null; hintMove = null; hintIndex = 0; lastCardClick = null; message = { key, values };
    wonShown = false; stuckShown = false; persist(); render(); checkEnding();
    for (const move of turn?.moves || []) {
      const { type, index } = undoing ? move.from : move.to;
      const target = type === 'column' ? $('columns').children[index].querySelector('.card:last-child')
        : document.querySelector(`[data-focus="${type}-${index}-pile"]`);
      target?.classList.add('landed');
    }
  }
  function checkEnding() {
    if (E.isWon(game.board)) { if (!wonShown) { wonShown = true; showDialog('won'); } }
    else if (!stuckShown && !E.listMoves(game.board, true).length) { stuckShown = true; showDialog('stuck'); }
  }
  function undo() {
    if (!game.history.length) return;
    closeDialog(); commit(E.undo(game), 'undone');
  }
  function hint() {
    if (E.isWon(game.board)) return;
    lastCardClick = null;
    const previous = game.history.at(-1)?.moves.at(-1);
    const candidates = E.hints(game.board, previous);
    if (!candidates.length) { say('hintNone', {}, true); return; }
    hintMove = candidates[hintIndex++ % candidates.length];
    selected = { ...hintMove.from, count: hintMove.count };
    message = { key: 'hintText', values: {} }; render();
  }
  function start(seed, nextMode, nextPage = 0) {
    closeDialog(); mode = nextMode; page = nextPage; elapsed = 0; lastClock = performance.now();
    commit(E.newGame(seed), 'ready');
  }
  function paragraph(key, className = '') {
    const p = document.createElement('p'); p.className = className; p.textContent = t(key); return p;
  }
  function dialogAction(parent, key, action, primary = false) { parent.append(makeButton(primary ? 'primary' : '', t(key), action)); }
  function showDialog(type, index) {
    lastCardClick = null;
    if (!$('dialog').open) previousFocus = document.activeElement?.dataset.focus || document.activeElement?.id;
    dialogType = type;
    if (index !== undefined) inspectIndex = index;
    buildDialog();
    if (!$('dialog').open) {
      $('dialog').showModal();
      $('dialog').scrollTop = 0;
    }
  }
  function closeDialog() {
    if (!$('dialog').open) return;
    $('dialog').close(); dialogType = null; lastClock = performance.now();
    const previous = document.querySelector(`[data-focus="${previousFocus}"]`) || $(previousFocus);
    previous?.focus({ preventScroll: true });
  }
  function buildDialog() {
    const body = $('dialog-content'); body.className = 'dialog-body'; body.replaceChildren();
    const type = dialogType;
    $('dialog').scrollTop = 0;
    $('dialog-title').textContent = type === 'rules' ? t('rules') : type === 'new' ? t('newTitle') : type === 'restart' ? t('restartTitle') : type === 'inspect' ? t('column', { n: inspectIndex + 1 }) : type === 'stuck' ? t('stuck') : t(mode === 'notebook' && page === 2 ? 'finishedNotebook' : 'won');
    if (type === 'rules') {
      const example = document.createElement('div');
      example.className = 'move-example';
      example.setAttribute('aria-hidden', 'true');
      // The six of spades moves from a free cell onto the seven of diamonds.
      for (const c of [E.card(6, 3), E.card(7, 1), E.card(6, 3)]) {
        const card = document.createElement('span');
        face(card, c);
        example.append(card);
      }
      body.append(paragraph('ruleGoal'), example);
      ['ruleBuild', 'ruleCell', 'ruleControl', 'ruleCapacity', 'ruleKeys', 'ruleHint', 'ruleSave', 'ruleDuration'].forEach(key => body.append(paragraph(key)));
    } else if (type === 'new') {
      body.append(paragraph('newWarning', 'note'));
      const options = document.createElement('div'); options.className = 'new-options';
      const notebook = makeButton('wide primary', t('startNotebook'), () => start(COURSE[0], 'notebook')); options.append(notebook);
      dialogAction(options, 'startDaily', () => start(dailySeed(), 'daily'));
      dialogAction(options, 'startRandom', () => { const a = new Uint32Array(1); try { crypto.getRandomValues(a); } catch { a[0] = Math.floor(Math.random() * 4294967296); } start(a[0] % E.MAX_SEED + 1, 'single'); });
      body.append(options);
      const form = document.createElement('form'); form.className = 'seed-form';
      const label = document.createElement('label'); label.htmlFor = 'seed-input'; label.textContent = t('seedLabel');
      const input = document.createElement('input'); input.id = 'seed-input'; input.type = 'text'; input.inputMode = 'numeric'; input.maxLength = 9; input.pattern = '[0-9]+'; input.value = String(game.board.seed); input.autocomplete = 'off';
      const submit = makeButton('', t('start')); submit.type = 'submit';
      const error = document.createElement('p'); error.className = 'modal-error'; error.id = 'seed-error'; error.setAttribute('role', 'alert'); input.setAttribute('aria-describedby', 'seed-error');
      form.noValidate = true;
      form.addEventListener('submit', event => { event.preventDefault(); const value = input.value.trim(); const seed = Number(value); if (!/^\d{1,9}$/.test(value) || !E.seedValid(seed)) { error.textContent = t('seedInvalid'); input.setAttribute('aria-invalid', 'true'); input.focus(); } else start(seed, 'single'); });
      form.append(label, input, submit); body.append(form, error);
      const actions = document.createElement('div'); actions.className = 'dialog-actions';
      dialogAction(actions, 'restart', () => showDialog('restart')); dialogAction(actions, 'continue', closeDialog); body.append(actions);
    } else if (type === 'restart') {
      body.append(paragraph('restartBody'));
      const actions = document.createElement('div'); actions.className = 'dialog-actions';
      dialogAction(actions, 'confirmRestart', () => start(game.board.seed, mode, page), true); dialogAction(actions, 'continue', closeDialog); body.append(actions);
    } else if (type === 'inspect') {
      body.append(paragraph('inspectBody', 'note'), paragraph('parkRule', 'note'));
      const cards = game.board.columns[inspectIndex], length = E.runLength(cards);
      if (!cards.length) body.append(paragraph('noCards'));
      const list = document.createElement('div'); list.className = 'inspect-list';
      cards.forEach((c, depth) => {
        const count = cards.length - depth;
        const park = count > length ? E.park(game.board, inspectIndex, depth) : [];
        const label = t(park.length ? 'uncover' : count > length ? 'covered' : 'inspectCard', {
          card: `${SYMBOLS[E.suit(c)]} ${cardName(c)}`, n: count > length ? count - 1 : count
        });
        const b = makeButton(E.red(c) ? 'red' : '', label, () => {
          closeDialog();
          if (park.length) {
            const result = E.playTurn(game, park);
            if (!result.ok) { explainError(result); return; }
            commit(result.game, 'moveDone', { n: park.length });
            if ($('dialog').open) return;
          }
          selected = null;
          choose('column', inspectIndex, depth);
        });
        b.classList.toggle('park', !!park.length);
        b.disabled = count > length && !park.length;
        b.classList.toggle('selected', selected?.type === 'column' && selected.index === inspectIndex && count <= selected.count);
        list.append(b);
      }); body.append(list);
    } else {
      if (type === 'won') {
        const art = document.createElement('div'); art.className = 'result-art';
        SYMBOLS.forEach((_, suit) => art.append(pip(suit, 'K')));
        body.append(art);
      }
      body.append(paragraph(type === 'stuck' ? 'stuckBody' : mode === 'notebook' && page === 2 ? 'finishedBody' : 'wonBody'));
      const stats = document.createElement('div'); stats.className = 'result-stats';
      stats.textContent = `${t('moves', { n: game.board.moves })} · ${formatTime()}`; body.append(stats);
      const actions = document.createElement('div'); actions.className = 'dialog-actions';
      if (type === 'won') {
        if (mode === 'notebook' && page < 2) dialogAction(actions, 'next', () => start(COURSE[page + 1], 'notebook', page + 1), true);
        else dialogAction(actions, 'playAgain', () => showDialog('new'), true);
      } else dialogAction(actions, 'restart', () => showDialog('restart'));
      if (game.history.length) dialogAction(actions, 'undo', undo);
      dialogAction(actions, 'continue', closeDialog); body.append(actions);
    }
  }
  $('table').addEventListener('click', event => {
    const node = event.target.closest('[data-type]'); if (!node) return;
    const stamp = performance.now(), key = node.dataset.focus;
    if (lastCardClick?.key === key && stamp - lastCardClick.time < 360 && sendToFoundation(node)) { lastCardClick = null; return; }
    lastCardClick = { key, time: stamp };
    choose(node.dataset.type, Number(node.dataset.index), node.dataset.depth === undefined ? undefined : Number(node.dataset.depth));
  });
  function sendToFoundation(node) {
    if (node.dataset.type === 'foundation') return false;
    const type = node.dataset.type, index = Number(node.dataset.index);
    if (type === 'column' && Number(node.dataset.depth) !== game.board.columns[index].length - 1) return false;
    const c = type === 'cell' ? game.board.cells[index] : game.board.columns[index].at(-1);
    if (c === null || c === undefined) return false;
    const result = E.play(game, { from: { type, index }, to: { type: 'foundation', index: E.suit(c) }, count: 1 });
    if (result.ok) { commit(result.game, 'moveDone', { n: 1 }); return true; }
    return false;
  }
  $('undo').addEventListener('click', undo); $('hint').addEventListener('click', hint);
  $('collect').addEventListener('click', () => {
    const moves = E.collectMoves(game.board); if (!moves.length) { say('collectNone'); return; }
    const result = E.playTurn(game, moves); if (result.ok) commit(result.game, 'collectDone', { n: moves.length });
  });
  $('help').addEventListener('click', () => showDialog('rules'));
  $('new-game').addEventListener('click', () => showDialog('new')); $('seed-button').addEventListener('click', () => showDialog('new'));
  $('close-dialog').addEventListener('click', closeDialog);
  $('dialog').addEventListener('cancel', event => { event.preventDefault(); closeDialog(); });
  document.addEventListener('keydown', event => {
    if (event.target.matches('input,textarea,select') || $('dialog').open || event.altKey) return;
    const key = event.key.toLowerCase();
    if ((event.ctrlKey || event.metaKey) && (key !== 'z' || event.shiftKey)) return;
    if (['z', 'h', 'n', 'escape'].includes(key)) {
      lastCardClick = null;
      event.preventDefault();
      if (key === 'z') undo(); else if (key === 'h') hint(); else if (key === 'n') showDialog('new'); else { selected = null; hintMove = null; message = { key: 'ready', values: {} }; render(); }
      return;
    }
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key) || !event.target.dataset.type) return;
    event.preventDefault(); const current = event.target, type = current.dataset.type, index = Number(current.dataset.index), depth = Number(current.dataset.depth);
    let next;
    if (type === 'column') {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        const i = Math.max(0, Math.min(7, index + (event.key === 'ArrowLeft' ? -1 : 1)));
        const d = Math.min(Number.isNaN(depth) ? game.board.columns[i].length - 1 : depth, game.board.columns[i].length - 1);
        next = document.querySelector(`[data-focus="column-${i}-${d < 0 ? 'pile' : d}"]`);
      } else {
        const d = (Number.isNaN(depth) ? game.board.columns[index].length - 1 : depth) + (event.key === 'ArrowUp' ? -1 : 1);
        next = d < 0 ? $('piles').children[index] : document.querySelector(`[data-focus="column-${index}-${Math.min(d, game.board.columns[index].length - 1)}"]`);
      }
    } else {
      const i = index + (type === 'foundation' ? 4 : 0);
      if (event.key === 'ArrowDown') next = document.querySelector(`[data-focus="column-${i}-${game.board.columns[i].length ? 0 : 'pile'}"]`);
      else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') next = $('piles').children[Math.max(0, Math.min(7, i + (event.key === 'ArrowLeft' ? -1 : 1)))];
    }
    next?.focus({ preventScroll: true });
  });
  window.addEventListener('boopland:languagechange', () => { I.apply(); render(); if ($('dialog').open) buildDialog(); });
  window.addEventListener('resize', layout);
  if (window.ResizeObserver) new ResizeObserver(layout).observe($('columns'));
  window.addEventListener('pagehide', () => persist(true));
  document.addEventListener('visibilitychange', () => { lastClock = performance.now(); if (document.hidden) persist(true); });
  setInterval(() => {
    const now = performance.now(), delta = Math.max(0, Math.min(now - lastClock, 2000)); lastClock = now;
    if (!document.hidden && !$('dialog').open && !E.isWon(game.board)) { elapsed += delta; renderTime(); }
    if (now - lastSave > 10000) { persist(true); lastSave = now; }
  }, 1000);
  restore(); render(); persist(); checkEnding();
})();
