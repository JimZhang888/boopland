'use strict';
// Run with node --test tests/collection-436.test.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm'),
  path = require('node:path'),
  fs = require('node:fs');
const root = path.resolve(__dirname, '..');
const read = f => fs.readFileSync(path.resolve(root, f), 'utf8');
const window = {};
vm.runInNewContext(read('gamelist.js'), { window });
const catalogue = window.GAME_LIST;
const group = catalogue.filter(g => g.searchAliases?.includes('噗通436'));
const dir = n => path.resolve(root, path.dirname(catalogue[n - 1].path));
const lang = ['en', 'ja', 'ko', 'fr', 'de', 'es', 'pt-BR', 'vi', 'tr', 'id', 'zh-TW', 'ru', 'it'];

test('噗通436 能检索全部 30 款，入口、14 语、脚本、封面和评分与清单一致', () => {
  assert.equal(group.length, 30);
  const report = read('docs/game-rating-reports/collection-436.md');
  const titles = new Set();
  for (const [i, game] of group.entries()) {
    const { title, description, locales, cover, searchAliases, compositeScore } = game;
    const n = i + 407,
      base = dir(n);
    assert.equal(catalogue[n - 1], game);
    assert.equal(catalogue.filter(g => g.path === game.path).length, 1);
    assert(title && description && !titles.has(title));
    titles.add(title);
    assert(searchAliases.includes(String(n)));
    for (const l of lang) assert(locales[l].title && locales[l].description, title + ' ' + l);
    assert.equal(path.dirname(cover), path.dirname(game.path));
    assert.equal(fs.readFileSync(path.join(root, cover)).toString('ascii', 8, 12), 'WEBP');
    const page = read(game.path);
    assert(page.includes('../../games.html') && page.includes('../../i18n.js'), title);
    const loader = page.match(/<script[^>]+game-loader\.js[^>]*data-scripts="(\d+)"[^>]*>/);
    assert(loader && loader.index < page.indexOf('<body'), title);
    const sources = [...page.slice(page.indexOf('<body')).matchAll(/<script[^>]*src="([^"]+)"/g)];
    assert.equal(sources.length, Number(loader[1]), title);
    for (const [, file] of sources) {
      const filename = path.resolve(base, file.split('?')[0]);
      new vm.Script(read(filename), { filename });
    }
    const row = report.split(/\r?\n/).find(line => line.startsWith('| ' + n + ' |'));
    assert(row?.includes(title));
    const dims = row.split(' | ').slice(3, 7).map(Number);
    assert(dims.every(v => v > 0 && v <= 10 && Number.isInteger(v * 2)));
    assert.equal(
      Math.round(dims.reduce((sum, v, i) => sum + v * [35, 25, 25, 15][i], 0)) / 10,
      compositeScore,
      title,
    );
  }
});

for (const n of [409, 420, 425, 426, 427, 428, 429, 430]) {
  test(catalogue[n - 1].title + ' · 逐关按合法操作取胜，保留前一步并核对三星目标', () => {
    const rules = require(path.join(dir(n), 'game.js'));
    const levels = require(path.join(dir(n), 'levels.js'));
    const counts = { 409: 30, 420: 72, 425: 48, 426: 28, 427: 48, 428: 42, 429: 54, 430: 40 };
    assert.equal(levels.length, counts[n]);
    assert.equal(levels.special.length, { 420: 42, 426: 30, 428: 32 }[n] ?? 36);
    assert.equal(new Set(levels.special.map(v => JSON.stringify(v))).size, levels.special.length);
    for (const [i, l] of levels.concat(levels.special).entries()) {
      let s = rules.start(l);
      for (let turn = 0; !s.end && turn < 80; turn++) {
        const before = JSON.stringify(s),
          m = rules.hint(s);
        assert(rules.moves(s).includes(m), '第 ' + (i + 1) + ' 关，非法操作 ' + m);
        const next = rules.apply(s, m);
        assert.equal(JSON.stringify(s), before, '操作破坏了撤销栈');
        s = next;
      }
      assert.equal(s.end, 1, '第 ' + (i + 1) + ' 关');
      if (rules.stars) assert.equal(rules.stars(s), 3);
    }
  });
}

