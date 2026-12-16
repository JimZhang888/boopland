/* Offline, deterministic authoring tool. Runtime never generates or fetches puzzles. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const E = require('./engine.js');
let seed = 0x6a09e667;
function random() { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return (seed >>> 0) / 4294967296; }
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const masks = {
  easy: [
    ['#####', '#..##', '#...#', '##...', '##...'],
    ['#####', '#...#', '#....', '##...', '###..'],
    ['######', '#..#..', '#.....', '##...#', '##...#'],
    ['######', '##...#', '#....#', '#..#..', '####..']
  ],
  medium: [
    ['######', '#..#..', '#.....', '##..##', '#.....', '#..#..'],
    ['#######', '#..#..#', '#......', '##..#..', '#..#..#', '#......', '##..#..'],
  ],
  hard: [
    ['########', '#..#..##', '#......#', '##..#...', '#..#....', '#....#..', '##......', '##..#..#'],
    ['########', '##..#..#', '#......#', '#..#....', '##..#...', '#......#', '#..#..##', '########'],
  ]
};
function fill(mask, source) {
  const p = E.topology(mask), values = Array(p.width * p.height).fill(0), used = p.runs.map(() => 0);
  if (source) {
    const current = E.buildPuzzle(source).solution;
    const keep = new Set(shuffle(p.white.slice()).slice(Math.floor(p.white.length * (0.3 + random() * 0.4))));
    for (const i of keep) { values[i] = current[i]; p.memberships[i].forEach(id => { used[id] |= E.bit(current[i]); }); }
  }
  const order = shuffle(p.white.filter(i => !values[i]));
  function visit(n) {
    if (n === order.length) return true;
    const i = order[n], ids = p.memberships[i];
    const options = shuffle([1, 2, 3, 7, 8, 9]).concat(shuffle([4, 5, 6]));
    for (const d of options) {
      const b = E.bit(d);
      if (ids.some(id => used[id] & b)) continue;
      ids.forEach(id => { used[id] |= b; }); values[i] = d;
      if (visit(n + 1)) return true;
      values[i] = 0; ids.forEach(id => { used[id] ^= b; });
    }
    return false;
  }
  if (!visit(0)) return null;
  return mask.map((row, r) => [...row].map((c, col) => c === '#' ? '#' : values[r * p.width + col]).join(''));
}
const result = [], fingerprints = new Set();
for (const [difficulty, shapes] of Object.entries(masks)) {
  const valid = shapes;
  valid.forEach(E.topology);
  if (!valid.length) throw new Error('No valid masks');
  let accepted = 0;
  for (let attempt = 0; accepted < 8 && attempt < 150000; attempt++) {
    const shape = valid[accepted % valid.length];
    const source = result.find(r => r.difficulty === difficulty && r.layout.map(row => row.replace(/[1-9]/g, '.')).join('') === shape.join(''));
    const layout = fill(shape, source && random() < 0.85 ? source : null);
    if (!layout) continue;
    const record = { id: difficulty + '-' + String(accepted + 1).padStart(2, '0'), difficulty, layout };
    const p = E.buildPuzzle(record);
    const fingerprint = p.runs.map(r => r.cells.join(',') + '=' + r.sum).join(';');
    if (fingerprints.has(fingerprint)) continue;
    const solved = E.solve(p, undefined, 2, 12000);
    if (solved.exhausted || solved.solutions.length !== 1) continue;
    fingerprints.add(fingerprint); result.push(record); accepted++;
    console.log(record.id, p.white.length + ' cells', 'nodes', solved.nodes, 'attempt', attempt + 1);
  }
  if (accepted !== 8) throw new Error('Could not author enough ' + difficulty + ' puzzles');
}
fs.writeFileSync(path.join(__dirname, 'puzzles.js'), '/* 90 book pages + 42 daily puzzles. See generate-puzzles.cjs. */\n(function(root) {\n  const puzzles = ' + JSON.stringify(require('./extend-book.cjs')(result), null, 2) + ';\n  if (typeof module === "object" && module.exports) module.exports = puzzles;\n  else root.PencilKakuroPuzzles = puzzles;\n})(typeof globalThis !== "undefined" ? globalThis : this);\n');
