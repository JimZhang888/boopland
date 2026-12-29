'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const catalogue = {};
vm.runInNewContext(read('gamelist.js'), { window: catalogue });
const registry = catalogue.GAME_LIST;
const runtime = read('assets/puzzle-shelves.js');
const plain = value => JSON.parse(JSON.stringify(value));

function load(id) {
  const file = path.join(path.dirname(registry[id - 1].path), 'game.js');
  const source = read(file);
  const boundary = source.search(/const\s+el\s*=\s*id\s*=>\s*document/);
  assert.ok(boundary > 0, file);
  const ctx = vm.createContext({ window: {} });
  vm.runInContext(runtime, ctx);
  const saves = ctx.window.BooplandPuzzleSaves;
  let engine = source.slice(0, boundary);
  if (id >= 470) {
    const rules = vm.runInContext(engine + '\n;({levels, restore})', ctx);
    return { ...rules, saves };
  }
  if (id >= 437) {
    const adapter = source.match(/function restoreShelves\(saved\) \{[\s\S]*?\n\}/);
    assert.ok(adapter, file);
    engine += '\n' + adapter[0];
  }
  const rules = vm.runInContext(
    engine + '\n;({levels, extraLevels, boot, options, solve, done, applyRecipe' +
      (id >= 437 ? ', restore: restoreShelves, recordEntry, readTape' : '') + '})',
    ctx,
  );
  if (id < 437) rules.restore = data => ctx.window.BooplandPuzzleShelves(data, rules);
  return { ...rules, saves };
}

for (const id of [408, 414, 419, 421, 422, 423, 424, 437, 441, 445, 450, 457, 461, 464]) {
  const game = load(id);
  const solve = l => Array.from(game.solve(l, game.boot(l), 90000));
  const first = solve(game.levels[0]);
  const path = solve(game.levels[1]);
  const extra = solve(game.extraLevels[0]);
  assert.ok(path.length > 1 && extra.length > 1);
  const title = registry[id - 1].title;

  test(title + ' · 损坏的当前局从同关副本恢复，旧版进阶页可接着玩', () => {
    const draft = { moves: path.slice(0, 1), used: true };
    if (id >= 437) Object.assign(draft, { redo: [path[1]], tools: { selected: 1 } });
    const raw = {
      index: 1,
      moves: ['invalid'],
      records: {
        0: { stars: 3, best: first.length, route: first },
        1: { stars: 2, best: path.length, route: [null] },
      },
      drafts: { 1: draft, 2: { moves: ['invalid'] } },
      backups: { 2: { moves: ['invalid'] } },
      extra: { index: 0, moves: extra.slice(0, 1), used: true },
    };
    const original = JSON.stringify(raw);
    const [normal, advanced] = game.restore(raw).shelves;
    const { stars, best, route } = normal.records[0];
    assert.deepEqual(plain({ stars, best, route }), raw.records[0]);
    assert.deepEqual(plain(normal.records[1]), { stars: 2, best: path.length });
    assert.deepEqual(plain(normal.moves), draft.moves);
    assert.equal(normal.used, true);
    assert.equal(normal.drafts[2], undefined);
    assert.deepEqual(plain(advanced.drafts[0].moves), raw.extra.moves);
    assert.equal(advanced.drafts[0].used, true);
    assert.equal(JSON.stringify(raw), original);

    raw.moves = draft.moves;
    const [copy] = game.restore(raw).shelves;
    assert.equal(copy.used, true);
    if (id >= 437) {
      assert.deepEqual(plain(copy.redo), draft.redo);
      assert.deepEqual(plain(copy.tools), draft.tools);
      assert.equal(copy.backups[2], undefined);
    }
  });

  test(title + ' · 保留旧最短步数，只有相符的已通关路径能补回录像', () => {
    const old = { best: path.length, stars: 3 };
    const fresh = game.restore({ index: 1, records: { 1: old }, moves: path }).shelves[0];
    assert.deepEqual(plain(fresh.records[1].route), path);
    assert.equal(fresh.drafts[1], undefined);
    assert.equal(game.saves.bestRoute(old, [...path, 'longer']), undefined);
    assert.deepEqual(plain(game.saves.bestRoute(old, path)), path);
    const empty = game.restore({ index: 1, moves: [], used: true }).shelves[0];
    assert.equal(empty.drafts[1].used, true);
    if (id < 437) {
      const recovered = game.restore({ index: 1, moves: path, used: true }).shelves[0];
      assert.equal(recovered.records[1].stars, 2);
      assert.equal(recovered.records[1].best, path.length);
    }
  });

  if (id === 445 || id === 461) {
    test(title + ' · 副目标的损坏数字从有效录像恢复', () => {
      const level = game.levels[1];
      const pathKey = id === 445 ? 'waterRoute' : 'profitRoute';
      const amount = id === 445 ? 'reserve' : 'profit';
      const record = game.recordEntry(level, {
        stars: 3, route: path, [pathKey]: path, [amount]: { bad: true }, doubleBest: id === 461 ? 'old' : undefined,
      });
      const end = game.readTape(level, { moves: path }).state;
      assert.equal(record[amount], id === 445 ? end.fuel : end.chest * 20 + 2 * end.wood + 2 * end.fire);
      assert.equal(record.doubleBest, undefined);
      const old = game.recordEntry(level, { stars: 3, route: path });
      assert.equal(old[amount], record[amount]);
    });
  }
}

// A legal opening from each first level. Loading a whole board is unnecessary
// to decide whether its level-map badge should offer a continuation.
const openings = {
  470: 'a2', 473: 'a0', 474: 'a1', 480: 'a1', 481: 'go', 486: 'a10',
  489: 'a1', 490: 'go', 494: 'a0', 499: 'a0', 500: 'p0',
};
for (const [id, first] of Object.entries(openings)) {
  test(registry[id - 1].title + ' · 旧草稿的选关标志与实际可恢复步数一致', () => {
    const { saves, levels, restore } = load(Number(id));
    const marker = data => saves.canResume(levels[0], data, restore);
    assert.equal(marker({ actions: [first] }), true);
    assert.equal(marker({ actions: [first, 'bad'], cursor: 2 }), true);
    assert.equal(marker({ actions: [first], cursor: 0 }), false);
    assert.equal(marker({ actions: [], cursor: 9 }), false);
    assert.equal(marker({ actions: ['bad', first], cursor: 2 }), false);
  });
}

test('完整通关动作只补回缺失的星级，不覆盖原纪录或给截断局授星', () => {
  const { saves } = load(470);
  const stars = { 'm.0': 3 }, extra = {};
  const trace = { actions: ['move', 'go'] };
  saves.restoreStars('m.0', 2, 2, trace, stars, extra);
  saves.restoreStars('m.1', 3, 1, trace, stars, extra);
  saves.restoreStars('m.2', 0, 2, trace, stars, extra);
  saves.restoreStars('m.3', 2, 2, trace, stars);
  assert.deepEqual(stars, { 'm.0': 3, 'm.3': 2 });
  assert.deepEqual(extra, { 'm.0': 2 });
});
