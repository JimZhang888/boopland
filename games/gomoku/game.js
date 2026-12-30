(() => {
  'use strict';
  const E = window.Gomoku, i18n = window.BooplandI18n;
  const $ = id => document.getElementById(id);
  const t = (key, values) => i18n.t(`gomoku.${key}`, values);
  const boardElement = $('board'), dialog = $('dialog');
  const cells = [];
  let game = E.createGame();
  let live = null;
  let config = { level: 'normal', human: 1 };
  let pending = { ...config };
  let thinking = false, controller = null, timer = null, revision = 0;
  let focusIndex = 112, dialogKind = '', notice = '';

  // Static pencil lines stay stable while the board resizes.
  const ns = 'http://www.w3.org/2000/svg';
  for (let i = 0; i < 15; i++) {
    const p = 30 + i * 30;
    for (const vertical of [false, true]) {
      for (const echo of [false, true]) {
        const path = document.createElementNS(ns, 'path');
        const offset = echo ? .7 : 0;
        path.setAttribute('d', vertical
          ? `M${p + offset} 30 Q${p + (i % 3 - 1) * .6 + offset} 240 ${p + offset} 450`
          : `M30 ${p + offset} Q240 ${p + (i % 3 - 1) * .6 + offset} 450 ${p + offset}`);
        path.setAttribute('class', echo ? 'pencil-echo' : 'grid-line');
        $('grid-art').append(path);
      }
    }
  }
  for (const [r, c] of [[3, 3], [3, 11], [7, 7], [11, 3], [11, 11]]) {
    const circle = document.createElementNS(ns, 'circle');
    circle.setAttribute('cx', 30 + c * 30);
    circle.setAttribute('cy', 30 + r * 30);
    circle.setAttribute('r', '2.6');
    circle.setAttribute('class', 'star');
    $('grid-art').append(circle);
  }
  for (let index = 0; index < 225; index++) {
    const button = document.createElement('button');
    button.type = 'button';
    button.tabIndex = index === focusIndex ? 0 : -1;
    button.className = 'intersection empty';
    button.dataset.index = index;
    const marker = document.createElement('span');
    marker.className = 'move-marker';
    marker.setAttribute('aria-hidden', 'true');
    button.append(marker);
    button.addEventListener('click', () => humanMove(index));
    button.addEventListener('focus', () => setFocus(index));
    boardElement.append(button);
    cells.push(button);
  }

  // Touch targets share every pixel of the grid. Keep a magnified preview clear of the finger.
  const lens = document.createElement('div');
  lens.className = 'aim-lens';
  lens.setAttribute('aria-hidden', 'true');
  lens.hidden = true;
  for (let n = 0; n < 9; n++) lens.append(document.createElement('i'));
  boardElement.append(lens);
  let pointer = null, target = -1;
  function clearAim() {
    cells[target]?.classList.remove('aimed');
    lens.hidden = true;
    target = -1;
    pointer = null;
  }
  function aim(event) {
    const rect = boardElement.getBoundingClientRect();
    const x = Math.floor((event.clientX - rect.left) * E.SIZE / rect.width);
    const y = Math.floor((event.clientY - rect.top) * E.SIZE / rect.height);
    const inside = (x, y) => x >= 0 && x < E.SIZE && y >= 0 && y < E.SIZE;
    const index = inside(x, y) ? y * E.SIZE + x : -1;
    if (target === index) return;
    cells[target]?.classList.remove('aimed');
    target = index;
    lens.hidden = index < 0;
    if (lens.hidden) return;
    cells[index].classList.add('aimed');
    lens.style.setProperty('--x', (x + .5) / E.SIZE * 100 + '%');
    lens.style.setProperty('--y', (y + .5) / E.SIZE * 100 + '%');
    lens.classList.toggle('below', y < Math.floor(E.SIZE / 2));
    lens.classList.toggle('occupied', !!game.board[index]);
    Array.from(lens.children).forEach((piece, i) => {
      const col = x - 1 + i % 3, row = y - 1 + Math.floor(i / 3);
      piece.className = inside(col, row) ? ['', 'black', 'white'][game.board[row * E.SIZE + col]] : 'outside';
    });
  }
  boardElement.addEventListener('pointerdown', event => {
    if (event.pointerType === 'mouse' || event.button !== 0) return;
    if (!event.isPrimary) { clearAim(); return; }
    if (thinking || game.over || (!live && game.turn !== config.human) || dialog.open) return;
    event.preventDefault();
    pointer = event.pointerId;
    boardElement.setPointerCapture(pointer);
    aim(event);
  });
  boardElement.addEventListener('pointermove', event => { if (pointer === event.pointerId) aim(event); });
  boardElement.addEventListener('pointerup', event => {
    if (pointer !== event.pointerId) return;
    aim(event);
    const index = target;
    clearAim();
    if (index >= 0) humanMove(index);
  });
  for (const type of ['pointercancel', 'lostpointercapture']) boardElement.addEventListener(type, event => {
    if (pointer === event.pointerId) clearAim();
  });
  window.addEventListener('blur', clearAim);
  window.addEventListener('resize', clearAim);

  let tabStop = focusIndex;
  const appearances = [];
  function setFocus(index, moveFocus = false) {
    focusIndex = index;
    if (tabStop !== index) {
      cells[tabStop].tabIndex = -1;
      cells[index].tabIndex = 0;
      tabStop = index;
    }
    if (moveFocus) cells[index].focus({ preventScroll: true });
  }
  function render() {
    clearAim();
    const latest = game.moves.at(-1)?.index;
    const locked = thinking || game.over || (!live && game.turn !== config.human);
    const points = live ? E.winPoints(game) : new Map();
    const number = new Map(live ? game.moves.map(({index}, i) => [index, i + 1]) : []);
    boardElement.setAttribute('aria-disabled', String(locked));
    cells.forEach((cell, index) => {
      const value = game.board[index];
      const disabled = String(locked || !!value);
      if (cell.getAttribute('aria-disabled') !== disabled) cell.setAttribute('aria-disabled', disabled);
      const key = [value, latest === index, game.line.includes(index), number.get(index), points.get(index), i18n.language].join('/');
      if (appearances[index] === key) return;
      appearances[index] = key;
      cell.className = `intersection ${value === 1 ? 'black' : value === 2 ? 'white' : 'empty'}${latest === index ? ' latest' : ''}${game.line.includes(index) ? ' winning' : ''}`;
      const marker = cell.firstElementChild;
      marker.textContent = number.get(index) || '';
      marker.dataset.win = points.get(index) || '';
      const mask = points.get(index);
      const side = mask && [1, 2].filter(k => mask & k).map(k => t(k === 1 ? 'black' : 'white')).join(' / ');
      const hint = side ? t('winningSpot') + ' · ' + side : number.has(index) ? t('trial') + ' · ' + number.get(index) : '';
      if (hint) cell.title = hint;
      else cell.removeAttribute('title');
      const cellName = t('cell', { row: Math.floor(index / 15) + 1, col: index % 15 + 1,
        value: t(value === 1 ? 'black' : value === 2 ? 'white' : 'empty') });
      cell.setAttribute('aria-label', [cellName, latest === index && t('lastMove'), hint].filter(Boolean).join(', '));
    });
    setFocus(focusIndex);
    // Use the grid's own coordinates so diagonals and overlines follow the stones.
    const point = index => `${30 + index % 15 * 30} ${30 + Math.floor(index / 15) * 30}`;
    $('winning-line').setAttribute('d', game.line.length ? `M${point(game.line[0])} L${point(game.line.at(-1))}` : '');
    const humanColor = config.human === 1 ? 'black' : 'white';
    const aiColor = config.human === 1 ? 'white' : 'black';
    boardElement.dataset.color = live ? (game.turn === 1 ? 'black' : 'white') : humanColor;
    $('trial').disabled = !live && locked;
    $('trial').setAttribute('aria-pressed', String(!!live));
    $('trial').textContent = t(live ? 'resume' : 'trial');
    document.querySelectorAll('.controls fieldset').forEach(group => { group.disabled = !!live; });
    const action = $('new-game').querySelector('span');
    action.dataset.i18n = live ? 'commit' : 'newGame';
    action.textContent = t(action.dataset.i18n);
    $('new-game').disabled = !!live && !game.moves.length;
    $('human-stone').className = `bowl ${humanColor}`;
    $('ai-stone').className = `bowl ${aiColor}`;
    $('human-stone').setAttribute('aria-label', t(humanColor));
    $('ai-stone').setAttribute('aria-label', t(aiColor));
    $('ai-name').textContent = t('aiLevel', { level: t(config.level) });
    const statusKey = game.over ? game.winner ? game.winner === config.human ? 'youWin' : 'aiWin' : 'draw' : thinking ? 'thinking' : 'yourTurn';
    const active = game.over ? game.winner : game.turn;
    const color = active === 1 ? t('black') : t('white');
    $('status').textContent = live
      ? t('trial') + ' · ' + (active ? color + (game.over ? ' ✓' : '') : '=')
      : t(statusKey);
    $('turn').dataset.state = live ? 'trial' : statusKey;
    const detail = game.over ? 'endNote' : thinking ? 'thinkingNote' : notice || (game.moves.length ? 'turnNote' : 'firstNote');
    $('status-note').textContent = t(live ? game.over ? 'tryEnd' : 'tryNote' : detail);
    $('move-count').textContent = t('moves', { count: game.moves.length });
    $('undo').disabled = live ? !game.moves.length : !game.moves.some(move => move.player === config.human);
    document.querySelectorAll('[data-level]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.level === pending.level));
      button.title = t(`${button.dataset.level}Note`);
    });
    document.querySelectorAll('[data-side]').forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.side) === pending.human)));
    document.querySelector('.human').classList.toggle('active', active === config.human);
    document.querySelector('.ai').classList.toggle('active', active === 3 - config.human);
    $('turn').classList.toggle('started', !live && game.moves.length > 0 && !notice);
    $('pending-note').classList.toggle('by-color', pending.level === config.level);
    $('pending-note').textContent = !live && (pending.level !== config.level || pending.human !== config.human) ? t('pending') : '';
    if (dialog.open) renderDialog();
  }
  function stopAI() {
    revision++;
    clearTimeout(timer);
    controller?.abort();
    controller = null;
    thinking = false;
  }
  function queueAI() {
    if (live || game.over || game.turn === config.human || document.hidden) return;
    thinking = true;
    const version = revision;
    const task = new AbortController();
    controller = task;
    render();
    timer = setTimeout(async () => {
      let index;
      try {
        index = await E.chooseMove(game.board, game.turn, config.level, { signal: task.signal });
      } catch {
        // A usable legal reply remains available even if a browser interrupts search.
        index = game.board.findIndex(value => !value);
      }
      if (task.signal.aborted || version !== revision) return;
      thinking = false;
      controller = null;
      if (index !== null && index >= 0) E.play(game, index);
      notice = '';
      render();
    }, config.level === 'easy' ? 300 : 200);
  }
  function humanMove(index) {
    if (thinking || game.over || (!live && game.turn !== config.human) || dialog.open) return;
    if (!E.play(game, index)) return;
    setFocus(index);
    notice = '';
    render();
    queueAI();
  }
  function newGame() {
    stopAI();
    config = { ...pending };
    game = E.createGame();
    notice = '';
    focusIndex = 112;
    if (dialog.open) dialog.close();
    render();
    queueAI();
  }
  function changeSettings() {
    if (game.moves.length === 0 && !thinking) newGame();
    else render();
  }
  function renderDialog() {
    $('dialog-title').textContent = t(dialogKind === 'rules' ? 'rules' : 'restartTitle');
    $('confirm-actions').hidden = dialogKind !== 'restart';
    dialog.querySelector('.five-example').hidden = dialogKind !== 'rules';
    const keys = dialogKind === 'rules' ? ['rule1', 'rule2', 'rule3', 'rule4', 'trialRule'] : ['restartNote'];
    $('dialog-content').replaceChildren(...keys.map(key => {
      const p = document.createElement('p'); p.textContent = t(key); return p;
    }));
  }
  function openDialog(kind) {
    clearAim();
    dialogKind = kind;
    renderDialog();
    dialog.showModal();
    (kind === 'restart' ? $('cancel-restart') : $('close-dialog')).focus();
  }
  $('help').addEventListener('click', () => openDialog('rules'));
  $('close-dialog').addEventListener('click', () => dialog.close());
  $('cancel-restart').addEventListener('click', () => dialog.close());
  $('confirm-restart').addEventListener('click', newGame);
  function discard() {
    game = live;
    live = null;
    focusIndex = game.moves.at(-1)?.index ?? 112;
  }
  $('trial').addEventListener('click', () => {
    if (live) discard();
    else if (!game.over && !thinking && game.turn === config.human) {
      live = game;
      game = E.variation(live);
    }
    notice = '';
    render();
  });
  $('new-game').addEventListener('click', () => {
    if (live) {
      const first = game.moves[0];
      if (!first) return;
      discard();
      humanMove(first.index);
    } else if (game.moves.length && !game.over) openDialog('restart');
    else newGame();
  });
  $('undo').addEventListener('click', () => {
    stopAI();
    if (E.undoTurn(game, live ? 3 - game.turn : config.human)) { focusIndex = game.moves.at(-1)?.index ?? 112; notice = 'undone'; }
    render();
  });
  document.querySelectorAll('[data-level]').forEach(button => button.addEventListener('click', () => {
    pending.level = button.dataset.level; changeSettings();
  }));
  document.querySelectorAll('[data-side]').forEach(button => button.addEventListener('click', () => {
    pending.human = Number(button.dataset.side); changeSettings();
  }));
  boardElement.addEventListener('keydown', event => {
    const row = Math.floor(focusIndex / 15), col = focusIndex % 15;
    const next = { ArrowUp: Math.max(0, row - 1) * 15 + col, ArrowDown: Math.min(14, row + 1) * 15 + col, ArrowLeft: row * 15 + Math.max(0, col - 1), ArrowRight: row * 15 + Math.min(14, col + 1), Home: row * 15, End: row * 15 + 14 }[event.key];
    if (next !== undefined) { event.preventDefault(); setFocus(next, true); }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopAI();
    else { render(); queueAI(); }
  });
  window.addEventListener('pagehide', stopAI);
  window.addEventListener('pageshow', event => { if (event.persisted) { render(); queueAI(); } });
  window.addEventListener('boopland:languagechange', render);
  render();
})();
