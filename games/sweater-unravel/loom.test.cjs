// Run with node --test loom.test.cjs. No browser or packages required.
const test = require('node:test');
const assert = require('node:assert/strict');
const { puzzle, restore, record } = require('./loom.js');

test('every reachable collection state conserves yarn and the hint leads to a finish', () => {
  for (let level = 0; level < 30; level++) {
    const board = puzzle(level);
    const results = new Map();
    function search(state, log) {
      assert.equal(2 * state.knit.length + state.balls.length, log.length);
      assert.ok(state.balls.length <= 2);
      assert.equal(new Set(state.balls).size, state.balls.length);
      assert.deepEqual(board.play(log), state);
      if (results.has(state.mask)) return results.get(state.mask);
      const moves = board.available(state);
      const answers = moves.map(({ id }) => {
        assert.equal(state.mask >> id & 1, 0);
        return search(board.take(state, id), [...log, id]);
      });
      const finished = state.knit.length === board.total;
      const hint = board.solve(state);
      const possible = finished || answers.includes(true);
      assert.equal(hint !== null, possible);
      if (finished) {
        assert.equal(log.length, board.pieces.length);
        assert.equal(hint, -1);
      } else if (possible) {
        assert.equal(answers[moves.findIndex(m => m.id === hint)], true);
      } else {
        const undo = log.slice();
        while (undo.length && board.solve(board.play(undo)) === null) undo.pop();
        assert.notEqual(board.solve(board.play(undo)), null);
      }
      results.set(state.mask, possible);
      return possible;
    }
    assert.ok(search(board.play([]), []), 'No solution at level ' + level);
  }
});

test('campaign and extra patterns survive a save round trip without double credit', () => {
  let save = restore(null);
  for (let level = 0; level < 60; level++) {
    const board = puzzle(level);
    let state = board.play([]);
    save.log = [];
    save.level = level;
    while (state.knit.length < board.total) {
      const id = board.solve(state);
      assert.ok(Number.isInteger(id) && id >= 0);
      state = board.take(state, id);
      save.log.push(id);
    }
    record(save, state, board);
    record(save, state, board);
    assert.equal(save.furthest, level + 1);
    assert.equal(save.book.length, Math.min(30, level + 1));
    const loaded = restore(JSON.parse(JSON.stringify(save)));
    assert.deepEqual(loaded, save);
    save = loaded;
  }
  assert.equal(restore({v: 1, book: save.book.map(item => item.yarn)}).book.length, 30);
});

test('stop at a damaged move and discard invalid or inaccessible gifts', () => {
  const state = restore({v: 2, book: [null], level: 18, log: [0, 0, 5, 6]});
  assert.equal(state.level, 0);
  assert.deepEqual(state.log, [0]);
  assert.deepEqual(state.book, []);
  assert.deepEqual(restore({v: 2, book: ['5555']}).book, []);
});
