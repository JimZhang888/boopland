(() => {
  'use strict';
  const E = window.CatSokoban, maps = window.CatSokobanLevels;
  const levels = maps.map(map => E.parse(map.rows));
  const i18n = window.BooplandI18n, t = (key, values) => i18n.t('catSokoban.' + key, values);
  const $ = id => document.getElementById(id);
  const board = $('board'), dialog = $('dialog'), content = $('dialog-content');
  const storageKey = 'boopland-cat-sokoban-v1', svgNS = 'http://www.w3.org/2000/svg';
  let current = 0, records = {}, state, cat, crates = [], statusKey = 'ready';
  let dialogMode = '', winTimer = 0, newBest = false, pointer = null, lastKeyMove = 0, selectedChapter = 0;
  let walkTimer = 0, walkQueue = [];
  const themes = ['morning', 'attic', 'moon', 'garden'];
  const rank = (pushes, par) => pushes <= par ? 3 : pushes <= par + Math.max(3, Math.ceil(par / 3)) ? 2 : 1;
  const recordRank = index => records[maps[index].id] ? rank(records[maps[index].id].bestPushes, maps[index].par) : 0;

  function readProgress() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (!saved || saved.version !== 1) return '';
      current = Number.isInteger(saved.level) && saved.level >= 0 && saved.level < levels.length ? saved.level : 0;
      maps.forEach(map => {
        const record = saved.records?.[map.id];
        if (record && Number.isInteger(record.moves) && record.moves > 0 && record.moves <= 20000 &&
          Number.isInteger(record.pushes) && record.pushes > 0 && record.pushes <= record.moves) records[map.id] = { moves: record.moves, pushes: record.pushes,
            bestPushes: Number.isInteger(record.bestPushes) && record.bestPushes > 0 && record.bestPushes <= record.pushes ? record.bestPushes : record.pushes };
      });
      return saved.replay;
    } catch { return ''; }
  }

  function saveProgress() {
    try {
      localStorage.setItem(storageKey, JSON.stringify({ version: 1, level: current, records, replay: E.serialize(state) }));
    } catch { /* A blocked or full storage area never prevents playing. */ }
  }

  function svg(tag, attributes = {}, children = []) {
    const element = document.createElementNS(svgNS, tag);
    Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, String(value)));
    children.forEach(child => element.append(child));
    return element;
  }

  function use(name, size = 64) { return svg('use', { href: '#' + name, width: size, height: size }); }
  function position(element, cell) {
    const x = cell % state.level.width, y = Math.floor(cell / state.level.width);
    element.style.transform = `translate(${x * 64}px, ${y * 64}px)`;
    element.dataset.cell = String(cell);
  }

  function buildBoard() {
    const level = state.level;
    const width = level.width * 64, height = level.height * 64;
    document.body.dataset.theme = themes[maps[current].chapter];
    board.setAttribute('viewBox', `-3 -3 ${width + 6} ${height + 6}`);
    board.innerHTML = window.CatSokobanArt;
    const terrain = svg('g', { 'aria-hidden': 'true' });
    terrain.append(
      svg('rect', { x: 1, y: 2, width: width - 2, height: height - 3, rx: 8, fill: '#c9ae86', stroke: '#88785f', 'stroke-width': 1.8 }),
      svg('rect', { x: 6, y: 7, width: width - 12, height: height - 16, rx: 4, fill: 'url(#wallpaper)', stroke: '#a29073' }),
      svg('rect', { x: 7, y: height - 59, width: width - 14, height: 49, fill: 'url(#wood-trim)', stroke: '#a98b69' }),
      svg('path', { d: `M8 ${height - 55}h${width - 16}m-${width - 16} 39h${width - 16}`, fill: 'none', stroke: '#fff2d5', opacity: .65 }),
      svg('rect', { x: 60, y: 60, width: width - 120, height: height - 120, rx: 2, fill: 'var(--wall)', stroke: '#9a8667', 'stroke-width': 1.4 })
    );
    for (let y = 0; y < level.height; y++) for (let x = 0; x < level.width; x++) {
      const cell = y * level.width + x;
      if (level.floors.has(cell)) {
        terrain.append(svg('rect', { x: x * 64, y: y * 64, width: 64, height: 64, fill: 'url(#floor)' }));
        if (level.goals.has(cell)) terrain.append(svg('use', { href: '#goal-art', x: x * 64, y: y * 64, width: 64, height: 64 }));
        if (level.tunnels.has(cell)) terrain.append(svg('use', { href: '#tunnel-art', x: x * 64, y: y * 64, width: 64, height: 64 }));
        if (level.bells.has(cell)) terrain.append(svg('use', { class: 'bell-tile', href: '#bell-art', x: x * 64, y: y * 64, width: 64, height: 64 }));
        if (level.gates.has(cell)) terrain.append(svg('use', { class: 'gate-tile', href: '#gate-art', x: x * 64, y: y * 64, width: 64, height: 64 }));
      } else if (x > 0 && y > 0 && x < level.width - 1 && y < level.height - 1) {
        terrain.append(svg('use', { href: (x + y) % 3 === 0 ? '#books-art' : '#wall-art', x: x * 64, y: y * 64, width: 64, height: 64 }));
        if ((x + y) % 4 === 1) terrain.append(svg('use', { href: '#plant-art', x: x * 64 + 9, y: y * 64 - 3, width: 48, height: 48 }));
      }
    }
    terrain.append(
      svg('rect', { x: 64, y: 64, width: width - 128, height: height - 128, fill: 'none', stroke: '#9d8a6b', 'stroke-width': 1.5 }),
      svg('use', { href: '#clock-art', x: width / 2 - 108, y: 10, width: 34, height: 34 }),
      svg('use', { href: '#window-art', x: width / 2 - 45, y: 1, width: 90, height: 62 }),
      svg('use', { href: '#plant-art', x: 5, y: height - 65, width: 61, height: 61 }),
      svg('use', { href: '#books-art', x: width - 60, y: height - 61, width: 53, height: 53 })
    );
    board.append(terrain);
    board.append(svg('g', { id: 'footprint', class: 'footprint', 'aria-hidden': 'true' }, [svg('use', { href: '#paw-art', x: 18, y: 18, width: 28, height: 28, color: '#9c967e' })]));
    crates = state.boxes.map(cell => {
      const mark = svg('g', { class: 'check' }, [
        svg('circle', { cx: 49, cy: 48, r: 10.5, fill: '#516f53', stroke: '#fff5d9', 'stroke-width': 1.8 }),
        svg('path', { d: 'M43.5 48l4 4 7-8', stroke: '#fff9e4', fill: 'none', 'stroke-width': 2.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })
      ]);
      const crate = svg('g', { class: 'actor crate', 'aria-hidden': 'true' }, [use('crate-art'), mark]);
      position(crate, cell); board.append(crate); return crate;
    });
    cat = svg('g', { class: 'actor cat', 'data-facing': 'down', 'aria-hidden': 'true' }, [svg('g', { class: 'cat-face' }, [use('cat-art')])]);
    position(cat, state.player); board.append(cat);
    update();
  }

  function update() {
    const placed = E.placed(state), best = records[maps[current].id];
    $('chapter').textContent = `${t('chapter' + maps[current].chapter)} · ${String(current + 1).padStart(2, '0')} / ${levels.length}`;
    $('level-name').textContent = t('level' + (current + 1));
    $('hint').setAttribute('aria-label', t('hint'));
    $('levels').setAttribute('aria-label', t('chooseLevel'));
    $('moves').textContent = state.moves;
    $('pushes').textContent = state.pushes;
    $('placed').textContent = `${placed} / ${state.boxes.length}`;
    $('best').textContent = best ? t('bestValue', best) : '—';
    $('challenge').textContent = t('par', { count: maps[current].par });
    $('medals').textContent = '✿'.repeat(recordRank(current)) + '·'.repeat(3 - recordRank(current));
    $('challenge').parentElement.setAttribute('aria-label', t('medalLabel', { count: recordRank(current), par: maps[current].par }));
    const stamps = $('chapter-stamps'); stamps.replaceChildren();
    for (let chapter = 0; chapter < 4; chapter++) {
      const count = maps.filter((map, index) => map.chapter === chapter && records[map.id]).length;
      const stamp = node('button', 'chapter-stamp' + (count === 6 ? ' earned' : '') + (chapter === maps[current].chapter ? ' active' : ''));
      stamp.type = 'button'; stamp.dataset.chapter = chapter;
      stamp.setAttribute('aria-label', `${t('chapter' + chapter)} · ${count} / 6`);
      stamp.title = t('chapter' + chapter);
      stamp.append(svg('svg', { viewBox: '0 0 64 64', 'aria-hidden': 'true' }, [use(['paw-art', 'crate-art', 'tunnel-art', 'bell-art'][chapter])]), node('small', '', `${count} / 6`));
      stamps.append(stamp);
    }
    $('progress').textContent = t('progress', { count: Object.keys(records).length, total: levels.length });
    $('undo').disabled = state.history.length === 0;
    $('restart').disabled = state.moves === 0;
    $('next').hidden = !state.won;
    $('next').querySelector('span').textContent = t(current === levels.length - 1 ? 'chooseLevel' : 'next');
    document.querySelectorAll('[data-direction]').forEach(button => { button.disabled = state.won; });
    $('status').textContent = t(state.won ? 'solved' : statusKey === 'ready' ? (state.level.gates.size ? (state.gateOpen ? 'gateOpened' : 'bellRule') : state.level.tunnels.size ? 'tunnelRule' : 'ready') : statusKey);
    $('status').parentElement.classList.toggle('warning', !state.won && statusKey === 'stuck');
    board.setAttribute('aria-label', t('boardLabel', { level: current + 1, row: Math.floor(state.player / state.level.width) + 1, col: state.player % state.level.width + 1, placed, total: state.boxes.length }));
    board.dataset.won = String(state.won);
    board.dataset.open = String(state.gateOpen);
    position(cat, state.player);
    state.boxes.forEach((cell, index) => {
      position(crates[index], cell);
      crates[index].classList.toggle('is-placed', state.level.goals.has(cell));
    });
  }

  function loadLevel(index) {
    stopWalking();
    clearTimeout(winTimer); pointer = null; newBest = false;
    current = index; state = E.create(levels[current]); statusKey = 'ready';
    buildBoard(); saveProgress();
  }

  function rememberWin() {
    const previous = records[maps[current].id];
    newBest = !previous || state.moves < previous.moves || (state.moves === previous.moves && state.pushes < previous.pushes);
    const bestPushes = Math.min(previous?.bestPushes ?? Infinity, state.pushes);
    if (newBest) records[maps[current].id] = { moves: state.moves, pushes: state.pushes, bestPushes };
    else previous.bestPushes = bestPushes;
  }

  function stopWalking() {
    clearTimeout(walkTimer); walkTimer = 0; walkQueue = [];
  }

  function walkTo(cell) {
    stopWalking();
    if (dialog.open || document.hidden || state.won) return;
    const adjacent = Object.keys(E.DIRECTIONS).find(name => E.neighbor(state.level, state.player, name) === cell);
    if (adjacent) { move(adjacent); return; }
    const path = E.walkPath(state, cell);
    if (!path) { statusKey = E.deadlocked(state) ? 'stuck' : 'blocked'; update(); return; }
    walkQueue = path;
    function step() {
      const direction = walkQueue.shift();
      if (!direction || !move(direction, true) || state.won || !walkQueue.length) { stopWalking(); return; }
      walkTimer = setTimeout(step, 140);
    }
    step();
  }

  function move(direction, automatic = false) {
    if (!automatic) stopWalking();
    if (dialog.open || document.hidden || state.won) return false;
    // Never turn an automatic walking step into an unintended push.
    if (automatic && state.boxes.includes(E.neighbor(state.level, state.player, direction))) return false;
    cat.dataset.facing = direction;
    const previousCell = state.player;
    const result = E.move(state, direction);
    if (!result.moved) {
      statusKey = E.deadlocked(state) ? 'stuck' : 'blocked';
      cat.classList.remove('bump');
      // Restart the short blocked-move feedback without animating the whole board.
      void cat.getBoundingClientRect(); cat.classList.add('bump');
      update(); return false;
    }
    statusKey = E.deadlocked(state) ? 'stuck' : result.opened ? 'gateOpened' : 'ready';
    const footprint = $('footprint'); position(footprint, previousCell);
    footprint.classList.remove('fading'); void footprint.getBoundingClientRect(); footprint.classList.add('fading');
    cat.classList.remove('bump', 'walking'); void cat.getBoundingClientRect(); cat.classList.add('walking');
    if (result.pushed) { crates[result.box].classList.remove('settled'); void crates[result.box].getBoundingClientRect(); if (result.placed) crates[result.box].classList.add('settled'); }
    if (state.won) {
      rememberWin();
      const completedState = state;
      clearTimeout(winTimer);
      winTimer = setTimeout(() => { if (state === completedState && state.won && !dialog.open && !document.hidden) openDialog('win'); }, 520);
    }
    update(); saveProgress(); return true;
  }

  function undo() {
    stopWalking();
    clearTimeout(winTimer);
    if (!E.undo(state)) return;
    statusKey = E.deadlocked(state) ? 'stuck' : 'undone'; newBest = false;
    update(); saveProgress();
  }

  function node(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function action(textKey, name, primary = false) {
    const button = node('button', primary ? 'primary' : '', t(textKey));
    button.type = 'button'; button.dataset.action = name; return button;
  }

  function renderDialog() {
    const oldFocus = document.activeElement?.dataset;
    const focusedAction = oldFocus?.action, focusedLevel = oldFocus?.level;
    content.replaceChildren();
    if (dialogMode === 'help') {
      $('dialog-title').textContent = t('help');
      // Reuse the room's sprites so the goal in the instructions matches the board.
      const sketch = svg('svg', { class: 'push-sketch', viewBox: '0 0 222 68', 'aria-hidden': 'true' }, [
        svg('rect', { x: 1, y: 1, width: 220, height: 66, rx: 6, fill: 'url(#floor)' }),
        use('cat-art'),
        svg('use', { href: '#crate-art', x: 61, width: 64, height: 64 }),
        svg('path', { d: 'M126 34l26-1m-8-7 9 7-8 8', stroke: '#58724c', fill: 'none', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
        svg('use', { href: '#goal-art', x: 156, width: 64, height: 64 })
      ]);
      content.append(sketch, node('p', 'dialog-copy', t('helpGoal')));
      const list = node('ol', 'help-list');
      ['helpMove', 'helpPush', 'tunnelRule', 'bellHelp', 'helpUndo', 'medalHelp'].forEach(key => list.append(node('li', '', t(key))));
      content.append(list, node('p', 'dialog-copy', t('helpSave')));
      const actions = node('div', 'dialog-actions'); actions.append(action('gotIt', 'close', true)); content.append(actions);
    } else if (dialogMode === 'hint') {
      $('dialog-title').textContent = t('hintTitle');
      content.append(node('p', 'hint-room', `${String(current + 1).padStart(2, '0')} / ${t('level' + (current + 1))}`));
      content.append(node('p', 'hint-note', t('hint' + (current + 1))));
      if (state.level.tunnels.size) content.append(node('p', 'dialog-copy', t('tunnelRule')));
      if (state.level.gates.size) content.append(node('p', 'dialog-copy', t('bellHelp')));
      content.append(node('p', 'dialog-copy', t('hintNote')), action('gotIt', 'close', true));
    } else if (dialogMode === 'levels') {
      $('dialog-title').textContent = t('chooseLevel');
      content.append(node('p', 'dialog-copy', t('pickCopy')));
      const tabs = node('div', 'chapter-tabs');
      for (let chapter = 0; chapter < 4; chapter++) {
        const tab = node('button', chapter === selectedChapter ? 'selected' : '', t('chapter' + chapter));
        tab.type = 'button'; tab.dataset.tab = chapter; tab.setAttribute('aria-pressed', chapter === selectedChapter ? 'true' : 'false'); tabs.append(tab);
      }
      content.append(tabs);
      const grid = node('div', 'level-grid');
      maps.forEach((map, index) => {
        if (map.chapter !== selectedChapter) return;
        const best = records[map.id], button = node('button', 'level-choice' + (best ? ' completed' : ''));
        button.type = 'button'; button.dataset.level = index;
        button.setAttribute('aria-current', String(index === current));
        button.setAttribute('aria-label', t('levelLabel', { level: index + 1, name: t('level' + (index + 1)), detail: best ? t('completed') + ', ' + t('bestValue', best) : t('fresh') }));
        const preview = svg('svg', { viewBox: `0 0 ${levels[index].width * 8} ${levels[index].height * 8}`, class: 'room-preview', 'aria-hidden': 'true' });
        map.rows.forEach((row, y) => [...row].forEach((tile, x) => {
          if (tile !== '#') preview.append(svg('rect', { x: x * 8 + 1, y: y * 8 + 1, width: 7, height: 7, rx: 1, fill: tile === 'o' ? '#91b8ac' : tile === '=' || tile === '!' ? '#d8b871' : '.$*'.includes(tile) ? '#b1c38d' : '#e7dcc6' }));
          if ('$*'.includes(tile)) preview.append(svg('rect', { x: x * 8 + 2, y: y * 8 + 2, width: 5, height: 5, fill: '#b99a74' }));
          if ('@+'.includes(tile)) preview.append(svg('circle', { cx: x * 8 + 4, cy: y * 8 + 4, r: 2.5, fill: '#778667' }));
        }));
        button.append(node('strong', '', String(index + 1).padStart(2, '0')), preview, node('span', 'room-name', t('level' + (index + 1))), node('small', '', best ? '✿'.repeat(recordRank(index)) + ' · ' + t('bestValue', best) : t('fresh')));
        grid.append(button);
      });
      content.append(grid, node('p', 'dialog-copy', t('progress', { count: Object.keys(records).length, total: levels.length })));
    } else if (dialogMode === 'win') {
      const allDone = Object.keys(records).length === levels.length;
      $('dialog-title').textContent = t(allDone ? 'allTitle' : 'winTitle');
      const art = svg('svg', { viewBox: '0 0 64 64', class: 'win-art', 'aria-hidden': 'true' }, [use('cat-art')]);
      content.append(art, node('p', 'dialog-copy win-copy', t(allDone ? 'allCopy' : 'winCopy')));
      const medal = rank(state.pushes, maps[current].par);
      content.append(node('p', 'win-medals', '✿'.repeat(medal) + '·'.repeat(3 - medal)), node('p', 'medal-copy', t(medal === 3 ? 'perfect' : 'par', { count: maps[current].par })));
      const stats = node('div', 'win-stats');
      ['moves', 'pushes'].forEach(key => { const item = node('span'); item.append(node('strong', '', state[key]), document.createTextNode(t(key))); stats.append(item); });
      content.append(stats);
      if (newBest) content.append(node('p', 'win-best', t('newBest')));
      if (maps.filter(map => map.chapter === maps[current].chapter).every(map => records[map.id])) content.append(node('p', 'chapter-award', t('chapterAward', { name: t('chapter' + maps[current].chapter) })));
      const actions = node('div', 'dialog-actions');
      actions.append(action('again', 'restart'), action(current < levels.length - 1 ? 'next' : 'chooseLevel', 'next', true));
      content.append(actions);
    }
    if (focusedAction) content.querySelector(`[data-action="${focusedAction}"]`)?.focus();
    else if (focusedLevel !== undefined) content.querySelector(`[data-level="${focusedLevel}"]`)?.focus();
  }

  function openDialog(mode) {
    stopWalking();
    clearTimeout(winTimer); pointer = null; dialogMode = mode;
    if (mode === 'levels') selectedChapter = maps[current].chapter;
    dialog.dataset.mode = mode;
    renderDialog(); if (!dialog.open) dialog.showModal();
  }
  function closeDialog() { dialog.close(); dialogMode = ''; }
  function next() {
    if (!state.won) return;
    if (current === levels.length - 1) openDialog('levels');
    else { closeDialog(); loadLevel(current + 1); board.focus({ preventScroll: true }); }
  }

  $('help').addEventListener('click', () => openDialog('help'));
  $('hint').addEventListener('click', () => openDialog('hint'));
  $('levels').addEventListener('click', () => openDialog('levels'));
  $('undo').addEventListener('click', undo);
  $('restart').addEventListener('click', () => loadLevel(current));
  $('next').addEventListener('click', next);
  $('close-dialog').addEventListener('click', closeDialog);
  dialog.addEventListener('close', () => { dialogMode = ''; });
  $('chapter-stamps').addEventListener('click', event => {
    const button = event.target.closest('[data-chapter]');
    if (button) { openDialog('levels'); selectedChapter = Number(button.dataset.chapter); renderDialog(); }
  });
  content.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.tab !== undefined) { selectedChapter = Number(button.dataset.tab); renderDialog(); content.querySelector(`[data-tab="${selectedChapter}"]`)?.focus(); }
    else if (button.dataset.level !== undefined) { closeDialog(); loadLevel(Number(button.dataset.level)); board.focus({ preventScroll: true }); }
    else if (button.dataset.action === 'close') closeDialog();
    else if (button.dataset.action === 'restart') { closeDialog(); loadLevel(current); board.focus({ preventScroll: true }); }
    else if (button.dataset.action === 'next') next();
  });
  document.querySelectorAll('[data-direction]').forEach(button => button.addEventListener('click', () => move(button.dataset.direction)));
  const keyDirections = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', a: 'left', s: 'down', d: 'right' };
  document.addEventListener('keydown', event => {
    if (event.ctrlKey || event.altKey || event.metaKey || dialog.open || document.hidden || event.target.closest?.('input,textarea,select,[contenteditable="true"]')) return;
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (keyDirections[key]) {
      event.preventDefault();
      const now = performance.now();
      if (event.repeat && now - lastKeyMove < 110) return;
      lastKeyMove = now; move(keyDirections[key]);
    } else if (key === 'z') { event.preventDefault(); undo(); }
    else if (key === 'r' && !event.repeat) { event.preventDefault(); loadLevel(current); }
    else if (key === '?' && !event.repeat) { event.preventDefault(); openDialog('help'); }
    else if (key === 'h' && !event.repeat) { event.preventDefault(); openDialog('hint'); }
    else if (key === 'Escape') { event.preventDefault(); stopWalking(); }
  });

  board.addEventListener('pointerdown', event => {
    if (event.button !== 0 || dialog.open || !event.isPrimary) return;
    stopWalking();
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
    board.setPointerCapture(event.pointerId);
    board.focus({ preventScroll: true });
  });
  board.addEventListener('pointerup', event => {
    if (!pointer || pointer.id !== event.pointerId) return;
    const dx = event.clientX - pointer.x, dy = event.clientY - pointer.y;
    pointer = null;
    if (board.hasPointerCapture(event.pointerId)) board.releasePointerCapture(event.pointerId);
    if (Math.max(Math.abs(dx), Math.abs(dy)) > 18) move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
    else {
      const matrix = board.getScreenCTM();
      if (!matrix) return;
      const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
      const x = Math.floor(point.x / 64), y = Math.floor(point.y / 64);
      if (x < 0 || y < 0 || x >= state.level.width || y >= state.level.height) return;
      const cell = y * state.level.width + x;
      walkTo(cell);
    }
  });
  board.addEventListener('pointercancel', () => { pointer = null; });
  board.addEventListener('lostpointercapture', () => { pointer = null; });
  document.addEventListener('visibilitychange', () => { pointer = null; clearTimeout(winTimer); stopWalking(); });
  window.addEventListener('blur', () => { pointer = null; stopWalking(); });
  window.addEventListener('boopland:languagechange', () => { update(); if (dialog.open) renderDialog(); });

  const savedReplay = readProgress();
  state = E.replay(levels[current], savedReplay);
  statusKey = E.deadlocked(state) ? 'stuck' : 'ready';
  if (state.won) rememberWin();
  buildBoard();
})();
