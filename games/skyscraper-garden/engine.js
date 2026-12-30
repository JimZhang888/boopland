/* Pure rules and state. Works as a classic browser script and as CommonJS. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.GardenEngine = api;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';
  const SIDES = Object.freeze(['top', 'right', 'bottom', 'left']);
  const cache = new Map();
  function visible(line) {
    let tallest = 0, count = 0;
    for (const height of line) if (height > tallest) { tallest = height; count++; }
    return count;
  }
  function lineAt(board, n, side, index) {
    const line = Array.from({ length: n }, (_, j) => board[side === 'top' || side === 'bottom' ? j * n + index : index * n + j]);
    return side === 'right' || side === 'bottom' ? line.reverse() : line;
  }
  function makeClues(board, n) {
    return Object.fromEntries(SIDES.map(side => [side, Array.from({ length: n }, (_, i) => visible(lineAt(board, n, side, i)))]));
  }
  function validBoard(board, n) {
    return Array.isArray(board) && board.length === n * n && Array.from(board).every(v => Number.isInteger(v) && v >= 0 && v <= n);
  }
  function validLevel(level) {
    const n = level?.size;
    return Number.isInteger(n) && n >= 4 && n <= 6 && typeof level.id === 'string' &&
      SIDES.every(side => Array.isArray(level.clues?.[side]) && level.clues[side].length === n && level.clues[side].every(v => Number.isInteger(v) && v >= 0 && v <= n)) &&
      validBoard(level.givens, n);
  }
  function analyze(level, board) {
    if (!validLevel(level) || !validBoard(board, level.size)) return { valid: false, complete: false, filled: 0, conflicts: [], badClues: [], givenErrors: [], malformed: true };
    const n = level.size, conflicts = new Set(), badClues = [], givenErrors = [];
    for (let i = 0; i < n; i++) {
      for (const column of [false, true]) {
        const groups = new Map();
        for (let j = 0; j < n; j++) {
          const cell = column ? j * n + i : i * n + j, v = board[cell];
          if (v) { if (!groups.has(v)) groups.set(v, []); groups.get(v).push(cell); }
        }
        for (const group of groups.values()) if (group.length > 1) group.forEach(cell => conflicts.add(cell));
      }
    }
    SIDES.forEach(side => level.clues[side].forEach((clue, i) => {
      const line = lineAt(board, n, side, i);
      if (clue && line.every(Boolean) && visible(line) !== clue) badClues.push({ side, index: i, expected: clue, actual: visible(line) });
    }));
    board.forEach((v, i) => { if (level.givens[i] && level.givens[i] !== v) givenErrors.push(i); });
    const filled = board.filter(Boolean).length;
    const valid = !conflicts.size && !badClues.length && !givenErrors.length;
    return { valid, complete: valid && filled === n * n, filled, conflicts: [...conflicts], badClues, givenErrors, malformed: false };
  }
  function permutations(n) {
    if (!cache.has(n)) {
      const result = [];
      function build(prefix, used) {
        if (prefix.length === n) { result.push(prefix); return; }
        for (let v = 1; v <= n; v++) if (!(used & (1 << v))) build([...prefix, v], used | (1 << v));
      }
      build([], 0); cache.set(n, result);
    }
    return cache.get(n);
  }
  const opposite = { top: 'bottom', left: 'right', right: 'left', bottom: 'top' };
  const indexed = new Map();
  // Lines always run near to far, including observations from bottom or right.
  function domain(level, board, side, index) {
    const n = level.size, values = lineAt(board,n,side,index);
    const a = level.clues[side][index], b = level.clues[opposite[side]][index];
    const key = [n,a,b].join('/');
    if (!indexed.has(key)) indexed.set(key, permutations(n).filter(p =>
      (!a || visible(p) === a) && (!b || visible([...p].reverse()) === b)));
    return indexed.get(key).filter(p => p.every((v,i) => !values[i] || values[i]===v));
  }
  function trace(line) {
    let max = 0, count = 0;
    return line.map(value => {
      const blockedBy = max;
      if (value > max) { count++; max = value; }
      return { value, blockedBy, seen: value > blockedBy, count };
    });
  }
  const distinct = (rows,pos) => [...new Set(rows.map(r=>r[pos]))].sort();
  // Ignore the editable target to also explain replacements. Pencil marks are hypotheses.
  function inspect(level,board,cell) {
    const n=level.size, r=Math.floor(cell/n), c=cell%n, copy=board.slice();
    copy[cell]=level.givens[cell];
    const row=domain(level,copy,'left',r), col=domain(level,copy,'top',c);
    const across=distinct(row,c), down=distinct(col,r);
    return {row,col,across,down,common:across.filter(v=>down.includes(v))};
  }
  // Feed candidate sets from one axis into the other. Record the first empty
  // line, or fall back to exhaustive search when arc consistency is insufficient.
  function trial(level,board,cell,value) {
    const n=level.size, copy=board.slice(); copy[cell]=value;
    const axes=['left','top'].map(side=>Array.from({length:n},(_,i)=>domain(level,copy,side,i)));
    let changed=true;
    for(let round=0;changed;round++) {
      changed=false;
      for(let axis=0;axis<2;axis++) for(let i=0;i<n;i++) {
        const prev=axes[axis][i];
        const allowed=axes[1-axis].map(rows=>rows.reduce((m,p)=>m | 1<<p[i],0));
        const next=prev.filter(p=>p.every((v,j)=>allowed[j] & 1<<v));
        if(!next.length) return {axis,index:i,round};
        if(next.length!==prev.length) { changed=true; axes[axis][i]=next; }
      }
    }
    return solve(level,1,copy).length ? null : {axis:-1};
  }
  function dayKey(date=new Date()) {
    return [date.getFullYear(),date.getMonth()+1,date.getDate()].map(v=>String(v).padStart(2,'0')).join('-');
  }
  function dailyLevel(pool,date=new Date()) {
    const day=Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000);
    const p=pool[((day%pool.length)+pool.length)%pool.length], n=p.size;
    const transform=(Math.floor(day/pool.length)%8+8)%8;
    function orient(input,size) {
      let a=input.slice();
      if(transform>=4) a=a.map((_,i)=>a[i-i%size+size-1-i%size]);
      for(let turn=0;turn<transform%4;turn++) a=a.map((_,i)=>a[(size-1-i%size)*size+Math.floor(i/size)]);
      return a;
    }
    const m=n+2, border=Array(m*m).fill(0);
    const at=(side,i)=>({top:i+1,bottom:m*(m-1)+i+1,left:m*(i+1),right:m*(i+2)-1})[side];
    SIDES.forEach(s=>p.clues[s].forEach((v,i)=>border[at(s,i)]=v));
    const rotated=orient(border,m);
    return {...p,id:'day-'+dayKey(date),givens:orient(p.givens,n),solution:orient(p.solution,n),
      clues:Object.fromEntries(SIDES.map(s=>[s,p.clues[s].map((_,i)=>rotated[at(s,i)])]))};
  }
  // Row/column permutation domains, arc consistency, then smallest-domain search.
  // Stops at the requested number of solutions; no solution is trusted from data.
  function solve(level, limit = 2, board = level?.givens) {
    if (!validLevel(level) || !validBoard(board, level.size) || !Number.isInteger(limit) || limit < 1) return [];
    if (level.givens.some((v, i) => v && v !== board[i])) return [];
    const n = level.size, perms = permutations(n), solutions = [];
    const matches = (p, a, b, values) => (!a || visible(p) === a) && (!b || visible([...p].reverse()) === b) && p.every((v, i) => !values[i] || values[i] === v);
    const rows = Array.from({ length: n }, (_, r) => perms.filter(p => matches(p, level.clues.left[r], level.clues.right[r], board.slice(r * n, r * n + n))));
    const cols = Array.from({ length: n }, (_, c) => perms.filter(p => matches(p, level.clues.top[c], level.clues.bottom[c], Array.from({ length: n }, (_, r) => board[r * n + c]))));
    function search(rs, cs) {
      if (solutions.length >= limit) return;
      let changed = true;
      while (changed) {
        changed = false;
        if (rs.some(d => !d.length) || cs.some(d => !d.length)) return;
        const rowMasks = rs.map(domain => Array.from({ length: n }, (_, c) => domain.reduce((m, p) => m | (1 << p[c]), 0)));
        for (let c = 0; c < n; c++) {
          const next = cs[c].filter(p => p.every((v, r) => rowMasks[r][c] & (1 << v)));
          if (next.length !== cs[c].length) { changed = true; cs[c] = next; }
          if (!next.length) return;
        }
        const colMasks = cs.map(domain => Array.from({ length: n }, (_, r) => domain.reduce((m, p) => m | (1 << p[r]), 0)));
        for (let r = 0; r < n; r++) {
          const next = rs[r].filter(p => p.every((v, c) => colMasks[c][r] & (1 << v)));
          if (next.length !== rs[r].length) { changed = true; rs[r] = next; }
          if (!next.length) return;
        }
      }
      if (rs.every(d => d.length === 1)) { solutions.push(rs.flatMap(d => d[0])); return; }
      let best = { length: Infinity };
      [rs, cs].forEach((domains, axis) => domains.forEach((domain, index) => {
        if (domain.length > 1 && domain.length < best.length) best = { axis, index, domain, length: domain.length };
      }));
      for (const p of best.domain) {
        const nextRows = rs.slice(), nextCols = cs.slice();
        (best.axis ? nextCols : nextRows)[best.index] = [p];
        search(nextRows, nextCols);
        if (solutions.length >= limit) break;
      }
    }
    search(rows, cols);
    return solutions;
  }
  function createSession(level) {
    if (!validLevel(level)) throw new TypeError('Invalid level');
    return { levelId: level.id, board: level.givens.slice(), notes: Array(level.size ** 2).fill(0), selected: Math.max(0, level.givens.indexOf(0)), notesMode: false, hints: 0, elapsed: 0, history: [], status: 'playing' };
  }
  const snapshot = s => ({ board: s.board.slice(), notes: s.notes.slice(), hints: s.hints });
  function reduceSession(level, state, action) {
    const n = level.size, cell = state.selected;
    if (action.type === 'restart') return createSession(level);
    if (action.type === 'select') return Number.isInteger(action.index) && action.index >= 0 && action.index < n * n ? { ...state, selected: action.index } : state;
    if (action.type === 'notes') return { ...state, notesMode: !state.notesMode };
    if (action.type === 'undo') {
      if (!state.history.length) return state;
      const previous = state.history[state.history.length - 1];
      return { ...state, ...snapshot(previous), history: state.history.slice(0, -1), status: analyze(level, previous.board).complete ? 'won' : 'playing' };
    }
    if (action.type === 'tick') return state.status === 'won' || !Number.isFinite(action.seconds) || action.seconds <= 0 ? state : { ...state, elapsed: Math.min(31536000, state.elapsed + Math.min(2, action.seconds)) };
    if (action.type === 'check') return { ...state, status: analyze(level, state.board).complete ? 'won' : analyze(level, state.board).valid ? 'playing' : 'needs-work' };
    if (state.status === 'won') return state;
    if (action.type === 'swap') {
      const {from,to}=action;
      const movable=i=>Number.isInteger(i)&&i>=0&&i<n*n&&!level.givens[i];
      if(!movable(from)||!movable(to)||state.board[from]===state.board[to]||
         (Math.floor(from/n)!==Math.floor(to/n)&&from%n!==to%n))return state;
      const board=state.board.slice(),notes=state.notes.slice();
      [board[from],board[to]]=[board[to],board[from]];
      [notes[from],notes[to]]=[notes[to],notes[from]];
      return {...state,board,notes,selected:to,history:[...state.history.slice(-159),snapshot(state)],
        status:analyze(level,board).complete?'won':'playing'};
    }
    if (action.type === 'pencil') {
      if (level.givens[cell] || state.board[cell]) return state;
      const mask = inspect(level,state.board,cell).common.reduce((m,v)=>m | 1<<v,0);
      if (!mask || mask===state.notes[cell]) return state;
      const notes = state.notes.slice(); notes[cell]=mask;
      return {...state,notes,history:[...state.history.slice(-159),snapshot(state)]};
    }
    let index = cell, value = action.value;
    if (action.type === 'hint') {
      if (!validBoard(level.solution, n) || !analyze(level, level.solution).complete) return state;
      if (level.givens[index] || state.board[index] === level.solution[index]) index = state.board.findIndex((v, i) => !level.givens[i] && v !== level.solution[i]);
      if (index < 0) return state;
      value = level.solution[index];
    } else if (action.type !== 'input') return state;
    if (level.givens[index] || !Number.isInteger(value) || value < 0 || value > n) return state;
    const next = { ...state, board: state.board.slice(), notes: state.notes.slice(), history: [...state.history.slice(-159), snapshot(state)], selected: index };
    if (state.notesMode && value > 0 && action.type !== 'hint') {
      if (next.board[index]) return state;
      next.notes[index] ^= 1 << value;
    } else {
      if (next.board[index] === value && !next.notes[index]) return state;
      next.board[index] = value;
      next.notes[index] = 0;
      if (action.type === 'hint') next.hints++;
    }
    next.status = analyze(level, next.board).complete ? 'won' : 'playing';
    return next;
  }
  function restoreSession(level, raw) {
    const fresh = createSession(level), n = level.size, allBits = (1 << (n + 1)) - 2;
    const validSnapshot = s => s && validBoard(s.board, n) && level.givens.every((v, i) => !v || s.board[i] === v) &&
      Array.isArray(s.notes) && s.notes.length === n * n && s.notes.every((v, i) => Number.isInteger(v) && v >= 0 && v <= allBits && (v & ~allBits) === 0 && (!s.board[i] || v === 0)) &&
      Number.isSafeInteger(s.hints) && s.hints >= 0 && s.hints <= 1000000;
    if (!raw || raw.levelId !== level.id || !validSnapshot(raw)) return fresh;
    return { ...fresh, ...snapshot(raw), selected: Number.isInteger(raw.selected) && raw.selected >= 0 && raw.selected < n * n ? raw.selected : fresh.selected,
      notesMode: raw.notesMode === true,
      elapsed: Number.isFinite(raw.elapsed) && raw.elapsed >= 0 && raw.elapsed <= 31536000 ? raw.elapsed : 0,
      history: Array.isArray(raw.history) && raw.history.length <= 160 && raw.history.every(validSnapshot) ? raw.history.map(snapshot) : [],
      status: analyze(level, raw.board).complete ? 'won' : 'playing' };
  }
  function restoreArchive(raw, levels) {
    let data;
    try { data = typeof raw === 'string' ? JSON.parse(raw) : raw; } catch { data = null; }
    const valid = data && data.version === 1;
    const sessions = Object.fromEntries(levels.map(level => [level.id, restoreSession(level, valid ? data.sessions?.[level.id] : null)]));
    return { version: 1, current: valid && levels.some(l => l.id === data.current) ? data.current : levels[0].id, sessions,
      completed: valid && Array.isArray(data.completed) ? [...new Set(data.completed.filter(id => levels.some(l => l.id === id)))] : [] };
  }
  return Object.freeze({ SIDES, opposite, trace, domain, inspect, trial, dayKey, dailyLevel, visible, lineAt, makeClues, validLevel, analyze, solve, createSession, reduceSession, restoreSession, restoreArchive });
});
