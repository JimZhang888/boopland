'use strict';
// Offline authoring utility, never loaded by the browser. Deterministic seed.
const fs = require('node:fs');
const path = require('node:path');
const E = require('./engine.js');
const { solve } = require('./tests/independent-solver.cjs');
let seed = 0x10b00b24;
function random() { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }
function shuffle(list) { for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; } return list; }
const counts = [4, 5, 6, 7, 8, 8, 9, 10, 10, 11, 12, 12, 14, 14, 15, 16, 17, 17, 18, 19, 20, 21, 22, 22];
const levels = [];
for (let level = 0; level < counts.length; level++) {
  const tier = Math.floor(level / 6), size = tier + 3, count = counts[level];
  let accepted = null;
  for (let attempt = 0; attempt < 80000 && !accepted; attempt++) {
    const sites = shuffle(Array.from({ length: size * size }, (_, i) => [i % size, Math.floor(i / size), 1])).slice(0, count).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
    const minX = Math.min(...sites.map(n => n[0])), minY = Math.min(...sites.map(n => n[1]));
    sites.forEach(n => { n[0] -= minX; n[1] -= minY; });
    const p = E.build({ islands: sites }), values = p.edges.map(() => 0), parent = sites.map((_, i) => i);
    const root = x => { while (parent[x] !== x) x = parent[x]; return x; };
    for (const e of shuffle(p.edges.slice())) {
      if (root(e.a) === root(e.b) || p.cross[e.id].some(f => values[f])) continue;
      parent[root(e.a)] = root(e.b); values[e.id] = random() < 0.46 ? 2 : 1;
    }
    if (new Set(sites.map((_, i) => root(i))).size > 1) continue;
    for (const e of shuffle(p.edges.slice())) if (!values[e.id] && !p.cross[e.id].some(f => values[f]) && random() < 0.24) values[e.id] = random() < 0.3 ? 2 : 1;
    sites.forEach((n, i) => { n[2] = p.incident[i].reduce((s, e) => s + values[e], 0); });
    const result = solve(sites, 2);
    if (result.solutions.length !== 1) continue;
    if (tier >= 2 && result.branches < (tier === 2 ? 3 : 7)) continue;
    if (tier >= 2 && !p.cross.some(list => list.length)) continue;
    if (levels.some(l => JSON.stringify(l.islands) === JSON.stringify(sites))) continue;
    accepted = { id: `island-${String(level + 1).padStart(2, '0')}`, tier, islands: sites, solution: result.solutions[0] };
    console.log(`${level + 1}: ${count} islands, ${p.edges.length} links, ${result.branches} search branches, ${attempt + 1} candidates`);
  }
  if (!accepted) throw new Error(`No puzzle found at ${level + 1}`);
  levels.push(accepted);
}
fs.writeFileSync(path.join(__dirname, 'levels.js'), `(function(root) {\n  'use strict';\n  const levels = ${JSON.stringify(levels, null, 2)};\n  if (typeof module === 'object' && module.exports) module.exports = levels;\n  else root.PencilBridgeLevels = levels;\n})(typeof globalThis !== 'undefined' ? globalThis : this);\n`);
