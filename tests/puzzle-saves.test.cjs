'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const registry = {};
vm.runInNewContext(read('gamelist.js'), { window: registry });
const getGame = n => path.dirname(registry.GAME_LIST[n - 1].path);

// Use the production event guard and two independent snapshots of one key.
function tab(initial, options = {}) {
  const key = 'puzzle';
  let raw = JSON.stringify(initial), press;
  const window = {
    ...options,
    addEventListener(type, fn) {
      if (type === 'pointerdown') press = () => fn({ type, target: {} });
    },
  };
  const localStorage = {
    getItem(k) { assert.equal(k, key); return raw; },
    setItem(k, text) { assert.equal(k, key); raw = text; },
  };
  const ctx = vm.createContext({ window, localStorage });
  vm.runInContext(read('assets/game-progress.js'), ctx);
  vm.runInContext(read('assets/puzzle-shelves.js'), ctx);
  return {
    saves: window.BooplandPuzzleSaves,
    restore: window.BooplandPuzzleShelves,
    connect(storage) {
      storage.getItem(key);
      return (value, action = true) => {
        if (action) press();
        storage.setItem(key, JSON.stringify(value));
        return JSON.parse(raw);
      };
    },
    sibling(other) { raw = JSON.stringify(other); },
  };
}

const page = () => ({ records: {}, drafts: {}, index: 0, moves: [], used: false });
const fresh = () => ({ ...page(), mode: 0, library: [], extra: page(), custom: page() });
const pack = ({ levels, ...rest }) => rest;
const rules = {
  levels: [{ direction: 'up' }, { direction: 'down' }],
  extraLevels: [{ direction: 'right' }],
  applyRecipe: code => ['A', 'B', 'C'].includes(code) && { direction: code },
  boot: () => 0,
  options: (level, s) => ({ [level.direction]: s + 1 }),
  done: (level, s) => s === 2,
};
const win = (dir, stars = 3) => ({ stars, best: 2, route: [dir, dir] });

test('常规和进阶可交叉保存，旧页被动写入不覆盖新纪录', () => {
  const old = fresh(), remote = fresh();
  const t = tab(old);
  const save = t.connect(t.saves.shelves(d => t.restore(d, rules), pack));
  remote.records[0] = win('up');
  remote.drafts[1] = { moves: ['down'], used: false };
  t.sibling(remote);
  assert.deepEqual(save(old, false), remote);
  old.mode = 1;
  old.extra.records[0] = win('right');
  const both = save(old);
  assert.deepEqual(both.records, remote.records);
  assert.deepEqual(both.drafts, remote.drafts);
  assert.deepEqual(both.extra.records, old.extra.records);
  old.extra.moves = ['right'];
  assert.deepEqual(save(old).records, remote.records);
});

test('同时创作的两道工坊题按题码对齐，记录、草稿和当前题不串位', () => {
  const a = fresh(), b = fresh(), t = tab(a);
  const save = t.connect(t.saves.shelves(d => t.restore(d, rules), pack));
  a.mode = b.mode = 2;
  a.library.push({ code: 'A', par: 2 });
  b.library.push({ code: 'B', par: 2 });
  a.custom.drafts[0] = { moves: ['A'], used: true };
  a.custom.moves = ['A'];
  b.custom.records[0] = win('B');
  t.sibling(b);
  const both = save(a);
  assert.deepEqual(both.library.map(r => r.code), ['B', 'A']);
  assert.equal(both.custom.index, 1);
  assert.deepEqual(both.custom.records[0], win('B'));
  assert.deepEqual(both.custom.drafts[1].moves, ['A']);
  const restored = t.restore(both, rules).shelves[2];
  assert.equal(restored.levels[restored.index].direction, 'A');
  assert.deepEqual(Array.from(restored.moves), ['A']);
  assert.deepEqual(Array.from(restored.records[0].route), ['B', 'B']);
});

test('旧页面刷新或继续玩时不复活已移除的自制题，不把被删的回放交给下一题', () => {
  const a = fresh();
  a.mode = 2;
  a.library = [{ code: 'A', par: 2 }, { code: 'B', par: 2 }];
  a.custom.records = { 0: win('A'), 1: win('B') };
  const t = tab(a), save = t.connect(t.saves.shelves(d => t.restore(d, rules), pack));
  const b = fresh();
  b.library = [{ code: 'B', par: 2 }];
  b.custom.records[0] = win('B');
  t.sibling(b);
  a.custom.moves = ['A'];
  const next = save(a);
  assert.equal(next.mode, 0);
  assert.deepEqual(next.library, b.library);
  assert.deepEqual(next.custom.records, b.custom.records);
  assert.deepEqual(next.custom.moves, []);
  a.mode = 0;
  a.records[0] = win('up');
  assert.deepEqual(save(a).library, b.library);
});

test('星级和最短回放独立保留，节水、双箱和盲走各自保留对应路线', () => {
  const extended = d => ({ library: [], shelves: [d, d.extra, d.custom] });
  const a = fresh(), b = fresh(), t = tab(a);
  const save = t.connect(t.saves.shelves(extended, pack));
  a.records[0] = { ...win('up', 2), reserve: 2, profit: 40, profitRoute: ['walk'], doubleBest: 8, doubleRoute: ['two'] };
  b.records[0] = {
    stars: 3, best: 3, route: ['a', 'b', 'c'], waterRoute: ['eco'], reserve: 5,
    doubleBest: 10, doubleRoute: ['old'], profit: 15, profitRoute: ['slow'], blindRoute: ['blind'],
  };
  t.sibling(b);
  const r = save(a).records[0];
  assert.deepEqual(r.route, ['up', 'up']);
  assert.equal(r.best, 2);
  assert.equal(r.stars, 3);
  assert.equal(r.reserve, 5);
  assert.deepEqual(r.waterRoute, ['eco']);
  assert.equal(r.profit, 40);
  assert.deepEqual(r.profitRoute, ['walk']);
  assert.equal(r.doubleBest, 8);
  assert.deepEqual(r.doubleRoute, ['two']);
  assert.deepEqual(r.blindRoute, ['blind']);
});

