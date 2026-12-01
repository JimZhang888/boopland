/* Offline authoring only. No runtime randomness or network dependencies. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const E = require('./engine.js');
let seed = 0x13b00f;
function random() { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return (seed >>> 0) / 4294967296; }
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const levels = [];
for (let size = 4; size <= 6; size++) {
  for (let num = 1; num <= 8; num++) {
    const indices = Array.from({ length: size }, (_, i) => i);
    const rows = shuffle(indices), cols = shuffle(indices), symbols = shuffle(indices.map(i => i + 1));
    const solution = rows.flatMap(r => cols.map(c => symbols[(r + c) % size]));
    const level = { id: `${size}-${num}`, size, chapter: size - 4, number: num, clues: E.makeClues(solution, size), givens: Array(size * size).fill(0), solution };
    // A few fixed seedlings keep the first puzzles welcoming. More difficult
    // gardens get only the fixed cells that uniqueness actually requires.
    const cells = shuffle(Array.from({ length: size * size }, (_, i) => i));
    const starterCount = size === 4 ? Math.max(0, 4 - Math.floor(num / 2)) : 0;
    for (let i = 0; i < starterCount; i++) level.givens[cells[i]] = solution[cells[i]];
    let alternatives = E.solve(level, 2);
    while (alternatives.length !== 1) {
      const wrong = alternatives.filter(s => s.some((v, i) => v !== solution[i]));
      const cell = cells.filter(i => !level.givens[i]).sort((a, b) => wrong.filter(s => s[b] !== solution[b]).length - wrong.filter(s => s[a] !== solution[a]).length)[0];
      level.givens[cell] = solution[cell];
      alternatives = E.solve(level, 2);
    }
    for (const cell of cells.slice(starterCount)) {
      if (!level.givens[cell]) continue;
      level.givens[cell] = 0;
      if (E.solve(level, 2).length !== 1) level.givens[cell] = solution[cell];
    }
    // Omit selected edge clues, accepting a removal only if one solution remains.
    const edgeOrder = shuffle(E.SIDES.flatMap(side => indices.map(index => ({ side, index }))));
    const target = size === 4 ? 2 + Math.floor(num / 3) : size === 5 ? 4 + Math.floor(num / 2) : 6 + Math.floor(num / 2);
    let removed = 0;
    for (const { side, index } of edgeOrder) {
      if (removed >= target) break;
      const before = level.clues[side][index];
      level.clues[side][index] = 0;
      if (E.solve(level, 2).length === 1) removed++;
      else level.clues[side][index] = before;
    }
    levels.push(level);
    console.log(`${level.id}: ${level.givens.filter(Boolean).length} givens, ${4 * size - removed} clues, unique`);
  }
}
fs.writeFileSync(path.join(__dirname, 'levels.js'), `/* 24 fixed, seeded, uniquely solvable puzzles. See generate-levels.cjs. */\n(function (root) {\n  const levels = ${JSON.stringify(levels, null, 2)};\n  if (typeof module === 'object' && module.exports) module.exports = levels;\n  else root.GardenLevels = levels;\n})(typeof globalThis === 'object' ? globalThis : this);\n`);
