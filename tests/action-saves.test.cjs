'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const registry = {};
vm.runInNewContext(read('gamelist.js'), { window: registry });
const games = registry.GAME_LIST;
const report = read('assets/action-report.js');
const numbers = [
  407, 410, 411, 413, 415, 416, 417, 418, 438, 440, 443, 449, 456, 458, 459, 462, 465,
  468, 469, 479, 482, 487, 491, 492, 497, 501, 503,
];

function memory() {
  const data = new Map();
  return {
    data,
    getItem(k) {
      if (this.blocked) throw Error('Access denied');
      return data.get(k) ?? null;
    },
    setItem(k, v) {
      if (this.full) throw Error('Quota reached');
      data.set(k, v);
    },
    removeItem(k) {
      data.delete(k);
    },
  };
}

// Run each game's actual registration, including its own replay shape and stage limits.
function tab(n, storage = memory(), feed = null) {
  const dir = path.dirname(games[n - 1].path);
  const source = read(path.join(dir, 'game.js'));
  const ID = path.basename(dir);
  const key = ID + '.v1';
  const number = (name) => +source.match(new RegExp(name + ' = ([0-9]+)'))?.[1];
  const stages = number('stages'), free = stages + number('cards');
  const lastSlot = n === 468 ? 58 : 34;
  const lastQuest = free + number('tracks');
  const listeners = {};
  const window = {
    addEventListener(name, fn) { listeners[name] = fn; },
    BooplandFeed: feed && { storage: feed },
  };
  const document = { createElement: () => ({}) };
  let notified = 0;
  vm.runInNewContext(report, { window, localStorage: storage, document });
  const call = source.slice(source.indexOf('BooplandResult.openBook('), source.indexOf('  const { book'));
  const ledger = vm.runInNewContext(call.trim(), {
    window, BooplandResult: window.BooplandResult, ID, stages, free, lastSlot, lastQuest,
    refreshRecord() { notified++; },
  });
  return {
    ...ledger, key, listeners, stages, free, last: lastQuest || (stages === 24 ? lastSlot : free),
    saved: () => JSON.parse(storage.getItem(key)),
    notify: () => listeners.storage({ key }), count: () => notified,
  };
}

test('动作选关与成绩接口只供这批游戏使用，保留原结算接口和脚本顺序', () => {
  const consumers = [];
  for (const [i, row] of games.entries()) {
    const html = read(row.path);
    if (!html.includes('assets/action-report.js')) continue;
    consumers.push(i + 1);
    assert(html.indexOf('assets/action-report.js') < html.lastIndexOf('game.js'));
  }
  assert.deepEqual(consumers, numbers);
  const window = {};
  vm.runInNewContext(report, { window });
  for (const method of ['goal', 'show', 'openBook']) {
    assert.equal(typeof window.BooplandResult[method], 'function');
  }
});

for (const n of numbers) {
  test(n + ' 两个页面交替过关，杯赛保留主线位置，末关和旧档中完好的列独立恢复', () => {
    const storage = memory();
    const a = tab(n, storage), b = tab(n, storage);
    a.book.level = 2;
    a.book.best[1] = 175;
    a.book.medals[1] = 3;
    assert(a.save(true));
    b.book.best[b.last] = 125;
    b.book.medals[b.last] = 2;
    b.book.best[1] = 210;
    b.book.medals[1] = 1;
    assert(b.save(false));
    a.notify();
    assert.equal(a.book.level, 2);
    assert.equal(a.book.best[1], 210);
    assert.equal(a.book.medals[1], 3);
    assert.equal(a.book.best[a.last], 125);
    const record = a.saved();
    delete record.level;
    record.best[0] = {};
    record.medals[0] = 4;
    record.medals[a.last + 1] = 3;
    record.best[a.last + 1] = 3333;
    storage.setItem(b.key, JSON.stringify(record));
    const restored = tab(n, storage);
    assert.equal(restored.book.level, 0);
    assert.equal(restored.book.best[1], 210);
    assert.equal(restored.book.medals[a.last], 2);
    assert(!restored.book.medals[0] && !restored.book.best[0]);
    assert(!restored.book.medals[a.last + 1] && !restored.book.best[a.last + 1]);
    storage.setItem(a.key, JSON.stringify({ best: record.best }));
    assert.equal(tab(n, storage).book.best[a.last], 125);
    storage.setItem(a.key, JSON.stringify({ medals: record.medals }));
    assert.equal(tab(n, storage).book.medals[1], 3);
  });
}

