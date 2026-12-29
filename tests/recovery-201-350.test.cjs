'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const game = file => source('games/' + file);
const plain = value => JSON.parse(JSON.stringify(value));

// Run the same loaders as the browser, without drawing a board or touching a profile.
function part(script, start, end) {
  const a = script.indexOf(start);
  const b = script.indexOf(end, a + start.length);
  assert(a >= 0 && b > a, 'Missing source region ' + start);
  return script.slice(a, b);
}
function open(raw, code, context = {}) {
  const localStorage = { getItem: () => JSON.stringify(raw) };
  return vm.runInNewContext(code, {
    window: {}, localStorage, localProgress: localStorage, key: 'game', ...context
  });
}

test('202 • a lost score can be recovered from a successful saved drawing', () => {
  const src = game('puppy-shelter/game.js');
  const logic = game('puppy-shelter/physics.js') + '\n' + game('puppy-shelter/levels.js');
  const { Trails, Shelter } = open(null, logic + '\n({Trails,Shelter})');
  const save = { best: [null, null, 40], routes: [Trails[0].path, [{x: 20, y: 30}]] };
  const result = open(save, part(src, 'let best=Array(', 'function save(') +
    '\n({best,records,furthest})', { Trails, Shelter });
  assert.equal(result.best[0], Math.ceil(Shelter.length(Trails[0].path) - 1e-6));
  assert.deepEqual(plain(result.records[0]), plain(Trails[0].path));
  assert.equal(result.best[1], null);
  assert.equal(result.best[2], 40);
  assert.equal(result.furthest, 3);
});

test('206 • restore the backup colony without reverting the newer timed records', () => {
  const C = open(null, game('ant-burrow/colony.js') + '\nColony');
  const backup = { state: C.start(2), best: [92, 0, 0], records: [101] };
  const current = { state: { ants: [null] }, best: [86, 93, 110], records: [96, 101, 124] };
  const localProgress = { getItem: key => JSON.stringify(key.endsWith(':backup') ? backup : current) };
  const src = part(game('ant-burrow/game.js'), 'let writable=', 'let message,until=');
  const loaded = open(null, src + '\n({s,best,records,recovered})', { C, localProgress, store: 'test' });
  assert.equal(loaded.s.level, 2);
  assert.equal(loaded.recovered, true);
  assert.deepEqual(plain(loaded.best), current.best);
  assert.deepEqual(plain(loaded.records.slice(0, 3)), current.records);
});

test('232, 238 • badges and deliveries keep their original numbers after a hole', () => {
  const read = part(game('skipping-stones/play.js'), 'const int=', 'const save=read()');
  const order = part(game('balloon-parcel/game.js'), 'function read(){', 'function merge(arr)');
  const cards = Array(24).fill(2);
  const deliveries = cards.map(() => ({ stars: 3, letter: true }));
  for (let i = 0; i < 24; i++) {
    const badges = [...cards], receipts = [...deliveries];
    badges[i] = null;
    receipts[i] = { stars: 99, letter: true };
    const saved = open({ v: 1, badges }, read + '\nread()', { free: [], stones: [{ unlock: 0 }] });
    const journal = open(receipts, order + '\nread()');
    assert.equal(saved.badges.filter(Boolean).length, 23);
    assert.equal(journal.filter(Boolean).length, 23);
    assert(!saved.badges[i] && !journal[i]);
  }
});

function bake() {
  return open(null, game('fox-bakery/recipe.js') + '\nBakery');
}

test('240 • repair one or two sales, keeping later receipts and purchases after reload', () => {
  const api = bake();
  const campaign = api.start();
  for (let i = 0; i < 12; i++) {
    const order = api.order(i, campaign);
    campaign.sales.push({ fill: order.f, heat: order.heat, rise: order.rise });
  }
  campaign.bought = [6, 2, 4];
  assert.deepEqual(plain(api.restore(campaign)), plain(campaign));
  for (let first = 0; first < 12; first++) {
    for (let second = first; second < 12; second++) {
      const bad = plain(campaign);
      bad.sales[first] = null;
      bad.sales[second] = { fill: -1 };
      let p = api.restore(bad);
      assert.equal(p.sales.length, first);
      for (const pos of new Set([first, second])) {
        p = api.restore(plain(p));
        assert.equal(p.sales.length, pos);
        p = api.sell(p, campaign.sales[pos]);
      }
      assert(!p.held);
      assert.deepEqual(plain(p.sales), plain(campaign.sales));
      assert.deepEqual(plain(p.bought), plain(campaign.bought));
      assert.deepEqual(plain(api.ledger(p)), plain(api.ledger(campaign)));
    }
  }
});

test('240 • missing receipts never count towards earnings or unlock unpaid upgrades', () => {
  const api = bake();
  const p = api.restore({
    ...api.start(), bought: [1, -1, -1],
    sales: [null, { fill: 2, heat: 76, rise: 68 }]
  });
  assert.equal(api.ledger(p).net, 0);
  assert.equal(api.album(p).filter(Boolean).length, 0);
  const healed = api.sell(p, { fill: 0, heat: 51, rise: 68 });
  assert.equal(healed.bought[0], -1);
  assert.equal(healed.sales.length, 2);
});

