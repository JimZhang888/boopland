'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('./engine.js');
const { languages, dictionaries } = require('./locales.js');
const copy = x => JSON.parse(JSON.stringify(x));
const initial = (seed = 27, mode = 'charter') => E.create({ seed, mode });
function apply(s, action) { const r = E.act(s, action); assert.equal(r.ok, true, JSON.stringify(action) + ': ' + r.code); assert.equal(E.validate(r.state), true); return r.state; }
function finish(s) { while (s.turn < 40) s = apply(s, { type: 'work' }); return s; }
function winning() { const s = finish(initial()); s.cash = 14000; s.visited.fill(true); s.delivered = 3; return s; }

test('same seed gives identical initial worlds; create and actions have no shared mutable state', () => {
  const a = initial(), b = initial(); assert.deepEqual(a, b); a.markets[0].stock[0] = 0; assert.notDeepEqual(a, b);
  const before = copy(b); apply(b, { type: 'buy', good: 2, qty: 3 }); assert.deepEqual(b, before);
  assert.equal(E.create({ seed: 0 }).seed, 1); assert.throws(() => E.create({ mode: 'fake' }));
});

test('buying and selling conserve coins and every crate between merchant and caravan', () => {
  for (let c = 0; c < 6; c++) for (let g = 0; g < 6; g++) {
    let s = initial(c * 10 + g + 1); s.city = c; s.visited[c] = true; s.cash = 10000;
    const money = s.cash + s.markets[c].cash, stock = s.cargo[g] + s.markets[c].stock[g], rng = s.rng;
    const price = E.quote(s, g, 7, 'buy'); s = apply(s, { type: 'buy', good: g, qty: 7 });
    assert.equal(s.cash, 10000 - price); assert.equal(s.cash + s.markets[c].cash, money); assert.equal(s.cargo[g] + s.markets[c].stock[g], stock);
    const oldCash = s.cash, sale = E.quote(s, g, 4, 'sell'); s = apply(s, { type: 'sell', good: g, qty: 4 });
    assert.equal(s.cash, oldCash + sale); assert.equal(s.cash + s.markets[c].cash, money); assert.equal(s.cargo[g] + s.markets[c].stock[g], stock);
    assert.equal(s.cargo[g], 3); assert.equal(s.turn, 0); assert.equal(s.day, 1); assert.equal(s.rng, rng);
  }
});

test('batch trades equal an independent sequence of one-crate trades', () => {
  for (let g = 0; g < 6; g++) {
    let s = initial(); s.cash = 20000;
    const batch = apply(s, { type: 'buy', good: g, qty: 17 }); let singles = s;
    for (let i = 0; i < 17; i++) singles = apply(singles, { type: 'buy', good: g, qty: 1 });
    assert.equal(batch.cash, singles.cash); assert.deepEqual(batch.cargo, singles.cargo); assert.deepEqual(batch.markets, singles.markets);
    const batchSale = apply(batch, { type: 'sell', good: g, qty: 17 });
    for (let i = 0; i < 17; i++) singles = apply(singles, { type: 'sell', good: g, qty: 1 });
    assert.equal(batchSale.cash, singles.cash); assert.ok(batchSale.cash < s.cash, 'same-city round trip must lose the spread');
    assert.equal(E.load(batchSale), 0);
  }
});

test('invalid quantities, goods and transaction types never mutate input', () => {
  const s = initial(), before = copy(s);
  for (const qty of [0, -1, .5, NaN, Infinity, '1', null, 121]) for (const type of ['buy', 'sell']) {
    const r = E.act(s, { type, good: 0, qty }); assert.equal(r.ok, false); assert.equal(r.state, s);
  }
  for (const good of [-1, 6, 2.1, '2', NaN]) assert.equal(E.act(s, { type: 'buy', good, qty: 1 }).ok, false);
  assert.equal(E.act(s, { type: 'undo' }).code, 'invalid'); assert.deepEqual(s, before);
});

