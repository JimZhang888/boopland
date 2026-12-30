(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.TentCampEngine = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const EMPTY = 0, TENT = 1, GRASS = 2, SAVE_VERSION = 1;
  const row = (i, n) => Math.floor(i / n);
  const col = (i, n) => i % n;
  const adjacent = (a, b, n) => Math.abs(row(a, n) - row(b, n)) + Math.abs(col(a, n) - col(b, n)) === 1;
  const touching = (a, b, n) => a !== b && Math.abs(row(a, n) - row(b, n)) <= 1 && Math.abs(col(a, n) - col(b, n)) <= 1;
  function neighbors(i, n) {
    return [i - n, i + n, i - 1, i + 1].filter(j => j >= 0 && j < n * n && adjacent(i, j, n));
  }
  function assertPuzzle(p) {
    if (!p || !Number.isInteger(p.size) || p.size < 2 || p.size > 12 || typeof p.id !== 'string') throw new Error('Invalid puzzle');
    const n = p.size;
    if (!Array.isArray(p.trees) || !p.trees.length || new Set(p.trees).size !== p.trees.length || p.trees.some(i => !Number.isInteger(i) || i < 0 || i >= n * n)) throw new Error('Invalid trees');
    for (const counts of [p.rows, p.cols]) {
      if (!Array.isArray(counts) || counts.length !== n || counts.some(x => !Number.isInteger(x) || x < 0 || x > Math.ceil(n / 2)) || counts.reduce((a, b) => a + b, 0) !== p.trees.length) throw new Error('Invalid quotas');
    }
    return true;
  }
  function validCells(p, cells) {
    return Array.isArray(cells) && cells.length === p.size * p.size && cells.every((x, i) => Number.isInteger(x) && x >= EMPTY && x <= GRASS && (!p.trees.includes(i) || x === EMPTY));
  }
  // An augmenting-path matching is essential: adjacency alone does not establish a bijection.
  function match(p, tents) {
    const owners = new Map();
    function augment(tent, seen) {
      for (const tree of p.trees) {
        if (seen.has(tree) || !adjacent(tent, tree, p.size)) continue;
        seen.add(tree);
        if (!owners.has(tree) || augment(owners.get(tree), seen)) { owners.set(tree, tent); return true; }
      }
      return false;
    }
    let count = 0;
    for (const tent of tents) if (augment(tent, new Set())) count++;
    return { count, pairs: Array.from(owners, ([tree, tent]) => ({ tree, tent })) };
  }
  function evaluate(p, cells) {
    assertPuzzle(p);
    if (!validCells(p, cells)) throw new Error('Invalid cells');
    const n = p.size, tents = [], rows = Array(n).fill(0), cols = Array(n).fill(0), errors = [];
    cells.forEach((v, i) => { if (v === TENT) { tents.push(i); rows[row(i, n)]++; cols[col(i, n)]++; } });
    for (let a = 0; a < tents.length; a++) for (let b = a + 1; b < tents.length; b++) {
      if (touching(tents[a], tents[b], n)) errors.push({ code: 'touch', cells: [tents[a], tents[b]] });
    }
    tents.forEach(i => { if (!p.trees.some(t => adjacent(i, t, n))) errors.push({ code: 'orphan', cells: [i] }); });
    rows.forEach((v, r) => { if (v > p.rows[r]) errors.push({ code: 'rowOver', line: r, cells: tents.filter(i => row(i, n) === r) }); });
    cols.forEach((v, c) => { if (v > p.cols[c]) errors.push({ code: 'colOver', line: c, cells: tents.filter(i => col(i, n) === c) }); });
    const matching = match(p, tents);
    if (matching.count < tents.length && !errors.some(e => e.code === 'orphan')) {
      // Reachable alternating paths isolate the competing tents and trees.
      const contested = new Set(tents.filter(i => !matching.pairs.some(edge=>edge.tent===i)));
      const trees = new Set();
      for (const tent of contested) for (const tree of p.trees) {
        if (!adjacent(tent,tree,n)) continue;
        trees.add(tree);
        const owner=matching.pairs.find(edge=>edge.tree===tree);
        if(owner) contested.add(owner.tent);
      }
      errors.push({code:'matching',cells:[...contested,...trees]});
    }
    const complete = errors.length === 0 && tents.length === p.trees.length && rows.every((v, i) => v === p.rows[i]) && cols.every((v, i) => v === p.cols[i]) && matching.count === p.trees.length;
    return { complete, errors, rows, cols, tents: tents.length, matching };
  }
  // Enumerates row patterns, with vertical/diagonal exclusion and column bounds.
  // The independent test oracle uses combinations instead of this row-pattern algorithm.
  function solve(p, options = {}) {
    assertPuzzle(p);
    const n = p.size, trees = new Set(p.trees), cells = options.cells || Array(n * n).fill(EMPTY);
    if (!validCells(p, cells)) return { solutions: [], nodes: 0 };
    const limit = Math.max(1, options.limit || 2), patterns = [], solutions = [], used = Array(n).fill(0), selected = [];
    let nodes = 0;
    for (let r = 0; r < n; r++) {
      const list = [];
      for (let mask = 0; mask < (1 << n); mask++) {
        if (mask & (mask << 1)) continue;
        let count = 0, ok = true;
        for (let c = 0; c < n; c++) {
          const i = r * n + c, chosen = !!(mask & (1 << c));
          if (chosen) {
            count++;
            if (trees.has(i) || cells[i] === GRASS || !neighbors(i, n).some(j => trees.has(j))) ok = false;
          } else if (cells[i] === TENT) ok = false;
        }
        if (ok && count === p.rows[r]) list.push(mask);
      }
      patterns.push(list);
    }
    function visit(r, previous) {
      nodes++;
      if (r === n) {
        if (used.every((x, c) => x === p.cols[c]) && match(p, selected).count === p.trees.length) solutions.push(selected.slice());
        return solutions.length >= limit;
      }
      for (const mask of patterns[r]) {
        if (mask & (previous | (previous << 1) | (previous >> 1))) continue;
        let possible = true;
        for (let c = 0; c < n; c++) {
          const next = used[c] + ((mask >> c) & 1);
          if (next > p.cols[c] || next + Math.ceil((n - r - 1) / 2) < p.cols[c]) possible = false;
        }
        if (!possible) continue;
        const length = selected.length;
        for (let c = 0; c < n; c++) if (mask & (1 << c)) { used[c]++; selected.push(r * n + c); }
        const stop = visit(r + 1, mask);
        for (let c = 0; c < n; c++) if (mask & (1 << c)) used[c]--;
        selected.length = length;
        if (stop) return true;
      }
      return false;
    }
    visit(0, 0);
    return { solutions, nodes };
  }
  // A partial matching is a sketch. Only draw solid edges that are unavoidable
  // for the current tents. Removing the proposed tree tests a forced pairing.
  function canPair(p, tents, tree, tent) {
    const rest = tents.filter(i => i !== tent);
    return match({ ...p, trees: p.trees.filter(i => i !== tree) }, rest).count === rest.length;
  }
  function inspect(p, cells, result = evaluate(p, cells)) {
    const n = p.size, tents = [], blocked = [], options = {}, edges = [];
    cells.forEach((v, i) => { if (v === TENT) tents.push(i); });
    cells.forEach((v, i) => {
      if (p.trees.includes(i)) blocked[i] = 'tree';
      else if (v === TENT) blocked[i] = '';
      else if (v === GRASS) blocked[i] = 'grass';
      else if (result.rows[row(i,n)] >= p.rows[row(i,n)]) blocked[i] = 'fullRow';
      else if (result.cols[col(i,n)] >= p.cols[col(i,n)]) blocked[i] = 'fullCol';
      else if (tents.some(j => touching(i,j,n))) blocked[i] = 'touch';
      else if (!neighbors(i,n).some(j => p.trees.includes(j))) blocked[i] = 'orphan';
      else blocked[i] = '';
    });
    for (const tree of p.trees) {
      options[tree] = neighbors(tree,n).filter(i => !blocked[i] && canPair(p,tents,tree,i));
      for (const tent of options[tree]) if (cells[tent] === TENT) edges.push({ tree, tent });
    }
    for (const edge of edges) edge.loose = edges.some(o => o.tent === edge.tent && o.tree !== edge.tree);
    blocked.forEach((reason,i) => {
      if (!reason && cells[i] === EMPTY && !p.trees.some(tree => options[tree].includes(i))) blocked[i] = 'matching';
    });
    const lines = [];
    for (const axis of ['rows','cols']) {
      for (let k=0; k<n; k++) {
        const indices = Array.from({length:n}, (_,j) => axis === 'rows' ? k*n+j : j*n+k);
        const candidates = indices.filter(i => !cells[i] && !blocked[i]);
        const need = p[axis][k] - result[axis][k];
        lines.push({ axis, k, indices, candidates, need });
      }
    }
    return { options, blocked, lines, edges, ambiguous: edges.some(e => e.loose) };
  }

  // Enumerate only this strip, so a player can check the deduction on paper.
  function lineFit(line) {
    const { indices, candidates, need } = line;
    let common = candidates.slice(), count = 0;
    function visit(j, chosen) {
      if (chosen.length === need) {
        count++; common = common.filter(i => chosen.includes(i)); return;
      }
      if (j >= indices.length || chosen.length + Math.ceil((indices.length-j)/2) < need) return;
      if (candidates.includes(indices[j])) visit(j+2,[...chosen,indices[j]]);
      visit(j+1,chosen);
    }
    if (need >= 0) visit(0,[]);
    return { count, forced: count ? common : [] };
  }
  // For a branch hint, test the opposite assumption until a strip or tree
  // has no options. Each placement is justified by a local forced move.
  function contradiction(p,cells,index){
    const trial=cells.slice(), steps=[];
    trial[index]=GRASS;
    for(let turn=0;turn<p.trees.length;turn++){
      const info=inspect(p,trial);
      const tree=p.trees.find(i=>info.options[i].length===0);
      if(tree!==undefined)return {tree,steps};
      const strips=info.lines.map(line=>({line,...lineFit(line)}));
      const failed=strips.find(strip=>!strip.count);
      if(failed)return {line:failed.line,steps};
      const single=p.trees.find(i=>info.options[i].length===1&&!trial[info.options[i][0]]);
      let move;
      if(single!==undefined)move={tree:single,index:info.options[single][0]};
      else {
        const forced=strips.find(strip=>strip.forced.length);
        if(!forced)return null;
        move={line:forced.line,index:forced.forced[0]};
      }
      steps.push(move);
      trial[move.index]=TENT;
    }
    return null;
  }
  function advice(p, state) {
    if (state.won) return null;
    const cells = state.cells, n = p.size;
    const answer = solve(p,{limit:1}).solutions[0];
    if (!answer) return null;
    const wrong = cells.findIndex((v,i) => v && (v === TENT) !== answer.includes(i));
    if (wrong >= 0) return { index:wrong, reason:'repair', value:answer.includes(wrong)?TENT:GRASS, region:cells.map((_,i)=>i).filter(i=>row(i,n)===row(wrong,n)) };
    const info = inspect(p,cells);
    for (const tree of p.trees) {
      const choices = info.options[tree];
      if (choices.length === 1 && !cells[choices[0]]) return { index:choices[0], value:TENT, reason:'single', region:[tree,...neighbors(tree,n)], tree };
    }
    for (const line of info.lines) {
      if (line.need < 1) continue;
      const fit = lineFit(line);
      if (fit.forced.length) return { index:fit.forced[0], value:TENT, reason:line.need === line.candidates.length?'fit':'space', region:line.indices, line, count:fit.count };
    }
    // Some late puzzles require a contradiction. Give a concrete counterfactual
    // using the two branches, without exposing the remaining layout.
    let tip=null;
    for(const index of answer.filter(i=>!cells[i])){
      const proof=contradiction(p,cells,index);
      const line=info.lines[row(index,n)];
      if(!tip||proof&&(!tip.proof||proof.steps.length<tip.proof.steps.length)){
        tip={index, value:TENT, reason:'branch', region:line.indices, line,proof};
      }
    }
    return tip;
  }
  function pairings(p, cells) {
    // Completed boards only. A tree can touch at most two non-touching tents.
    const out=[], used=new Set(), pairs=[];
    function visit(k) {
      if (k===p.trees.length) {out.push(pairs.slice());return;}
      const tree=p.trees[k];
      for(const tent of neighbors(tree,p.size)) if(cells[tent]===TENT && !used.has(tent)) {
        pairs.push({tree,tent});used.add(tent);visit(k+1);pairs.pop();used.delete(tent);
      }
    }
    if(evaluate(p,cells).complete) visit(0);
    return out;
  }
  function revisit(p,state,frame) {
    if(!trail(state).includes(frame))return state;
    const cells=Array.from(frame.slice(1),Number);
    return validCells(p,cells)&&cells.some((v,i)=>v!==state.cells[i]) ? commit(p,state,cells,'r') : state;
  }
  function stamp(cells,type) { return type+cells.join(''); }
  function trail(state) {
    return state.trail || [...state.history.map(h => stamp(h.cells,'m')), stamp(state.cells,'m')];
  }
  function commit(p,state,cells,type) {
    const history = [...state.history, {cells:state.cells.slice(),moves:state.moves}].slice(-200);
    return {...state,cells,history,moves:state.moves+1,hints:state.hints+Number(type==='h'),
      trail:[...trail(state),stamp(cells,type)].slice(-256),won:evaluate(p,cells).complete};
  }
  // The player chooses the tent. Only the touching squares are implied grass.
  function pitch(p,state,tree,tent) {
    if (state.won || !p.trees.includes(tree) || !Number.isInteger(tent) || state.cells[tent] !== EMPTY ||
        !inspect(p,state.cells).options[tree].includes(tent)) return state;
    const cells = state.cells.map((v,i) => {
      if (i === tent) return TENT;
      return v === EMPTY && !p.trees.includes(i) && touching(tent,i,p.size) ? GRASS : v;
    });
    return commit(p,state,cells,'m');
  }
  function meadow(p, state, indices) {
    if (state.won) return state;
    const cells = state.cells.slice();
    for (const i of indices) if (Number.isInteger(i) && cells[i] === EMPTY && !p.trees.includes(i)) cells[i] = GRASS;
    return cells.some((x,i)=>x!==state.cells[i]) ? commit(p,state,cells,'g') : state;
  }
  function daily(bank,date) {
    const y = date.getFullYear(), m = date.getMonth(), d = date.getDate();
    const day = Math.floor(Date.UTC(y,m,d)/86400000);
    const slot = ((day % (bank.length*8)) + bank.length*8) % (bank.length*8);
    const p = bank[slot % bank.length], n = p.size, flip = Math.floor(slot / bank.length);
    function map(i) {
      let r=row(i,n), c=col(i,n);
      if (flip & 4) [r,c]=[c,r];
      return (flip & 1 ? n-1-r : r)*n + (flip & 2 ? n-1-c : c);
    }
    const solution=p.solution.map(map).sort((a,b)=>a-b);
    const rows=Array(n).fill(0), cols=rows.slice();
    for(const i of solution){ rows[row(i,n)]++; cols[col(i,n)]++; }
    const id='day-'+[y,String(m+1).padStart(2,'0'),String(d).padStart(2,'0')].join('-');
    return {...p,id,rows,cols,solution,trees:p.trees.map(map)};
  }
  function createState(p) {
    assertPuzzle(p);
    return { levelId: p.id, cells: Array(p.size * p.size).fill(EMPTY), history: [], moves: 0, hints: 0, elapsed: 0, won: false };
  }
  function mark(p, state, index, value, isHint = false) {
    if (state.won || !Number.isInteger(index) || index < 0 || index >= state.cells.length || p.trees.includes(index) || ![EMPTY, TENT, GRASS].includes(value) || state.cells[index] === value) return state;
    const cells = state.cells.slice();
    cells[index] = value;
    return commit(p,state,cells,isHint ? "h" : "m");
  }
  function undo(p, state) {
    if (!state.history.length) return state;
    const previous = state.history[state.history.length - 1];
    return { ...state, cells: previous.cells.slice(), trail:[...trail(state),stamp(previous.cells,'u')].slice(-256), moves: previous.moves, history: state.history.slice(0, -1), won: evaluate(p, previous.cells).complete };
  }
  function hint(p, state) {
    if (state.won) return { state, index: -1, kind: 'done' };
    const answer = solve(p, { limit: 1 }).solutions[0];
    if (!answer) return { state, index: -1, kind: 'none' };
    const solution = new Set(answer), trees = new Set(p.trees);
    let index = state.cells.findIndex((v, i) => !trees.has(i) && ((v === TENT && !solution.has(i)) || (v === GRASS && solution.has(i))));
    let kind = 'repair';
    if (index < 0) {
      // Prefer useful grass deductions before revealing another tent.
      index = state.cells.findIndex((v, i) => v === EMPTY && !trees.has(i) && !solution.has(i) && (p.rows[row(i, p.size)] === 0 || p.cols[col(i, p.size)] === 0 || state.cells.some((x, j) => x === TENT && touching(i, j, p.size))));
      kind = 'grass';
    }
    if (index < 0) { index = answer.find(i => state.cells[i] !== TENT) ?? -1; kind = 'tent'; }
    if (index < 0) return { state, index: -1, kind: 'none' };
    return { state: mark(p, state, index, solution.has(index) ? TENT : GRASS, true), index, kind };
  }
  function safeInteger(v, cap = 10000000) { return Number.isInteger(v) && v >= 0 && v <= cap; }
  function restoreState(p, raw) {
    if (!raw || raw.levelId !== p.id || !validCells(p, raw.cells) || !safeInteger(raw.moves) || !safeInteger(raw.hints) || !safeInteger(raw.elapsed, 31536000)) return null;
    if (!Array.isArray(raw.history) || raw.history.length > 200 || raw.history.some((h,i) => !h || !validCells(p, h.cells) || !safeInteger(h.moves) || h.moves!==raw.moves-raw.history.length+i)) return null;
    const extra = {};
    if (Array.isArray(raw.trail) && raw.trail.length && raw.trail.length<=256 && raw.trail.every(frame =>
      typeof frame==='string' && frame.length===raw.cells.length+1 && /^[muhgr][012]+$/.test(frame) &&
      p.trees.every(i=>frame[i+1]==='0')) && raw.trail.at(-1).slice(1)===raw.cells.join('')) extra.trail=raw.trail.slice();
    return { ...extra, levelId: p.id, cells: raw.cells.slice(), history: raw.history.map(h => ({ cells: h.cells.slice(), moves: h.moves })), moves: raw.moves, hints: raw.hints, elapsed: raw.elapsed, won: evaluate(p, raw.cells).complete };
  }
  function blankCampaign(puzzles) { return { version: SAVE_VERSION, current: puzzles[0].id, sessions: {}, completed: {} }; }
  function restoreCampaign(puzzles, value) {
    const empty = blankCampaign(puzzles);
    try {
      const raw = typeof value === 'string' ? JSON.parse(value) : value;
      if (!raw || raw.version !== SAVE_VERSION || !raw.sessions || !raw.completed || typeof raw.sessions !== 'object' || typeof raw.completed !== 'object') return empty;
      const restored = { ...empty, current: puzzles.some(p => p.id === raw.current) ? raw.current : empty.current };
      for (const p of puzzles) {
        const state = restoreState(p, raw.sessions[p.id]);
        if (state) restored.sessions[p.id] = state;
        const result = raw.completed[p.id];
        if (result && safeInteger(result.moves) && safeInteger(result.hints) && safeInteger(result.elapsed, 31536000)) restored.completed[p.id] = { moves: result.moves, hints: result.hints, elapsed: result.elapsed };
      }
      return restored;
    } catch { return empty; }
  }
  function record(p, campaign, state) {
    const next = { ...campaign, current: p.id, sessions: { ...campaign.sessions, [p.id]: state }, completed: { ...campaign.completed } };
    if (state.won) {
      const previous = next.completed[p.id];
      if (!previous || state.hints < previous.hints || (state.hints === previous.hints && state.moves < previous.moves)) next.completed[p.id] = { moves: state.moves, hints: state.hints, elapsed: state.elapsed };
    }
    return next;
  }
  return Object.freeze({ pairings, revisit, inspect, advice, lineFit, pitch, meadow, daily, trail, EMPTY, TENT, GRASS, SAVE_VERSION, adjacent, touching, neighbors, assertPuzzle, validCells, match, evaluate, solve, createState, mark, undo, hint, restoreState, blankCampaign, restoreCampaign, record });
});
