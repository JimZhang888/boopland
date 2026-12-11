const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('./engine.js');
function fresh() { const game = new E.Game(() => .5); game.start(); game.accept(1); return game; }
function advance(game, ms) { while (ms > 0) { const step = Math.min(100, ms); game.tick(step); ms -= step; } }
function make(game, index = game.selected.recipe, quality = 60) {
  for (const item of E.RECIPES[index].parts) {
    assert.equal(game.add(item).ok, true, item);
    if (item === 'espresso') { advance(game, E.CONFIG.extractionMs * quality / 100); assert.equal(game.stopExtraction().ok, true); }
  }
}
test('all three drinks pay their exact prices, tips and consumed costs', () => {
  const g = fresh();
  for (let i = 0; i < 3; i++) {
    if (i) { advance(g, 1400); g.accept(i + 1); }
    assert.equal(g.selected.recipe, i); make(g); const result = g.serve();
    assert.equal(result.earned, E.RECIPES[i].price + 20); assert.equal(g.shift.cup, null);
  }
  assert.equal(g.shift.revenue, 480); assert.equal(g.shift.tips, 60);
  assert.equal(g.shift.cost, 26 + 40 + 48); assert.equal(g.shift.served, 3);
});
test('cannot add before taking an order/cup, duplicate parts or ingredients after sealing', () => {
  const g = new E.Game(); g.start(); assert.equal(g.add('cup').event, 'chooseOrder'); g.accept(1);
  assert.equal(g.add('milk').event, 'needCup'); g.add('cup'); const cost = g.shift.cost;
  assert.equal(g.add('cup').ok, false); assert.equal(g.shift.cost, cost);
  g.add('milk'); assert.equal(g.add('milk').event, 'alreadyAdded'); g.add('lid'); assert.equal(g.add('water').event, 'sealed');
  assert.equal(g.add('unknown').ok, false);
});
test('wrong recipe returns once, charges patience, and waste stays in the ledger', () => {
  const g = fresh(); make(g, 1); const cost = g.shift.cost, patience = g.selected.patience;
  assert.equal(g.serve().event, 'wrong'); assert.equal(g.selected.patience, patience - 10000); assert.equal(g.shift.revenue, 0);
  assert.equal(g.serve().event, 'remake'); assert.equal(g.shift.mistakes, 1);
  g.discard(); assert.equal(g.shift.cost, cost); assert.equal(g.shift.waste, 1); make(g); assert.equal(g.serve().ok, true);
});
test('extraction has early, good and late results; overrunning stops automatically', () => {
  for (const [quality, expected] of [[20, 'weak'], [60, 'good'], [90, 'bitter']]) {
    const g = fresh(); make(g, 0, quality); assert.equal(g.shift.cup.quality, expected); assert.equal(g.serve().ok, expected === 'good');
  }
  const g = fresh(); g.add('cup'); g.add('espresso'); assert.equal(g.add('milk').event, 'stopFirst'); advance(g, 4500);
  assert.equal(g.shift.cup.extraction, 100); assert.equal(g.shift.cup.extracting, false); assert.equal(g.shift.cup.quality, 'bitter');
});
test('pause freezes guests, arrivals and extraction, including restored saves', () => {
  const g = fresh(); g.add('cup'); g.add('espresso'); advance(g, 1200); g.pause(); const before = g.snapshot(); advance(g, 30000);
  assert.deepEqual(g.snapshot(), before); const restored = E.Game.restore(before); assert.equal(restored.paused, true); advance(restored, 30000); assert.deepEqual(restored.snapshot(), before);
  restored.pause(false); advance(restored, 1200); assert.equal(restored.stopExtraction().event, 'good');
});
test('queue never exceeds three, guests expire and unserved shifts finish', () => {
  const g = fresh(); advance(g, 43000); assert.equal(g.shift.orders.length, 3);
  for (let i = 0; i < 1000 && g.active; i++) { g.tick(1000); assert.ok(g.shift.orders.length <= 3); }
  assert.equal(g.state, 'closed'); assert.equal(g.shift.missed, 6); assert.equal(g.profile.cash, 300);
});
test('wrong order just before timeout clears the selected customer and closes exactly once', () => {
  const g = fresh(); make(g, 1); g.shift.arrived = 6; g.shift.missed = 5; g.selected.patience = 1;
  g.serve(); assert.equal(g.state, 'closed'); assert.equal(g.shift.missed, 6); const cash = g.profile.cash;
  assert.equal(g.close(), false); g.tick(1000); assert.equal(g.profile.cash, cash); assert.equal(g.shift.waste, 1);
});
test('stock runs out, paid refill works and negative funds do not softlock the next day', () => {
  const g = fresh(); for (let i = 0; i < 10; i++) { g.add('cup'); g.discard(); }
  assert.equal(g.add('cup').event, 'emptyStock'); assert.equal(g.restock().ok, true); assert.equal(g.shift.delivery, 60);
  assert.equal(g.shift.stock.cup, 4); assert.equal(g.restock().event, 'stockEnough');
  g.profile.cash = 0; g.close(); assert.equal(g.profile.cash, -90); assert.equal(g.nextDay(), true); assert.equal(g.profile.day, 2);
});
test('a full day settles once, upgrades have effects, and next day grows', () => {
  const g = fresh();
  while (g.state === 'playing') {
    if (!g.shift.orders.length) { advance(g, 1400); continue; }
    g.accept(g.shift.orders[0].id); make(g); assert.equal(g.serve().ok, true);
  }
  assert.equal(g.shift.served, 6); assert.equal(g.shift.missed, 0);
  assert.equal(g.profile.cash, 300 + g.shift.revenue + g.shift.tips - g.shift.cost); assert.equal(g.profile.totalServed, 6);
  const snapshot = g.snapshot(), restored = E.Game.restore(snapshot); assert.equal(restored.state, 'closed'); assert.equal(restored.close(), false);
  assert.equal(restored.buy('grinder'), true); assert.deepEqual(restored.zone, [34, 82]); assert.equal(restored.buy('grinder'), false);
  assert.equal(restored.buy('unknown'), false); restored.profile.cash = 3000;
  assert.equal(restored.buy('seats'), true); assert.equal(restored.buy('fridge'), true); restored.nextDay(); assert.equal(restored.shift.target, 8); assert.equal(restored.patience, 96500);
  restored.accept(1); restored.add('cup'); restored.add('milk'); assert.equal(restored.shift.cost, 11); assert.equal(restored.buy('grinder'), false);
});
test('early closing charges all used ingredients and counts remaining guests', () => {
  const g = fresh(); g.add('cup'); g.add('milk'); g.pause(); g.close();
  assert.equal(g.shift.missed, 6); assert.equal(g.shift.waste, 1); assert.equal(g.profile.cash, 285);
  assert.equal(E.Game.restore(g.snapshot()).state, 'closed');
});
test('each daily special rewards its own band, accepts regular green, and keeps one stamp per drink', () => {
  for (const recipe of E.SPECIALS) {
    const g = new E.Game(() => 0);
    assert.equal(g.chooseSpecial(recipe.id), true);
    g.start();
    assert.equal(g.chooseSpecial('flatWhite'), false);
    for (let id = 1; id <= 6; id++) {
      g.accept(id);
      const chosen = E.RECIPES[g.selected.recipe];
      if (id === 4 || id === 6) assert.equal(chosen.id, recipe.id);
      make(g, g.selected.recipe, chosen.band ? (id === 4 ? 45 : recipe.band[0] + 1) : 60);
      const receipt = g.serve();
      assert.equal(receipt.tip, 20 + (id === 6 ? recipe.bonus : 0));
      if (id === 4) assert.deepEqual(g.profile.stamps, []);
      advance(g, 1400);
    }
    assert.equal(g.state, 'closed');
    assert.deepEqual(E.Game.restore(g.snapshot()).profile.stamps, [recipe.id]);
    g.nextDay(); g.accept(1); make(g, g.selected.recipe, recipe.band[1] - 1);
    assert.equal(g.serve().event, 'signature');
    assert.deepEqual(g.profile.stamps, [recipe.id]);
  }
});
test('express orders keep real-time patience and only pay a premium on successful delivery', () => {
  const g = fresh();
  assert.equal(g.callGuest().ok, true);
  assert.equal(g.callGuest().ok, false);
  const restored = E.Game.restore(g.snapshot()); restored.pause(false);
  advance(restored, 1000);
  assert.equal(restored.shift.orders[1].patience, 23000);
  restored.accept(2); make(restored);
  assert.equal(restored.serve().tip, 50);
  restored.callGuest(); advance(restored, 24100);
  assert.equal(restored.shift.missed, 1);
  assert.equal(restored.shift.tips, 50);
});
test('legacy shifts keep their original ticket, cash and extraction when the menu is introduced', () => {
  const old = fresh(); old.add('cup'); old.add('espresso'); advance(old, 1600);
  const raw = old.snapshot(); delete raw.profile.special; delete raw.profile.stamps;
  delete raw.shift.orders[0].express;
  const g = E.Game.restore(raw);
  assert.deepEqual(g.shift, raw.shift); assert.equal(g.paused, true);
  assert.deepEqual(g.profile.stamps, []); assert.equal(g.profile.special, 'flatWhite');
  g.pause(false); advance(g, 400); assert.equal(g.stopExtraction().event, 'good');
});
test('invalid or stale saves recover safely without trusting malformed values', () => {
  for (const raw of [null, {}, { version: 99 }, { version: 1, profile: { day: 'oops' } }]) assert.equal(E.Game.restore(raw).state, 'ready');
  const valid = fresh().snapshot();
  for (const mutate of [s => s.shift.orders[0].patience = -1, s => s.shift.orders.push(s.shift.orders[0]), s => s.shift.stock.cup = 'infinite', s => s.profile.cash = Infinity, s => s.shift.cup = { parts: ['cup', 'script'] }, s => s.shift.selected = 999]) {
    const raw = structuredClone(valid); mutate(raw); assert.equal(E.Game.restore(raw).state, 'ready');
  }
  const restored = E.Game.restore(valid); restored.profile.cash++; assert.equal(valid.profile.cash, 300);
});

