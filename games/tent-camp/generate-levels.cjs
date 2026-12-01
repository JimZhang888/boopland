// Offline authoring tool. The shipped game loads levels.js as an ordinary script.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const E = require('./engine.js');
let seed = 0x14ca7e;
function random() { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const levels = [];
for (let chapter = 0; chapter < 4; chapter++) {
  const size = 5 + chapter;
  for (let step = 0; step < 6; step++) {
    const count = [4, 6, 8, 10][chapter] + (step >= 3 ? 1 : 0);
    let accepted = null;
    for (let attempt = 0; attempt < 200000 && !accepted; attempt++) {
      const tents = [];
      for (const cell of shuffle(Array.from({ length: size * size }, (_, i) => i))) {
        if (tents.every(t => !E.touching(t, cell, size))) tents.push(cell);
        if (tents.length === count) break;
      }
      if (tents.length !== count) continue;
      const trees = [];
      let ok = true;
      for (const tent of shuffle(tents.slice())) {
        const choices = shuffle(E.neighbors(tent, size).filter(i => !tents.includes(i) && !trees.includes(i)));
        if (!choices.length) { ok = false; break; }
        trees.push(choices[0]);
      }
      if (!ok) continue;
      const rows = Array(size).fill(0), cols = Array(size).fill(0);
      tents.forEach(i => { rows[Math.floor(i / size)]++; cols[i % size]++; });
      // Later chapters avoid trivially empty strips where possible.
      if (chapter >= 2 && rows.filter(x => x === 0).length + cols.filter(x => x === 0).length > 4) continue;
      const p = { id: 'camp-' + String(levels.length + 1).padStart(2, '0'), size, chapter, trees: trees.sort((a, b) => a - b), rows, cols };
      const result = E.solve(p, { limit: 2 });
      if (result.solutions.length !== 1) continue;
      if (levels.some(l => l.size === size && JSON.stringify(l.trees) === JSON.stringify(p.trees))) continue;
      p.solution = result.solutions[0];
      accepted = p;
    }
    if (!accepted) throw new Error('Could not generate level ' + levels.length);
    levels.push(accepted);
  }
}
const code = '(function(root){\n  \'use strict\';\n  const levels = ' + JSON.stringify(levels, null, 2) + ';\n  if (typeof module === \'object\' && module.exports) module.exports = levels;\n  else root.TentCampLevels = levels;\n})(typeof globalThis !== \'undefined\' ? globalThis : this);\n';
fs.writeFileSync(path.join(__dirname, 'levels.js'), code);
console.log('Generated', levels.length, 'unique puzzles with seed 0x14ca7e.');
