(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PencilBridges = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const clone = values => values.slice();
  function build(definition) {
    if (!definition || !Array.isArray(definition.islands) || definition.islands.length < 2) throw new Error('Invalid puzzle');
    const islands = definition.islands.map((n, id) => ({ id, x: n[0], y: n[1], need: n[2] }));
    if (islands.some(n => !Number.isInteger(n.x) || !Number.isInteger(n.y) || n.x < 0 || n.y < 0 || !Number.isInteger(n.need) || n.need < 1 || n.need > 8)) throw new Error('Invalid island');
    if (new Set(islands.map(n => `${n.x},${n.y}`)).size !== islands.length) throw new Error('Duplicate island');
    const edges = [];
    for (let a = 0; a < islands.length; a++) for (let b = a + 1; b < islands.length; b++) {
      const p = islands[a], q = islands[b];
      if (p.x !== q.x && p.y !== q.y) continue;
      const blocked = islands.some((r, i) => i !== a && i !== b && ((p.x === q.x && r.x === p.x && r.y > Math.min(p.y, q.y) && r.y < Math.max(p.y, q.y)) || (p.y === q.y && r.y === p.y && r.x > Math.min(p.x, q.x) && r.x < Math.max(p.x, q.x))));
      if (!blocked) edges.push({ id: edges.length, a, b, horizontal: p.y === q.y });
    }
    const cross = edges.map(() => []);
    for (let i = 0; i < edges.length; i++) for (let j = i + 1; j < edges.length; j++) {
      const e = edges[i], f = edges[j];
      if (e.horizontal === f.horizontal) continue;
      const h = e.horizontal ? e : f, v = e.horizontal ? f : e;
      const h1 = islands[h.a], h2 = islands[h.b], v1 = islands[v.a], v2 = islands[v.b];
      if (v1.x > Math.min(h1.x, h2.x) && v1.x < Math.max(h1.x, h2.x) && h1.y > Math.min(v1.y, v2.y) && h1.y < Math.max(v1.y, v2.y)) { cross[i].push(j); cross[j].push(i); }
    }
    const incident = islands.map(n => edges.filter(e => e.a === n.id || e.b === n.id).map(e => e.id));
    return { id: definition.id, islands, edges, cross, incident, width: Math.max(...islands.map(n => n.x)) + 1, height: Math.max(...islands.map(n => n.y)) + 1 };
  }
  function analyze(puzzle, values) {
    if (!Array.isArray(values) || values.length !== puzzle.edges.length || values.some(v => !Number.isInteger(v) || v < 0 || v > 2)) return { legal: false, won: false, error: 'invalid', degrees: [], components: 0, satisfied: 0 };
    const degrees = puzzle.islands.map((n, i) => puzzle.incident[i].reduce((sum, e) => sum + values[e], 0));
    const over = degrees.some((d, i) => d > puzzle.islands[i].need);
    const crossing = puzzle.cross.some((others, i) => values[i] > 0 && others.some(j => values[j] > 0));
    const visited = new Set();
    let components = 0;
    for (const n of puzzle.islands) {
      if (visited.has(n.id)) continue;
      components++;
      const queue = [n.id]; visited.add(n.id);
      while (queue.length) {
        const current = queue.pop();
        for (const edgeId of puzzle.incident[current]) {
          if (!values[edgeId]) continue;
          const e = puzzle.edges[edgeId], next = e.a === current ? e.b : e.a;
          if (!visited.has(next)) { visited.add(next); queue.push(next); }
        }
      }
    }
    const satisfied = degrees.filter((d, i) => d === puzzle.islands[i].need).length;
    const legal = !over && !crossing;
    return { legal, won: legal && satisfied === puzzle.islands.length && components === 1, error: crossing ? 'crossing' : over ? 'degree' : null, degrees, components, satisfied, disconnected: satisfied === puzzle.islands.length && components > 1 };
  }
  function createSession(puzzle) { return { values: puzzle.edges.map(() => 0), history: [], moves: 0, hints: 0, elapsed: 0 }; }
  function change(puzzle, session, edgeId, value, hint = false) {
    if (!Number.isInteger(edgeId) || !puzzle.edges[edgeId]) return { ok: false, error: 'neighbor', session };
    if (!Number.isInteger(value) || value < 0 || value > 2) return { ok: false, error: 'invalid', session };
    if (analyze(puzzle, session.values).won) return { ok: false, error: 'finished', session };
    if (session.values[edgeId] === value) return { ok: false, error: 'unchanged', session };
    const values = clone(session.values); values[edgeId] = value;
    const result = analyze(puzzle, values);
    if (!result.legal) return { ok: false, error: result.error, session };
    return { ok: true, session: { ...session, values, history: [...session.history, clone(session.values)].slice(-2000), moves: session.moves + 1, hints: session.hints + (hint ? 1 : 0) }, analysis: result, edgeId };
  }
  function connect(puzzle, session, a, b, erase = false) {
    const edge = puzzle.edges.find(e => (e.a === a && e.b === b) || (e.a === b && e.b === a));
    if (!edge) return { ok: false, error: 'neighbor', session };
    const value = session.values[edge.id];
    return change(puzzle, session, edge.id, erase ? Math.max(0, value - 1) : (value + 1) % 3);
  }
  // Drag a span to another island, or trade opposite sides of a
  // rectangle. Judge the whole proposal before publishing any step.
  function reroute(p,session,from,toIsland,toSpan) {
    const original=p.edges[from], other=p.edges[toSpan];
    const reject=(error='neighbor')=>({ok:false,error,session});
    if(!original || !session.values[from])return reject();
    const ends=[original.a,original.b];
    const remove=[from], add=[];
    if(other) {
      if(!session.values[toSpan] || original.horizontal!==other.horizontal ||
        ends.includes(other.a) || ends.includes(other.b))return reject();
      remove.push(toSpan);
      for(const a of ends) {
        const edge=p.incident[a].find(id=>{
          const e=p.edges[id], b=e.a+e.b-a;
          return e.horizontal!==original.horizontal && (b===other.a || b===other.b);
        });
        if(edge===undefined)return reject();
        add.push(edge);
      }
    } else {
      if(!p.islands[toIsland] || ends.includes(toIsland))return reject();
      const target=p.incident[toIsland].find(id=>{
        const e=p.edges[id];
        return ends.includes(e.a+e.b-toIsland);
      });
      if(target===undefined)return reject();
      add.push(target);
    }
    let result={session};
    for(const id of [...remove,...add]) {
      const n=result.session.values[id]+(remove.includes(id)?-1:1);
      if(n>2)return reject('degree');
      result=change(p,result.session,id,n);
      if(!result.ok)return reject(result.error);
    }
    return {...result,remove,add};
  }
  function undo(puzzle, session) {
    if (!session.history.length) return { ok: false, error: 'empty', session };
    const values = clone(session.history[session.history.length - 1]);
    return { ok: true, session: { ...session, values, history: session.history.slice(0, -1) }, analysis: analyze(puzzle, values) };
  }
  function hint(puzzle, session, solution) {
    if (!analyze(puzzle, solution).won) return { ok: false, error: 'invalid', session };
    // Remove excess bridges first so a wrong crossing or full island cannot block a hint.
    let edgeId = session.values.findIndex((v, i) => v > solution[i]);
    if (edgeId < 0) edgeId = session.values.findIndex((v, i) => v < solution[i]);
    if (edgeId < 0) return { ok: false, error: 'finished', session };
    const result = change(puzzle, session, edgeId, solution[edgeId], true);
    return { ...result, repaired: session.values[edgeId] > solution[edgeId] };
  }
  function restoreSession(puzzle, saved) {
    const fresh = createSession(puzzle);
    try {
      const value = typeof saved === 'string' ? JSON.parse(saved) : saved;
      if (!value || !analyze(puzzle, value.values).legal || !Array.isArray(value.history) || value.history.length > 2000) return fresh;
      if (!Number.isInteger(value.moves) || value.moves < value.history.length || value.moves > 1000000 || !Number.isInteger(value.hints) || value.hints < 0 || value.hints > value.moves || !Number.isFinite(value.elapsed) || value.elapsed < 0 || value.elapsed > 31536000) return fresh;
      const chain = [...value.history, value.values];
      if (chain.some(v => !analyze(puzzle, v).legal)) return fresh;
      for (let i = 1; i < chain.length; i++) if (chain[i].filter((v, j) => v !== chain[i - 1][j]).length !== 1) return fresh;
      return { values: clone(value.values), history: value.history.map(clone), moves: value.moves, hints: value.hints, elapsed: value.elapsed };
    } catch { return fresh; }
  }
  function restoreProgress(puzzles, raw) {
    const fresh = { version: 1, current: 0, completed: [], introSeen: false, runs: puzzles.map(createSession) };
    try {
      const data = typeof raw === 'string' ? JSON.parse(raw) : raw;
      if (!data || data.version !== 1 || !Array.isArray(data.runs)) return fresh;
      fresh.current = Number.isInteger(data.current) && data.current >= 0 && data.current < puzzles.length ? data.current : 0;
      fresh.introSeen = data.introSeen === true;
      fresh.completed = Array.isArray(data.completed) ? [...new Set(data.completed.filter(i => Number.isInteger(i) && i >= 0 && i < puzzles.length))] : [];
      fresh.runs = puzzles.map((p, i) => restoreSession(p, data.runs[i]));
      fresh.runs.forEach((s, i) => { if (analyze(puzzles[i], s.values).won && !fresh.completed.includes(i)) fresh.completed.push(i); });
      return fresh;
    } catch { return fresh; }
  }
  // Low-link DFS on either the inked map or all routes still physically possible.
  function network(p, mask) {
    const first = [], low = [], group = [], cuts = [], groups = [];
    let tick = 0;
    function visit(a, parent, g) {
      first[a] = low[a] = ++tick;
      group[a] = g;
      groups[g].push(a);
      for (const id of p.incident[a]) {
        if (id === parent || !mask[id]) continue;
        const e = p.edges[id], b = e.a + e.b - a;
        if (!first[b]) {
          visit(b, id, g);
          low[a] = Math.min(low[a], low[b]);
          if (low[b] > first[a]) cuts.push(id);
        } else low[a] = Math.min(low[a], first[b]);
      }
    }
    for (const {id} of p.islands) if (!first[id]) {
      groups.push([]);
      visit(id, -1, groups.length - 1);
    }
    return {group, groups, cuts};
  }

  function survey(p, values) {
    const analysis = analyze(p, values);
    const left = p.islands.map(n => n.need - analysis.degrees[n.id]);
    const capacity = p.edges.map(({a,b,id}) => p.cross[id].some(i => values[i]) ? 0 :
      Math.min(left[a], left[b], 2-values[id]));
    const ink = network(p, values), possible = network(p, values.map((v,i)=>v+capacity[i]));
    const exits = ink.groups.map(()=>[]);
    for (const {a,b,id} of p.edges) if (capacity[id] && ink.group[a] !== ink.group[b]) {
      exits[ink.group[a]].push(id);
      exits[ink.group[b]].push(id);
    }
    const shortage = p.islands.findIndex(({id}) => left[id] > p.incident[id].reduce((sum,i)=>sum+capacity[i],0));
    const stranded = possible.groups.length > 1 ? possible.groups.reduce((a,b)=>a.length<=b.length?a:b) : [];
    const forced = stranded.length ? [] : possible.cuts.filter(id=>!values[id]);
    return {analysis, left, capacity, ink, exits, shortage, stranded, forced};
  }

  // Branch on the island with fewest remaining choices. Bounds only tighten.
  // A stopped search is never evidence of uniqueness.
  function inspect(p, lower = p.edges.map(()=>0), upper = p.edges.map(()=>2), budget = 12000) {
    let visits = 0, stopped = false;
    const solutions = [];
    function walk(lo, hi) {
      if (solutions.length >= 2 || stopped) return;
      if (++visits > budget) { stopped = true; return; }
      let dirty = true;
      while (dirty) {
        dirty = false;
        for (const {id} of p.edges) {
          if (lo[id] > hi[id]) return;
          if (lo[id]) for (const j of p.cross[id]) {
            if (lo[j]) return;
            if (hi[j]) { hi[j]=0; dirty=true; }
          }
        }
        for (const {id,need} of p.islands) {
          const list = p.incident[id];
          let sumLo = 0, sumHi = 0;
          for (const j of list) { sumLo+=lo[j]; sumHi+=hi[j]; }
          if (sumLo>need || sumHi<need) return;
          for (const j of list) {
            const a = Math.max(lo[j], need-sumHi+hi[j]);
            const b = Math.min(hi[j], need-sumLo+lo[j]);
            if (a>b) return;
            if (a!==lo[j] || b!==hi[j]) { dirty=true; lo[j]=a; hi[j]=b; }
          }
        }
        const graph = network(p,hi);
        if (graph.groups.length>1) return;
        for (const j of graph.cuts) if (!lo[j]) { lo[j]=1; dirty=true; }
      }
      let best = Infinity, choice = -1;
      for (const list of p.incident) {
        const open = list.filter(i=>lo[i]!==hi[i]);
        if (open.length && open.length<best) {
          best = open.length;
          choice = open.reduce((a,b)=>p.cross[a].length>p.cross[b].length?a:b);
        }
      }
      if (choice<0) {
        if (analyze(p,lo).won) solutions.push(lo);
        return;
      }
      for (let v=lo[choice];v<=hi[choice];v++) {
        const a = lo.slice(), b = hi.slice();
        a[choice]=b[choice]=v;
        walk(a,b);
      }
    }
    walk(lower.slice(),upper.slice());
    return {solutions,visits,stopped};
  }

  function teach(p, values, solution) {
    const info = survey(p, values);
    const wrong = values.findIndex((v,i)=>v>solution[i]);
    if (wrong>=0) {
      const blocked = p.cross[wrong].find(j=>solution[j]);
      return {id:wrong, target:solution[wrong], rule:blocked===undefined?'excess':'block', blocked};
    }
    if (info.analysis.won) return null;
    const cut = info.forced.find(id=>info.exits[info.ink.group[p.edges[id].a]].length>1 &&
      info.exits[info.ink.group[p.edges[id].b]].length>1);
    if (cut!==undefined) return {id:cut, target:1, rule:'cut'};
    for (const {id} of p.islands) {
      const list = p.incident[id];
      const max = list.reduce((n,e)=>n+info.capacity[e],0);
      for (const e of list) {
        const others = max-info.capacity[e];
        const min = info.left[id]-others;
        if (min>0) return {id:e, target:values[e]+min, rule:'capacity', island:id, left:info.left[id], others};
      }
    }
    if (info.forced.length) return {id:info.forced[0],target:1,rule:'cut'};
    // A counterfactual addition that seals a group forces a different exit.
    for (const {id,a,b} of p.edges) if (info.capacity[id] && values[id]===solution[id]) {
      const trial = values.slice(); trial[id]++;
      const dead = survey(p,trial);
      if (!dead.stranded.length && dead.shortage<0) continue;
      for (const n of [a,b]) {
        const room = p.incident[n].reduce((sum,j)=>sum+info.capacity[j],0)-info.capacity[id];
        const route = p.incident[n].find(j=>j!==id && info.left[n] > room-info.capacity[j]);
        if (route!==undefined) return {id:route, target:values[route]+1, rule:dead.stranded.length?'seal':'lack', blocked:id, island:dead.shortage};
      }
    }
    const id = values.findIndex((v,i)=>v<solution[i]);
    return {id, target:values[id]+1, rule:'trial'};
  }
  return Object.freeze({ network, survey, inspect, teach, reroute, build, analyze, createSession, change, connect, undo, hint, restoreSession, restoreProgress });
});
