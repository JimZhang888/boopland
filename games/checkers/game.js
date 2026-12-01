/* UI only: all legal decisions and saved-game validation live in engine.js. */
(() => {
  'use strict';
  const E = window.Checkers, I = window.BooplandI18n;
  const $ = id => document.getElementById(id);
  const t = (key, values) => I.t(`checkers.${key}`, values);
  const SAVE_KEY = 'boopland-checkers-v1';
  const crown = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 7 4 4 4-6 4 6 4-4-2 11H6ZM7 21h10"/></svg>';
  const cells = [], dialogs = [$('setup-dialog'), $('rules-dialog'), $('restart-dialog')];
  let session, hasStarted = false, selected = null, focusSquare = 42;
  let hintPath = [], notice = null, saveState = 'saved', loadIssue = false;
  let aiTimer = null, generation = 0, returnToSetup = false;
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    session = raw ? E.restore(raw) : null;
    hasStarted = !!session;
    if (raw && !session) loadIssue = true;
  } catch { saveState = 'notSaved'; }
  session ||= E.createSession({ seed: newSeed() });

  function newSeed() {
    try { return crypto.getRandomValues(new Uint32Array(1))[0]; }
    catch { return (Date.now() ^ Math.floor(Math.random() * 4294967296)) >>> 0; }
  }
  function modalOpen() { return dialogs.some(dialog => dialog.open); }
  function cancelAI() { generation++; clearTimeout(aiTimer); aiTimer = null; }
  function save() {
    try { localStorage.setItem(SAVE_KEY, E.serialize(session)); saveState = 'saved'; }
    catch { saveState = 'notSaved'; }
    loadIssue = false;
  }
  function change(next) {
    cancelAI(); session = next; selected = null; hintPath = []; notice = null;
    hasStarted = true; save(); render(); scheduleAI();
  }
  function scheduleAI() {
    if (aiTimer !== null || !hasStarted || document.hidden || modalOpen() || session.game.turn !== E.RED || E.outcome(session.game)) return;
    const version = generation;
    aiTimer = setTimeout(() => {
      aiTimer = null;
      if (version !== generation || document.hidden || modalOpen()) return;
      const seed = (session.seed ^ Math.imul(session.game.ply + 1, 2654435761) ^ session.results.length * 101) >>> 0;
      let move = E.chooseMove(session.game, E.roundLevel(session), seed);
      if (session.pending.length && !E.candidates(session).some(m => m.path.join() === move?.path.join())) move = E.candidates(session)[0];
      if (move) change(E.playPath(session, move.path));
    }, 180);
  }
  function currentPath() { return session.pending.length ? session.pending : selected === null ? [] : [selected]; }
  function setFocus(index, moveFocus = true) {
    cells[focusSquare].tabIndex = -1;
    focusSquare = Math.max(0, Math.min(63, index));
    cells[focusSquare].tabIndex = 0;
    if (moveFocus) cells[focusSquare].focus({ preventScroll: true });
  }

  for (let r = 0; r < 8; r++) {
    const row = document.createElement('div'); row.className = 'board-row'; row.setAttribute('role', 'row');
    for (let c = 0; c < 8; c++) {
      const index = r * 8 + c, cell = document.createElement('button');
      cell.type = 'button'; cell.className = 'cell'; cell.dataset.square = E.squareName(index);
      cell.setAttribute('role', 'gridcell'); cell.setAttribute('aria-rowindex', r + 1); cell.setAttribute('aria-colindex', c + 1);
      cell.tabIndex = index === focusSquare ? 0 : -1;
      cell.addEventListener('click', () => { setFocus(index, false); selectSquare(index); });
      cell.addEventListener('keydown', event => {
        const delta = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -8, ArrowDown: 8 }[event.key];
        if (delta !== undefined) {
          event.preventDefault();
          if ((event.key === 'ArrowLeft' && index % 8 === 0) || (event.key === 'ArrowRight' && index % 8 === 7)) return;
          setFocus(index + delta);
        } else if (event.key === 'Home' || event.key === 'End') {
          event.preventDefault(); setFocus(Math.floor(index / 8) * 8 + (event.key === 'End' ? 7 : 0));
        } else if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault(); selectSquare(index);
        } else if (event.key === 'Escape') {
          selected = null; hintPath = []; notice = null; render();
        }
      });
      cells.push(cell); row.append(cell);
    }
    $('board').append(row);
  }

  function selectSquare(index) {
    if (modalOpen() || session.game.turn !== E.BLACK || E.outcome(session.game)) return;
    const path = currentPath();
    const choices = path.length ? E.candidates(session, path) : [];
    if (choices.some(move => move.path[path.length] === index)) {
      change(E.playPath(session, path.concat(index)));
      return;
    }
    hintPath = [];
    if (session.pending.length) { notice = { key: 'chainCapture' }; render(); return; }
    if (session.game.board[index] > 0 && E.legalMoves(session.game).some(move => move.path[0] === index)) {
      selected = selected === index ? null : index; notice = null;
    } else { notice = { key: 'invalid' }; }
    render();
  }

  function render() {
    const board = E.preview(session), moves = E.legalMoves(session.game), result = E.outcome(session.game, moves);
    const human = !result && session.game.turn === E.BLACK, path = currentPath();
    const choices = human ? E.candidates(session, path) : [];
    const destinations = new Set(path.length ? choices.map(move => move.path[path.length]) : []);
    const sources = new Set(human && !session.pending.length ? moves.map(move => move.path[0]) : []);
    const activeSquare = session.pending.length ? session.pending.at(-1) : selected;
    const last = new Set(session.game.lastMove?.path || []);
    const pieceNames = { 1: 'blackMan', 2: 'blackKing', '-1': 'redMan', '-2': 'redKing' };
    cells.forEach((cell, index) => {
      const dark = (Math.floor(index / 8) + index % 8) % 2 === 1;
      cell.className = `cell ${dark ? 'dark' : 'light'}`;
      cell.classList.toggle('selected', human && index === activeSquare);
      cell.classList.toggle('destination', destinations.has(index));
      cell.classList.toggle('available', sources.has(index) && selected === null);
      cell.classList.toggle('last', last.has(index));
      cell.classList.toggle('hinted', hintPath.includes(index));
      const piece = board[index], signature = String(piece);
      if (cell.dataset.piece !== signature) {
        cell.dataset.piece = signature;
        cell.replaceChildren();
        if (piece) {
          const disc = document.createElement('span');
          disc.className = `piece ${piece > 0 ? 'black' : 'red'}${Math.abs(piece) === 2 ? ' king' : ''}`;
          disc.setAttribute('aria-hidden', 'true');
          if (Math.abs(piece) === 2) disc.innerHTML = crown;
          cell.append(disc);
        }
      }
      const action = index === activeSquare && human ? t('chosen') : destinations.has(index) ? t('landing') : sources.has(index) ? t('available') : '';
      cell.setAttribute('aria-label', t('cellLabel', { square: E.squareName(index), piece: t(piece ? pieceNames[piece] : dark ? 'empty' : 'light'), action }));
      cell.setAttribute('aria-selected', String(human && index === activeSquare));
      cell.setAttribute('aria-disabled', String(!human || !dark));
    });
    for (const [side, id, name] of [[1, 'black-count', 'you'], [-1, 'red-count', 'ai']]) {
      const n = board.filter(p => Math.sign(p) === side).length, k = board.filter(p => p === side * 2).length;
      $(id).textContent = n;
      $(id).parentElement.setAttribute('aria-label', t('countLabel', { side: t(name), n, k }));
    }
    const round = session.results.length + 1, total = session.mode === 'series' ? 3 : 1;
    $('round-name').textContent = t(session.mode === 'single' ? 'single' : ['opening', 'middle', 'finale'][round - 1]);
    $('round-count').textContent = `${round} / ${total}`;
    $('round-count').setAttribute('aria-label', t('roundLabel', { n: round, total }));
    $('level-note').textContent = t('levelLabel', { level: t(E.roundLevel(session)) });
    $('stamps').replaceChildren();
    for (let n = 0; n < total; n++) {
      const recorded = session.results[n] ?? (n === round - 1 && result ? result.winner : null);
      const state = recorded === 1 ? 'Win' : recorded === -1 ? 'Loss' : recorded === 0 ? 'Draw' : n === round - 1 ? 'Current' : 'Future';
      const stamp = document.createElement('span'); stamp.className = `stamp ${state.toLowerCase()}`;
      stamp.textContent = recorded === 1 ? '✓' : recorded === -1 ? '−' : recorded === 0 ? '½' : n + 1;
      stamp.setAttribute('aria-label', t(`round${state}`, { n: n + 1 }));
      stamp.title = t(`round${state}`, { n: n + 1 }); $('stamps').append(stamp);
    }
    let title, detail;
    if (result) {
      title = t(result.winner === 1 ? 'won' : result.winner === -1 ? 'lost' : 'draw');
      const score = session.results.concat(result.winner).reduce((sum, value) => sum + (value === 1 ? 1 : value === 0 ? 0.5 : 0), 0);
      detail = `${t(`${result.reason}Reason`)} ${t(session.mode === 'series' && round === 3 ? 'seriesScore' : 'score', { score, total })}`;
    } else if (!human) {
      title = t('turnAI'); detail = t('levelLabel', { level: t(E.roundLevel(session)) });
    } else {
      title = t('turnYou');
      detail = notice ? t(notice.key, notice.values) : session.pending.length ? t('chainCapture') : moves[0]?.captures.length ? t('mustCapture') : selected !== null ? t('chooseLanding') : t('choosePiece');
    }
    if ($('turn-title').textContent !== title) $('turn-title').textContent = title;
    if ($('turn-detail').textContent !== detail) $('turn-detail').textContent = detail;
    $('turn-card').classList.toggle('result', !!result);
    $('next').hidden = !result;
    $('next').textContent = t(session.mode === 'series' && round < 3 ? 'next' : 'again');
    $('undo').disabled = !session.moves.length && !session.pending.length;
    $('hint').disabled = !human;
    $('quiet-text').textContent = t('quietText', { n: session.game.quiet });
    $('quiet-fill').style.width = `${Math.min(100, session.game.quiet / 80 * 100)}%`;
    $('move-number').textContent = t('moveNumber', { n: session.game.ply });
    const lastMove = session.game.lastMove;
    $('last-move').textContent = lastMove ? t('lastMove', { move: lastMove.path.map(E.squareName).join(lastMove.captures.length ? ' × ' : ' → ') }) : t('firstMove');
    $('save-note').textContent = t(loadIssue ? 'corruptSave' : saveState);
    $('save-note').classList.toggle('warning', loadIssue || saveState === 'notSaved');
    $('continue').hidden = !hasStarted;
    $('start').textContent = t(hasStarted ? 'newGame' : 'start');
    $('replace-note').textContent = loadIssue ? t('corruptSave') : saveState === 'notSaved' ? t('notSaved') : hasStarted ? t('replaceNote') : '';
  }

  function openSetup() {
    cancelAI();
    $('mode').value = session.mode; $('difficulty').value = session.difficulty;
    render(); $('setup-dialog').showModal();
    if (hasStarted) $('continue').focus();
  }
  $('menu').addEventListener('click', openSetup);
  $('start').addEventListener('click', () => {
    change(E.createSession({ mode: $('mode').value, difficulty: $('difficulty').value, seed: newSeed() }));
    $('setup-dialog').close();
  });
  for (const id of ['continue', 'setup-close']) $(id).addEventListener('click', () => $('setup-dialog').close());
  $('setup-dialog').addEventListener('close', () => {
    if (returnToSetup) return;
    hasStarted = true; save(); render(); scheduleAI();
  });
  function openRules() {
    cancelAI(); returnToSetup = $('setup-dialog').open;
    if (returnToSetup) $('setup-dialog').close();
    $('rules-dialog').showModal();
  }
  $('help').addEventListener('click', openRules);
  $('setup-help').addEventListener('click', openRules);
  $('rules-close').addEventListener('click', () => $('rules-dialog').close());
  $('rules-dialog').addEventListener('close', () => {
    if (returnToSetup) { returnToSetup = false; openSetup(); }
    else scheduleAI();
  });
  $('undo').addEventListener('click', () => change(E.undo(session)));
  $('hint').addEventListener('click', () => {
    if (session.game.turn !== E.BLACK || E.outcome(session.game)) return;
    let move = E.chooseMove(session.game, 'hard', session.seed);
    if (session.pending.length && !E.candidates(session).some(m => m.path.join() === move?.path.join())) move = E.candidates(session)[0];
    if (!move) return;
    const n = Math.max(1, session.pending.length), from = move.path[n - 1], to = move.path[n];
    if (!session.pending.length) selected = from;
    hintPath = [from, to]; notice = { key: 'hintMessage', values: { from: E.squareName(from), to: E.squareName(to) } }; render();
  });
  $('restart').addEventListener('click', () => { cancelAI(); $('restart-dialog').showModal(); });
  $('restart-cancel').addEventListener('click', () => $('restart-dialog').close());
  $('restart-confirm').addEventListener('click', () => { change(E.restartRound(session)); $('restart-dialog').close(); });
  $('restart-dialog').addEventListener('close', scheduleAI);
  $('next').addEventListener('click', () => {
    if (!E.outcome(session.game)) return;
    change(session.mode === 'series' && session.results.length < 2 ? E.nextRound(session) : E.createSession({ mode: session.mode, difficulty: session.difficulty, seed: newSeed() }));
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAI(); else scheduleAI();
  });
  window.addEventListener('pagehide', () => { cancelAI(); if (hasStarted) save(); });
  window.addEventListener('pageshow', scheduleAI);
  window.addEventListener('boopland:languagechange', () => { I.apply(); render(); });
  function fitBoard() {
    const host = $('board-host'), style = getComputedStyle(host);
    const width = host.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    const height = host.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
    $('board-frame').style.setProperty('--board-size', `${Math.max(80, Math.floor(Math.min(width, height)))}px`);
  }
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(fitBoard).observe($('board-host'));
  window.addEventListener('resize', fitBoard);
  render(); fitBoard(); openSetup();
})();
