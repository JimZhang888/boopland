(() => {
  'use strict';
  const E = window.WaterSortEngine, levels = window.WaterSortLevels, I = window.BooplandI18n;
  const $ = id => document.getElementById(id);
  const t = (key, values) => I.t(`waterSort.${key}`, values);
  const storageKey = 'boopland-water-sort-v1';
  const { colors, bottleArt } = window.WaterArt;
  const storage = window.BooplandFeed?.storage ?? window.BooplandProgress({
    settings:{marks:[false,true]}, scores:{best:'min'},
    merge(next, other) {
      if (next.labels && other.labels) {
        const prior = E.restoreProgress(other.labels, levels, true);
        next.labels.unlocked = Math.max(next.labels.unlocked, prior.unlocked);
        next.labels.best = next.labels.best.map((v, i) => prior.best[i] && (!v || v > prior.best[i]) ? prior.best[i] : v);
      }
      next.unlocked = Math.max(next.unlocked, E.restoreProgress(other, levels).unlocked);
    }
  });
  let saved;
  try {
    saved = JSON.parse(storage.getItem(storageKey));
  } catch { /* Private browsing and invalid saved data never prevent play. */ }
  const journals = [E.restoreProgress(saved, levels), E.restoreProgress(saved?.labels, levels, true)];
  let labelled = !window.BooplandFeed && saved?.labelled === true;
  const progress = journals[Number(labelled)];
  const goal = () => labelled ? E.goal(levels[level],level) : null;
  const finished = () => E.finished(board, goal());
  const correct = (b,i) => E.complete(b) && (!labelled || b[0] === goal()[i]);
  let { level, unlocked, best, history, board } = progress;
  if (window.BooplandFeed) { level = window.BooplandFeed.pick(levels.length); unlocked = level + 1; board = E.clone(levels[level].board); }
  let selected = -1, busy = false, thinking = false, hintTarget = -1, showMarks = progress.marks, dialogMode = '';
  let statusKey = 'ready', statusValues = {}, isError = false, hintToken = 0, columns = 5;
  let plannedSolution = [];

  function save(setting) {
    Object.assign(journals[Number(labelled)], {level,unlocked,best,history,board});
    const pack = ({level,unlocked,best,history}) => ({version:2,level,unlocked,best,history});
    try { storage.setItem(storageKey, JSON.stringify({...pack(journals[0]), labels:pack(journals[1]), labelled, marks:showMarks}), setting); }
    catch { /* The current game remains playable without storage. */ }
  }

  function setStatus(key, values = {}, error = false) {
    statusKey = key; statusValues = values; isError = error;
    $('status').textContent = t(labelled && (key === 'ready' || key === 'moved' && E.won(board)) ? 'assign' : key, values);
    $('status').parentElement.dataset.error = String(error);
  }

  function bottleLabel(bottle, index) {
    if (!bottle.length) return t('emptyBottle', { n: index + 1 });
    if (E.complete(bottle)) return t('completeBottle', { n: index + 1, color: t(`color${bottle[0]}`) });
    return t('bottleLabel', { n: index + 1, colors: bottle.slice().reverse().map(color => t(`color${color}`)).join(', ') });
  }

  function render() {
    const focused = document.activeElement?.dataset?.bottle;
    $('board').replaceChildren(...board.map((bottle, index) => {
      const button = document.createElement('button');
      button.className = 'bottle';
      button.dataset.bottle = String(index);
      button.setAttribute('aria-label', bottleLabel(bottle, index));
      button.setAttribute('aria-pressed', String(selected === index));
      button.classList.toggle('selected', selected === index);
      button.classList.toggle('complete', correct(bottle,index));
      button.classList.toggle('target', selected >= 0 && (hintTarget < 0 || index === hintTarget) && !E.inspect(board, selected, index).reason);
      button.classList.toggle('hint-target', index === hintTarget);
      button.disabled = busy;
      button.innerHTML = bottleArt(index, bottle) + `<span class="bottle-number" aria-hidden="true">${String(index + 1).padStart(2, '0')}${correct(bottle,index) ? ' ✓' : ''}</span>`;
      const tag = goal()?.[index];
      if (tag != null) {
        button.setAttribute('aria-label', bottleLabel(bottle,index) + ' → ' + t('color'+tag));
        button.lastElementChild.innerHTML = (index+1) + '<svg aria-hidden="true" viewBox="-16 -16 32 32" class="tag"><circle r="15" fill="'+colors[tag]+'" stroke="#604c37"/><path fill="#fff" stroke="#473e30" d="'+window.WaterArt.marks[tag]+'"/></svg>' + (correct(bottle,index) ? '✓' : '');
      }
      return button;
    }));
    document.body.classList.toggle('marks-off', !showMarks);
    $('marks').setAttribute('aria-pressed', String(showMarks));
    $('moves').textContent = String(history.length);
    $('sorted').textContent = String(board.filter(correct).length);
    $('color-count').textContent = ` / ${levels[level].colors}`;
    $('best').textContent = best[level] || '—';
    $('level-label').textContent = t('level', { n: String(level + 1).padStart(2, '0') });
    if (labelled) $('level-label').textContent = '◉ ' + $('level-label').textContent;
    $('levels').setAttribute('aria-label', [t('levels'), $('level-label').textContent].join(', '));
    $('color-dots').replaceChildren(...colors.slice(0, levels[level].colors).map((color, index) => {
      const dot = document.createElement('span');
      const done = board.some((bottle,i) => correct(bottle,i) && bottle[0] === index);
      dot.className = `color-dot${done ? ' done' : ''}`; dot.style.backgroundColor = color; dot.textContent = done ? '✓' : '';
      return dot;
    }));
    $('undo').disabled = busy || !history.length;
    $('hint').disabled = busy || thinking || finished();
    $('restart').disabled = busy;
    $('levels').disabled = busy;
    for (const id of ['undo', 'hint', 'restart']) { $(id).setAttribute('aria-label', t(id)); $(id).title = t(id); }
    document.title = `${t('name')} · Boopland`;
    setStatus(statusKey, statusValues, isError);
    fitBoard();
    if (focused !== undefined && !busy && !document.activeElement?.closest('dialog')) $('board').querySelector(`[data-bottle="${focused}"]`)?.focus({ preventScroll: true });
  }

  function fitBoard() {
    const slot = $('board-slot');
    const label = $('board').querySelector('.bottle-number').offsetHeight;
    const short = slot.clientHeight < 245;
    const gap = Math.min(28, Math.floor(slot.clientWidth * (short ? .012 : .021)));
    const rowGap = Math.min(40, Math.floor(slot.clientHeight * .07));
    let size = 0;
    // Leave space above each row for the selected bottle and receiving arrows.
    for (let count = 2; count <= board.length; count++) {
      const rows = Math.ceil(board.length / count);
      if (count > 2 && rows > 1 && board.length % count === 1) continue;
      const width = (slot.clientWidth - (count - 1) * gap - 6) / count;
      const height = (slot.clientHeight - rowGap * (rows - 1) - 2 - rows * label) / (1.8 * rows + .5);
      const fit = Math.min(width, height, 194);
      if (fit >= size) { size = fit; columns = count; }
    }
    size = Math.max(44, Math.floor(size));
    const space = Math.floor((slot.clientWidth - 6 - columns * size) / (columns - 1));
    const columnGap = Math.max(gap, Math.min(space, Math.round(size * .28)));
    const style = $('board').style;
    style.setProperty('--board-width', `${columns * size + (columns - 1) * columnGap}px`);
    style.setProperty('--bottle-width', `${size}px`);
    style.setProperty('--column-gap', `${columnGap}px`);
    style.setProperty('--row-gap', `${rowGap}px`);
  }

  function cancelHint() { hintToken++; thinking = false; hintTarget = -1; }
  function loadLevel(index) {
    if (busy || index < 0 || index >= unlocked) return;
    cancelHint(); level = index; history = []; board = E.clone(levels[level].board); selected = -1; plannedSolution = [];
    setStatus('ready'); closeDialog(); save(); render();
  }

  function undo() {
    if (busy || !history.length) return;
    cancelHint(); history.pop(); board = E.replay(levels[level].board, history, goal()); selected = -1; plannedSolution = [];
    setStatus('undone'); save(); render();
  }

  let finishPour;
  async function animatePour(move, next) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || document.hidden) return;
    const source = $('board').querySelector(`[data-bottle="${move.from}"] svg`);
    const target = $('board').querySelector(`[data-bottle="${move.to}"] svg`);
    let frame;
    try {
      const draw = window.WaterArt.pourFrame(source, target, move, board, $('effects'));
      const start = performance.now();
      await new Promise((resolve, reject) => {
        finishPour = resolve;
        const tick = now => {
          try {
            const time = Math.min(1, (now - start) / 640);
            draw(time);
            if (time >= .69 && target.isConnected) target.outerHTML = bottleArt(move.to, next[move.to]);
            if (time < 1) frame = requestAnimationFrame(tick);
            else resolve();
          } catch (error) { reject(error); }
        };
        tick(start);
      });
    } finally {
      cancelAnimationFrame(frame);
      finishPour = null;
      source.style.visibility = '';
      $('effects').replaceChildren();
    }
  }

  async function selectBottle(index) {
    if (busy || $('dialog').open || finished()) return;
    cancelHint();
    if (selected === index) { selected = -1; setStatus('ready'); render(); return; }
    if (selected < 0) {
      if (!board[index].length) { setStatus('empty', {}, true); render(); return; }
      selected = index; setStatus('selected', { n: index + 1 }); render(); return;
    }
    const result = E.pour(board, selected, index);
    if (!result) { setStatus(E.inspect(board, selected, index).reason, {}, true); render(); return; }
    const source = selected;
    busy = true; selected = -1; render();
    try { await animatePour(result.move, result.board); }
    catch { /* A visual effect must never block a valid move. */ }
    board = result.board; history.push([source, index]); busy = false;
    if (plannedSolution[0]?.[0] === source && plannedSolution[0]?.[1] === index) plannedSolution.shift();
    else plannedSolution = [];
    if (finished()) {
      best[level] = Math.min(best[level] || Infinity, history.length); unlocked = Math.min(levels.length, Math.max(unlocked, level + 2));
      setStatus('winTitle'); save(); render(); showDialog('win');
    } else {
      setStatus(E.moves(board).length ? 'moved' : 'stuck', { from: source + 1, to: index + 1 }); save(); render();
      $('board').querySelector(`[data-bottle="${index}"]`)?.focus({ preventScroll: true });
    }
  }

  function requestHint() {
    if (busy || thinking || finished()) return;
    cancelHint(); selected = -1;
    const token = hintToken;
    const show = move => {
      thinking = false; selected = move[0]; hintTarget = move[1];
      setStatus('hintMessage', { from: move[0] + 1, to: move[1] + 1 }); render();
    };
    if (labelled && E.won(board)) plannedSolution = E.align(board, goal());
    else if (!history.length) plannedSolution = levels[level].solution.map(move => move.slice());
    if (plannedSolution.length) { show(plannedSolution[0]); return; }
    thinking = true; setStatus('finding'); render();
    const solver = E.createSolver(board);
    const search = () => {
      if (token !== hintToken) return;
      const result = solver.step(180);
      if (result.status === 'searching') { setTimeout(search, 0); return; }
      thinking = false;
      if (result.status === 'solved' && result.solution.length) { plannedSolution = result.solution; show(plannedSolution[0]); }
      else { setStatus('noHint', {}, true); render(); }
    };
    setTimeout(search, 0);
  }

  function closeDialog() { if ($('dialog').open) $('dialog').close(); dialogMode = ''; }
  function showDialog(mode) {
    dialogMode = mode;
    const copy = $('dialog-copy'), actions = $('dialog-actions'), grid = $('level-grid');
    copy.replaceChildren(); actions.replaceChildren(); grid.replaceChildren(); grid.hidden = mode !== 'levels';
    const art = $('dialog-art');
    art.replaceChildren();
    if (mode === 'help') {
      const example = new Image();
      example.src = 'cover-art-v2.webp';
      example.alt = '';
      art.append(example);
    } else if (mode === 'win') {
      art.innerHTML = board.filter(bottle => E.complete(bottle)).map((bottle, i) => bottleArt(i, bottle)).join('');
    }
    const paragraph = (key, values) => { const p = document.createElement('p'); p.textContent = t(key, values); copy.append(p); };
    const action = (key, callback, primary = false) => {
      const button = document.createElement('button'); button.textContent = t(key); button.className = primary ? 'primary' : ''; button.addEventListener('click', callback); actions.append(button);
    };
    if (mode === 'help') {
      $('dialog-title').textContent = t('help');
      const list = document.createElement('ol');
      for (const key of ['rule1', 'rule2', 'rule3']) { const item = document.createElement('li'); item.textContent = t(key); list.append(item); }
      copy.append(list); paragraph('keys');
      copy.lastElementChild.append(' ', window.BooplandFeed?.saveNote ?? t('saveInfo'));
      action('cancel', closeDialog, true);
    } else if (mode === 'restart') {
      $('dialog-title').textContent = t('restartTitle'); paragraph('restartCopy');
      action('cancel', closeDialog); action('restart', () => loadLevel(level), true);
    } else if (mode === 'win') {
      $('dialog-title').textContent = t('winTitle'); paragraph('winCopy', { moves: history.length, colors: levels[level].colors });
      if (level === levels.length - 1 && levels.every((_, i) => best[i] > 0)) paragraph('allDone');
      action('keep', closeDialog);
      action(level < levels.length - 1 ? 'next' : 'levels', () => level < levels.length - 1 ? loadLevel(level + 1) : showDialog('levels'), true);
    } else if (mode === 'levels') {
      action(labelled ? 'standard' : 'labels', () => {
        cancelHint(); save(); labelled = !labelled;
        ({level,unlocked,best,history,board} = journals[Number(labelled)]);
        selected = -1; plannedSolution = [];
        setStatus(finished() ? 'winTitle' : 'ready'); closeDialog(); save(); render();
      }, true);
      $('dialog-title').textContent = t('levels'); paragraph('levelsCopy');
      paragraph('assign');
      if (labelled) $('dialog-title').textContent = t('labels');
      levels.forEach((_, index) => {
        const button = document.createElement('button'); button.className = `level-choice${best[index] ? ' solved' : ''}${index === level ? ' current' : ''}`;
        button.disabled = index >= unlocked;
        button.textContent = String(index + 1).padStart(2, '0');
        const mark = document.createElement('small'); mark.textContent = best[index] ? '✓' : index >= unlocked ? '·' : '—'; mark.setAttribute('aria-hidden', 'true'); button.append(mark);
        button.setAttribute('aria-label', t(index >= unlocked ? 'levelLocked' : best[index] ? 'levelSolved' : 'level', { n: index + 1, moves: best[index] }));
        if (index === level) button.setAttribute('aria-current', 'true');
        button.addEventListener('click', () => { if (index === level) closeDialog(); else loadLevel(index); }); grid.append(button);
      });
    }
    if (!$('dialog').open) $('dialog').showModal();
    $('dialog').scrollTop = 0;
    if (mode === 'win') actions.querySelector('.primary')?.focus();
  }

  $('board').addEventListener('click', event => { const button = event.target.closest('[data-bottle]'); if (button) selectBottle(Number(button.dataset.bottle)); });
  $('undo').addEventListener('click', undo);
  $('hint').addEventListener('click', requestHint);
  $('restart').addEventListener('click', () => history.length ? showDialog('restart') : loadLevel(level));
  $('levels').addEventListener('click', () => showDialog('levels'));
  $('help').addEventListener('click', () => { if (!busy) showDialog('help'); });
  $('marks').addEventListener('click', () => { showMarks = !showMarks; document.body.classList.toggle('marks-off', !showMarks); $('marks').setAttribute('aria-pressed', String(showMarks)); save('marks'); });
  $('close-dialog').addEventListener('click', closeDialog);
  $('dialog').addEventListener('close', () => { dialogMode = ''; });
  document.addEventListener('keydown', event => {
    if ($('dialog').open || busy || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === 'Escape') { cancelHint(); selected = -1; setStatus(finished() ? 'winTitle' : 'ready'); render(); }
    if (event.key.toLowerCase() === 'u') { event.preventDefault(); if (!event.repeat) undo(); }
    const index = Number(document.activeElement?.dataset?.bottle);
    if (Number.isInteger(index) && ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)) {
      event.preventDefault();
      const delta = event.key === 'ArrowUp' || event.key === 'ArrowLeft' ? -1 : 1;
      let next = (index + delta + board.length) % board.length;
      if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
        // The last row is centred and may contain fewer bottles than the first.
        const rows = Math.ceil(board.length / columns), row = Math.floor(index / columns);
        const target = (row + delta + rows) % rows;
        const width = r => Math.min(columns, board.length - r * columns);
        next = target * columns + Math.floor((index % columns + .5) * width(target) / width(row));
      }
      $('board').querySelector(`[data-bottle="${next}"]`)?.focus();
    }
  });
  window.addEventListener('boopland:languagechange', () => { finishPour?.(); render(); if ($('dialog').open) showDialog(dialogMode); });
  window.addEventListener('resize', () => { finishPour?.(); fitBoard(); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      finishPour?.();
      if (thinking) { cancelHint(); setStatus('ready'); render(); }
    }
  });
  if (window.ResizeObserver) new ResizeObserver(fitBoard).observe($('board-slot'));
  if (finished()) setStatus('winTitle');
  save();
  render();
  if (finished()) showDialog('win');
})();
