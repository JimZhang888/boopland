'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const window = {};
vm.runInNewContext(read('assets/puzzle-shelves.js'), { window });
vm.runInNewContext(read('gamelist.js'), { window });
const restore = window.BooplandPuzzleShelves;
const plain = value => JSON.parse(JSON.stringify(value));

for (const n of [408, 414, 419, 421, 422, 423, 424]) {
  const game = window.GAME_LIST[n - 1];
  const source = read(path.join(path.dirname(game.path), 'game.js'));
  const boundary = source.search(/const\s+el\s*=\s*id\s*=>\s*document/);
  assert(boundary > 0);
  const rules = vm.runInNewContext(
    source.slice(0, boundary) + '\n;({ levels, extraLevels, boot, options, done, solve, applyRecipe })',
  );

  test(game.title + ' · 损坏的分页仍可写入新进度', () => {
    for (const data of [null, true, { drafts: true, records: 1, moves: {}, index: -3, library: 'old' }]) {
      const { shelves } = restore(data, rules);
      assert.equal(shelves[0].index, 0);
      assert.equal(shelves[2].levels.length, 0);
      shelves[0].drafts[0] = { moves: [], used: false };
      assert.equal(shelves[0].drafts[0].used, false);
    }
  });

  test(game.title + ' · 修复草稿与回放时不串关、不覆盖其他成绩', () => {
    const solve = level => rules.solve(level, rules.boot(level), 70000);
    const first = solve(rules.levels[0]);
    const prefix = solve(rules.levels[1]).slice(0, 1);
    // The cat puzzle still accepts legacy C templates as workshop imports.
    const code = n + '-C01-';
    const route = solve(rules.applyRecipe(code));
    const data = {
      index: 1,
      records: {
        0: { route: first, stars: 3, best: first.length },
        1: { route: ['bad'], stars: 2, best: 9 },
        2: { route: ['bad'], stars: -1 },
      },
      drafts: { 0: true, 1: { moves: [...prefix, 'bad'], used: true }, 2: { moves: [null] } },
      extra: { index: -1, records: false, moves: 'legacy' },
      library: [null, { code: 'invalid', par: 1 }, { code, par: route.length }],
      custom: { index: 2, moves: route, records: { 0: { route, stars: 3 }, 2: { route, stars: 2 } } },
    };
    const snapshot = JSON.stringify(data);
    const { library, shelves } = restore(data, rules);
    assert.equal(JSON.stringify(data), snapshot);
    const [classic, extra, custom] = plain(shelves);
    assert.deepEqual(classic.records, {
      0: plain(data.records[0]),
      1: { stars: 2, best: 9 },
    });
    assert.deepEqual(classic.drafts, { 1: { moves: plain(prefix), used: true } });
    assert.deepEqual(classic.moves, plain(prefix));
    assert.equal(classic.used, true);
    assert.deepEqual(extra.moves, []);
    assert.equal(extra.index, 0);
    assert.deepEqual(plain(library), [{ code, par: route.length }]);
    assert.equal(custom.index, 0);
    assert.deepEqual(custom.moves, plain(route));
    assert.deepEqual(custom.records, { 0: { stars: 2, best: route.length, route: plain(route) } });
  });
}