test('较慢回放和旧最快成绩跨页合并后，不能把慢录像标成最佳', () => {
  const old = fresh(), other = fresh();
  const t = tab(old);
  const save = t.connect(t.saves.shelves(d => t.restore(d, rules), pack));
  other.records[0] = { best: 1, stars: 2 };
  t.sibling(other);
  old.records[0] = win('up');
  assert.deepEqual(save(old).records[0], { best: 1, stars: 3 });
});

for (const limit of [160, 400]) {
  test('跨页保留主线、进阶与题号星级，并尊重重开和草稿上限 ' + limit, () => {
    const first = { code: -1, stars: {}, progress: { 'm.1': { actions: ['undo'] } } };
    const t = tab(first), save = t.connect(t.saves.series(limit));
    const advanced = limit === 400 ? 'xm.0' : 'v.0';
    const progress = { ...first.progress };
    for (let i = 0; i < limit; i++) progress[String(i).padStart(3, '0') + '.0'] = { actions: [i] };
    t.sibling({ stars: { 'm.0': 3, '007.3': 2, invalid: 3, '009.2': 4 }, progress, replies: { 'm.0': 3 } });
    const both = save({
      code: 7,
      stars: { 'm.0': 1, [advanced]: 3 },
      progress: { [advanced]: { actions: ['play'] } },
      replies: {},
    });
    assert.deepEqual(both.stars, { 'm.0': 3, '007.3': 2, [advanced]: 3 });
    assert.equal(both.progress['m.1'], undefined);
    assert.equal(Object.keys(both.progress).length, limit);
    assert.deepEqual(both.progress[advanced], { actions: ['play'] });
    assert.equal(both.replies['m.0'], 3);
  });
}

test('五题连胜与椅子案件各用独立进度，保留不同题号和已结案的组合', () => {
  const t = tab({}), save = t.connect(t.saves.runs());
  t.sibling({ 7: 5, r7: { actions: ['ok'], index: 3, losses: 1 } });
  const both = save({ 7: 2, 9: 4, active: 9, r9: { actions: [], index: 4, losses: 0 } });
  assert.equal(both[7], 5);
  assert.equal(both[9], 4);
  assert.equal(both.r7.index, 3);
  assert.equal(both.active, 9);
  const k = tab({}), write = k.connect(k.saves.hearings());
  k.sibling({ 'v.0': { secret: 0, closed: 1 } });
  assert.deepEqual(write({ 'v.0': { secret: 1, closed: 2 } }), { 'v.0': { secret: 1, closed: 3 } });
});

test('重审曾结案的组合，错误掩码不算全收集，也不清空别的题', () => {
  const t = tab({});
  const cases = t.saves.readHearings({
    'v.0': { secret: 1, closed: -1 },
    'v.1': { secret: 8, closed: 3 },
    'v.2': { secret: 0, closed: 1 },
    'v.3': { secret: false, closed: 'bad' },
  });
  assert.deepEqual(JSON.parse(JSON.stringify(cases)), {
    'v.0': { secret: 1, closed: 0 }, 'v.1': { closed: 3 }, 'v.2': { secret: 0, closed: 1 },
  });
  const save = t.connect(t.saves.hearings());
  t.sibling({ 'v.0': { secret: 1, closed: -1 } });
  assert.equal(save({ 'v.0': { secret: 2, closed: 4 } })['v.0'].closed, 4);
});

test('试玩只写内存，储存接口不读取普通存档', () => {
  const storage = {};
  const t = tab({}, { BooplandFeed: { storage } });
  assert.equal(t.saves.shelves(d => t.restore(d, rules), pack), storage);
  assert.equal(t.saves.series(400), storage);
  assert.equal(t.saves.runs(), storage);
  assert.equal(t.saves.hearings(), storage);
});

test('25 款按正确顺序载入脚本，启动计数包含存档依赖', () => {
  const games = [408, 414, 419, 421, 422, 423, 424, 437, 441, 445, 450, 457, 461, 464, 470, 473, 474, 480, 481, 486, 489, 490, 494, 499, 500];
  const users = Array.from(registry.GAME_LIST, (game, i) => read(game.path).includes('puzzle-shelves.js') ? i + 1 : null);
  assert.deepEqual(users.filter(Boolean), games);
  for (const id of games) {
    const html = read(path.join(getGame(id), 'index.html'));
    const names = [...html.matchAll(/<script[^>]+src="([^"?]+)/g)].map(m => path.basename(m[1]));
    assert.equal(names.length - 2, Number(html.match(/data-scripts="(\d+)"/)[1]), String(id));
    assert.ok(names.indexOf('game-progress.js') >= 0);
    assert.ok(names.indexOf('game-progress.js') < names.indexOf('puzzle-shelves.js'));
    assert.ok(names.indexOf('puzzle-shelves.js') < names.indexOf('game.js'));
  }
});

