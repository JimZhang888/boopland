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
  return Object.freeze({ build, analyze, createSession, change, connect, undo, hint, restoreSession, restoreProgress });
});
