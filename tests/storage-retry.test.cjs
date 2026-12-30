'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const registry = {};
vm.runInNewContext(source('gamelist.js'), { window: registry });
const title = n => registry.GAME_LIST[n - 1].title;
function read(n, file = 'game.js') {
  const dir = path.dirname(registry.GAME_LIST[n - 1].path);
  return source(path.join(dir, file)).replaceAll('\r', '');
}
function extract(src, first, next) {
  const a = src.indexOf(first), b = src.indexOf(next, a + 1);
  assert(a >= 0 && b > a, first + ' ... ' + next);
  return src.slice(a, b);
}

function device() {
  const data = new Map();
  let writes = 0;
  return {
    data, full: true, writes: () => writes,
    setItem(k, value) {
      writes++;
      if (this.full) throw Error('Quota exceeded');
      data.set(k, value);
    },
    getItem(k) {
      if (this.blocked) throw Error('Unavailable');
      return data.get(k) ?? null;
    },
  };
}

for (const [n, file, next, state] of [
  [233, 'game.js', 'let timer;', { s: { day: 2 }, readonly: false }],
  [239, 'game.js', 'function replay()', { db: { active: 3 }, available: true, f: null }],
  [243, 'play.js', 'function record()', { saveData: { paths: {} }, keep: true }],
  [301, 'game.js', 'let run,', { book: { index: 5 } }],
  [303, 'shop.js', 'let run,', { state: { level: 3 } }],
  [323, 'game.js', 'let g,', { current: 2, rounds: [], series: [], inSeries: false, wins: 2, perfect: 1 }],
  [329, 'game.js', 'function listen()', { data: { runs: [], iceRuns: [] }, idx: 5, path: '001' }],
]) {
  test((title(n) || n) + ' · 写满后仍可继续游玩，下一次操作重试并撤下失败提示', () => {
    const storage = device(), key = 'game', node = {};
    const context = vm.createContext({
      ...state, sessionOnly: false, performance: { now: () => 3500 }, lastSave: 0,
      toast() {}, t: s => s, $: () => node, window: {}, notice: null, tip() {}, checksum: s => s.length,
      KEY: key, storageKey: key, padKey: key, key, localStorage: storage, tabSave: storage, localProgress: storage,
    });
    const name = n === 243 ? 'persist' : 'save';
    const src = read(n, file);
    const code = (n === 329 ? extract(src, 'const runs=', 'const maps=') : '') +
      extract(src, 'function ' + name + '(', next);
    const save = vm.runInContext(code + '\n' + name, context);
    const status = () => n === 233 ? !context.readonly : n === 239 ? context.available :
      n === 243 ? context.keep : !context.sessionOnly;
    save();
    assert.equal(storage.writes(), 1);
    assert.equal(storage.data.size, 0);
    assert.equal(status(), false);
    storage.full = false;
    save();
    assert(storage.writes() >= 2);
    assert(storage.data.has(key));
    assert.equal(status(), true);
    if (n === 233) assert.equal(storage.data.get(key), storage.data.get(key + '.copy'));
    if (n === 239) assert.equal(context.notice, null);
    if (n === 243) assert.notEqual(node.textContent, 'temp');
    if (n === 329) {
      context.data.ice = true;
      context.path = '303';
      save();
      const saved = JSON.parse(storage.data.get(key));
      assert.equal(saved.runs[5], '001');
      assert.equal(saved.iceRuns[5], '303');
    }
  });
}

test('折纸军团 · 初读失败，恢复后只接管空白存档', () => {
  const src = read(339);
  for (const prior of [null, '{"chapter":7}']) {
    const storage = device();
    storage.blocked = true;
    storage.full = false;
    if (prior) storage.data.set('battle', prior);
    const context = vm.createContext({
      localStorage: storage, window: {}, feed: undefined, r: null, E: { run: () => ({ level: 1 }) },
      muted: false, expert: false, savable: true, speed: 1, start: 0, key: 'battle', load() {},
    });
    const code = extract(src, 'let previous=', ';') + ';\n' +
      extract(src, 'const storage=', '// Sound effects');
    const save = vm.runInContext(code + '\nsave', context);
    save();
    assert.equal(storage.writes(), 0);
    storage.blocked = false;
    save();
    if (prior) assert.equal(storage.getItem('battle'), prior);
    else assert.equal(JSON.parse(storage.getItem('battle')).r.level, 1);
  }
});
test('相册加载受限时不影响挑战，二者实际写入后各自清除警告', () => {
  const source = read(236), disk = device(), unsaved = new Set();
  const context = vm.createContext({
    window: { BooplandStorage: disk }, key: 'levels', albumKey: 'album', unsaved,
    localProgress: disk, damaged: false,
  });
  const { read: get, store, syncAlbum } = vm.runInContext(
    extract(source, 'function read(k,fallback)', 'const data=read(key') +
    extract(source, 'const album=[]', '\n  syncAlbum();') + '\n({ read, store, syncAlbum })', context);
  disk.blocked = true;
  assert.equal(get('levels', 7), 7);
  syncAlbum();
  assert.deepEqual([...unsaved], ['levels','album']);
  disk.blocked = disk.full = false;
  assert(store('levels', { score: 42 }));
  assert.deepEqual([...unsaved], ['album']);
  syncAlbum();
  assert.equal(unsaved.size, 0);
  disk.full = true;
  assert.equal(store('album', []), false);
  assert(unsaved.has('album'));
  disk.full = false;
  assert(store('album', []));
  assert.equal(unsaved.size, 0);
  assert.equal(disk.getItem('levels'), '{"score":42}');
});