test('cash, capacity, stock, cargo and market cash limits are enforced atomically', () => {
  let s = initial(); s.cash = 0; assert.equal(E.act(s, { type: 'buy', good: 0, qty: 1 }).code, 'money');
  s.cash = 50000; s.cargo[0] = 30; assert.equal(E.act(s, { type: 'buy', good: 1, qty: 1 }).code, 'capacity');
  assert.equal(E.act(s, { type: 'sell', good: 1, qty: 1 }).code, 'cargo');
  s.cargo[0] = 0; s.markets[0].stock[0] = 0; assert.equal(E.act(s, { type: 'buy', good: 0, qty: 1 }).code, 'stock');
  s.cargo[0] = 1; s.markets[0].cash = 0; assert.equal(E.act(s, { type: 'sell', good: 0, qty: 1 }).code, 'marketMoney');
  s.markets[0].stock[0] = 120; assert.equal(E.act(s, { type: 'sell', good: 0, qty: 1 }).code, 'stock');
});

test('maximum trade amount is exactly affordable and fits cargo, including marginal costs', () => {
  for (let seed = 1; seed <= 50; seed++) for (let g = 0; g < 6; g++) {
    const s = initial(seed), n = E.maxTrade(s, g, 'buy'); assert.ok(n >= 0);
    if (n) apply(s, { type: 'buy', good: g, qty: n });
    assert.equal(E.act(s, { type: 'buy', good: g, qty: n + 1 }).ok, false);
  }
});

test('supply and seasons change prices; bid is always below ask', () => {
  const s = initial();
  for (let c = 0; c < 6; c++) for (let g = 0; g < 6; g++) {
    assert.ok(E.price(s, c, g, 1).buy > E.price(s, c, g, 90).buy);
    for (const stock of [0, 1, 30, 75, 120]) assert.ok(E.price(s, c, g, stock).buy > E.price(s, c, g, stock).sell);
  }
  assert.equal(E.season(s), 0); s.day = 16; assert.equal(E.season(s), 0); s.day = 17; assert.equal(E.season(s), 1); s.day = 65; assert.equal(E.season(s), 0);
});

test('route pricing and time agree with a distance-based calculation for all cities and styles', () => {
  for (let c = 0; c < 6; c++) for (let to = 0; to < 6; to++) if (c !== to) for (const style of E.STYLES) {
    const s = initial(); s.city = c; s.visited[c] = true; s.cargo[0] = 11; s.upgrades.scout = 1; s.upgrades.guard = 2;
    const distance = Math.max(1, Math.round(Math.sqrt((E.POINTS[c][0] - E.POINTS[to][0]) ** 2 + (E.POINTS[c][1] - E.POINTS[to][1]) ** 2) / 16));
    let expectedFee = Math.ceil((20 + distance * 17 + 11) * .9), expectedDays = distance;
    if (style === 'careful') { expectedFee = Math.ceil(expectedFee * 1.25); expectedDays++; }
    if (style === 'swift') { expectedFee = Math.ceil(expectedFee * 1.15); expectedDays = Math.max(1, expectedDays - 1); }
    const r = E.route(s, to, style); assert.equal(r.fee, expectedFee); assert.equal(r.days, expectedDays);
    assert.equal(Object.values(r.probabilities).reduce((a, b) => a + b), 100);
    assert.ok(r.risk >= 2 && r.risk <= 36);
  }
});

test('every journey charges fare, takes one turn and advances actual event-adjusted days', () => {
  const seen = new Set();
  for (let seed = 1; seed <= 180; seed++) {
    const s = initial(seed); s.cargo[0] = 15; const r = E.route(s, 3, 'normal'), after = apply(s, { type: 'travel', to: 3 });
    const event = after.lastEvent; seen.add(event.key);
    const delta = event.key === 'gift' ? 80 : event.key === 'toll' ? -Math.min(s.cash - r.fee, r.toll) : event.key === 'bandits' ? -event.money : 0;
    assert.equal(after.cash, s.cash - r.fee + delta); assert.equal(after.turn, s.turn + 1); assert.equal(after.day, s.day + r.days + (event.key === 'storm' ? 1 : 0));
    assert.equal(after.city, 3); assert.equal(after.visited[3], true);
  }
  assert.deepEqual([...seen].sort(), ['bandits', 'calm', 'find', 'gift', 'storm', 'toll']);
});

test('cannot travel to current city or without the fare, and rejected travel consumes no RNG', () => {
  const s = initial(), before = copy(s); assert.equal(E.act(s, { type: 'travel', to: 0 }).ok, false);
  s.cash = 1; const r = E.act(s, { type: 'travel', to: 2 }); assert.equal(r.code, 'money'); assert.equal(r.state, s); assert.equal(s.rng, before.rng); assert.equal(s.turn, 0);
});

