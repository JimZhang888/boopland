(function () {
  'use strict';
  const E = window.PencilKakuro, I = window.BooplandI18n;
  const puzzles = window.PencilKakuroPuzzles.map(E.buildPuzzle);
  const byId = new Map(puzzles.map(p => [p.id, p]));
  const $ = id => document.getElementById(id);
  const t = (key, values) => I.t('pencilKakuro.' + key, values);
  const STORE = 'boopland-pencil-kakuro-v1';
  const levels = ['easy', 'medium', 'hard'];
  const profile = { version: 1, activeId: puzzles[0].id, games: {}, completed: {}, route: null };
  let storageAvailable = true, wasResumed = false, corrupt = false;
  try {
    const raw = localStorage.getItem(STORE);
    if (raw) {
      const data = JSON.parse(raw);
      if (!data || data.version !== 1 || !data.games || typeof data.games !== 'object' || !byId.has(data.activeId)) throw new Error('Invalid save');
      for (const p of puzzles) {
        const saved = E.restore(p, data.games[p.id]);
        if (saved) profile.games[p.id] = saved;
        else if (data.games[p.id]) corrupt = true;
        const result = data.completed?.[p.id];
        if (result && Number.isFinite(result.seconds) && result.seconds >= 0 && Number.isInteger(result.hints) && result.hints >= 0) profile.completed[p.id] = { seconds: result.seconds, hints: result.hints };
      }
      profile.activeId = data.activeId;
      wasResumed = !!profile.games[data.activeId];
      const r = data.route;
      if (r && Array.isArray(r.ids) && r.ids.length === 3 && new Set(r.ids).size === 3 && r.ids.every(id => byId.has(id)) &&
        Number.isInteger(r.position) && r.position >= 0 && r.position < 3 && r.ids[r.position] === profile.activeId) profile.route = { ids: r.ids.slice(), position: r.position };
    }
  } catch (error) { if (error instanceof SyntaxError || error.message === 'Invalid save') corrupt = true; else storageAvailable = false; }
  let p = byId.get(profile.activeId), state = profile.games[p.id] || E.newGame(p);
  let message = { key: corrupt ? 'corrupt' : wasResumed ? 'resumed' : 'welcome', values: {} };
  let checkedErrors = new Set(), modal = null, filterDifficulty = p.difficulty;
  const cells = new Map(), blocks = new Map();
  let tickTime = performance.now(), saveTicks = 0;

  function notify(key, values = {}, error = false) {
    message = { key, values, error };
    renderStatus();
  }
  function renderStatus() {
    $('status').textContent = t(storageAvailable ? message.key : 'storageDisabled', message.values);
    $('status').classList.toggle('error', !!message.error || !storageAvailable);
  }
  function save() {
    profile.activeId = p.id; profile.games[p.id] = state;
    try { localStorage.setItem(STORE, JSON.stringify(profile)); }
    catch { storageAvailable = false; renderStatus(); }
  }
  function formatTime(seconds) {
    const total = Math.floor(seconds), minutes = Math.floor(total / 60);
    return String(minutes).padStart(2, '0') + ':' + String(total % 60).padStart(2, '0');
  }
  function renderClock() {
    $('clock').textContent = formatTime(state.elapsed);
    $('clock').setAttribute('aria-label', t('timeLabel', { time: formatTime(state.elapsed) }));
  }
  function element(tag, text, cls) {
    const el = document.createElement(tag);
    if (text !== undefined) el.textContent = text;
    if (cls) el.className = cls;
    return el;
  }
  function buildBoard() {
    cells.clear(); blocks.clear(); $('board').replaceChildren();
    $('board').style.setProperty('--cols', p.width);
    $('board').style.setProperty('--rows', p.height);
    for (let i = 0; i < p.width * p.height; i++) {
      if (p.memberships[i].length) {
        const cell = element('button', '', 'cell white'); cell.type = 'button'; cell.dataset.cell = i;
        cell.addEventListener('click', () => { state.selected = i; render(); save(); });
        $('board').append(cell); cells.set(i, cell);
      } else {
        const block = element('div', '', 'cell block');
        const ids = p.clues[i];
        if (ids.across !== undefined || ids.down !== undefined) {
          const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
          svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('class', 'slash'); svg.setAttribute('aria-hidden', 'true');
          const path = document.createElementNS('http://www.w3.org/2000/svg', 'path'); path.setAttribute('d', 'M1 1 Q49 47 99 99 M2 5 L96 98'); svg.append(path); block.append(svg);
          for (const direction of ['across', 'down']) if (ids[direction] !== undefined) block.append(element('span', p.runs[ids[direction]].sum, 'clue ' + direction));
          block.setAttribute('role', 'img');
        } else { block.classList.add('no-clue'); block.setAttribute('aria-hidden', 'true'); if (i === 0) block.append(element('span', '∑', 'sum-mark')); }
        $('board').append(block); blocks.set(i, block);
      }
    }
    resizeBoard();
  }
  function resizeBoard() {
    const r = $('board-stage').getBoundingClientRect();
    // The cell stays square on rectangular puzzles and after rotation.
    const inset = innerHeight <= 500 ? 12 : innerWidth <= 700 ? 16 : 24;
    const size = Math.max(80, Math.floor(Math.min(r.width - inset, (r.height - inset) * p.width / p.height, 570)));
    $('board').style.setProperty('--board-size', size + 'px');
  }
  function render() {
    const conflict = E.conflicts(p, state.values), bad = new Set([...conflict.cells, ...checkedErrors]);
    const activeRuns = p.memberships[state.selected];
    const peerCells = new Set(activeRuns.flatMap(id => p.runs[id].cells));
    for (const [i, cell] of cells) {
      cell.classList.toggle('selected', i === state.selected);
      cell.classList.toggle('peer', peerCells.has(i));
      cell.classList.toggle('conflict', state.status === 'playing' && bad.has(i));
      cell.classList.toggle('hint-target', modal?.type === 'hint' && modal.hint.cell === i);
      cell.tabIndex = i === state.selected ? 0 : -1;
      cell.setAttribute('aria-pressed', String(i === state.selected));
      cell.replaceChildren();
      let content = t('empty');
      if (state.values[i]) { cell.textContent = state.values[i]; content = t('value', { value: state.values[i] }); }
      else if (state.notes[i]) {
        const grid = element('span', undefined, 'notes-grid'); grid.setAttribute('aria-hidden', 'true');
        for (let d = 1; d <= 9; d++) grid.append(element('span', state.notes[i] & E.bit(d) ? d : ''));
        cell.append(grid); content = t('notesValue', { notes: E.digits(state.notes[i]).join(', ') });
      }
      const across = p.runs[p.memberships[i][0]], down = p.runs[p.memberships[i][1]];
      const runA = across.direction === 'across' ? across : down, runD = across.direction === 'down' ? across : down;
      cell.setAttribute('aria-label', t('cellLabel', { row: Math.floor(i / p.width) + 1, col: i % p.width + 1, content, across: runA.sum, down: runD.sum }));
    }
    for (const [i, block] of blocks) {
      const ids = p.clues[i];
      block.classList.toggle('run-focus', Object.values(ids).some(id => activeRuns.includes(id)));
      block.classList.toggle('conflict', state.status === 'playing' && Object.values(ids).some(id => conflict.runs.includes(id)));
      if (Object.keys(ids).length) block.setAttribute('aria-label', t('clueLabel', { across: ids.across === undefined ? '—' : p.runs[ids.across].sum, down: ids.down === undefined ? '—' : p.runs[ids.down].sum }));
    }
    for (const id of activeRuns) {
      const run = p.runs[id], info = E.runInfo(run, state.values), node = $(run.direction + '-info');
      node.replaceChildren(element('strong', (run.direction === 'across' ? '→ ' : '↓ ') + run.sum), element('small', info.sum + (info.empty.length ? ' + ?' : ' ✓')));
      const label = t('runLabel', { direction: t(run.direction), target: run.sum, sum: info.sum, left: info.empty.length });
      node.setAttribute('aria-label', label); node.title = label;
      node.classList.toggle('bad', !info.possible); node.classList.toggle('good', info.possible && !info.empty.length);
      if (!info.possible) node.lastChild.textContent = info.sum + ' !';
    }
    const number = Number(p.id.split('-')[1]);
    $('puzzle-label').textContent = t('puzzle', { level: t(p.difficulty), number });
    $('library').setAttribute('aria-label', t('puzzleLabel', { level: t(p.difficulty), number }));
    $('route-progress').hidden = !profile.route;
    if (profile.route) $('route-progress').textContent = t('routeProgress', { step: profile.route.position + 1 });
    const filled = p.white.filter(i => state.values[i]).length;
    $('progress').textContent = filled + '/' + p.white.length;
    $('progress').setAttribute('aria-label', t('filledLabel', { filled, total: p.white.length }));
    $('notes').setAttribute('aria-pressed', String(state.noteMode));
    $('notes').disabled = $('hint').disabled = $('check').disabled = state.status !== 'playing';
    $('undo').disabled = !state.history.length || state.status === 'revealed';
    $('pause').disabled = state.status !== 'playing';
    $('board').classList.toggle('solved', state.status === 'solved');
    $('board').classList.toggle('revealed', state.status === 'revealed');
    for (const key of $('keypad').children) {
      key.disabled = state.status !== 'playing'; key.classList.toggle('note-key', state.noteMode);
      key.setAttribute('aria-label', key.dataset.digit === '0' ? t('erase') : t('digitLabel', { digit: key.dataset.digit }));
    }
    renderClock(); renderStatus();
  }
  function commit(next, key) {
    if (next === state) return;
    const previous = state.status; state = next; checkedErrors.clear();
    if (key) notify(key);
    if (state.status === 'solved' && previous !== 'solved') {
      if (!profile.completed[p.id] || state.elapsed < profile.completed[p.id].seconds) profile.completed[p.id] = { seconds: state.elapsed, hints: state.hintsUsed };
      notify('solvedText');
      save(); render(); showDialog('result');
    } else { save(); render(); }
  }
  function input(digit) {
    if (modal || state.status !== 'playing') return;
    if (digit && state.noteMode) {
      if (state.values[state.selected]) { notify('notesFilled'); return; }
      commit(E.toggleNote(p, state, state.selected, digit), 'notesOn');
    } else commit(E.setValue(p, state, state.selected, digit), 'welcome');
  }
  for (let d = 1; d <= 10; d++) {
    const digit = d === 10 ? 0 : d, key = element('button', digit || '⌫'); key.dataset.digit = digit;
    key.addEventListener('click', () => input(digit)); $('keypad').append(key);
  }
  function toggleNotes() { if (state.status !== 'playing') return; state.noteMode = !state.noteMode; notify(state.noteMode ? 'notesOn' : 'notesOff'); save(); render(); }
  function switchPuzzle(id, fresh = false) {
    save(); p = byId.get(id); profile.activeId = id;
    state = fresh ? E.newGame(p) : profile.games[id] || E.newGame(p);
    filterDifficulty = p.difficulty; checkedErrors.clear();
    notify(fresh || !profile.games[id] ? 'welcome' : 'resumed');
    buildBoard(); save(); render();
  }
  function switchRoutePuzzle(id) {
    // Entering a trail keeps an unfinished page; revealed/finished pages begin a new attempt.
    const previous = profile.games[id];
    switchPuzzle(id, !!previous && previous.status !== 'playing');
  }
  function closeDialog() {
    modal = null;
    if ($('dialog').open) $('dialog').close();
    tickTime = performance.now(); render(); save();
  }
  function showDialog(type, extra = {}) {
    modal = { type, ...extra }; renderDialog();
    if (!$('dialog').open) $('dialog').showModal();
    tickTime = performance.now(); save(); render();
  }
  function para(key, values, cls) { const node = element('p', t(key, values), cls); $('dialog-content').append(node); return node; }
  function action(key, run, cls = '', id) {
    const button = element('button', t(key), cls); if (id) button.id = id;
    button.addEventListener('click', run); $('dialog-actions').append(button); return button;
  }
  function title(key) { $('dialog-title').textContent = t(key); }
  function openHint() {
    const hint = E.getHint(p, state); if (!hint) return;
    state.selected = hint.cell; showDialog('hint', { hint, step: 0 });
  }
  function renderDialog() {
    if (!modal) return;
    $('dialog-content').replaceChildren(); $('dialog-actions').replaceChildren();
    const type = modal.type;
    if (type === 'help') {
      title('helpTitle');
      const example = element('div', undefined, 'help-example'); example.setAttribute('aria-hidden', 'true');
      for (const [i, n] of ['∑', '↓ 4', '↓ 3', '→ 3', '1', '2', '→ 4', '3', '1'].entries()) example.append(element('span', n, i < 4 || i === 6 ? 'example-clue' : ''));
      $('dialog-content').append(example);
      const list = element('ol', undefined, 'help-list');
      for (let i = 1; i <= 6; i++) list.append(element('li', t('help' + i)));
      $('dialog-content').append(list); action(wasResumed ? 'resume' : 'play', closeDialog, 'primary', 'dialog-primary');
    } else if (type === 'pause') {
      title('pausedTitle'); para('pausedText'); action('resume', closeDialog, 'primary', 'dialog-primary');
    } else if (type === 'menu') {
      title('menuTitle');
      const container = element('div', undefined, 'menu-actions'); $('dialog-content').append(container);
      for (const [key, id, fn] of [
        ['libraryTitle', 'menu-library', () => showDialog('library')],
        ['autoNotes', 'menu-candidates', () => { closeDialog(); if (state.values[state.selected]) notify('notesFilled'); else commit(E.writeCandidates(p, state, state.selected), 'noteWritten'); }],
        ['restart', 'menu-restart', () => showDialog('restart')],
        ['surrender', 'menu-surrender', () => showDialog('surrender')]
      ]) { const b = element('button', t(key)); b.id = id; b.addEventListener('click', fn); b.disabled = (id === 'menu-surrender' || id === 'menu-candidates') && state.status !== 'playing'; container.append(b); }
      action('backToBoard', closeDialog, '', 'dialog-primary');
    } else if (type === 'restart' || type === 'surrender') {
      title(type + 'Title'); para(type + 'Text');
      action(type, () => {
        if (type === 'restart') { closeDialog(); commit(E.newGame(p), 'welcome'); }
        else { state = E.surrender(p, state); save(); render(); showDialog('result'); }
      }, type === 'restart' ? 'primary' : 'danger', 'dialog-primary');
      action('cancel', closeDialog, '', 'dialog-secondary');
    } else if (type === 'library') {
      title('libraryTitle'); para('libraryProgress', { count: Object.keys(profile.completed).length });
      const tabs = element('div', undefined, 'difficulty-tabs'); tabs.setAttribute('role', 'group'); tabs.setAttribute('aria-label', t('chooseDifficulty'));
      for (const level of levels) { const b = element('button', t(level)); b.dataset.level = level; b.setAttribute('aria-pressed', String(level === filterDifficulty)); b.addEventListener('click', () => { filterDifficulty = level; renderDialog(); $('dialog-content').querySelector('[data-level="' + level + '"]').focus(); }); tabs.append(b); }
      $('dialog-content').append(tabs);
      const grid = element('div', undefined, 'puzzle-list');
      for (const item of puzzles.filter(q => q.difficulty === filterDifficulty)) {
        const status = t(profile.completed[item.id] ? 'done' : item.id === p.id ? 'current' : 'notStarted');
        const b = element('button', undefined, 'puzzle-card' + (profile.completed[item.id] ? ' done' : ''));
        b.dataset.puzzle = item.id; const number = item.id.split('-')[1]; b.append(element('span', number), element('small', status));
        b.setAttribute('aria-label', t('puzzleCard', { number, cells: item.white.length, status }));
        b.addEventListener('click', () => { profile.route = null; switchPuzzle(item.id); closeDialog(); if (state.status !== 'playing') showDialog('result'); }); grid.append(b);
      }
      $('dialog-content').append(grid);
      const card = element('div', undefined, 'route-card'); card.append(element('h3', t('routeTitle')), element('p', t('routeDescription')));
      const route = element('button', t('startRoute'), 'primary'); route.id = 'start-route';
      route.addEventListener('click', () => {
        const ids = levels.map(level => (puzzles.find(q => q.difficulty === level && !profile.completed[q.id]) || puzzles.find(q => q.difficulty === level)).id);
        profile.route = { ids, position: 0 }; switchRoutePuzzle(ids[0]); closeDialog();
      }); card.append(route); $('dialog-content').append(card); action('backToBoard', closeDialog, '', 'dialog-primary');
    } else if (type === 'hint') {
      title('hintTitle'); const { hint, step } = modal;
      para('hintStep', { step: step + 1 }, 'step-label');
      para('hintFocus', { row: Math.floor(hint.cell / p.width) + 1, col: hint.cell % p.width + 1 });
      const runs = hint.runs.map(r => ({ ...r, direction: p.runs[r.id].direction, sum: p.runs[r.id].sum }));
      const across = runs.find(r => r.direction === 'across'), down = runs.find(r => r.direction === 'down');
      if (step === 0) { para('hintSums', { across: across.sum, down: down.sum }); if (hint.kind === 'correction') para('hintCorrection'); }
      if (step === 1) {
        para('hintCandidates', { across: across.digits.join(' · ') || '—', down: down.digits.join(' · ') || '—', both: hint.candidates.join(' · ') || '—' });
        para(hint.kind === 'single' ? 'hintSingle' : hint.kind === 'correction' ? 'hintCorrection' : 'hintReveal');
      }
      if (step === 2) { $('dialog-content').append(element('div', String(hint.value), 'hint-number')); para(hint.kind === 'single' ? 'hintSingle' : 'hintAnswer'); }
      action(step === 0 ? 'hintNext' : step === 1 ? 'hintShow' : 'hintApply', () => {
        if (step < 2) { modal.step++; renderDialog(); $('dialog-primary').focus(); }
        else { closeDialog(); commit(E.applyHint(p, state, hint), 'hintApplied'); }
      }, 'primary', 'dialog-primary'); action('backToBoard', closeDialog, '', 'dialog-secondary');
    } else if (type === 'result') {
      const solved = state.status === 'solved'; title(solved ? 'solvedTitle' : 'revealedTitle');
      const seal = element('div', solved ? '✧' : '∑', 'result-seal'); seal.setAttribute('aria-hidden', 'true'); $('dialog-content').append(seal);
      para(solved ? 'solvedText' : 'revealedText'); para('resultStats', { time: formatTime(state.elapsed), hints: state.hintsUsed }, 'muted');
      if (solved) {
        const route = profile.route;
        if (route && route.position === 2) para('routeComplete');
        action(route ? route.position === 2 ? 'finishRoute' : 'routeNext' : 'next', () => {
          if (route && route.position < 2) { route.position++; switchRoutePuzzle(route.ids[route.position]); closeDialog(); }
          else if (route) { profile.route = null; showDialog('library'); save(); }
          else { const group = puzzles.filter(q => q.difficulty === p.difficulty), at = group.findIndex(q => q.id === p.id); switchPuzzle(group[(at + 1) % group.length].id); closeDialog(); if (state.status !== 'playing') showDialog('result'); }
        }, 'primary', 'dialog-primary');
      } else action('restart', () => { closeDialog(); commit(E.newGame(p), 'welcome'); }, 'primary', 'dialog-primary');
      action('backToBoard', closeDialog, '', 'dialog-secondary');
    }
  }
  $('help').addEventListener('click', () => showDialog('help'));
  $('menu').addEventListener('click', () => showDialog('menu'));
  $('library').addEventListener('click', () => { filterDifficulty = p.difficulty; showDialog('library'); });
  $('pause').addEventListener('click', () => showDialog('pause'));
  $('notes').addEventListener('click', toggleNotes);
  $('undo').addEventListener('click', () => commit(E.undo(p, state), 'undoDone'));
  $('hint').addEventListener('click', openHint);
  $('check').addEventListener('click', () => {
    checkedErrors = new Set(p.white.filter(i => state.values[i] && state.values[i] !== p.solution[i]));
    if (checkedErrors.size) notify('checkWrong', { count: checkedErrors.size }, true);
    else if (E.conflicts(p, state.values).cells.length) notify('checkConflict', {}, true);
    else notify('checkClean', { count: p.white.filter(i => !state.values[i]).length });
    render();
  });
  $('dialog-close').addEventListener('click', closeDialog);
  $('dialog').addEventListener('cancel', event => { event.preventDefault(); closeDialog(); });
  document.addEventListener('keydown', event => {
    if (modal || event.altKey || event.target.closest('input,textarea,select')) return;
    const key = event.key.toLowerCase();
    if ((event.ctrlKey || event.metaKey) && key === 'z') { event.preventDefault(); commit(E.undo(p, state), 'undoDone'); return; }
    if (event.ctrlKey || event.metaKey) return;
    if (/^[1-9]$/.test(key)) { event.preventDefault(); input(Number(key)); }
    else if (key === 'delete' || key === 'backspace' || key === '0') { event.preventDefault(); input(0); }
    else if (key === 'n') { event.preventDefault(); toggleNotes(); }
    else if (key === 'p' && state.status === 'playing') { event.preventDefault(); showDialog('pause'); }
    else if (key === 'h') { event.preventDefault(); openHint(); }
    else if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown'].includes(key)) {
      event.preventDefault();
      const step = key === 'arrowleft' ? -1 : key === 'arrowright' ? 1 : key === 'arrowup' ? -p.width : p.width;
      for (let i = state.selected + step; i >= 0 && i < p.width * p.height; i += step) {
        if (Math.abs(step) === 1 && Math.floor(i / p.width) !== Math.floor(state.selected / p.width)) break;
        if (cells.has(i)) { state.selected = i; render(); cells.get(i).focus(); save(); break; }
      }
    }
  });
  window.addEventListener('boopland:languagechange', () => { render(); if (modal) renderDialog(); });
  document.addEventListener('visibilitychange', () => { tickTime = performance.now(); if (document.hidden) save(); });
  window.addEventListener('pagehide', save);
  window.addEventListener('resize', resizeBoard);
  if (typeof ResizeObserver === 'function') new ResizeObserver(resizeBoard).observe($('board-stage'));
  setInterval(() => {
    const now = performance.now(), delta = Math.min(1.5, (now - tickTime) / 1000); tickTime = now;
    if (!document.hidden && !modal && state.status === 'playing') { state.elapsed = Math.min(2592000, state.elapsed + delta); renderClock(); if (++saveTicks % 5 === 0) save(); }
  }, 1000);
  buildBoard(); render(); save();
  if (!wasResumed) showDialog('help');
  else if (state.status !== 'playing') showDialog('result');
})();
