'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const host = { window: { addEventListener() {} } };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'assets', 'atelier-pages.js'), 'utf8'), host);
const open = host.window.BooplandWorkshop;

function shelf(initial) {
  let raw = initial || null;
  const db = {
    writes: 0,
    accept: () => true,
    getItem: () => raw,
    setItem(k, next) {
      if (!db.accept(JSON.parse(next))) throw Error('quota');
      db.writes++;
      raw = next;
    },
    read: () => JSON.parse(raw),
    tab: options => open({ storage: () => db, key: 'book', ...options }),
  };
  return db;
}

test('Older books stay readable, including pages without history', () => {
  const db = shelf(JSON.stringify({
    level: 5, mode: 2, pages: { '2-5': { s: { x: 7 } } },
    stars: { '2-5': 3 }, best: { '2-5': { score: 3, s: { x: 7 } } },
    art: [{ s: { x: 7 }, image: 'sample' }], high: 123,
  }));
  const tab = db.tab();
  assert.equal(tab.book.pages['2-5'].s.x, 7);
  assert.equal(tab.book.best['2-5'].score, 3);
  assert.equal(tab.book.art.length, 1);
  tab.save(0, 0, { x: 4 });
  assert.equal(db.read().high, 123);
  assert.equal(db.read().pages['2-5'].s.x, 7);
});

test('A damaged page recovers only its latest matching undo point and discards redo', () => {
  const db = shelf(JSON.stringify({
    pages: {
      '0-1': { s: null, h: [{ i: 1, x: 4 }, { i: 1, x: 7 }, { i: 2, x: 9 }], r: [{ i: 1, x: 3 }] },
      '1-1': { s: { i: 1, x: 20 } },
    },
    stars: { '1-1': 3 },
  }));
  const tab = db.tab();
  const valid = s => s?.i === 1 && Number.isInteger(s.x);
  const damaged = tab.book.pages['0-1'];
  const recovered = tab.restorePage(damaged, valid);
  assert.equal(damaged.h.length, 3);
  assert.equal(recovered.s.x, 7);
  tab.edits.load(recovered, valid);
  assert.equal(tab.edits.canRedo, false);
  tab.save(1, 0, recovered.s);
  assert.deepEqual(db.read().pages['0-1'], { s: { i: 1, x: 7 }, h: [{ i: 1, x: 4 }] });
  assert.equal(db.read().pages['1-1'].s.x, 20);
  assert.equal(db.read().stars['1-1'], 3);
  assert.equal(tab.edits.step(recovered.s, false).x, 4);
  assert.equal(tab.restorePage({ s: {}, h: [{ i: 2, x: 5 }] }, valid), null);
  assert.equal(tab.restorePage({ s: {}, h: 'bad' }, valid), null);
  const intact = { s: { i: 1, x: 1 }, r: [{ i: 1, x: 3 }] };
  assert.equal(tab.restorePage(intact, valid), intact);
});

test('A tab switching away from an old page preserves a newer edit and its undo history', () => {
  const db = shelf(), a = db.tab();
  a.save(0, 0, { x: 0 });
  const b = db.tab();
  b.save(0, 0, { x: 0 });
  a.edits.remember({ x: 0 });
  a.save(0, 0, { x: 9 });
  const count = db.writes;
  b.save(0, 0, { x: 0 }, true);
  assert.equal(db.writes, count);
  b.save(0, 0, { x: 0 });
  b.save(1, 0, { x: 1 });
  assert.deepEqual(db.read().pages['0-0'], { s: { x: 9 }, h: [{ x: 0 }] });
  a.save(0, 0, { x: 9 }, true);
  assert.equal(db.read().level, 1);
});

