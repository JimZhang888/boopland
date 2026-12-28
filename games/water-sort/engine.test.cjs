const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const E = require('./engine.js');
const levels = require('./levels.js');
const counts = board => board.flat().sort((a, b) => a - b);

test('a pour transfers the entire top run, stops at capacity and does not mutate input', () => {
  const input = [[0, 1, 1, 1], [2, 1, 1], []];
  const before = E.clone(input);
  const result = E.pour(input, 0, 1);
  assert.deepEqual(result.board, [[0, 1, 1], [2, 1, 1, 1], []]);
  assert.equal(result.move.amount, 1);
  assert.deepEqual(input, before);
  assert.deepEqual(E.pour([[2, 1, 1], []], 0, 1).board, [[2], [1, 1]]);
});

test('different colors, full targets, empty sources and invalid positions cannot pour', () => {
  const board = [[0, 1], [0], [1, 1, 1, 1], []];
  for (const [a, b] of [[0, 1], [0, 2], [3, 0], [0, 0], [-1, 1], [0, 9], [0.5, 3]]) assert.equal(E.pour(board, a, b), null);
  assert.equal(E.inspect(board, 0, 1).reason, 'different');
  assert.equal(E.inspect(board, 0, 2).reason, 'full');
});

test('victory requires full, monochrome bottles; split colors do not count', () => {
  assert.equal(E.won([[0, 0], [0, 0], []]), false);
  assert.equal(E.won([[0, 1, 0, 1], []]), false);
  assert.equal(E.won([[], []]), false);
  assert.equal(E.won([[0, 0, 0, 0], [1, 1, 1, 1], []]), true);
});

test('all 24 initial puzzles preserve four units of each color and have executable solutions', () => {
  assert.equal(levels.length, 24);
  for (const [index, level] of levels.entries()) {
    const expected = Array.from({ length: level.colors * 4 }, (_, i) => Math.floor(i / 4));
    const spareBottles = index < 9 ? 2 : 1;
    assert.equal(level.board.length, level.colors + spareBottles);
    assert.equal(level.board.filter(bottle => !bottle.length).length, spareBottles);
    assert.deepEqual(counts(level.board), expected);
    assert.equal(E.won(level.board), false);
    let board = E.clone(level.board);
    for (const [from, to] of level.solution) {
      const result = E.pour(board, from, to);
      assert.ok(result, `level ${index + 1}: valid solution move`);
      board = result.board;
      assert.deepEqual(counts(board), expected);
      assert.ok(board.every(bottle => bottle.length <= 4));
    }
    assert.equal(E.won(board), true, `level ${index + 1}`);
  }
});

test('the first three puzzles and their hints remain unchanged', () => {
  assert.deepEqual(levels.slice(0, 3), [
    { colors: 3, board: [[0,0,1,1],[1,1,2,2],[2,2,0,0],[],[]], solution: [[0,3],[2,0],[1,2],[1,3]] },
    { colors: 3, board: [[0,0,1,2],[2,1,2,1],[0,0,2,1],[],[]], solution: [[0,3],[1,0],[3,1],[0,3],[2,3],[1,2],[2,4],[0,2],[4,1],[1,4],[3,1],[1,3],[4,1]] },
    { colors: 3, board: [[1,0,2,0],[0,2,2,2],[0,1,1,1],[],[]], solution: [[1,3],[0,1],[0,3],[1,0],[0,1],[2,0],[1,2]] }
  ]);
});

test('levels 4–24 require progressively longer shortest solutions, not padded hint paths', () => {
  // Independent breadth-first search over all legal pours verifies the actual
  // minimum. Bottle permutations are equivalent; no hint-search pruning is used.
  const minimumMoves = initial => {
    const key = board => board.map(bottle => bottle.join(',')).sort().join('|');
    const queue = [[initial, 0]], seen = new Set([key(initial)]);
    for (let index = 0; index < queue.length; index++) {
      const [board, depth] = queue[index];
      if (E.won(board)) return depth;
      for (const move of E.moves(board)) {
        const next = E.pour(board, move.from, move.to).board, signature = key(next);
        if (!seen.has(signature)) { seen.add(signature); queue.push([next, depth + 1]); }
      }
    }
    return Infinity;
  };
  const expected = [12,13,14,15,16,17,18,19,19,20,20,21,21,22,22,24,25,25,25,26,26];
  const oldMinimums = [9,10,13,12,13,14,17,14,17,18,18,19,17,18,18,20,24,20,20,21,20];
  levels.slice(3).forEach((level, i) => {
    const minimum = minimumMoves(level.board);
    assert.equal(minimum, expected[i], `level ${i + 4}`);
    assert.equal(level.solution.length, minimum);
    assert.ok(minimum > oldMinimums[i], `level ${i + 4}: harder than the original`);
    assert.ok(level.board.every(bottle => !bottle.length || new Set(bottle).size >= (i < 6 ? 3 : 2)));
  });
});

test('incremental hint search returns executable solutions for every level and intermediate positions', () => {
  for (const level of levels) {
    for (let prefix = 0; prefix < level.solution.length; prefix++) {
      const initial = E.replay(level.board, level.solution.slice(0, prefix));
      const solver = E.createSolver(initial);
      let result;
      do { result = solver.step(7); } while (result.status === 'searching');
      assert.equal(result.status, 'solved');
      assert.equal(E.won(E.replay(initial, result.solution)), true);
    }
  }
});

test('search distinguishes a dead end from its node limit and handles already solved input', () => {
  assert.equal(E.createSolver([[0, 1, 0, 1], [1, 0, 1, 0]]).step().status, 'unsolvable');
  assert.equal(E.createSolver(levels[23].board, 1).step().status, 'limit');
  assert.deepEqual(E.createSolver([[0, 0, 0, 0], []]).step().solution, []);
});