test('events never overfill cargo, take nonexistent crates or create debt', () => {
  const seen = new Set();
  for (let seed = 1; seed <= 700; seed++) for (const cargo of [0, 1, 29, 30]) {
    const s = initial(seed); s.cargo[seed % 6] = cargo; s.cash = E.route(s, 3).fee;
    const after = apply(s, { type: 'travel', to: 3 }); seen.add(after.lastEvent.key);
    assert.ok(after.cash >= 0); assert.ok(E.load(after) <= 30); assert.ok(after.cargo.every(n => n >= 0));
    if (after.lastEvent.key === 'bandits' && cargo) assert.equal(E.load(after), cargo - Math.ceil(cargo * .15));
    if (after.lastEvent.key === 'find') assert.equal(E.load(after), Math.min(30, cargo + 3));
  }
  assert.equal(seen.size, 6);
});

test('seeded event frequencies match the disclosed six-way distribution', () => {
  const counts = { bandits: 0, storm: 0, toll: 0, find: 0, gift: 0, calm: 0 };
  const s = initial(), expected = E.route(s, 1).probabilities;
  for (let seed = 1; seed <= 4000; seed++) counts[apply(initial(seed), { type: 'travel', to: 1 }).lastEvent.key]++;
  for (const key of Object.keys(counts)) assert.ok(Math.abs(counts[key] / 40 - expected[key]) < 3, key + ' distribution');
});

test('upgrades have exact costs, bounded levels and no time charge', () => {
  let s = initial(); s.cash = 20000;
  for (const key of Object.keys(E.UPGRADES)) {
    for (const cost of E.UPGRADES[key]) { const cash = s.cash, level = s.upgrades[key]; s = apply(s, { type: 'upgrade', upgrade: key }); assert.equal(s.cash, cash - cost); assert.equal(s.upgrades[key], level + 1); }
    assert.equal(E.act(s, { type: 'upgrade', upgrade: key }).code, 'maxLevel');
  }
  assert.equal(E.capacity(s), 75); assert.equal(s.turn, 0); assert.equal(s.day, 1);
  const plain = initial(); assert.ok(E.route(s, 1).risk < E.route(plain, 1).risk); assert.ok(E.route(s, 1).fee < E.route(plain, 1).fee); assert.ok(E.route(s, 1).days < E.route(plain, 1).days);
});

test('orders remove the exact goods, pay once, require the correct city and replace safely', () => {
  let s = initial(); const o = copy(s.orders[0]); s.city = (o.city + 1) % 6; s.visited[s.city] = true; s.cargo[o.good] = o.qty;
  assert.equal(E.act(s, { type: 'deliver', id: o.id }).code, 'city'); s.city = o.city; s.visited[o.city] = true;
  s.cargo[o.good]--; assert.equal(E.act(s, { type: 'deliver', id: o.id }).code, 'cargo'); s.cargo[o.good]++;
  const cash = s.cash; s = apply(s, { type: 'deliver', id: o.id }); assert.equal(s.cash, cash + o.reward); assert.equal(s.cargo[o.good], 0); assert.equal(s.delivered, 1); assert.equal(s.turn, 0);
  assert.equal(E.act(s, { type: 'deliver', id: o.id }).ok, false); assert.equal(s.orders.length, 3);
});

test('the deadline turn is inclusive; expiration creates fresh orders without a fine', () => {
  let s = initial(), o = copy(s.orders[0]); while (s.turn < o.due) s = apply(s, { type: 'work' });
  assert.ok(s.orders.some(x => x.id === o.id)); s.city = o.city; s.visited[o.city] = true; s.cargo[o.good] = o.qty;
  assert.equal(E.act(s, { type: 'deliver', id: o.id }).ok, true);
  const cash = s.cash; s = apply(s, { type: 'work' }); assert.equal(s.cash, cash + 65); assert.ok(!s.orders.some(x => x.id === o.id));
});

test('zero-cash caravans can recover with work; work costs two days and one turn', () => {
  const s = initial(); s.cash = 0; const a = apply(s, { type: 'work' }); assert.equal(a.cash, 65); assert.equal(a.day, 3); assert.equal(a.turn, 1);
});

