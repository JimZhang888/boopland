'use strict';
// Offline authoring tool; the game uses the committed, static puzzles.js.
const fs = require('node:fs');
const path = require('node:path');
const E = require('./engine.js');
function rng(seed) { return () => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return (seed >>> 0) / 4294967296; }; }
function shuffle(a, random) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
const puzzles = [];
for (let book = 0; book < 4; book++) for (let page = 0; page < 6; page++) {
  const size = 4 + Math.floor(page / 2), seed = 122026 + book * 997 + page * 71, random = rng(seed);
  const range = Array.from({ length: size }, (_, i) => i), rows = shuffle(range, random), cols = shuffle(range, random), symbols = shuffle(range.map(x => x + 1), random);
  const solution = rows.flatMap(r => cols.map(c => symbols[(r + c) % size]));
  const inequalities = [];
  for (let a = 0; a < size * size; a++) for (const b of [a % size < size - 1 ? a + 1 : -1, a + size < size * size ? a + size : -1]) if (b >= 0) inequalities.push({ a, b, op: solution[a] < solution[b] ? '<' : '>' });
  const puzzle = { id: `futo-${String(puzzles.length + 1).padStart(2, '0')}`, size, book: book + 1, page: page + 1, seed, givens: solution.slice(), inequalities };
  const targetGivens = size - 1 + (page % 2 === 0 ? 1 : 0);
  for (const i of shuffle(range.flatMap(r => range.map(c => r * size + c)), random)) {
    if (puzzle.givens.filter(Boolean).length <= targetGivens) break;
    const old = puzzle.givens[i]; puzzle.givens[i] = 0;
    if (E.solve(puzzle).length !== 1) puzzle.givens[i] = old;
  }
  const targetEdges = Math.floor(size * size * (page % 2 === 0 ? 0.48 : 0.40));
  for (const e of shuffle(inequalities, random)) {
    if (puzzle.inequalities.length <= targetEdges) break;
    const old = puzzle.inequalities;
    puzzle.inequalities = old.filter(x => x !== e);
    if (E.solve(puzzle).length !== 1) puzzle.inequalities = old;
  }
  puzzle.inequalities.sort((a, b) => a.a - b.a || a.b - b.b);
  puzzles.push(puzzle);
}
const output = `// 24 seeded, uniqueness-checked puzzles. Regenerate: node generate-puzzles.cjs\n(function(root) {\n  'use strict';\n  const puzzles = ${JSON.stringify(puzzles, null, 2)};\n  if (typeof module === 'object' && module.exports) module.exports = puzzles;\n  else root.FutoshikiPuzzles = puzzles;\n})(typeof globalThis !== 'undefined' ? globalThis : this);\n`;
fs.writeFileSync(path.join(__dirname, 'puzzles.js'), output, 'utf8');
console.log(puzzles.map(p => `${p.id}: ${p.size}×${p.size}, ${p.givens.filter(Boolean).length} givens, ${p.inequalities.length} inequalities`).join('\n'));
