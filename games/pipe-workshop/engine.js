/* Pipe Workshop: dependency-free rules shared by plain browsers and Node.js. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PipeWorkshop = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const DIRECTIONS = Object.freeze([
    Object.freeze({ bit: 1, opposite: 4, dx: 0, dy: -1 }),
    Object.freeze({ bit: 2, opposite: 8, dx: 1, dy: 0 }),
    Object.freeze({ bit: 4, opposite: 1, dx: 0, dy: 1 }),
    Object.freeze({ bit: 8, opposite: 2, dx: -1, dy: 0 })
  ]);
  // Keep the original first 30 sizes and seeds unchanged for existing v1 saves.
  const chapterSizes = [3, 4, 5, 6, 7, 5, 5, 6, 6, 7, 7];
  const chapterCounts = [6, 6, 6, 6, 6, 12, 12, 12, 12, 12, 9];
  let firstLevel = 0;
  const CHAPTERS = Object.freeze(chapterSizes.map((size, id) => {
    const chapter = Object.freeze({ id, size, start: firstLevel, count: chapterCounts[id] });
    firstLevel += chapter.count;
    return chapter;
  }));
  const LEVELS = Object.freeze(CHAPTERS.flatMap(chapter => Array.from({ length: chapter.count }, (_, offset) => {
    const id = chapter.start + offset;
    return Object.freeze({ id, chapter: chapter.id, size: chapter.size,
      seed: (0x5f3759df + Math.imul(id + 1, 2654435761)) >>> 0 });
  })));
  const MAX_HISTORY = 240;
  const SAVE_VERSION = 1;
  function random(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t ^= t + Math.imul(t ^ t >>> 7, 61 | t);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function rotate(mask, turns = 1) {
    let result = mask;
    for (let i = 0, count = ((turns % 4) + 4) % 4; i < count; i++) {
      result = ((result << 1) & 15) | ((result >> 3) & 1);
    }
    return result;
  }
  function orientations(mask) { return [...new Set([mask, rotate(mask), rotate(mask, 2), rotate(mask, 3)])]; }
  function neighbor(index, direction, size) {
    const x = index % size + direction.dx;
    const y = Math.floor(index / size) + direction.dy;
    return x < 0 || y < 0 || x >= size || y >= size ? -1 : y * size + x;
  }
  function degree(mask) { return DIRECTIONS.reduce((n, d) => n + Number(Boolean(mask & d.bit)), 0); }
  function analyze(size, cells, source = Math.floor(size / 2) * size + Math.floor(size / 2)) {
    if (!Number.isInteger(size) || size < 2 || !Array.isArray(cells) || cells.length !== size * size ||
        cells.some(m => !Number.isInteger(m) || m < 1 || m > 15) || !Number.isInteger(source) || source < 0 || source >= cells.length) {
      throw new RangeError('Invalid pipe board');
    }
    const leaks = [];
    cells.forEach((mask, index) => DIRECTIONS.forEach(d => {
      if (!(mask & d.bit)) return;
      const next = neighbor(index, d, size);
      if (next < 0 || !(cells[next] & d.opposite)) leaks.push({ index, bit: d.bit, neighbor: next, outside: next < 0 });
    }));
    const reached = Array(cells.length).fill(false);
    const queue = [source];
    reached[source] = true;
    for (let head = 0; head < queue.length; head++) {
      const index = queue[head];
      for (const d of DIRECTIONS) {
        if (!(cells[index] & d.bit)) continue;
        const next = neighbor(index, d, size);
        if (next >= 0 && !reached[next] && (cells[next] & d.opposite)) {
          reached[next] = true;
          queue.push(next);
        }
      }
    }
    const terminals = cells.map((m, i) => degree(m) === 1 && i !== source ? i : -1).filter(i => i >= 0);
    return {
      reached, connected: queue.length, total: cells.length, leaks,
      leakCells: [...new Set(leaks.map(l => l.index))],
      terminals: terminals.length, terminalsConnected: terminals.filter(i => reached[i]).length,
      solved: queue.length === cells.length && leaks.length === 0
    };
  }
  function generate(size, seed) {
    if (!Number.isInteger(size) || size < 2 || size > 9) throw new RangeError('Invalid board size');
    const rng = random(seed);
    const source = Math.floor(size / 2) * size + Math.floor(size / 2);
    const solution = Array(size * size).fill(0);
    const visited = Array(size * size).fill(false);
    const active = [source];
    visited[source] = true;
    while (active.length) {
      const slot = rng() < 0.4 ? active.length - 1 : Math.floor(rng() * active.length);
      const current = active[slot];
      const choices = DIRECTIONS.map(d => ({ d, index: neighbor(current, d, size) }))
        .filter(x => x.index >= 0 && !visited[x.index]);
      if (!choices.length) { active.splice(slot, 1); continue; }
      const choice = choices[Math.floor(rng() * choices.length)];
      solution[current] |= choice.d.bit;
      solution[choice.index] |= choice.d.opposite;
      visited[choice.index] = true;
      active.push(choice.index);
    }
    let initial = solution.map(m => rotate(m, Math.floor(rng() * 4)));
    // A random shuffle may reproduce a valid network (including another solution).
    // Break it explicitly instead of assuming that different rotations mean unsolved.
    if (analyze(size, initial, source).solved) {
      const index = initial.findIndex(m => degree(m) === 1);
      initial[index] = rotate(initial[index]);
    }
    return { size, seed: seed >>> 0, source, solution, initial };
  }
  const cache = new Map();
  function puzzle(level) {
    if (!Number.isInteger(level) || !LEVELS[level]) throw new RangeError('Unknown level');
    if (!cache.has(level)) {
      const p = generate(LEVELS[level].size, LEVELS[level].seed);
      Object.freeze(p.solution); Object.freeze(p.initial); cache.set(level, Object.freeze(p));
    }
    return cache.get(level);
  }
  // Gears share a turn but rotate in opposite directions. Start each pair
  // at complementary offsets from a known complete circuit.
  function gearPairs(level) {
    const p = puzzle(level), pairs = [], used = new Set();
    for (const [i, mask] of p.solution.entries()) {
      if (used.has(i) || orientations(mask).length !== 4) continue;
      const j = DIRECTIONS.map(d => neighbor(i,d,p.size)).find(k =>
        k >= 0 && !used.has(k) && orientations(p.solution[k]).length === 4);
      if (j === undefined) continue;
      pairs.push([i,j]); used.add(i); used.add(j);
      if (pairs.length >= p.size - 2) break;
    }
    return pairs;
  }
  function partner(state,i) {
    return state.pairs?.find(pair => pair.includes(i))?.find(k => k !== i);
  }
  const shape = mask => Math.min(...orientations(mask));
  // A straight pipe or junction cannot fit into a corner in any rotation.
  // Starting with one there makes an exchange essential, even for alternate solutions.
  function exchangeSlots(p) {
    const pick = random(p.seed ^ 0x422de), side = p.size;
    const corners = [0,side-1,side*(side-1),side*side-1];
    const others = p.solution.map((_,i)=>i).filter(i=>i!==p.source && !corners.includes(i));
    const slots = [];
    for (let k=0;k<Math.min(3,Math.floor((side-1)/2));k++) {
      const candidates = others.filter(i=>degree(p.solution[i])>2 || shape(p.solution[i])===5);
      if (!candidates.length) break;
      const i = candidates[Math.floor(pick()*candidates.length)];
      const j = corners.splice(Math.floor(pick()*corners.length),1)[0];
      slots.push(i,j);others.splice(others.indexOf(i),1);
    }
    return slots;
  }
  function misplaced(state) {
    if (!state.exchange) return null;
    const p = puzzle(state.level), slots = exchangeSlots(p);
    const wrong = slots.filter(i=>shape(state.cells[i])!==shape(p.solution[i]));
    if (!wrong.length) return null;
    const index = wrong[0], other = wrong.find(j=>shape(state.cells[j])===shape(p.solution[index]));
    return {index, other};
  }
  function create(level = 0, geared = false, exchange = false) {
    const p = puzzle(level), cells = [...p.initial];
    if (exchange) {
      geared = false;
      const slots = exchangeSlots(p);
      for (let k=0;k<slots.length;k+=2) {
        const i=slots[k], j=slots[k+1];
        [cells[i],cells[j]]=[cells[j],cells[i]];
      }
    }
    const pairs = geared ? gearPairs(level) : [];
    pairs.forEach(([a,b],k) => {
      const turns = 1 + (level + k) % 3;
      cells[a] = rotate(p.solution[a],turns);
      cells[b] = rotate(p.solution[b],-turns);
    });
    return { level, ...(geared ? {pairs} : {}), ...(exchange?{exchange:true}:{}), cells, locks: p.initial.map(() => false), moves: 0, hints: 0, checks: 0, elapsedMs: 0, status: 'playing', history: [] };
  }
  function nextLevel(level, completed = {}) {
    if (!Number.isInteger(level) || !LEVELS[level]) throw new RangeError('Unknown level');
    const unfinished = LEVELS.find(item => !Object.hasOwn(completed, item.id));
    if (!unfinished) return null;
    return level < LEVELS.length - 1 ? level + 1 : unfinished.id;
  }
  function report(state) { const p = puzzle(state.level); return analyze(p.size, state.cells, p.source); }
  function snapshot(state) { return { cells: [...state.cells], locks: [...state.locks], moves: state.moves, hints: state.hints }; }
  function update(state, changes) {
    const next = { ...state, ...changes, history: [...state.history.slice(-(MAX_HISTORY - 1)), snapshot(state)] };
    next.status = report(next).solved ? 'solved' : 'playing';
    return next;
  }
  function hintIndex(state) {
    const p = puzzle(state.level);
    const exchange = misplaced(state);
    if (exchange) return exchange.index;
    const wrong = i => state.cells[i] !== p.solution[i];
    const lockedWrong = state.cells.findIndex((_, i) => state.locks[i] && wrong(i));
    if (lockedWrong >= 0) return lockedWrong;
    // Boundary pieces first, then pieces alongside the live network.
    const live = report(state).reached;
    const ranked = state.cells.map((_, i) => i).filter(wrong).sort((a, b) => {
      const score = i => (i % p.size === 0 || i % p.size === p.size - 1 || i < p.size || i >= p.size * (p.size - 1) ? 4 : 0) + (live[i] ? 1 : 0);
      return score(b) - score(a) || a - b;
    });
    return ranked.length ? ranked[0] : -1;
  }
  function act(state, action) {
    if (!action || typeof action.type !== 'string') return state;
    if (action.type === 'restart') return create(state.level, !!state.pairs, state.exchange);
    if (action.type === 'undo') {
      if (!state.history.length) return state;
      const previous = state.history[state.history.length - 1];
      const next = { ...state, ...snapshot(previous), history: state.history.slice(0, -1) };
      next.status = report(next).solved ? 'solved' : 'playing';
      return next;
    }
    if (state.status === 'solved') return state;
    if (action.type === 'check') return { ...state, checks: state.checks + 1 };
    if (action.type === 'hint') {
      const trade = misplaced(state);
      if (trade) {
        const {index,other} = trade;
        const cells=[...state.cells], locks=[...state.locks];
        [cells[index],cells[other]]=[cells[other],cells[index]];
        locks[index]=locks[other]=false;
        return update(state,{cells,locks,moves:state.moves+1,hints:state.hints+1});
      }
      const index = hintIndex(state);
      if (index < 0) return state;
      const cells = [...state.cells], locks = [...state.locks];
      cells[index] = puzzle(state.level).solution[index]; locks[index] = true;
      const mate = partner(state,index);
      if (mate !== undefined) { cells[mate] = puzzle(state.level).solution[mate]; locks[mate] = true; }
      return update(state, { cells, locks, moves: state.moves + 1, hints: state.hints + 1 });
    }
    const i = action.index;
    if (!Number.isInteger(i) || i < 0 || i >= state.cells.length) return state;
    if (action.type === 'exchange' && state.exchange) {
      const j=action.other, slots=exchangeSlots(puzzle(state.level));
      if (i===j || !slots.includes(i) || !slots.includes(j) || state.locks[i] || state.locks[j] || state.cells[i]===state.cells[j]) return state;
      const cells=[...state.cells];[cells[i],cells[j]]=[cells[j],cells[i]];
      return update(state,{cells,moves:state.moves+1});
    }
    const mate = partner(state,i);
    if (action.type === 'lock') {
      const locks = [...state.locks]; locks[i] = !locks[i];
      if (mate !== undefined) locks[mate] = locks[i];
      return update(state, { locks });
    }
    if (action.type === 'rotate' && !state.locks[i]) {
      const turns = action.turns === undefined ? 1 : action.turns;
      if (!Number.isInteger(turns)) return state;
      const value = rotate(state.cells[i], turns);
      if (value === state.cells[i]) return state;
      const cells = [...state.cells]; cells[i] = value;
      if (mate !== undefined) cells[mate] = rotate(cells[mate],-turns);
      return update(state, { cells, moves: state.moves + 1 });
    }
    return state;
  }
  function tick(state, milliseconds) {
    return state.status === 'playing' && Number.isFinite(milliseconds) && milliseconds > 0
      ? { ...state, elapsedMs: Math.min(604800000, state.elapsedMs + milliseconds) } : state;
  }
  function integer(value, max = 1000000) { return Number.isInteger(value) && value >= 0 && value <= max; }
  function validSnapshot(value, p, slots = []) {
    const parts = cells=>slots.map(i=>shape(cells[i])).sort().join(',');

    return value && Array.isArray(value.cells) && value.cells.length === p.initial.length &&
      value.cells.every((m, i) => Number.isInteger(m) && m>0 && m<16 && (slots.includes(i) || orientations(p.solution[i]).includes(m))) &&
      (!slots.length || parts(value.cells)===parts(p.solution)) &&
      Array.isArray(value.locks) && value.locks.length === p.initial.length && value.locks.every(x => typeof x === 'boolean') &&
      integer(value.moves) && integer(value.hints) && value.hints <= value.moves;
  }
  function restoreState(value) {
    if (!value || !integer(value.level, LEVELS.length - 1)) return null;
    const p = puzzle(value.level);
    if (value.exchange && (value.exchange!==true || value.pairs)) return null;
    const slots=value.exchange? exchangeSlots(p):[];
    if (!validSnapshot(value, p, slots) || !integer(value.checks) || !Number.isFinite(value.elapsedMs) || value.elapsedMs < 0 || value.elapsedMs > 604800000 ||
        !Array.isArray(value.history) || value.history.length > MAX_HISTORY || value.history.some(h => !validSnapshot(h, p, slots))) return null;
    const pairs = value.pairs ? gearPairs(value.level) : null;
    if (pairs && [value,...value.history].some(s => pairs.some(([i,j]) =>
      s.locks[i] !== s.locks[j] || ![0,1,2,3].some(n =>
        rotate(p.solution[i],n) === s.cells[i] && rotate(p.solution[j],-n) === s.cells[j])))) return null;
    const state = { level: value.level, ...(value.exchange?{exchange:true}:{}), ...(pairs ? {pairs} : {}), ...snapshot(value), checks: value.checks, elapsedMs: value.elapsedMs,
      history: value.history.map(snapshot), status: 'playing' };
    state.status = report(state).solved ? 'solved' : 'playing';
    return state;
  }
  function encode(state, completed = {}) { return JSON.stringify({ version: SAVE_VERSION, state, completed }); }
  function decode(text) {
    try {
      if (typeof text !== 'string' || text.length > 2000000) return null;
      const data = JSON.parse(text);
      if (!data || data.version !== SAVE_VERSION) return null;
      const state = restoreState(data.state);
      if (!state || !data.completed || typeof data.completed !== 'object' || Array.isArray(data.completed)) return null;
      const completed = {};
      for (const [key, item] of Object.entries(data.completed)) {
        if (!/^(0|[1-9][0-9]*)$/.test(key) || !LEVELS[Number(key)] || !item || !integer(item.moves) || !integer(item.hints) ||
            item.hints > item.moves || !Number.isFinite(item.elapsedMs) || item.elapsedMs < 0 || item.elapsedMs > 604800000) return null;
        completed[key] = { moves: item.moves, hints: item.hints, elapsedMs: item.elapsedMs };
      }
      return { state, completed };
    } catch { return null; }
  }
  return Object.freeze({ DIRECTIONS, CHAPTERS, LEVELS, MAX_HISTORY, SAVE_VERSION, random, rotate, orientations, neighbor, degree, analyze, generate, puzzle, create, exchangeSlots, misplaced, nextLevel, report, hintIndex, act, tick, encode, decode, restoreState });
});
