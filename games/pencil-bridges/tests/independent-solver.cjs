'use strict';
// A separate constraint solver. It does not import engine.js or any published solutions.
function solve(islands, limit = 2) {
  const pairs = [];
  for (let a = 0; a < islands.length; a++) for (let b = a + 1; b < islands.length; b++) {
    const [x, y] = islands[a], [xx, yy] = islands[b];
    if (x !== xx && y !== yy) continue;
    if (islands.some(([qx, qy], k) => k !== a && k !== b && (x === xx ? qx === x && qy > Math.min(y, yy) && qy < Math.max(y, yy) : qy === y && qx > Math.min(x, xx) && qx < Math.max(x, xx)))) continue;
    pairs.push([a, b]);
  }
  const incident = islands.map((_, a) => pairs.flatMap(([i, j], e) => i === a || j === a ? [e] : []));
  const crosses = pairs.map(() => []);
  for (let e = 0; e < pairs.length; e++) for (let f = e + 1; f < pairs.length; f++) {
    let [a, b] = pairs[e].map(i => islands[i]), [c, d] = pairs[f].map(i => islands[i]);
    if (a[1] !== b[1]) { [a, b, c, d] = [c, d, a, b]; }
    if (a[1] === b[1] && c[0] === d[0] && c[0] > Math.min(a[0], b[0]) && c[0] < Math.max(a[0], b[0]) && a[1] > Math.min(c[1], d[1]) && a[1] < Math.max(c[1], d[1])) { crosses[e].push(f); crosses[f].push(e); }
  }
  const solutions = []; let branches = 0, cuts = 0;
  function search(domains) {
    if (solutions.length >= limit) return;
    branches++;
    let changed = true;
    while (changed) {
      changed = false;
      for (let i = 0; i < islands.length; i++) {
        const edges = incident[i], target = islands[i][2];
        const low = edges.reduce((s, e) => s + Math.min(...domains[e]), 0), high = edges.reduce((s, e) => s + Math.max(...domains[e]), 0);
        if (target < low || target > high) return;
        for (const e of edges) {
          const min = Math.min(...domains[e]), max = Math.max(...domains[e]);
          const allowed = domains[e].filter(v => low - min + v <= target && high - max + v >= target);
          if (!allowed.length) return;
          if (allowed.length !== domains[e].length) { domains[e] = allowed; changed = true; }
        }
      }
      for (let e = 0; e < pairs.length; e++) if (Math.min(...domains[e]) > 0) for (const f of crosses[e]) {
        if (!domains[f].includes(0)) return;
        if (domains[f].length !== 1) { domains[f] = [0]; changed = true; }
      }
      // Even the graph of all still-possible bridges must stay connected.
      const seen = new Set([0]), todo = [0];
      while (todo.length) {
        const a = todo.pop();
        for (const e of incident[a]) if (Math.max(...domains[e]) > 0) {
          const b = pairs[e][0] === a ? pairs[e][1] : pairs[e][0];
          if (!seen.has(b)) { seen.add(b); todo.push(b); }
        }
      }
      if (seen.size !== islands.length) { cuts++; return; }
    }
    let choice = -1, score = -1;
    for (let e = 0; e < pairs.length; e++) if (domains[e].length > 1) {
      const next = 6 - domains[e].length + crosses[e].length + pairs[e].reduce((s, i) => s + 1 / incident[i].filter(j => domains[j].length > 1).length, 0);
      if (next > score) { score = next; choice = e; }
    }
    if (choice === -1) { solutions.push(domains.map(d => d[0])); return; }
    for (const v of domains[choice]) { const next = domains.map(d => d.slice()); next[choice] = [v]; search(next); if (solutions.length >= limit) break; }
  }
  search(pairs.map(() => [0, 1, 2]));
  return { solutions, pairs, branches, cuts };
}
module.exports = { solve };