test('a running shot stays on its own ticket across switches, refresh, and global stop', () => {
  let g = fresh(); g.callGuest(); g.add('cup'); g.add('espresso');
  g.accept(2); g.add('cup'); g.add('ice'); assert.equal(g.add('espresso').event, 'stopFirst');
  advance(g, 1500); const saved = g.snapshot(); g = E.Game.restore(saved);
  advance(g, 5000); assert.deepEqual(g.snapshot(), saved);
  g.pause(false); advance(g, 800); assert.equal(g.machineOrder.id, 1);
  assert.equal(g.stopExtraction().event, 'good'); assert.deepEqual(g.shift.cup.parts, ['cup','ice']);
  g.accept(1); assert.equal(g.shift.cup.quality, 'good');
  advance(g, 14000); g.accept(3); assert.equal(g.add('cup').event, 'benchFull');
  assert.equal(g.discard().ok, false); g.accept(2); g.discard(); g.accept(3); assert.equal(g.add('cup').ok, true);
});

test('expired parked cups are charged once; early closing counts both work spots', () => {
  const g = fresh(); g.callGuest(); g.add('cup'); g.accept(2); g.add('cup'); g.add('espresso'); g.accept(1);
  advance(g, 25000); assert.equal(g.shift.waste, 1); assert.equal(g.cupsInUse, 1); assert.equal(g.machineOrder, undefined);
  g.close(); assert.equal(g.shift.waste, 2); assert.equal(g.shift.cost, 26);
  const two = fresh(); two.callGuest(); two.add('cup'); two.accept(2); two.add('cup'); two.close(); assert.equal(two.shift.waste, 2);
});

