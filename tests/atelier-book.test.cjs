'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const window = {};
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
vm.runInNewContext(read('assets/atelier-book.js'), { window });
const load = (slug, data) => JSON.parse(JSON.stringify(window.BooplandAtelierBook(data, {
  slug, count: 12, extraCount: 8, colors: 5,
})));

const artwork = {
  'twin-cut': { x: [240, 231], n: 1, eyes: [[142, 211], [338, 211]], sleep: [false, false] },
  'foam-kitten': { pen: false, lines: [[true, [[180, 220, 12]]]], used: 0 },
  'sketch-fish': { fins: [null, [[280, 170], [325, 150], [288, 218]]], last: 1 },
  'gilded-flowers': { tiles: [6, 7, 1, 9, 8, 4, 2, 3, 5], gilt: false },
  'curl-salon': { locks: [300, 260, 210, 202, 210, 240, 300], acc: 0, plaits: [[2, 0], []] },
  'thirty-winters': { photos: [1, 0, 3, 2], tips: 0 },
  'nest-test': { arms: [[0, 2, 20]], ties: [], pad: [false, false], drain: false },
};

for (const [slug, S] of Object.entries(artwork)) {
  const page = { level: 1, free: false, special: false, S, paletteIndex: 2 };
  test(slug + ' · 异常星数和单张坏作品不影响草稿及其他收藏', () => {
    const data = {
      level: 1, stars: { 0: 9, 1: 2, 2: -1, 4: 3, 5: 0, 6: 1.5, 7: '2', 12: 2 },
      extra: { 0: 3, 1: 4, 8: 1 }, draft: page,
      folders: { main: page, extra: page, free: { ...page, S: null } },
      list: [false, { ...page, S: {} }, page, { ...page, paletteIndex: -1 }],
    };
    const saved = load(slug, data);
    assert.deepEqual(saved.stars, { 1: 2, 4: 3 });
    assert.deepEqual(saved.extra, { 0: 3 });
    assert.deepEqual(saved.draft, page);
    assert.deepEqual(saved.list, [page]);
    assert.deepEqual(saved.folders, { main: page });
    assert.deepEqual(load(slug, saved), saved);
  });

  test(slug + ' · 旧存档没有支线字段时仍能恢复，坏草稿不覆盖相册', () => {
    const old = { ...page };
    delete old.special;
    const saved = load(slug, { draft: { ...page, level: null }, list: [old], stars: { 1: 2 } });
    assert.equal(saved.draft, null);
    assert.deepEqual(saved.list, [old]);
    assert.equal(saved.stars[1], 2);
    for (const value of [null, true, 55, 'broken', { list: {}, folders: 1 }]) {
      assert.deepEqual(load(slug, value), {
        level: 0, stars: {}, extra: {}, draft: null, list: [], folders: {},
      });
    }
  });
}

test('每日精选独立恢复，不能混入另一款游戏的草稿', () => {
  const page = { level: 1, free: true, paletteIndex: 0, S: artwork['foam-kitten'] };
  const data = { day: 'Tue Sep 01 2026', picks: [null, { ...page, S: { lines: [1] } }, page] };
  assert.deepEqual(load('foam-kitten', data).picks, [page]);
  assert.deepEqual(load('sketch-fish', { list: [page] }).list, []);
});

test('剪纸印章可以仅点按，也可以拖动调整角度和大小', () => {
  const page = {
    level: 0, free: true, paletteIndex: 0,
    S: { ...artwork['twin-cut'], marks: [[140, 327, 0], [100, 144, 1, 0.64, 1.45]] },
  };
  const invalid = { ...page, S: { ...page.S, marks: [[140, 327, 4, 0, 0]] } };
  const book = load('twin-cut', { draft: page, list: [invalid, page] });
  assert.deepEqual(book.draft, page);
  assert.deepEqual(book.list, [page]);
});

