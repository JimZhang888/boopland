'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const E = require('../engine.js');
const M = require('../translations.js');
const C = E.card;
const move = (from, fi, to, ti, count = 1) => ({ from: { type: from, index: fi }, to: { type: to, index: ti }, count });
function fixture(columns = {}, cells = [null, null, null, null], foundations = [0, 0, 0, 0]) {
  const b = { seed: 1, moves: 0, columns: Array.from({ length: 8 }, (_, i) => (columns[i] || []).slice()), cells: cells.slice(), foundations: foundations.slice() };
  const used = new Set([...b.columns.flat(), ...cells.filter(c => c !== null)]);
  foundations.forEach((h, s) => { for (let r = 1; r <= h; r++) used.add(C(r, s)); });
  b.columns[7] = Array.from({ length: 52 }, (_, i) => i).filter(c => !used.has(c)).concat(b.columns[7]);
  assert.equal(E.validBoard(b), true, 'fixture must contain exactly one copy of every card');
  return b;
}
function conserved(board) {
  const cards = [...board.columns.flat(), ...board.cells.filter(c => c !== null)];
  board.foundations.forEach((h, s) => { for (let r = 1; r <= h; r++) cards.push((r - 1) * 4 + s); });
  assert.deepEqual(cards.sort((a, b) => a - b), Array.from({ length: 52 }, (_, i) => i));
}
function frozen(board) { board.columns.forEach(Object.freeze); Object.freeze(board.columns); Object.freeze(board.cells); Object.freeze(board.foundations); return Object.freeze(board); }

// Independent exhaustive oracle: move only one card at a time between small
// stacks and cells. It knows nothing about the engine's capacity formula.
// An inert card beneath the source prevents counting a newly emptied source
// as an extra buffer, exactly as required for a standard grouped move.
function canTransferOneAtATime(n, cellCount, spareColumns, emptyTarget) {
  const initial = { cols: [[n + 2, ...Array.from({ length: n }, (_, i) => n - i - 1)], emptyTarget ? [] : [n], ...Array.from({ length: spareColumns }, () => [])], cells: [] };
  const key = s => `${s.cols[0]}|${s.cols[1]}|${s.cols.slice(2).map(c => c.join(',')).sort().join(';')}|${s.cells.slice().sort((a, b) => a - b)}`;
  const queue = [initial], seen = new Set([key(initial)]);
  for (let head = 0; head < queue.length; head++) {
    const state = queue[head];
    if (state.cols[1].length === n + (emptyTarget ? 0 : 1)) return true;
    const sources = [...state.cols.map((col, i) => ({ kind: 'col', i, c: col.at(-1) })), ...state.cells.map((c, i) => ({ kind: 'cell', i, c }))];
    for (const from of sources) {
      if (from.c === undefined || from.c >= n) continue;
      const targets = state.cols.map((_, i) => ({ kind: 'col', i }));
      if (from.kind === 'col' && state.cells.length < cellCount) targets.push({ kind: 'cell' });
      for (const to of targets) {
        if (from.kind === to.kind && from.i === to.i) continue;
        if (to.kind === 'col') { const top = state.cols[to.i].at(-1); if (top !== undefined && top !== from.c + 1) continue; }
        const next = { cols: state.cols.map(col => col.slice()), cells: state.cells.slice() };
        if (from.kind === 'col') next.cols[from.i].pop(); else next.cells.splice(from.i, 1);
        if (to.kind === 'col') next.cols[to.i].push(from.c); else next.cells.push(from.c);
        const k = key(next); if (!seen.has(k)) { seen.add(k); queue.push(next); }
      }
    }
    assert.ok(queue.length < 200000, 'oracle state space remains bounded');
  }
  return false;
}

