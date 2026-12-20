'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('./engine.js');
const P = require('./planner.js');

test('first trip suggests affordable salt and includes the loaded fare, without touching the seed', () => {
  for (let seed = 1; seed <= 100; seed++) {
    const s = E.create({ seed }), copy = E.serialize(s);
    const { good, qty, to, side } = P.pick(s, 'normal');
    assert.deepEqual([good, qty, to, side], [2, 20, 1, 'buy']);
    const plan = P.preview(s, good, qty, to, 'normal');
    assert.ok(plan.canLeave && plan.profit > 0);
    const loaded = E.act(s, { type: 'buy', good, qty }).state;
    const fare = E.route(loaded, to).fee;
    assert.equal(plan.fee, fare);
    assert.equal(plan.profit, E.quote(s, good, qty, 'sell', to) - (s.cash - loaded.cash) - fare);
    assert.equal(E.serialize(s), copy);
    const saved = E.deserialize(E.serialize(loaded));
    assert.equal(P.pick(saved, 'normal').side, 'buy');
    const arrival = E.act(loaded, { type: 'travel', to }).state;
    const next = P.pick(arrival, 'normal');
    assert.equal(next.side, 'sell');
    assert.equal(next.good, good);
    assert.equal(next.qty, arrival.cargo[good]);
  }
});

test('route, cargo, travel style and budget constrain suggestions in every town', () => {
  for (let from = 0; from < 6; from++) {
    const s = E.create({ seed: 19 });
    s.city = from; s.visited[from] = true;
    s.cash = 498;
    s.cargo[1] = 17;
    for (const style of E.STYLES) {
      for (let to = 0; to < 6; to++) {
        if (to === from) continue;
        for (let g = 0; g < 6; g++) {
          const plan = P.purchase(s, g, style, to);
          assert.ok(plan);
          const purchase = E.act(s, { type: 'buy', good: g, qty: plan.qty });
          assert.ok(purchase.ok);
          assert.equal(plan.to, to);
          assert.equal(plan.fee, E.route(purchase.state, to, style).fee);
          assert.ok(E.act(purchase.state, { type: 'travel', style, to }).ok);
        }
      }
    }
  }
});

test('empty shelves, full destination warehouses and unaffordable departures never promise a profit', () => {
  const s = E.create({ seed: 27 });
  s.markets[1].stock[2] = 120;
  assert.equal(P.purchase(s, 2, 'normal', 1), null);
  assert.equal(P.preview(s, 2, 10, 1, 'normal').profit, null);
  s.markets[1].stock[2] = 20; s.markets[1].cash = 1;
  assert.equal(P.preview(s, 2, 10, 1, 'normal').profit, null);
  s.markets[0].stock[2] = 0;
  assert.equal(P.purchase(s, 2, 'normal'), null);
  s.cash = E.quote(s, 1, 1);
  assert.equal(P.preview(s, 1, 1, 3, 'swift').canLeave, false);
  assert.equal(P.purchase(s, 1, 'swift'), null);
  assert.notEqual(P.pick(s, 'normal').to, s.city);
});

test('the destination of an order or accepted freight takes priority over resale', () => {
  const s = E.create({ seed: 27 }), order = s.orders[0];
  s.cargo[order.good] = order.qty;
  assert.equal(P.routeForLoad(s, 'normal'), order.city);
  s.city = order.city; s.visited[order.city] = true;
  assert.equal(P.localOrder(s), order);
  s.delivered = 2;
  const delivered = E.act(s, { type: 'deliver', id: order.id }).state;
  const relay = E.act(delivered, { type: 'relay' }).state;
  assert.equal(P.routeForLoad(relay, 'normal'), relay.relay.city);
  assert.equal(P.pick(relay, 'normal').to, relay.relay.city);
});

test('no suggested purchases for travel in the last market or after settlement', () => {
  let s = E.create();
  while (s.turn < 40) s = E.act(s, { type: 'work' }).state;
  assert.equal(P.purchase(s, 2, 'normal'), null);
  assert.equal(P.purchase(E.act(s, {type: 'settle'}).state, 2, 'normal'), null);
});

test('a single load shows the true cash change after each event, never a margin for partial sales', () => {
  const events = new Set();
  for (let seed = 1; seed <= 500; seed++) {
    const start = E.create({ seed });
    const loaded = E.act(start, { type: 'buy', good: 2, qty: 20 }).state;
    const arrival = E.act(loaded, { type: 'travel', to: 1 }).state;
    const qty = arrival.cargo[2];
    assert.equal(P.tripProfit(arrival, 2, qty - 1), null);
    if (E.load(arrival) !== qty) {
      assert.equal(P.tripProfit(arrival, 2, qty), null);
      continue;
    }
    const sold = E.act(arrival, { type: 'sell', good: 2, qty }).state;
    events.add(arrival.lastEvent.key);
    assert.equal(P.tripProfit(arrival, 2, qty), sold.cash - start.cash);
  }
  assert.equal(events.size, 6);
});
