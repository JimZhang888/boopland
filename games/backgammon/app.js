(() => {
  'use strict';
  const E = window.Backgammon, I = window.BooplandI18n;
  const t = (key, values) => I.t('backgammon.' + key, values);
  const $ = id => document.getElementById(id);
  const SAVE_KEY = 'boopland-backgammon-v1';
  let match = E.createMatch(), selected = null, hinted = null, timer = null, modalMode = null;
  let saveNote = '', action = null, pathKey = '', pathCache = [];
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const restored = E.restore(raw);
      if (restored) { match = restored; saveNote = 'saveRestored'; }
      else saveNote = 'saveInvalid';
    }
  } catch { saveNote = 'saveUnavailable'; }
  const pointName = value => value === 'bar' ? t('bar') : value === 'off' ? t('off') : String(value + 1);
  const playerName = p => t(p === 0 ? 'you' : 'opponent');
  const moveText = move => t('moveLabel', { from: pointName(move.from), to: pointName(move.to), die: move.die });
  function save() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(match)); }
    catch { saveNote = 'saveUnavailable'; }
  }
  function paths() {
    if (match.phase !== 'moving') return [];
    const key = JSON.stringify([match.turn.start, match.player, match.turn.dice]);
    if (key !== pathKey) { pathKey = key; pathCache = E.legalTurns(match.turn.start, match.player, match.turn.dice); }
    return pathCache.filter(path => match.turn.moves.every((m, i) => E.sameMove(m, path[i])));
  }
  function choices() {
    const found = new Map(), index = match.turn?.moves.length || 0;
    paths().forEach(path => { if (path[index]) found.set(JSON.stringify(path[index]), path[index]); });
    return [...found.values()];
  }
  function remainingDice() {
    const dice = match.turn?.dice.slice() || [];
    match.turn?.moves.forEach(m => dice.splice(dice.indexOf(m.die), 1));
    return dice;
  }
  function randomDie() {
    try {
      const sample = new Uint32Array(1);
      do { crypto.getRandomValues(sample); } while (sample[0] >= 4294967292);
      return sample[0] % 6 + 1;
    } catch { return Math.floor(Math.random() * 6) + 1; }
  }
  function stopTimer() { clearTimeout(timer); timer = null; }
  function update(next, lastAction = null) {
    stopTimer(); match = next; selected = null; hinted = null;
    if (lastAction) action = lastAction;
    save(); render();
  }
  function roll() {
    if (!['opening', 'roll'].includes(match.phase)) return;
    const a = randomDie(), b = randomDie(), opening = match.phase === 'opening';
    update(E.roll(match, a, b), opening ? { type: 'opening', dice: [a, b] } : { type: 'clear' });
  }
  function play(move, keyboard = false) {
    if (match.phase !== 'moving') return;
    const player = match.player;
    const hit = move.to !== 'off' && match.position.points[move.to] === (player === 0 ? -1 : 1);
    update(E.play(match, move), { type: hit ? 'hitMove' : 'lastMove', player, move });
    if (keyboard && player === 0) focusChoice();
  }
  function finish() {
    if (match.phase !== 'moving' || choices().length) return;
    update(E.confirm(match));
    if (['roundOver', 'matchOver'].includes(match.phase)) openModal('result');
  }
  function scheduleAI() {
    stopTimer();
    if (document.hidden || $('modal').open || match.player !== 1 || !['roll', 'moving'].includes(match.phase)) return;
    timer = setTimeout(aiStep, match.phase === 'roll' ? 500 : 420);
  }
  function bestMove() {
    if (!choices().length) return null;
    const plan = E.chooseTurn(match.position, match.player, remainingDice());
    return choices().find(m => E.sameMove(m, plan[0])) || choices()[0];
  }
  function aiStep() {
    timer = null;
    if (document.hidden || $('modal').open || match.player !== 1) return;
    if (match.phase === 'roll') roll();
    else if (match.phase === 'moving') {
      const move = bestMove();
      if (move) play(move); else finish();
    }
  }
  function fastForward() {
    stopTimer();
    if (match.player !== 1) return;
    if (match.phase === 'roll') roll();
    // At most four moves. Do not skip the following human turn or result.
    for (let n = 0; n < 4 && match.phase === 'moving' && match.player === 1; n++) {
      const move = bestMove(); if (!move) break; play(move);
    }
    if (match.phase === 'moving' && match.player === 1 && !choices().length) finish();
  }
  function focusChoice() { ($('move-tray').querySelector('button') || $('primary')).focus({ preventScroll: true }); }
  function selectSource(from, keyboard = false) {
    if (match.phase !== 'moving' || match.player !== 0) return;
    if (!choices().some(m => m.from === from)) return;
    selected = selected === from ? null : from; hinted = null; render();
    if (keyboard) focusChoice();
  }
  function pointClick(point, keyboard = false) {
    if (match.phase !== 'moving' || match.player !== 0) return;
    if (selected !== null) {
      const destinations = choices().filter(m => m.from === selected && m.to === point).sort((a, b) => b.die - a.die);
      if (destinations.length) { play(destinations[0], keyboard); return; }
    }
    selectSource(point, keyboard);
  }
  const pointButtons = [];
  for (let i = 0; i < 24; i++) {
    const button = document.createElement('button');
    const top = i >= 12, slot = top ? i - 12 : 11 - i;
    button.className = 'point' + (top ? '' : ' bottom') + (i % 2 ? ' warm' : '');
    button.style.gridColumn = String(slot + 1 + (slot >= 6 ? 1 : 0));
    button.style.gridRow = top ? '1' : '2'; button.dataset.point = String(i);
    button.innerHTML = '<svg viewBox="0 0 100 400" preserveAspectRatio="none" aria-hidden="true"><polygon points="7,3 94,5 50,390 46,390"></polygon><path d="M12 9 L49 374 M87 12 L54 357 M18 64l15 56m1 17 3 14m34-22-3 42m-1 21-3 10"></path></svg><span class="number"></span><span class="pieces"></span>';
    button.querySelector('.number').textContent = i + 1;
    button.addEventListener('click', event => pointClick(i, event.detail === 0));
    $('board').append(button); pointButtons.push(button);
  }
  function renderBoard(moves) {
    const human = match.phase === 'moving' && match.player === 0;
    for (let i = 0; i < 24; i++) {
      const button = pointButtons[i], n = match.position.points[i], count = Math.abs(n);
      const source = human && moves.some(m => m.from === i);
      const dest = human && selected !== null && moves.some(m => m.from === selected && m.to === i);
      button.classList.toggle('selectable', source); button.classList.toggle('destination', dest);
      button.classList.toggle('selected', selected === i); button.tabIndex = source || dest ? 0 : -1;
      button.setAttribute('aria-label', count ? t('pointLabel', { point: i + 1, player: playerName(n > 0 ? 0 : 1), count }) : t('emptyPoint', { point: i + 1 }));
      button.setAttribute('aria-pressed', selected === i ? 'true' : 'false');
      const container = button.querySelector('.pieces'); container.replaceChildren();
      for (let c = 0; c < Math.min(count, 5); c++) {
        const piece = document.createElement('span'); piece.className = 'checker' + (n < 0 ? ' ai' : '');
        piece.style.setProperty('--i', c); piece.setAttribute('aria-hidden', 'true');
        if (c === 4 && count > 5) { const label = document.createElement('span'); label.textContent = count; piece.append(label); }
        container.append(piece);
      }
    }
    for (const p of [0, 1]) {
      const id = p === 0 ? 'you' : 'ai', bar = $('bar-' + id), off = $('off-' + id);
      bar.textContent = match.position.bar[p]; bar.setAttribute('aria-label', t('barLabel', { player: playerName(p), n: match.position.bar[p] }));
      bar.title = bar.getAttribute('aria-label');
      bar.classList.toggle('selectable', p === 0 && human && moves.some(m => m.from === 'bar'));
      bar.disabled = p === 1 || !human || !moves.some(m => m.from === 'bar');
      off.textContent = t('offLabel', { player: playerName(p), n: match.position.off[p] });
      const canOff = p === 0 && human && selected !== null && moves.some(m => m.from === selected && m.to === 'off');
      off.classList.toggle('destination', canOff);
      if (p === 0) off.disabled = !canOff;
      $('score-' + id).textContent = match.score[p];
      $('pip-' + id).textContent = t('pips', { n: E.pipCount(match.position, p) });
    }
    $('round').textContent = t('round', { n: match.round });
  }
  function renderDice() {
    const container = $('dice'); container.replaceChildren();
    const values = match.turn?.dice || match.lastRoll?.dice || [null, null];
    const left = remainingDice();
    values.forEach((value, i) => {
      const die = document.createElement('span'); let used = false;
      if (match.turn) { const at = left.indexOf(value); used = at < 0; if (!used) left.splice(at, 1); }
      die.className = 'die' + (used ? ' used' : '') + (match.lastRoll?.opening && i === 1 ? ' ai-die' : '');
      if (value) {
        // Diagonal pairs, then the middle pair for six. Odd rolls also use the centre.
        const dots = [[7,7], [25,25], [7,25], [25,7], [7,16], [25,16]].slice(0, value - value % 2);
        if (value % 2) dots.push([16,16]);
        die.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true">' +
          dots.map(([x,y]) => '<circle cx="' + x + '" cy="' + y + '" r="3.2"/>').join('') + '</svg>';
      } else die.textContent = '·';
      die.setAttribute('role', 'img'); die.setAttribute('aria-label', value ? t(used ? 'dieUsed' : 'dieLabel', { value }) : t('opening'));
      container.append(die);
    });
  }
  function renderTray(moves) {
    const tray = $('move-tray'); tray.replaceChildren();
    if (match.phase !== 'moving' || match.player !== 0 || !moves.length) return;
    function button(text, handler, hint = false) {
      const b = document.createElement('button'); b.className = 'move-choice' + (hint ? ' hinted' : '');
      b.textContent = text; b.addEventListener('click', handler); tray.append(b); return b;
    }
    if (selected === null) {
      for (const from of new Set(moves.map(m => m.from))) button(t('fromLabel', { point: pointName(from) }), e => selectSource(from, e.detail === 0), hinted?.from === from);
    } else {
      button('↶', () => { selected = null; render(); focusChoice(); }).setAttribute('aria-label', t('changeSource'));
      moves.filter(m => m.from === selected).forEach(move => button(moveText(move), e => play(move, e.detail === 0), E.sameMove(move, hinted)));
    }
  }
  function render() {
    const moves = choices(), humanMoving = match.phase === 'moving' && match.player === 0;
    if (selected !== null && !moves.some(m => m.from === selected)) selected = null;
    document.title = t('title'); renderBoard(moves); renderDice(); renderTray(moves);
    let status = '', primary = '', primaryDisabled = false;
    $('turn-name').textContent = match.phase === 'opening' ? t('opening') : t(match.player === 0 ? 'yourTurn' : 'aiTurn');
    if (match.phase === 'opening') {
      status = match.lastRoll ? t('tieTip', { n: match.lastRoll.dice[0] }) : t('openingTip'); primary = 'rollOpening';
    } else if (match.phase === 'roll') { status = t('rollTip'); primary = match.player === 0 ? 'rollDice' : 'fastAI'; }
    else if (match.phase === 'moving') {
      if (!moves.length) status = t(match.turn.moves.length ? 'confirmTip' : 'blockedTip');
      else if (hinted) status = t('hintTip', { move: moveText(hinted) });
      else if (match.player === 1) status = t('aiTurn');
      else if (match.position.bar[0]) status = t('barTip');
      else status = t(selected === null ? 'selectTip' : 'targetTip');
      primary = match.player === 1 ? 'fastAI' : moves.length ? 'waitMove' : match.turn.moves.length ? 'endTurn' : 'passTurn';
      primaryDisabled = humanMoving && moves.length > 0;
    } else {
      const final = match.phase === 'matchOver';
      status = t(final ? match.result.winner === 0 ? 'matchWin' : 'matchLoss' : match.result.winner === 0 ? 'roundWin' : 'roundLoss');
      $('turn-name').textContent = t(final ? 'matchTarget' : 'round', { n: match.round });
      primary = final ? 'newMatch' : 'nextRound';
    }
    $('status').textContent = status;
    $('primary').textContent = t(primary); $('primary').disabled = primaryDisabled;
    $('undo').disabled = !humanMoving || !match.turn.moves.length;
    $('hint').disabled = !humanMoving || !moves.length;
    $('save-note').textContent = saveNote ? t(saveNote) : '';
    $('last-action').textContent = action?.type === 'opening' ? t('openingResult', { you: action.dice[0], ai: action.dice[1] }) : action?.move ? t(action.type, { player: playerName(action.player), move: moveText(action.move) }) : '';
    resizeBoard(); scheduleAI();
  }
  function resizeBoard() {
    const p = pointButtons[0], width = p.clientWidth, height = p.clientHeight;
    const chip = Math.max(10, Math.min(44, width * .86, height * .5));
    const step = Math.max(2, Math.min(chip * .92, (height - 35 - chip) / 4));
    $('board').style.setProperty('--chip', chip + 'px'); $('board').style.setProperty('--step', step + 'px');
  }
  function addParagraph(text, className) {
    const p = document.createElement('p'); p.textContent = text; if (className) p.className = className; $('dialog-body').append(p);
  }
  function modalButton(key, handler, primary = false) {
    const button = document.createElement('button'); button.textContent = t(key); if (primary) button.className = 'primary';
    button.addEventListener('click', handler); $('dialog-actions').append(button);
  }
  function closeModal() { $('modal').close(); modalMode = null; scheduleAI(); }
  function resetMatch() { closeModal(); action = null; saveNote = ''; update(E.createMatch()); $('primary').focus(); }
  function nextGame() { closeModal(); action = null; update(E.nextRound(match)); $('primary').focus(); }
  function renderModal() {
    $('dialog-body').replaceChildren(); $('dialog-actions').replaceChildren();
    if (modalMode === 'help') {
      $('dialog-title').textContent = t('rules'); addParagraph(t('rulesLead'), 'rule-lead');
      for (const section of ['Move', 'Dice', 'Hit', 'Off', 'Score', 'Control', 'Strategy']) {
        const h = document.createElement('h3'); h.textContent = t('rule' + section + 'Title'); $('dialog-body').append(h); addParagraph(t('rule' + section));
      }
      modalButton('close', closeModal, true);
    } else if (modalMode === 'restart') {
      $('dialog-title').textContent = t('restartTitle'); addParagraph(t('restartText'));
      modalButton('cancel', closeModal); modalButton('newMatch', resetMatch, true);
    } else if (modalMode === 'pause') {
      $('dialog-title').textContent = t('paused'); addParagraph(t('pauseText')); modalButton('resume', closeModal, true);
    } else if (modalMode === 'result') {
      const final = match.phase === 'matchOver', result = match.result;
      $('dialog-title').textContent = t(final ? result.winner === 0 ? 'matchWin' : 'matchLoss' : result.winner === 0 ? 'roundWin' : 'roundLoss');
      addParagraph(t('resultLine', { kind: t(result.kind), player: playerName(result.winner), points: result.points }));
      addParagraph(t('scoreLine', { you: match.score[0], ai: match.score[1] }), 'result-score');
      modalButton(final ? 'newMatch' : 'nextRound', final ? resetMatch : nextGame, true);
    }
  }
  function openModal(mode) {
    stopTimer(); modalMode = mode; renderModal();
    if (!$('modal').open) $('modal').showModal();
    $('dialog-close').focus({ preventScroll: true });
    $('modal').scrollTop = 0;
  }
  function primaryAction() {
    if ($('modal').open || $('primary').disabled) return;
    if (match.phase === 'opening' || (match.phase === 'roll' && match.player === 0)) roll();
    else if (match.phase === 'roundOver') nextGame();
    else if (match.phase === 'matchOver') resetMatch();
    else if (match.player === 1) fastForward();
    else finish();
  }
  function undoAction() {
    if ($('undo').disabled || $('modal').open) return;
    update(E.undo(match), { type: 'clear' }); focusChoice();
  }
  function showHint() {
    if ($('hint').disabled || $('modal').open) return;
    hinted = bestMove(); selected = hinted.from; render();
  }
  $('primary').addEventListener('click', primaryAction);
  $('undo').addEventListener('click', undoAction);
  $('hint').addEventListener('click', showHint);
  $('help').addEventListener('click', () => openModal('help'));
  $('restart').addEventListener('click', () => openModal('restart'));
  $('pause').addEventListener('click', () => openModal('pause'));
  $('dialog-close').addEventListener('click', closeModal);
  $('modal').addEventListener('cancel', event => { event.preventDefault(); closeModal(); });
  $('bar-you').addEventListener('click', event => selectSource('bar', event.detail === 0));
  $('off-you').addEventListener('click', event => pointClick('off', event.detail === 0));
  document.addEventListener('keydown', event => {
    if ($('modal').open || event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
    const key = event.key.toLowerCase();
    if (!['r', 'u', 'h', 'escape'].includes(key)) return;
    event.preventDefault();
    if (key === 'r') primaryAction(); else if (key === 'u') undoAction(); else if (key === 'h') showHint();
    else { selected = null; hinted = null; render(); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopTimer(); else scheduleAI(); });
  window.addEventListener('pagehide', () => { stopTimer(); save(); });
  window.addEventListener('boopland:languagechange', () => { render(); if ($('modal').open) renderModal(); });
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(resizeBoard).observe($('board'));
  window.addEventListener('resize', resizeBoard);
  save(); render();
  if (['roundOver', 'matchOver'].includes(match.phase)) openModal('result');
})();
