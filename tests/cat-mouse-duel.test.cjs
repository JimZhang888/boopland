'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '../games/cat-mouse-flip');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const sandbox = { window: {}, Math: Object.create(Math) };
vm.runInNewContext(read('levels.js'), sandbox);
vm.runInNewContext(read('rules.js'), sandbox);
const { FlipRules: rules, FlipLevels: layout } = sandbox.window;

test('duels start symmetrically with two winning moves and real losing choices', () => {
  const a = layout.duel;
  assert.equal(a[7], 3);
  for (let i = 0; i < 7; i++) assert.equal(a[i] + a[14 - i], 0);
  const first = rules.solve(a, 1, 9);
  assert.equal(first.filter(m => m.score > 0).length, 2);
  assert(first.some(m => m.score < 0));
  assert(!first.some(m => m.reason));
  assert.equal(layout.levels.length, 36);
});

test('hard play allows a green victory and punishes a bad opening', () => {
  for (const chance of [0, .37, .99]) {
    sandbox.Math.random = () => chance;
    for (const expected of [1, -1]) {
      let a = layout.duel, side = 1, result;
      const history = [rules.key(a, side)];
      for (let turn = 0; turn < 9 && !result; turn++) {
        const move = side === 1 ? rules.solve(a, side, 9).at(expected === 1 ? 0 : -1)
          : rules.duel(a, side, history, 2);
        result = rules.result(move, history);
        side = -side;
        a = move.b;
        history.push(rules.key(a, side));
      }
      assert.equal(result?.winner, expected);
    }
  }
});

test('loaded matches and merged moves keep their own starting positions', () => {
  const src = read('game.js');
  const setup = src.slice(src.indexOf('  const validLine'), src.indexOf('  function read()'));
  const harness = { window: { BooplandProgress: options => options }, R: rules,
    levels: layout.levels, dayNumber: () => 0 };
  const { opening, merge } = vm.runInNewContext(setup + '\n({ opening, merge:tabSave.merge })', harness);
  const old = { day: 0, lines: { a2: [21, 47], local: [175] }, done: [] };
  const fresh = { day: 0, openings: { a2: 2 }, lines: { a2: [92, 132] }, done: [] };
  assert.equal(opening(old, 'a2'), 1);
  assert.equal(opening(fresh, 'a2'), 2);
  assert.equal(opening({ lines: { a2: [] }, openings: { a2: 1 } }, 'a2'), 1);
  assert.equal(opening({}, 'a2'), 2);
  for (const data of [old, fresh]) {
    let a = opening(data, 'a2') === 1 ? layout.legacyDuel : layout.duel;
    let side = 1;
    for (const id of data.lines.a2) {
      const m = rules.moves(a, side).find(m => m.i * 15 + m.j === id);
      assert.ok(m);
      a = m.b;
      side = -side;
    }
  }
  const copy = { ...old, openings: { a2: 1, local: 1 }, lines: { ...old.lines } };
  merge(copy, fresh, old);
  assert.equal(opening(copy, 'a2'), 2);
  assert.deepEqual(copy.lines.a2, fresh.lines.a2);
  assert.equal(opening(copy, 'local'), 1);
  const reset = { day: 0, done: [], openings: { a2: 2 }, lines: { a2: [] } };
  merge(reset, old, { day: 0, openings: { a2: 1 }, lines: { a2: [] } });
  assert.equal(opening(reset, 'a2'), 2);
  assert.deepEqual(reset.lines.a2, []);
});
