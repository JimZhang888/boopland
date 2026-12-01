/* Reproducible offline authoring tool. No runtime generation and no network. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const E = require('./engine.js');
let seed = 0x16b10c;
function rnd() { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return (seed >>> 0) / 4294967296; }
function pick(a) { return a[Math.floor(rnd() * a.length)]; }
const levels = [];
const fingerprints = new Set();
function allStanding(level) {
  const q = [E.initial(level)], seen = new Map([[E.key(q[0]), 0]]), candidates = [];
  for (let i = 0; i < q.length; i++) {
    const s = q[i], dist = seen.get(E.key(s));
    if (s.o === 'U' && s.mask === (level.initialMask || 0)) candidates.push({ x: s.x, y: s.y, dist });
    for (const d of E.DIRECTIONS) {
      const t = E.step(level, s, d);
      if (t.status === 'failed' || seen.has(E.key(t))) continue;
      seen.set(E.key(t), dist + 1); q.push(t);
    }
  }
  return candidates;
}
function visitPath(level, solution) {
  let s = E.initial(level), events = { thin: 0, soft: 0, hard: 0, bridges: new Set(), switches: new Set() };
  for (const d of solution) {
    const p = s; s = E.step(level, s, d);
    for (const [x, y] of E.footprint(s)) {
      const t = E.tile(level, x, y);
      if (t === '~') events.thin++;
      if (t === 'a' || t === 'b') events.bridges.add(t);
    }
    if (p.mask !== s.mask) for (const sw of E.activeSwitches(level, s)) { events[sw.hard ? 'hard' : 'soft']++; events.switches.add(sw.mask); }
  }
  return events;
}
for (let index = 0; index < 24; index++) {
  const chapter = Math.floor(index / 4), slot = index % 4;
  let found = null;
  for (let attempt = 0; attempt < 180000 && !found; attempt++) {
    const w = chapter < 2 ? 7 : chapter < 4 ? 8 : 9;
    const h = chapter < 2 ? 6 : chapter < 4 ? 7 : 8;
    const grid = Array.from({ length: h }, () => Array.from({ length: w }, () => rnd() < (chapter < 2 ? .77 : .72) ? '#' : '.'));
    const start = [1, h - 2]; grid[start[1]][start[0]] = '#';
    const level = { id: index + 1, chapter, rows: grid.map(r => r.join('')), start, goal: [-99, -99], switches: [], initialMask: 0 };
    // One/two full cuts make opening the matching bridges necessary to reach the goal.
    const cuts = chapter >= 4 ? [3, 6] : chapter >= 2 ? [4] : [];
    cuts.forEach((x, i) => { for (let y = 0; y < h; y++) grid[y][x] = rnd() < .64 ? (i ? 'b' : 'a') : '.'; });
    for (let i = 0; i < cuts.length; i++) {
      const minX = i ? cuts[i - 1] + 1 : 0, maxX = cuts[i] - 1;
      const candidates = [];
      for (let y = 0; y < h; y++) for (let x = minX; x <= maxX; x++) if (grid[y][x] === '#' && (x !== start[0] || y !== start[1])) candidates.push([x, y]);
      if (!candidates.length) continue;
      const [x, y] = pick(candidates);
      level.switches.push({ x, y, mask: 1 << i, hard: chapter === 3 || (chapter >= 4 && i === 1) });
      grid[y][x] = '#';
    }
    if (level.switches.length !== cuts.length) continue;
    if (chapter >= 1) {
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        if (grid[y][x] === '#' && (x !== start[0] || y !== start[1]) && !level.switches.some(s => s.x === x && s.y === y) && rnd() < (chapter === 1 ? .2 : .12)) grid[y][x] = '~';
      }
    }
    if (chapter === 5) {
      // A coupled switch controls both bridge sets, making parity matter.
      const candidates = [];
      for (let y = 0; y < h; y++) for (let x = 4; x < 6; x++) if (grid[y][x] === '#' && !level.switches.some(s => s.x === x && s.y === y)) candidates.push([x, y]);
      if (!candidates.length) continue;
      const [x, y] = pick(candidates);
      level.switches.push({ x, y, mask: 3, hard: slot % 2 === 0 });
    }
    level.rows = grid.map(r => r.join(''));
    // Closed-cut levels need candidates from every mask, so use a short separate traversal.
    let candidates;
    if (!cuts.length) candidates = allStanding(level);
    else {
      const q = [{ ...E.initial(level), dist: 0 }], seen = new Set([E.key(q[0])]); candidates = [];
      for (let i = 0; i < q.length; i++) {
        const s = q[i];
        if (s.o === 'U' && s.x > cuts[cuts.length - 1]) candidates.push({ x: s.x, y: s.y, dist: s.dist });
        for (const d of E.DIRECTIONS) {
          const t = E.step(level, s, d);
          if (t.status === 'failed' || seen.has(E.key(t))) continue;
          seen.add(E.key(t)); q.push({ ...t, dist: s.dist + 1 });
        }
      }
    }
    const low = [6 + slot * 2, 13 + slot * 2, 17 + slot * 2, 20 + slot * 2, 26 + slot * 2, 30 + slot * 2][chapter];
    const high = low + (chapter === 0 ? 1 : chapter === 1 ? 6 : 10);
    candidates = candidates.filter(c => c.dist >= low && c.dist <= high && grid[c.y][c.x] === '#' && !level.switches.some(s => s.x === c.x && s.y === c.y));
    if (!candidates.length) continue;
    const goal = pick(candidates); level.goal = [goal.x, goal.y];
    const solution = E.solve(level);
    if (!solution || solution.length < low || solution.length > high) continue;
    const events = visitPath(level, solution);
    if (chapter >= 1 && !events.thin) continue;
    if (chapter === 2 && !events.soft || chapter === 3 && !events.hard) continue;
    if (chapter >= 4 && (events.bridges.size < 2 || !events.soft || !events.hard)) continue;
    if (chapter === 5 && !events.switches.has(3)) continue;
    const fp = level.rows.join('/'); if (fingerprints.has(fp)) continue;
    fingerprints.add(fp);
    found = { ...level, par: solution.length, solution };
  }
  if (!found) throw new Error(`Unable to make level ${index + 1}`);
  levels.push(found); console.log(`Level ${found.id}: ${found.par} moves, ${found.switches.length} switches`);
}
const output = '/* Generated with seed 0x16b10c by generate-levels.cjs; audited by an independent solver. */\n(function(root){\n  const levels = ' + JSON.stringify(levels, null, 2) + ';\n  if (typeof module === "object" && module.exports) module.exports = levels;\n  else root.RollingBlockLevels = levels;\n})(typeof globalThis !== "undefined" ? globalThis : this);\n';
fs.writeFileSync(path.join(__dirname, 'levels.js'), output);
