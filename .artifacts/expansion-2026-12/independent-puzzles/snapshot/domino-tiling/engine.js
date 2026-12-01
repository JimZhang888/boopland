(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.DominoEngine = api;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';
  const integer = n => Number.isInteger(n) && n >= 0;
  function pairKey(a, b) {
    if (!integer(a) || !integer(b)) throw new RangeError('Non-negative integer pips required');
    return a <= b ? `${a}-${b}` : `${b}-${a}`;
  }
  function allPairs(max) {
    if (!integer(max) || max > 9) throw new RangeError('Invalid maximum');
    const pairs = [];
    for (let a = 0; a <= max; a++) for (let b = a; b <= max; b++) pairs.push(pairKey(a, b));
    return pairs;
  }
  function validPuzzle(p) {
    return !!p && typeof p.id === 'string' && integer(p.max) && p.max <= 9 &&
      Number.isInteger(p.rows) && p.rows > 1 && Number.isInteger(p.cols) && p.cols > 1 &&
      p.rows * p.cols === (p.max + 1) * (p.max + 2) && Array.isArray(p.grid) &&
      p.grid.length === p.rows * p.cols && p.grid.every(n => integer(n) && n <= p.max);
  }
  function adjacent(p, a, b) {
    if (!integer(a) || !integer(b) || a >= p.grid.length || b >= p.grid.length) return false;
    return Math.abs(Math.floor(a / p.cols) - Math.floor(b / p.cols)) + Math.abs(a % p.cols - b % p.cols) === 1;
  }
  const edgeKey = (a, b) => a < b ? `${a}:${b}` : `${b}:${a}`;
  const edge = (a, b) => a < b ? [a, b] : [b, a];
  const cloneEdges = list => list.map(e => e.slice());
  function analyze(p, joins = []) {
    if (!validPuzzle(p) || !Array.isArray(joins)) return { complete: false, valid: false, errors: ['puzzle'], duplicates: [], missing: [], uncovered: [] };
    const counts = Object.fromEntries(allPairs(p.max).map(k => [k, 0]));
    const cover = Array(p.grid.length).fill(0);
    const errors = [];
    for (const e of joins) {
      if (!Array.isArray(e) || e.length !== 2 || !adjacent(p, e[0], e[1])) { errors.push('edge'); continue; }
      cover[e[0]]++; cover[e[1]]++;
      counts[pairKey(p.grid[e[0]], p.grid[e[1]])]++;
    }
    if (cover.some(n => n > 1)) errors.push('overlap');
    const duplicates = Object.keys(counts).filter(k => counts[k] > 1);
    const missing = Object.keys(counts).filter(k => !counts[k]);
    const uncovered = cover.flatMap((n, i) => n === 0 ? [i] : []);
    if (duplicates.length) errors.push('duplicate');
    return { complete: !errors.length && !missing.length && !uncovered.length, valid: !errors.length, errors, duplicates, missing, uncovered, counts, cover };
  }
  function validMarks(p, joins, walls) {
    if (!Array.isArray(joins) || !Array.isArray(walls) || joins.length > p.grid.length / 2 || walls.length > p.grid.length * 2) return false;
    const occupied = new Set(), keys = new Set();
    for (const e of joins) {
      if (!Array.isArray(e) || e.length !== 2 || !adjacent(p, ...e) || occupied.has(e[0]) || occupied.has(e[1])) return false;
      occupied.add(e[0]); occupied.add(e[1]); keys.add(edgeKey(...e));
    }
    for (const e of walls) {
      if (!Array.isArray(e) || e.length !== 2 || !adjacent(p, ...e) || keys.has(edgeKey(...e))) return false;
      keys.add(edgeKey(...e));
    }
    return true;
  }
  function createState(p) {
    if (!validPuzzle(p)) throw new TypeError('Invalid puzzle');
    return { version: 1, puzzleId: p.id, joins: [], walls: [], history: [], moves: 0, hints: 0, seconds: 0 };
  }
  function restore(p, saved) {
    const fresh = createState(p);
    try {
      const s = typeof saved === 'string' ? JSON.parse(saved) : saved;
      if (!s || s.version !== 1 || s.puzzleId !== p.id || !validMarks(p, s.joins, s.walls) ||
          !Array.isArray(s.history) || s.history.length > 200 ||
          !s.history.every(h => h && validMarks(p, h.joins, h.walls)) ||
          !['moves', 'hints', 'seconds'].every(k => integer(s[k]) && s[k] <= 31536000)) return fresh;
      return { ...fresh, joins: cloneEdges(s.joins), walls: cloneEdges(s.walls),
        history: s.history.map(h => ({ joins: cloneEdges(h.joins), walls: cloneEdges(h.walls) })),
        moves: s.moves, hints: s.hints, seconds: s.seconds };
    } catch { return fresh; }
  }
  function saveString(state) { return JSON.stringify(state); }
  function changed(state, joins, walls, hinted = false) {
    return { ...state, joins, walls,
      history: [...state.history.slice(-199), { joins: cloneEdges(state.joins), walls: cloneEdges(state.walls) }],
      moves: state.moves + 1, hints: state.hints + (hinted ? 1 : 0) };
  }
  function act(p, state, action) {
    if (action.type === 'restart') return { state: createState(p), changed: true, reason: 'restart' };
    if (action.type === 'undo') {
      if (!state.history.length) return { state, changed: false, reason: 'nothing' };
      const prev = state.history[state.history.length - 1];
      return { state: { ...state, joins: cloneEdges(prev.joins), walls: cloneEdges(prev.walls), history: state.history.slice(0, -1), moves: state.moves + 1 }, changed: true, reason: 'undo' };
    }
    if (analyze(p, state.joins).complete) return { state, changed: false, reason: 'complete' };
    if (action.type === 'hint') {
      const result = solve(p, { joins: state.joins, walls: state.walls, limit: 1 });
      if (!result.solutions.length) return { state, changed: false, reason: result.exhausted ? 'limit' : 'contradiction' };
      const keys = new Set(state.joins.map(e => edgeKey(...e)));
      const next = result.solutions[0].find(e => !keys.has(edgeKey(...e)));
      if (!next) return { state, changed: false, reason: 'complete' };
      return { state: changed(state, [...cloneEdges(state.joins), next.slice()], cloneEdges(state.walls), true), changed: true, reason: 'hint', edge: next };
    }
    if (!['join', 'wall'].includes(action.type) || !adjacent(p, action.a, action.b)) return { state, changed: false, reason: 'adjacent' };
    const k = edgeKey(action.a, action.b);
    const atJoin = state.joins.findIndex(e => edgeKey(...e) === k);
    const atWall = state.walls.findIndex(e => edgeKey(...e) === k);
    let joins = cloneEdges(state.joins), walls = cloneEdges(state.walls);
    if (action.type === 'join') {
      if (atJoin >= 0) joins.splice(atJoin, 1);
      else {
        if (joins.some(e => e.includes(action.a) || e.includes(action.b))) return { state, changed: false, reason: 'occupied' };
        joins.push(edge(action.a, action.b));
        if (atWall >= 0) walls.splice(atWall, 1);
      }
    } else {
      if (atWall >= 0) walls.splice(atWall, 1);
      else {
        walls.push(edge(action.a, action.b));
        if (atJoin >= 0) joins.splice(atJoin, 1);
      }
    }
    return { state: changed(state, joins, walls), changed: true, reason: action.type };
  }
  // Exact cover: each cell and each unordered pip combination is a constraint.
  function solve(p, options = {}) {
    const { joins = [], walls = [], limit = 2, nodeLimit = 200000 } = options;
    if (!validPuzzle(p) || !validMarks(p, joins, walls) || !analyze(p, joins).valid) return { solutions: [], nodes: 0, exhausted: false };
    const keys = allPairs(p.max), count = p.grid.length, blocked = new Set(walls.map(e => edgeKey(...e)));
    const keyIndex = new Map(keys.map((k, i) => [k, count + i]));
    const candidates = [], constraints = Array.from({ length: count + keys.length }, () => []);
    for (let a = 0; a < count; a++) for (const b of [a + 1, a + p.cols]) {
      if (!adjacent(p, a, b) || blocked.has(edgeKey(a, b))) continue;
      const c = { e: [a, b], slots: [a, b, keyIndex.get(pairKey(p.grid[a], p.grid[b]))] };
      const idx = candidates.push(c) - 1;
      c.slots.forEach(slot => constraints[slot].push(idx));
    }
    const used = new Uint8Array(constraints.length), chosen = cloneEdges(joins), solutions = [];
    for (const e of joins) for (const slot of [...e, keyIndex.get(pairKey(p.grid[e[0]], p.grid[e[1]]))]) used[slot] = 1;
    let nodes = 0, exhausted = false;
    function search() {
      if (solutions.length >= limit || exhausted) return;
      if (++nodes > nodeLimit) { exhausted = true; return; }
      let choices = null;
      for (let s = 0; s < constraints.length; s++) {
        if (used[s]) continue;
        const available = constraints[s].filter(i => candidates[i].slots.every(x => !used[x]));
        if (!available.length) return;
        if (choices === null || available.length < choices.length) choices = available;
        if (choices.length === 1) break;
      }
      if (choices === null) { solutions.push(cloneEdges(chosen)); return; }
      for (const idx of choices) {
        const c = candidates[idx];
        c.slots.forEach(s => { used[s] = 1; }); chosen.push(c.e);
        search();
        chosen.pop(); c.slots.forEach(s => { used[s] = 0; });
        if (solutions.length >= limit || exhausted) break;
      }
    }
    search();
    return { solutions, nodes, exhausted };
  }
  return Object.freeze({ pairKey, allPairs, validPuzzle, adjacent, edgeKey, analyze, createState, restore, saveString, act, solve });
});