test('Two recent creations, stars and preferences survive alternating edits', () => {
  const db = shelf(), a = db.tab(), b = db.tab();
  a.book.stars['0-1'] = 3;
  a.book.best['0-1'] = { score: 3, s: { x: 8 } };
  a.book.art = [{ s: { x: 8 }, score: 3 }];
  a.book.silent = true;
  a.book.high = 234;
  a.save(1, 0, { x: 8 });
  b.book.art = [{ s: { x: 1 }, score: 1 }];
  b.book.stars['0-1'] = 1;
  b.book.best['0-1'] = { score: 1, s: { x: 1 } };
  b.book.high = 87;
  b.save(2, 0, { x: 1 });
  const book = db.read();
  assert.deepEqual(book.art.map(v => v.s.x), [1, 8]);
  assert.equal(book.stars['0-1'], 3);
  assert.equal(book.best['0-1'].s.x, 8);
  assert.equal(book.silent, true);
  assert.equal(book.high, 234);
  a.sync();
  assert.equal(a.book.art[0].s.x, 1);
  a.save(1, 0, { x: 20 });
  assert.deepEqual(db.read().art.map(v => v.s.x), [1, 8]);
  assert.equal(db.read().pages['0-2'].s.x, 1);
});

test('A settings change keeps the newest mode and level until this tab edits its work', () => {
  for (const field of ['silent', 'half', 'slow', 'trail', 'zoom']) {
    const db = shelf();
    const a = db.tab();
    a.save(0, 0, { x: 1 });
    const b = db.tab();
    b.save(2, 1, { x: 3 });
    a.sync();
    a.book[field] = true;
    a.save(0, 0, { x: 1 });
    assert.equal(db.read()[field], true);
    assert.equal(db.read().mode, 1);
    assert.equal(db.read().level, 2);
    a.save(0, 0, { x: 2 });
    assert.equal(db.read().mode, 0);
    assert.equal(db.read().level, 0);
    assert.equal(db.read().pages['1-2'].s.x, 3);
  }
});

test('An independent water circuit wins over a matching guided copy', () => {
  const db = shelf(), opts = { albumId: x => x.s.code };
  const a = db.tab(opts), b = db.tab(opts);
  a.book.album = [{ s: { code: 'one', guided: false } }, { s: { code: 'two' } }];
  b.book.album = [{ s: { code: 'one', guided: true } }, { s: { code: 'three' } }];
  a.save(0, 0, { x: 0 });
  b.save(1, 0, { x: 1 });
  const album = db.read().album;
  assert.equal(album.length, 3);
  assert.equal(album.find(x => x.s.code === 'one').s.guided, false);
});

test('Film and artwork limits still apply after merging two collections', () => {
  const db = shelf(), a = db.tab(), b = db.tab();
  for (const [tab, offset] of [[a, 1], [b, 10]]) {
    tab.book.films = Array.from({ length: 5 }, (_, j) => ({ i: offset + j, steps: [1] }));
    tab.book.art = Array.from({ length: 9 }, (_, j) => ({ s: { i: offset + j } }));
    tab.save(0, 0, { x: offset });
  }
  const book = db.read();
  assert.deepEqual(book.films.map(x => x.i), [10, 11, 12, 13, 14, 1]);
  assert.equal(book.art.length, 12);
  assert.equal(book.art[0].s.i, 10);
});

test('Quota fallbacks preserve the drawing before history and thumbnails', () => {
  const db = shelf(), a = db.tab();
  a.book.art = [{ s: { x: 8 }, image: 'large', score: 3 }];
  a.book.stars['0-0'] = 3;
  db.accept = book => !book.pages['0-0'].h;
  a.edits.remember({ x: 0 });
  assert.ok(a.save(0, 0, { x: 8 }));
  assert.equal(db.read().art[0].image, 'large');
  db.accept = book => !book.art[0].image;
  a.edits.remember({ x: 8 });
  assert.ok(a.save(0, 0, { x: 9 }));
  assert.equal(db.read().art[0].s.x, 8);
  assert.equal(db.read().stars['0-0'], 3);
  assert.equal(db.read().pages['0-0'].s.x, 9);
  assert.equal(a.book.art[0].image, 'large');
  db.accept = () => false;
  assert.equal(a.save(0, 0, { x: 10 }), false);
  assert.equal(a.book.pages['0-0'].s.x, 10);
  assert.equal(db.read().pages['0-0'].s.x, 9);
  db.accept = () => true;
  assert.ok(a.save(0, 0, { x: 10 }));
  assert.equal(db.read().pages['0-0'].s.x, 10);
  assert.equal(db.read().art[0].image, 'large');
});

