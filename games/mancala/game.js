(() => {
  'use strict';
  const E = window.Mancala, I = window.BooplandI18n;
  const $ = id => document.getElementById(id);
  const t = (key, values) => I.t('mancala.' + key, values);
  const SAVE_KEY = 'boopland-mancala-v1';
  let storageOK = true, badSave = false, saved = null;
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw !== null) { saved = E.restore(raw); badSave = !saved; }
  } catch { storageOK = false; }
  let match = saved || E.createMatch();
  let hasProgress = !!saved, active = false, aiTimer = null, confirmAction = null;
  let notice = [{ key: 'movePrompt' }], lastEvent = null, hinted = null;
  const dialogs = [...document.querySelectorAll('dialog')];
  const isModal = () => dialogs.some(d => d.open);
  const owner = player => t(player === 0 ? 'you' : 'computer');

  for (const [id, pits, player] of [ ['human-pits', [0, 1, 2, 3, 4, 5], 0], ['computer-pits', [12, 11, 10, 9, 8, 7], 1] ]) {
    for (const pit of pits) {
      const button = document.createElement('button');
      button.className = 'pit ' + (player === 0 ? 'human' : 'computer');
      button.id = 'pit-' + pit;
      button.dataset.pit = pit;
      const bed = document.createElement('span'); bed.className = 'seed-bed'; bed.setAttribute('aria-hidden', 'true');
      const count = document.createElement('span'); count.className = 'pit-count'; count.setAttribute('aria-hidden', 'true');
      const number = document.createElement('span'); number.className = 'pit-number'; number.setAttribute('aria-hidden', 'true');
      number.textContent = player === 0 ? pit + 1 : pit - 6;
      button.append(bed, count, number);
      button.addEventListener('click', () => humanMove(pit));
      $(id).append(button);
    }
  }

  function seeds(element, count, index) {
    const bed = element.querySelector('.seed-bed');
    if (bed.dataset.count === String(count)) return;
    bed.dataset.count = String(count);
    bed.replaceChildren();
    for (let i = 0; i < Math.min(count, 16); i++) {
      const seed = document.createElement('i'); seed.className = 'seed';
      // Two arcs keep the count readable. In tall stores turn them above and below the score.
      const side = i % 2 ? 1 : -1, rank = Math.floor(i / 2);
      const rows = Math.ceil((count - (i % 2)) / 2);
      const spread = rows < 2 ? 0 : ((rank % 4) / Math.min(3, rows - 1) - .5) * (rows > 2 ? 57 : 38);
      const offset = (rank >= 4 ? 21 : 28) - Math.abs(spread) * .13;
      seed.style.setProperty('--across', (50 + side * offset) + '%');
      seed.style.setProperty('--along', (50 + spread + (index * 3 + i * 7) % 5 - 2) + '%');
      seed.style.transform = 'translate(-50%, -50%) rotate(' + ((i * 43 + index * 9) % 114 - 57) + 'deg)';
      bed.append(seed);
    }
  }
  function save() {
    hasProgress = true;
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(match)); storageOK = true; badSave = false; }
    catch { storageOK = false; }
  }
  function stopAI() { if (aiTimer !== null) { clearTimeout(aiTimer); aiTimer = null; } }
  function scheduleAI() {
    stopAI();
    if (!active || isModal() || document.hidden || match.game.over || match.game.turn !== 1) return;
    aiTimer = setTimeout(() => {
      aiTimer = null;
      if (!active || isModal() || document.hidden || match.game.over || match.game.turn !== 1) return;
      const pit = E.chooseMove(match.game, match.level);
      if (pit !== null) move(pit);
    }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 180 : 430);
  }
  function feedback() {
    return notice.map(item => t(item.key, typeof item.values === 'function' ? item.values() : item.values)).join(' ');
  }
  function renderResults() {
    if (!match.game.over) return;
    $('result-title').textContent = t(['win', 'lose', 'tie'][match.game.winner]);
    $('result-score').textContent = `${match.game.board[6]} : ${match.game.board[13]}`;
    $('result-caption').textContent = t('endCaption');
    const scores = E.standings(match);
    $('round-results').replaceChildren(...scores.results.map((r, i) => {
      const p = document.createElement('p');
      p.textContent = t('resultDetails', { round: i + 1, you: r.stores[0], ai: r.stores[1], moves: r.moves });
      return p;
    }));
    $('series-verdict').textContent = match.mode === 'series' ?
      (E.complete(match) ? t(['seriesWin', 'seriesLose', 'seriesTie'][scores.champion]) + ' · ' : '') +
      t('finalPoints', { you: scores.points[0], ai: scores.points[1] }) : '';
    $('next').textContent = t(E.complete(match) ? 'playAgain' : 'nextRound');
    $('result-undo').disabled = match.history.length === 0;
  }
  function render() {
    document.title = t('title');
    const game = match.game;
    const allow = active && !isModal() && !game.over && game.turn === 0;
    for (let pit = 0; pit < 14; pit++) {
      const isStore = pit === 6 || pit === 13;
      const element = $(isStore ? 'store-' + pit : 'pit-' + pit);
      const player = pit <= 6 ? 0 : 1;
      const values = { owner: owner(player), number: pit < 6 ? pit + 1 : pit - 6, count: game.board[pit] };
      element.setAttribute('aria-label', t(isStore ? 'storeLabel' : 'pitLabel', values));
      if (isStore) {
        element.setAttribute('role', 'img');
        $('count-' + pit).textContent = game.board[pit];
      } else {
        element.querySelector('.pit-count').textContent = game.board[pit];
        element.disabled = !(allow && player === 0 && game.board[pit] > 0);
      }
      seeds(element, game.board[pit], pit);
      element.classList.toggle('last', !!lastEvent && lastEvent.lastPit === pit);
      element.classList.toggle('hinted', hinted === pit);
    }
    $('round-label').textContent = t('roundLabel', { round: match.round, total: E.totalRounds(match) });
    $('difficulty-label').textContent = t(match.level);
    const scores = E.standings(match);
    $('points-you').textContent = scores.points[0]; $('points-ai').textContent = scores.points[1];
    $('turn-status').textContent = t(game.over ? 'turnOver' : game.turn === 0 ? 'turnYou' : 'turnAI');
    $('turn-status').parentElement.classList.toggle('ai', game.turn === 1 && !game.over);
    $('move-counter').textContent = t('moveCounter', { count: game.moves });
    $('feedback').textContent = feedback();
    $('undo').disabled = !active || match.history.length === 0;
    $('hint').disabled = !allow;
    $('result').hidden = !game.over;
    $('save-status').textContent = t(storageOK ? (hasProgress ? 'saveOk' : 'modeSeries') : 'saveOff');
    $('resume').hidden = !hasProgress;
    $('start').textContent = t(hasProgress ? 'newMatch' : 'start');
    $('start').classList.toggle('primary', !hasProgress);
    $('restart-round').hidden = !hasProgress;
    $('level-hint').textContent = t($('level').value + 'Hint');
    $('menu-save').textContent = !storageOK ? t('saveOff') : badSave ? t('saveBad') : hasProgress ?
      t('saveReady', { round: match.round, level: t(match.level) }) : t('saveEmpty');
    renderResults();
  }
  function openDialog(id) {
    stopAI();
    for (const d of dialogs) if (d.open) d.close();
    const d = $(id);
    d.showModal();
    render();
  }
  function closeDialogs() {
    for (const d of dialogs) if (d.open) d.close();
    render(); scheduleAI();
  }
  function eventNotice(event) {
    const values = () => ({ owner: owner(event.player), count: event.captured || event.path.length });
    const result = [{ key: event.captured ? 'captured' : event.extra ? 'extra' : 'moved', values }];
    if (match.game.over) result.push({ key: 'swept', values: { you: event.sweep[0], ai: event.sweep[1] } });
    return result;
  }
  function move(pit) {
    stopAI();
    const transition = E.play(match, pit);
    match = transition.match; lastEvent = transition.event; hinted = null;
    notice = eventNotice(lastEvent);
    save(); render();
    for (const landing of new Set(lastEvent.path)) {
      const element = $(landing === 6 || landing === 13 ? 'store-' + landing : 'pit-' + landing);
      element.classList.remove('sown');
      void element.offsetWidth;
      element.classList.add('sown');
    }
    if (match.game.over) openDialog('result-dialog'); else scheduleAI();
  }
  function humanMove(pit) {
    if (!active || isModal() || document.hidden || match.game.over || match.game.turn !== 0 || !E.legalMoves(match.game).includes(pit)) return;
    move(pit);
  }
  function doUndo() {
    if (!active) return;
    const previous = E.undo(match);
    if (!previous) return;
    stopAI(); match = previous; lastEvent = null; hinted = null;
    notice = [{ key: 'undone' }]; save(); closeDialogs();
    // Put keyboard focus on the selected side after a terminal dialog closes.
    $('pit-' + E.legalMoves(match.game)[0]).focus({ preventScroll: true });
  }
  function doHint() {
    if (!active || isModal() || match.game.over || match.game.turn !== 0) return;
    const pit = E.chooseMove(match.game, 'hard');
    const { state, event } = E.sow(match.game, pit);
    hinted = pit;
    const gained = state.board[6] - match.game.board[6];
    const key = event.captured ? 'hintCapture' : event.extra ? 'hintExtra' : state.over ? 'hintEnd' : gained > 0 ? 'hintGain' : 'hintPosition';
    notice = [{ key: 'hintText', values: () => ({ number: pit + 1, reason: t(key, { count: event.captured || gained }) }) }];
    render();
  }
  function begin() {
    stopAI(); match = E.createMatch($('mode').value, $('level').value);
    active = true; lastEvent = null; hinted = null; notice = [{ key: 'movePrompt' }];
    save(); closeDialogs();
  }
  function askConfirmation(kind, action) {
    confirmAction = action;
    $('confirm-title').textContent = t(kind === 'newConfirm' ? 'newMatch' : 'restartRound');
    $('confirm-message').textContent = t(kind);
    $('confirm-dialog').dataset.kind = kind;
    openDialog('confirm-dialog');
    $('cancel').focus();
  }
  $('mode').value = match.mode; $('level').value = match.level;
  $('start').addEventListener('click', () => hasProgress ? askConfirmation('newConfirm', begin) : begin());
  $('resume').addEventListener('click', () => {
    active = true; notice = [{ key: 'resumed' }]; closeDialogs();
    if (match.game.over) openDialog('result-dialog');
  });
  $('menu').addEventListener('click', () => openDialog('menu-dialog'));
  $('help').addEventListener('click', () => openDialog('help-dialog'));
  $('menu-help').addEventListener('click', () => openDialog('help-dialog'));
  $('level').addEventListener('change', () => { $('level-hint').textContent = t($('level').value + 'Hint'); });
  $('undo').addEventListener('click', doUndo); $('result-undo').addEventListener('click', doUndo);
  $('hint').addEventListener('click', doHint); $('result').addEventListener('click', () => openDialog('result-dialog'));
  $('restart-round').addEventListener('click', () => askConfirmation('restartConfirm', () => {
    stopAI(); match = E.restartRound(match); active = true; lastEvent = null; hinted = null;
    notice = [{ key: 'restarted' }]; save(); closeDialogs();
  }));
  $('confirm').addEventListener('click', () => { const action = confirmAction; confirmAction = null; if (action) action(); });
  $('cancel').addEventListener('click', () => { confirmAction = null; openDialog('menu-dialog'); });
  $('next').addEventListener('click', () => {
    stopAI();
    match = E.complete(match) ? E.createMatch(match.mode, match.level) : E.nextRound(match);
    active = true; lastEvent = null; hinted = null; notice = [{ key: 'movePrompt' }];
    save(); closeDialogs();
  });
  document.querySelectorAll('.close-dialog').forEach(button => button.addEventListener('click', () => {
    if (!active) openDialog('menu-dialog'); else closeDialogs();
  }));
  for (const dialog of dialogs) {
    dialog.addEventListener('cancel', event => {
      event.preventDefault();
      if (dialog.id === 'confirm-dialog') { confirmAction = null; openDialog('menu-dialog'); }
      else if (!active) openDialog('menu-dialog');
      else closeDialogs();
    });
  }
  document.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.repeat || isModal() || /INPUT|SELECT|TEXTAREA/.test(event.target.tagName)) return;
    if (/^[1-6]$/.test(event.key)) { event.preventDefault(); humanMove(Number(event.key) - 1); }
    else if (event.key.toLowerCase() === 'u') { event.preventDefault(); doUndo(); }
    else if (event.key.toLowerCase() === 'h') { event.preventDefault(); doHint(); }
    else if (event.key === 'Escape') { event.preventDefault(); openDialog('menu-dialog'); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopAI(); else scheduleAI(); });
  window.addEventListener('pagehide', () => { stopAI(); if (hasProgress) save(); });
  window.addEventListener('pageshow', scheduleAI);
  window.addEventListener('boopland:languagechange', () => {
    if ($('confirm-dialog').open) {
      const kind = $('confirm-dialog').dataset.kind;
      $('confirm-title').textContent = t(kind === 'newConfirm' ? 'newMatch' : 'restartRound');
      $('confirm-message').textContent = t(kind);
    }
    render();
  });
  render(); openDialog('menu-dialog');
})();
