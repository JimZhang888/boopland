(() => {
  'use strict';
  const pageStorage = () => window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage;
  const E = HexMeadow, A = HexArt, I = BooplandI18n;
  const $ = id => document.getElementById(id), t = (key, values) => I.t(`hex.${key}`, values);
  const SAVE = 'boopland-hex-meadow-v1', BEST = 'boopland-hex-meadow-best';
  let state, rotation = 0, selected = null, hovered = null, sound = false, audio = null, saveOK = true;
  const best = { classic: 0, free: 0 };
  const recordKey = mode => mode === 'free' ? BEST + '-free' : BEST;
  let statusKey = 'select', statusValues = {}, dialogKind = null, lastFocus = null, endTimer = 0, scoreTimer = 0;
  let cam = { x: 0, y: 0, zoom: 1 }, width = 1, height = 1, autoFit = true;
  const board = $('board'), stage = $('stage'), pointers = new Map();
  let gesture = null, pinching = false;
  let regionCache = null;
  const tileNodes = new Map(), chapters = [0, 8, 20, 40, 70];
  const chapterFor = placed => chapters.reduce((level, count, i) => placed >= count ? i : level, 0);
  try {
    const saved = JSON.parse(pageStorage().getItem(SAVE) || 'null');
    state = saved && E.restore(saved.game);
    if (state && Number.isInteger(saved.rotation) && saved.rotation >= 0 && saved.rotation < 6) rotation = saved.rotation;
  } catch { saveOK = false; }
  function readBest(mode) {
    const score = Number(pageStorage().getItem(recordKey(mode)));
    return Number.isSafeInteger(score) && score > 0 ? score : 0;
  }
  try {
    for (const mode of Object.keys(best)) best[mode] = readBest(mode);
  } catch { saveOK = false; }
  if (!state) state = E.create();
  $('board-defs').innerHTML = A.defs;
  const questIcons = {
    f: A.landmark('wood', 15, 31, 28),
    v: A.landmark('cottage', 15, 30, 28),
    w: '<path d="M4 6C32 3 30 13 16 18S3 27 9 31" fill="none" stroke="#689fa6" stroke-width="8"/><path d="M4 6C32 3 30 13 16 18S3 27 9 31" fill="none" stroke="' + A.colors.w + '" stroke-width="5"/>'
  };
  function setStatus(key, values = {}) { statusKey = key; statusValues = values; $('status').textContent = t(key, values); }
  function save() {
    try {
      pageStorage().setItem(SAVE, JSON.stringify({ game: E.serialize(state), rotation }));
      const mode = state.mode;
      best[mode] = Math.max(best[mode], state.score, readBest(mode));
      pageStorage().setItem(recordKey(mode), String(best[mode])); saveOK = true;
    } catch { saveOK = false; }
    $('save-status').textContent = t(saveOK ? 'saved' : 'unsaved');
  }
  function updateCamera() {
    // When a tile is under 55 CSS pixels wide, keep the river itself unobstructed.
    board.classList.toggle('compact-map', 2 * A.R * cam.zoom < 55);
    $('world').setAttribute('transform', `translate(${width / 2 + cam.x} ${height / 2 + cam.y}) scale(${cam.zoom})`);
  }
  function fit() {
    autoFit = true;
    const points = [...Object.values(state.board), ...E.frontier(state)].map(c => A.position(c.q, c.r));
    const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
    const minX = Math.min(...xs) - A.R, maxX = Math.max(...xs) + A.R;
    const minY = Math.min(...ys) - 40, maxY = Math.max(...ys) + 44;
    // Leave the frontier clear of the controls, even on the shortest screens.
    const tools = $('fit').parentElement;
    const sideTools = tools.offsetHeight > tools.offsetWidth;
    const margin = sideTools ? tools.offsetWidth + 8 : 9;
    const foot = !sideTools && width < 570 ? tools.offsetHeight + 9 : 0;
    cam.zoom = Math.max(.08, Math.min(1.8, (width - 2 * margin) / (maxX - minX), (height - foot - 12) / (maxY - minY)));
    cam.x = -(minX + maxX) / 2 * cam.zoom; cam.y = -(minY + maxY) / 2 * cam.zoom;
    cam.y -= foot / 2;
    updateCamera();
  }
  function resize() {
    const rect = stage.getBoundingClientRect(); width = Math.max(1, rect.width); height = Math.max(1, rect.height);
    board.setAttribute('viewBox', `0 0 ${width} ${height}`);
    if (autoFit) fit();
    else if (selected) revealSelection();
    else updateCamera();
  }
  function revealSelection() {
    const [x, y] = A.position(selected.q, selected.r);
    const halfWidth = Math.min(width / 2, A.R * cam.zoom + 5);
    const halfHeight = Math.min(height / 2, 44 * cam.zoom + 5);
    if (Math.abs(cam.x + x * cam.zoom) + halfWidth > width / 2 ||
        Math.abs(cam.y + y * cam.zoom) + halfHeight > height / 2) {
      cam.x = -x * cam.zoom;
      cam.y = -y * cam.zoom;
    }
    updateCamera();
  }
  function zoom(factor, x = width / 2, y = height / 2) {
    autoFit = false;
    const old = cam.zoom; cam.zoom = Math.max(.08, Math.min(3, old * factor));
    const ratio = cam.zoom / old;
    cam.x = x - width / 2 - (x - width / 2 - cam.x) * ratio;
    cam.y = y - height / 2 - (y - height / 2 - cam.y) * ratio;
    updateCamera();
  }
  function renderBoard(newKey) {
    regionCache = E.regionIndex(state);
    $('slots').innerHTML = state.ended ? '' : E.frontier(state).map(cell => {
      const [x, y] = A.position(cell.q, cell.r), id = E.key(cell.q, cell.r);
      return `<g transform="translate(${x} ${y})" data-cell="${id}"><title>${t('slot', cell)}</title><polygon class="slot" points="${A.hex}"/><path class="slot-plus" d="M-4 0h8M0-4v8"/></g>`;
    }).join('');
    for (const [id, node] of tileNodes) if (!state.board[id]) { node.remove(); tileNodes.delete(id); }
    Object.values(state.board).sort((a, b) => A.position(a.q, a.r)[1] - A.position(b.q, b.r)[1]).forEach(cell => {
      const id = E.key(cell.q, cell.r), signature = `${cell.variant}:${cell.type}:${cell.edges.join('')}`;
      let node = tileNodes.get(id);
      if (!node) { node = document.createElementNS('http://www.w3.org/2000/svg','g'); tileNodes.set(id, node); }
      if (node.dataset.signature !== signature) { node.innerHTML = A.art(cell); node.dataset.signature = signature; }
      const [x, y] = A.position(cell.q, cell.r); node.setAttribute('transform',`translate(${x} ${y})`);
      node.classList.toggle('new-tile', id === newKey); $('tiles').append(node);
    });
    renderGhost();
  }
  function renderQuests(result = null) {
    const sizes = (regionCache || E.regionIndex(state)).largest, names = { f: 'forestGoal', v: 'villageGoal', w: 'riverGoal' };
    $('quests').innerHTML = Object.keys(names).map(type => {
      const future = result?.valid ? result.sizes[type] : sizes[type], growth = future > sizes[type], done = result?.finished?.includes(type);
      return `<div class="quest${growth ? ' quest-growing' : ''}${done ? ' quest-ready' : ''}" data-type="${type}"><div class="quest-icon" aria-hidden="true"><svg viewBox="0 0 30 36">${questIcons[type]}</svg></div><div><div class="quest-line"><span>${t(names[type])}</span><strong>${sizes[type]}${growth ? ` <em>→ ${future}</em>` : ''} / ${state.goals[type]}</strong></div><div class="progress" role="progressbar" aria-label="${t(names[type])}" aria-valuemin="0" aria-valuemax="${state.goals[type]}" aria-valuenow="${sizes[type]}"><b style="width:${Math.min(100, future / state.goals[type] * 100)}%"></b><i style="width:${Math.min(100, sizes[type] / state.goals[type] * 100)}%"></i></div></div></div>`;
    }).join('');
  }
  function renderGhost() {
    const cell = selected || hovered;
    $('preview-card').hidden = !cell || state.ended;
    $('onboarding').hidden = state.placed > 0 || !!cell || state.ended;
    for (const node of $('slots').children) {
      const [q,r] = node.dataset.cell.split(',').map(Number);
      node.classList.toggle('slot-blocked', !E.evaluate(state,q,r,rotation).valid);
      node.classList.toggle('slot-selected', !!cell && q === cell.q && r === cell.r);
    }
    if (!cell || state.ended) { $('ghost').innerHTML = ''; $('place').disabled = true; renderQuests(); return; }
    const result = E.preview(state, cell.q, cell.r, rotation, regionCache || E.regionIndex(state)), [x, y] = A.position(cell.q, cell.r);
    const lines = (result.matched || []).map(i => `<path d="M${A.vertices[i].join(' ')} ${A.vertices[(i + 1) % 6].join(' ')}" stroke="#4f7853" stroke-width="4"/>`).join('');
    const gaps = (result.mismatched || []).map(i => `<path d="M${A.vertices[i].join(' ')} ${A.vertices[(i + 1) % 6].join(' ')}" stroke="#ae795a" stroke-width="3" stroke-dasharray="3 4"/>`).join('');
    $('ghost').innerHTML = `<g transform="translate(${x} ${y})">
      ${A.art(E.current(state, rotation))}
      <polygon class="ghost-outline ${result.valid ? 'ghost-valid' : 'ghost-invalid'}" points="${A.hex}"/>
      ${lines}${gaps}
      <g transform="translate(29 -25)" stroke="#fffbed" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
        <circle r="12" fill="${result.valid ? '#44693f' : '#a14a35'}" stroke-width="2"/>
        <path d="${result.valid ? 'M-6 0L-2 5 6-5' : 'M-5-5 5 5M5-5-5 5'}" fill="none"/>
      </g>
    </g>`;
    $('preview-card').classList.toggle('blocked', !result.valid);
    $('preview-card').innerHTML = result.valid ? `<strong>+${result.gained}</strong><span>${result.perfect ? t('perfect') : t('previewEdges',{n:result.matched.length,total:result.neighbors})}</span>${result.bonusTiles ? `<b>${t('previewBonus',{n:result.bonusTiles})}</b>` : ''}` : `<span>${t('invalidPreview')}</span>`;
    renderQuests(result);
    $('place').disabled = !selected || !result.valid;
    if (selected) setStatus(result.valid ? result.bonusTiles ? 'rewardPreview' : 'preview' : result.reason,
      { n: result.matched?.length || 0, points: result.gained, tiles: result.bonusTiles });
  }
  function renderUI() {
    $('score').textContent = state.score.toLocaleString(I.language);
    $('remaining').textContent = state.mode === 'free' ? '∞' : state.remaining;
    $('mode-badge').textContent = t(state.mode); $('completed').textContent = t('done', { n: state.completed });
    $('map-number').textContent = t('mapCount', { n: Object.keys(state.board).length });
    renderQuests();
    const chapter = chapterFor(state.placed), nextChapter = chapters[chapter + 1];
    $('chapter-badge').textContent = `${String(chapter + 1).padStart(2,'0')} / ${t(`chapter${chapter}`)}`;
    $('chapter-title').textContent = t(`chapter${chapter}`);
    $('chapter-next').textContent = nextChapter ? t('chapterNext',{n:nextChapter-state.placed,name:t(`chapter${chapter+1}`)}) : t('chapterFull');
    $('chapter-progress').style.width = `${nextChapter ? (state.placed-chapters[chapter])/(nextChapter-chapters[chapter])*100 : 100}%`;
    $('chapter-art').innerHTML = A.chapterArt(chapter);
    $('remaining').classList.toggle('low-supply',state.mode==='classic' && state.remaining<=6);
    $('tile-preview').innerHTML = A.preview(E.current(state, rotation));
    $('tile-name').textContent = t(E.current(state).type); $('rotation-label').textContent = t('rotation', { n: rotation + 1 });
    $('tile-short-name').textContent = t(`${E.current(state).type}Short`);
    $('next-previews').innerHTML = state.queue.slice(1).map(item => A.preview(E.tile(item.index, 0, item.variant))).join('');
    $('swap-label').textContent = t('swap', { n: state.swaps });
    $('swap').disabled = state.swaps <= 0 || state.ended; $('undo').disabled = !state.actions.length;
    $('swap').setAttribute('aria-label', t('swap', { n: state.swaps })); $('swap').title = t('swap', { n: state.swaps });
    $('rotate-left').disabled = $('rotate-right').disabled = state.ended;
    $('hint').disabled = state.ended;
    $('sound').setAttribute('aria-label', t(sound ? 'soundOn' : 'soundOff')); $('sound').title = t(sound ? 'soundOn' : 'soundOff');
    $('sound').setAttribute('aria-pressed', String(sound));
    $('sound').innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4Z"/>${sound ? '<path d="M15 8q5 4 0 8m3-11q8 7 0 14"/>' : '<path d="m16 9 5 6m0-6-5 6"/>'}</svg>`;
    $('save-status').textContent = t(saveOK ? 'saved' : 'unsaved');
    $('status').textContent = t(statusKey, statusValues);
  }
  function chime(celebrate = false) {
    if (!sound || document.hidden) return;
    try {
      audio ||= new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume().catch(() => {});
      const notes = celebrate ? [523.25, 659.25, 783.99] : [392, 523.25];
      notes.forEach((hz, i) => {
        const oscillator = audio.createOscillator(), gain = audio.createGain(), start = audio.currentTime + i * .085;
        oscillator.type = 'sine'; oscillator.frequency.value = hz;
        gain.gain.setValueAtTime(0, start); gain.gain.linearRampToValueAtTime(.035, start + .02); gain.gain.exponentialRampToValueAtTime(.0001, start + .5);
        oscillator.connect(gain); gain.connect(audio.destination); oscillator.start(start); oscillator.stop(start + .55);
      });
    } catch { sound = false; renderUI(); }
  }
  function choose(cell) { if (state.ended) return; selected = cell; hovered = null; renderGhost(); }
  function rotate(by) { if (state.ended) return; rotation = (rotation + by + 6) % 6; renderUI(); renderGhost(); save(); }
  function place() {
    if (!selected || state.ended) return;
    const previousChapter = chapterFor(state.placed), cell = selected, result = E.apply(state, { kind: 'place', ...cell, rotation });
    if (!result.ok) { setStatus(result.reason || 'select'); return; }
    selected = hovered = null; rotation = 0;
    renderBoard(E.key(cell.q, cell.r)); renderUI(); save();
    if (autoFit) fit();
    setStatus(result.finished.length ? state.mode === 'free' ? 'questDoneFree' : 'questDone' : 'placed', { n: result.finished.length * 5, points: result.gained });
    if (chapterFor(state.placed)>previousChapter) setStatus('chapterReached',{name:t(`chapter${chapterFor(state.placed)}`),points:result.gained});
    result.finished.forEach(type => document.querySelector(`.quest[data-type="${type}"]`)?.classList.add('quest-complete'));
    const [fx,fy] = A.position(cell.q,cell.r);
    $('floating-score').style.left = `${Math.max(18,Math.min(width-85,width/2+cam.x+fx*cam.zoom))}px`;
    $('floating-score').style.top = `${Math.max(55,Math.min(height-45,height/2+cam.y+fy*cam.zoom-30))}px`;
    $('floating-score').textContent = `+${result.gained}`; $('floating-score').classList.remove('show');
    void $('floating-score').offsetWidth; $('floating-score').classList.add('show');
    clearTimeout(scoreTimer); scoreTimer = setTimeout(() => $('floating-score').classList.remove('show'), 1400);
    chime(result.finished.length > 0 || result.perfect);
    if (state.ended) { setStatus(state.remaining <= 0 ? 'endStatus' : 'limitStatus'); clearTimeout(endTimer); endTimer = setTimeout(() => { if (state.ended) openDialog('end'); }, 550); }
  }
  function clearScore() {
    clearTimeout(scoreTimer);
    $('floating-score').classList.remove('show');
  }
  function undo() {
    if (!state.actions.length) return;
    clearScore(); clearTimeout(endTimer); state = E.undo(state); rotation = 0; selected = hovered = null;
    renderBoard(); renderUI(); save(); setStatus('undone');
    if (autoFit) fit();
  }
  function newGame(mode) {
    clearScore(); clearTimeout(endTimer); state = E.create(Date.now() >>> 0, mode); selected = hovered = null; rotation = 0;
    closeDialog(); renderBoard(); renderUI(); fit(); save(); setStatus('select');
  }
  function addButton(parent, label, handler, primary = false) {
    const button = document.createElement('button'); button.type = 'button'; button.textContent = label;
    if (primary) button.className = 'primary'; button.addEventListener('click', handler); parent.append(button);
  }
  function renderDialog() {
    const content = $('dialog-content'); content.replaceChildren();
    $('dialog-title').textContent = t(dialogKind === 'help' ? 'helpTitle' : dialogKind === 'end' ? 'endTitle' : 'newTitle');
    const paragraph = (text, cls) => { const p = document.createElement('p'); p.textContent = text; if (cls) p.className = cls; content.append(p); };
    if (dialogKind === 'swap') {
      $('dialog-title').textContent = t('swap', { n: state.swaps });
      paragraph(t('tradeRule'));
      const queue = document.createElement('div');
      queue.className = 'trade-options';
      content.append(queue);
      state.queue.forEach((item, index) => {
        const tile = E.tile(item.index, index ? 0 : rotation, item.variant);
        const option = document.createElement(index ? 'button' : 'div');
        option.innerHTML = A.preview(tile);
        const caption = document.createElement('span');
        caption.textContent = (index ? t('next') + ' ' + index : t('current')) + ' · ' + t(tile.type + 'Short');
        option.append(caption);
        if (index) option.onclick = () => swapTile(index);
        queue.append(option);
      });
      addButton(content, t('discard'), () => swapTile(0));
    } else if (dialogKind === 'help') {
      // The two examples differ only in the rotation of the right-hand river.
      const pair = turn => A.art(E.tile(6, 0, 1)) +
        `<g transform="translate(${A.position(1, 0)})">${A.art(E.tile(6, turn, 3))}</g>`;
      content.innerHTML = `<svg class="river-lesson" viewBox="-65 -48 495 138" aria-hidden="true">
        ${pair(1)}<g transform="translate(275 0)">${pair(0)}</g>
        <g fill="none" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">
          <path d="M166 24Q181 7 196 24L184 24M196 24L196 12" stroke="#8d774e"/>
          <path d="M-9 56L9 74M9 56L-9 74" stroke="#a14a35"/>
          <path d="M263 65L272 74 287 55" stroke="#547a41"/>
        </g></svg>`;
      const list = document.createElement('ol');
      ['help1','help2','help3','help4','tradeRule','help5'].forEach(key => { const li = document.createElement('li'); li.textContent = t(key); list.append(li); });
      content.append(list); paragraph(t('inspired'), 'help-key');
    } else {
      if (dialogKind === 'end') {
        const last = [...state.actions].reverse().find(action => action.kind === 'place');
        if (last) {
          const tile = state.board[E.key(last.q, last.r)];
          content.innerHTML = `<div class="last-tile">${A.preview(tile)}</div>`;
        }
        paragraph(String(state.score), 'result-score'); paragraph(t('endText', { n: state.placed, goals: state.completed })); paragraph(t('best', { n: best[state.mode] }), 'help-key');
      } else paragraph(t('newText'));
      const actions = document.createElement('div'); actions.className = 'dialog-actions'; content.append(actions);
      if (dialogKind === 'end') {
        addButton(actions, t('again'), () => openDialog('new'), true);
        addButton(actions, t('undo'), () => { closeDialog(); undo(); });
        addButton(actions, t('viewMap'), closeDialog);
        addButton(actions, t('postcard'), downloadPostcard);
      } else {
        addButton(actions, t('startClassic'), () => newGame('classic'), true);
        addButton(actions, t('startFree'), () => newGame('free'));
      }
    }
  }
  function openDialog(kind) {
    dialogKind = kind; if (!$('dialog').open) lastFocus = document.activeElement;
    renderDialog(); if (!$('dialog').open) $('dialog').showModal();
    $('dialog').scrollTop = 0;
  }
  function closeDialog() { $('dialog').close(); }
  $('dialog').addEventListener('close', () => { dialogKind = null; lastFocus?.focus?.(); });
  $('close-dialog').addEventListener('click', closeDialog);
  $('help').addEventListener('click', () => openDialog('help'));
  $('restart').addEventListener('click', () => openDialog('new'));
  $('rotate-left').addEventListener('click', () => rotate(-1)); $('rotate-right').addEventListener('click', () => rotate(1));
  $('place').addEventListener('click', place); $('undo').addEventListener('click', undo);
  function hint() {
    if (state.ended) return;
    const move = E.suggest(state);
    if (!move) { setStatus('noHint'); return; }
    rotation = move.rotation; renderUI(); choose({q:move.q,r:move.r});
    board.focus({preventScroll:true});
    if (!autoFit) revealSelection();
    save();
  }
  function downloadPostcard() {
    const svg=A.postcard(Object.values(state.board),t('name'),`${t(`chapter${chapterFor(state.placed)}`)} · ${t('mapCount',{n:Object.keys(state.board).length})} · ${state.score}`);
    const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml;charset=utf-8'})), link=document.createElement('a');
    link.href=url;link.download=`hex-meadow-${state.seed}-${state.placed}.svg`;document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1500);setStatus('postcardSaved');
  }
  $('hint').addEventListener('click',hint);$('postcard').addEventListener('click',downloadPostcard);
  $('swap').addEventListener('click', () => openDialog('swap'));
  function swapTile(index) {
    const action = index ? { kind: 'trade', index } : { kind: 'swap' };
    if (!E.apply(state, action).ok) return;
    closeDialog();
    rotation = 0; renderUI(); renderGhost(); save(); if (!selected) setStatus('swapped');
    if (state.ended) { renderBoard(); setStatus('limitStatus'); openDialog('end'); }
  }
  $('fit').addEventListener('click', fit); $('zoom-in').addEventListener('click', () => zoom(1.2)); $('zoom-out').addEventListener('click', () => zoom(1 / 1.2));
  $('sound').addEventListener('click', () => { sound = !sound; if (!sound && audio) audio.suspend().catch(() => {}); renderUI(); chime(); });
  function pointerCell(event) {
    const element = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-cell]');
    if (!element || !board.contains(element)) return null;
    const [q, r] = element.dataset.cell.split(',').map(Number); return { q, r };
  }
  const pointerDistance = () => { const values = [...pointers.values()]; return Math.hypot(values[0].x - values[1].x, values[0].y - values[1].y); };
  board.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    board.focus({ preventScroll: true }); board.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.size === 1) gesture = { x: event.clientX, y: event.clientY, cx: cam.x, cy: cam.y, moved: false };
    else { pinching = true; gesture = { distance: pointerDistance(), moved: true }; }
  });
  board.addEventListener('pointermove', event => {
    if (!pointers.has(event.pointerId)) {
      if (event.pointerType !== 'mouse' || selected) return;
      const cell = pointerCell(event);
      if (JSON.stringify(cell) !== JSON.stringify(hovered)) { hovered = cell; renderGhost(); }
      return;
    }
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.size >= 2) {
      const distance = pointerDistance(), values = [...pointers.values()], rect = board.getBoundingClientRect();
      if (gesture.distance > 0) zoom(distance / gesture.distance, (values[0].x + values[1].x) / 2 - rect.left, (values[0].y + values[1].y) / 2 - rect.top);
      gesture.distance = distance; return;
    }
    if (pinching) return;
    const dx = event.clientX - gesture.x, dy = event.clientY - gesture.y;
    if (Math.hypot(dx, dy) > 6) gesture.moved = true;
    if (gesture.moved) { autoFit = false; cam.x = gesture.cx + dx; cam.y = gesture.cy + dy; board.classList.add('dragging'); updateCamera(); }
  });
  function releasePointer(event, cancelled = false) {
    if (!pointers.has(event.pointerId)) return;
    if (!cancelled && !pinching && !gesture?.moved) { const cell = pointerCell(event); if (cell) choose(cell); }
    pointers.delete(event.pointerId);
    if (board.hasPointerCapture(event.pointerId)) board.releasePointerCapture(event.pointerId);
    if (!pointers.size) { gesture = null; pinching = false; board.classList.remove('dragging'); }
  }
  board.addEventListener('pointerup', event => releasePointer(event)); board.addEventListener('pointercancel', event => releasePointer(event, true));
  board.addEventListener('lostpointercapture', event => releasePointer(event, true));
  board.addEventListener('pointerleave', () => { if (!pointers.size) { hovered = null; renderGhost(); } });
  board.addEventListener('wheel', event => { event.preventDefault(); const rect = board.getBoundingClientRect(); zoom(Math.exp(-event.deltaY * .0015), event.clientX - rect.left, event.clientY - rect.top); }, { passive: false });
  document.addEventListener('keydown', event => {
    if ($('dialog').open || event.ctrlKey || event.altKey || event.metaKey || /INPUT|TEXTAREA|SELECT/.test(event.target.tagName)) return;
    const key = event.key.toLowerCase();
    if (['q','e','r'].includes(key)) { event.preventDefault(); rotate(key === 'q' ? -1 : 1); }
    else if (key === 'h') { event.preventDefault(); hint(); }
    else if (key === 'escape') { selected = hovered = null; renderGhost(); setStatus('select'); }
    else if (event.target === board && key === 'enter') { event.preventDefault(); place(); }
    else if (event.target === board && key.startsWith('arrow') && !state.ended) {
      event.preventDefault(); const cells = E.frontier(state); if (!cells.length) return;
      if (!selected) choose(cells[0]);
      else {
        const dir = { arrowleft: [-1,0], arrowright: [1,0], arrowup: [0,-1], arrowdown: [0,1] }[key];
        const p = A.position(selected.q, selected.r);
        const candidates = cells.map(c => { const xy = A.position(c.q, c.r), dx = xy[0] - p[0], dy = xy[1] - p[1], along = dx * dir[0] + dy * dir[1]; return { c, along, weight: Math.hypot(dx,dy) + Math.abs(dx * dir[1] - dy * dir[0]) * 1.5 }; }).filter(c => c.along > 1).sort((a,b) => a.weight - b.weight);
        if (candidates.length) choose(candidates[0].c);
      }
      if (selected && !autoFit) revealSelection();
    }
  });
  window.addEventListener('boopland:languagechange', () => { renderUI(); renderBoard(); if (dialogKind) renderDialog(); });
  document.addEventListener('visibilitychange', () => { document.documentElement.classList.toggle('background-paused', document.hidden); if (document.hidden) { if (audio) audio.suspend().catch(() => {}); pointers.clear(); gesture = null; pinching = false; board.classList.remove('dragging'); if (!saveOK) save(); } });
  window.addEventListener('pagehide', () => { if (!saveOK) save(); });
  new ResizeObserver(resize).observe(stage);
  renderUI(); renderBoard(); resize(); save();
  if (state.ended) setStatus(state.remaining <= 0 ? 'endStatus' : 'limitStatus');
})();