test('Broken storage leaves an in-memory workspace with bounded undo', () => {
  const a = open({ storage() { throw Error('private mode'); }, key: 'test' });
  const edits = Array.from({ length: 40 }, (_, x) => ({ x }));
  for (const s of edits) a.edits.remember(s);
  assert.equal(a.save(4, 2, { x: 40 }), false);
  assert.equal(a.book.pages['2-4'].h.length, 18);
  assert.equal(a.book.pages['2-4'].h[0].x, 22);
  const old = shelf('{"stars":{"0-1":17},"pages":{"bad":3},"art":[null,42],"best":[]}').tab();
  assert.equal(Object.keys(old.book.stars).length, 0);
  assert.equal(Object.keys(old.book.pages).length, 0);
  assert.equal(old.book.art.length, 0);
});


test('Reload restores both directions and filters invalid saved turns', () => {
  const db = shelf(), a = db.tab();
  for (let x = 0; x < 70; x++) a.edits.remember({ x });
  let state = { x: 70 };
  for (let i = 0; i < 22; i++) state = a.edits.step(state, false);
  a.save(3, 1, state);
  const saved = db.read().pages['1-3'];
  assert.equal(saved.h.length, 18);
  assert.equal(saved.r.length, 18);
  const b = db.tab();
  b.edits.load(b.book.pages['1-3'], s => s.x !== 51 && s.x !== 47);
  assert.equal(b.edits.step(state, false).x, 46);
  assert.equal(b.edits.step({ x: 46 }, true).x, 48);
  for (let x of [49, 50, 52]) {
    state = b.edits.step(state, true);
    assert.equal(state.x, x);
  }
  b.edits.load();
  assert.equal(b.edits.canRedo, false);
  assert.equal(b.edits.canUndo, false);
});

test('Cancelling a gesture restores redo, a change of aim or hint starts a new branch', () => {
  const a = shelf().tab(), h = a.edits;
  h.remember({ x: 1 });
  h.remember({ x: 2 });
  const state = h.step({ x: 3 }, false), hold = h.snapshot();
  assert.equal(h.canRedo, true);
  h.remember(state);
  assert.equal(h.canRedo, false);
  h.restore(hold);
  assert.equal(h.step(state, true).x, 3);
  h.step({ x: 3 }, false);
  a.save(0, 0, { x: 8 });
  assert.equal(h.canRedo, false);
  h.remember({ x: 8 });
  h.step({ x: 9 }, false);
  h.assisted();
  assert.equal(h.canRedo, false);
  assert.equal(h.step({ x: 8, guided: true }, false).guided, true);
});

test('A press at the current setting leaves undo and redo untouched, including after reload', () => {
  const db = shelf(), a = db.tab(), e = a.edits;
  for (const x of [1, 2]) {
    e.remember({ x: x - 1 });
    a.save(0, 0, { x });
  }
  const current = e.step({ x: 2 }, false);
  a.save(0, 0, current);
  const writes = db.writes;
  for (let i = 0; i < 3; i++) {
    e.remember(current);
    a.save(0, 0, current);
  }
  assert.equal(db.writes, writes);
  assert.equal(e.canRedo, true);
  const b = db.tab();
  b.edits.load(b.book.pages['0-0'], () => true);
  assert.equal(b.edits.step(current, true).x, 2);
  assert.equal(b.edits.step({ x: 2 }, false).x, 1);
  assert.equal(b.edits.step(current, false).x, 0);
  assert.equal(b.edits.canUndo, false);
});

