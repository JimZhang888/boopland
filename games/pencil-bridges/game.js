(() => {
  'use strict';
  const E = window.PencilBridges, definitions = window.PencilBridgeLevels, I = window.BooplandI18n;
  const puzzles = definitions.map(E.build), storageKey = 'boopland-pencil-bridges-v1';
  const $ = id => document.getElementById(id), t = (key, values) => I.t(`pencil-bridges.${key}`, values);
  const svg = $('board'), ns = 'http://www.w3.org/2000/svg';
  let storageAvailable = true, raw = null, corrupted = false;
  try { raw = localStorage.getItem(storageKey); if (raw) { const parsed = JSON.parse(raw); corrupted = parsed?.version !== 1 || !Array.isArray(parsed?.runs); } } catch { if (raw) corrupted = true; else storageAvailable = false; }
  const progress = E.restoreProgress(puzzles, raw);
  let selected = null, erasing = false, hintedEdge = null, pointer = null;
  let status = { key: corrupted ? 'recovered' : raw ? 'resumed' : 'ready', values: { level: progress.current + 1 }, type: '' };
  let lastTime = performance.now(), saveTicks = 0;
  const puzzle = () => puzzles[progress.current], session = () => progress.runs[progress.current];
  const islandName = id => String.fromCharCode(65 + id);
  const timeText = seconds => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
  function setStatus(key, values = {}, type = '') { status = { key, values, type }; renderStatus(); }
  function renderStatus() { $('status').textContent = t(status.key, status.values); $('status').className = `status ${status.type}`; }
  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify(progress)); storageAvailable = true; } catch { storageAvailable = false; }
    $('save-note').textContent = storageAvailable ? '' : t('savedNotAvailable');
  }
  function svgElement(name, attributes = {}, text) {
    const node = document.createElementNS(ns, name);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function shore(radius) {
    const r = radius;
    return `M ${-r} 0 C ${-r - 1} ${-r * .6} ${-r * .5} ${-r - 1} 0 ${-r} C ${r * .65} ${-r + .8} ${r + .6} ${-r * .5} ${r} 0 C ${r - .4} ${r * .6} ${r * .45} ${r + 1} 0 ${r} C ${-r * .6} ${r - .4} ${-r + .3} ${r * .5} ${-r} 0 Z`;
  }
  function renderBoard() {
    const p = puzzle(), s = session(), result = E.analyze(p, s.values);
    const w = Math.max(1, $('board-wrap').clientWidth), h = Math.max(1, $('board-wrap').clientHeight);
    // Let sparse maps spread out, while retaining room for the focus ring on the coast.
    const cols = Math.max(1, p.width - 1), rows = Math.max(1, p.height - 1);
    const radius = Math.min(45, w / (cols * 3.6 + 2.5), h / (rows * 3.6 + 2.5));
    const margin = Math.max(27, radius * 1.52);
    const gap = Math.min((w - 2 * margin) / cols, (h - 2 * margin) / rows, 238);
    const r = Math.max(14, Math.min(45, gap * .32, margin - 6, margin / 1.47));
    const left = (w - gap * (p.width - 1)) / 2, top = (h - gap * (p.height - 1)) / 2;
    const points = p.islands.map(n => ({ x: left + n.x * gap, y: top + n.y * gap }));
    const active = document.activeElement?.getAttribute('data-node');
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.replaceChildren();
    const sand = svgElement('radialGradient', { id:'sand', cx:'.37', cy:'.26', r:'.76' });
    for (const [offset, color] of [[0,'#fff6d0'],[.78,'#f6dc9b'],[1,'#ebbf75']]) {
      sand.append(svgElement('stop', { offset, 'stop-color':color }));
    }
    svg.append(sand);
    // Keep shallows below all bridges and outside their pointer hit areas.
    if (gap >= 62) for (const { x, y } of points) {
      const pool = svgElement('g', { transform:`translate(${x} ${y}) scale(${r/23})`, class:'shallows', 'aria-hidden':'true' });
      pool.append(svgElement('path', { d:'M-30 0Q-29-23-4-25C20-27 37-9 29 7Q23 29-3 27Q-32 25-30 0Z', fill:'#99cbc2' }));
      pool.append(svgElement('path', { d:'M-29-12Q-36-2-29 10M-23 17Q-14 26 1 25M12 24Q25 21 28 10M30-5Q28-14 22-17M-24-15L-20-19', fill:'none', stroke:'#fffdf1', 'stroke-width':1.6 }));
      svg.append(pool);
    }
    const visibleNeighbors = selected === null ? [] : p.incident[selected].map(id => p.edges[id].a === selected ? p.edges[id].b : p.edges[id].a);
    if (selected !== null) for (const id of p.incident[selected]) {
      const e = p.edges[id], a = points[e.a], b = points[e.b];
      svg.append(svgElement('path', { d: `M${a.x} ${a.y}L${b.x} ${b.y}`, class: 'guide' }));
    }
    for (const e of p.edges) {
      if (!s.values[e.id]) continue;
      const a = points[e.a], b = points[e.b];
      const group = svgElement('g', { 'data-edge': e.id, 'aria-hidden': 'true' });
      const offsets = s.values[e.id] === 2 ? [-4, 4] : [0];
      for (const offset of offsets) {
        const dx = e.horizontal ? 0 : offset, dy = e.horizontal ? offset : 0;
        const d = `M${a.x + dx} ${a.y + dy}L${b.x + dx} ${b.y + dy}`;
        group.append(svgElement('path', { d, class:'bridge' }));
        group.append(svgElement('path', { d, class:'bridge-echo' }));
      }
      group.append(svgElement('path', { d: `M${a.x} ${a.y}L${b.x} ${b.y}`, class: 'edge-hit' }));
      svg.append(group);
    }
    for (const n of p.islands) {
      const point = points[n.id], complete = result.degrees[n.id] === n.need;
      const highlighted = hintedEdge !== null && (p.edges[hintedEdge].a === n.id || p.edges[hintedEdge].b === n.id);
      const label = t('islandLabel', { id: islandName(n.id), row: n.y + 1, col: n.x + 1, need: n.need, have: result.degrees[n.id], state: t(selected === n.id ? 'islandSelected' : complete ? 'islandDone' : 'islandOpen') });
      const node = svgElement('g', { transform: `translate(${point.x} ${point.y})`, class: `island${complete ? ' complete' : ''}${selected === n.id ? ' selected' : ''}${visibleNeighbors.includes(n.id) ? ' neighbor' : ''}${highlighted ? ' hinted' : ''}`, 'data-node': n.id, tabindex: '0', role: 'button', 'aria-label': label, 'aria-pressed': selected === n.id });
      node.append(svgElement('circle', { r: Math.min(gap * .47, Math.max(22, r + 3)), class: 'touch-target' }));
      node.append(svgElement('path', { d: shore(r), class: 'shore' }));
      node.append(svgElement('path', { d: shore(r - 2.5), class: 'pencil', transform: 'rotate(5)' }));
      node.append(svgElement('path', { d: 'M-18 4q2 2 4 2m25-17 4 1m-2 23 5-2', class: 'shore-marks', 'aria-hidden': 'true', transform: 'scale(' + (r / 23) + ')' }));
      node.append(svgElement('path', { d: 'M-22 16q3 2 7 1m28-38q5 1 7 4', class: 'coast-marks', 'aria-hidden': 'true', transform: 'scale(' + (r / 23) + ')' }));
      node.append(svgElement('circle', { r: r + 4, class: 'focus-ring' }));
      node.append(svgElement('text', { x: 0, y: 1, style: `font-size:${Math.min(38, r * 1.06)}px` }, n.need));
      node.append(svgElement('text', { x: -r * .48, y: -r * .54, style: `font-size:${Math.max(7, r * .34)}px;font-weight:400;fill:#60532e` }, islandName(n.id)));
      if (complete) node.append(svgElement('text', { x: r * .47, y: r * .51, class: 'complete-mark', style: `font-size:${Math.max(8, r * .51)}px` }, '✓'));
      svg.append(node);
    }
    if (active !== null && active !== undefined) svg.querySelector(`[data-node="${active}"]`)?.focus({ preventScroll: true });
  }
  function renderMeta() {
    const p = puzzle(), s = session(), result = E.analyze(p, s.values), tier = definitions[progress.current].tier;
    $('level-number').textContent = `${String(progress.current + 1).padStart(2, '0')} / 24`;
    $('level-number').setAttribute('aria-label', t('levelCount', { level: progress.current + 1 }));
    $('chapter-name').textContent = t(`chapter${tier}`);
    $('journey-title').textContent = t(`chapter${tier}`);
    $('lesson').textContent = t(`lesson${tier}`);
    $('island-count').textContent = t('islandCount', { count: result.satisfied, total: p.islands.length });
    $('completed-count').textContent = t('completionCount', { count: progress.completed.length });
    $('clock').textContent = timeText(s.elapsed);
    $('clock').setAttribute('aria-label', t('timeLabel', { time: timeText(s.elapsed) }));
    $('undo-button').disabled = !s.history.length;
    $('hint-button').disabled = result.won;
    $('erase-button').setAttribute('aria-pressed', erasing);
    $('save-note').textContent = storageAvailable ? '' : t('savedNotAvailable');
  }
  function render() { renderMeta(); renderBoard(); renderStatus(); }
  function refreshWin() {
    const all = progress.completed.length === definitions.length;
    $('win-title').textContent = t(all ? 'allVictory' : 'victory');
    $('win-description').textContent = t(all ? 'allDescription' : 'winDescription', { level: progress.current + 1, count: puzzle().islands.length });
    $('win-stats').textContent = t('winStats', { time: timeText(session().elapsed), moves: session().moves, hints: session().hints });
    $('next-button').hidden = all;
  }
  function openDialog(id) { const d = $(id); if (!d.open) d.showModal(); lastTime = performance.now(); }
  function showWin() { refreshWin(); openDialog('win-dialog'); }
  function accept(result, hint = false) {
    if (!result.ok) { setStatus(result.error, {}, 'error'); return; }
    progress.runs[progress.current] = result.session;
    selected = null;
    hintedEdge = hint ? result.edgeId : null;
    if (result.analysis.won && !progress.completed.includes(progress.current)) progress.completed.push(progress.current);
    if (result.analysis.disconnected) setStatus('disconnected', { count: result.analysis.components }, 'error');
    else if (result.edgeId !== undefined) {
      const e = puzzle().edges[result.edgeId];
      setStatus(hint ? result.repaired ? 'repaired' : 'hinted' : 'moved', { a: islandName(e.a), b: islandName(e.b), count: result.session.values[e.id] }, hint ? 'hint' : '');
    } else setStatus('undone');
    save(); render();
    if (result.analysis.won) showWin();
  }
  function join(a, b, erase = erasing) {
    const result = E.connect(puzzle(), session(), a, b, erase);
    selected = null; hintedEdge = null;
    accept(result); renderBoard();
  }
  function choose(id) {
    if (E.analyze(puzzle(), session().values).won) { setStatus('finished'); return; }
    hintedEdge = null;
    if (selected === id) { selected = null; setStatus(erasing ? 'eraseOn' : 'ready'); }
    else if (selected === null) {
      selected = id;
      const result = E.analyze(puzzle(), session().values);
      setStatus('selected', { a: islandName(id), remaining: puzzle().islands[id].need - result.degrees[id] });
    } else { join(selected, id); return; }
    renderBoard();
  }
  function toggleErase() { erasing = !erasing; selected = null; hintedEdge = null; setStatus(erasing ? 'eraseOn' : 'drawOn'); render(); }
  function doUndo() { hintedEdge = null; accept(E.undo(puzzle(), session())); }
  function doHint() { accept(E.hint(puzzle(), session(), definitions[progress.current].solution), true); }
  function renderLevels() {
    const list = $('level-list'); list.replaceChildren();
    for (let tier = 0; tier < 4; tier++) {
      const section = document.createElement('section'); section.className = 'level-section';
      const heading = document.createElement('h3'); heading.textContent = t(`chapter${tier}`); section.append(heading);
      const grid = document.createElement('div'); grid.className = 'level-grid';
      for (let i = tier * 6; i < tier * 6 + 6; i++) {
        const done = progress.completed.includes(i), current = i === progress.current;
        const button = document.createElement('button'); button.className = `level-cell${done ? ' done' : ''}${current ? ' current' : ''}`;
        button.textContent = String(i + 1).padStart(2, '0'); button.dataset.level = i;
        button.setAttribute('aria-label', t('levelAria', { level: i + 1, chapter: t(`chapter${tier}`), state: t(done ? 'levelComplete' : current ? 'levelCurrent' : 'levelOpen') }));
        if (current) button.setAttribute('aria-current', 'step');
        button.addEventListener('click', () => { $('levels-dialog').close(); loadLevel(i); });
        grid.append(button);
      }
      section.append(grid); list.append(section);
    }
  }
  function loadLevel(index) {
    save(); progress.current = index; selected = null; hintedEdge = null; erasing = false; lastTime = performance.now();
    const result = E.analyze(puzzle(), session().values);
    setStatus(result.won ? 'finished' : result.disconnected ? 'disconnected' : session().moves ? 'resumed' : 'ready', { level: index + 1, count: result.components }, result.disconnected ? 'error' : '');
    save(); render();
  }
  function showLevels() { renderLevels(); openDialog('levels-dialog'); }
  function targetAt(event) { return document.elementFromPoint(event.clientX, event.clientY); }
  svg.addEventListener('pointerdown', event => {
    if (event.button !== 0 || !event.isPrimary) return;
    const node = event.target.closest('[data-node]');
    pointer = { id: event.pointerId, node: node ? Number(node.dataset.node) : null, x: event.clientX, y: event.clientY };
    svg.setPointerCapture(event.pointerId);
  });
  svg.addEventListener('pointerup', event => {
    if (!pointer || pointer.id !== event.pointerId) return;
    const origin = pointer; pointer = null;
    if (svg.hasPointerCapture(event.pointerId)) svg.releasePointerCapture(event.pointerId);
    const target = targetAt(event), node = target?.closest('[data-node]');
    if (node && svg.contains(node)) {
      const end = Number(node.dataset.node);
      if (origin.node !== null && origin.node !== end) join(origin.node, end);
      else if (origin.node === end) choose(end);
    } else if (origin.node === null && Math.hypot(event.clientX - origin.x, event.clientY - origin.y) < 12) {
      const edge = target?.closest('[data-edge]');
      if (edge && svg.contains(edge)) { const e = puzzle().edges[Number(edge.dataset.edge)]; join(e.a, e.b); }
    }
  });
  svg.addEventListener('pointercancel', () => { pointer = null; });
  svg.addEventListener('contextmenu', event => {
    const edge = event.target.closest('[data-edge]');
    if (edge) { event.preventDefault(); const e = puzzle().edges[Number(edge.dataset.edge)]; join(e.a, e.b, true); }
  });
  svg.addEventListener('click', event => { if (event.detail === 0 && !event.pointerType) { const node = event.target.closest('[data-node]'); if (node) choose(Number(node.dataset.node)); } });
  svg.addEventListener('keydown', event => {
    const node = event.target.closest('[data-node]'); if (!node) return;
    const id = Number(node.dataset.node);
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); choose(id); return; }
    const directions = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    if (!directions[event.key]) return;
    event.preventDefault();
    const [dx, dy] = directions[event.key], source = puzzle().islands[id];
    const candidates = puzzle().islands.filter(n => (n.x - source.x) * dx + (n.y - source.y) * dy > 0);
    candidates.sort((a, b) => {
      const score = n => Math.abs((n.x - source.x) * dy - (n.y - source.y) * dx) * 100 + Math.abs(n.x - source.x) + Math.abs(n.y - source.y);
      return score(a) - score(b);
    });
    if (candidates[0]) svg.querySelector(`[data-node="${candidates[0].id}"]`).focus({ preventScroll: true });
  });
  document.addEventListener('keydown', event => {
    if (document.querySelector('dialog[open]') || event.altKey || event.metaKey || event.ctrlKey && event.key.toLowerCase() !== 'z') return;
    if (event.key === 'Escape') { selected = null; hintedEdge = null; setStatus(erasing ? 'eraseOn' : 'ready'); renderBoard(); }
    else if (event.key.toLowerCase() === 'z') { event.preventDefault(); doUndo(); }
    else if (event.key.toLowerCase() === 'h') { event.preventDefault(); doHint(); }
    else if (event.key.toLowerCase() === 'e') { event.preventDefault(); toggleErase(); }
  });
  $('undo-button').addEventListener('click', doUndo);
  $('hint-button').addEventListener('click', doHint);
  $('erase-button').addEventListener('click', toggleErase);
  $('levels-button').addEventListener('click', showLevels);
  $('help-button').addEventListener('click', () => openDialog('help-dialog'));
  $('restart-button').addEventListener('click', () => openDialog('restart-dialog'));
  $('confirm-restart').addEventListener('click', () => {
    progress.runs[progress.current] = E.createSession(puzzle()); selected = null; hintedEdge = null; erasing = false;
    $('restart-dialog').close(); setStatus('ready'); lastTime = performance.now(); save(); render();
  });
  $('start-button').addEventListener('click', () => $('help-dialog').close());
  for (const button of document.querySelectorAll('.close-dialog')) button.addEventListener('click', () => button.closest('dialog').close());
  for (const dialog of document.querySelectorAll('dialog')) dialog.addEventListener('close', () => {
    lastTime = performance.now();
    if (dialog.id === 'help-dialog') { progress.introSeen = true; save(); }
    if (dialog.id === 'win-dialog' && E.analyze(puzzle(), session().values).won) setStatus('finished');
  });
  $('next-button').addEventListener('click', () => {
    $('win-dialog').close();
    let next = (progress.current + 1) % definitions.length;
    for (let step = 0; step < definitions.length; step++, next = (next + 1) % definitions.length) if (!progress.completed.includes(next)) break;
    loadLevel(next);
  });
  $('win-levels').addEventListener('click', () => { $('win-dialog').close(); showLevels(); });
  new ResizeObserver(() => renderBoard()).observe($('board-wrap'));
  window.addEventListener('boopland:languagechange', () => { render(); if ($('levels-dialog').open) renderLevels(); if ($('win-dialog').open) refreshWin(); });
  document.addEventListener('visibilitychange', () => { lastTime = performance.now(); if (document.hidden) save(); });
  window.addEventListener('pagehide', save);
  setInterval(() => {
    const now = performance.now(), delta = Math.min(2, (now - lastTime) / 1000); lastTime = now;
    if (!document.hidden && !document.querySelector('dialog[open]') && !E.analyze(puzzle(), session().values).won) {
      session().elapsed += delta; renderMeta();
      if (++saveTicks % 8 === 0) save();
    }
  }, 1000);
  I.apply(); render();
  if (!progress.introSeen) openDialog('help-dialog');
  else if (E.analyze(puzzle(), session().values).won) showWin();
})();
