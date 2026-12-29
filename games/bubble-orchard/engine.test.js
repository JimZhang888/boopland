'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const E = require('./engine.js');
const S = require('./storage.js');
const locales = require('./locales.js');
const { solve } = require('./solver.js');
const sorted = values => values.map(p => Array.isArray(p) ? p.join(',') : `${p.r},${p.c}`).sort();
function rng(seed) { return () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 0x100000000; }; }
function fixture(entries = [], props = {}) {
  const state = E.createGame(); state.grid = E.emptyGrid(); Object.assign(state, props);
  entries.forEach(([r, c, color]) => { state.grid[r][c] = color; }); return state;
}
// An independent Euclidean graph: it does not use the engine's neighbor logic.
function geometryNeighbors(r, c, phase) {
  const a = E.center(r, c, phase), found = [];
  for (let nr = 0; nr < E.ROWS; nr++) for (let nc = 0; nc < E.rowLength(nr, phase); nc++) {
    const b = E.center(nr, nc, phase);
    if (Math.abs(Math.hypot(a.x - b.x, a.y - b.y) - E.R * 2) < 1e-7) found.push([nr, nc]);
  }
  return found;
}
function oracleReach(grid, phase, starts, color) {
  const seen = new Set(starts.map(([r, c]) => `${r},${c}`)), queue = starts.slice();
  for (let i = 0; i < queue.length; i++) for (const [r, c] of geometryNeighbors(...queue[i], phase)) {
    const key = `${r},${c}`;
    if (grid[r][c] >= 0 && (color == null || grid[r][c] === color) && !seen.has(key)) { seen.add(key); queue.push([r, c]); }
  }
  return [...seen].sort();
}
test('all cells in both row phases have exactly their Euclidean six-neighbor graph', () => {
  for (const phase of [0, 1]) for (let r = 0; r < E.ROWS; r++) for (let c = 0; c < E.rowLength(r, phase); c++) {
    assert.deepEqual(sorted(E.neighbors(r, c, phase)), sorted(geometryNeighbors(r, c, phase)));
  }
  assert.equal(E.neighbors(4, 4).length, 6); assert.equal(E.neighbors(5, 4).length, 6);
});
test('top, side and bottom neighbors never wrap across boundaries', () => {
  assert.deepEqual(sorted(E.neighbors(0, 0)), ['0,1', '1,0']);
  assert.equal(E.neighbors(13, 0).some(([r]) => r >= 14), false);
  assert.equal(E.validCell(1, 9), false); assert.equal(E.validCell(0, 9), true);
  assert.equal(E.validCell(-1, 0), false);
});
test('matching follows paths, not straight lines or diagonal corner contact', () => {
  const state = fixture([[0, 0, 1], [0, 1, 0], [1, 1, 0], [2, 2, 0], [2, 0, 0]]);
  assert.deepEqual(sorted(E.cluster(state.grid, 0, 1)), ['0,1', '1,1', '2,2']);
  assert.deepEqual(E.cluster(state.grid, 4, 4), []);
});
test('two touching fruits remain, but a branching three-fruit group clears', () => {
  let state = fixture([[0, 4, 0]]);
  let result = E.settle(state.grid, 0, { r: 1, c: 4 }, 0);
  assert.equal(result.matched.length, 0); assert.equal(E.cells(result.grid).length, 2);
  result = E.settle(result.grid, 0, { r: 1, c: 3 }, 0);
  assert.equal(result.matched.length, 3); assert.equal(E.cells(result.grid).length, 0);
});
test('mixed-color fruit loses support only after every path to the ceiling is cut', () => {
  const state = fixture([[0, 2, 0], [0, 6, 1], [1, 2, 2], [2, 2, 1], [1, 6, 2], [2, 6, 0], [5, 4, 2]]);
  assert.deepEqual(sorted(E.floating(state.grid)), ['5,4']);
  state.grid[0][2] = -1;
  assert.deepEqual(sorted(E.floating(state.grid)), ['1,2', '2,2', '5,4']);
});
test('bridge removal drops a multicolor bunch and preserves a separate anchored branch', () => {
  const state = fixture([[0, 3, 0], [0, 4, 0], [1, 3, 1], [2, 3, 2], [0, 8, 2], [1, 7, 1]]);
  const result = E.settle(state.grid, 0, { r: 0, c: 2 }, 0);
  assert.equal(result.matched.length, 3); assert.deepEqual(sorted(result.dropped), ['1,3', '2,3']);
  assert.deepEqual(sorted(E.cells(result.grid)), ['0,8', '1,7']);
});
test('placement rejects overwrites, invalid columns and unconnected floating shots', () => {
  const state = fixture([[0, 4, 0]]);
  assert.equal(E.settle(state.grid, 0, { r: 0, c: 4 }, 1), null);
  assert.equal(E.settle(state.grid, 0, { r: 1, c: 9 }, 1), null);
  assert.equal(E.settle(state.grid, 0, { r: 10, c: 5 }, 1), null);
  assert.equal(E.settle(state.grid, 0, { r: 1, c: 4 }, NaN), null);
});
test('seeded cluster and floating results agree with an independent geometric flood fill', () => {
  const random = rng(0xc0ffee);
  for (let run = 0; run < 80; run++) {
    const phase = run % 2, grid = E.emptyGrid();
    for (let r = 0; r < 9; r++) for (let c = 0; c < E.rowLength(r, phase); c++) if (random() < .56) grid[r][c] = Math.floor(random() * 4);
    const occupied = E.cells(grid, phase), sample = occupied[Math.floor(random() * occupied.length)];
    if (sample) assert.deepEqual(sorted(E.cluster(grid, sample.r, sample.c, phase)), oracleReach(grid, phase, [[sample.r, sample.c]], sample.color));
    const roots = occupied.filter(p => p.r === 0).map(p => [p.r, p.c]), reachable = new Set(oracleReach(grid, phase, roots));
    assert.deepEqual(sorted(E.floating(grid, phase)), sorted(occupied.filter(p => !reachable.has(`${p.r},${p.c}`))));
  }
});
test('empty-ceiling shots reflect exactly according to the unfolded-wall solution', () => {
  const state = fixture();
  for (let i = -65; i <= 65; i++) {
    const angle = i / 50, trace = E.traceShot(state, angle), span = E.WIDTH - E.R * 2;
    const raw = E.SHOOTER.x - E.R + (E.SHOOTER.y - E.TOP) * Math.tan(angle);
    const wrap = ((raw % (2 * span)) + 2 * span) % (2 * span);
    const expectedX = E.R + (wrap <= span ? wrap : 2 * span - wrap);
    const last = trace.points.at(-1);
    assert.ok(Math.abs(last.x - expectedX) < 1e-6); assert.ok(Math.abs(last.y - E.TOP) < 1e-6);
    assert.equal(trace.hit, 'ceiling'); assert.equal(trace.cell.r, 0);
    for (const p of trace.points) assert.ok(p.x >= E.R - 1e-6 && p.x <= E.WIDTH - E.R + 1e-6);
  }
  assert.ok(E.traceShot(state, 1.3).bounces >= 4);
});
test('vertical shots hit the near surface and attach to a true neighbor', () => {
  const state = fixture([[0, 4, 0], [0, 5, 1]]), trace = E.traceShot(state, 0);
  assert.equal(trace.hit, 'bubble'); assert.deepEqual(trace.cell, { r: 1, c: 4 });
  assert.ok(Math.abs(trace.points.at(-1).y - (E.TOP + E.DY)) < 1e-6);
});
test('seeded trajectories never pass through a bubble, leave a wall or snap to occupied cells', () => {
  const random = rng(0xbab1e);
  for (let run = 0; run < 400; run++) {
    const state = E.createGame({ level: 1 + run % 24, seed: 1 + Math.floor(random() * 1e8) });
    const trace = E.traceShot(state, (random() * 2 - 1) * E.MAX_ANGLE);
    assert.ok(trace?.cell); assert.ok(E.validCell(trace.cell.r, trace.cell.c, state.phase));
    assert.equal(state.grid[trace.cell.r][trace.cell.c], -1);
    for (let i = 1; i < trace.points.length; i++) {
      const a = trace.points[i - 1], b = trace.points[i], dx = b.x - a.x, dy = b.y - a.y, length = Math.hypot(dx, dy);
      assert.ok(b.y <= a.y + 1e-7);
      for (const p of E.cells(state.grid, state.phase)) {
        const c = E.center(p.r, p.c, state.phase), f = Math.max(0, Math.min(1, ((c.x - a.x) * dx + (c.y - a.y) * dy) / (length * length)));
        assert.ok(Math.hypot(c.x - a.x - f * dx, c.y - a.y - f * dy) >= 2 * E.R - 1e-5, 'swept segment penetrates a fruit');
      }
      if (i < trace.points.length - 1) {
        const c = trace.points[i + 1];
        assert.ok(Math.min(Math.abs(b.x - E.R), Math.abs(b.x - E.WIDTH + E.R)) < 1e-6);
        assert.ok(Math.abs((b.x - a.x) / (b.y - a.y) + (c.x - b.x) / (c.y - b.y)) < 1e-6);
      }
    }
    if (trace.target) assert.ok(E.neighbors(trace.target.r, trace.target.c, state.phase).some(([r, c]) => r === trace.cell.r && c === trace.cell.c));
  }
});
test('invalid angle input is rejected without mutating game state', () => {
  const state = E.createGame(), before = JSON.stringify(state);
  for (const angle of [NaN, Infinity, -Infinity, undefined, '0']) assert.equal(E.shoot(state, angle).accepted, false);
  assert.equal(JSON.stringify(state), before);
});
test('last harvest wins before a scheduled row growth', () => {
  const state = fixture([[0, 4, 0], [0, 5, 0]], { current: 0, next: 0, turnShots: 9 });
  const result = E.shoot(state, 0);
  assert.equal(result.state.status, 'won'); assert.equal(result.descended, false);
  assert.equal(E.cells(result.state.grid).length, 0); assert.equal(result.state.score, 180);
});
test('a shot attaching at the danger row loses, but matching there can rescue it', () => {
  assert.ok(E.center(12, 4).y + E.R < E.DANGER_Y);
  assert.equal(E.center(13, 4).y + E.R, E.DANGER_Y);
  const entries = Array.from({ length: 13 }, (_, r) => [r, 4, r % 2]);
  let state = fixture(entries, { current: 2, next: 2 });
  assert.equal(E.shoot(state, 0).state.status, 'lost');
  state = fixture([...entries, [12, 5, 0]], { current: 0, next: 0 });
  const rescued = E.shoot(state, 0);
  assert.equal(rescued.trace.cell.r, E.LOSS_ROW); assert.equal(rescued.state.status, 'playing');
  assert.equal(E.cells(rescued.state.grid).some(p => p.r >= E.LOSS_ROW), false);
});
test('row growth toggles parity, preserves every old x coordinate and adds a supported top row', () => {
  const state = E.createGame({ level: 7 }); state.turnShots = E.config(state).descent - 1;
  const result = E.shoot(state, .4);
  assert.equal(result.descended, true); assert.equal(result.state.phase, 1); assert.equal(result.state.turnShots, 0);
  const settled = E.settle(state.grid, state.phase, result.trace.cell, state.current);
  for (const p of E.cells(settled.grid, state.phase)) {
    assert.equal(result.state.grid[p.r + 1][p.c], p.color);
    assert.equal(E.center(p.r, p.c, state.phase).x, E.center(p.r + 1, p.c, result.state.phase).x);
  }
  assert.equal(E.floating(result.state.grid, result.state.phase).length, 0);
});
test('scheduled row growth can end a game even when the fired bubble is above danger', () => {
  const state = fixture(Array.from({ length: 13 }, (_, r) => [r, 4, r % 2]), { current: 2, next: 2, turnShots: 9 });
  const results = Array.from({ length: 101 }, (_, i) => E.shoot(state, -1.32 + i * 2.64 / 100));
  const result = results.find(r => r.accepted && r.trace.cell.r < 13 && r.descended);
  assert.ok(result); assert.equal(result.state.status, 'lost');
});
test('pause freezes all rule actions and resumes the exact state', () => {
  const state = E.createGame(), paused = E.pause(state), before = JSON.stringify(paused);
  assert.equal(paused.status, 'paused'); assert.equal(E.shoot(paused, 0).accepted, false);
  assert.strictEqual(E.swap(paused), paused); assert.strictEqual(E.undo(paused), paused);
  assert.equal(JSON.stringify(paused), before); assert.deepEqual(E.pause(paused, false), state);
});
test('won and lost states cannot shoot or advance except from a win', () => {
  const state = fixture([[0, 4, 0], [0, 5, 0]], { current: 0 });
  const won = E.shoot(state, 0).state;
  assert.equal(E.shoot(won, 0).accepted, false); assert.strictEqual(E.pause(won), won); assert.strictEqual(E.undo(won), won);
  const next = E.advance(won); assert.equal(next.level, 2); assert.equal(next.status, 'playing');
  const lost = fixture(Array.from({ length: 14 }, (_, r) => [r, 4, r % 2]), { status: 'lost' });
  assert.strictEqual(E.advance(lost), lost); assert.equal(E.shoot(lost, 0).accepted, false);
});
test('restart reproduces the original seed and clears score, shots and history', () => {
  const start = E.createGame({ level: 13, seed: 1251 });
  const played = E.shoot(start, .4).state;
  assert.deepEqual(E.restart(played), start); assert.notStrictEqual(E.restart(played).grid, start.grid);
});
test('undo restores geometry, ammo and randomness and spends exactly one nonrefundable token', () => {
  const state = E.createGame(), shot = E.shoot(state, .31).state, undone = E.undo(shot);
  assert.deepEqual(undone.grid, state.grid); assert.equal(undone.current, state.current); assert.equal(undone.next, state.next);
  assert.equal(undone.rng, state.rng); assert.equal(undone.score, 0); assert.equal(undone.undos, 1); assert.equal(undone.history, null);
  assert.strictEqual(E.undo(undone), undone);
  const second = E.undo(E.shoot(undone, -.42).state); assert.equal(second.undos, 0);
  assert.strictEqual(E.undo(E.shoot(second, -.2).state).history == null, false);
});
test('undo after loss revives the exact previous board', () => {
  const state = fixture(Array.from({ length: 13 }, (_, r) => [r, 4, r % 2]), { current: 2, next: 2 });
  const lost = E.shoot(state, 0).state; assert.equal(lost.status, 'lost');
  const restored = E.undo(lost); assert.equal(restored.status, 'playing'); assert.deepEqual(restored.grid, state.grid);
});
test('endless clear advances the basket, preserves score and increases challenge over time', () => {
  const state = fixture([[0, 4, 0], [0, 5, 0]], { mode: 'endless', current: 0 });
  const won = E.shoot(state, 0).state, next = E.advance(won);
  assert.equal(next.wave, 2); assert.equal(next.score, won.score); assert.equal(next.status, 'playing'); assert.equal(next.history, null);
  assert.ok(E.config({ ...next, wave: 13 }).colors > E.config(next).colors);
  assert.ok(E.config({ ...next, wave: 13 }).descent < E.config(next).descent);
  assert.deepEqual(E.restart(next), E.createGame({ mode: 'endless', level: next.level, seed: next.seed }));
});
test('final campaign level stays complete instead of making a nonexistent level 25', () => {
  const won = fixture([], { level: 24, status: 'won' }); assert.strictEqual(E.advance(won), won);
  const pack = S.record(S.fresh(), won); assert.equal(S.unlocked(pack), 24); assert.equal(pack.stars[23], 3);
});
test('saved continuation produces exactly the same future shots and random rows', () => {
  let state = E.createGame({ level: 11 });
  const random = rng(0x519);
  for (let turn = 0; turn < 45; turn++) {
    if (state.status !== 'playing') state = E.restart(state);
    const reloaded = E.restore(JSON.stringify(state)); assert.ok(reloaded);
    const angle = (random() * 2 - 1) * 1.3;
    assert.deepEqual(E.shoot(reloaded, angle), E.shoot(state, angle));
    state = E.shoot(state, angle).state;
  }
});
test('malformed, unsupported and inconsistent save states are rejected safely', () => {
  assert.equal(E.restore('{'), null); assert.equal(E.restore(null), null);
  const good = E.createGame();
  for (const patch of [{ phase: 4 }, { level: 25 }, { rng: 0 }, { undos: -1 }, { current: 8 }, { status: 'won' }, { grid: [[0]] }, { history: good }]) assert.equal(E.restore({ ...good, ...patch }), null);
  const stale = structuredClone(good); stale.grid[13][4] = 1; assert.equal(E.restore(stale), null);
  const floating = fixture([[5, 5, 1]]); assert.equal(E.restore(floating), null);
});
test('storage denial and corrupted JSON preserve a playable fresh game', () => {
  const denied = S.open({ getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } });
  assert.equal(denied.issue, 'storageOff'); assert.equal(denied.save(S.record(denied.data, E.createGame())), false);
  for (const raw of ['{', 'null', '{"version":999}', JSON.stringify({ ...S.fresh(), stars: [7] })]) {
    const parsed = S.parse(raw); assert.equal(parsed.issue, 'corruptSave'); assert.equal(S.unlocked(parsed.data), 1);
  }
  const corruptedGame = S.parse(JSON.stringify({ ...S.fresh(), stars: [3, ...Array(23).fill(0)], game: { bad: true } }));
  assert.equal(corruptedGame.data.stars[0], 3); assert.equal(corruptedGame.data.game, null);
});
test('best stars never decrease and unlocking follows completed levels', () => {
  let pack = S.record(S.fresh(), fixture([], { status: 'won', shots: 8 }));
  pack = S.record(pack, fixture([], { status: 'won', shots: 99 }));
  assert.equal(pack.stars[0], 3); assert.equal(S.unlocked(pack), 2);
  const disk = new Map(), store = S.open({ getItem: key => disk.get(key) ?? null, setItem: (key, value) => disk.set(key, value) });
  assert.equal(store.save(pack), true); assert.deepEqual(S.parse(disk.get(S.KEY)).data, pack);
});
test('seeded random play preserves support, legal cells, terminal states and recoverable snapshots', () => {
  const random = rng(0x252525);
  for (let game = 0; game < 60; game++) {
    let state = E.createGame({ level: 1 + game % 24, seed: game + 1 });
    for (let turn = 0; turn < 80 && state.status === 'playing'; turn++) {
      if (random() < .3) state = E.swap(state);
      const before = JSON.stringify(state), result = E.shoot(state, (random() * 2 - 1) * E.MAX_ANGLE);
      assert.equal(JSON.stringify(state), before, 'rules mutate their input');
      assert.ok(result.accepted, 'legal aim has no landing cell'); state = result.state;
      assert.equal(E.floating(state.grid, state.phase).length, 0);
      assert.ok(E.restore(state), `invalid resulting state, game ${game}, turn ${turn}`);
      assert.equal(state.status === 'won', E.cells(state.grid, state.phase).length === 0);
      assert.equal(state.status === 'lost', E.cells(state.grid, state.phase).some(p => p.r >= E.LOSS_ROW));
    }
  }
});
test('all fourteen dictionaries have complete keys and identical dynamic placeholders', () => {
  assert.deepEqual(Object.keys(locales).sort(), ['zh-CN', 'en', 'ja', 'ko', 'fr', 'de', 'es', 'pt-BR', 'vi', 'tr', 'id', 'zh-TW', 'ru', 'it'].sort());
  const keys = Object.keys(locales.en).sort();
  for (const [language, dict] of Object.entries(locales)) {
    assert.deepEqual(Object.keys(dict).sort(), keys, language);
    for (const key of keys) { assert.ok(dict[key].trim()); assert.deepEqual((dict[key].match(/\{\w+\}/g) || []).sort(), (locales.en[key].match(/\{\w+\}/g) || []).sort(), `${language}.${key}`); }
  }
});
test('static entry loads local rules, shared language and analytics without a build or fetch', () => {
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  assert.match(html, /src="\.\.\/\.\.\/i18n\.js(?:\?v=[\w.-]+)?"/); assert.match(html, /src="\.\.\/\.\.\/analytics\.js(?:\?v=[\w.-]+)?"/);
  assert.match(html, /href="\.\.\/\.\.\/games\.html"/);
  for (const match of html.matchAll(/data-i18n(?:-label|-title)?="bubble-orchard\.([^"]+)"/g)) assert.ok(locales.en[match[1]], match[1]);
  for (const match of html.matchAll(/(?:src|href)="([^"#?]+)(?:\?v=[\w.-]+)?"/g)) assert.ok(fs.existsSync(path.resolve(__dirname, match[1])), match[1]);
});
test('deterministic angle-sampling player clears all 24 authored campaign seeds', { timeout: 180000 }, () => {
  const results = [];
  for (let level = 1; level <= 24; level++) {
    const run = solve(E.createGame({ level }));
    results.push({ level, shots: run.moves.length, status: run.state.status });
    assert.equal(run.state.status, 'won', `level ${level}: ${JSON.stringify(results)}`);
  }
  console.log('24-level solver shots:', results.map(r => r.shots).join(', '));
});
