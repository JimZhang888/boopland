(() => {
  'use strict';
  const E = window.Futoshiki, puzzles = window.FutoshikiPuzzles, I = window.BooplandI18n;
  const $ = id => document.getElementById(id), t = (key, values) => I.t(`futoshiki.${key}`, values);
  const SAVE_KEY = 'boopland-pencil-futoshiki-v1';
  const bank = Object.create(null), cleared = Object.create(null);
  let storageAvailable = true, saved = null, pencil = false, dialogKind = '', message = { key: 'ready', values: {} };
  try { const raw = localStorage.getItem(SAVE_KEY); if (raw) saved = JSON.parse(raw); } catch { saved = null; }
  if (saved && saved.version === 1 && saved.states && typeof saved.states === 'object') {
    for (const puzzle of puzzles) {
      const restored = E.restore(puzzle, saved.states[puzzle.id]);
      if (restored) bank[puzzle.id] = restored;
      const mark = saved.cleared?.[puzzle.id];
      if (mark && Number.isInteger(mark.hints) && mark.hints >= 0 && mark.hints <= 1000000 && Number.isFinite(mark.elapsedMs) && mark.elapsedMs >= 0 && mark.elapsedMs <= 31536000000) cleared[puzzle.id] = { hints: mark.hints, elapsedMs: mark.elapsedMs };
    }
    pencil = saved.pencil === true;
  }
  let current = puzzles.findIndex(p => p.id === saved?.current && bank[p.id]);
  if (current < 0) current = 0;
  let p = puzzles[current], state = bank[p.id] || E.createState(p);
  let selected = state.values.indexOf(0);
  if (selected < 0) selected = 0;
  const resumed = !!bank[p.id];
  if (resumed) message.key = 'resumed';
  let lastTick = performance.now(), sinceSave = 0;

  function save() {
    bank[p.id] = state;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({ version: 1, current: p.id, states: bank, cleared, pencil }));
      storageAvailable = true;
    } catch { storageAvailable = false; }
    $('save-status').textContent = t(storageAvailable ? 'stored' : 'sessionOnly');
  }
  const completed = () => E.isComplete(p, state.values);
  function timeText(ms) { const total = Math.floor(ms / 1000); return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`; }
  function updateTimer() { const time = timeText(state.elapsedMs); $('timer').textContent = time; $('timer').setAttribute('aria-label', t('timeLabel', { time })); }
  function tick() {
    const now = performance.now(), delta = Math.max(0, Math.min(1500, now - lastTick));
    lastTick = now;
    if (!document.hidden && !$('modal').open && !completed()) { state = { ...state, elapsedMs: Math.min(31536000000, state.elapsedMs + delta) }; sinceSave += delta; }
    if (sinceSave > 15000) { sinceSave = 0; save(); }
    updateTimer();
  }
  function notify(key, values = {}) { message = { key, values }; }
  function fitBoard() {
    const rect = $('board-zone').getBoundingClientRect();
    const pad = parseFloat(getComputedStyle($('board-zone')).paddingLeft) * 2;
    const size = Math.max(120, Math.floor(Math.min(rect.width - pad, rect.height - pad, 570)));
    const cell = (size - 12) / (p.size + (p.size - 1) * .29);
    $('board-zone').style.setProperty('--board-px', `${size}px`);
    $('board-zone').style.setProperty('--number-px', `${Math.max(16, Math.min(36, cell * .52))}px`);
    $('board-zone').style.setProperty('--note-px', `${Math.max(9, Math.min(14, cell * .25))}px`);
  }
  function buildBoard() {
    const board = $('board'); board.replaceChildren();
    const template = Array.from({ length: p.size * 2 - 1 }, (_, i) => i % 2 ? '.29fr' : '1fr').join(' ');
    board.style.gridTemplateColumns = template; board.style.gridTemplateRows = template;
    for (let row = 0; row < p.size; row++) {
      const wrapper = document.createElement('div'); wrapper.className = 'grid-row'; wrapper.setAttribute('role', 'row'); wrapper.setAttribute('aria-rowindex', row + 1);
      for (let col = 0; col < p.size; col++) {
        const cell = document.createElement('button'), index = row * p.size + col;
        cell.type = 'button'; cell.className = 'cell'; cell.dataset.index = index;
        cell.style.gridRow = row * 2 + 1; cell.style.gridColumn = col * 2 + 1;
        cell.setAttribute('role', 'gridcell'); cell.setAttribute('aria-colindex', col + 1);
        cell.addEventListener('click', () => { selected = index; if (p.givens[index]) notify('locked'); render(); });
        wrapper.append(cell);
      }
      board.append(wrapper);
    }
    for (const edge of p.inequalities) {
      const sign = document.createElement('div'), vertical = edge.b - edge.a === p.size;
      sign.className = `sign${vertical ? ' vertical' : ''}`; sign.setAttribute('aria-hidden', 'true');
      sign.style.gridRow = Math.floor(edge.a / p.size) * 2 + (vertical ? 2 : 1);
      sign.style.gridColumn = edge.a % p.size * 2 + (vertical ? 1 : 2);
      sign.innerHTML = `<svg viewBox="0 0 24 24"><path d="${edge.op === '<' ? 'M18 2 Q12 7 6 12 L18 22' : 'M6 2 Q12 7 18 12 L6 22'}"/></svg>`;
      board.append(sign);
    }
    $('numberpad').replaceChildren(); $('numberpad').style.gridTemplateColumns = `repeat(${p.size},minmax(0,1fr))`;
    for (let value = 1; value <= p.size; value++) {
      const button = document.createElement('button'); button.type = 'button'; button.textContent = value; button.dataset.number = value;
      button.addEventListener('click', () => input(value)); $('numberpad').append(button);
    }
    fitBoard();
  }
  function cellRules(index) {
    return p.inequalities.filter(e => e.a === index || e.b === index).map(e => {
      const other = e.a === index ? e.b : e.a;
      const smaller = e.a === index ? e.op === '<' : e.op === '>';
      return t(smaller ? 'relationLess' : 'relationGreater', { row: Math.floor(other / p.size) + 1, col: other % p.size + 1 });
    }).join('');
  }
  function render() {
    const finished = completed(), bad = new Set(E.conflicts(p, state.values).flatMap(issue => issue.cells));
    $('book-label').textContent = t('bookPage', { book: p.book, page: p.page });
    $('choose').setAttribute('aria-label', `${t('choosePages')}: ${t('bookPage', { book: p.book, page: p.page })}`);
    $('size-label').textContent = `${p.size} × ${p.size}`;
    $('board').setAttribute('aria-label', t('boardLabel', { size: p.size }));
    $('board').setAttribute('aria-rowcount', p.size); $('board').setAttribute('aria-colcount', p.size);
    for (const cell of $('board').querySelectorAll('.cell')) {
      const i = Number(cell.dataset.index), value = state.values[i], notes = E.numbers(state.notes[i], p.size);
      cell.className = ['cell', p.givens[i] ? 'given' : '', i === selected ? 'selected' : '', bad.has(i) ? 'conflict' : '', finished ? 'complete' : '', i !== selected && !p.givens[i] && (Math.floor(i / p.size) === Math.floor(selected / p.size) || i % p.size === selected % p.size) ? 'peer' : ''].filter(Boolean).join(' ');
      cell.tabIndex = i === selected ? 0 : -1;
      cell.setAttribute('aria-selected', String(i === selected)); cell.setAttribute('aria-readonly', String(!!p.givens[i] || finished));
      cell.setAttribute('aria-label', t('cellLabel', { row: Math.floor(i / p.size) + 1, col: i % p.size + 1, value: value || t('empty'), kind: t(p.givens[i] ? 'given' : 'entry'), notes: notes.length ? t('cellNotes', { values: notes.join(', ') }) : '', issue: bad.has(i) ? t('cellConflict') : '', rules: cellRules(i) }));
      cell.replaceChildren();
      if (value) cell.append(document.createTextNode(value));
      else if (notes.length) {
        const mini = document.createElement('span'); mini.className = 'pencil-notes'; mini.setAttribute('aria-hidden', 'true');
        for (let v = 1; v <= 6; v++) { const span = document.createElement('span'); span.textContent = notes.includes(v) ? v : ''; mini.append(span); }
        cell.append(mini);
      }
      if (bad.has(i)) { const mark = document.createElement('span'); mark.className = 'error-mark'; mark.textContent = '!'; mark.setAttribute('aria-hidden', 'true'); cell.append(mark); }
    }
    $('selection').textContent = t('selected', { row: Math.floor(selected / p.size) + 1, col: selected % p.size + 1, mode: t(pencil ? 'noteMode' : 'inkMode') });
    $('notes').setAttribute('aria-pressed', String(pencil));
    $('notes').disabled = finished; $('hint').disabled = finished; $('auto-notes').disabled = finished;
    $('undo').disabled = !state.history.length; $('erase').disabled = finished || !!p.givens[selected] || (!state.values[selected] && !state.notes[selected]);
    for (const b of $('numberpad').children) { b.disabled = finished || !!p.givens[selected]; b.setAttribute('aria-label', t('numberKey', { value: b.dataset.number })); }
    $('stamps').replaceChildren();
    for (const q of puzzles.filter(q => q.book === p.book)) { const dot = document.createElement('span'); dot.className = `stamp${cleared[q.id] ? ' done' : ''}`; $('stamps').append(dot); }
    $('progress').textContent = t('progress', { done: Object.keys(cleared).length });
    $('status').textContent = t(message.key, message.values);
    $('status').classList.toggle('error', ['checkConflict', 'checkDeadend'].includes(message.key));
    $('save-status').textContent = t(storageAvailable ? 'stored' : 'sessionOnly');
    updateTimer(); fitBoard();
  }
  function afterChange(next, key = 'ready', values = {}) {
    if (next === state) return;
    state = next; notify(key, values);
    if (key === 'ready' && E.conflicts(p, state.values).length) notify('checkConflict');
    const won = completed();
    if (won) { cleared[p.id] ||= { hints: state.hints, elapsedMs: state.elapsedMs }; notify('winStatus'); }
    save(); render();
    if (won) openDialog('win');
  }
  function input(value) {
    if (completed()) return;
    if (p.givens[selected]) { notify('locked'); render(); return; }
    if (pencil && value && state.values[selected]) { notify('noteFilled'); render(); return; }
    afterChange(E.enter(p, state, selected, value, pencil && value !== 0));
  }
  function useHint() {
    if (completed()) return;
    const result = E.hint(p, state, selected);
    if (result.index < 0) return;
    selected = result.index;
    afterChange(result.state, { single: 'hintSingle', reveal: 'hintReveal', repair: 'hintRepair' }[result.kind], { row: Math.floor(selected / p.size) + 1, col: selected % p.size + 1, value: result.value });
  }
  function switchPage(index) {
    tick(); save(); closeDialog(); current = index; p = puzzles[current]; state = bank[p.id] || E.createState(p);
    selected = state.values.indexOf(0); if (selected < 0) selected = 0;
    notify(completed() ? 'winStatus' : bank[p.id] ? 'resumed' : 'ready');
    buildBoard(); save(); render();
  }
  function closeDialog() { $('modal').close(); dialogKind = ''; lastTick = performance.now(); }
  function action(label, callback, primary = false) {
    const button = document.createElement('button'); button.textContent = t(label); button.className = primary ? 'primary' : ''; button.dataset.action = label; button.addEventListener('click', callback); $('dialog-actions').append(button);
  }
  function paragraph(key, className = '') { const text = document.createElement('p'); text.textContent = t(key); text.className = className; $('dialog-body').append(text); return text; }
  function renderDialog() {
    $('dialog-body').replaceChildren(); $('dialog-actions').replaceChildren();
    if (dialogKind === 'help') {
      $('dialog-title').textContent = t('helpTitle');
      const art = document.createElement('div'); art.className = 'rule-art'; art.setAttribute('aria-hidden', 'true'); art.innerHTML = '<span>1</span><span>&lt;</span><span>3</span>'; $('dialog-body').append(art);
      const list = document.createElement('ol');
      for (const key of ['rule1','rule2','rule3','rule4']) { const item = document.createElement('li'); item.textContent = t(key); list.append(item); }
      $('dialog-body').append(list); paragraph('keyboard'); paragraph('goal'); action('start', closeDialog, true);
    } else if (dialogKind === 'choose') {
      $('dialog-title').textContent = t('chooseTitle'); paragraph('chooseText');
      const books = document.createElement('div'); books.className = 'books';
      for (let book = 1; book <= 4; book++) {
        const section = document.createElement('section'), heading = document.createElement('h3'), grid = document.createElement('div');
        const group = puzzles.filter(q => q.book === book); heading.className = 'book-heading'; heading.textContent = t('bookTitle', { book, done: group.filter(q => cleared[q.id]).length });
        grid.className = 'page-choices';
        for (const q of group) {
          const index = puzzles.indexOf(q), btn = document.createElement('button'), strong = document.createElement('strong'), small = document.createElement('span');
          btn.className = `page-choice${cleared[q.id] ? ' done' : ''}${index === current ? ' current' : ''}`; btn.dataset.puzzle = q.id;
          btn.setAttribute('aria-label', t('pageChoice', { index: index + 1, size: q.size, status: t(cleared[q.id] ? 'completed' : bank[q.id] ? 'inProgress' : 'untouched') }));
          if (index === current) btn.setAttribute('aria-current', 'page');
          strong.textContent = `${String(index + 1).padStart(2, '0')}${cleared[q.id] ? ' ✓' : ''}`; small.textContent = `${q.size}×${q.size}`; btn.append(strong, small);
          btn.addEventListener('click', () => switchPage(index)); grid.append(btn);
        }
        section.append(heading, grid); books.append(section);
      }
      $('dialog-body').append(books); action('close', closeDialog);
    } else if (dialogKind === 'restart') {
      $('dialog-title').textContent = t('restartTitle'); paragraph('restartText'); action('cancel', closeDialog);
      action('reset', () => { closeDialog(); state = E.createState(p); selected = state.values.indexOf(0); pencil = false; notify('ready'); save(); render(); }, true);
    } else if (dialogKind === 'win') {
      const all = Object.keys(cleared).length === 24, bookDone = puzzles.filter(q => q.book === p.book).every(q => cleared[q.id]);
      $('dialog-title').textContent = t(all ? 'allWinTitle' : bookDone ? 'bookWinTitle' : 'winTitle');
      const art = document.createElement('div'); art.className = 'win-art'; art.setAttribute('aria-hidden', 'true'); art.textContent = bookDone ? '✧ ✓ ✧' : '✓'; $('dialog-body').append(art);
      paragraph(all ? 'allWinText' : bookDone ? 'bookWinText' : 'winText');
      const stats = document.createElement('p'); stats.className = 'win-stats'; stats.textContent = t('winStats', { time: timeText(state.elapsedMs), hints: state.hints }); $('dialog-body').append(stats);
      action('stay', closeDialog);
      if (all) action('choosePages', () => openDialog('choose'), true);
      else action('next', () => {
        for (let step = 1; step <= puzzles.length; step++) { const i = (current + step) % puzzles.length; if (!cleared[puzzles[i].id]) { switchPage(i); break; } }
      }, true);
    }
  }
  function openDialog(kind) { tick(); dialogKind = kind; renderDialog(); if (!$('modal').open) $('modal').showModal(); }

  $('notes').addEventListener('click', () => { pencil = !pencil; save(); render(); });
  $('undo').addEventListener('click', () => afterChange(E.undo(p, state), 'undone'));
  $('hint').addEventListener('click', useHint);
  $('erase').addEventListener('click', () => input(0));
  $('auto-notes').addEventListener('click', () => { const next = E.fillNotes(p, state); if (next === state) { notify('notesAdded'); render(); } else afterChange(next, 'notesAdded'); });
  $('check').addEventListener('click', () => {
    const result = E.check(p, state);
    if (result.status === 'complete') { notify('winStatus'); render(); openDialog('win'); }
    else { notify({ conflict: 'checkConflict', deadend: 'checkDeadend', incomplete: 'checkGood' }[result.status], { count: state.values.filter(v => !v).length }); render(); }
  });
  $('help').addEventListener('click', () => openDialog('help')); $('choose').addEventListener('click', () => openDialog('choose')); $('restart').addEventListener('click', () => openDialog('restart'));
  $('dialog-close').addEventListener('click', closeDialog);
  $('modal').addEventListener('close', () => { dialogKind = ''; lastTick = performance.now(); });
  document.addEventListener('keydown', event => {
    if ($('modal').open || event.altKey) return;
    const key = event.key.toLowerCase();
    if ((event.ctrlKey || event.metaKey) && key === 'z') { event.preventDefault(); $('undo').click(); return; }
    if (event.ctrlKey || event.metaKey) return;
    if (/^[1-6]$/.test(key)) { event.preventDefault(); if (+key <= p.size) input(+key); }
    else if (['backspace','delete','0'].includes(key)) { event.preventDefault(); input(0); }
    else if (key === 'n') { event.preventDefault(); $('notes').click(); }
    else if (key === 'h') { event.preventDefault(); useHint(); }
    else if (event.target.classList.contains('cell') && ['arrowup','arrowdown','arrowleft','arrowright'].includes(key)) {
      event.preventDefault(); let row = Math.floor(selected / p.size), col = selected % p.size;
      if (key === 'arrowup') row = Math.max(0, row - 1); if (key === 'arrowdown') row = Math.min(p.size - 1, row + 1);
      if (key === 'arrowleft') col = Math.max(0, col - 1); if (key === 'arrowright') col = Math.min(p.size - 1, col + 1);
      selected = row * p.size + col; render(); $('board').querySelector(`[data-index="${selected}"]`).focus();
    }
  });
  document.addEventListener('visibilitychange', () => { lastTick = performance.now(); save(); });
  window.addEventListener('pagehide', () => { tick(); save(); });
  window.addEventListener('boopland:languagechange', () => { I.apply(); render(); if ($('modal').open) renderDialog(); });
  window.addEventListener('resize', fitBoard);
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(fitBoard).observe($('board-zone'));
  buildBoard(); save(); render();
  if (!resumed) openDialog('help');
  else if (completed()) { notify('winStatus'); render(); }
  setInterval(tick, 1000);
})();
