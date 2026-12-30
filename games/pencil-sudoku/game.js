(() => {
  'use strict';
  const { validTime, completedTime, puzzles, newGame, edit, undo, inspect, daily, drills, solve, step, explain, candidates, digits, writeNotes } = window.PencilSudoku;
  const i18n = window.BooplandI18n;
  const t = (key, values) => i18n.t('pencil-sudoku.' + key, values);
  const byId = id => document.getElementById(id);
  const board = byId('board'), pad = byId('pad'), dialog = byId('dialog');
  const prefix = 'boopland.pencil-sudoku.v1.';
  const memory = new Map(), snapshots = new Map();
  const pendingWrites = new Set();
  function load(key) {
    if (memory.has(key)) return memory.get(key);
    try {
      const raw = (window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(prefix + key);
      if (key.startsWith('draft.')) snapshots.set(key,raw);
      if (raw !== null) return JSON.parse(raw);
    } catch { /* A private session can still use the current puzzle book. */ }
    return memory.get(key);
  }
  function save(key, value, checkpoint = false) {
    const encoded = JSON.stringify(value);
    memory.set(key, JSON.parse(encoded));
    try {
      const storage = (window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage);
      if (checkpoint && snapshots.get(key) !== storage.getItem(prefix + key)) return;
      storage.setItem(prefix + key, encoded);
      if (key.startsWith('draft.')) snapshots.set(key,encoded);
      pendingWrites.delete(key);
    } catch { pendingWrites.add(key); }
  }

  const today = () => {
    const now = new Date();
    return Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()) / 86400000;
  };
  const dateLabel = d => new Date(d*86400000).toISOString().slice(0,10);
  const list = key => Array.isArray(load(key)) ? load(key) : [];
  const validCode = code => typeof code === 'string' && code.includes('0') && /^(?:[0-4]{16}|[0-9]{81})$/.test(code);
  const customList = () => list('customs').filter(validCode).slice(0,8);
  function customPuzzle(code) {
    const givens = Array.from(code,Number);
    return {id:'user-'+code, group:'custom', number:customList().indexOf(code)+1, size:Math.sqrt(code.length), givens};
  }
  function resolve(id) {
    if (typeof id !== 'string') return;
    if (/^day-\d{1,7}$/.test(id)) return daily(+id.slice(4));
    if (id.startsWith('user-') && validCode(id.slice(5))) return customPuzzle(id.slice(5));
    return puzzles.find(p => p.id === id);
  }
  const label = p => p.day !== undefined ? dateLabel(p.day) : t(p.group)+' '+String(p.number || '•').padStart(2,'0');

  const bestOf = puzzle => {
    const value = load('best.' + puzzle.id);
    if (validTime(value)) return value;
    // A damaged timing key must not relock a verified, completed puzzle.
    const recovered = completedTime(puzzle, load('draft.' + puzzle.id));
    if (recovered !== null) save('best.' + puzzle.id, recovered);
    return recovered;
  };
  const unlocked = () => !!window.BooplandFeed || puzzles.some(p => p.group === 'intro' && bestOf(p) !== null);
  const format = ms => {
    const s = Math.floor(ms / 1000);
    return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  };
  function element(tag, className, message) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (message !== undefined) node.textContent = message;
    return node;
  }
  function icon(name) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg'), use = document.createElementNS(ns, 'use');
    svg.setAttribute('aria-hidden', 'true');
    use.setAttribute('href', '#i-' + name);
    svg.append(use);
    return svg;
  }

  let game, state, selected, noteMode, started, elapsed, since = null, ticker = null;
  let dialogType = '', newBest = false, firstUnlock = false;
  let answer, assistance, misses, feedback, view = {}, timer;
  let group = [], heldCell, holdTimer;
  function stopHold() { clearTimeout(holdTimer); }
  function chooseMark(i) {
    if (state.solved || !game.notes[i]) return;
    if (group.includes(i)) group = group.filter(j => i !== j);
    else if (group.length < Math.min(4,game.puzzle.size-1)) group.push(i);
    selectCell(i);
  }
  const elapsedNow = () => elapsed + (since === null ? 0 : performance.now() - since);
  function stopClock() {
    elapsed = elapsedNow();
    since = null;
    clearInterval(ticker);
    ticker = null;
  }
  function resumeClock() {
    if (started && !state.solved && !dialogType && !document.hidden && since === null) {
      since = performance.now();
      ticker = window.setInterval(displayTime, 250);
    }
  }
  function touchClock() { started = true; resumeClock(); }
  function displayTime() {
    const value = format(elapsedNow());
    if (byId('clock').textContent !== value) byId('clock').textContent = value;
  }
  function keep(checkpoint = false) {
    // The winning move saves its own draft. Opening a dialog or reloading
    // must never turn inconsistent completion data into a new best time.
    if (checkpoint && state.solved && !pendingWrites.size) return;
    if (!checkpoint && pendingWrites.has('current')) save('current', game.puzzle.id);
    save('draft.' + game.puzzle.id, {
      values: game.values, notes: game.notes, history: game.history, selected, noteMode,
      started, completed: state.solved, elapsed: Math.round(elapsedNow()), assistance, misses
    }, checkpoint);
  }
  function validPair(i, v, mask) {
    const { givens, size } = game.puzzle;
    return Number.isInteger(i) && i >= 0 && i < givens.length && Number.isInteger(v) && v >= 0 && v <= size
      && (!givens[i] || v === givens[i]) && Number.isInteger(mask) && mask >= 0
      && mask < (1 << (size + 1)) && !(mask & 1) && !(v && mask);
  }
  function restore(draft) {
    if (!draft || !Array.isArray(draft.values) || !Array.isArray(draft.notes) ||
        draft.values.length !== game.values.length || draft.notes.length !== game.notes.length ||
        !draft.values.every((v, i) => validPair(i, v, draft.notes[i]))) return;
    game.values = draft.values.slice();
    game.notes = draft.notes.slice();
    if (Array.isArray(draft.history) && draft.history.length <= 5000 && draft.history.every(change => Array.isArray(change) && change.length && change.length <= game.values.length &&
      change.every(item => Array.isArray(item) && item.length === 3 && validPair(...item) && !game.puzzle.givens[item[0]]))) {
      game.history = draft.history.slice();
    }
    if (Number.isInteger(draft.selected) && draft.selected >= 0 && draft.selected < game.values.length) selected = draft.selected;
    started = draft.started === true;
    noteMode = draft.noteMode === true;
    elapsed = validTime(draft.elapsed) ? draft.elapsed : 0;
    if (Number.isSafeInteger(draft.assistance) && draft.assistance>0) assistance = draft.assistance;
    if (Number.isSafeInteger(draft.misses) && draft.misses>0) misses = draft.misses;
  }

  function openPuzzle(puzzle, replay = false) {
    if (!puzzle || (puzzles.includes(puzzle) && puzzle.group !== 'intro' && !unlocked())) return;
    const solutions = solve(puzzle.givens);
    if (solutions?.length !== 1) return false;
    answer = solutions[0];
    clearInterval(timer);
    if (game) { stopClock(); keep(true); }
    if (dialog.open) dialog.close();
    dialogType = '';
    stopHold(); group = [];
    game = newGame(puzzle);
    feedback = '';
    assistance = misses = 0;
    selected = game.values.indexOf(0);
    noteMode = started = newBest = firstUnlock = false;
    elapsed = 0;
    if (!replay) restore(load('draft.' + puzzle.id));
    state = inspect(game);
    save('current', puzzle.id);
    makeBoard();
    render();
    if (!state.solved) keep();
    resumeClock();
    return true;
  }

  function makeBoard() {
    const n = game.puzzle.size, box = Math.sqrt(n);
    board.replaceChildren();
    pad.replaceChildren();
    board.style.setProperty('--n', n);
    board.style.setProperty('--box', box);
    pad.classList.toggle('nine', n === 9);
    for (let i = 0; i < n * n; i++) {
      const cell = element('button', 'cell');
      const row = Math.floor(i / n), col = i % n;
      cell.dataset.index = i;
      if (col === n - 1) cell.classList.add('end-col');
      else if ((col + 1) % box === 0) cell.classList.add('box-right');
      if (row === n - 1) cell.classList.add('end-row');
      else if ((row + 1) % box === 0) cell.classList.add('box-bottom');
      if (game.puzzle.givens[i]) cell.classList.add('given');
      board.append(cell);
    }
    for (let v = 1; v <= n; v++) {
      const key = element('button', 'key', String(v));
      key.dataset.value = v;
      pad.append(key);
    }
  }

  function render() {
    const { puzzle, values, notes } = game, n = puzzle.size;
    const plan = window.PencilSudoku.subset(game,group);
    const action = byId('smart').querySelector('span');
    const label = group.length ? (plan ? 'cutGroup' : 'endGroup') : 'smart';
    action.dataset.i18n = 'pencil-sudoku.' + label;
    action.textContent = t(label);
    byId('smart').classList.toggle('cut-ready', !!plan);
    byId('page-number').textContent = puzzle.day !== undefined ? dateLabel(puzzle.day) : t('page', { n: String(puzzle.number||'•').padStart(2, '0') });
    byId('level').textContent = t(puzzle.group);
    byId('dimension').textContent = n + ' × ' + n;
    board.setAttribute('aria-label', t('board', { n }));
    const best = bestOf(puzzle);
    byId('best').textContent = best === null ? '—' : format(best);
    displayTime();
    const free = puzzle.givens.filter(v => !v).length;
    byId('fill').style.width = (100 * (free - state.empty) / free) + '%';
    byId('progress-label').textContent = t('left', { n: state.empty });
    for (let i = 0; i < values.length; i++) {
      const cell = board.children[i], v = values[i], mask = notes[i];
      const chosen = i === selected, bad = state.conflicts.has(i);
      cell.classList.toggle('selected', chosen);
      cell.classList.toggle('ringed',group.includes(i));
      cell.classList.toggle('peer', game.peers[selected].has(i));
      cell.classList.toggle('same', !!v && values[selected] === v);
      cell.classList.toggle('bad', bad);
      cell.tabIndex = chosen ? 0 : -1;
      cell.setAttribute('aria-pressed', String(group.length ? group.includes(i) : chosen));
      let description = v ? String(v) : t('empty');
      if (puzzle.givens[i]) description += ', ' + t('given');
      if (bad) description += ', ' + t('duplicate');
      if (mask) {
        const digits = Array.from({ length:n }, (_, k) => k + 1).filter(k => mask & (1 << k));
        description = t('notes') + ' ' + digits.join(', ');
      }
      cell.setAttribute('aria-label', t('square', {r: Math.floor(i / n) + 1, c: i % n + 1, v: description}));
      const signature = v + '/' + mask;
      if (cell.dataset.ink === signature) continue;
      cell.dataset.ink = signature;
      cell.textContent = v ? String(v) : '';
      if (mask) {
        const marks = element('span', 'marks');
        marks.setAttribute('aria-hidden','true');
        for (let k = 1; k <= n; k++) if (mask & (1 << k)) {
          const mark = element('span', '', String(k)), side = Math.sqrt(n);
          mark.dataset.digit = k;
          if (k===values[selected]) mark.classList.add('traced');
          mark.style.gridRow = Math.floor((k - 1) / side) + 1;
          mark.style.gridColumn = (k - 1) % side + 1;
          marks.append(mark);
        }
        cell.append(marks);
      }
    }
    board.querySelectorAll('.crossed').forEach(node=>node.classList.remove('crossed'));
    if (plan) for (const i of plan.targets) {
      for (const mark of board.children[i].querySelectorAll('[data-digit]')) {
        if (!(plan.notes[i] & (1 << +mark.dataset.digit))) mark.classList.add('crossed');
      }
    }
    const match = values[selected];
    if (board.dataset.match !== String(match)) {
      board.dataset.match = match;
      board.querySelectorAll('.traced').forEach(node=>node.classList.remove('traced'));
      if (match) board.querySelectorAll('[data-digit="'+match+'"]').forEach(node=>node.classList.add('traced'));
    }
    byId('pad-title').textContent = t(noteMode ? 'noteDigits' : 'digits');
    byId('notes').setAttribute('aria-pressed', String(noteMode));
    for (const key of ['notes','smart','check','hint']) byId(key).disabled = state.solved;
    byId('replay').disabled = !game.history.length;
    byId('undo').disabled = !game.history.length || state.solved;
    byId('erase').disabled = state.solved || !!puzzle.givens[selected] || !(values[selected] || notes[selected]);
    for (const key of pad.children) {
      const v = Number(key.dataset.value);
      key.classList.toggle('spent', values.filter(x => x === v).length === n && !state.conflicts.size);
      key.disabled = state.solved || !!puzzle.givens[selected] || (noteMode && !!values[selected]);
      key.classList.toggle('marked', noteMode ? !!(notes[selected] & (1 << v)) : values[selected] === v);
    }
    let message = 'rules';
    if (state.solved) message = 'solved';
    else if (group.length) message = plan ? 'groupReady' : 'groupPick';
    else if (feedback) message = feedback;
    else if (state.conflicts.size) message = 'conflict';
    else if (puzzle.givens[selected]) message = 'fixed';
    else if (noteMode) message = values[selected] ? 'noteEmpty' : 'noteTip';
    const status = byId('status'), next = t(message, { n, ...position(selected,n) });
    if (status.textContent !== next) status.textContent = next;
    status.classList.toggle('alert', ['conflict','wrong'].includes(message));
    if (dialogType) renderDialog();
  }

  function selectCell(i, focus = false) {
    if (i < 0 || i >= game.values.length) return;
    selected = i;
    feedback = '';
    if (!state.solved) touchClock();
    render();
    if (focus) board.children[i].focus({ preventScroll:true });
  }
  function enter(digit) {
    if (state.solved || !edit(game, selected, digit, noteMode)) return;
    group = [];
    feedback = '';
    if (digit && !noteMode && answer[selected] !== digit) {
      misses++;
      remember(selected);
    }
    if (game.history.length > 5000) game.history.shift();
    const cell = board.children[selected];
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      cell.animate([{opacity:.44},{opacity:1}],{duration:170});
      document.querySelector('.brand .scribble').animate([{translate:'0px 0px'},{translate:'5px -4px'},{translate:'0px 0px'}],{duration:310});
      if (digit && !noteMode) {
        const finished = window.PencilSudoku.units[game.puzzle.size].filter(unit =>
          unit.includes(selected) && unit.every(i=>game.values[i]===answer[i]));
        [...new Set(finished.flat())].forEach((i,k)=>board.children[i].animate(
          [{boxShadow:'inset 0 0 0 2px #7d975d',backgroundColor:'#ddedbc'},{boxShadow:'none'}],
          {duration:430,delay:k*22}));
      }
    }
    touchClock();
    state = inspect(game);
    if (state.solved) {
      stopClock();
      firstUnlock = game.puzzle.group === 'intro' && !unlocked();
      const previous = bestOf(game.puzzle);
      newBest = previous === null || Math.round(elapsed) < previous;
      if (newBest) save('best.' + game.puzzle.id, Math.round(elapsed));
    }
    keep();
    render();
    if (state.solved) showDialog('win');
  }
  function revert() {
    if (state.solved) return;
    const i = undo(game);
    if (i === null) return;
    group = [];
    selected = i;
    feedback = '';
    touchClock();
    state = inspect(game);
    keep();
    render();
  }
  function toggleNotes() {
    if (state.solved) return;
    group = [];
    noteMode = !noteMode;
    feedback = '';
    touchClock();
    render();
    keep();
  }


  function position(i,n) { return {r:Math.floor(i/n)+1,c:i%n+1}; }
  function coord(i,n) { const {r,c}=position(i,n); return 'R'+r+'C'+c; }
  const body = byId('dialog-body');
  function button(title, handler, cls = 'paper-button', id) {
    const b = element('button',cls,title);
    b.onclick = handler;
    if (id) b.id = id;
    return b;
  }
  function action(key, handler) { body.append(button(t(key), handler,'paper-button', 'go-'+key)); }
  function paragraph(key, values, cls) { body.append(element('p',cls,t(key,values))); }
  function showDialog(type, data = {}) {
    stopHold();
    if (group.length) { group = []; render(); }
    clearInterval(timer);
    stopClock();
    keep(true);
    dialogType = type;
    view = data;
    renderDialog();
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    byId('close').focus({preventScroll:true});
  }
  function closePage() {
    dialogType = '';
    clearInterval(timer);
    dialog.close();
    resumeClock();
  }
  function choosePuzzle(p) {
    if (!p) return;
    const again = bestOf(p) !== null && load('draft.' + p.id)?.completed === true;
    if (openPuzzle(p,again)) board.children[selected].focus({preventScroll:true});
    else paragraph('invalid');
  }
  function nextPuzzle() {
    const p = game.puzzle;
    if (p.group === 'intro') return puzzles.find(q => q.group === 'easy' && bestOf(q) === null) || puzzles.find(q=>q.group==='easy');
    return puzzles[puzzles.indexOf(p)+1] || puzzles.find(q=>q.group==='expert');
  }

  function remember(i) {
    const values = game.values.map((v,j) => v === answer[j] ? v : 0);
    const entry = {id:game.puzzle.id,i,wrong:game.values[i],values};
    const others = list('errors').filter(e => e && (e.id!==entry.id || e.i!==i));
    save('errors',[entry,...others].slice(0,24));
  }
  function smart() {
    if (state.solved) return;
    touchClock();
    const plan = window.PencilSudoku.subset(game,group);
    if (group.length && !plan) { group = []; feedback = ''; render(); return; }
    if (writeNotes(game,plan ? plan.notes : candidates(game))) assistance++;
    feedback = state.conflicts.size ? 'conflict' : plan ? 'noted' : 'groupStart';
    group = [];
    if (game.history.length>5000) game.history.shift();
    keep(); render();
  }
  function check(hint) {
    if (state.solved) return;
    touchClock();
    group = [];
    const bad = game.values.findIndex((v,i)=>v && v !== answer[i]);
    if (bad>=0) {
      selected = bad;
      feedback = 'wrong';
      remember(bad);
    } else if (hint) {
      const chain = explain(game,answer);
      let at = 0;
      chain.forEach((m,i) => {
        if (m.after?.every((v,j)=>v===game.notes[j])) at=i+1;
      });
      assistance++;
      showDialog('hint',{chain,at});
      return;
    } else feedback = 'ok';
    keep(); render();
  }

  function puzzleButton(p, text, locked=false) {
    const b = button(text,()=>choosePuzzle(p),'page');
    b.disabled = locked;
    b.dataset.puzzle = p.id;
    const best = bestOf(p), draft = load('draft.' + p.id);
    let name = label(p);
    if (best !== null) {
      b.append(icon('check'));
      name += ', '+t('best')+' '+format(best);
    }
    if (draft?.started && !draft.completed) {
      b.classList.add('draft');
      name += ', '+t('resume');
    }
    b.setAttribute('aria-label',name);
    b.title = name;
    if (p.id===game.puzzle.id) b.setAttribute('aria-current','true');
    return b;
  }
  function book() {
    const unlockedNow = unlocked();
    const top = element('div','twins');
    top.append(button(t('daily'),()=>showDialog('daily'),'paper-button'),
      button(t('custom'),()=>showDialog('custom',{code:'',n:9,cell:0}),'paper-button','new-grid'));
    body.append(top);
    paragraph(unlockedNow?'replayHint':'unlockHint');
    for (const group of ['intro','easy','medium','hard','expert']) {
      const pages = puzzles.filter(p=>p.group===group);
      const row = element('section','book-row'), title = element('h3','',t(group));
      const locked = group!=='intro' && !unlockedNow;
      if (locked) title.append(icon('lock'));
      title.append(element('span','book-size',pages.filter(p=>bestOf(p)!==null).length+' / '+pages.length));
      const choices = element('div','book-grid');
      for (const p of pages) choices.append(puzzleButton(p,String(p.number).padStart(2,'0'),locked));
      row.append(title,choices);
      body.append(row);
    }
    if (customList().length) {
      body.append(element('h3','',t('custom')));
      const shelf = element('div','book-grid');
      for (const code of customList()) {
        const p = customPuzzle(code);
        shelf.append(puzzleButton(p,p.size+'×'+p.size+' · '+p.number));
      }
      body.append(shelf);
    }
  }
  function calendar() {
    const now = today();
    const pages = Array.from({length:7},(_,k)=>daily(now-k));
    paragraph('week',{n:pages.filter(p=>bestOf(p)!==null).length});
    for (const p of pages) {
      const b = puzzleButton(p,dateLabel(p.day)+' · '+t(p.group));
      b.classList.add('wide');
      if (p.day===now) b.prepend(icon('day'));
      const best = bestOf(p);
      if (best!==null) b.append(element('small','',format(best)));
      body.append(b);
    }
  }

  // The diagrams use the same digit positions as notes on the main page.
  function diagram(values, masks, spec={}) {
    const n = Math.sqrt(values.length), side = Math.sqrt(n);
    const grid = element('div','diagram');
    grid.style.setProperty('--n',n);
    grid.style.setProperty('--box',side);
    values.forEach((v,i)=>{
      const sq = element(spec.select?'button':'div','tile',v || '');
      sq.dataset.i = i;
      if (spec.select) sq.onclick = ()=>spec.select(i);
      const {r,c}=position(i,n);
      if (c%side===0 && c<n) sq.classList.add('right');
      if (r%side===0 && r<n) sq.classList.add('bottom');
      if (spec.givens?.[i]) sq.classList.add('printed');
      if (spec.source?.includes(i)) sq.classList.add('source');
      const target = spec.targets?.includes(i);
      if (target) sq.classList.add('target');
      if (spec.bad?.has(i)) sq.classList.add('danger');
      const marks = digits(masks?.[i]||0);
      if (!v && marks.length) {
        const layer = element('span','marks');
        for (const d of marks) {
          const on = spec.bit & (1<<d);
          const mark = element('span',on && target && spec.cut ? 'cut' : on?'match':'',d);
          mark.style.gridColumn = (d-1)%side+1;
          mark.style.gridRow = Math.ceil(d/side);
          layer.append(mark);
        }
        sq.append(layer);
      }
      sq.setAttribute('aria-label',t('square',{r,c,v:v||marks.join(', ')||t('empty')}));
      grid.append(sq);
    });
    return grid;
  }
  function reason(m,n) {
    const unit = u=>t(['row','col','box'][Math.floor(u/n)],{n:u%n+1});
    return t(m.kind+'Why',{
      a:coord(m.targets[0],n),d:digits(m.bit).join(' / '), u:unit(m.u??0), v:unit(m.v??0),
      x:digits(m.before[m.targets[0]] & ~m.bit).join(' / ')
    });
  }
  function coach() {
    const {chain,at}=view, m=chain[at], n=game.puzzle.size;
    body.append(element('h3','chapter',t(m.kind)+' · '+(at+1)+' / '+chain.length));
    body.append(diagram(game.values,m.before,{...m,cut:!m.put,givens:game.puzzle.givens}));
    paragraph('key');
    body.append(element('p','reason',reason(m,n)));
    const row = element('div','twins');
    if (at>0) row.append(button('‹ '+t('prev'),()=>showDialog('hint',{chain,at:at-1})));
    if (at+1<chain.length) row.append(button(t('nextStep')+' ›',()=>showDialog('hint',{chain,at:at+1})));
    body.append(row);
    const i=m.targets[0];
    if (m.put) {
      action('locate',()=>{closePage(); noteMode=false; selectCell(i,true); keep();});
      body.append(button(t('place',{d:m.put}),()=>{closePage(); selected=i;noteMode=false; enter(m.put);},'paper-button soft','place'));
    } else {
      action('apply',()=>{
        closePage(); selected=i; writeNotes(game,m.after); feedback='noted'; keep(); render();
      });
    }
  }

  function lessons() {
    for (const [kind,examples] of Object.entries(drills)) {
      const row=element('section','book-row');
      row.append(element('h3','',t(kind)));
      const choices=element('div','book-grid four');
      examples.forEach((code,index)=>{
        const id=kind+'-'+index;
        const b=button('0'+(index+1),()=>showDialog('exercise',{kind,index,id,code}),'page');
        b.dataset.exercise=id;
        if (load('learned.'+id)===true) b.append(icon('check'));
        choices.append(b);
      });
      row.append(choices);
      body.append(row);
    }
  }
  function exercise() {
    const {kind,index,id,code,success,wrong}=view;
    const n=Math.sqrt(code.length);
    const g=newGame({size:n,givens:Array.from(code,Number)});
    const before=candidates(g), m={...step(g,before,kind),before};
    const single=kind==='single';
    const play=choice=>{
      if (success) return;
      view.success=single ? choice===m.put : m.targets.includes(choice);
      view.wrong=!view.success;
      if (view.success) save('learned.'+id,true);
      renderDialog();
      const next = view.success ? byId('go-next') || byId('go-learn')
        : single ? body.querySelectorAll('.book-grid button')[choice-1]
        : body.querySelector('[data-i="' + choice + '"]');
      next?.focus({preventScroll:true});
    };
    body.append(element('h3','chapter',t(kind)+' · '+(index+1)+' / 4'));
    const subtitle=success ? reason(m,n) : t(single?'askDigit':m.put?'askSpot':'askCut',{d:digits(m.bit).join(' / ')});
    body.append(element('p','reason',subtitle));
    body.append(diagram(g.values,single && !success ? null : before,{
      source:m.source, targets:single||success?m.targets:[], bit:single?0:m.bit, cut:success&&!m.put,
      select:single||success?null:play
    }));
    if (single && !success) digitButtons(n,play);
    if (wrong || success) paragraph(success?'great':'again',{},success?'record':'warning');
    if (success && index<3) action('next',()=>showDialog('exercise',{kind,index:index+1,id:kind+'-'+(index+1),code:drills[kind][index+1]}));
    if (!success) {
      const help=element('details');
      help.append(element('summary','',t('hint')),element('p','',reason(m,n)));
      body.append(help);
    }
    action('learn',()=>showDialog('learn'));
  }
  function digitButtons(n,fn,erase=false) {
    const row=element('div','book-grid four');
    if (n===9 || erase) row.className='book-grid five';
    for(let i=1;i<=n;i++) row.append(button(String(i),()=>fn(i),'page'));
    if (erase) row.append(button('×',()=>fn(0),'page'));
    body.append(row);
  }
  function mistakes() {
    const entries=list('errors').slice(0,24);
    paragraph('reviewTip');
    for (const [k,e] of entries.entries()) {
      const p=resolve(e?.id);
      if (!p || !Number.isInteger(e.i) || p.givens[e.i]!==0 || !Number.isInteger(e.wrong) || e.wrong<1 || e.wrong>p.size) continue;
      const b=button(label(p)+' · '+coord(e.i,p.size)+'   × '+e.wrong,()=>{
        const answers=solve(p.givens);
        if (answers?.length!==1 || e.wrong===answers[0][e.i]) {paragraph('invalid');return;}
        const solution=answers[0];
        const values=solution.map((v,i)=>i!==e.i && e.values?.[i]===v ? v : p.givens[i]);
        showDialog('retry',{p,e,k,values,solution});
      },'page wide');
      if (e.done===true) b.append(icon('check'));
      body.append(b);
    }
  }
  function practice() {
    const {p,e,k,values,solution,choice,marked}=view;
    const done=choice===solution[e.i], g=newGame(p);
    g.values=values.slice();
    const masks=candidates(g), peers=[...g.peers[e.i]].filter(j=>values[j]===e.wrong);
    if (done) g.values[e.i]=choice;
    body.append(element('h3','chapter',label(p)+' · '+coord(e.i,p.size)+'   × '+e.wrong));
    body.append(diagram(g.values,marked?masks:null,{targets:[e.i],source:peers,givens:p.givens}));
    paragraph(peers.length?'repeated':'deadEnd',{d:e.wrong});
    if (done) paragraph('great',{},'record');
    else {
      digitButtons(p.size,d=>{
        view.choice=d;
        if (d===solution[e.i]) {
          const entries=list('errors').slice();
          entries[k]={...e,done:true};
          save('errors',entries);
        }
        renderDialog();
      });
      if (choice) paragraph('again',{},'warning');
      if (!marked) action('smart',()=>{view.marked=true;renderDialog();});
    }
    action('errors',()=>showDialog('errors'));
  }
  function replay() {
    const history=game.history;
    const end=history.length;
    const slider=element('input','seek');
    slider.type='range'; slider.min=0;slider.max=end;slider.value=view.frame??0;
    slider.setAttribute('aria-label',t('replay'));
    const stamp=element('h3','chapter');
    const display=element('div');
    const row=element('div','transport');
    const play=button('',()=>{
      if (timer) return stop();
      if (+slider.value===end) draw(0);
      play.replaceChildren(icon('pause'));
      play.setAttribute('aria-label',t('pause'));
      timer=setInterval(()=>{if(!document.hidden)draw(+slider.value+1);},600);
    },'paper-button','play');
    function stop(){
      clearInterval(timer);timer=null;
      play.replaceChildren(icon('play'));
      play.setAttribute('aria-label',t('replay'));
    }
    function draw(i){
      view.frame=i;
      slider.value=i;
      const snap={puzzle:game.puzzle,values:game.values.slice(),notes:game.notes.slice(),history:history.slice()};
      while (snap.history.length>i) undo(snap);
      const j=i?history[i-1][0][0]:null;
      const before=i?history[i-1][0]:null;
      const what=i ? snap.values[j] || (!snap.notes[j] && !before[2]?t('erase'):t('notes')) : '';
      stamp.textContent=i+' / '+end+(i?'   ·   '+coord(j,game.puzzle.size)+'   '+what:'');
      display.replaceChildren(diagram(snap.values,snap.notes,{givens:game.puzzle.givens,targets:[j],bad:inspect(snap).conflicts}));
      if (i===end) stop();
    }
    function skip(delta,text,key) {
      const b=button(text,()=>{stop();draw(Math.max(0,Math.min(end,+slider.value+delta)));});
      b.setAttribute('aria-label',t(key));return b;
    }
    row.append(skip(-1,'‹','prev'),play,skip(1,'›','nextStep'));
    slider.oninput=()=>{stop();draw(+slider.value)};
    body.append(stamp,display,slider,row);
    stop();draw(+slider.value);
    action('resume',closePage);
  }

  function editor() {
    const mode=element('div','twins');
    for (const n of [4,9]) {
      const b=button(n+' × '+n,()=>showDialog('custom',{code:'',n,cell:0}));
      b.disabled=n===view.n;
      mode.append(b);
    }
    body.append(mode);
    paragraph('paste');
    const input=element('textarea');
    input.setAttribute('aria-label',t('custom'));
    input.spellcheck=false;
    input.rows=2;input.maxLength=200;
    input.value=view.code;
    const preview=element('div'), message=element('p','reason'), play=button(t('start'),()=>{
      const code=normalize();
      if (!validCode(code) || code!==view.verified) return;
      save('customs',[code,...customList().filter(c=>c!==code)].slice(0,8));
      choosePuzzle(customPuzzle(code));
    },'paper-button','start-grid');
    const normalize=()=>input.value.replace(/\s/g,'').replace(/\./g,'0');
    function update(){
      view.code=input.value;
      const code=normalize();
      if (code.length===81) view.n=9;
      const n=view.n;
      for (const [j,b] of [...mode.children].entries()) b.disabled=[4,9][j]===n;
      const values=Array.from({length:n*n},(_,i)=>/^[1-9]$/.test(code[i])?+code[i]:0);
      const g=newGame({size:n,givens:values});
      const bad=inspect(g).conflicts;
      values.forEach((v,i)=>{if (v>n)bad.add(i)});
      view.cell=Math.min(view.cell,n*n-1);
      preview.replaceChildren(diagram(values,null,{targets:[view.cell],bad,select:i=>{view.cell=i;update();}}));
      message.textContent=view.message?t(view.message):code.length+' / '+n*n;
      play.hidden=view.verified!==code;
    }
    function change(event) {
      view.message=view.verified=null;
      const old=view.n;
      // Pasting an entire 4×4 over a 9×9 should switch the preview too.
      const pasted = event?.inputType==='insertFromPaste' || event?.data?.replace(/\s/g,'').length===16;
      if (normalize().length===16 && (!view.code || pasted)) view.n=4;
      update();
      if (old!==view.n) {
        const editing = document.activeElement===input;
        const caret = input.selectionStart;
        renderDialog();
        if (editing) {
          const field=body.querySelector('textarea');
          field.focus({preventScroll:true});
          field.setSelectionRange(caret,caret);
        }
      }
    }
    input.oninput=change;
    body.append(input,preview);
    digitButtons(view.n,d=>{
      const a=Array.from(normalize().slice(0,view.n**2).padEnd(view.n**2,'0'));
      a[view.cell]=String(d);input.value=a.join('');
      view.cell=(view.cell+1)%a.length;
      change();
    },true);
    message.setAttribute('role','status');
    body.append(message);
    action('validate',()=>{
      const code=normalize();
      if (code.length===16 && view.n!==4) view.n=4;
      const result=validCode(code)?solve(Array.from(code,Number)):undefined;
      view.message=result===undefined?'invalid':!result?'complex':['none','unique','many'][result.length];
      view.verified=result?.length===1?code:null;
      renderDialog();
      const next=byId(view.verified?'start-grid':'go-validate');
      next.focus({preventScroll:true});
      next.scrollIntoView({block:'nearest'});
    });
    body.append(play);
    update();
  }

  function renderDialog() {
    clearInterval(timer);timer=null;
    body.replaceChildren();
    dialog.dataset.page=dialogType;
    byId('dialog-title').textContent=t(({book:'album',win:'solved',exercise:'learn',retry:'errors'})[dialogType]||dialogType);
    if (dialogType==='book') book();
    if (dialogType==='daily') calendar();
    if (dialogType==='hint') coach();
    if (dialogType==='learn') lessons();
    if (dialogType==='exercise') exercise();
    if (dialogType==='errors') mistakes();
    if (dialogType==='retry') practice();
    if (dialogType==='replay') replay();
    if (dialogType==='custom') editor();
    if (dialogType==='help') {
      paragraph('rules',{n:game.puzzle.size});
      for (const key of ['touchHelp','groupTip','how','keyboard','unlockHint']) paragraph(key);
      action('learn',()=>showDialog('learn'));
    }
    if (dialogType==='pause') {
      body.append(element('h3','chapter',label(game.puzzle)+' · '+format(elapsed)));
      action('resume',closePage);
      action('restart',()=>showDialog('restart'));
      action('album',()=>showDialog('book'));
    }
    if (dialogType==='restart') {
      paragraph('resetAsk');action('restart',()=>openPuzzle(game.puzzle,true));action('resume',closePage);
    }
    if (dialogType==='win') {
      const stats = element('div', 'result-stats');
      for (const [key, ms] of [['time',elapsed],['best',bestOf(game.puzzle)]]) {
        const stat=element('div','',t(key));
        stat.append(element('b','',format(ms)));
        stats.append(stat);
      }
      const badge=element('div','badge');
      const mascot = document.querySelector('.identity .brand').cloneNode(true);
      mascot.querySelector('defs').remove();
      badge.append(mascot,stats);
      body.append(badge);
      if (newBest) paragraph('record',{},'record');
      paragraph(assistance||misses?'summary':'clean',{a:assistance,m:misses});
      if (firstUnlock) paragraph('unlocked');
      if (puzzles.includes(game.puzzle)) {
        const p=nextPuzzle();
        const next=button(t(game.puzzle.group==='intro'?'toNine':'next'),()=>choosePuzzle(p));
        next.dataset.puzzle=p.id;
        body.append(next);
      } else action(game.puzzle.day!==undefined?'daily':'album',()=>showDialog(game.puzzle.day!==undefined?'daily':'book'));
      action('replay',()=>showDialog('replay'));
      action('restart',()=>openPuzzle(game.puzzle,true));
    }
    if (pendingWrites.size) paragraph('temporary',{},'warning');
  }

  board.addEventListener('pointerdown', event => {
    stopHold();
    heldCell = null;
    const cell = event.target.closest('.cell');
    if (!cell || group.length || event.button !== 0 || !event.isPrimary || !game.notes[+cell.dataset.index]) return;
    holdTimer = setTimeout(() => {
      heldCell = cell;
      chooseMark(+cell.dataset.index);
    },390);
    const end = () => {
      stopHold();
      for (const name of ['pointerup','pointercancel','pointerleave']) cell.removeEventListener(name,end);
    };
    for (const name of ['pointerup','pointercancel','pointerleave']) cell.addEventListener(name,end);
  });
  window.addEventListener('blur',stopHold);
  board.addEventListener('contextmenu', event => event.preventDefault());
  board.addEventListener('click', event => {
    const cell = event.target.closest('.cell');
    if (!cell || (cell === heldCell && event.detail)) return;
    if (group.length && game.notes[+cell.dataset.index]) chooseMark(+cell.dataset.index);
    else { group = []; selectCell(+cell.dataset.index); }
  });
  pad.addEventListener('click', event => {
    const key = event.target.closest('.key');
    if (key) enter(Number(key.dataset.value));
  });
  byId('album-button').onclick = () => showDialog('book');
  byId('help-button').onclick = () => showDialog('help');
  byId('notes').onclick = toggleNotes;
  byId('erase').onclick = () => enter(0);
  byId('undo').onclick = revert;
  byId('close').onclick = () => dialog.close();
  byId('day-button').onclick = ()=>showDialog('daily');
  byId('smart').onclick = smart;
  byId('check').onclick = ()=>check(false);
  byId('hint').onclick = ()=>check(true);
  byId('lesson').onclick = ()=>showDialog('learn');
  byId('mistakes').onclick = ()=>showDialog('errors');
  byId('replay').onclick = ()=>showDialog('replay');
  byId('pause').onclick = ()=>showDialog('pause');
  dialog.addEventListener('close', () => { if (!dialog.open) { clearInterval(timer); dialogType = ''; resumeClock(); } });
  document.addEventListener('keydown', event => {
    if (dialog.open || event.altKey) return;
    const key = event.key.toLowerCase();
    if (event.ctrlKey || event.metaKey) {
      if (key === 'z' && !event.shiftKey) { event.preventDefault(); revert(); }
      return;
    }
    const n = game.puzzle.size;
    if (key === 'g') { event.preventDefault(); if (!event.repeat) chooseMark(selected); }
    else if (key === 'escape' && group.length) { group = []; render(); }
    else if (key === 'enter' && group.length && board.contains(event.target)) {
      event.preventDefault();
      if (!event.repeat) smart();
    }
    else if (/^[1-9]$/.test(key) && Number(key) <= n) { event.preventDefault(); if (!event.repeat) enter(Number(key)); }
    else if (key === 'backspace' || key === 'delete') { event.preventDefault(); enter(0); }
    else if (key === 'n') { event.preventDefault(); if (!event.repeat) toggleNotes(); }
    else if (['arrowup','arrowdown','arrowleft','arrowright'].includes(key)) {
      event.preventDefault();
      let target = selected;
      if (key === 'arrowleft' && selected % n > 0) target--;
      if (key === 'arrowright' && selected % n < n - 1) target++;
      if (key === 'arrowup' && selected >= n) target -= n;
      if (key === 'arrowdown' && selected < n * (n - 1)) target += n;
      selectCell(target, true);
    }
  });
  const saved = window.BooplandFeed ? puzzles[window.BooplandFeed.pick(puzzles.length)] : resolve(load('current'));
  if (!openPuzzle(saved)) openPuzzle(puzzles[0]);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { stopClock(); keep(true); } else resumeClock();
  });
  window.addEventListener('pagehide', () => { stopClock(); keep(true); });
  document.addEventListener('freeze', () => { stopClock(); keep(true); });
  document.addEventListener('resume', resumeClock);
  window.addEventListener('pageshow', resumeClock);
  window.BooplandDay?.onChange(()=>{
    if(!dialog.open||dialogType!=='daily')return;
    const choices=()=>document.querySelectorAll('#dialog [data-puzzle]');
    const focus=[...choices()].indexOf(document.activeElement);
    renderDialog();
    if(focus>=0)choices()[focus]?.focus();
  });
  window.addEventListener('boopland:languagechange', render);
})();