test('seeded deal has 52 unique cards, correct column sizes, and a fixed known first row', () => {
  const b = E.deal(1);
  assert.deepEqual(b.columns.map(c => c.length), [7, 7, 7, 7, 6, 6, 6, 6]);
  assert.deepEqual(b.columns.map(c => c[0]), [C(11, 1), C(2, 1), C(9, 2), C(11, 0), C(5, 1), C(7, 2), C(7, 0), C(5, 2)]);
  for (const seed of [1, 617, 1941, 11982, 20261201, E.MAX_SEED]) { conserved(E.deal(seed)); assert.deepEqual(E.deal(seed), E.deal(seed)); }
  assert.notDeepEqual(E.deal(1).columns, E.deal(2).columns);
});
test('invalid seeds are rejected instead of silently producing another deal', () => {
  for (const seed of [0, -1, 1.5, NaN, Infinity, '1', null, E.MAX_SEED + 1]) assert.throws(() => E.deal(seed), RangeError);
});
test('tableau accepts only descending opposite colors', () => {
  const b = fixture({ 0: [C(6, 0)], 1: [C(7, 2)], 2: [C(7, 3)], 3: [C(8, 1)] });
  assert.equal(E.checkMove(b, move('column', 0, 'column', 1)).ok, true);
  assert.equal(E.checkMove(b, move('column', 0, 'column', 2)).error, 'alternating');
  assert.equal(E.checkMove(b, move('column', 0, 'column', 3)).error, 'alternating');
  assert.equal(E.checkMove(b, move('column', 0, 'column', 4)).ok, true, 'any rank may fill an empty column');
});
test('only the ordered alternating tail may move as a group', () => {
  const b = fixture({ 0: [C(8, 0), C(7, 3), C(6, 1), C(5, 0)], 1: [C(8, 2)] });
  assert.equal(E.runLength(b.columns[0]), 3);
  assert.equal(E.checkMove(b, move('column', 0, 'column', 1, 3)).ok, true);
  assert.equal(E.checkMove(b, move('column', 0, 'column', 2, 4)).error, 'sequence');
});
test('cells accept one exposed card, and only when empty', () => {
  const b = fixture({ 0: [C(6, 0), C(5, 1)] }, [C(3, 0), null, null, null]);
  assert.equal(E.checkMove(b, move('column', 0, 'cell', 1)).ok, true);
  assert.equal(E.checkMove(b, move('column', 0, 'cell', 0)).error, 'occupied');
  assert.equal(E.checkMove(b, move('column', 0, 'cell', 1, 2)).error, 'single');
  assert.equal(E.checkMove(b, move('cell', 1, 'column', 2)).error, 'source');
  assert.equal(E.checkMove(b, move('cell', 0, 'column', 2, 2)).error, 'source');
});
test('foundations require the matching suit and next rank, with no move back', () => {
  const b = fixture({ 0: [C(1, 0)], 1: [C(2, 0)], 2: [C(1, 2)] });
  assert.equal(E.checkMove(b, move('column', 1, 'foundation', 0)).error, 'foundation');
  assert.equal(E.checkMove(b, move('column', 0, 'foundation', 1)).error, 'foundation');
  const next = E.applyMove(b, move('column', 0, 'foundation', 0)).board;
  assert.equal(next.foundations[0], 1); conserved(next);
  assert.equal(E.checkMove(next, move('column', 1, 'foundation', 0)).ok, true);
  assert.equal(E.checkMove(next, move('foundation', 0, 'cell', 0)).error, 'invalid');
});
test('all four empty cells permit five cards with no empty column', () => {
  const cols = { 0: [C(8, 0), C(7, 1), C(6, 0), C(5, 1), C(4, 0), C(3, 1)], 1: [C(8, 3)], 2: [C(2, 0)], 3: [C(2, 1)], 4: [C(2, 2)], 5: [C(2, 3)], 6: [C(9, 1)] };
  const b = fixture(cols); assert.equal(E.capacity(b, 1), 5);
  assert.equal(E.checkMove(b, move('column', 0, 'column', 1, 5)).ok, true);
  assert.equal(E.checkMove(b, move('column', 0, 'column', 6, 6)).error, 'capacity');
});
test('an empty destination is excluded and a newly emptied source is never counted', () => {
  const b = fixture({ 0: [C(5, 0), C(4, 1)], 1: [], 2: [C(10, 0)], 3: [C(10, 1)], 4: [C(10, 2)], 5: [C(10, 3)], 6: [C(6, 1)] }, [C(13, 0), C(13, 1), C(13, 2), C(13, 3)]);
  assert.equal(E.capacity(b, 1), 1);
  assert.equal(E.capacity(b, 6), 2);
  assert.equal(E.checkMove(b, move('column', 0, 'column', 1, 2)).error, 'capacity');
  assert.equal(E.checkMove(b, move('column', 0, 'column', 6, 2)).ok, true);
});
test('two other empty columns double twice, but targeting one subtracts it', () => {
  const b = fixture({ 0: [C(5, 0)], 1: [], 2: [], 3: [C(10, 0)], 4: [C(10, 1)], 5: [C(10, 2)], 6: [C(6, 1)] }, [null, C(13, 1), C(13, 2), C(13, 3)]);
  assert.equal(E.capacity(b, 6), 8); assert.equal(E.capacity(b, 1), 4);
});
test('capacity boundary agrees with exhaustive single-card transfer searches', () => {
  for (const [free, spare, expected] of [[0, 0, 1], [1, 0, 2], [2, 0, 3], [0, 1, 2], [1, 1, 4], [0, 2, 4]]) {
    for (const emptyTarget of [false, true]) {
      assert.equal(canTransferOneAtATime(expected, free, spare, emptyTarget), true, `${free} cells, ${spare} spare columns: boundary is reachable`);
      assert.equal(canTransferOneAtATime(expected + 1, free, spare, emptyTarget), false, `${free} cells, ${spare} spare columns: above boundary is impossible`);
    }
  }
});
test('illegal moves leave their exact input unchanged and valid moves are immutable', () => {
  const b = frozen(E.deal(1)); const before = JSON.stringify(b);
  for (const m of [null, {}, move('column', -1, 'cell', 0), move('column', 0, 'cell', 9), move('column', 0, 'column', 0), move('column', 0, 'cell', 0, 0), move('column', 0, 'cell', 0, 1.5), move('column', 0, 'cell', 0, 53)]) {
    const result = E.applyMove(b, m); assert.equal(result.ok, false); assert.equal(result.board, b);
  }
  const next = E.applyMove(b, move('column', 0, 'cell', 0)); assert.equal(next.ok, true); assert.notEqual(next.board, b); conserved(next.board);
  assert.equal(JSON.stringify(b), before);
});
test('multi-move turns are atomic and undo restores the entire group', () => {
  const g = E.newGame(1), m1 = move('column', 0, 'cell', 0), m2 = move('column', 1, 'cell', 1);
  const result = E.playTurn(g, [m1, m2]); assert.equal(result.ok, true); assert.equal(result.game.board.moves, 2); assert.equal(result.game.history.length, 1);
  assert.deepEqual(E.undo(result.game), g);
  const failed = E.playTurn(g, [m1, move('column', 1, 'cell', 0)]); assert.equal(failed.ok, false); assert.equal(failed.game, g);
});
test('safe collection does not remove a card still needed by lower opposite colors', () => {
  const b = fixture({ 0: [C(5, 0)] }, [null, null, null, null], [4, 1, 1, 3]);
  assert.equal(E.checkMove(b, move('column', 0, 'foundation', 0)).ok, true);
  assert.equal(E.safeFoundation(b, C(5, 0)), false);
  assert.ok(!E.collectMoves(b).some(m => m.from.type === 'column' && m.from.index === 0));
});
test('victory requires all 52 foundation cards; collect, undo and restart boundaries', () => {
  const b = fixture({ 0: [C(13, 0)], 1: [C(13, 1)], 2: [C(13, 2)], 3: [C(13, 3)] }, [null, null, null, null], [12, 12, 12, 12]);
  const g = { board: b, history: [] }; assert.equal(E.isWon(b), false);
  const result = E.playTurn(g, E.collectMoves(b)); assert.equal(result.ok, true); conserved(result.game.board);
  assert.equal(E.isWon(result.game.board), true); assert.equal(result.game.board.moves, 4);
  assert.deepEqual(E.listMoves(result.game.board), []);
  assert.equal(E.checkMove(result.game.board, move('column', 0, 'cell', 0)).error, 'finished');
  assert.deepEqual(E.undo(result.game), g); assert.equal(E.isWon(E.undo(result.game).board), false);
  const restarted = E.newGame(b.seed); assert.equal(restarted.history.length, 0); assert.equal(restarted.board.moves, 0); assert.equal(E.isWon(restarted.board), false);
});
test('a blocked full board is detected without pretending a timeout is a loss', () => {
  const cols = {}; let i = 0; for (const r of [9, 10, 11, 12]) for (const s of [0, 3]) cols[i++] = [C(r, s)];
  const b = fixture(cols, [C(13, 0), C(13, 1), C(13, 2), C(13, 3)]);
  assert.equal(E.isWon(b), false); assert.deepEqual(E.listMoves(b), []); assert.deepEqual(E.hints(b), []);
});
test('save roundtrip replays legal actions and preserves grouped undo history', () => {
  let g = E.newGame(617);
  g = E.playTurn(g, [move('column', 0, 'cell', 0), move('column', 1, 'cell', 1)]).game;
  g = E.play(g, move('column', 2, 'cell', 2)).game;
  const loaded = E.deserialize(E.serialize(g)); assert.equal(loaded.ok, true); assert.deepEqual(loaded.game, g);
  assert.deepEqual(E.undo(loaded.game), E.undo(g));
  const afterUndo = E.undo(E.undo(loaded.game)); assert.deepEqual(afterUndo, E.newGame(617));
  assert.equal(E.undo(afterUndo), afterUndo); assert.deepEqual(E.deserialize(E.serialize(afterUndo)).game, afterUndo);
});
test('all three notebook deals have complete replayable wins, saved victory, and reversible final moves', () => {
  const solutions = require('./solutions.json');
  assert.deepEqual(solutions.map(s => s.seed), [1, 617, 2]);
  for (const solution of solutions) {
    let game = E.newGame(solution.seed);
    for (const move of solution.moves) {
      const result = E.play(game, move); assert.equal(result.ok, true); game = result.game; conserved(game.board);
    }
    assert.equal(E.isWon(game.board), true, `seed ${solution.seed}`);
    const saved = E.deserialize(E.serialize(game)); assert.equal(saved.ok, true); assert.deepEqual(saved.game, game); assert.equal(E.isWon(saved.game.board), true);
    const beforeWin = E.undo(saved.game); assert.equal(E.isWon(beforeWin.board), false);
    assert.equal(E.isWon(E.play(beforeWin, solution.moves.at(-1)).game.board), true);
  }
});
test('corrupt, oversized and tampered saves are rejected without throwing', () => {
  for (const data of ['', 'null', '{', '[]', '{}', 'x'.repeat(5000001), JSON.stringify({ version: 2, seed: 1, turns: [] }), JSON.stringify({ version: 1, seed: -1, turns: [] }), JSON.stringify({ version: 1, seed: 1, turns: [[]] }), JSON.stringify({ version: 1, seed: 1, turns: [[move('column', 0, 'foundation', 0)]] }), JSON.stringify({ version: 1, seed: 1, turns: Array(10001).fill([]) })]) assert.equal(E.deserialize(data).ok, false);
  const b = E.deal(1); b.columns[0][0] = b.columns[1][0]; assert.equal(E.validBoard(b), false);
  b.cells.push(null); assert.equal(E.validBoard(b), false);
});
test('200 deterministic random walks preserve 52 cards, legal hints, undo and continuation', context => {
  let random = 0x51f0a123, steps = 0;
  const next = () => { random ^= random << 13; random ^= random >>> 17; random ^= random << 5; return random >>> 0; };
  for (let seed = 1; seed <= 200; seed++) {
    let g = E.newGame(seed);
    for (let i = 0; i < 80; i++) {
      const moves = E.listMoves(g.board); if (!moves.length) break;
      const m = moves[next() % moves.length], before = g;
      const result = E.play(g, m); assert.equal(result.ok, true); g = result.game; steps++;
      conserved(g.board); assert.equal(E.validBoard(g.board), true); assert.deepEqual(E.undo(g), before);
      assert.equal(g.board.moves, before.board.moves + 1);
      for (const h of E.hints(g.board, m).slice(0, 3)) assert.equal(E.checkMove(g.board, h).ok, true);
      if (i % 20 === 0) { const loaded = E.deserialize(E.serialize(g)); assert.equal(loaded.ok, true); assert.deepEqual(loaded.game, g); g = loaded.game; }
    }
    assert.deepEqual(E.newGame(seed).board, E.deal(seed));
  }
  assert.ok(steps > 10000, `expected substantial coverage, got ${steps}`);
  context.diagnostic(`${steps} successful moves across 200 seeded walks`);
});
test('browser and Node use the identical pure rules engine', () => {
  const sandbox = {}; vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../engine.js'), 'utf8'), sandbox);
  assert.deepEqual(JSON.parse(JSON.stringify(sandbox.FreeCellEngine.deal(1941))), E.deal(1941));
});
test('fourteen complete dictionaries have identical keys and interpolation contracts', () => {
  const locales = ['zh-CN', 'en', 'ja', 'ko', 'fr', 'de', 'es', 'pt-BR', 'vi', 'tr', 'id', 'zh-TW', 'ru', 'it']; assert.deepEqual(Object.keys(M), locales);
  const keys = Object.keys(M.en).sort(), placeholders = s => [...s.matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort();
  for (const locale of locales) {
    assert.deepEqual(Object.keys(M[locale]).sort(), keys, locale);
    for (const key of keys) { assert.ok(typeof M[locale][key] === 'string' && M[locale][key].length, `${locale}.${key}`); assert.deepEqual(placeholders(M[locale][key]), placeholders(M.en[key]), `${locale}.${key}`); }
  }
  const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
  for (const [, key] of html.matchAll(/data-i18n(?:-label|-title)?="freecell\.([^"]+)"/g)) assert.ok(M.en[key], key);
});