test('A damaged thumbnail cannot cost an artwork or displace the most recent playable entries', () => {
  const image = { i: 0, m: 0, n: 3 };
  const broken = { s: { ...image, i: 100 }, score: 3 };
  const db = shelf(JSON.stringify({
    art: [...Array(12).fill(broken), { s: image, image: { toString: 1 } }],
    stars: { '0-1': 3, '0-99': 1 }, high: { toString: 1 }, slow: 'true',
    best: { '0-0': { s: image, score: 3 }, '0-1': broken, '0-2': { s: { i: 2, m: 0, n: 0 }, score: 3 } },
  }));
  const a = db.tab();
  const rules = { count: 3, modes: 1, valid: (s, i, m) => s.i === i && m === s.m, rate: s => s.n };
  a.validate(rules);
  a.save(0, 0, image);
  const data = db.read();
  assert.deepEqual(data.art, [{ s: image }]);
  assert.equal(data.slow, undefined);
  assert.equal(data.high, undefined);
  assert.deepEqual(data.stars, { '0-0': 3, '0-1': 3 });
  assert.deepEqual(Object.keys(data.best), ['0-0']);
  assert.equal(a.best('0-0').n, 3);
  // A disconnected remote tab can still send malformed collection data.
  db.setItem('book', JSON.stringify({ ...data, art: [broken, data.art[0]], best: { '0-1': broken } }));
  a.sync();
  assert.equal(a.book.art.length, 1);
  assert.equal(a.best('0-1'), null);
});

test('An untouched tab never turns a remote preference back on after syncing twice', () => {
  const db = shelf(), a = db.tab(), b = db.tab();
  a.book.half = true;
  a.save(0, 0, { x: 2 });
  b.sync();
  assert.equal(b.book.half, true);
  a.book.half = false;
  a.save(0, 0, { x: 3 });
  b.sync();
  b.save(1, 0, { x: 4 });
  assert.equal(db.read().half, false);
});

test('Workshop shortcuts support both redo conventions and ignore text input', () => {
  const { shortcut } = shelf().tab();
  assert.equal(shortcut({ key: 'z', metaKey: true }), 'undo');
  assert.equal(shortcut({ key: 'Z', ctrlKey: true, shiftKey: true }), 'redo');
  assert.equal(shortcut({ key: 'y', ctrlKey: true }), 'redo');
  assert.equal(shortcut({ key: 'я', code: 'KeyZ', ctrlKey: true }), 'undo');
  assert.equal(shortcut({ key: 'y', code: 'KeyZ', ctrlKey: true }), 'redo');
  for (const flags of [{ repeat: true }, { altKey: true }, { isComposing: true },
    { keyCode: 229 }, { target: { closest: () => true } }]) {
    assert.equal(shortcut({ key: 'z', ...flags }), undefined);
  }
});

test('A fast drag uses its release position, cancelling restores the previous redo branch', () => {
  const tab = shelf().tab(), events = {};
  let draft = { x: 0 }, capture, written = 0, moves = 0;
  const stroke = tab.gestures({
    canvas: {
      addEventListener(name, handle) { events[name] = handle; },
      setPointerCapture(id) { capture = id; },
      hasPointerCapture(id) { return capture === id; },
      releasePointerCapture() { capture = null; },
      getBoundingClientRect: () => ({ left: 10, top: 10, width: 310, height: 270 }),
    },
    app: {
      down(x) { tab.edits.remember(draft); draft.x = x; },
      move(x) { moves++; draft.x = x; },
    },
    dialog: { open: false }, width: 620, height: 540,
    readState: () => draft,
    rollback(state) { draft = state; },
    commit() { written++; },
    refresh() {}, request() {},
  });
  const send = (type, clientX, pointerId = 8) =>
    events[type]({ type, clientX, clientY: 20, pointerId, button: 0 });
  send('pointerdown', 11);
  send('pointerup', 302, 9);
  assert.equal(stroke.active, true);
  send('pointerup', 302);
  assert.equal(draft.x, 584);
  assert.equal(written, 1);
  assert.equal(moves, 1);
  draft = tab.edits.step(draft, false);
  for (const kind of ['pointercancel', 'lostpointercapture', 'escape']) {
    send('pointerdown', 25);
    send('pointermove', 38);
    if (kind === 'escape') stroke.abort();
    else send(kind, 38);
    send('pointerup', 18);
    assert.equal(draft.x, 0);
    assert.equal(tab.edits.canRedo, true);
    assert.equal(stroke.active, false);
    assert.equal(written, 1);
  }
  assert.equal(tab.edits.step(draft, true).x, 584);
});