test('turn forty leaves a final market; no extra journeys, but trading and orders remain legal', () => {
  let s = finish(initial()); assert.equal(s.status, 'lastMarket'); assert.equal(E.act(s, { type: 'work' }).code, 'lastMarket'); assert.equal(E.act(s, { type: 'travel', to: 2 }).code, 'lastMarket');
  s = apply(s, { type: 'buy', good: 0, qty: 1 }); s = apply(s, { type: 'sell', good: 0, qty: 1 });
  const o = s.orders[0]; s.city = o.city; s.visited[o.city] = true; s.cargo[o.good] = o.qty; s = apply(s, { type: 'deliver', id: o.id }); assert.equal(s.turn, 40);
});

test('every charter goal is necessary for victory; wealth equality is sufficient', () => {
  const s = winning(); assert.equal(E.goals(s).met, true); assert.equal(apply(s, { type: 'settle' }).status, 'won');
  for (const field of ['cash', 'delivered', 'visited']) { const fail = copy(s); if (field === 'visited') fail.visited[2] = false; else fail[field]--; assert.equal(E.goals(fail).met, false); assert.equal(apply(fail, { type: 'settle' }).status, 'lost'); }
});

test('wealth values cargo by actual sequential sale prices and excludes spent upgrades', () => {
  let s = initial(); s = apply(s, { type: 'buy', good: 2, qty: 10 });
  const expected = s.cash + E.quote(s, 2, 10, 'sell'); assert.equal(E.wealth(s), expected);
  s.cash = 5000; const before = E.wealth(s); s = apply(s, { type: 'upgrade', upgrade: 'guard' }); assert.equal(E.wealth(s), before - 350);
});

test('early settlement only succeeds after all goals; free mode cannot settle', () => {
  assert.equal(E.act(initial(), { type: 'settle' }).code, 'notReady');
  const s = initial(); s.cash = 14000; s.delivered = 3; s.visited.fill(true); assert.equal(apply(s, { type: 'settle' }).status, 'won');
  assert.equal(E.act(initial(2, 'free'), { type: 'settle' }).code, 'notReady');
});

test('finished games reject play, both outcomes can continue with all possessions intact', () => {
  for (let s of [winning(), finish(initial())]) {
    s = apply(s, { type: 'settle' }); const prior = copy(s);
    for (const action of [{ type: 'buy', good: 0, qty: 1 }, { type: 'work' }, { type: 'deliver', id: s.orders[0].id }, { type: 'upgrade', upgrade: 'guard' }, { type: 'settle' }]) assert.equal(E.act(s, action).code, 'finished');
    s = apply(s, { type: 'continue' }); assert.equal(s.mode, 'free'); assert.equal(s.status, 'active'); assert.equal(s.cash, prior.cash); assert.equal(s.rng, prior.rng); assert.deepEqual(s.cargo, prior.cargo); assert.deepEqual(s.upgrades, prior.upgrades);
    assert.equal(s.award.status, prior.status); s = apply(s, { type: 'work' }); assert.equal(s.turn, 41); assert.equal(E.act(s, { type: 'continue' }).code, 'notFinished');
  }
});

test('hard charter has its own higher goals and free mode passes forty turns', () => {
  const hard = initial(27, 'guild'); hard.cash = 14000; hard.delivered = 3; hard.visited.fill(true); assert.equal(E.goals(hard).met, false);
  hard.cash = 26000; hard.delivered = 6; assert.equal(apply(hard, { type: 'settle' }).status, 'won');
  let free = initial(27, 'free'); for (let n = 0; n < 55; n++) free = apply(free, { type: 'work' }); assert.equal(free.status, 'active'); assert.equal(free.turn, 55);
});

test('restart with the same seed restores all starting resources, orders and RNG', () => {
  const s = initial(372); const changed = apply(apply(s, { type: 'buy', good: 2, qty: 10 }), { type: 'travel', to: 1 });
  assert.deepEqual(E.create({ seed: changed.seed, mode: changed.mode }), s);
});

test('save round-trip preserves the full world and next random outcome', () => {
  let s = initial(1024); s = apply(s, { type: 'buy', good: 2, qty: 15 }); s = apply(s, { type: 'travel', to: 2, style: 'careful' });
  const loaded = E.deserialize(E.serialize(s)); assert.deepEqual(loaded, s);
  const action = { type: 'travel', to: 3, style: 'swift' }; assert.deepEqual(E.act(s, action), E.act(loaded, action));
  for (const end of ['won', 'lost']) { const final = apply(end === 'won' ? winning() : finish(initial()), { type: 'settle' }); assert.deepEqual(E.deserialize(E.serialize(final)), final); }
});

