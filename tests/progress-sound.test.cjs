'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, '..', 'assets', 'game-progress.js'), 'utf8');

function open(initial, options = {}) {
  const listeners = {};
  let raw = initial ? JSON.stringify(initial) : null;
  const localStorage = {
    getItem() { return raw; },
    setItem(key, value) { raw = value; },
    removeItem() { raw = null; }
  };
  const window = { addEventListener(name, fn) { listeners[name] = fn; } };
  vm.runInNewContext(source, { window, localStorage });
  const storage = window.BooplandProgress(options);
  storage.getItem('game');
  const read = () => JSON.parse(raw);
  return {
    read,
    canCheckpoint() { return storage.canCheckpoint('game'); },
    fromOther(data) { raw = data === null ? null : JSON.stringify(data); },
    interact(type = 'pointerdown', args = {}) { listeners[type]({ type, target: {}, ...args }); },
    save(data, field) { storage.setItem('game', JSON.stringify(data), field); return read(); },
    remove() { storage.removeItem('game'); return read(); }
  };
}

for (const field of ['muted', 'sound', 'audio', 'sounds', 'mute', 'silent']) {
  test('Changing ' + field + ' keeps the newer stage and prevents a late save or removal', () => {
    const page = open({ level: 4, moves: [2], [field]: true });
    const sibling = { level: 7, moves: [7, 2, 4], [field]: true, medals: [2, 3] };
    page.fromOther(sibling);
    page.interact();
    const muted = { ...sibling, [field]: false };
    assert.deepEqual(page.save({ level: 4, moves: [2], [field]: false }, field), muted);
    assert.deepEqual(page.save({ level: 4, moves: [2, 6], [field]: false }), muted);
    assert.deepEqual(page.remove(), muted);
    page.interact('keydown', { key: 'Escape' });
    assert.deepEqual(page.remove(), muted);
    page.interact('keydown', { key: 'Enter' });
    assert.deepEqual(page.save({ level: 4, [field]: true }, field), sibling);
    page.interact();
    assert.equal(page.save({ level: 5, [field]: true }).level, 5);
    assert.equal(page.remove(), null);
  });
}

test('A local record merge still permits background checkpoints after a sound change', () => {
  const page = open({ level: 0, scores: [0, 0], muted: false }, { scores: { scores: 'max' } });
  page.fromOther({ level: 1, scores: [0, 3], muted: false });
  page.interact();
  const score = { level: 0, scores: [1, 0], muted: false };
  assert.deepEqual(page.save(score).scores, [1, 3]);
  page.interact();
  assert.deepEqual(page.save({ ...score, muted: true }, 'muted').scores, [1, 3]);
  assert.deepEqual(page.save({ ...score, scores: [2, 0], muted: true }).scores, [2, 3]);
});

test('An otherwise unchanged board keeps running when two pages alternate sound', () => {
  const page = open({ level: 2, sound: true });
  page.fromOther({ level: 2, sound: false });
  page.interact();
  assert.deepEqual(page.save({ level: 2, sound: true }, 'sound'), { level: 2, sound: true });
  assert.equal(page.save({ level: 3, sound: true }).level, 3);
});

test('A stale first launch can only change the requested setting', () => {
  const page = open(null);
  page.fromOther({ level: 21, records: [1, 2] });
  page.interact();
  assert.deepEqual(page.save({ level: 0, sounds: true }, 'sounds'), { level: 21, records: [1, 2], sounds: true });
  const newer = { level: 23, records: [1, 2, 4], sounds: false };
  page.fromOther(newer);
  assert.deepEqual(page.save({ level: 0, sounds: false }, 'sounds'), newer);
  assert.deepEqual(page.remove(), newer);
});

test('Invalid progress is repaired rather than saving an isolated setting', () => {
  for (const broken of [true, [], 'damaged']) {
    const page = open({ level: 0, sound: true });
    page.fromOther(broken);
    page.interact();
    const data = { level: 2, sound: false };
    assert.deepEqual(page.save(data, 'sound'), data);
  }
});

test('Unknown options, non-booleans and ordinary writes follow normal merging', () => {
  for (const third of ['stopped', 'sound', undefined]) {
    const page = open({ level: 1, sound: 1, scores: [0, 0] }, { scores: { scores: 'max' } });
    page.fromOther({ level: 2, sound: 0, stopped: true, scores: [3, 0] });
    page.interact();
    assert.deepEqual(page.save({ level: 3, sound: 2, stopped: false, scores: [0, 2] }, third),
      { level: 3, sound: 2, stopped: false, scores: [3, 2] });
  }
});

test('Ordinary play keeps foreign sound preferences and applies the local moves', () => {
  const page = open({ level: 1, audio: false });
  page.fromOther({ level: 3, audio: true });
  page.interact();
  assert.deepEqual(page.save({ level: 1, audio: false, moves: [4] }), { level: 1, audio: true, moves: [4] });
});


test('Muting an old tab never recreates a run deleted on another page', () => {
  const old = { level: 3, moves: [1, 8], sound: true };
  for (const initial of [old, null]) {
    const page = open(initial);
    if (!initial) page.save(old);
    page.fromOther(null);
    page.interact();
    assert.equal(page.save({ ...old, sound: false }, 'sound'), null);
    assert.equal(page.save({ ...old, moves: [1, 8, 5], sound: false }), null);
    page.interact('keydown', { key: 'Enter' });
    assert.equal(page.save(old, 'sound'), null);
    assert.equal(page.remove(), null);
    page.interact();
    const fresh = { level: 0, moves: [2], sound: true };
    assert.deepEqual(page.save(fresh), fresh);
  }
});