for (const n of [408, 414, 419, 421, 422, 423, 424]) {
  test(catalogue[n - 1].title + ' · 重放主线和进阶 84 关最短解', () => {
    const src = read(path.join(dir(n), 'game.js'));
    // Extract just the level data and pure rule functions, before binding the UI.
    const limit = src.search(/const\s+el\s*=\s*id\s*=>\s*document/);
    assert(limit > 0);
    const r = vm.runInNewContext(
      src.slice(0, limit) + '\n;({levels,extraLevels,boot,options,done,solve,hasVariant})',
    );
    assert.equal(r.levels.length, 48);
    assert.equal(r.extraLevels.length, 36);
    for (const [i, l] of r.levels.concat(r.extraLevels).entries()) {
      assert.equal(r.hasVariant(l), i >= r.levels.length);
      let s = r.boot(l);
      const actions = r.solve(l, s, 70000);
      assert(actions?.length, '第 ' + (i + 1) + ' 关');
      assert.equal(actions.length, l.par);
      for (const action of actions) {
        s = r.options(l, s)[action];
        assert(s);
      }
      assert(r.done(l, s));
    }
  });
}
test('皇冠、超额分流和同时到港的判定', () => {
  const load = n => require(path.join(dir(n), 'game.js'));
  const dragon = load(430),
    market = load(428),
    boat = load(427);
  assert.equal(dragon.apply(dragon.start(['o$*..', 0, 1, 1]), 1).error, 'crown');
  let q = market.start([
    [1, 1],
    [
      [0, 3],
      [0, 3],
    ],
    1,
  ]);
  q = market.apply(q, 0);
  assert.equal(market.apply(q, 0).end, -1);
  assert.equal(market.apply(q, 2).end, 1);
  assert.equal(boat.apply(boat.start([0, 4, 1, 5, 16]), 1).end, 2);
});

const rulesFor = n => require(path.join(dir(n), 'game.js'));
const extra = n => require(path.join(dir(n), 'levels.js')).special;
const first = n => rulesFor(n).start(extra(n)[0]);

test('分宝时小兔立即拿另一件装备，伏击门由魔王先动。连选同侧不能拿满星', () => {
  const r = rulesFor(409);
  const gate = r.apply(first(409), 0);
  assert.deepEqual(gate.gear, [1]);
  const preview = r.duel(gate, 0);
  assert.equal(preview.frames[0].hit, 0);
  assert.deepEqual(preview.own, [1, 0]);
  for (const row of extra(409)) {
    for (const side of [0, 1]) {
      let s = r.start(row);
      for (let i = 0; i < row[1].length && !s.end; i++) s = r.apply(s, side);
      assert(s.end === -1 || r.stars(s) < 3);
    }
  }
});

test('双面珠先翻再比，竹盘中的两口分别沿当次水流分配', () => {
  const pearl = rulesFor(420),
    plate = rulesFor(425);
  const beads = first(420),
    tray = first(425);
  const next = pearl.apply(beads, 0);
  assert.deepEqual(next.ring[0], [2, 1, false, 0]);
  assert.deepEqual(beads.ring[1], [0, 1, false, 2]);
  assert.equal(pearl.apply(next, 1).end, 1);
  assert.deepEqual(plate.apply(tray, 0).servings, [[0], [1], [], []]);
  assert.deepEqual(plate.apply(tray, 1).servings, [[0], [], [1], []]);
});

test('上下路共享期限，涡流只改变所在船的方向，撞到同格不移动', () => {
  const snail = rulesFor(426),
    boat = rulesFor(427);
  const finish = [2, 8, 5, 4].reduce(snail.apply, first(426));
  assert.deepEqual(finish.route, [0, 1, 1, 0]);
  assert.deepEqual([finish.days, finish.fruit, finish.end], [11, 6, 1]);
  assert.deepEqual(boat.shift(first(427), 2), [12, 15]);
  const blocked = boat.start([0, 5, 3, 6, 16, [5]]);
  assert.deepEqual(boat.shift(blocked, 2), [0, 5]);
});

test('广播只放行一位但两街都改道，护送星友需翻转全段', () => {
  const town = rulesFor(428),
    boxing = rulesFor(429);
  const after = town.apply(first(428), 12);
  assert.deepEqual(after.targets, [1, 2, 1, -1, 2, 1]);
  assert.deepEqual([after.i, after.spent], [1, 1]);
  const fight = first(429);
  assert(!boxing.battle(fight).won);
  const saved = boxing.apply(fight, 3);
  assert.deepEqual(saved.order, [3, 1, 2, 0]);
  assert.equal(saved.end, 1);
});

test('穿过相通口袋后沿原方向进食，所有番外都需要口袋', () => {
  const r = rulesFor(430);
  const eat = r.apply(first(430), 15);
  assert.deepEqual(eat.path, [11, 12, 0, 1]);
  assert.equal(eat.head, 11);
  for (const row of extra(430)) {
    // Explore only legal routes that never pass through either pocket.
    const start = r.start(row);
    const stack = [start],
      seen = new Set();
    while (stack.length) {
      const s = stack.pop();
      const key = [s.board, s.head, s.dir].join();
      if (seen.has(key)) continue;
      seen.add(key);
      for (const move of r.moves(s)) {
        const next = r.apply(s, move);
        if (next.path.some(i => s.gates.includes(i))) continue;
        assert.notEqual(next.end, 1, start.board);
        if (!next.end) stack.push(next);
      }
    }
  }
});
