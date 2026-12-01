const assert = require('node:assert/strict');
const E = require('./engine.js');
function travel(s, to, log) {
  assert.ok(E.setTarget(s, to.x, to.y), 'a legal route exists');
  let steps = 0, stuck = 0, old = { ...s.player };
  while (s.status === 'active' && (s.route.length || E.distance(s.player, to) > 12 || E.distance(s.cart, s.player) > 20)) {
    if (s.guards.some(g => !g.stunned && !g.cooldown && E.distance(g, s.player) < 110)) E.pulse(s);
    E.tick(s, {}, 1 / 30); steps++;
    if (steps % 300 === 0) {
      stuck = E.distance(s.player, old) < 5 ? stuck + 1 : 0; old = { ...s.player };
      if (stuck > 2) throw new Error(`stuck at ${JSON.stringify(s.player)}, cart ${JSON.stringify(s.cart)}, target ${JSON.stringify(to)}, next ${JSON.stringify(s.route[0])}`);
    }
    assert.ok(steps < 16000, 'journey terminates');
  }
  if (log) log.steps += steps;
  assert.equal(s.status, 'active', `night ${s.night + 1} failed: ${s.reason} at ${s.elapsed.toFixed(1)}s / ${s.delivered}/${s.quota}`);
}
function solveCampaign(seed) {
  let s = E.create(seed), log = { steps: 0, loads: 0, deliveries: 0, warnings: 0, nights: [], checkpoints: [] };
  for (let night = 0; night < 5; night++) {
    E.start(s); let decisions = 0;
    while (s.delivered < s.quota) {
      const aboard = E.cargo(s), needed = s.quota - s.delivered;
      const options = s.items.filter(i => i.status === 'loose' && i.weight + E.weight(s) <= E.capacity(s)).map(i => ({ i, route: E.path(s, s.player, i).length })).sort((a, b) => (a.route + 3) / (E.worth(a.i) / a.i.weight) - (b.route + 3) / (E.worth(b.i) / b.i.weight));
      if (aboard.length && (!options.length || E.weight(s) >= E.capacity(s) - 1 || aboard.reduce((n, i) => n + E.worth(i), 0) >= needed)) {
        travel(s, s.dock, log); assert.equal(E.interact(s), true); log.deliveries++;
      } else {
        assert.ok(options.length, 'salvage remains');
        travel(s, options[0].i, log);
        assert.equal(E.interact(s), true, 'load reachable object'); log.loads++;
      }
      assert.ok(++decisions < 150, 'quota can be reached in finite decisions');
    }
    travel(s, s.dock, log); assert.equal(E.extract(s), true, 'quota extraction succeeds');
    assert.equal(E.extract(s), false, 'no double extraction'); log.checkpoints.push(E.serialize(s));
    log.warnings += s.warnings; log.nights.push({ seconds: Math.round(s.elapsed), delivered: s.delivered, quota: s.quota });
    const restored = E.restore(E.serialize(s)); assert.ok(restored, 'completed night saves safely'); s = restored;
    if (night < 4) { for (const key of ['rack', 'tool', 'padding']) if (E.buy(s, key)) break; s = E.next(s); }
  }
  assert.equal(s.status, 'complete'); assert.equal(s.history.length, 5);
  return { s, log };
}

module.exports = { travel, solveCampaign };