function sessions(data, quota = Infinity, slug = 'twin-cut') {
  let current = JSON.stringify(data);
  const storage = {
    getItem: () => current,
    setItem(key, value) {
      assert.equal(key, 'album');
      if (value.length > quota) throw new Error('quota');
      current = value;
    },
  };
  const open = () => window.BooplandAtelierSession({
    slug, count: 12, extraCount: 8, colors: 5,
    storage: () => storage, key: 'album',
  });
  return { open, read: () => JSON.parse(current) };
}
const drawing = (level, paletteIndex, special = false) => ({
  level, paletteIndex, S: artwork['twin-cut'], free: false, special,
});

test('当前页或旁页写到一半时只恢复本页最后一笔，保留不同调色板', () => {
  const page = drawing(0, 1), extra = drawing(1, 3, true);
  const old = { ...page.S, sleep: [true, false] };
  const broken = { draft: { ...extra, S: null }, trail: [[old, 0], [extra.S, 3]], redo: [[old, 4]] };
  const data = load('twin-cut', {
    draft: { ...page, S: {} }, stars: { 0: 3 },
    trail: [[old, 0], [page.S, 2], [page.S, 1], [page.S, 1], [null, 0]],
    redo: [[old, 4]], pages: { 'extra:1': broken, 'main:1': broken },
  });
  assert.deepEqual(data.draft, page);
  assert.deepEqual(data.trail, [[old, 0], [page.S, 2]]);
  assert.deepEqual(data.redo, []);
  assert.deepEqual(data.stars, { 0: 3 });
  assert.deepEqual(data.pages, { 'extra:1': { draft: extra, trail: [[old, 0]], redo: [] } });
  assert.deepEqual(load('twin-cut', data), data);
});

test('撤销和重做跳过重复的当前画面，较早的同一画面仍可返回', () => {
  const page = drawing(2, 3), row = [page.S, 3], other = [page.S, 1];
  const data = load('twin-cut', {
    draft: page, trail: [row, other, other, row], redo: [other, row, row],
  });
  assert.deepEqual(data.trail, [row, other]);
  assert.deepEqual(data.redo, [other]);
  const wrong = load('twin-cut', { draft: { ...page, free: 'yes' }, trail: [row] });
  assert.equal(wrong.draft, null);
});

test('三个旧草稿夹迁入独立关卡，主线和支线同一编号互不覆盖', () => {
  const first = drawing(0, 2), second = drawing(1, 4), extra = drawing(0, 1, true);
  const free = { ...first, free: true };
  const disk = sessions({ draft: second, folders: { main: first, free, extra } });
  const a = disk.open();
  a.save(second, [[first.S, 0]], [[first.S, 3]]);
  const b = disk.open();
  assert.equal(b.page(0, false, false).draft.paletteIndex, 2);
  assert.equal(b.page(0, true, false).draft.paletteIndex, 1);
  assert.equal(b.page(7, false, true).draft.free, true);
  assert.equal(b.page(1, false, false).trail[0][1], 0);
  assert.equal(b.page(1, false, false).redo[0][1], 3);
  b.save(first, [], []);
  assert.deepEqual(disk.read().pages['main:1'].draft, second);
});

test('旧标签页离开不会冲掉新收藏，主动编辑其他关时合并星级和作品', () => {
  const x = drawing(1, 1), y = drawing(2, 2);
  const disk = sessions({ draft: x, stars: { 1: 1 } });
  const a = disk.open(), b = disk.open();
  a.book.stars[1] = 3;
  a.book.list.push(x);
  a.save(x, [], []);
  b.save(y, [], [], true);
  assert.deepEqual(disk.read().draft, x);
  b.book.list.push(y);
  b.book.stars[2] = 2;
  b.save(y, [], []);
  const both = disk.read();
  assert.deepEqual(both.draft, y);
  assert.deepEqual(both.pages['main:1'].draft, x);
  assert.deepEqual(both.stars, { 1: 3, 2: 2 });
  assert.deepEqual(both.list, [y, x]);
});

