'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');

// Load the storage functions with the production authorization guard but without
// the renderer. A second browser tab is represented by another writer to raw.
function open(group, start, feed = false) {
  const [file, begin, end] = {
    joy: ['joy-play/play.js', 'function mergeArcade', 'let data ='],
    soft: ['soft-play/play.js', 'function mergeCollection', 'function save()'],
    folio: ['folio/stage.js', 'function cleanGrades', 'let data ='],
  }[group];
  const source = read('assets/' + file);
  const part = source.slice(source.indexOf(begin), source.indexOf(end, source.indexOf(begin)));
  let raw = JSON.stringify(start), press = () => {};
  const storage = {
    getItem() { return raw; },
    setItem(key, text) { raw = text; },
  };
  const window = {
    addEventListener(type, listener) {
      if (type === 'pointerdown') press = () => listener({ type, target: {} });
    },
  };
  const BooplandFeed = feed ? { storage: new Map() } : undefined;
  window.BooplandFeed = BooplandFeed;
  const context = vm.createContext({
    window, localStorage: storage, BooplandFeed,
    config: { legacyGold: () => 90 }, today: () => 20261229,
    max: Math.max, G: { count: 12 },
  });
  vm.runInContext(read('assets/game-progress.js'), context);
  context.BooplandProgress = window.BooplandProgress;
  const progress = vm.runInContext(part + '\nprogress', context);
  if (feed) return progress === BooplandFeed.storage;
  progress.getItem('game');
  return {
    another(value) { raw = JSON.stringify(value); },
    write(value, action = true) {
      if (action) press();
      progress.setItem('game', JSON.stringify(value));
      return JSON.parse(raw);
    },
  };
}

test('Arcade keeps earlier gold, daily scores and both sets of stage records', () => {
  const mine = { records: [0, 350, 0], inherited: [false, false, false], dailyRecord: { day: 20261228, score: 999 } };
  const other = { records: [111, 200, 20], dailyRecord: { day: 20261229, score: 120 } };
  const tab = open('joy', mine);
  tab.another(other);
  assert.deepEqual(tab.write(mine, false), other);
  mine.level = 4;
  let both = tab.write(mine);
  assert.deepEqual(both.records, [111, 350, 20]);
  assert.deepEqual(both.inherited, [true, true, false]);
  assert.deepEqual(both.dailyRecord, other.dailyRecord);
  mine.dailyRecord = { day: 20261229, score: 95 };
  assert.equal(tab.write(mine).dailyRecord.score, 120);
  mine.dailyRecord.score = 145;
  assert.equal(tab.write(mine).dailyRecord.score, 145);
});

test('A restart keeps independent discoveries and the other high score', () => {
  const mine = { state: { score: 10 }, collection: 4, record: 20 };
  const tab = open('soft', mine);
  tab.another({ state: { score: 38 }, collection: 12, record: 38 });
  mine.state = { score: 0 };
  mine.collection |= 2;
  assert.deepEqual(tab.write(mine), { state: { score: 0 }, collection: 14, record: 38 });
  mine.record = 56;
  assert.equal(tab.write(mine).record, 56);
});

test('Folio keeps the other stage path and rejects malformed grades', () => {
  const mine = { level: 0, grades: { 0: 1 } };
  const tab = open('folio', mine);
  tab.another({ level: 1, grades: { 1: 3, 2: -1, 3: 800, 4: '1', 12: 2 }, paths: { 1: [[2, 1]] } });
  mine.grades[0] = 3;
  mine.paths = { 0: [[1, 2]] };
  const both = tab.write(mine);
  assert.deepEqual(both.grades, { 0: 3, 1: 3 });
  assert.deepEqual(both.paths, { 0: [[1, 2]], 1: [[2, 1]] });
  mine.level = 1;
  mine.grades[1] = 1;
  assert.deepEqual(tab.write(mine).grades, both.grades);
});

test('A storyboard save keeps clips from the other tab once and respects the album limit', () => {
  const clip = x => Array.from({ length: 2 }, () => Array.from({ length: 5 }, () => [x, 100, 0.5]));
  const mine = { grades: {}, clip: clip(1), reel: [clip(1)] };
  const tab = open('folio', mine);
  tab.another({ grades: {}, clip: clip(9), reel: Array.from({ length: 8 }, (_, i) => clip(9 - i)) });
  mine.level = 1;
  assert.deepEqual(tab.write(mine).clip, clip(9));
  mine.clip = clip(10);
  const latest = tab.write(mine);
  assert.deepEqual(latest.reel, Array.from({ length: 8 }, (_, i) => clip(10 - i)));
  mine.level = 2;
  assert.deepEqual(tab.write(mine).reel, latest.reel);
});

test('Feed uses in-memory storage in each of the three runtimes', () => {
  for (const name of ['joy', 'soft', 'folio']) assert.equal(open(name, {}, true), true);
});