test('malformed, oversized and inconsistent saves are rejected without throwing', () => {
  for (const input of ['', 'undefined', '{', '{}', 'null', '[]', 'x'.repeat(100001), 7, null]) assert.equal(E.deserialize(input), null);
  const corruptions = [s => s.cash = -1, s => s.cash = '1200', s => s.cargo[0] = 76, s => s.cargo = [], s => s.rng = 0, s => s.version = 2, s => s.mode = 'x', s => s.status = 'won', s => s.day = 0, s => s.turn = 41, s => s.upgrades.wagon = 99, s => s.markets[0].stock[0] = -1, s => s.markets[0].noise[0] = 200, s => s.orders[1].id = s.orders[0].id, s => s.orders[0].due = -1, s => s.orders = [], s => s.log[0].data = null, s => s.log[0].key = 'script', s => s.lastEvent = { key: 'find', qty: -1 }, s => s.award = { mode: 'free' }];
  for (const mutate of corruptions) { const wrapper = JSON.parse(E.serialize(initial())); mutate(wrapper.state); assert.equal(E.deserialize(JSON.stringify(wrapper)), null, mutate.toString()); }
});

test('100 seeded random action sequences preserve all resource and save invariants', () => {
  for (let seed = 1; seed <= 100; seed++) {
    let s = initial(seed, 'free'), rng = seed;
    const rnd = n => { rng = (Math.imul(rng, 1664525) + 1013904223) >>> 0; return rng % n; };
    for (let step = 0; step < 120; step++) {
      const good = rnd(6), type = rnd(7), action = type < 2 ? { type: type ? 'sell' : 'buy', good, qty: rnd(35) + 1 } : type === 2 ? { type: 'travel', to: rnd(6), style: E.STYLES[rnd(3)] } : type === 3 ? { type: 'upgrade', upgrade: ['wagon', 'guard', 'scout'][rnd(3)] } : type === 4 ? { type: 'deliver', id: s.orders[rnd(3)].id } : type === 5 ? { type: 'work' } : { type: 'buy', good, qty: -2 };
      const before = JSON.stringify(s), result = E.act(s, action); assert.equal(JSON.stringify(s), before, 'input mutated'); s = result.state;
      assert.equal(E.validate(s), true, 'seed ' + seed + ' step ' + step); assert.ok(s.cash >= 0); assert.ok(E.load(s) <= E.capacity(s));
      if (step % 20 === 0) assert.deepEqual(E.deserialize(E.serialize(s)), s);
    }
  }
});

test('all fourteen dictionaries have complete text and identical interpolation fields', () => {
  const base = dictionaries.en, keys = Object.keys(base).sort(); assert.equal(languages.length, 14);
  const variables = text => (text.match(/\{\w+\}/g) || []).sort();
  for (const lang of languages) {
    assert.deepEqual(Object.keys(dictionaries[lang]).sort(), keys);
    for (const key of keys) { assert.equal(typeof dictionaries[lang][key], 'string', lang + ':' + key); assert.ok(dictionaries[lang][key].length); assert.deepEqual(variables(dictionaries[lang][key]), variables(base[key]), lang + ':' + key); }
  }
});

test('a quote-only planning player wins the standard charter from five fresh seeds', () => {
  const { simulate } = require('./balance-check.cjs');
  for (const seed of [1, 7, 27, 2026, 8675309]) {
    const run = simulate(seed); assert.equal(run.status, 'won', 'seed ' + seed);
    let s = initial(seed);
    for (const action of run.actions) s = apply(s, action);
    assert.equal(s.status, 'won'); assert.equal(s.turn, 40); assert.ok(E.goals(s).met); assert.deepEqual(s, run.state);
  }
});

test('guild victory is achievable without injected money; a weaker route can fail the higher target', () => {
  const { simulate } = require('./balance-check.cjs');
  const win = simulate(27, 'guild'); assert.equal(win.status, 'won'); assert.ok(win.wealth >= 26000);
  const loss = simulate(2026, 'guild'); assert.equal(loss.status, 'lost'); assert.ok(loss.wealth < 26000);
  assert.equal(E.act(loss.state, { type: 'continue' }).state.mode, 'free');
});
