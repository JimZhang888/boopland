'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');

function tab(db, config, feed) {
  const listeners = [];
  const host = {
    localStorage: {
      getItem: key => db.get(key) ?? null,
      setItem: (key, value) => db.set(key, value),
      removeItem: key => db.delete(key)
    },
    window: {
      BooplandFeed: feed,
      addEventListener(name, fn) { if (name === 'pointerdown') listeners.push(fn); }
    }
  };
  const context = vm.createContext(host);
  for (const name of ['game-progress', 'game-book']) {
    vm.runInContext(readFileSync(join(__dirname, '..', 'assets', name + '.js'), 'utf8'), context);
  }
  const store = host.window.BooplandBook(config);
  return {
    read: (key = 'book') => JSON.parse(store.getItem(key)),
    save: (value, key = 'book') => store.setItem(key, JSON.stringify(value)),
    remove: (key = 'book') => store.removeItem(key),
    progress: host.window.BooplandProgress,
    act: () => listeners.forEach(fn => fn({ target: {} }))
  };
}

test('two puzzle tabs retain separate histories and records across repeated saves', () => {
  const a = { values: [3], history: [], elapsedMs: 8 };
  const db = new Map([['book', JSON.stringify({ games: { 'easy-01': a }, completed: {}, cleared: [] })]]);
  const options = { pages: ['games'], sets: ['cleared'], records: { completed: 'max' } };
  const left = tab(db, options), right = tab(db, options);
  const mine = left.read(), other = right.read();
  mine.games['easy-01'].values[0] = 7;
  mine.games['easy-01'].history.push([3]);
  mine.completed['easy-01'] = 3;
  mine.cleared.push('easy-01');
  left.act(); left.save(mine);
  other.games['easy-01'].elapsedMs += 500;
  other.games['hard-12'] = { values: [1] };
  other.completed['hard-12'] = 1;
  other.cleared.push('hard-12');
  right.act(); right.save(other);
  assert.deepEqual(right.read().games['easy-01'], mine.games['easy-01']);
  other.games['hard-12'].values[0] = 2;
  right.save(other);
  assert.deepEqual(right.read().cleared, ['easy-01', 'hard-12']);
  assert.deepEqual(right.read().completed, { 'easy-01': 3, 'hard-12': 1 });
  assert.deepEqual(right.read().games['easy-01'], mine.games['easy-01']);
  assert.deepEqual(right.read().games['hard-12'].values, [2]);
  other.completed['easy-01'] = 1;
  other.games['easy-01'].values[0] = 6;
  right.act(); right.save(other);
  assert.equal(left.read().completed['easy-01'], 3);
  assert.deepEqual(left.read().games['easy-01'], other.games['easy-01']);
});

test('old pagehide cannot roll back progress or resurrect a cleared slot', () => {
  const db = new Map(), options = { records: { best: 'min' } };
  const old = tab(db, options), fresh = tab(db, options);
  old.read(); fresh.read();
  fresh.save({ best: { p05: 9 }, run: [1] });
  old.save({ best: {}, run: [] });
  assert.deepEqual(old.read(), { best: { p05: 9 }, run: [1] });
  old.act(); old.save({ best: { p05: 12 }, run: [2] });
  assert.deepEqual(fresh.read(), { best: { p05: 9 }, run: [2] });
  db.clear();
  old.save({ best: { p05: 12 }, run: [2, 3] });
  fresh.save({ best: {}, run: [] });
  assert.equal(db.size, 0);
});

test('restarting one board removes its checkpoint without restoring other deleted marks', () => {
  const original = { marks: { a: 10, b: 5 }, runs: [{ v: 1 }, { v: 0 }] };
  const db = new Map([['book', JSON.stringify(original)]]);
  const t = tab(db, { pages: ['marks', 'runs'] }), local = t.read();
  db.set('book', JSON.stringify({ marks: { a: 10 }, runs: [{ v: 2 }, { v: 0 }] }));
  delete local.marks.a;
  local.runs[1].v = 1;
  t.act(); t.save(local);
  assert.deepEqual(t.read(), { marks: {}, runs: [{ v: 2 }, { v: 1 }] });
});

test('extra keys and ranked records have independent baselines', () => {
  const db = new Map([['book', '{"draft":[],"cursor":0,"best":{}}'], ['daily', '{"value":1}']]);
  const t = tab(db, key => key === 'book' ? {
    groups: [['draft', 'cursor']],
    records: { best: (a, b) => !a || a.hints > b.hints ? b : a }
  } : {});
  const book = t.read(); t.read('daily');
  db.set('book', '{"draft":[4],"cursor":4,"best":{"a":{"hints":0}}}');
  t.save({ value: 2 }, 'daily');
  book.best.a = { hints: 2 };
  t.act(); t.save(book);
  assert.deepEqual(t.read(), { draft: [4], cursor: 4, best: { a: { hints: 0 } } });
  assert.equal(t.read('daily').value, 2);
});

test('feed sessions only see the in-memory storage supplied by the loader', () => {
  const db = new Map([['book', '{"value":"saved"}']]), memory = new Map();
  const t = tab(db, {}, { storage: {
    getItem: key => memory.get(key) ?? null,
    setItem: (key, value) => memory.set(key, value),
    removeItem: key => memory.delete(key)
  } });
  assert.equal(t.read(), null);
  t.save({ value: 'trial' });
  assert.equal(t.read().value, 'trial');
  t.remove();
  assert.equal(t.read(), null);
  const direct = t.progress();
  direct.getItem('book');
  direct.removeItem('book');
  assert.equal(db.get('book'), '{"value":"saved"}');
});

test('an old tab cannot delete a newer run, including after a restart', () => {
  const db = new Map([['book', '{"level":1}'], ['daily', '{"level":4}']]);
  const old = tab(db), current = tab(db);
  old.read(); current.read();
  current.act(); current.save({ level: 2 });
  old.remove();
  assert.equal(current.read().level, 2);
  current.remove();
  assert.equal(db.has('book'), false);
  old.save({ level: 3 });
  assert.equal(db.has('book'), false);
  // Restarting with exactly the last snapshot still has to create the key.
  current.act(); current.save({ level: 2 });
  old.remove();
  assert.equal(current.read().level, 2);
  assert.equal(current.read('daily').level, 4);
});

test('only the registered key can be removed, and only with a current snapshot', () => {
  const db = new Map([['game', '1'], ['other', '1']]);
  const t = tab(db), direct = t.progress();
  direct.removeItem('game');
  assert.equal(db.size, 2);
  direct.getItem('game');
  direct.removeItem('other');
  assert.equal(db.size, 2);
  db.set('game', '2');
  direct.removeItem('game');
  assert.equal(db.get('game'), '2');
  t.act();
  direct.removeItem('game');
  assert.deepEqual([...db], [['other', '1']]);
});