test('存储空间紧张时优先保存作品，当前页面仍可撤销', () => {
  const first = drawing(0, 2);
  const disk = sessions({}, 650);
  const a = disk.open();
  const history = Array.from({ length: 24 }, () => [first.S, 0]);
  assert.equal(a.save(first, history, history), true);
  assert.deepEqual(disk.read().draft, first);
  assert.equal(disk.read().trail, undefined);
  assert.equal(a.page(0, false, false).trail.length, 18);
  const blocked = sessions({}, 1).open();
  assert.equal(blocked.save(first, history, []), false);
  assert.equal(blocked.page(0, false, false).draft, first);
});

test('舍弃错页和损坏的撤销内容，不丢失其他草稿', () => {
  const first = drawing(0, 2), other = drawing(1, 3, true);
  const mixed = [null, [[], 2], [first.S, 5], [first.S, 1]];
  const disk = sessions({
    draft: first, trail: mixed,
    pages: { 'main:1': { draft: other }, 'extra:1': { draft: other, redo: mixed } },
  });
  const a = disk.open();
  assert.equal(a.page(1, false, false), undefined);
  assert.equal(a.page(1, true, false).redo.length, 1);
  assert.equal(a.page(0, false, false).trail.length, 1);
});

test('自由创作保留底板号，旧版两项撤销记录仍然可用', () => {
  const tile = artwork['gilded-flowers'];
  const small = { level: 0, paletteIndex: 0, free: true, special: false, S: tile };
  const large = { ...tile, tiles: Array.from({ length: 16 }, (_, i) => i) };
  const book = window.BooplandAtelierBook({
    draft: small,
    trail: [[tile, 0], [large, 1, 12], [large, 1, 0], [tile, 1, 50]],
    redo: [[tile, 2, 4], [large, 3, 12]],
  }, { slug: 'gilded-flowers', count: 36, extraCount: 18, colors: 5 });
  const plain = JSON.parse(JSON.stringify(book));
  assert.deepEqual(plain.trail, [[tile, 0], [large, 1, 12]]);
  assert.deepEqual(plain.redo, [[tile, 2, 4], [large, 3, 12]]);
});

test('今日四杯在两个标签页按作品合并，选满替换最早的一杯，跨日从空白开始', () => {
  const cups = Array.from({ length: 6 }, (_, level) => ({
    level, paletteIndex: 0, free: false, special: false, S: artwork['foam-kitten'],
  }));
  const disk = sessions({ draft: cups[0], list: cups }, Infinity, 'foam-kitten');
  const a = disk.open(), b = disk.open();
  const levels = () => disk.read().picks.map(p => p.level);
  a.choose(cups[0], true, 'day 1');
  b.choose(cups[1], true, 'day 1');
  a.choose(cups[1], true, 'day 1');
  assert.deepEqual(levels(), [1, 0]);
  b.choose(cups[2], true, 'day 1');
  a.choose(cups[0], false, 'day 1');
  assert.deepEqual(levels(), [2, 1]);
  for (const i of [3, 4, 5]) (i % 2 ? a : b).choose(cups[i], true, 'day 1');
  assert.deepEqual(levels(), [5, 4, 3, 2]);
  b.choose(cups[1], true, 'day 2');
  assert.deepEqual(levels(), [1]);
  assert.equal(disk.open().book.day, 'day 2');
});

test('选杯与页面离开都不能把另一页的新笔画和撤销记录换成旧草稿', () => {
  const cup = { ...drawing(0, 0), S: artwork['foam-kitten'] };
  const newer = { ...cup, S: { ...cup.S, used: 42 } };
  const disk = sessions({ draft: cup, list: [cup] }, Infinity, 'foam-kitten');
  const a = disk.open(), b = disk.open();
  a.save(newer, [[cup.S, 0]], []);
  assert.ok(b.choose(cup, true, 'today'));
  b.save(cup, [], [], true);
  assert.deepEqual(disk.read().draft, newer);
  assert.deepEqual(disk.read().trail, [[cup.S, 0]]);
  assert.deepEqual(disk.read().picks, [cup]);
});
