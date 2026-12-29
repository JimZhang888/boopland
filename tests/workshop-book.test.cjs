'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const window = {};
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../assets/workshop-book.js'), 'utf8'), { window });
const copy = x => JSON.parse(JSON.stringify(x));
const draft = (level, ink, free = false) => ({ level, S: { ink }, paletteIndex: level % 5, free });
const step = ink => [{ ink }, 0];

function shelf(serial = 452, data = {}, budget = Infinity) {
  const key = 'work-' + serial;
  let raw = JSON.stringify(data);
  const db = {
    getItem(k) { assert.equal(k, key); return raw; },
    setItem(k, text) {
      assert.equal(k, key);
      if (text.length > budget) throw new Error('quota');
      raw = text;
    },
  };
  const open = () => window.BooplandWorkshopBook({
    key, count: 12, serial, story: serial === 442 || serial === 466,
    storage: () => db, valid: s => typeof s.ink === 'string',
  });
  return { db, open, read: () => JSON.parse(raw) };
}

test('工坊 · 损坏的画面回到同页上一笔，舍弃无效分支和重复帧', () => {
  const x = draft(0, 'saved'), y = draft(1, 'kept');
  const db = shelf(452, {
    draft: { ...x, S: null }, stars: { 1: 3 },
    trail: [step('saved'), step('other'), step('other'), step('saved'), step('saved'), null],
    redo: [step('lost')],
    pages: { 'main-1': { draft: { ...y, paletteIndex: -1 }, trail: [[y.S, 1]] } },
  });
  const a = db.open();
  assert.deepEqual(copy(a.book.draft), x);
  assert.deepEqual(copy(a.page(0)), { draft: x, trail: [step('saved'), step('other')], redo: [] });
  assert.deepEqual(copy(a.page(1)), { draft: y, trail: [], redo: [] });
  assert.equal(a.book.stars[1], 3);
  assert.equal(shelf(442, { draft: { ...x, free: true }, trail: [step('other')] }).open().book.draft, null);
});

test('工坊 · 旧版两个草稿夹迁移到分关页，正在编辑的一份优先', () => {
  const prior = draft(2, 'prior'), current = draft(2, 'current'), blank = draft(1, 'spare', true);
  const { open } = shelf(448, {
    folders: { main: prior, free: blank }, draft: current,
    pages: { lost: { draft: draft(3, 'newer') } },
    trail: [step('last')], redo: [step('next')],
  });
  const a = open();
  assert.deepEqual(copy(a.page(2, false)), { draft: current, trail: [step('last')], redo: [step('next')] });
  assert.deepEqual(copy(a.page(0, true).draft), blank);
  assert.equal(a.save(draft(4, 'another'), [], []), true);
  const b = open();
  assert.equal(b.page(2).draft.S.ink, 'current');
  assert.equal(b.page(3).draft.S.ink, 'newer');
  assert.equal(b.page(4).draft.S.ink, 'another');
  assert.equal(b.page(4, true).draft.S.ink, 'spare');
});

test('工坊 · 两个页面交替改动，旧页切后台时不抢回进度，星数和相册合并', () => {
  const { open, read } = shelf(442);
  const a = open(), b = open(), x = draft(0, 'moon'), y = draft(1, 'sun');
  a.book.plates = { 0: x };
  a.book.stars[0] = 3;
  a.book.list.unshift(x);
  a.save(x, [step('first')], []);
  b.book.plates = { 1: y };
  b.book.stars[0] = 1;
  b.book.stars[1] = 2;
  b.book.list.unshift(y);
  b.save(y, [], [step('last')]);
  const newer = read();
  assert.deepEqual(newer.plates, { 0: x, 1: y });
  assert.deepEqual(newer.stars, { 0: 3, 1: 2 });
  assert.deepEqual(newer.list, [y, x]);
  a.sync();
  assert.equal(a.page(1).redo[0][0].ink, 'last');
  assert.equal(a.save(x, [], [], true), true);
  assert.deepEqual(read(), newer);
  const next = draft(0, 'star');
  a.book.plates[0] = next;
  a.save(next, [step('moon')], []);
  assert.deepEqual(read().plates, { 0: next, 1: y });
  assert.equal(open().page(1).redo[0][0].ink, 'last');
});

test('工坊 · 仅接受合规的相册、历史和星数，单个坏条目不会清空其他作品', () => {
  const x = draft(0, 'kept'), free = draft(0, 'free', true), bad = draft(1, 9);
  const { open } = shelf(442, {
    stars: { 0: 3, 1: -1, 2: '2', 12: 2 }, draft: x, plates: { 0: x, 1: x, 2: bad },
    list: [null, 1, x, bad, free, { ...x, paletteIndex: 5 }, { ...x, level: 12 }, x],
    trail: [[bad.S, 1], step('valid'), [x.S, -1], [false], [], undefined, step(77)],
    pages: { bad: { draft: bad }, stray: { draft: free } },
  });
  const a = open();
  assert.deepEqual(copy(a.book.stars), { 0: 3 });
  assert.deepEqual(copy(a.book.list), [x]);
  assert.deepEqual(copy(a.book.plates), { 0: x });
  assert.deepEqual(copy(a.page(0).trail), [step('valid')]);
  assert.equal(a.page(0, true), undefined);
  assert.equal(a.page(1), undefined);
});

test('工坊 · 长笔迹为最近一次撤销保留空间，容量不足先写作品，当前页仍能撤销', () => {
  const x = draft(0, 'flower');
  const history = Array.from({ length: 62 }, (_, i) => step('step' + i));
  const roomy = shelf(455);
  roomy.open().save(x, history, [step('a'.repeat(74000))]);
  const page = roomy.open().page(0);
  assert.equal(page.trail.length, 48);
  assert.equal(page.trail[0][0].ink, 'step14');
  assert.equal(page.redo[0][0].ink.length, 74000);
  const small = shelf(455, {}, 270);
  const current = small.open();
  assert.equal(current.save(x, history, []), true);
  assert.equal(current.page(0).trail.length, 48);
  assert.deepEqual(small.read().draft, x);
  assert.equal(small.open().page(0).trail.length, 0);
  small.db.getItem = small.db.setItem = () => { throw new Error('storage disabled'); };
  assert.equal(current.save(draft(0, 'new flower'), history, []), false);
  assert.equal(current.page(0).trail.length, 48);
});

test('工坊 · 跨页合并有效锁码和见过的回信，保留新增内容', () => {
  const keys = shelf(463, { codes: ['243333', null, '333333', '111111', '123456', '343233', '243333'] });
  const a = keys.open(), b = keys.open();
  assert.deepEqual(copy(a.book.codes), ['243333', '343233']);
  a.book.codes.unshift('333342');
  a.save(draft(0, 'one'), [], []);
  b.book.codes.unshift('333324');
  b.save(draft(1, 'two'), [], []);
  assert.deepEqual(keys.read().codes, ['333324', '333342', '243333', '343233']);
  const letters = shelf(466, { traces: { 3: true, 4: 1, 18: true } });
  const x = letters.open(), y = letters.open();
  x.book.traces[7] = true;
  x.save(draft(1, 'red'), [], []);
  y.book.traces[9] = true;
  y.save(draft(3, 'green'), [], []);
  assert.deepEqual(letters.read().traces, { 3: true, 7: true, 9: true });
});