test('两册交替存档时，另一册保存成功不能掩盖本册的写入失败', () => {
  const disk = device(), unsavedBooks = new Set();
  const classic = { id: 'classic', storage: disk }, voyages = { id: 'voyages', storage: disk };
  const save = vm.runInNewContext(extract(read(302),'function save(book)', 'function persist()') + '\nsave',
    { voyages, active: classic, unsavedBooks });
  save(classic);
  disk.full = false;
  save(voyages);
  assert.deepEqual([...unsavedBooks], ['classic']);
  save(classic);
  assert.equal(unsavedBooks.size, 0);
});

test('弹珠竞速的赛道、录像和历史最佳分别恢复写入', () => {
  const disk = device(), unsaved = new Set();
  const store = vm.runInNewContext(extract(read(318), 'function store(key,value)', 'function readTrace(') + '\nstore',
    { window: { BooplandStorage: disk }, storageKey: 'race.', unsaved });
  store('track', 4);
  store('best.4', { tick: 20 });
  disk.full = false;
  store('track', 4);
  store('race', { tick: 2 });
  assert.deepEqual([...unsaved], ['best.4']);
  store('best.4', { tick: 19 });
  assert.equal(unsaved.size, 0);
});

test('弹珠工坊的未保存模型仍然可以读回，最后一项重试成功后才撤下提示', () => {
  const disk = device(), context = vm.createContext({ window: { BooplandStorage: disk }, key: 'works.', total: 32 });
  const { load, save, ready } = vm.runInContext(extract(read(341),'let canSave=true;', 'let id,b,a,delay') +
    '\n({load, save, ready:()=>canSave})', context);
  save('model0', { delay: 2 });
  save('mute', true);
  assert.equal(load('model0').delay, 2);
  disk.full = false;
  save('mute', false);
  assert(!ready());
  save('model0', { delay: 3 });
  assert(ready());
  assert.equal(load('model0').delay, 3);
});

const puzzles = [
  408,414,419,421,422,423,424,437,441,445,450,457,461,464,
  470,473,474,480,481,486,489,490,494,499,500,
];
for (const n of puzzles) {
  test(n + ' · 草稿写满后继续操作可保存，临时存档提示随写入结果更新', () => {
    const disk = device(), old = n < 465, name = old ? 'store' : 'save', moves = ['up'];
    const context = vm.createContext({
      storage: disk, saveKey: 'game', key: 'game', local: true, persist: true, id: '1', index: 1,
      mode: 0, moves, used: false, redoMoves: [], done: () => false, L: {}, S: {}, shelves: [{},{},{}],
      captureRun: () => ({ moves: [...moves] }), drafts: {}, shelfSave: shelf => shelf, library: [],
      trial: null, saveWater: false, record: { actions: moves, cursor: 1, states: [{ flips: [] }] }, progress: {},
      code: -1, advanced: false, stars: {}, lastBase: 0, lastFolio: 0, bonus: {}, replies: {},
    });
    const source = extract(read(n), 'function ' + name + '() {', '\n}') + '\n}\n' + name;
    const save = vm.runInContext(source, context);
    const ok = () => old ? context.persist : context.local;
    save();
    assert(!ok());
    assert.equal(disk.writes(), 1);
    disk.full = false;
    moves.push('down');
    context.record.cursor++;
    save();
    assert(ok());
    const file = JSON.parse(disk.getItem('game'));
    assert.deepEqual(old ? file.moves : file.progress[1].actions, ['up','down']);
  });
}
