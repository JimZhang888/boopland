(() => {
  'use strict';
  const E = window.DominoEngine, levels = window.DominoLevels, i18n = window.BooplandI18n;
  const $ = id => document.getElementById(id), t = (key, values) => i18n.t(`domino.${key}`, values);
  let storage;
  try { storage = window.localStorage; } catch { storage = null; }
  const persistence = DominoStorage.create(storage, levels), archive = persistence.load();
  let index = archive.current, puzzle = levels[index], state = E.restore(puzzle, archive.states[puzzle.id]);
  let selected = null, cursor = 0, mode = 'join', hintEdge = [], pointerStart = null, suppressClickUntil = 0;
  let message = { key: state.moves ? 'resumed' : 'joinGuide', values: {}, warning: false };
  const board = $('board'), cells = $('cells'), dialogs = [...document.querySelectorAll('dialog')];
  function isComplete() { return E.analyze(puzzle, state.joins).complete; }
  function persist() {
    archive.current = index; archive.states[puzzle.id] = state;
    persistence.save(archive);
  }
  function journeyDone(journey) { return levels.filter(p => p.journey === journey && archive.stars[p.id]).length; }
  function setMessage(key, values = {}, warning = false) {
    message = { key, values, warning };
    $('status').textContent = t(key, values);
    $('status').classList.toggle('warning', warning);
  }
  function closeAll() { dialogs.forEach(d => { if (d.open) d.close(); }); }
  function openDialog(id) {
    closeAll();
    if (id === 'levels-dialog') renderLevels();
    if (id === 'win-dialog') renderWin();
    $(id).showModal();
  }
  function buildCells() {
    cells.replaceChildren();
    cells.style.gridTemplateColumns = `repeat(${puzzle.cols},1fr)`;
    cells.style.gridTemplateRows = `repeat(${puzzle.rows},1fr)`;
    puzzle.grid.forEach((value, cellIndex) => {
      const button = document.createElement('button');
      button.className = 'cell'; button.type = 'button'; button.textContent = value;
      button.dataset.cell = cellIndex;
      button.style.borderRight = cellIndex % puzzle.cols === puzzle.cols - 1 ? '0' : '';
      button.style.borderBottom = cellIndex >= (puzzle.rows - 1) * puzzle.cols ? '0' : '';
      cells.append(button);
    });
    resize();
  }
  function resize() {
    const bounds = $('stage').getBoundingClientRect();
    const cell = Math.max(12, Math.min((bounds.width - 16) / puzzle.cols, (bounds.height - 16) / puzzle.rows, 144));
    board.style.width = `${cell * puzzle.cols}px`; board.style.height = `${cell * puzzle.rows}px`;
    board.style.setProperty('--number-size', `${Math.max(17, Math.min(54, cell * .44))}px`);
  }
  function renderMarks(analysis) {
    $('tile-layer').replaceChildren(); $('wall-layer').replaceChildren();
    const pairs = E.allPairs(puzzle.max);
    for (const [a, b] of state.joins) {
      const left = Math.min(a % puzzle.cols, b % puzzle.cols), top = Math.min(Math.floor(a / puzzle.cols), Math.floor(b / puzzle.cols));
      const width = Math.floor(a / puzzle.cols) === Math.floor(b / puzzle.cols) ? 2 : 1;
      const tile = document.createElement('div'); tile.className = 'tile';
      const key = E.pairKey(puzzle.grid[a], puzzle.grid[b]);
      tile.dataset.ink = pairs.indexOf(key) % 4;
      tile.classList.toggle('upright', width === 1);
      tile.classList.toggle('duplicate', analysis.duplicates.includes(key));
      Object.assign(tile.style, { left:`calc(${left * 100 / puzzle.cols}% + 3px)`, top:`calc(${top * 100 / puzzle.rows}% + 3px)`, width:`calc(${width * 100 / puzzle.cols}% - 6px)`, height:`calc(${(width === 2 ? 1 : 2) * 100 / puzzle.rows}% - 6px)` });
      $('tile-layer').append(tile);
    }
    for (const raw of state.walls) {
      const [a, b] = raw.slice().sort((x, y) => x - y), wall = document.createElement('span');
      const row = Math.floor(a / puzzle.cols), col = a % puzzle.cols;
      if (b === a + 1) {
        wall.className = 'wall-mark vertical';
        Object.assign(wall.style, { left:`${(col + 1) * 100 / puzzle.cols}%`, top:`calc(${row * 100 / puzzle.rows}% + 7px)`, height:`calc(${100 / puzzle.rows}% - 14px)` });
      } else {
        wall.className = 'wall-mark horizontal';
        Object.assign(wall.style, { top:`${(row + 1) * 100 / puzzle.rows}%`, left:`calc(${col * 100 / puzzle.cols}% + 7px)`, width:`calc(${100 / puzzle.cols}% - 14px)` });
      }
      $('wall-layer').append(wall);
    }
  }
  function render() {
    const analysis = E.analyze(puzzle, state.joins);
    document.title = t('title');
    $('choose-level').textContent = t('levelButton', { n:index + 1, difficulty:t(`difficulty${puzzle.max}`) });
    $('journey-progress').textContent = t('journeyProgress', { n:puzzle.journey, done:journeyDone(puzzle.journey) });
    $('journey-progress').title = t(persistence.available ? 'saved' : 'storageOff');
    $('pair-count').textContent = `${Object.values(analysis.counts).filter(n => n === 1).length}/${E.allPairs(puzzle.max).length}`;
    $('mode-join').classList.toggle('active', mode === 'join'); $('mode-wall').classList.toggle('active', mode === 'wall');
    $('mode-join').setAttribute('aria-pressed', mode === 'join'); $('mode-wall').setAttribute('aria-pressed', mode === 'wall');
    $('undo').disabled = !state.history.length;
    $('hint').disabled = analysis.complete;
    renderMarks(analysis);
    const partner = new Map(); state.joins.forEach(([a, b]) => { partner.set(a, b); partner.set(b, a); });
    const boundaries = new Map();
    state.walls.forEach(([a, b]) => {
      boundaries.set(a, [...(boundaries.get(a) || []), b]);
      boundaries.set(b, [...(boundaries.get(b) || []), a]);
    });
    [...cells.children].forEach((cell, k) => {
      cell.classList.toggle('selected', selected === k); cell.classList.toggle('hinted', hintEdge.includes(k));
      cell.tabIndex = cursor === k ? 0 : -1;
      cell.setAttribute('aria-pressed', selected === k ? 'true' : 'false');
      let cellState = t('freeCell');
      if (partner.has(k)) { const b = partner.get(k); cellState = t('pairedCell', { row:Math.floor(b / puzzle.cols) + 1, col:b % puzzle.cols + 1 }); }
      for (const b of boundaries.get(k) || []) cellState += `; ${t('boundaryCell', { row:Math.floor(b / puzzle.cols) + 1, col:b % puzzle.cols + 1 })}`;
      if (selected === k) cellState += `, ${t('selectedCell')}`;
      cell.setAttribute('aria-label', t('cellLabel', { row:Math.floor(k / puzzle.cols) + 1, col:k % puzzle.cols + 1, value:puzzle.grid[k], state:cellState }));
    });
    $('inventory').replaceChildren();
    for (const pair of E.allPairs(puzzle.max)) {
      const count = analysis.counts[pair], chip = document.createElement('div');
      chip.className = `pair-chip${count === 1 ? ' used' : count > 1 ? ' duplicate' : ''}`;
      chip.dataset.ink = $('inventory').childElementCount % 4;
      chip.setAttribute('role', 'listitem');
      chip.setAttribute('aria-label', t('chipLabel', { pair, count }));
      const digits = document.createElement('span'), mark = document.createElement('b');
      digits.textContent = pair.replace('-', '│'); mark.textContent = count === 1 ? '✓' : count > 1 ? `×${count}` : '·';
      digits.setAttribute('aria-hidden', 'true'); mark.setAttribute('aria-hidden', 'true');
      chip.append(digits, mark); $('inventory').append(chip);
    }
    setMessage(message.key, message.values, message.warning);
  }
  function finish() {
    const stars = state.hints === 0 ? 3 : state.hints <= 2 ? 2 : 1;
    archive.stars[puzzle.id] = Math.max(stars, archive.stars[puzzle.id] || 0);
    persist(); setMessage('solved'); render(); openDialog('win-dialog');
  }
  function apply(action) {
    const result = E.act(puzzle, state, action);
    selected = null; hintEdge = [];
    if (result.changed) {
      state = result.state;
      if (result.edge) hintEdge = result.edge;
      persist();
      if (isComplete()) { finish(); return; }
      const analysis = E.analyze(puzzle, state.joins);
      if (analysis.duplicates.length) setMessage('duplicate', { n:analysis.duplicates.length }, true);
      else if (action.type === 'hint') setMessage('hintDone');
      else if (action.type === 'undo') setMessage('undoDone');
      else if (action.type === 'restart') setMessage('restartDone');
      else setMessage(mode === 'join' ? 'joinGuide' : 'wallGuide');
    } else {
      const key = result.reason === 'complete' ? 'solved' : result.reason;
      setMessage(key, {}, !['complete', 'nothing'].includes(result.reason));
    }
    render();
  }
  function pick(k) {
    cursor = k; hintEdge = [];
    if (selected === null) { selected = k; setMessage('selectCell', { value:puzzle.grid[k] }); render(); return; }
    if (selected === k) { selected = null; setMessage(mode === 'join' ? 'joinGuide' : 'wallGuide'); render(); return; }
    if (!E.adjacent(puzzle, selected, k)) { selected = k; setMessage('adjacent', {}, true); render(); return; }
    apply({ type:mode, a:selected, b:k });
  }
  function changeMode(next) { mode = next; selected = null; hintEdge = []; setMessage(next === 'join' ? 'joinGuide' : 'wallGuide'); render(); }
  function loadLevel(next) {
    persist(); index = next; puzzle = levels[index]; state = E.restore(puzzle, archive.states[puzzle.id]);
    selected = null; cursor = 0; hintEdge = []; closeAll();
    setMessage(isComplete() ? 'solved' : state.moves ? 'resumed' : 'levelChanged', { n:index + 1 });
    buildCells(); persist(); render();
  }
  function renderLevels() {
    $('level-list').replaceChildren();
    for (let journey = 1; journey <= 4; journey++) {
      const heading = document.createElement('h3'); heading.className = 'journey-heading';
      const title = document.createElement('span'), progress = document.createElement('span');
      title.textContent = t('journeyTitle', { n:journey }); progress.textContent = t('journeyCount', { done:journeyDone(journey) });
      heading.append(title, progress); $('level-list').append(heading);
      const grid = document.createElement('div'); grid.className = 'level-grid';
      levels.forEach((p, n) => {
        if (p.journey !== journey) return;
        const stars = archive.stars[p.id] || 0, saved = archive.states[p.id];
        const button = document.createElement('button'); button.className = `level-choice${n === index ? ' current' : ''}`;
        button.dataset.level = n;
        button.setAttribute('aria-label', t('levelLabel', { n:n + 1, difficulty:t(`difficulty${p.max}`), stars, saved:saved && saved.moves && !E.analyze(p, saved.joins).complete ? t('savedMark') : '' }));
        const number = document.createElement('span'), dots = document.createElement('span'), star = document.createElement('span');
        number.className = 'level-number'; number.textContent = String(n + 1).padStart(2, '0');
        dots.className = 'level-dots'; dots.textContent = '●'.repeat(p.max - 1) + '○'.repeat(4 - p.max);
        star.className = 'level-stars'; star.textContent = stars ? '★'.repeat(stars) : saved && saved.moves ? '✎' : '—';
        [number, dots, star].forEach(el => el.setAttribute('aria-hidden', 'true'));
        button.append(number, dots, star); button.addEventListener('click', () => loadLevel(n)); grid.append(button);
      });
      $('level-list').append(grid);
    }
    $('save-status').textContent = t(persistence.available ? 'saved' : 'storageOff');
  }
  function renderWin() {
    const stars = state.hints === 0 ? 3 : state.hints <= 2 ? 2 : 1;
    $('win-stars').textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
    const time = `${Math.floor(state.seconds / 60)}:${String(state.seconds % 60).padStart(2, '0')}`;
    $('win-details').textContent = t('winDetails', { stars, hints:state.hints, time });
    const all = levels.every(p => archive.stars[p.id]), done = journeyDone(puzzle.journey);
    $('win-journey').textContent = t(all ? 'allDone' : done === 6 ? 'journeyDone' : 'continueJourney', { n:puzzle.journey, done });
    $('next').textContent = t(index === levels.length - 1 ? 'last' : 'next');
  }
  cells.addEventListener('click', event => {
    if (performance.now() < suppressClickUntil) return;
    const button = event.target.closest('[data-cell]'); if (button) pick(Number(button.dataset.cell));
  });
  cells.addEventListener('pointerdown', event => {
    if (event.button !== 0 || !event.isPrimary) return;
    const button = event.target.closest('[data-cell]');
    pointerStart = button ? { cell:Number(button.dataset.cell), pointerId:event.pointerId } : null;
  });
  document.addEventListener('pointerup', event => {
    if (!pointerStart || event.pointerId !== pointerStart.pointerId) return;
    const start = pointerStart.cell; pointerStart = null;
    const target = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-cell]');
    if (!target || !cells.contains(target)) return;
    const end = Number(target.dataset.cell);
    if (start !== end) {
      suppressClickUntil = performance.now() + 450; cursor = end;
      if (E.adjacent(puzzle, start, end)) apply({ type:mode, a:start, b:end });
      else { selected = null; setMessage('adjacent', {}, true); render(); }
    }
  });
  document.addEventListener('pointercancel', () => { pointerStart = null; });
  cells.addEventListener('keydown', event => {
    const from = Number(event.target.dataset.cell); if (!Number.isInteger(from)) return;
    let next = from;
    if (event.key === 'ArrowLeft' && from % puzzle.cols > 0) next--;
    else if (event.key === 'ArrowRight' && from % puzzle.cols < puzzle.cols - 1) next++;
    else if (event.key === 'ArrowUp' && from >= puzzle.cols) next -= puzzle.cols;
    else if (event.key === 'ArrowDown' && from < puzzle.grid.length - puzzle.cols) next += puzzle.cols;
    else if (event.key === ' ' || event.key === 'Enter') { event.preventDefault(); pick(from); return; }
    else if (!event.key.startsWith('Arrow')) return;
    event.preventDefault(); cursor = next; render(); cells.children[next].focus();
  });
  document.addEventListener('keydown', event => {
    if (event.ctrlKey || event.metaKey || event.altKey || dialogs.some(d => d.open)) return;
    const key = event.key.toLowerCase();
    if (key === 'p') changeMode('join');
    else if (key === 'w') changeMode('wall');
    else if (key === 'z') apply({ type:'undo' });
    else if (key === 'h') apply({ type:'hint' });
    else if (key === 'escape') { selected = null; hintEdge = []; setMessage(mode === 'join' ? 'joinGuide' : 'wallGuide'); render(); }
    else return;
    event.preventDefault();
  });
  $('mode-join').addEventListener('click', () => changeMode('join'));
  $('mode-wall').addEventListener('click', () => changeMode('wall'));
  $('undo').addEventListener('click', () => apply({ type:'undo' }));
  $('hint').addEventListener('click', () => apply({ type:'hint' }));
  $('check').addEventListener('click', () => {
    const analysis = E.analyze(puzzle, state.joins);
    if (analysis.complete) { openDialog('win-dialog'); return; }
    if (analysis.duplicates.length) { setMessage('duplicate', { n:analysis.duplicates.length }, true); return; }
    const result = E.solve(puzzle, { joins:state.joins, walls:state.walls, limit:1 });
    if (!result.solutions.length) setMessage(result.exhausted ? 'limit' : 'contradiction', {}, true);
    else setMessage('checked', { n:analysis.missing.length });
  });
  $('help').addEventListener('click', () => openDialog('help-dialog'));
  $('choose-level').addEventListener('click', () => openDialog('levels-dialog'));
  $('restart').addEventListener('click', () => openDialog('restart-dialog'));
  $('confirm-restart').addEventListener('click', () => { closeAll(); apply({ type:'restart' }); });
  $('replay').addEventListener('click', () => { closeAll(); apply({ type:'restart' }); });
  $('next').addEventListener('click', () => { if (index < levels.length - 1) loadLevel(index + 1); else openDialog('levels-dialog'); });
  document.querySelectorAll('.close-dialog').forEach(button => button.addEventListener('click', () => button.closest('dialog').close()));
  window.addEventListener('boopland:languagechange', () => { render(); if ($('levels-dialog').open) renderLevels(); if ($('win-dialog').open) renderWin(); });
  const observer = new ResizeObserver(resize); observer.observe($('stage'));
  window.addEventListener('pagehide', persist);
  document.addEventListener('visibilitychange', () => { if (document.hidden) persist(); });
  window.setInterval(() => {
    if (document.hidden || dialogs.some(d => d.open) || isComplete()) return;
    state.seconds++; if (state.seconds % 10 === 0) persist();
  }, 1000);
  buildCells(); persist(); if (isComplete()) setMessage('solved'); render();
})();
