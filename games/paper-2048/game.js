/* UI controller. engine.js owns all rules and persistent game state. */
(() => {
  'use strict';
  const E = window.Paper2048;
  const I = window.BooplandI18n;
  const $ = id => document.getElementById(id);
  const t = (key, values) => I.t('paper2048.' + key, values);
  const SAVE_KEY = 'boopland-paper-2048-v1';
  const board = $('board');
  const layer = $('tile-layer');
  const dialog = $('dialog');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let game;
  let best = 0;
  let storageAvailable = true;
  let busy = false;
  let queuedDirection = null;
  let modalType = null;
  let lastFocus = null;
  let message = { key: 'ready' };
  let pointer = null;
  let gainTimer;

  function freshSeed() {
    try { return crypto.getRandomValues(new Uint32Array(1))[0]; }
    catch { return (Date.now() ^ Math.floor(performance.now() * 1000)) >>> 0; }
  }
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    const saved = E.deserialize(raw);
    if (saved) { game = saved.game; best = saved.best; message = { key: 'resumed' }; }
    else if (raw !== null) message = { key: 'recovered' };
  } catch { storageAvailable = false; message = { key: 'noStorage' }; }
  if (!game) game = E.create(freshSeed());

  function save() {
    best = Math.max(best, game.score);
    try { localStorage.setItem(SAVE_KEY, E.serialize(game, best)); }
    catch { storageAvailable = false; }
  }

  const gridCells = [];
  for (let row = 0; row < 4; row++) {
    const rowNode = document.createElement('div');
    rowNode.className = 'grid-row';
    rowNode.setAttribute('role', 'row');
    for (let col = 0; col < 4; col++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.setAttribute('role', 'gridcell');
      rowNode.append(cell);
      gridCells.push(cell);
    }
    $('cells').append(rowNode);
  }

  function position(tile, index) {
    tile.style.transform = `translate(calc(${index % 4} * (var(--cell) + var(--gap))), calc(${Math.floor(index / 4)} * (var(--cell) + var(--gap))))`;
  }

  function paint(values = game.board, effect = {}) {
    layer.replaceChildren();
    values.forEach((value, index) => {
      if (!value) return;
      const tile = document.createElement('div');
      tile.className = 'tile';
      tile.dataset.value = value;
      tile.dataset.index = index;
      if (value >= 4096) tile.classList.add('high');
      if (value >= 1024) tile.classList.add(value >= 10000 ? 'five-digits' : 'four-digits');
      if (index === effect.spawned) tile.classList.add('new');
      else if (effect.merged?.includes(index)) tile.classList.add('merged');
      tile.textContent = String(value);
      position(tile, index);
      layer.append(tile);
    });
  }

  function renderInfo() {
    $('score').textContent = game.score;
    $('best').textContent = best;
    $('score').classList.toggle('long-score', String(game.score).length > 6);
    $('best').classList.toggle('long-score', String(best).length > 6);
    $('moves').textContent = t('moves', { value: game.moves });
    $('goal-label').textContent = game.stage < 3 ? t('goal', { value: E.MILESTONES[game.stage] }) : t('beyond');
    document.querySelectorAll('[data-goal]').forEach((node, index) => {
      node.classList.toggle('done', index < game.stage);
      node.classList.toggle('current', index === game.stage);
    });
    gridCells.forEach((cell, index) => {
      const values = { row: Math.floor(index / 4) + 1, col: index % 4 + 1, value: game.board[index] };
      cell.setAttribute('aria-label', t(game.board[index] ? 'cellValue' : 'cellEmpty', values));
    });
    const current = E.status(game);
    const statusMessage = current === 'won' ? { key: 'wonStatus', values: { value: E.MILESTONES[game.stage] } } : current === 'over' ? { key: 'overStatus' } : message;
    $('status').textContent = t(statusMessage.key, statusMessage.values);
    $('undo').disabled = !game.undo || busy;
    $('new-game').textContent = t(current === 'won' ? 'continue' : 'newGame');
    // This label is state-dependent, so it must not be overwritten by static i18n.
    $('new-game').removeAttribute('data-i18n');
    document.querySelectorAll('[data-direction]').forEach(button => { button.disabled = current !== 'playing' || busy; });
    document.title = t('title');
  }

  function dismiss() {
    if (dialog.open) dialog.close();
    modalType = null;
    board.focus({ preventScroll: true });
  }

  function actUndo() {
    if (!game.undo || busy) return;
    game = E.undo(game);
    message = { key: 'undoDone' };
    dismiss();
    save(); paint(); renderInfo();
  }

  function actNew() {
    game = E.create(freshSeed());
    message = { key: storageAvailable ? 'ready' : 'noStorage' };
    dismiss();
    save(); paint(); renderInfo();
  }

  function actContinue() {
    game = E.continueGame(game);
    message = { key: 'ready' };
    dismiss();
    save(); paint(); renderInfo();
    if (E.status(game) !== 'playing') openModal(E.status(game));
  }

  function modalButton(key, action, primary = false, values) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = t(key, values);
    if (primary) button.className = 'primary';
    button.addEventListener('click', action);
    $('dialog-actions').append(button);
  }

  function renderModal() {
    const rules = $('rules');
    rules.replaceChildren();
    rules.hidden = true;
    $('dialog-note').textContent = '';
    $('dialog-actions').replaceChildren();
    const values = { value: E.MILESTONES[game.stage], score: game.score, moves: game.moves, max: Math.max(...game.board) };
    if (modalType === 'help') {
      $('dialog-title').textContent = t('howTo');
      $('dialog-body').textContent = t('helpIntro');
      rules.hidden = false;
      for (let n = 1; n <= 4; n++) { const li = document.createElement('li'); li.textContent = t('rule' + n); rules.append(li); }
      $('dialog-note').textContent = (storageAvailable ? t('helpNote') : t('noStorage')) + '\n' + t('shortcuts');
      modalButton('close', dismiss, true);
    } else if (modalType === 'restart') {
      $('dialog-title').textContent = t('restartTitle');
      $('dialog-body').textContent = t('restartBody');
      modalButton('cancel', dismiss, true);
      modalButton('restartConfirm', actNew);
    } else if (modalType === 'won') {
      $('dialog-title').textContent = t('wonTitle', values);
      $('dialog-body').textContent = t('wonBody', values);
      const next = E.MILESTONES[game.stage + 1];
      modalButton(next ? 'nextGoal' : 'freePlay', actContinue, true, { value: next });
      if (game.undo) modalButton('undo', actUndo);
      modalButton('newGame', () => openModal('restart'));
      modalButton('viewBoard', dismiss);
    } else {
      $('dialog-title').textContent = t('overTitle');
      $('dialog-body').textContent = t('overBody', values);
      modalButton('newGame', actNew, true);
      if (game.undo) modalButton('undo', actUndo);
      modalButton('viewBoard', dismiss);
    }
  }

  function openModal(type) {
    queuedDirection = null;
    modalType = type;
    renderModal();
    if (!dialog.open) { lastFocus = document.activeElement; dialog.showModal(); }
    $('dialog-actions').querySelector('button')?.focus({ preventScroll: true });
  }

  function requestNew(forceRestart = false) {
    if (busy) return;
    if (!forceRestart && E.status(game) === 'won') openModal('won');
    else if (game.moves) openModal('restart');
    else actNew();
  }

  function perform(direction) {
    if (dialog.open || document.hidden) return;
    // Keep one intentional next move while the current tiles settle.
    if (busy) { queuedDirection = direction; return; }
    const oldBoard = game.board;
    const result = E.move(game, direction);
    if (!result.changed) {
      if (E.status(game) !== 'playing') { openModal(E.status(game)); return; }
      message = { key: 'invalid' };
      board.classList.remove('bump'); void board.offsetWidth; board.classList.add('bump');
      renderInfo(); return;
    }
    game = result.game;
    message = { key: 'turn', values: { moves: game.moves, points: result.gained, max: Math.max(...game.board) } };
    save();
    busy = true;
    renderInfo();
    function finish() {
      busy = false;
      paint(game.board, result); renderInfo();
      if (result.gained) {
        $('gain').textContent = '+' + result.gained;
        $('gain').classList.remove('pop'); void $('gain').offsetWidth; $('gain').classList.add('pop');
        clearTimeout(gainTimer);
        gainTimer = setTimeout(() => { $('gain').textContent = ''; $('gain').classList.remove('pop'); }, 750);
      }
      const nextDirection = queuedDirection; queuedDirection = null;
      if (E.status(game) !== 'playing') openModal(E.status(game));
      else if (nextDirection && !document.hidden) perform(nextDirection);
    }
    if (reducedMotion.matches) { finish(); return; }
    paint(oldBoard);
    void layer.offsetWidth;
    result.motion.forEach(motion => { const tile = layer.querySelector(`[data-index="${motion.from}"]`); if (tile) position(tile, motion.to); });
    setTimeout(finish, 120);
  }

  $('undo').addEventListener('click', actUndo);
  $('new-game').addEventListener('click', () => requestNew());
  $('help').addEventListener('click', () => { if (!busy) openModal('help'); });
  document.querySelectorAll('[data-direction]').forEach(button => button.addEventListener('click', () => perform(button.dataset.direction)));
  document.addEventListener('keydown', event => {
    if (dialog.open || event.altKey || event.ctrlKey || event.metaKey) return;
    const directions = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' };
    if (directions[event.key]) { event.preventDefault(); perform(directions[event.key]); }
    else if (!event.repeat && event.key.toLowerCase() === 'u') { event.preventDefault(); actUndo(); }
    else if (!event.repeat && event.key.toLowerCase() === 'r') { event.preventDefault(); requestNew(true); }
    else if (event.key === '?') { event.preventDefault(); if (!busy) openModal('help'); }
  });
  board.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || dialog.open) return;
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
    board.setPointerCapture(event.pointerId);
    board.focus({ preventScroll: true });
  });
  board.addEventListener('pointerup', event => {
    if (!pointer || pointer.id !== event.pointerId) return;
    const dx = event.clientX - pointer.x;
    const dy = event.clientY - pointer.y;
    pointer = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < Math.max(20, board.clientWidth * .06)) return;
    perform(Math.abs(dx) >= Math.abs(dy) ? dx < 0 ? 'left' : 'right' : dy < 0 ? 'up' : 'down');
  });
  board.addEventListener('pointercancel', () => { pointer = null; });
  board.addEventListener('lostpointercapture', () => { pointer = null; });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { queuedDirection = null; pointer = null; } });
  window.addEventListener('blur', () => { queuedDirection = null; pointer = null; });
  dialog.addEventListener('close', () => {
    // close is queued: continuing a terminal victory may already have opened
    // the loss dialog by the time the previous dialog's close event arrives.
    if (dialog.open) return;
    modalType = null;
    if (lastFocus?.isConnected) lastFocus.focus({ preventScroll: true });
  });
  window.addEventListener('boopland:languagechange', () => {
    renderInfo();
    if (dialog.open) renderModal();
  });
  function resizeBoard() {
    const area = board.parentElement;
    const style = getComputedStyle(area);
    const width = area.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    const height = area.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
    const size = Math.max(100, Math.floor(Math.min(width, height, 560)));
    // Resizing changes every tile coordinate, but is not a gameplay move.
    // Resolve the new positions together so old desktop positions cannot overflow.
    board.classList.add('resizing');
    board.style.setProperty('--board-size', size + 'px');
    board.style.setProperty('--gap', (size < 260 ? 5 : size < 350 ? 7 : 10) + 'px');
    void layer.offsetWidth;
    board.classList.remove('resizing');
  }
  if (window.ResizeObserver) new ResizeObserver(resizeBoard).observe(board.parentElement);
  window.addEventListener('resize', resizeBoard);
  save();
  if (!storageAvailable) message = { key: 'noStorage' };
  paint(); renderInfo(); resizeBoard();
  if (E.status(game) !== 'playing') openModal(E.status(game));
})();
