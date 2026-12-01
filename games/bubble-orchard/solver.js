/* Deterministic sampling player for content validation, never used by the game. */
'use strict';
const E = require('./engine.js');
function choices(state) {
  const found = new Map();
  for (let swapped = 0; swapped <= 1; swapped++) {
    if (swapped && state.current === state.next) continue;
    const source = swapped ? E.swap(state) : state;
    for (let i = 0; i <= 180; i++) {
      const angle = -E.MAX_ANGLE + 2 * E.MAX_ANGLE * i / 180, trace = E.traceShot(source, angle);
      if (!trace?.cell) continue;
      const key = `${source.current}:${trace.cell.r}:${trace.cell.c}`;
      if (found.has(key)) continue;
      const result = E.shoot(source, angle);
      if (result.accepted) found.set(key, { angle, swapped: !!swapped, ...result });
    }
  }
  return [...found.values()];
}
function value(result) {
  const s = result.state;
  if (s.status === 'won') return 1e6;
  if (s.status === 'lost') return -1e6;
  const list = E.cells(s.grid, s.phase);
  const height = Math.max(...list.map(p => p.r));
  const pair = E.cluster(s.grid, result.trace.cell.r, result.trace.cell.c, s.phase).length;
  return -list.length * 12 - height * 4 - list.reduce((sum, p) => sum + p.r, 0) * .15 + Math.min(2, pair) * 1.1;
}
function solve(initial, maxShots = 180) {
  let state = initial; const moves = [];
  while (state.status === 'playing' && moves.length < maxShots) {
    const options = choices(state).sort((a, b) => value(b) - value(a));
    if (!options.length) break;
    let best = options[0];
    if (best.state.status !== 'won' && !best.matched.length && !best.dropped.length) {
      let bestValue = -Infinity;
      for (const option of options.slice(0, 10)) {
        if (option.state.status !== 'playing') continue;
        const future = choices(option.state);
        const score = Math.max(...future.map(value)) + value(option) * .03;
        if (score > bestValue) { bestValue = score; best = option; }
      }
    }
    moves.push({ angle: best.angle, swapped: best.swapped }); state = best.state;
  }
  return { state, moves };
}
if (require.main === module) {
  const results = E.LEVELS.map(({ level }) => { const run = solve(E.createGame({ level })); return { level, status: run.state.status, shots: run.moves.length, stars: E.stars(run.state) }; });
  console.log(JSON.stringify(results, null, 2));
  process.exitCode = results.every(r => r.status === 'won') ? 0 : 1;
}
module.exports = { choices, solve };
