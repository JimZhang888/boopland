(() => {
  'use strict';
  const E = window.GardenEngine, levels = window.GardenLevels, I = window.BooplandI18n;
  const $ = id => document.getElementById(id), t = (key, values) => I.t(`garden.${key}`, values);
  const storageKey = 'boopland-skyscraper-garden-v1';
  let raw = null, storageAvailable = true;
  try { raw = localStorage.getItem(storageKey); } catch { storageAvailable = false; }
  const archive = E.restoreArchive(raw, levels);
  let level = levels.find(l => l.id === archive.current), state = archive.sessions[level.id];
  let message = { key: state.history.length || state.elapsed ? 'resumed' : 'statusDefault', values: { size: level.size } };
  let showErrors = false, activeDialog = null, previousFocus = null;
  const modal = $('modal'), board = $('board');
  const formatTime = seconds => `${Math.floor(seconds / 60).toString().padStart(2, '0')}:${Math.floor(seconds % 60).toString().padStart(2, '0')}`;
  function save() {
    archive.current = level.id;
    archive.sessions[level.id] = state;
    try { localStorage.setItem(storageKey, JSON.stringify(archive)); }
    catch { if (storageAvailable) message = { key: 'storageOff' }; storageAvailable = false; }
  }
  function setMessage(key, values = {}) { message = { key, values }; }
  function paragraph(key, values, className) {
    const p = document.createElement('p'); p.textContent = t(key, values); if (className) p.className = className; return p;
  }
  function button(text, action, className) {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = text;
    if (className) b.className = className;
    b.addEventListener('click', action); return b;
  }
  // One window row per floor, from the same drawing in the field guide and grid.
  function tower(height) {
    const roof = 89 - height * 13;
    const windows = Array.from({ length:height }, (_, i) =>
      `<g transform="translate(0 ${roof + 4 + i * 13})">
        <path d="M6 1l7-.2v8H6z M17 1h7v8h-7z" fill="#fff9df" stroke="#775534" stroke-width=".9"/>
        <path d="M6.5 2h6m5 0h6" stroke="#b7c7af" stroke-width="1.6"/>
        <path d="M5 9.7h9m2 0h9" stroke="#78412685" stroke-width="1"/>
      </g>`
    ).join('');
    return `<svg viewBox="0 0 36 96" class="tower" aria-hidden="true" data-height="${height}">
      <ellipse cx="17" cy="91" rx="16" ry="2.2" fill="#85674635"/>
      <g stroke="#856341" stroke-width="1.15" stroke-linejoin="round">
        <path d="M2 91L2 ${roof}l5-4 27 .4-.3 ${90-roof}L29 91Z" fill="var(--wall)"/>
        <rect x="3" y="${roof}" width="26" height="${91-roof}" fill="url(#facade-wash)" stroke="none"/>
        <rect x="3" y="${roof}" width="26" height="${91-roof}" fill="url(#brick-hatch)" stroke="none"/>
        <path d="M29 91V${roof}l5-4-.3 ${90-roof}Z" fill="#78462d38"/>
        <path d="M2 ${roof}l5-4 27 .4-5 4Z" fill="#fff1c1"/>
        <path d="M4 89l-.2 ${roof-87}h23" fill="none" stroke="#fff5cf9e"/>
        <path d="M3 ${roof + 1}h25v3H3Z" fill="#643f232e" stroke="none"/>
        ${windows}
        <path d="M4 91q-4-2-2-5 3-2 4 1 4-2 5 4Z" fill="#91ac56" stroke="#637747" stroke-width=".7"/>
      </g>
    </svg>`;
  }
  document.querySelector('.skyline').innerHTML = [2, 3, 1, 4].map(tower).join('');

  function renderTimer() {
    $('timer').textContent = formatTime(state.elapsed);
    $('timer').setAttribute('aria-label', t('time', { time: formatTime(state.elapsed) }));
  }
  function render() {
    const focusInBoard = board.contains(document.activeElement), focusedValue = document.activeElement?.closest('#keypad [data-value]')?.dataset.value, n = level.size;
    const report = E.analyze(level, state.board), conflicts = new Set(report.conflicts);
    document.title = t('pageTitle');
    $('chapter-name').textContent = `${t(`chapter${level.chapter}`)} · ${t('stage', { number: level.number })} · ${n}×${n}`;
    $('levels').setAttribute('aria-label', t('levels'));
    $('progress').textContent = `${archive.completed.length}/24`;
    $('progress').setAttribute('aria-label', t('progress', { done: archive.completed.length }));
    $('rule-short').textContent = t('ruleShort', { size: n });
    $('input-mode').textContent = t(state.notesMode ? 'noteMode' : 'entryMode');
    $('selection').textContent = t('selection', { row: Math.floor(state.selected / n) + 1, col: state.selected % n + 1 });
    $('notes').setAttribute('aria-pressed', String(state.notesMode));
    $('undo').disabled = !state.history.length;
    $('hint').disabled = state.status === 'won';
    $('erase').disabled = Boolean(level.givens[state.selected]) || state.status === 'won';
    $('status').textContent = t(state.status === 'won' ? 'wonStatus' : message.key, message.values);
    $('status').classList.toggle('error', message.key === 'conflictStatus' && state.status !== 'won');
    renderTimer();
    board.style.setProperty('--tracks', n + 2);
    const fragment = document.createDocumentFragment();
    function corner() { const el = document.createElement('span'); el.className = 'corner'; el.setAttribute('aria-hidden', 'true'); fragment.append(el); }
    function clue(side, index) {
      const val = level.clues[side][index], el = document.createElement('span');
      const line = E.lineAt(state.board, n, side, index), full = line.every(Boolean), wrong = full && E.visible(line) !== val;
      el.className = `clue side-${side}${!val ? ' omitted' : full && !wrong ? ' matched' : showErrors && wrong ? ' wrong' : ''}`;
      el.dataset.side = side; el.dataset.line = index;
      el.setAttribute('role', 'img');
      el.setAttribute('aria-label', val ? t('clueLabel', { side: t(side), index: index + 1, value: val, state: t(full ? wrong ? 'clueWrong' : 'clueMatched' : 'cluePending') }) : t('omitted', { side: t(side), index: index + 1 }));
      const number = document.createElement('span'); number.textContent = val || '·'; number.setAttribute('aria-hidden', 'true');
      if (val) {
        const arrow = document.createElement('small'); arrow.textContent = { top: '↓', right: '←', bottom: '↑', left: '→' }[side]; arrow.setAttribute('aria-hidden', 'true');
        if (side === 'top' || side === 'left') el.append(number, arrow); else el.append(arrow, number);
      } else el.append(number);
      fragment.append(el);
    }
    corner(); for (let c = 0; c < n; c++) clue('top', c); corner();
    for (let r = 0; r < n; r++) {
      clue('left', r);
      for (let c = 0; c < n; c++) {
        const index = r * n + c, value = state.board[index], cell = document.createElement('button');
        cell.type = 'button'; cell.className = 'cell'; cell.dataset.cell = index; cell.tabIndex = index === state.selected ? 0 : -1;
        cell.classList.toggle('first-row', r === 0); cell.classList.toggle('first-col', c === 0);
        cell.classList.toggle('fixed', Boolean(level.givens[index])); cell.classList.toggle('selected', index === state.selected);
        cell.classList.toggle('related', r === Math.floor(state.selected / n) || c === state.selected % n);
        cell.classList.toggle('same', Boolean(value) && value === state.board[state.selected]);
        cell.classList.toggle('conflict', conflicts.has(index));
        cell.setAttribute('aria-pressed', String(index === state.selected));
        const noteValues = Array.from({ length: n }, (_, j) => j + 1).filter(v => state.notes[index] & (1 << v));
        cell.setAttribute('aria-label', t('cellLabel', { row: r + 1, col: c + 1, value: value ? t('height', { value }) : noteValues.length ? t('noteValues', { values: noteValues.join(', ') }) : t('empty'), extra: (level.givens[index] ? t('fixed') : '') + (conflicts.has(index) ? t('conflict') : '') }));
        if (value) { cell.textContent = value; cell.dataset.height = value; cell.insertAdjacentHTML('afterbegin', tower(value)); }
        else if (noteValues.length) {
          const notes = document.createElement('span'); notes.className = 'note-grid'; notes.setAttribute('aria-hidden', 'true');
          for (let v = 1; v <= n; v++) { const note = document.createElement('span'); note.textContent = noteValues.includes(v) ? v : ''; notes.append(note); }
          cell.append(notes);
        }
        fragment.append(cell);
      }
      clue('right', r);
    }
    corner(); for (let c = 0; c < n; c++) clue('bottom', c); corner();
    board.replaceChildren(fragment);
    $('keypad').style.gridTemplateColumns = `repeat(${n},minmax(0,1fr))`;
    $('keypad').replaceChildren(...Array.from({ length: n }, (_, i) => {
      const b = button(String(i + 1), () => act({ type: 'input', value: i + 1 }), state.notesMode ? 'note-key' : '');
      b.dataset.value = i + 1;
      if (!state.notesMode) b.insertAdjacentHTML('afterbegin', tower(i + 1));
      b.setAttribute('aria-label', state.notesMode ? t('noteValues', { values: i + 1 }) : t('height', { value: i + 1 }));
      b.disabled = Boolean(level.givens[state.selected]) || state.status === 'won'; return b;
    }));
    if (focusInBoard) board.querySelector(`[data-cell="${state.selected}"]`)?.focus({ preventScroll: true });
    else if (focusedValue) $('keypad').querySelector(`[data-value="${focusedValue}"]`)?.focus({ preventScroll: true });
    resizeBoard();
  }
  function resizeBoard() {
    const rect = $('board-area').getBoundingClientRect(), size = Math.max(0, Math.min(rect.width, rect.height, 590));
    $('board-area').style.setProperty('--board-px', `${size}px`);
    $('board-area').style.setProperty('--cell-px', `${size / (level.size + 2)}px`);
  }
  function recordWin() { if (!archive.completed.includes(level.id)) archive.completed.push(level.id); }
  function act(action) {
    const before = state;
    state = E.reduceSession(level, state, action);
    if (action.type === 'select' || action.type === 'notes') { save(); render(); return; }
    if (action.type === 'check') {
      showErrors = true;
      const report = E.analyze(level, state.board);
      setMessage(report.valid ? 'clearStatus' : 'conflictStatus', { filled: report.filled, total: level.size ** 2, duplicates: report.conflicts.length, clues: report.badClues.length });
    } else if (action.type === 'hint' && state !== before) {
      setMessage('hintStatus', { row: Math.floor(state.selected / level.size) + 1, col: state.selected % level.size + 1, value: state.board[state.selected] });
    } else if (action.type === 'undo' && state !== before) setMessage('undoStatus');
    else if (action.type === 'restart') { showErrors = false; setMessage('restarted'); }
    else if (action.type === 'input' && state !== before) setMessage('statusDefault', { size: level.size });
    if (state.status === 'won') recordWin();
    save(); render();
    if (state.status === 'won' && before.status !== 'won') openDialog('win');
  }
  function switchLevel(id) {
    save();
    level = levels.find(l => l.id === id); state = archive.sessions[id]; showErrors = false;
    setMessage(state.history.length || state.elapsed ? 'resumed' : 'loaded', { number: level.number });
    closeDialog(); save(); render();
    if (state.status === 'won') openDialog('win');
  }
  function closeDialog() {
    if (modal.open) modal.close();
    activeDialog = null;
  }
  function openDialog(type) {
    if (!modal.open) previousFocus = document.activeElement;
    activeDialog = type; renderDialog();
    if (!modal.open) modal.showModal();
  }
  function renderDialog() {
    const body = $('modal-body'), actions = $('modal-actions'); body.replaceChildren(); actions.replaceChildren();
    const addAction = (key, fn, primary = false) => actions.append(button(t(key), fn, primary ? 'primary' : ''));
    if (activeDialog === 'rules') {
      $('modal-title').textContent = t('rulesTitle'); body.append(paragraph('rulesIntro'));
      const list = document.createElement('ol');
      for (let i = 1; i <= 4; i++) { const item = document.createElement('li'); item.textContent = t(`rule${i}`); list.append(item); }
      body.append(list);
      const example = document.createElement('div'); example.className = 'example'; example.setAttribute('role', 'img'); example.setAttribute('aria-label', t('exampleLabel'));
      [2, 1, 4, 3].forEach((v, i) => {
        const building = document.createElement('span');
        building.innerHTML = tower(v) + v;
        building.setAttribute('aria-hidden', 'true');
        if (i % 2) building.className = 'hidden-tower';
        example.append(building);
      });
      body.append(example, paragraph('helpNotes'), paragraph('helpHints'), paragraph('keyboard'), paragraph('saveText'));
      if (!storageAvailable) body.append(paragraph('storageOff'));
      addAction('play', closeDialog, true);
    } else if (activeDialog === 'levels') {
      $('modal-title').textContent = t('levelTitle');
      for (let chapter = 0; chapter < 3; chapter++) {
        const section = document.createElement('section'); section.className = 'chapter-section';
        const title = document.createElement('h3'); title.textContent = t(`chapter${chapter}`); section.append(title);
        section.append(paragraph('chapterDescription', { size: chapter + 4, difficulty: t(`difficulty${chapter}`) }, 'chapter-description'));
        const grid = document.createElement('div'); grid.className = 'level-grid';
        levels.filter(l => l.chapter === chapter).forEach(l => {
          const saved = archive.sessions[l.id], done = archive.completed.includes(l.id), started = saved.history.length || saved.elapsed;
          const b = button(String(l.number).padStart(2, '0'), () => switchLevel(l.id));
          b.dataset.level = l.id; b.classList.toggle('done', done); b.classList.toggle('current', l.id === level.id);
          b.setAttribute('aria-label', t('levelButton', { chapter: t(`chapter${chapter}`), number: l.number, state: t(done ? 'solved' : started ? 'saved' : 'fresh') }));
          if (l.id === level.id) b.setAttribute('aria-current', 'true');
          const mark = document.createElement('small'); mark.textContent = done ? '✓' : started ? '·' : ''; mark.setAttribute('aria-hidden', 'true'); b.append(mark); grid.append(b);
        });
        section.append(grid); body.append(section);
      }
      body.append(paragraph('saveText')); addAction('play', closeDialog, true);
    } else if (activeDialog === 'restart') {
      $('modal-title').textContent = t('restartTitle'); body.append(paragraph('restartText'));
      addAction('cancel', closeDialog); addAction('restartConfirm', () => { closeDialog(); act({ type: 'restart' }); }, true);
    } else if (activeDialog === 'win') {
      const all = archive.completed.length === levels.length;
      $('modal-title').textContent = t(all ? 'allTitle' : 'winTitle');
      const art = document.createElement('div'); art.className = 'win-art'; art.textContent = '✧ ❀ ✧'; art.setAttribute('aria-hidden', 'true'); body.append(art);
      body.append(paragraph(all ? 'allText' : 'winText'), paragraph('winStats', { time: formatTime(state.elapsed), hints: state.hints }, 'win-stats'));
      if (levels.filter(l => l.chapter === level.chapter).every(l => archive.completed.includes(l.id))) body.append(paragraph('chapterWin'));
      addAction('viewBoard', closeDialog);
      const next = levels[levels.indexOf(level) + 1];
      if (next && !all) addAction('next', () => switchLevel(next.id), true);
      else addAction('chooseLevel', () => openDialog('levels'), true);
    }
  }
  board.addEventListener('click', event => {
    const cell = event.target.closest('[data-cell]'); if (!cell) return;
    act({ type: 'select', index: Number(cell.dataset.cell) });
    board.querySelector(`[data-cell="${state.selected}"]`).focus({ preventScroll: true });
  });
  $('help').addEventListener('click', () => openDialog('rules'));
  $('levels').addEventListener('click', () => openDialog('levels'));
  $('restart').addEventListener('click', () => openDialog('restart'));
  $('modal-close').addEventListener('click', closeDialog);
  modal.addEventListener('close', () => { if (modal.open) return; activeDialog = null; previousFocus?.isConnected && previousFocus.focus({ preventScroll: true }); });
  modal.addEventListener('cancel', () => { activeDialog = null; });
  for (const id of ['notes', 'undo', 'hint', 'check']) $(id).addEventListener('click', () => act({ type: id }));
  $('erase').addEventListener('click', () => act({ type: 'input', value: 0 }));
  document.addEventListener('keydown', event => {
    if (modal.open || event.altKey || event.target.matches('input,textarea,select')) return;
    const n = level.size, key = event.key.toLowerCase();
    if ((event.ctrlKey || event.metaKey) && key !== 'z') return;
    let action;
    if (/^[1-6]$/.test(key) && Number(key) <= n) action = { type: 'input', value: Number(key) };
    else if (key === 'backspace' || key === 'delete' || key === '0') action = { type: 'input', value: 0 };
    else if (key === 'n') action = { type: 'notes' };
    else if (key === 'u' || key === 'z' && (event.ctrlKey || event.metaKey)) action = { type: 'undo' };
    else if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
      const row = Math.floor(state.selected / n), col = state.selected % n;
      action = { type: 'select', index: key === 'arrowup' ? ((row + n - 1) % n) * n + col : key === 'arrowdown' ? ((row + 1) % n) * n + col : row * n + (col + (key === 'arrowleft' ? n - 1 : 1)) % n };
    }
    if (action) { event.preventDefault(); act(action); board.querySelector(`[data-cell="${state.selected}"]`).focus({ preventScroll: true }); }
  });
  window.addEventListener('boopland:languagechange', () => { render(); if (modal.open) renderDialog(); });
  window.addEventListener('resize', resizeBoard);
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(resizeBoard).observe($('board-area'));
  window.addEventListener('pagehide', save);
  window.addEventListener('beforeunload', save);
  let lastTick = performance.now(), ticks = 0;
  document.addEventListener('visibilitychange', () => { lastTick = performance.now(); save(); });
  setInterval(() => {
    const now = performance.now(), seconds = (now - lastTick) / 1000; lastTick = now;
    if (!document.hidden && !modal.open && state.status !== 'won') {
      state = E.reduceSession(level, state, { type: 'tick', seconds }); renderTimer();
      if (++ticks % 5 === 0) save();
    }
  }, 1000);
  if (state.status === 'won') recordWin();
  save();
  if (!storageAvailable) setMessage('storageOff');
  render();
  if (state.status === 'won') openDialog('win');
})();