test('replay reconstructs saved games and undo without trusting malformed histories', () => {
  const level = levels[0], moves = level.solution;
  assert.deepEqual(E.replay(level.board, moves.slice(0, 2)), E.pour(E.pour(level.board, ...moves[0]).board, ...moves[1]).board);
  for (const history of [null, {}, [[-1, 0]], [['0', 3]], [[0, 0]], [[0, 1]], [[0, 3, 1]], Array(3001).fill([0, 3]), [...moves, [0, 1]]]) assert.equal(E.replay(level.board, history), null);
});

test('legacy saves retain early puzzles and unlocks while discarding changed puzzles and scores', () => {
  const best = [4, 10, 7, 9, 10, 13];
  for (let level = 0; level < 3; level++) {
    const history = levels[level].solution.slice(0, 2);
    const restored = E.restoreProgress({ version: 1, level, best, history, marks: false }, levels);
    assert.equal(restored.level, level);
    assert.equal(restored.unlocked, 7);
    assert.deepEqual(restored.history, history);
    assert.deepEqual(restored.board, E.replay(levels[level].board, history));
    assert.deepEqual(restored.best.slice(0, 3), best.slice(0, 3));
    assert.ok(restored.best.slice(3).every(value => value === null));
    assert.equal(restored.marks, false);
  }
  // These indices could still be legal in the new puzzle; they must not replay.
  const restored = E.restoreProgress({ version: 1, level: 3, best, history: [[0, 4]] }, levels);
  assert.equal(restored.level, 3);
  assert.equal(restored.unlocked, 7);
  assert.deepEqual(restored.history, []);
  assert.deepEqual(restored.board, levels[3].board);
  const again = E.restoreProgress({ version: 2, ...restored }, levels);
  assert.deepEqual(again, restored, 'migration stays stable after another refresh');
});

test('new saves preserve one-spare-bottle games and reject invalid saved histories', () => {
  const level = 23, history = levels[level].solution.slice(0, 9);
  const saved = { version: 2, level, unlocked: 24, best: [4, 10, 7], history, marks: false };
  const restored = E.restoreProgress(saved, levels);
  assert.equal(restored.level, level);
  assert.equal(restored.unlocked, 24);
  assert.deepEqual(restored.board, E.replay(levels[level].board, history));
  assert.deepEqual(restored.history, history);
  assert.equal(restored.marks, false);
  const corrupted = E.restoreProgress({ ...saved, history: [[0, 0]] }, levels);
  assert.deepEqual(corrupted.board, levels[level].board);
  assert.deepEqual(corrupted.history, []);
  assert.equal(corrupted.unlocked, 24);
  for (const invalid of [null, {}, { version: 3 }, { version: 2, level: -1, unlocked: -10, best: ['4', -1], history: {} }]) {
    const fresh = E.restoreProgress(invalid, levels);
    assert.equal(fresh.level, 0);
    assert.equal(fresh.unlocked, 1);
    assert.deepEqual(fresh.board, levels[0].board);
  }
});

test('fourteen languages cover the same keys and placeholders, including HTML bindings', () => {
  let dictionaries;
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'translations.js'), 'utf8'), { BooplandI18n: { register(scope, values) { assert.equal(scope, 'waterSort'); dictionaries = values; } } });
  assert.equal(Object.keys(dictionaries).length, 14);
  const keys = Object.keys(dictionaries.en).sort();
  const placeholders = text => [...text.matchAll(/\{(\w+)\}/g)].map(match => match[1]).sort();
  for (const dictionary of Object.values(dictionaries)) {
    assert.deepEqual(Object.keys(dictionary).sort(), keys);
    for (const key of keys) { assert.ok(dictionary[key]?.length, key); assert.deepEqual(placeholders(dictionary[key]), placeholders(dictionaries.en[key]), key); }
  }
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  for (const [, key] of html.matchAll(/data-i18n(?:-label|-title|-content)?="([^"]+)"/g)) if (key !== 'common.back') assert.ok(keys.includes(key), key);
});

test('static entry resources, lobby registration and seven card translations are present', () => {
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  for (const [, relative] of html.matchAll(/(?:src|href)="(\.[^"]+)"/g)) {
    assert.ok(fs.existsSync(path.resolve(__dirname, relative.split(/[?#]/, 1)[0])), relative);
  }
  const context = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname, '../../gamelist.js'), 'utf8'), context);
  const entries = context.window.GAME_LIST.filter(game => game.path === './games/water-sort/index.html');
  assert.equal(entries.length, 1);
  assert.equal(entries[0].category, '益智');
  assert.equal(Object.keys(entries[0].locales).length, 13);
  assert.ok(fs.existsSync(path.resolve(__dirname, '../..', entries[0].cover)));
});

test('a long legal game restores at 3000, 3001 and 3002 moves and can undo across the boundary', () => {
  const initial = levels[0].board, a = initial.length - 2, b = a + 1;
  let board = E.clone(initial);
  const history = [], snapshots = [];
  while (history.length < 3002) {
    const pair = history.length === 0 ? [0,a] : history.length % 2 ? [a,b] : [b,a];
    board = E.pour(board, ...pair).board;
    history.push(pair);
    if (history.length >= 3000) {
      snapshots.push(board);
      assert.deepEqual(E.replay(initial, JSON.parse(JSON.stringify(history))), board);
    }
  }
  for (const expected of snapshots.slice(0, -1).reverse()) {
    history.pop();
    assert.deepEqual(E.replay(initial, history), expected);
  }
});