test('读取被禁时保留原档，能够再次写入后合并内存里的新胜局', () => {
  const storage = memory(), legacy = { level: 6, best: [3000], medals: [3], version: 'old' };
  const k = tab(407, storage).key;
  storage.setItem(k, JSON.stringify(legacy));
  storage.blocked = true;
  const a = tab(407, storage);
  assert.equal(a.persistent, false);
  a.book.best[1] = 1234;
  assert.equal(a.save(true), false);
  assert.equal(storage.data.get(k), JSON.stringify(legacy));
  storage.blocked = false;
  storage.full = true;
  assert.equal(a.save(false), false);
  storage.full = false;
  assert(a.save(false));
  assert.deepEqual(a.saved().best, [3000, 1234]);
  assert.equal(a.saved().level, 6);
  assert.equal(a.saved().version, 'old');
  for (const bad of ['false', '[]', '"text"', '{', 'null']) {
    storage.setItem(k, bad);
    const recovered = tab(407, storage);
    recovered.book.best[0] = 942;
    assert(recovered.save(true));
    assert.deepEqual(recovered.saved().best, [942]);
  }
});

test('试玩内容、连赛和成绩只写入试玩存储，不接收普通关事件', () => {
  const real = memory(), feed = memory();
  const a = tab(469, real), trial = tab(469, real, feed);
  a.book.best[0] = 1000;
  a.save(true);
  trial.refresh();
  assert.equal(trial.book.best.length, 0);
  trial.book.best[0] = 1350;
  trial.save(true);
  assert.equal(a.saved().best[0], 1000);
  assert.equal(JSON.parse(feed.getItem(a.key)).best[0], 1350);
  assert(trial.track('series')('demo'));
  assert.equal(real.getItem('series'), null);
  assert.equal(feed.getItem('series'), 'demo');
  assert.equal(trial.listeners.storage, undefined);
});

test('回放与对应成绩同时更新，单个坏片段不污染相邻关卡', () => {
  for (const [n, trace] of [
    [407, [[307, true], null, [329, false]]], [416, [1, -1, null]],
    [443, [[270, 5], [320, 30]]], [456, [0, 11, 22]],
  ]) {
    const storage = memory(), a = tab(n, storage);
    storage.setItem(a.key, JSON.stringify({
      best: [100, 200], traces: [['broken', {}], trace], medals: [1, 2],
    }));
    a.notify();
    assert(!a.book.traces[0]);
    assert.equal(JSON.stringify(a.book.traces[1]), JSON.stringify(trace));
    const remote = { best: [50, 500], medals: [3, 2], traces: [trace] };
    storage.setItem(a.key, JSON.stringify(remote));
    a.refresh();
    assert(!a.book.traces[0] && !a.book.traces[1]);
    assert.equal(a.book.medals[0], 3);
    assert.equal(a.book.best[1], 500);
  }
});

test('另一个页面通关后就地更新按钮和进度，保留当前选择', () => {
  const storage = memory(), a = tab(479, storage), b = tab(479, storage);
  const button = {
    cells: [], querySelectorAll() { return this.cells; },
    appendChild(el) { this.cells.push(el); return el; },
  };
  const grid = { isConnected: true, querySelectorAll: () => [button] };
  const caption = { textContent: '挑战' };
  a.bindGrid(grid, caption, 19, 20);
  const stars = button.cells[0];
  assert.equal(stars.textContent, '☆☆☆');
  b.book.medals[19] = 3;
  b.book.best[19] = 987;
  b.save(false);
  a.listeners.storage({ key: 'other-game' });
  assert.equal(a.count(), 0);
  a.notify();
  assert.equal(button.cells[0], stars);
  assert.equal(stars.textContent, '★★★');
  assert.equal(button.cells[1].textContent, 987);
  assert.equal(caption.textContent, '挑战 · 1 / 1');
  b.book.best[19] = 1020;
  b.save(false);
  a.listeners.pageshow({ persisted: true });
  assert.equal(button.cells.length, 2);
  assert.equal(button.cells[1].textContent, 1020);
  grid.isConnected = false;
  a.refresh();
});