test('244 • damage to a single route leaves purchases, beds and annual results intact', () => {
  const api = require('../games/honeybee-garden/garden.js');
  const s = Object.assign(api.fresh(), { day: 20, total: 53, jars: 53, yearBest: 99 });
  api.buy(s, 'bee');
  api.buy(s, 'press');
  s.bees[0].path = [0, 1, 2];
  s.bees[1].path = [3, 3];
  const repaired = api.load(JSON.stringify(s));
  assert.deepEqual(repaired.bees.map(b => b.path), [[0, 1, 2], []]);
  s.bees = null;
  const restored = api.load(JSON.stringify(s));
  assert(restored.press);
  assert.equal(restored.bees.length, 2);
  assert.equal(restored.yearBest, 99);
  assert.deepEqual(restored.beds, s.beds);
});

test('245 • replay each recorded goal independently and reject unusable move data', () => {
  const L = require('../games/last-pass/engine.js');
  const src = game('last-pass/game.js');
  const load = part(src, 'let db={best:', 'const cleared=') +
    part(src, 'function validResult(', 'function reset(') + '\ndb';
  const shot = { to: -1, x: 263, bend: 0, paths: {} };
  const record = (index, moves) => ({ stars: 3, game: { index, rank: 0, moves } });
  const save = { best: { 0: null, 1: record(1, [{ to: 1, lob: true }, shot]) },
    cup: { leg: 1, order: [0, 1, 2, 3], game: null }, cups: 2 };
  for (const row of [null, record(0, [null]), record(0, [{ to: -1, x: 'bad' }]), record(0, [])]) {
    save.best[0] = row;
    const loaded = open(save, load, { L });
    assert.deepEqual(Object.keys(loaded.best), ['1']);
    assert.equal(loaded.cups, 2);
    assert.equal(loaded.cup, null);
  }
});

test('266–270 • invalid animation queues cannot render or remove a separate high score', () => {
  const ids = ['sofa-cats', 'lotus-splash', 'core-digger', 'spore-grove', 'bun-bake'];
  const queues = ['cats', 'wave', 'waves', 'flight', 'out'];
  const shared = source('assets/soft-play/play.js');
  const restore = part(shared, 'const data = JSON.parse((progress ?? localStorage)', '} catch {}') +
    '\nstate ??= game.init();\n({state, record, collection})';
  ids.forEach((slug, i) => {
    const api = open(null, game(slug + '/game.js'), { softPlay: f => f({ rand: () => 0 }) });
    const state = api.init();
    assert(api.valid(state), slug);
    state[queues[i]] = [null];
    assert(!api.valid(state), slug);
    const result = open({ state, record: 1492, collection: 27 }, restore,
      { progress: null, storage: slug, game: api, state: null, record: 0, collection: 0 });
    assert.equal(result.record, 1492);
    assert.equal(result.collection, 27);
    assert(api.valid(result.state), slug);
  });
});

test('275 • missing yarn does not remove later designs or lock a completed album', () => {
  const { puzzle, restore, record } = require('../games/sweater-unravel/loom.js');
  const save = restore(null);
  for (let i = 0; i < 32; i++) {
    const board = puzzle(i);
    let state = board.play([]);
    while (state.knit.length < board.total) state = board.take(state, board.solve(state));
    save.level = i;
    record(save, state, board);
  }
  const old = save.book[17];
  save.book[16] = null;
  const opened = restore(plain(save));
  assert.equal(opened.book.filter(Boolean).length, 29);
  assert.deepEqual(opened.book[17], old);
  assert.equal(opened.furthest, 32);
  assert.equal(restore(plain(opened)).book.filter(Boolean).length, 29);
});

test('339 • intact active waves resume exactly, damaged frames keep completed chapters', () => {
  const { Origami: E } = require('../games/origami-bastion/engine.js');
  const src = part(game('origami-bastion/game.js'), 'const count=n=>', 'const storage=');
  const restore = r => open(null,
    'let r, muted, expert, speed;\n' + src + '\nload(raw); r',
    { raw: JSON.stringify({ r }), E, levels: E.levels });
  const run = E.run(3, true, 918);
  run.history = [
    { id: 0, life: 5, kills: 25, casts: 4, aid: false },
    { id: 2, life: 6, kills: 31, casts: 1, aid: true }
  ];
  assert(E.build(run, 0, 0));
  assert(E.launch(run.b));
  for (let i = 0; i < 50; i++) E.step(run);
  assert.equal(run.b.status, 'active');
  assert.deepEqual(plain(restore(run)), plain(run));
  for (const mutate of [r => r.b.units.push(null), r => { r.b.hand[0] = -1; },
    r => { r.deck[0] = 'unknown'; }, r => r.b.towers.push(null)]) {
    const damaged = plain(run);
    mutate(damaged);
    const next = restore(damaged);
    assert.equal(next.b.status, 'ready');
    assert.equal(next.b.id, 3);
    assert.deepEqual(plain(next.history), run.history);
  }
  run.history[0] = null;
  assert.deepEqual(plain(restore(run).history), [run.history[1]]);
});

test('348 • lost day stamps can be inferred only from valid night stamps', () => {
  const src = part(game('shadow-gallery/visit.js'), 'const stamped=', 'function read()');
  const merge = (day, night) => open(null, src + '\nmergeStamps(saved); data',
    { data: { day: 0, night: 0 }, saved: { day, night }, count: 36 });
  const bits = 2 ** 35 + 4;
  assert.deepEqual(merge(null, bits), { day: bits, night: bits });
  assert.deepEqual(merge(4, bits), { day: 4, night: 4 });
  assert.deepEqual(merge(null, 2 ** 36), { day: 0, night: 0 });
});