test('pair bonus needs two sealed tickets, follows its ticket through a save, and expires', () => {
  for (const wait of [6000, 6100]) {
    let g = fresh(); g.callGuest(); make(g); g.accept(2); make(g); g.serve();
    assert.equal(g.shift.pair.id, 1);
    g = E.Game.restore(g.snapshot()); g.pause(false); g.accept(1); advance(g, wait);
    assert.equal(g.serve().event, wait === 6000 ? 'paired' : 'served');
    assert.equal(g.shift.progress, wait === 6000 ? 1 : 0);
  }
});

test('nine neighborhood tiers can be won through service, claimed once and replayed at tier three', () => {
  const g = new E.Game(() => .4);
  const serveTicket = id => {
    g.accept(id);
    const band = g.shotBand(g.selected);
    make(g, g.selected.recipe, band ? (band[0] + band[1]) / 2 : 55);
  };
  for (const route of [...E.ROUTES, 'gold']) {
    const levels = g.profile.book[route] ? [3] : [1, 2, 3];
    for (const tier of levels) {
      assert.ok(g.chooseRoute(route));
      if (g.state === 'ready') g.start(); else g.nextDay();
      const s = g.shift;
      assert.equal(s.goal, tier); assert.equal(g.chooseRoute('rush'), false);
      if (route === 'pairs' && tier > 1) assert.equal(s.orders.length, 2);
      if (route === 'rush' && tier > 1) { assert.ok(g.callGuest().ok); assert.ok(g.callGuest().ok); }
      const bands = new Set();
      while (g.active) {
        if (!s.orders.length) { advance(g, 1400); continue; }
        if (g.canCall && route !== 'gold') g.callGuest();
        const [a,b] = s.orders;
        if (route === 'pairs' && b) {
          serveTicket(a.id); serveTicket(b.id); g.serve(); g.accept(a.id); assert.equal(g.serve().event, 'paired');
        } else {
          const o = s.orders.find(ticket=>ticket.express) || a;
          serveTicket(o.id);
          if (g.shotBand(o)) bands.add(g.shotBand(o).join('-'));
          const receipt = g.serve(); assert.ok(receipt.ok);
          if (route === 'gold' && tier > 1 && g.shotBand(o)) assert.equal(receipt.tip, 20 + 20 + E.RECIPES[o.recipe].bonus);
        }
      }
      if (route === 'gold' && tier > 1) assert.ok(bands.size >= 2);
      assert.equal(s.served, s.target); assert.equal(s.progress, tier); assert.equal(s.grant, tier * 80);
      assert.equal(g.profile.book[route], tier); const saved = g.snapshot();
      assert.equal(g.close(), false); assert.deepEqual(E.Game.restore(saved).snapshot(), saved);
    }
  }
  assert.deepEqual(g.profile.book, {pairs:3,rush:3,gold:3});
});

test('older shifts settle with no retroactive contract, then opt into the new route book', () => {
  const raw = fresh().snapshot();
  for (const k of ['route','goal','grant','progress','pair']) delete raw.shift[k];
  delete raw.profile.route; delete raw.profile.book;
  const g = E.Game.restore(raw); g.pause(false); make(g); g.serve(); g.close();
  assert.equal(g.shift.grant, 0); assert.deepEqual(g.profile.book, {pairs:0,rush:0,gold:0});
  g.chooseRoute('rush'); g.nextDay(); assert.equal(g.shift.goal, 1);
});
