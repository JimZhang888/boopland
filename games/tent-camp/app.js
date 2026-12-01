(function () {
  'use strict';
  const E = window.TentCampEngine, levels = window.TentCampLevels, I = window.BooplandI18n;
  const $ = id => document.getElementById(id), t = (key, values) => I.t('camp.' + key, values);
  const SAVE_KEY = 'boopland-tent-camp-v1';
  let storageWorks = true, rawSave = null;
  try { rawSave = localStorage.getItem(SAVE_KEY); } catch { storageWorks = false; }
  let campaign = E.restoreCampaign(levels, rawSave);
  let levelIndex = Math.max(0, levels.findIndex(p => p.id === campaign.current));
  let puzzle = levels[levelIndex], state = campaign.sessions[puzzle.id] || E.createState(puzzle);
  let mode = E.TENT, focused = 0, hinted = -1, messageKey = state.moves ? 'resumed' : 'start', messageValues = {}, messageTone = '', dialogKind = '', builtId = '';
  const dialog = $('notebook-dialog'), board = $('board');
  let returnFocus = null;
  const icon = name => '<svg aria-hidden="true" viewBox="0 0 48 48"><use href="#icon-' + name + '"/></svg>';
  function setMessage(key, values = {}, tone = '') { messageKey = key; messageValues = values; messageTone = tone; renderMessage(); }
  function renderMessage() { $('message').textContent = t(messageKey, messageValues); $('message').className = 'message' + (messageTone ? ' ' + messageTone : ''); }
  function formatTime(seconds) { return String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0'); }
  function persist() {
    campaign = E.record(puzzle, campaign, state);
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(campaign)); storageWorks = true; } catch { storageWorks = false; }
    $('save-note').textContent = t(storageWorks ? 'saved' : 'memory');
  }
  function fitBoard() {
    const area = $('board-space'), bounds = area.getBoundingClientRect();
    const edge = Math.max(140, Math.floor(Math.min(bounds.width - 5, bounds.height - 5, 640)));
    $('board-wrap').style.setProperty('--edge', edge + 'px');
  }
  function buildBoard() {
    builtId = puzzle.id;
    board.replaceChildren(); $('row-quotas').replaceChildren(); $('column-quotas').replaceChildren();
    $('board-wrap').style.setProperty('--n', puzzle.size);
    board.setAttribute('aria-rowcount', puzzle.size); board.setAttribute('aria-colcount', puzzle.size);
    const treeSet = new Set(puzzle.trees);
    focused = Array.from({ length: puzzle.size ** 2 }, (_, i) => i).find(i => !treeSet.has(i));
    for (let r = 0; r < puzzle.size; r++) {
      const line = document.createElement('div'); line.className = 'cell-row'; line.setAttribute('role', 'row');
      for (let c = 0; c < puzzle.size; c++) {
        const index = r * puzzle.size + c, cell = document.createElement('button');
        cell.type = 'button'; cell.className = 'cell'; cell.dataset.index = index;
        cell.setAttribute('role', 'gridcell'); cell.setAttribute('aria-rowindex', r + 1); cell.setAttribute('aria-colindex', c + 1);
        cell.tabIndex = index === focused ? 0 : -1;
        if (c === puzzle.size - 1) cell.classList.add('last-col');
        if (r === puzzle.size - 1) cell.classList.add('last-row');
        line.appendChild(cell);
      }
      board.appendChild(line);
      const rowQuota = document.createElement('div'); rowQuota.className = 'quota'; $('row-quotas').appendChild(rowQuota);
      const colQuota = document.createElement('div'); colQuota.className = 'quota'; $('column-quotas').appendChild(colQuota);
    }
    $('pair-links').setAttribute('viewBox', '0 0 ' + puzzle.size + ' ' + puzzle.size);
    fitBoard();
  }
  function renderQuotas(container, values, targets, key) {
    Array.from(container.children).forEach((node, i) => {
      const exact = values[i] === targets[i], over = values[i] > targets[i];
      node.className = 'quota' + (exact ? ' exact' : over ? ' over' : '');
      node.innerHTML = '<span>' + values[i] + '<small>/' + targets[i] + '</small></span><span class="quota-mark" aria-hidden="true">' + (exact ? '✓' : over ? '!' : '') + '</span>';
      node.setAttribute('aria-label', t(key, { n: i + 1, have: values[i], need: targets[i] }));
    });
  }
  function render() {
    if (builtId !== puzzle.id) buildBoard();
    const result = E.evaluate(puzzle, state.cells), bad = new Set(result.errors.flatMap(e => e.cells));
    board.querySelectorAll('.cell').forEach(cell => {
      const index = Number(cell.dataset.index), isTree = puzzle.trees.includes(index);
      const name = isTree ? 'tree' : state.cells[index] === E.TENT ? 'tent' : state.cells[index] === E.GRASS ? 'grass' : 'empty';
      if (cell.dataset.state !== name) { cell.innerHTML = name === 'empty' ? '' : icon(name); cell.dataset.state = name; }
      cell.classList.toggle('conflict', bad.has(index)); cell.classList.toggle('hinted', index === hinted);
      cell.setAttribute('aria-label', t('cellLabel', { r: Math.floor(index / puzzle.size) + 1, c: index % puzzle.size + 1, state: t(isTree ? 'tree' : name === 'tent' ? 'cellTent' : name === 'grass' ? 'cellGrass' : 'empty'), error: bad.has(index) ? t('cellError') : '' }));
      cell.setAttribute('aria-readonly', String(isTree || state.won));
    });
    renderQuotas($('row-quotas'), result.rows, puzzle.rows, 'rowQuota'); renderQuotas($('column-quotas'), result.cols, puzzle.cols, 'colQuota');
    $('pair-links').innerHTML = state.won ? result.matching.pairs.map(pair => '<path d="M' + (pair.tree % puzzle.size + .5) + ' ' + (Math.floor(pair.tree / puzzle.size) + .5) + 'L' + (pair.tent % puzzle.size + .5) + ' ' + (Math.floor(pair.tent / puzzle.size) + .5) + '"/>').join('') : '';
    $('chapter-name').textContent = t('chapter' + puzzle.chapter); $('level-number').textContent = t('level', { n: levelIndex + 1 });
    const completed = Object.keys(campaign.completed).length;
    $('progress-text').textContent = t('progress', { n: completed }); $('footer-progress').textContent = t('progress', { n: completed });
    $('progress-fill').style.width = (completed / levels.length * 100) + '%';
    $('size-label').textContent = puzzle.size + ' × ' + puzzle.size;
    $('time').textContent = formatTime(state.elapsed); $('moves').textContent = state.moves; $('hints').textContent = state.hints;
    $('undo-button').disabled = !state.history.length; $('hint-button').disabled = state.won; $('check-button').disabled = state.won;
    $('next-button').hidden = !state.won; $('next-button').textContent = t(levelIndex === 23 ? 'levels' : 'next');
    document.querySelectorAll('[data-mode]').forEach(button => { const selected = Number(button.dataset.mode) === mode; button.classList.toggle('selected', selected); button.setAttribute('aria-pressed', selected); });
    $('save-note').textContent = t(storageWorks ? 'saved' : 'memory');
    renderMessage(); requestAnimationFrame(fitBoard);
  }
  function afterChange(next, detail) {
    if (next === state) return;
    const wasWon = state.won;
    state = next; persist();
    const result = E.evaluate(puzzle, state.cells);
    if (state.won) setMessage('winText', {}, 'success');
    else if (detail) setMessage(detail.key, detail.values, detail.tone || '');
    else if (result.errors.length) { const error = result.errors[0]; setMessage(error.code, { n: error.line + 1 }, 'error'); }
    else setMessage('working');
    render();
    if (!wasWon && state.won) openDialog('win');
  }
  function draw(index, chosenMode = mode) {
    hinted = -1;
    if (puzzle.trees.includes(index)) { setMessage('treeTip'); render(); return; }
    const value = state.cells[index] === chosenMode ? E.EMPTY : chosenMode;
    afterChange(E.mark(puzzle, state, index, value));
  }
  function selectMode(value) { mode = value; render(); }
  function focusCell(index) {
    focused = Math.max(0, Math.min(state.cells.length - 1, index));
    board.querySelectorAll('.cell').forEach(c => { c.tabIndex = Number(c.dataset.index) === focused ? 0 : -1; });
    board.querySelector('[data-index="' + focused + '"]').focus({ preventScroll: true });
  }
  function changeLevel(index) {
    persist(); levelIndex = Math.max(0, Math.min(levels.length - 1, index)); puzzle = levels[levelIndex];
    state = campaign.sessions[puzzle.id] || E.createState(puzzle); hinted = -1; mode = E.TENT;
    setMessage(state.won ? 'winText' : state.moves ? 'resumed' : 'start', {}, state.won ? 'success' : '');
    persist(); closeDialog(); render();
  }
  function restartLevel() { state = E.createState(puzzle); hinted = -1; persist(); setMessage('restarted'); closeDialog(); render(); }
  function undoMove() { hinted = -1; afterChange(E.undo(puzzle, state), { key: 'undone' }); }
  function useHint() {
    const result = E.hint(puzzle, state); hinted = result.index;
    afterChange(result.state, { key: 'hint' + result.kind[0].toUpperCase() + result.kind.slice(1), values: { r: Math.floor(result.index / puzzle.size) + 1, c: result.index % puzzle.size + 1 } });
  }
  function check() {
    const result = E.evaluate(puzzle, state.cells);
    if (result.errors.length) { const error = result.errors[0]; setMessage(error.code, { n: error.line + 1 }, 'error'); }
    else if (!E.solve(puzzle, { cells: state.cells, limit: 1 }).solutions.length) setMessage('noPath', {}, 'error');
    else setMessage('checked', {}, 'success');
  }
  function addText(parent, tag, key, className) { const node = document.createElement(tag); node.textContent = t(key); if (className) node.className = className; parent.appendChild(node); return node; }
  function addButton(parent, key, action, primary = false) { const button = document.createElement('button'); button.type = 'button'; button.textContent = t(key); if (primary) button.className = 'primary'; button.addEventListener('click', action); parent.appendChild(button); return button; }
  function renderDialog() {
    const content = $('dialog-content'); content.replaceChildren();
    const actions = () => { const div = document.createElement('div'); div.className = 'dialog-actions'; content.appendChild(div); return div; };
    if (dialogKind === 'rules' || dialogKind === 'welcome') {
      $('dialog-title').textContent = t(dialogKind === 'welcome' ? 'title' : 'rulesTitle');
      if (dialogKind === 'welcome') { const art = document.createElement('div'); art.className = 'welcome-art'; art.innerHTML = icon('tree') + icon('tent'); content.appendChild(art); addText(content, 'p', 'welcomeText'); }
      const ol = document.createElement('ol'); content.appendChild(ol); ['rule1', 'rule2', 'rule3', 'rule4'].forEach(k => addText(ol, 'li', k));
      addText(content, 'p', 'controls'); addText(content, 'p', 'keys', 'fine'); addText(content, 'p', 'hintHelp', 'fine'); addText(content, 'p', 'pauseNote', 'fine');
      addButton(actions(), dialogKind === 'welcome' ? 'begin' : 'close', closeDialog, true);
    } else if (dialogKind === 'levels') {
      $('dialog-title').textContent = t('pickerTitle'); addText(content, 'p', 'pickerText', 'fine');
      for (let chapter = 0; chapter < 4; chapter++) {
        const group = document.createElement('section'); group.className = 'level-group'; content.appendChild(group); addText(group, 'h3', 'chapter' + chapter);
        const grid = document.createElement('div'); grid.className = 'level-grid'; group.appendChild(grid);
        levels.forEach((p, i) => { if (p.chapter !== chapter) return;
          const done = !!campaign.completed[p.id], active = !!campaign.sessions[p.id]?.moves;
          const button = document.createElement('button'); button.className = 'level-choice' + (done ? ' done' : active ? ' active' : '') + (i === levelIndex ? ' current' : '');
          button.dataset.level = i; button.textContent = String(i + 1).padStart(2, '0');
          button.setAttribute('aria-label', t('levelLabel', { n: i + 1, size: p.size, status: t(done ? 'doneStatus' : active ? 'activeStatus' : 'newStatus') }));
          if (i === levelIndex) button.setAttribute('aria-current', 'true');
          if (done) { const mark = document.createElement('small'); mark.textContent = '✓'; mark.setAttribute('aria-hidden', 'true'); button.appendChild(mark); }
          button.addEventListener('click', () => changeLevel(i)); grid.appendChild(button);
        });
      }
    } else if (dialogKind === 'restart') {
      $('dialog-title').textContent = t('resetTitle'); addText(content, 'p', 'resetText'); const buttons = actions(); addButton(buttons, 'cancel', closeDialog); addButton(buttons, 'resetYes', restartLevel, true);
    } else if (dialogKind === 'win') {
      const allDone = Object.keys(campaign.completed).length === 24;
      $('dialog-title').textContent = t(allDone ? 'allTitle' : 'winTitle');
      const art = document.createElement('div'); art.className = 'win-art'; art.innerHTML = icon('tree') + icon('tent') + icon('tree'); content.appendChild(art);
      addText(content, 'p', allDone ? 'allText' : 'winText');
      const summary = document.createElement('div'); summary.className = 'win-summary';
      for (const [label, value] of [['time', formatTime(state.elapsed)], ['moves', state.moves], ['hints', state.hints]]) { const item = document.createElement('span'); item.textContent = t(label) + ' · ' + value; summary.appendChild(item); }
      content.appendChild(summary); const buttons = actions(); addButton(buttons, 'stay', closeDialog); addButton(buttons, levelIndex === 23 ? 'levels' : 'next', () => levelIndex === 23 ? openDialog('levels') : changeLevel(levelIndex + 1), true);
    }
    // Instructions can scroll without moving the begin/cancel/next actions.
    const scroll = document.createElement('div'); scroll.className = 'dialog-scroll';
    for (const node of [...content.children]) if (!node.classList.contains('dialog-actions')) scroll.appendChild(node);
    content.prepend(scroll);
  }
  function openDialog(kind) {
    if (!dialog.open) returnFocus = document.activeElement;
    dialogKind = kind; renderDialog();
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0; $('dialog-close').focus({ preventScroll: true });
  }
  function closeDialog() { dialog.close(); dialogKind = ''; if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true }); requestAnimationFrame(fitBoard); }
  board.addEventListener('click', event => { const cell = event.target.closest('.cell'); if (cell) { focused = Number(cell.dataset.index); focusCell(focused); draw(focused); } });
  board.addEventListener('contextmenu', event => { const cell = event.target.closest('.cell'); if (cell) { event.preventDefault(); focusCell(Number(cell.dataset.index)); draw(Number(cell.dataset.index), E.GRASS); } });
  board.addEventListener('keydown', event => {
    const delta = { ArrowUp: -puzzle.size, ArrowDown: puzzle.size, ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (delta !== undefined) { event.preventDefault(); focusCell(focused + delta); }
  });
  document.addEventListener('keydown', event => {
    if (dialog.open || event.altKey || event.metaKey || event.ctrlKey) return;
    const key = event.key.toLowerCase();
    if (key === 't') selectMode(E.TENT); else if (key === 'g') selectMode(E.GRASS); else if (key === 'x') selectMode(E.EMPTY); else if (key === 'z') { event.preventDefault(); undoMove(); }
  });
  document.querySelectorAll('[data-mode]').forEach(button => button.addEventListener('click', () => selectMode(Number(button.dataset.mode))));
  $('undo-button').addEventListener('click', undoMove); $('hint-button').addEventListener('click', useHint); $('check-button').addEventListener('click', check);
  $('restart-button').addEventListener('click', () => openDialog('restart')); $('levels-button').addEventListener('click', () => openDialog('levels')); $('rules-button').addEventListener('click', () => openDialog('rules'));
  $('next-button').addEventListener('click', () => levelIndex === 23 ? openDialog('levels') : changeLevel(levelIndex + 1));
  $('dialog-close').addEventListener('click', closeDialog);
  dialog.addEventListener('cancel', event => { event.preventDefault(); closeDialog(); });
  window.addEventListener('resize', fitBoard); if ('ResizeObserver' in window) new ResizeObserver(fitBoard).observe($('board-space'));
  window.addEventListener('boopland:languagechange', () => { render(); if (dialog.open) renderDialog(); });
  window.addEventListener('pagehide', persist); document.addEventListener('visibilitychange', () => { if (document.hidden) persist(); });
  setInterval(() => {
    if (document.hidden || dialog.open || state.won) return;
    state = { ...state, elapsed: Math.min(31536000, state.elapsed + 1) }; $('time').textContent = formatTime(state.elapsed);
    if (state.elapsed % 5 === 0) persist();
  }, 1000);
  persist(); render();
  if (!rawSave || !Object.keys(campaign.sessions).some(id => campaign.sessions[id].moves || campaign.completed[id])) openDialog('welcome');
})();
