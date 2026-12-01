/* Verification only: relational permutation solver, independent of engine.js. */
'use strict';
const cache = new Map();
function parse(record) {
  const height = record.layout.length, width = record.layout[0].length;
  const source = record.layout.join('').split('').map(c => c === '#' ? 0 : Number(c));
  const runs = [], cells = source.flatMap((n, i) => n ? [i] : []);
  for (let r = 0; r < height; r++) for (let c = 0; c < width; c++) {
    const i = r * width + c;
    if (!source[i]) continue;
    if (c === 0 || !source[i - 1]) {
      const group = []; for (let x = c; x < width && source[r * width + x]; x++) group.push(r * width + x);
      runs.push({ cells: group, sum: group.reduce((sum, x) => sum + source[x], 0) });
    }
    if (r === 0 || !source[i - width]) {
      const group = []; for (let y = r; y < height && source[y * width + c]; y++) group.push(y * width + c);
      runs.push({ cells: group, sum: group.reduce((sum, x) => sum + source[x], 0) });
    }
  }
  return { width, height, source, runs, cells };
}
function permutations(length, total) {
  const key = length + ':' + total;
  if (cache.has(key)) return cache.get(key);
  const result = [];
  function fill(row, available, sum) {
    const left = length - row.length;
    if (!left) { if (sum === total) result.push(row); return; }
    if (sum + available.slice(0, left).reduce((a, b) => a + b, 0) > total || sum + available.slice(-left).reduce((a, b) => a + b, 0) < total) return;
    for (let n = 0; n < available.length; n++) fill([...row, available[n]], available.filter((_, i) => i !== n), sum + available[n]);
  }
  fill([], [1, 2, 3, 4, 5, 6, 7, 8, 9], 0); cache.set(key, result); return result;
}
function solveRecord(record, limit = 2) {
  const p = parse(record), solutions = [];
  let nodes = 0;
  function visit(relations) {
    if (solutions.length >= limit) return;
    if (++nodes > 100000) throw new Error('Independent solver budget exceeded');
    let choices = relations;
    for (;;) {
      if (choices.some(rows => rows.length === 0)) return;
      const domains = Array(p.width * p.height).fill(511);
      p.runs.forEach((run, ri) => {
        run.cells.forEach((cell, pos) => { let supported = 0; for (const row of choices[ri]) supported |= 1 << (row[pos] - 1); domains[cell] &= supported; });
      });
      if (p.cells.some(cell => !domains[cell])) return;
      let changed = false;
      const next = choices.map((rows, ri) => {
        const kept = rows.filter(row => row.every((d, pos) => domains[p.runs[ri].cells[pos]] & 1 << (d - 1)));
        if (kept.length !== rows.length) changed = true;
        return kept;
      });
      choices = next; if (!changed) break;
    }
    let branch = -1;
    for (let ri = 0; ri < choices.length; ri++) if (choices[ri].length > 1 && (branch < 0 || choices[ri].length < choices[branch].length)) branch = ri;
    if (branch < 0) {
      const values = Array(p.width * p.height).fill(0);
      p.runs.forEach((run, ri) => run.cells.forEach((cell, pos) => { values[cell] = choices[ri][0][pos]; }));
      solutions.push(values); return;
    }
    for (const row of choices[branch]) {
      const next = choices.slice(); next[branch] = [row]; visit(next);
      if (solutions.length >= limit) return;
    }
  }
  visit(p.runs.map(run => permutations(run.cells.length, run.sum)));
  return { solutions, nodes };
}
module.exports = { parse, solveRecord };
