(function () {
  'use strict';
  const E = window.PencilKakuro, I = window.BooplandI18n;
  if (!E || !I || !window.PencilKakuroMessages || !window.PencilKakuroPuzzles) return; // Shared loader offers retry.
  const records = window.PencilKakuroPuzzles;
  const puzzles = records.filter(r => !r.id.startsWith('day-')).map(E.buildPuzzle);
  const deck = records.filter(r => r.id.startsWith('day-')).sort((a,b) => Number(a.id.split('-')[2]) - Number(b.id.split('-')[2]));
  const daily = id => id.startsWith('daily-');
  const today = () => E.dailyId(new Date());
  function prepareDay(id) {
    if (byId.has(id)) return;
    const page = E.dailyPuzzle(id, deck);
    if (page) byId.set(id,page);
  }
  function stamp(id) { return new Date(Number(id.slice(6)) * 86400000).toISOString().slice(5,10); }
  const byId = new Map(puzzles.map(p => [p.id, p]));
  const $ = id => document.getElementById(id);
  const t = (key, values) => I.t('pencilKakuro.' + key, values);
  if (!window.BooplandBook || !window.BooplandProgress) return;
  const saves = window.BooplandBook({
    pages: ['games', 'marks'],
    records: {
      completed(a, b) {
        if (!Number.isFinite(b?.seconds) || b.seconds < 0 || b.seconds > 2592000 ||
            !Number.isInteger(b.hints) || b.hints < 0 || b.hints > 100000) return a;
        return !a || b.seconds < a.seconds ? b : a;
      }
    },
    merge: trimDays
  });
  const STORE = 'boopland-pencil-kakuro-v1';
  const levels = ['easy', 'medium', 'hard'];
  const profile = { version: 1, activeId: puzzles[0].id, games: {}, completed: {}, route: null, marks: {}, flow: '' };
  let storageAvailable = true, wasResumed = false, corrupt = false;
  try {
    const raw = saves.getItem(STORE);
    if (raw) {
      const data = JSON.parse(raw);
      if (!data || data.version !== 1 || !data.games || typeof data.games !== 'object' || Array.isArray(data.games)) throw new Error('Invalid save');
      for (const id of Object.keys(data.games).filter(daily).slice(-7)) prepareDay(id);
      prepareDay(data.activeId);
      if (['across','down'].includes(data.flow)) profile.flow = data.flow;
      for (const p of byId.values()) restorePage(p, data);
      if (byId.has(data.activeId)) profile.activeId = data.activeId; else corrupt = true;
      wasResumed = !!profile.games[data.activeId];
      const r = data.route;
      if (r && Array.isArray(r.ids) && r.ids.length === 3 && new Set(r.ids).size === 3 && r.ids.every((id,i) => byId.get(id)?.difficulty === levels[i] && !daily(id)) &&
        Number.isInteger(r.position) && r.position >= 0 && r.position < 3 && r.ids[r.position] === profile.activeId) profile.route = { ids: r.ids.slice(), position: r.position };
    }
  } catch (error) { if (error instanceof SyntaxError || error.message === 'Invalid save') corrupt = true; else storageAvailable = false; }
  function restorePage(p, data) {
    delete profile.marks[p.id];
    const mark = data.marks?.[p.id];
    if (mark) {
      const checked = E.restore(p,{ ...E.newGame(p), ...mark, history:[] });
      if (checked?.status === 'playing') profile.marks[p.id] = E.checkpoint(checked);
      else corrupt = true;
    }
    const saved = E.restore(p, data.games[p.id]);
    if (saved) profile.games[p.id] = saved;
    else if (data.games[p.id]) corrupt = true;
    const result = data.completed?.[p.id];
    if (result && Number.isFinite(result.seconds) && result.seconds >= 0 && result.seconds <= 2592000 && Number.isInteger(result.hints) && result.hints >= 0 && result.hints <= 100000) profile.completed[p.id] = { seconds: result.seconds, hints: result.hints };
  }
  const mascot = () => $('mascot').content.firstElementChild.cloneNode(true);
  $('buddy').append(mascot());
  if (window.BooplandFeed) profile.activeId = puzzles[window.BooplandFeed.pick(puzzles.length)].id;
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
  function trimDays(book) {
    const days = Object.keys(book.games).filter(id=>daily(id) && id!==book.activeId);
    if (daily(book.activeId)) days.push(book.activeId);
    while (days.length > 7) {
      const old = days.shift();
      delete book.games[old]; delete book.marks[old]; delete book.completed[old];
    }
  }
  function save() {
    profile.activeId = p.id; profile.games[p.id] = state;
    trimDays(profile);
    try { saves.setItem(STORE, JSON.stringify(profile)); }
    catch {
      // If storage is tight, keep all grids and checkpoints; shorten older undo stacks on disk.
      try {
        const games = {};
        for (const [id, game] of Object.entries(profile.games))
          games[id] = game === state ? game : { ...game, history:game.history.slice(-20) };
        saves.setItem(STORE, JSON.stringify({...profile,games}));
      } catch { storageAvailable = false; renderStatus(); return; }
    }
    if (!storageAvailable) { storageAvailable = true; renderStatus(); }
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
    $('board').classList.toggle('tiny',size/p.width < 39);
  }
  function render() {
    const conflict = E.conflicts(p, state.values), bad = new Set([...conflict.cells, ...checkedErrors]);
    const activeRuns = p.memberships[state.selected];
    $('buddy').className = state.status === 'solved' ? 'happy' : bad.size ? 'worried' : '';
    $('buddy').style.setProperty('--look', (state.selected%p.width / p.width * 4 - 2) + 'px');
    const peerCells = new Set(activeRuns.flatMap(id => p.runs[id].cells));
    for (const [i, cell] of cells) {
      cell.classList.toggle('selected', i === state.selected);
      cell.classList.toggle('peer', peerCells.has(i));
      cell.classList.toggle('conflict', state.status === 'playing' && bad.has(i));
      cell.classList.toggle('hint-target', modal?.type === 'hint' && modal.hint.cell === i);
      cell.setAttribute('aria-invalid',String(state.status === 'playing' && bad.has(i)));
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
      for (const clue of block.querySelectorAll('.clue')) {
        const run = p.runs[ids[clue.classList.contains('down') ? 'down' : 'across']];
        const info = E.runInfo(run,state.values);
        clue.classList.toggle('ready',info.possible && !info.empty.length);
        clue.classList.toggle('lit',activeRuns.includes(run.id));
      }
      block.classList.toggle('run-focus', Object.values(ids).some(id => activeRuns.includes(id)));
      block.classList.toggle('conflict', state.status === 'playing' && Object.values(ids).some(id => conflict.runs.includes(id)));
      if (Object.keys(ids).length) block.setAttribute('aria-label', t('clueLabel', { across: ids.across === undefined ? '—' : p.runs[ids.across].sum, down: ids.down === undefined ? '—' : p.runs[ids.down].sum }));
    }
    for (const id of activeRuns) {
      const run = p.runs[id], info = E.runInfo(run, state.values), node = $(run.direction + '-info');
      node.replaceChildren(element('strong', (run.direction === 'across' ? '→ ' : '↓ ') + run.sum), element('small', info.sum + (info.empty.length ? ' + ' + info.remaining : ' ✓')));
      const label = t('runLabel', { direction: t(run.direction), target: run.sum, sum: info.sum, left: info.empty.length });
      node.setAttribute('aria-label', label + ' · ' + t('filter')); node.title = label + ' · ' + t('filter');
      node.classList.toggle('bad', !info.possible); node.classList.toggle('good', info.possible && !info.empty.length);
      if (!info.possible) node.lastChild.textContent = info.sum + ' !';
    }
    const number = Number(p.id.split('-')[1]);
    $('puzzle-label').textContent = t('puzzle', { level: t(p.difficulty), number });
    if (daily(p.id)) $('puzzle-label').textContent = stamp(p.id) + ' · ' + t(p.difficulty);
    $('library').setAttribute('aria-label', daily(p.id) ? t('daily') + ' ' + stamp(p.id) : t('puzzleLabel', { level: t(p.difficulty), number }));
    $('today').textContent = stamp(today()).slice(-2);
    $('daily').classList.toggle('complete', !!profile.completed[today()]);
    $('flow').textContent = (profile.flow === 'down' ? '↓ ' : profile.flow ? '→ ' : '• ') + t('flow');
    $('flow').setAttribute('aria-pressed',String(!!profile.flow));
    $('flow').title = $('flow').ariaLabel = t('flowHelp') + ' ' + (profile.flow ? t(profile.flow) : t('still'));
    $('route-progress').hidden = !profile.route;
    $('route-progress').dataset.step = profile.route ? (profile.route.position+1)+'/3' : '';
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
    const options = state.noteMode ? E.candidates(p,state.values,state.selected) : [];
    for (const key of $('keypad').children) {
      const digit = Number(key.dataset.digit);
      const marked = digit && !!(state.notes[state.selected] & E.bit(digit));
      key.classList.toggle('possible', options.includes(digit));
      if (state.noteMode && digit) key.setAttribute('aria-pressed',String(marked));
      else key.removeAttribute('aria-pressed');
      key.disabled = state.status !== 'playing'; key.classList.toggle('note-key', state.noteMode);
      key.setAttribute('aria-label', key.dataset.digit === '0' ? t('erase') : t('digitLabel', { digit: key.dataset.digit }));
    }
    renderClock(); renderStatus();
  }
  function commit(next, key) {
    if (next === state) return;
    const before = state, previous = state.status; state = next; checkedErrors.clear();
    const changed = p.white.find(i=>before.values[i]!==state.values[i] || before.notes[i]!==state.notes[i]);
    const animate = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (changed != null && animate && typeof Element.prototype.animate==='function') {
      const cell = cells.get(changed);
      cell.animate([{ transform:'scale(.89)' },{ transform:'scale(1)' }], { duration:175 });
      for (const id of p.memberships[changed]) {
        const run = p.runs[id], info = E.runInfo(run,state.values);
        if (info.possible && !info.empty.length) {
          run.cells.forEach((i,n)=>cells.get(i).animate([{boxShadow:'inset 0 -5px #779654'}, {boxShadow:'inset 0 0 transparent'}], {duration:430, delay:n*45}));
          $('buddy').animate([{transform:'translateY(0)'},{transform:'translateY(-8px) rotate(-5deg)'},{transform:'translateY(0)'}],330);
        }
      }
    }
    if (key) notify(key);
    if (state.status === 'solved' && previous !== 'solved') {
      if (!profile.completed[p.id] || state.elapsed < profile.completed[p.id].seconds) profile.completed[p.id] = { seconds: state.elapsed, hints: state.hintsUsed };
      notify('solvedText');
      save(); render(); showDialog('result');
    } else { save(); render(); }
  }
  function input(digit) {
    if (modal || state.status !== 'playing') return;
    syncTime();
    if (digit && state.noteMode) {
      if (state.values[state.selected]) { notify('notesFilled'); return; }
      commit(E.toggleNote(p, state, state.selected, digit), 'notesOn');
    } else {
      const next = E.setValue(p,state,state.selected,digit);
      if (next === state) return;
      const bad = E.conflicts(p,next.values).cells.length;
      if (digit && profile.flow && !bad) next.selected = E.nextCell(p,next,profile.flow);
      commit(next, bad ? 'checkConflict' : profile.flow ? 'flowHint' : 'welcome');
      if (bad) notify('checkConflict',{},true);
      if (document.activeElement?.classList.contains('white') && !modal) cells.get(state.selected).focus({preventScroll:true});
    }
  }
  for (let d = 1; d <= 10; d++) {
    const digit = d === 10 ? 0 : d, key = element('button', digit || '⌫'); key.dataset.digit = digit;
    key.addEventListener('click', () => input(digit)); $('keypad').append(key);
  }
  function toggleNotes() { if (state.status !== 'playing') return; state.noteMode = !state.noteMode; notify(state.noteMode ? 'notesOn' : 'notesOff'); save(); render(); }
  function switchPuzzle(id, fresh = false) {
    syncTime(); save();
    if (!fresh && p.id !== id && storageAvailable) {
      try {
        const latest = JSON.parse(saves.getItem(STORE));
        if (latest?.version === 1 && latest.games?.[id]) restorePage(byId.get(id), latest);
      } catch { /* Keep this tab's pencil marks offline. */ }
    }
    p = byId.get(id); profile.activeId = id;
    if (fresh) delete profile.marks[id];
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
    syncTime();
    finishPreview({},false);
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
  // Hold or slide on a small grid to preview a square above the fingertip.
  const lens = element('div',undefined,'lens');
  lens.hidden = true; lens.setAttribute('aria-hidden','true'); document.body.append(lens);
  let drag = null, swallowClick = false;
  function preview(x,y) {
    if (!drag) return;
    const target = document.elementFromPoint(x,y)?.closest('[data-cell]');
    drag.moved = true;
    drag.cell = target ? Number(target.dataset.cell) : null;
    for (const [i,node] of cells) node.classList.toggle('aim',i===drag.cell);
    lens.hidden = !target;
    if (!target) return;
    const i=drag.cell, sums=p.memberships[i].map(id=>p.runs[id]).sort((a,b)=>a.direction.localeCompare(b.direction));
    const content=state.values[i] || E.digits(state.notes[i]).join(' ') || '□';
    lens.replaceChildren(element('strong',content),element('small',sums.map(r=>arrow(r)+r.sum).join('   ')));
    lens.style.left=Math.max(4,Math.min(innerWidth-124,x-60))+'px';
    lens.style.top=(y>113?y-108:y+42)+'px';
  }
  function finishPreview(event,accept) {
    if (!drag || (event.pointerId!=null && event.pointerId!==drag.id)) return;
    const {timer,cell,moved} = drag;
    clearTimeout(timer); drag=null; lens.hidden=true;
    for (const node of cells.values()) node.classList.remove('aim');
    if (accept && moved) {
      swallowClick=true;
      if (cell!=null) { state.selected=cell; render(); save(); }
    }
  }
  $('board').addEventListener('pointerdown',event=>{
    if (drag) { finishPreview({},false); return; }
    swallowClick=false;
    if (event.pointerType==='mouse' || !event.isPrimary || !event.target.closest('[data-cell]')) return;
    const x=event.clientX,y=event.clientY;
    drag={ id:event.pointerId,x,y,timer:setTimeout(()=>preview(x,y),240) };
  });
  $('board').addEventListener('pointermove',event=>{
    if (drag?.id!==event.pointerId) return;
    if (drag.moved || Math.hypot(event.clientX-drag.x,event.clientY-drag.y)>6) {
      clearTimeout(drag.timer); preview(event.clientX,event.clientY);
    }
  });
  $('board').addEventListener('pointerup',event=>finishPreview(event,true));
  $('board').addEventListener('pointercancel',event=>finishPreview(event,false));
  $('board').addEventListener('click',event=>{
    if (swallowClick && event.detail) { event.stopPropagation(); swallowClick=false; }
  },true);
  window.addEventListener('resize',event=>finishPreview(event,false));
  function openDaily() { openDay(today()); }
  function openDay(id) {
    prepareDay(id); profile.route = null; switchPuzzle(id); closeDialog();
    if (state.status !== 'playing') showDialog('result');
  }
  function setMark() {
    profile.marks[p.id] = E.checkpoint(state); closeDialog(); notify('marked');
  }
  function button(parent, label, run, cls='') {
    const b = element('button',label,cls);
    b.addEventListener('click',run); parent.append(b); return b;
  }
  const listDigits = mask => E.digits(mask).join(' · ') || '—';
  const coord = i => '(' + (Math.floor(i/p.width)+1) + ', ' + (i%p.width+1) + ')';
  const arrow = run => run.direction === 'across' ? '→' : '↓';

  function openFilter(direction) {
    showDialog('filter',{ direction, include:0, exclude:0 });
  }
  function trial(run){
    title('lineTrial');
    const area=$('dialog-content'), work=element('div',undefined,'sums');
    area.append(work);
    const draft=modal.draft, cursor=modal.cursor;
    const {info,domains}=E.local(p,state.values), r=info[run.id];
    // Re-evaluate the selected square without its trial digit, leaving
    // the other trial digits pinned. Never read the puzzle's solution.
    for(const i of r.empty)if(draft[i]&&i!==cursor)domains[i]&=E.bit(draft[i]);
    const fits=E.support(r,domains,modal.include,modal.exclude);
    const mask=fits.allowed[r.empty.indexOf(cursor)]||0;
    work.append(element('strong',arrow(run)+' '+run.sum+'  =  '+run.cells.map(i=>draft[i]||'?').join(' + ')));
    const cells=element('div',undefined,'trial-strip');
    work.append(cells);
    for(const j of run.cells){
      const cell=button(cells,draft[j]||'·',()=>{modal.cursor=j;renderDialog();},state.values[j]?'ink':'');
      cell.disabled=!!state.values[j];cell.title=coord(j);
      cell.setAttribute('aria-pressed',String(j===cursor));
    }
    work.append(para('lineRule'));
    const options=element('div',undefined,'options'),keys=element('div',undefined,'sieve');
    options.append(keys);area.append(options);
    for(const d of [1,2,3,4,5,6,7,8,9,0]){
      const b=button(keys,d||'⌫',()=>{
        draft[cursor]=d;
        if(d)modal.cursor=r.empty.find(i=>!draft[i])??cursor;
        renderDialog();
        area.querySelector('.trial-strip [aria-pressed=true]').focus({preventScroll:true});
      });
      b.dataset.trial=d;
      b.disabled=d?!(mask&E.bit(d)):!draft[cursor];
      if(!d)b.setAttribute('aria-label',t('erase'));
    }
    const values=run.cells.map(i=>draft[i]);
    const ready=E.placeRun(p,state,run.id,values);
    action('lineCommit',()=>{
      closeDialog();commit(ready,'welcome');
    },'primary','dialog-primary').disabled=ready===state;
    action('backToBoard',closeDialog,'','dialog-secondary');
  }
  function drawFilter() {
    if(modal.draft)return trial(p.runs[modal.run]);
    title('filterTitle');
    const area = $('dialog-content'), i = state.selected;
    const values = state.values.slice(); values[i] = 0;
    const {info, domains} = E.local(p,values);
    const tabs = element('div',undefined,'duo'); area.append(tabs);
    for (const direction of ['across','down']) {
      const run = p.runs[p.memberships[i].find(id=>p.runs[id].direction===direction)];
      const r = info[run.id];
      const b = button(tabs,arrow(run)+' '+run.sum+' − '+r.sum+' = '+r.remaining,()=>openFilter(direction));
      b.dataset.direction = direction;
      b.setAttribute('aria-pressed',String(direction===modal.direction));
    }
    const run = p.runs[p.memberships[i].find(id=>p.runs[id].direction===modal.direction)];
    const r = info[run.id], found = E.support(r,domains,modal.include,modal.exclude);
    const mask = found.allowed[r.empty.indexOf(i)];
    const sums = element('div',undefined,'sums');
    area.append(sums); sums.append(tabs);
    if (state.values[i]) sums.append(para('ignore'));
    sums.append(para('filterCount',{sum:r.remaining,n:r.empty.length,kept:found.sets.length,total:r.combos.length}));
    const strip = element('div',undefined,'strip');
    run.cells.forEach(j=>{
      const value = values[j] || E.digits(found.allowed[r.empty.indexOf(j)]).join('·') || '—';
      const node = element('span',value,j===i?'chosen':values[j]?'ink':'');
      node.title=coord(j); strip.append(node);
    });
    sums.append(strip);
    if(!state.values[i]&&state.status==='playing'){
      const tryRun=button(sums,'✎ '+t('lineTrial'),()=>{
        modal.run=run.id;modal.draft=state.values.slice();modal.cursor=i;renderDialog();
      },'trial-start');
      tryRun.disabled=!mask;
    }
    sums.append(para('filterRule',{},'muted'));
    const options=element('div',undefined,'options');area.append(options);
    const keys = element('div',undefined,'sieve'); options.append(keys);
    for (let d=1;d<=9;d++) {
      const bit = E.bit(d), yes = !!(modal.include & bit), no = !!(modal.exclude & bit);
      const b = button(keys,(yes?'＋':no?'−':'')+d,()=>{
        if (yes) { modal.include ^= bit; modal.exclude |= bit; }
        else if (no) modal.exclude ^= bit;
        else modal.include |= bit;
        const scroll = area.scrollTop; renderDialog(); area.scrollTop = scroll;
        area.querySelector('[data-filter="'+d+'"]').focus({preventScroll:true});
      },yes?'include':no?'exclude':'');
      b.dataset.filter=d;
      b.setAttribute('aria-label',d+' '+t(yes?'include':no?'exclude':'any'));
    }
    button(keys,'↺',()=>openFilter(modal.direction)).ariaLabel=t('reset');
    const sets = element('div',undefined,'sets');
    for (const set of r.combos) sets.append(element('span',E.digits(set).join(' + '), found.sets.includes(set)?'fit':'cut'));
    if (!r.combos.length) options.append(para('checkConflict'));
    options.append(sets);
    const b = action('write',()=>{
      const updated = E.writeMask(p,state,i,mask);
      closeDialog(); commit(updated,'noteWritten');
    },'primary','dialog-primary');
    b.textContent += '  ' + listDigits(mask);
    b.disabled = !mask || !!state.values[i] || state.status !== 'playing';
    action('backToBoard',closeDialog,'','dialog-secondary');
  }
  function miniBoard(values,i,notes=[]) {
    const grid = element('div',undefined,'mini');
    grid.style.setProperty('--w',p.width);
    grid.setAttribute('aria-hidden','true');
    const runs = p.memberships[i].map(id=>p.runs[id]);
    for (let j=0; j<values.length;j++) {
      const white = p.memberships[j].length;
      const cell = element('span',undefined,white?'':'shade');
      if (white) {
        if (values[j]) cell.textContent = values[j];
        else if (notes[j]) cell.append(element('small',E.digits(notes[j]).join('')));
      } else {
        for (const [direction,id] of Object.entries(p.clues[j])) cell.append(element('b',p.runs[id].sum,direction));
        if (cell.childElementCount) cell.classList.add('slant');
      }
      if (runs.some(r=>r.cells.includes(j)||r.clue===j)) cell.classList.add('light');
      if (j===i) cell.classList.add('chosen');
      grid.append(cell);
    }
    $('dialog-content').append(grid);
  }
  function explain(hint) {
    if (hint.kind === 'single' || hint.kind === 'correction') {
      para(hint.kind === 'single'?'hintSingle':'hintCorrection'); return;
    }
    para('chain');
    const area = $('dialog-content');
    function steps(trace) {
      if (!trace.length) return;
      const details = element('details');
      details.append(element('summary',t('reductions',{count:trace.length})));
      const ol = element('ol');
      for (const move of trace) {
        const run = p.runs[move.id];
        const item = element('li',arrow(run)+run.sum+' · '+coord(move.cell)+'   '+E.digits(move.from).join('·')+' → '+E.digits(move.to).join('·'));
        item.append(element('small',move.before.map(d=>'['+E.digits(d).join('')+']').join(' ')+' ⇒ '+move.sets.map(d=>E.digits(d).join('+')).join(' / ')));
        ol.append(item);
      }
      details.append(ol); area.append(details);
    }
    steps(hint.trace);
    if (hint.kind==='chain') {
      const last=hint.trace.at(-1),run=p.runs[last.id];
      para('lastCut',{line:arrow(run)+run.sum,cell:coord(last.cell),digits:listDigits(last.from ^ last.to)});
    }
    for (const trial of hint.trials) {
      if (trial.fail !== undefined) {
        const run = p.runs[trial.fail];
        para('trial',{d:trial.digit,line:arrow(run)+run.sum,cell:coord(run.clue)});
        steps(trial.trace);
      } else para('noSolution',{d:trial.digit});
    }
  }
  function openReview(origin) {
    const frames = [...state.history,state];
    const moves = [];
    for (let n=1;n<frames.length;n++) {
      const before=frames[n-1], after=frames[n];
      const diff=p.white.filter(i=>before.values[i]!==after.values[i] || before.notes[i]!==after.notes[i]);
      if (diff.length) moves.push({ before,after,cell:diff[0],changes:diff.length });
    }
    const route=[];
    if (state.status!=='playing') {
      let s=E.newGame(p);
      while (s.status==='playing' && route.length<p.white.length) {
        const hint=E.getHint(p,s); if(!hint) break;
        const next=E.applyHint(p,s,hint);
        route.push({before:s,after:next,cell:hint.cell,hint}); s=next;
      }
    }
    showDialog('review',{origin,moves,route,mode:moves.length?'moves':'route',index:0});
  }
  function drawReview() {
    title('review');
    const area=$('dialog-content'), {mode,index,origin}=modal;
    const tabs=element('div',undefined,'duo'); area.append(tabs);
    for(const key of ['moves','route']) {
      const b=button(tabs,t(key)+' · '+modal[key].length,()=>{modal.mode=key; modal.index=0; renderDialog();});
      b.setAttribute('aria-pressed',String(mode===key)); b.disabled=!modal[key].length;
    }
    const frames=modal[mode], frame=frames[index];
    if (!frame) { para('emptyReview'); action('backToBoard',closeDialog,'primary','dialog-primary');return; }
    const {before,after,cell,hint,changes}=frame;
    miniBoard(after.values,cell,after.notes);
    const old=before.values[cell] || (before.notes[cell] ? '✎'+E.digits(before.notes[cell]).join('') : '□');
    const value=after.values[cell] || (after.notes[cell] ? '✎'+E.digits(after.notes[cell]).join('') : '□');
    const line=element('p',coord(cell)+'   '+old+' → '+value+(after.hintsUsed>before.hintsUsed && !hint?' · '+t('hint'):''),'recap');
    area.append(line);
    if(changes>1) para('restored');
    if (hint) {
      para('hintCandidates',{across:hint.runs.find(r=>p.runs[r.id].direction==='across').digits.join(' · '),
        down:hint.runs.find(r=>p.runs[r.id].direction==='down').digits.join(' · '),both:hint.candidates.join(' · ')});
      explain(hint);
    } else {
      const values=before.values.slice(); values[cell]=0;
      para('before',{digits:E.candidates(p,values,cell).join(' · ')||'—'});
      if (E.conflicts(p,after.values).cells.length) para('checkConflict');
      else if(state.status==='solved' && after.values[cell] && after.values[cell]!==p.solution[cell]) para('hintCorrection');
    }
    function move(to) { modal.index=to; renderDialog(); }
    const prev=action('prev',()=>move(index-1),'','prev'); prev.disabled=!index;
    const back=action('close',()=>showDialog(origin),'','return-review');
    back.textContent=(index+1)+' / '+frames.length+' · '+t('close');
    const next=action('forward',()=>move(index+1),'primary','forward'); next.disabled=index===frames.length-1;
    const slider=element('input');slider.type='range';slider.min=0;slider.max=frames.length-1;slider.value=index;
    slider.ariaLabel=t('review');slider.disabled=frames.length<2;
    slider.addEventListener('change',()=>{move(+slider.value);area.querySelector('input').focus({preventScroll:true});});
    tabs.after(slider);
  }
  function openHint() {
    const hint = E.getHint(p, state); if (!hint) return;
    state.selected = hint.cell; showDialog('hint', { hint, step: 0 });
  }
  function nextPuzzle() {
    const group = puzzles.filter(q => q.difficulty === p.difficulty);
    const start = group.indexOf(p) + 1;
    const open = q => !profile.completed[q.id];
    return group.slice(start).concat(group.slice(0, start)).find(open) ||
      levels.flatMap(level => puzzles.filter(q => q.difficulty === level)).find(open);
  }
  function renderDialog() {
    if (!modal) return;
    $('dialog-content').replaceChildren(); $('dialog-actions').replaceChildren();
    const type = modal.type;
    $('dialog').dataset.view = type;
    $('dialog-content').scrollTop = 0;
    if (type === 'help') {
      title('helpTitle');
      const example = element('div', undefined, 'help-example'); example.setAttribute('aria-hidden', 'true');
      for (const [i, n] of ['∑', '↓ 4', '↓ 3', '→ 3', '1', '2', '→ 4', '3', '1'].entries()) example.append(element('span', n, i < 4 || i === 6 ? 'example-clue' : ''));
      const demo = element('div',undefined,'demo');
      const quiz = element('button','?','try');
      quiz.setAttribute('aria-label',t('quiz'));
      example.children[4].replaceWith(quiz); example.removeAttribute('aria-hidden');
      const line = element('p',t('quiz'));
      quiz.addEventListener('click',()=>{ quiz.textContent='1'; line.textContent=t('hintCandidates',{across:'1 · 2',down:'1 · 3',both:'1'}); });
      demo.append(example,mascot()); $('dialog-content').append(demo,line);
      const list = element('ol', undefined, 'help-list');
      for (let i = 1; i <= 6; i++) list.append(element('li', t('help' + i)));
      list.append(element('li',t('magnifier')));
      list.insertBefore(element('li',t('flowHelp')),list.children[4]);
      list.insertBefore(element('li',t('filterHelp')),list.children[4]);
      const more=element('details');more.append(element('summary',t('menuTitle')));
      const rest=element('ol'); rest.start=4;
      while(list.children.length>3) rest.append(list.children[3]);
      more.append(rest); $('dialog-content').append(list,more); action(wasResumed ? 'resume' : 'play', closeDialog, 'primary', 'dialog-primary');
    } else if (type === 'pause') {
      title('pausedTitle'); para('pausedText'); action('resume', closeDialog, 'primary', 'dialog-primary');
    } else if (type === 'menu') {
      title('menuTitle');
      const container = element('div', undefined, 'menu-actions'); $('dialog-content').append(container);
      for (const [key, id, fn] of [
        ['libraryTitle', 'menu-library', () => showDialog('library')],
        ['autoNotes', 'menu-candidates', () => { closeDialog(); if (state.values[state.selected]) notify('notesFilled'); else commit(E.writeCandidates(p, state, state.selected), 'noteWritten'); }],
        ['mark', 'menu-mark', () => {
          if (profile.marks[p.id]) showDialog('replace');
          else setMark();
        }],
        ['restoreMark', 'menu-restore', () => showDialog('rewind')],
        ['review', 'menu-review', () => openReview('menu')],
        ['restart', 'menu-restart', () => showDialog('restart')],
        ['surrender', 'menu-surrender', () => showDialog('surrender')]
      ]) { const b = element('button', t(key)); b.id = id; b.addEventListener('click', fn); b.disabled = (['menu-mark','menu-restore','menu-surrender','menu-candidates'].includes(id) && state.status !== 'playing') || (id === 'menu-restore' && !profile.marks[p.id]); container.append(b); }
      action('backToBoard', closeDialog, '', 'dialog-primary');
    } else if (type === 'filter') drawFilter();
    else if (type === 'review') drawReview();
    else if (type === 'replace' || type === 'rewind') {
      title(type === 'replace' ? 'mark' : 'restoreMark'); para(type);
      action(type === 'replace' ? 'mark' : 'restoreMark', () => {
        if (type === 'replace') setMark();
        else { closeDialog(); commit(E.rewind(p,state,profile.marks[p.id]),'restored'); }
      },'primary','dialog-primary');
      action('cancel',closeDialog,'','dialog-secondary');
    } else if (type === 'restart' || type === 'surrender') {
      title(type + 'Title'); para(type + 'Text');
      action(type, () => {
        if (type === 'restart') { delete profile.marks[p.id]; closeDialog(); commit(E.newGame(p), 'welcome'); }
        else { state = E.surrender(p, state); save(); render(); showDialog('result'); }
      }, type === 'restart' ? 'primary' : 'danger', 'dialog-primary');
      action('cancel', closeDialog, '', 'dialog-secondary');
    } else if (type === 'library') {
      title('libraryTitle'); para('libraryProgress', { count: puzzles.filter(item => profile.completed[item.id]).length });
      const dailyButton = element('button', t('daily')+' · '+stamp(today())+(profile.completed[today()] ? ' ✓' : ''),'day-card');
      dailyButton.addEventListener('click',openDaily); $('dialog-content').append(dailyButton);
      for (const id of Object.keys(profile.games).filter(id=>daily(id) && id !== today()).reverse()) {
        const old = element('button',stamp(id)+(profile.completed[id] ? ' ✓' : ''),'old-day');
        old.addEventListener('click',()=>openDay(id)); $('dialog-content').append(old);
      }
      const tabs = element('div', undefined, 'difficulty-tabs'); tabs.setAttribute('role', 'group'); tabs.setAttribute('aria-label', t('chooseDifficulty'));
      for (const level of levels) { const b = element('button', t(level)); b.dataset.level = level; b.setAttribute('aria-pressed', String(level === filterDifficulty)); b.addEventListener('click', () => { filterDifficulty = level; renderDialog(); $('dialog-content').querySelector('[data-level="' + level + '"]').focus(); }); tabs.append(b); }
      $('dialog-content').append(tabs);
      const grid = element('div', undefined, 'puzzle-list');
      for (const item of puzzles.filter(q => q.difficulty === filterDifficulty)) {
        const status = t(profile.completed[item.id] ? 'done' : item.id === p.id ? 'current' : profile.games[item.id]?.status === 'playing' ? 'resumedCard' : 'notStarted');
        const b = element('button', undefined, 'puzzle-card' + (profile.completed[item.id] ? ' done' : ''));
        b.dataset.puzzle = item.id; const number = item.id.split('-')[1]; b.append(element('span', number), element('small',profile.completed[item.id] ? '✓ '+formatTime(profile.completed[item.id].seconds) : profile.games[item.id]?.status==='playing' ? profile.games[item.id].values.filter(Boolean).length + '/' + item.white.length : status));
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
      if (step === 0) { miniBoard(state.values,hint.cell); para('hintSums', { across: across.sum, down: down.sum }); if (hint.kind === 'correction') para('hintCorrection'); }
      if (step === 1) {
        para('hintCandidates', { across: across.digits.join(' · ') || '—', down: down.digits.join(' · ') || '—', both: hint.candidates.join(' · ') || '—' });
        explain(hint);
      }
      if (step === 2) { $('dialog-content').append(element('div', String(hint.value), 'hint-number')); para(hint.kind === 'single' ? 'hintSingle' : 'hintAnswer'); }
      action(step === 0 ? 'hintNext' : step === 1 ? 'hintShow' : 'hintApply', () => {
        if (step < 2) { modal.step++; renderDialog(); $('dialog-primary').focus(); }
        else { closeDialog(); commit(E.applyHint(p, state, hint), 'hintApplied'); }
      }, 'primary', 'dialog-primary'); action('backToBoard', closeDialog, '', 'dialog-secondary');
    } else if (type === 'result') {
      const solved = state.status === 'solved'; title(solved ? 'solvedTitle' : 'revealedTitle');
      const seal = element('div', undefined, 'result-seal '+(solved?'happy':'worried')); seal.append(mascot()); $('dialog-content').append(seal);
      para(solved ? 'solvedText' : 'revealedText'); para('resultStats', { time: formatTime(state.elapsed), hints: state.hintsUsed }, 'muted');
      const review = element('button',t('review'),'review-button'); review.id='review';
      review.addEventListener('click',()=>openReview('result')); $('dialog-content').append(review);
      if (solved && daily(p.id)) action('finishRoute',()=>showDialog('library'),'primary','dialog-primary');
      else if (solved) {
        const route = profile.route, next = route ? null : nextPuzzle();
        if (!route) para('libraryProgress', { count: puzzles.filter(q => profile.completed[q.id]).length });
        if (route && route.position === 2) para('routeComplete');
        action(route ? route.position === 2 ? 'finishRoute' : 'routeNext' : next ? 'next' : 'finishRoute', () => {
          if (route && route.position < 2) { route.position++; switchRoutePuzzle(route.ids[route.position]); closeDialog(); }
          else if (route) { profile.route = null; showDialog('library'); save(); }
          else if (next) { switchRoutePuzzle(next.id); closeDialog(); }
          else showDialog('library');
        }, 'primary', 'dialog-primary');
      } else action('restart', () => { delete profile.marks[p.id]; closeDialog(); commit(E.newGame(p), 'welcome'); }, 'primary', 'dialog-primary');
      action('backToBoard', closeDialog, '', 'dialog-secondary');
    }
  }
  $('daily').addEventListener('click',openDaily);
  $('flow').addEventListener('click',()=>{
    profile.flow = profile.flow === 'across' ? 'down' : profile.flow ? '' : 'across';
    notify(profile.flow ? 'flowHint' : 'still'); render(); save();
  });
  $('filter').addEventListener('click',()=>openFilter('across'));
  for (const d of ['across','down']) $(d+'-info').addEventListener('click',()=>openFilter(d));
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
    if(modal?.draft&&!event.ctrlKey&&!event.metaKey&&!event.altKey&&!event.repeat){
      const digit=['Delete','Backspace'].includes(event.key)?'0':event.key;
      if(/^[0-9]$/.test(digit)){
        event.preventDefault();$('dialog-content').querySelector('[data-trial="'+digit+'"]').click();
      }
    }
    if (modal || event.altKey || event.target.closest('input,textarea,select')) return;
    const key = event.key.toLowerCase();
    if ((event.ctrlKey || event.metaKey) && key === 'z' && !event.shiftKey) { event.preventDefault(); commit(E.undo(p, state), 'undoDone'); return; }
    if (event.ctrlKey || event.metaKey) return;
    if (event.repeat && !key.startsWith('arrow')) return;
    if (key==='f') { event.preventDefault(); $('flow').click(); }
    else if (key==='c') { event.preventDefault(); $('filter').click(); }
    else if (/^[1-9]$/.test(key)) { event.preventDefault(); input(Number(key)); }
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
  window.BooplandDay?.onChange(() => {
    render();
    if (modal?.type === 'library') {
      const focused = document.activeElement?.matches('.day-card');
      const top = $('dialog-content').scrollTop;
      renderDialog();
      $('dialog-content').scrollTop = top;
      if (focused) $('dialog-content').querySelector('.day-card')?.focus({preventScroll:true});
    }
  });
  window.addEventListener('boopland:languagechange', () => { render(); if (modal) renderDialog(); });
  let frozen=false;
  function suspendClock() {
    syncTime(); frozen=true; save();
  }
  function resumeClock() {
    tickTime=performance.now(); frozen=false;
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) suspendClock(); else resumeClock(); });
  document.addEventListener('freeze',suspendClock);
  document.addEventListener('resume',resumeClock);
  window.addEventListener('pagehide',suspendClock);
  window.addEventListener('pageshow',resumeClock);
  window.addEventListener('resize', resizeBoard);
  if (typeof ResizeObserver === 'function') new ResizeObserver(resizeBoard).observe($('board-stage'));
  function syncTime() {
    const now = performance.now(), delta = Math.min(1.5, (now - tickTime) / 1000); tickTime = now;
    if (!frozen && !document.hidden && !modal && state.status === 'playing') { state.elapsed = Math.min(2592000, state.elapsed + delta); renderClock(); }
  }
  setInterval(()=>{
    syncTime();
    if (!frozen && !document.hidden && !modal && state.status==='playing' && ++saveTicks % 5 === 0) save();
    if ($('today').textContent !== stamp(today()).slice(-2)) render();
  }, 1000);
  buildBoard(); render(); save();
  if (!window.BooplandFeed && !wasResumed) showDialog('help');
  else if (state.status !== 'playing') showDialog('result');
})();