test('A first sound toggle is saved on a genuinely new visit', () => {
  const page = open(null);
  const fresh = { level: 0, moves: [], muted: true };
  assert.deepEqual(page.save(fresh, 'muted'), fresh);
});

test('A menu gesture cannot authorize a passive checkpoint on an old board', () => {
  const page = open({ level: 4 });
  assert.equal(page.canCheckpoint(), true);
  page.fromOther({ level: 7, moves: [3] });
  page.interact();
  assert.equal(page.canCheckpoint(), false);
  page.save({ level: 4, sound: true }, 'sound');
  assert.equal(page.canCheckpoint(), false);
  page.interact();
  page.save({ level: 4, moves: [2] });
  assert.equal(page.canCheckpoint(), true);
  page.fromOther(null);
  assert.equal(page.canCheckpoint(), false);
});

test('A setting-only write on another tab does not suspend the pending computer turn', () => {
  const options = { settings: { speed: [1, 2, 4], names: [true, false] } };
  const initial = { moves: [1], hints: [], speed: 1, names: false, muted: false };
  const page = open(initial, options);
  const sibling = { ...initial, speed: 4, names: true, muted: true };
  page.fromOther(sibling);
  assert.equal(page.canCheckpoint(), true);
  assert.deepEqual(page.save({ ...initial, moves: [1, 9] }), { ...sibling, moves: [1, 9] });
  assert.deepEqual(page.save({ ...initial, moves: [1, 9, 6] }), { ...sibling, moves: [1, 9, 6] });
  const later = { ...sibling, moves: [1, 9, 6, 5], speed: 2 };
  page.fromOther(later);
  assert.equal(page.canCheckpoint(), false);
  assert.deepEqual(page.save({ ...initial, moves: [1, 9, 6, 8] }), later);
});

test('Different settings on the same paused hand preserve the pending automatic turn', () => {
  const initial = { state: { phase: 'initial', current: 0 }, fast: false, tags: true };
  const options = { settings: { fast: [false, true], tags: [false, true] } };
  for (const changedHand of [false, true]) {
    const page = open(initial, options);
    const state = changedHand ? { phase: 'draw', current: 2 } : initial.state;
    page.fromOther({ ...initial, fast: true, state });
    page.interact();
    const merged = { ...initial, fast: true, tags: false, state };
    assert.deepEqual(page.save({ ...initial, tags: false }, 'tags'), merged);
    page.interact('keydown', { key: 'Escape' });
    assert.equal(page.canCheckpoint(), !changedHand);
    const move = { ...initial, tags: false, state: { phase: 'discard', current: 0 } };
    assert.deepEqual(page.save(move), changedHand ? merged : { ...move, fast: true });
    if (changedHand) assert.deepEqual(page.remove(), merged);
  }
});

test('Missing fields, invalid settings and changed nested data still block passive writes', () => {
  const state = { moves: [1], speed: 1, flags: { names: false }, sound: true };
  for (const changes of [{ speed: 3 }, { flags: { names: true } }, { extra: 1 }, { sound: null },
    { speed: undefined }, { moves: [1, 2], speed: 2 }, { music: false }]) {
    const page = open(state, { settings: { speed: [1, 2, 4] } });
    page.fromOther({ ...state, ...changes });
    const later = page.read();
    assert.equal(page.canCheckpoint(), false);
    assert.deepEqual(page.save({ ...state, moves: [1, 9] }), later);
  }
});

test('Speed and display changes preserve the latest run and each other', () => {
  const initial = { level: 2, speed: 1, guide: false };
  const options = { settings: { speed: [1, 1.5, 2], guide: [true, false] } };
  const page = open(initial, options);
  const later = { level: 8, score: 91, speed: 1, guide: true };
  page.fromOther(later);
  page.interact();
  assert.deepEqual(page.save({ ...initial, speed: 1.5 }, 'speed'), { ...later, speed: 1.5 });
  page.interact();
  assert.deepEqual(page.save({ ...initial, guide: false }, 'guide'), { ...later, speed: 1.5, guide: false });
  assert.deepEqual(page.save(initial), { ...later, speed: 1.5, guide: false });
});

test('Albums preserve both contributions, respect limits and keep evictions', () => {
  const options = { collection: { field: 'book', id: n => n, limit: 3, valid: Number.isInteger } };
  const page = open({ book: [3, 2, 1] }, options);
  page.fromOther({ book: [5, 4, 3] });
  page.interact();
  assert.deepEqual(page.save({ book: [6, 3, 2] }).book, [6, 5, 4]);
  assert.deepEqual(page.save({ book: [6, 3, 2], level: 2 }).book, [6, 5, 4]);
  page.fromOther({ book: [8, 7, 6] });
  page.interact();
  assert.deepEqual(page.save({ book: [2, 6, 3] }).book, [2, 8, 7]);
});

test('Album edits keep valid distinct works and skip damaged foreign entries', () => {
  const options = { collection: { field: 'book', id: w => w.id, valid: w => Number.isInteger(w?.id) } };
  const page = open({ book: [{ id: 3, color: 'blue' }] }, options);
  page.fromOther({ book: [null, {}, { id: 4 }, { id: 3, color: 'blue' }, { id: 4 }] });
  page.interact();
  assert.deepEqual(page.save({ book: [{ id: 3, color: 'red' }] }).book, [{ id: 3, color: 'red' }, { id: 4 }]);
});