test('续局只允许更新本人读到的快照，旧页不能覆盖、清除或复活它', () => {
  for (const n of [469, 503]) {
    const storage = memory(), a = tab(n, storage), b = tab(n, storage);
    const key = 'slot';
    const stale = a.track(key);
    assert(stale('first'));
    const active = b.track(key);
    storage.full = true;
    assert.equal(active('next'), false);
    storage.full = false;
    assert(active('next'));
    assert.equal(stale('older'), false);
    assert.equal(stale(null), false);
    assert.equal(storage.getItem(key), 'next');
    const beforeDelete = a.track(key);
    assert(active(null));
    assert.equal(beforeDelete('older'), false);
    assert.equal(storage.getItem(key), null);
    storage.blocked = true;
    const denied = a.track(key);
    storage.blocked = false;
    assert.equal(denied('older'), false);
  }
});

test('山谷射击读取失效时本局分数不覆盖旧纪录，恢复后重新比较并补写更高分', () => {
  const raw = read('games/valley-shot/game.js');
  const range = require('../games/valley-shot/range.js');
  const best = 'valley-shot-best';
  function play(db) {
    const ui = {};
    const ctx = {
      R: range, window: { BooplandStorage: db }, audio: { hit() {} },
      $: (id) => ui[id] ??= {}, feedback() {}, stats() {},
    };
    const part = (from, to) => {
      const i = raw.indexOf(from), j = raw.indexOf(to, i + 1);
      assert(i > 0 && j > i);
      return raw.slice(i, j);
    };
    return vm.runInNewContext(
      part('const keys=', 'let timeStamp=') +
      part('function syncBest()', "addEventListener('storage'") +
      part('function resolve(s)', 'function adjust(') +
      '(shot) => {resolve(shot);return {score,best}}', ctx);
  }
  const shot = () => ({ hit: true, bull: true, target: { d: 500, id: 1 } });
  const db = memory();
  db.setItem(best, '2500');
  db.blocked = true;
  const active = play(db);
  assert(active(shot()).score < 2500);
  assert.equal(db.data.get(best), '2500');
  db.blocked = false;
  assert.equal(active({ hit: false }).best, 2500);
  assert.equal(db.getItem(best), '2500');
  db.data.clear();
  db.full = true;
  const another = play(db);
  const gained = another(shot()).score;
  assert(gained > 0 && db.getItem(best) === null);
  db.full = false;
  assert.equal(another({ hit: false }).score, gained);
  assert.equal(Number(db.getItem(best)), gained);
});

test('合并时若有更新的成绩写入，拒绝发布过时快照，下次保存继续合并', () => {
  const storage = memory();
  const key = 'bread-brake.v1';
  const calls = [];
  storage.setItem(key, JSON.stringify({ best: [920], level: 3 }));
  storage.replaceItem = function (slot, expected, data) {
    calls.push(expected);
    if (calls.length === 1) this.setItem(slot, JSON.stringify({ best: [960], level: 4 }));
    if (this.getItem(slot) !== expected) throw Error('Concurrent play');
    this.setItem(slot, data);
  };
  const a = tab(407, storage);
  a.book.best[1] = 820;
  assert.equal(a.save(false), false);
  assert.deepEqual(a.saved().best, [960]);
  assert(a.save(false));
  assert.deepEqual(a.saved().best, [960, 820]);
  assert.equal(a.saved().level, 4);
  assert.equal(calls.length, 2);
});
