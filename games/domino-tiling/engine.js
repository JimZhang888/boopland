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
      return { ...fresh, ...(s.trial && validMarks(p,s.trial.joins,s.trial.walls) ? {trial:{joins:cloneEdges(s.trial.joins),walls:cloneEdges(s.trial.walls)}} : {}), joins: cloneEdges(s.joins), walls: cloneEdges(s.walls),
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
  // Flip two parallel dominoes by crossing their shared side. Both new
  // joins must respect the player's pencil walls, including the far one.
  function flipPair(p,state,a,b) {
    if (!adjacent(p,a,b)) return null;
    const first=state.joins.find(e=>e.includes(a)), second=state.joins.find(e=>e.includes(b));
    if (!first || !second || first===second) return null;
    const x=first.find(k=>k!==a), y=second.find(k=>k!==b);
    if (!adjacent(p,x,y) || x-a!==y-b) return null;
    const joins=[edge(a,b),edge(x,y)];
    if (joins.some(e=>state.walls.some(w=>edgeKey(...e)===edgeKey(...w)))) return null;
    return {first,second,joins};
  }
  function act(p, state, action) {
    if (action.type === 'restart') return { state: createState(p), changed: true, reason: 'restart' };
    if (action.type === 'undo') {
      if (!state.history.length) return { state, changed: false, reason: 'nothing' };
      const prev = state.history[state.history.length - 1];
      return { state: { ...state, joins: cloneEdges(prev.joins), walls: cloneEdges(prev.walls), history: state.history.slice(0, -1), moves: state.moves + 1 }, changed: true, reason: 'undo' };
    }
    if (analyze(p, state.joins).complete) return { state, changed: false, reason: 'complete' };
    if (action.type === 'flipPair') {
      const flip=flipPair(p,state,action.a,action.b);
      if(!flip)return {state,changed:false,reason:'occupied'};
      const rest=state.joins.filter(e=>e!==flip.first&&e!==flip.second);
      return {state:changed(state,[...cloneEdges(rest),...flip.joins],cloneEdges(state.walls)),changed:true,reason:'flipped'};
    }
    if (action.type === 'trial') {
      return {state:{...state,trial:{joins:cloneEdges(state.joins),walls:cloneEdges(state.walls)}},changed:true};
    }
    if (action.type === 'commit' || action.type === 'rollback') {
      if (!state.trial) return {state, changed:false, reason:'nothing'};
      const {trial,...base} = state;
      return {state:action.type === 'rollback' ? changed(base,trial.joins,trial.walls) : base,changed:true};
    }
    if (action.type === 'hint' || action.type === 'reveal') {
      const note = deduction(p,state);
      if (note?.conflict) return {state,changed:false,reason:'contradiction'};
      if (!note?.edge) return {state,changed:false,reason:'limit'};
      const next = note.edge;
      if (action.type === 'reveal') return {state:{...state,hints:state.hints+1},changed:true,edge:next};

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
  const kind = (p, [a,b]) => pairKey(p.grid[a], p.grid[b]);
  // Local possibilities, deliberately before lookahead. A unique position is
  // conditional on the player's pencil marks, not a claim of solvability.
  function notebook(p, {joins = [], walls = []} = {}) {
    const report = analyze(p, joins);
    const blocked = new Set(walls.map(e => edgeKey(...e)));
    const pairs = Object.fromEntries(allPairs(p.max).map(k => [k, []]));
    const cells = p.grid.map(() => []);
    for (const a of report.uncovered) for (const b of [a + 1, a + p.cols]) {
      if (!adjacent(p,a,b) || report.cover[b] || blocked.has(edgeKey(a,b))) continue;
      const e = [a,b], key = kind(p,e);
      if (report.counts[key]) continue;
      pairs[key].push(e); cells[a].push(e); cells[b].push(e);
    }
    return { ...report, cells, pairs };
  }
  function deadEnd(n) {
    const pair = n.missing.find(k => !n.pairs[k].length);
    if (pair) return { reason:'noPair', pair };
    const cell = n.uncovered.find(k => !n.cells[k].length);
    return cell == null ? null : { reason:'noCell', cell };
  }
  // Simulate the rejected edge, taking only forced moves until either a
  // concrete contradiction or a second fork. Keep each frame for the reader.
  function refute(p, state, other) {
    let joins = [...state.joins,other];
    const frames = [{joins,edge:other,reason:'assume'}];
    while(joins.length<=p.grid.length/2) {
      const n=notebook(p,{joins,walls:state.walls});
      const witness=deadEnd(n);
      if(witness) {
        frames.push({joins,...witness});
        return frames;
      }
      const cell=n.uncovered.find(i=>n.cells[i].length===1);
      const pair=n.missing.find(k=>n.pairs[k].length===1);
      if(cell==null && !pair) return null;
      const edge=cell!=null ? n.cells[cell][0] : n.pairs[pair][0];
      joins=[...joins,edge];
      frames.push({joins,edge,cell,pair,reason:cell!=null?'onlyCell':'onlyPair'});
    }
    return null;
  }
  function deduction(p, state) {
    const n = notebook(p,state);
    if (n.complete) return null;
    const feasible = solve(p,{...state,limit:1});
    if (!feasible.solutions.length) {
      if (feasible.exhausted) return {reason:'limit'};
      const answer = solve(p,{limit:1}).solutions[0];
      if (!answer) return {reason:'contradiction'};
      const right = new Set(answer.map(e => edgeKey(...e)));
      const bad = state.joins.find(e => !right.has(edgeKey(...e)));
      return { reason:bad ? 'badTile' : 'badWall', conflict:true,
        edge:bad || state.walls.find(e => right.has(edgeKey(...e))) };
    }
    const forced = n.missing.find(k => n.pairs[k].length === 1);
    if (forced) return {reason:'onlyPair', edge:n.pairs[forced][0], pair:forced};
    const cell = n.uncovered.find(i => n.cells[i].length === 1);
    if (cell != null) return {reason:'onlyCell', cell, edge:n.cells[cell][0]};
    // Every alternative of a two-way fork must fail on a unique board.
    // Prefer a one-move proof with an observable witness over deep search.
    const solution = new Set(feasible.solutions[0].map(e => edgeKey(...e)));
    let fallback, shortest;
    const forks = [...n.missing.map(k => n.pairs[k]), ...n.uncovered.map(i => n.cells[i])];
    for (const options of forks) {
      if (options.length !== 2) continue;
      const good = options.find(e => solution.has(edgeKey(...e)));
      const other = options.find(e => e !== good);
      const after = notebook(p,{joins:[...state.joins,other], walls:state.walls});
      const witness = deadEnd(after);
      const result = {reason:'branch', edge:good, other, ...witness};
      if (witness) return result;
      fallback ||= result;
      const frames=refute(p,state,other);
      if (frames && (!shortest || frames.length<shortest.frames.length)) shortest={...result,frames};
    }
    if (fallback) return shortest || fallback;
    return {reason:'search', edge:feasible.solutions[0][state.joins.length]};
  }
  function walkthrough(p) {
    let state = createState(p);
    const steps = [];
    while (!analyze(p,state.joins).complete) {
      const note = deduction(p,state);
      if (!note?.edge || note.conflict) return [];
      const [a,b] = note.edge;
      state = act(p,state,{type:'join',a,b}).state;
      steps.push({...note, joins:state.joins});
    }
    return steps;
  }
  function daily(pool, date = new Date()) {
    // Use local civil dates. UTC arithmetic avoids daylight-saving shifts.
    const day = Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate()) / 86400000);
    const id = 'day-' + new Date(day*86400000).toISOString().slice(0,10);
    let seed = Math.imul(day, 2654435761) >>> 0;
    const draw = n => Math.floor(((seed = (Math.imul(seed,1664525)+1013904223) >>> 0) / 4294967296) * n);
    const p = pool[((day % pool.length) + pool.length) % pool.length];
    const labels = Array.from({length:p.max+1},(_,i)=>i);
    for (let i=p.max;i>0;i--) {
      const j = draw(i+1); [labels[i],labels[j]] = [labels[j],labels[i]];
    }
    const flipX = draw(2), flipY = draw(2);
    const map = k => (flipY ? p.rows-1-Math.floor(k/p.cols) : Math.floor(k/p.cols))*p.cols +
      (flipX ? p.cols-1-k%p.cols : k%p.cols);
    return {...p,id,grid:p.grid.map((_,k)=>labels[p.grid[map(k)]]),
      solution:p.solution.map(e=>edge(...e.map(map)))};
  }
  return Object.freeze({ flipPair, notebook, deduction, walkthrough, daily, kind, pairKey, allPairs, validPuzzle, adjacent, edgeKey, analyze, createState, restore, saveString, act, solve });
});
