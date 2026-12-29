'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('./engine.js');

function battle(seed = 'river-post') { const s = E.newRun(seed); E.chooseRoute(s, 0); return s; }
function settle(s) { for (let n = 0; n < 1500 && ['shot', 'enemy'].includes(s.phase); n++) E.advance(s, E.DT); assert.ok(!['shot', 'enemy'].includes(s.phase), 'shot and counterattack must finish'); }
function orbIndex(s, type) {
  const inHand = s.hand.findIndex(id => E.orbFor(s, id).type === type); if (inHand >= 0) return inHand;
  // Unit scenarios can arrange a legal draw partition to exercise a named orb.
  const inDraw = s.draw.findIndex(id => E.orbFor(s, id).type === type); assert.ok(inDraw >= 0); [s.hand[0], s.draw[inDraw]] = [s.draw[inDraw], s.hand[0]]; return 0;
}

test('same seed reproduces boards, draw order and random state', () => {
  const a = battle('same'), b = battle('same'), c = battle('different');
  assert.deepEqual(a, b); assert.notDeepEqual(a.pegs, c.pegs);
  assert.equal(E.routeOptions(E.newRun('same')).length, 2);
});

test('launch guards phases, invalid angles and absent hand slots', () => {
  const s = E.newRun('input'); assert.equal(E.launch(s, 0), false);
  E.chooseRoute(s, 0); const before = E.serialize(s);
  assert.equal(E.launch(s, NaN), false); assert.equal(E.launch(s, 0, 8), false); assert.equal(E.serialize(s), before);
  assert.equal(E.launch(s, 100), true); assert.ok(s.shot.vx <= Math.sin(1.12) * 430 + 1e-8);
  assert.equal(E.launch(s, 0), false); assert.equal(s.stats.shots, 1);
});

test('fixed 120 Hz steps are independent of frame chunk size', () => {
  const a = battle('fixed'), b = E.clone(a), c = E.clone(a);
  for (const s of [a, b, c]) E.launch(s, -.427, 0);
  for (let i = 0; i < 120; i++) E.advance(a, 1 / 120);
  for (let i = 0; i < 60; i++) E.advance(b, 1 / 60);
  for (let i = 0; i < 80; i++) E.advance(c, 1 / 80);
  for (const s of [a, b, c]) s.accumulator = 0;
  assert.deepEqual(a, b); assert.deepEqual(a, c);
  settle(a); settle(b); settle(c); assert.deepEqual(a, b); assert.deepEqual(b, c);
});

test('each ordinary peg triggers once until a refresh; refresh itself is one-use', () => {
  const s = battle('pegs'); E.launch(s, 0); const p = s.pegs.find(x => x.type === 'normal'), r = s.pegs.find(x => x.type === 'refresh');
  assert.equal(E.hitPeg(s, p), true); assert.equal(E.hitPeg(s, p), false); assert.equal(s.shot.hits, 1);
  assert.equal(E.hitPeg(s, r), true); assert.equal(r.active, false); assert.equal(p.active, true);
  assert.equal(E.hitPeg(s, r), false); assert.equal(E.hitPeg(s, p), true); assert.equal(s.shot.hits, 3);
});

test('critical damage applies retroactively and needle/lens have real multipliers', () => {
  const s = battle('crit'); E.launch(s, 0, orbIndex(s, 'needle'));
  const normal = s.pegs.find(x => x.type === 'normal'); E.hitPeg(s, normal); assert.equal(E.shotDamage(s), 3);
  E.hitPeg(s, s.pegs.find(x => x.type === 'crit')); assert.equal(E.shotDamage(s), 18);
  s.relics.push('lens'); assert.equal(E.shotDamage(s), 21);
  s.relics.push('bell'); E.hitPeg(s, s.pegs.find(x => x.type === 'refresh')); assert.equal(E.shotDamage(s), 40);
});

test('a peg is still hittable after crossing its separation margin', () => {
  const s = battle('approach'); E.launch(s, 0);
  const p = s.pegs.find(peg => peg.type === 'normal');
  // First frame ends 14px away. The ball enters the 13px hit radius next frame.
  Object.assign(s.shot, { x: p.x, y: p.y - 16, vx: 0, vy: 240 });
  E.advance(s, E.DT);
  assert.equal(s.shot.hits, 0);
  assert.equal(s.shot.contacts.includes(p.id), false);
  E.advance(s, E.DT);
  assert.equal(s.shot.hits, 1);
  assert.equal(p.active, false);
  assert.ok(s.shot.vy < 0, 'incoming marble must bounce off the peg');
});
test('physics cannot repeatedly score a stationary contact', () => {
  const s = battle('contact'); E.launch(s, 0); const peg = s.pegs.find(p => p.type === 'normal');
  s.shot.x = peg.x; s.shot.y = peg.y - 12; s.shot.vx = 0; s.shot.vy = 5;
  E.advance(s, E.DT); assert.equal(s.shot.hits, 1);
  const count = s.shot.hits; E.advance(s, E.DT); assert.equal(s.shot.hits, count);
});

test('all sampled angles leave the board and finish the enemy turn', () => {
  for (let seed = 0; seed < 5; seed++) for (let i = 0; i <= 40; i++) {
    const s = battle('escape-' + seed); E.launch(s, -1.12 + i * 2.24 / 40, i % 3); settle(s);
    assert.ok(['combat', 'reward', 'lost'].includes(s.phase)); assert.ok(Number.isFinite(s.hp));
  }
});

test('an exactly centered, near-zero-speed marble is expelled', () => {
  const s = battle('stall'); E.launch(s, 0); s.shot.vx = 0; s.shot.vy = 0; s.shot.x = s.pegs[0].x; s.shot.y = s.pegs[0].y - 13;
  settle(s); assert.notEqual(s.phase, 'shot');
});

test('enemy intention and ward block match combat damage', () => {
  const s = battle('ward'); s.enemies[0].hp = s.enemies[0].maxHp = 2000;
  const hp = s.hp; E.launch(s, 0, orbIndex(s, 'ward')); settle(s);
  assert.equal(s.last.enemyDamage, Math.max(0, 4 - s.last.blocked)); assert.equal(s.hp, hp - s.last.enemyDamage); assert.equal(s.turn, 1);
  assert.deepEqual(E.intent({ turn: 2, attack: 4 }, 0), { kind: 'guard', amount: 10 });
  assert.deepEqual(E.intent({ turn: 3, attack: 4 }, 0), { kind: 'attack', amount: 7 });
});

test('defeated enemies never counterattack; living enemies can end the run', () => {
  const a = battle('victory'); a.enemies[0].hp = 1; E.launch(a, 0, orbIndex(a, 'stone')); settle(a);
  assert.equal(a.phase, 'reward'); assert.equal(a.turn, 0); assert.equal(a.stats.wins, 1);
  const b = battle('defeat'); b.hp = 1; b.enemies[0].hp = b.enemies[0].maxHp = 2000; E.launch(b, 0, orbIndex(b, 'stone')); settle(b);
  assert.equal(b.phase, 'lost'); assert.equal(b.hp, 0); assert.equal(E.launch(b, 0), false);
});

test('draw, hand and discard stay a duplicate-free deck partition over many turns', () => {
  const s = battle('bag'); s.enemies[0].hp = s.enemies[0].maxHp = 2000; s.enemies[0].attack = 0;
  assert.equal(s.deck.length, 4); assert.equal(s.draw.length, 1); const firstUsed = s.hand[0];
  for (let i = 0; i < 12; i++) { E.launch(s, .8, i % s.hand.length); settle(s); const ids = [...s.hand, ...s.draw, ...s.discard]; assert.equal(ids.length, s.deck.length); assert.equal(new Set(ids).size, s.deck.length); assert.equal(s.hand.length, 3); if (i === 0) assert.ok(!s.hand.includes(firstUsed), 'the first marble cannot be immediately redrawn'); }
});

test('rest/shop costs, max upgrades, removal floor and no double purchase', () => {
  const s = E.newRun('shop'); s.node = 2; E.chooseRoute(s, 1); s.hp = 60;
  assert.equal(E.buy(s, 'heal'), true); assert.equal(s.hp, 95); assert.equal(s.gold, 10); assert.equal(E.buy(s, 'heal'), false);
  assert.equal(E.buy(s, 'upgrade', 1), false); assert.equal(s.deck[0].level, 1);
  s.gold = 100; assert.equal(E.buy(s, 'remove', 1), true); assert.equal(s.deck.length, 3); assert.equal(E.buy(s, 'remove', 2), false);
  assert.equal(E.leaveShop(s), true); assert.equal(s.node, 3);
  const r = E.newRun('camp'); r.node = 2; E.chooseRoute(r, 0); r.deck[0].level = 3;
  assert.equal(E.rest(r, 1, 1), false); assert.equal(r.phase, 'rest'); assert.equal(E.rest(r, 1, 2), true); assert.equal(r.deck[1].level, 2);
  const floor = E.newRun('floor'); floor.node = 2; E.chooseRoute(floor, 1); floor.deck = floor.deck.slice(0, 2); floor.gold = 100; assert.equal(E.buy(floor, 'remove', 1), false); assert.equal(floor.deck.length, 2);
});

// Fixed version-1 save made by the pre-hardening engine after two real battles
// and legal upgrade/remove purchases; do not regenerate it with the new engine.
const legacyShopRaw = require('node:fs').readFileSync(require('node:path').join(__dirname, 'fixtures/shop-v1-before-hardening.json'), 'utf8');

test('shop rejects inherited and non-string purchase IDs atomically without coercion', () => {
  let coercions = 0;
  const coercible = { [Symbol.toPrimitive]() { coercions++; return 'heal'; } };
  const invalid = [...Object.getOwnPropertyNames(Object.prototype), '', 'Heal', ' heal', 'heal ', 'repair', null, undefined, 0, 20, NaN, Infinity, true, [], ['heal'], [['heal']], ['heal', 'upgrade'], {}, Object.create(null), new String('heal'), Symbol('heal'), 1n, () => 'heal', coercible];
  for (const [index, kind] of invalid.entries()) {
    const s = E.restore(legacyShopRaw); assert.ok(s); s.gold = 100; s.hp = 60;
    const before = E.clone(s), bytes = E.serialize(s);
    assert.equal(E.buy(s, kind, 1), false, `invalid kind ${index}`);
    assert.deepEqual(s, before, `invalid kind ${index} must not mutate any state`);
    assert.equal(E.serialize(s), bytes); assert.equal(s.rng, before.rng); assert.equal(s.gold, 100);
  }
  assert.equal(coercions, 0, 'untrusted input must never be coerced to a property key');
});

test('shop save validation rejects inherited keys and nested bought entries with correct checksums', () => {
  const invalid = [...Object.getOwnPropertyNames(Object.prototype), '', 'Heal', 'heal ', 'repair', [], ['heal'], [['heal']], ['heal', 'upgrade'], {}, null, true, 20];
  for (const [index, entry] of invalid.entries()) {
    const s = E.restore(legacyShopRaw); assert.ok(s); s.shop.bought = ['upgrade', entry];
    const raw = E.serialize(s); // A fresh correct checksum isolates semantic validation.
    assert.equal(E.valid(s), false, `bought entry ${index}`);
    assert.equal(E.restore(raw), null, `bought entry ${index} must not survive restore`);
    assert.equal(E.serialize(s), raw, 'validation must not rewrite the supplied snapshot');
  }
});

test('legacy shop saves and all five legal purchases restore and continue deterministically', () => {
  const old = JSON.parse(legacyShopRaw), restored = E.restore(legacyShopRaw);
  assert.equal(old.version, 1); assert.deepEqual(restored, old.data); assert.deepEqual(restored.shop.bought, ['upgrade', 'remove']);
  const oldBytes = E.serialize(restored); assert.equal(E.buy(restored, 'upgrade', 1), false); assert.equal(E.serialize(restored), oldBytes);
  const kinds = ['heal', 'upgrade', 'recruit', 'relic', 'remove'];
  assert.deepEqual(Object.keys(E.PRICES), kinds);
  for (const kind of kinds) {
    const s = E.restore(legacyShopRaw); s.shop.bought = []; s.gold = 100; s.hp = 60;
    const id = kind === 'upgrade' ? s.deck.find(o => o.level < 3).id : s.deck[0].id;
    const before = E.clone(s); assert.equal(E.buy(s, kind, id), true);
    assert.equal(s.gold, 100 - E.PRICES[kind]); assert.equal(s.rng, before.rng); assert.deepEqual(s.shop.bought, [kind]);
    if (kind === 'heal') assert.equal(s.hp, 95);
    if (kind === 'upgrade') assert.equal(E.orbFor(s, id).level, E.orbFor(before, id).level + 1);
    if (kind === 'recruit') assert.equal(s.deck.length, before.deck.length + 1);
    if (kind === 'relic') assert.ok(s.relics.includes(before.shop.relic));
    if (kind === 'remove') assert.equal(s.deck.length, before.deck.length - 1);
    const resumed = E.restore(E.serialize(s)); assert.deepEqual(resumed, s);
    const purchased = E.serialize(s); assert.equal(E.buy(s, kind, id), false); assert.equal(E.serialize(s), purchased);
    for (const run of [s, resumed]) {
      assert.equal(E.leaveShop(run), true); assert.equal(E.chooseRoute(run, 0), true);
      assert.equal(E.launch(run, .37, 0), true); settle(run); assert.equal(E.valid(run), true);
    }
    assert.deepEqual(resumed, s, `${kind} must preserve the next board, draw, physics and RNG`);
  }
});

test('ruin health cost cannot kill and the reward is seed reproducible', () => {
  const a = E.newRun('ruin'); a.node = 4; E.chooseRoute(a, 0); a.hp = 12;
  assert.equal(E.eventChoice(a, 1), false); assert.equal(a.phase, 'event'); a.hp = 60;
  const b = E.clone(a); E.eventChoice(a, 1); E.eventChoice(b, 1); assert.deepEqual(a, b); assert.equal(a.relics.length, 1);
});

test('comet splash, bloom healing and enemy shields resolve from actual hits', () => {
  const comet = battle('splash'); const id = comet.hand[0]; E.orbFor(comet, id).type = 'comet';
  comet.enemies[0].hp = comet.enemies[0].maxHp = 2000; comet.enemies[0].shield = 15;
  comet.enemies.push({ type: 'inkwing', hp: 500, maxHp: 500, shield: 4, attack: 0, turn: 0 });
  E.launch(comet, 0, 0); settle(comet);
  assert.equal(comet.enemies[0].hp, 2000 - Math.max(0, comet.last.damage - 15));
  assert.equal(comet.enemies[1].hp, 500 - Math.max(0, Math.floor(comet.last.damage * .6) - 4));
  const bloom = battle('bloom'); E.orbFor(bloom, bloom.hand[0]).type = 'bloom'; bloom.hp = 50; bloom.enemies[0].attack = 0; bloom.enemies[0].hp = bloom.enemies[0].maxHp = 2000;
  E.launch(bloom, 0, 0); settle(bloom); assert.equal(bloom.hp, 50 + Math.min(7, Math.floor(bloom.last.hits / 2)));
});

test('empty bag reshuffle, full bag cap and collected relic shop are safe', () => {
  const s = E.newRun('full-shop'); s.node = 2; s.relics = E.RELICS.slice(); s.maxHp = 130; E.chooseRoute(s, 1); s.gold = 100;
  assert.equal(s.shop.relic, null); assert.equal(E.buy(s, 'relic'), false); assert.equal(s.gold, 100);
  while (s.deck.length < 8) s.deck.push({ id: s.nextId++, type: 'stone', level: 1 });
  assert.equal(E.buy(s, 'recruit'), false); assert.equal(s.deck.length, 8);
  const event = E.newRun('full-event'); event.node = 4; event.relics = E.RELICS.slice(); event.maxHp = 130; E.chooseRoute(event, 0); const hp = event.hp, gold = event.gold;
  assert.equal(E.eventChoice(event, 1), true); assert.equal(event.hp, hp - 12); assert.equal(event.gold, gold + 45);
});

test('refresh pegs recharge and a sparse board resets before the next turn', () => {
  const s = battle('recharge'); s.enemies[0].hp = s.enemies[0].maxHp = 2000;
  for (const peg of s.pegs) peg.active = false;
  E.launch(s, 0); settle(s); assert.equal(s.pegs.filter(p => p.active).length, 56);
  const before = E.clone(s); for (const p of s.pegs) if (p.type === 'refresh') p.active = false;
  E.launch(s, .6); settle(s); assert.ok(s.pegs.filter(p => p.type === 'refresh').every(p => p.active)); assert.ok(s.turn > before.turn);
});

test('mid-flight save restores exact later physics, combat and RNG', () => {
  const a = battle('save-flight'); E.launch(a, .32, 1); E.advance(a, .713);
  const b = E.restore(E.serialize(a)); assert.ok(b); assert.deepEqual(a, b); settle(a); settle(b); assert.deepEqual(a, b);
  assert.ok(E.restore(E.serialize(a)));
});

test('corrupt, truncated, foreign and malformed snapshots safely return null', () => {
  for (const raw of [null, '', '{', '{}', 'null', '[]', '{"version":99}', E.serialize(E.newRun('ok')).slice(0, -8)]) assert.equal(E.restore(raw), null);
  const cases = [s => s.hp = -1, s => s.rng = 0, s => s.deck[0].type = 'unknown', s => s.deck[0].level = 99, s => s.deck.push(s.deck[0]), s => s.relics = ['missing'], s => s.stats = null, s => s.pegs = null, s => s.phase = 'nonsense', s => s.history = {}, s => s.node = 7, s => s.phase = 'won', s => s.phase = 'lost'];
  for (const mutate of cases) { const s = E.newRun('bad'); mutate(s); assert.equal(E.restore(E.serialize(s)), null); }
  const valid = E.serialize(E.newRun('ok')); assert.equal(E.restore(valid.replace('"hp":110', '"hp":109')), null);
});

test('restart uses a clean run and replaying its seed returns the same first battle', () => {
  const first = battle('restart'), progressed = E.clone(first); E.launch(progressed, .5); settle(progressed);
  const restarted = E.newRun(progressed.seed); assert.equal(restarted.stats.shots, 0); assert.equal(restarted.hp, 110); assert.equal(restarted.phase, 'map'); E.chooseRoute(restarted, 0); assert.deepEqual(restarted, first);
});

// Lookahead plays only public actions on the real board. No HP, damage, RNG,
// progress, reward, or victory fields are edited during the complete runs below.
function planShot(s) {
  let best = null;
  for (let hand = 0; hand < s.hand.length; hand++) for (let sample = 0; sample <= 24; sample++) {
    const angle = -1.1 + sample * 2.2 / 24, preview = E.clone(s);
    E.launch(preview, angle, hand); settle(preview);
    const damage = s.enemies.reduce((sum, e, i) => sum + e.hp - preview.enemies[i].hp, 0);
    const survival = preview.hp - s.hp;
    const score = damage + survival * 2.5 + (preview.phase === 'reward' ? 50 : 0) - (preview.phase === 'lost' ? 10000 : 0);
    if (!best || score > best.score) best = { hand, angle, score };
  }
  return best;
}
function playCampaign(seed) {
  let s = E.newRun(seed), actions = 0;
  while (!['won', 'lost'].includes(s.phase) && actions++ < 600) {
    if (s.phase === 'map') E.chooseRoute(s, 0);
    else if (s.phase === 'combat') { const shot = planShot(s); E.launch(s, shot.angle, shot.hand); settle(s); }
    else if (s.phase === 'reward') {
      const relic = s.rewards.findIndex(r => r.kind === 'relic');
      const upgrade = s.rewards.findIndex(r => r.kind === 'upgrade');
      const heal = s.rewards.findIndex(r => r.kind === 'heal');
      const priority = s.deck.filter(o => o.level < 3).sort((a, b) => a.level - b.level || ({ stone: 0, needle: 1, ward: 2, bloom: 3, comet: 4 }[a.type] - { stone: 0, needle: 1, ward: 2, bloom: 3, comet: 4 }[b.type]))[0];
      if (s.hp < 55 && heal >= 0) E.takeReward(s, heal);
      else if (upgrade >= 0 && priority) E.takeReward(s, upgrade, priority.id);
      else if (relic >= 0) E.takeReward(s, relic);
      else if (heal >= 0) E.takeReward(s, heal);
      else E.takeReward(s, 1);
    } else if (s.phase === 'rest') { const target = s.deck.find(o => o.level < 3); E.rest(s, s.hp < 75 || !target ? 0 : 1, target?.id); }
    else if (s.phase === 'event') E.eventChoice(s, s.hp > 60 ? 1 : 0);
    else throw new Error('Unhandled campaign phase: ' + s.phase);
    assert.equal(E.valid(s), true, 'every reached state is valid');
    // Every decision passes through real serialization and restoration.
    const restored = E.restore(E.serialize(s)); assert.ok(restored); assert.deepEqual(restored, s); s = restored;
  }
  assert.equal(s.phase, 'won', `seed ${seed}, hp ${s.hp}, act ${s.act}, node ${s.node}, shots ${s.stats.shots}`);
  assert.equal(s.stats.nodes, 24); assert.equal(s.stats.wins, 18); assert.ok(s.stats.shots > 35); assert.ok(s.stats.hits > 200);
  return s;
}
test('complete three-act campaign through real shots, rewards and saved decisions (three seeds)', { timeout: 120000 }, () => {
  for (const seed of ['post-2026', 'moss-42', 'amber-77']) {
    const s = playCampaign(seed);
    console.log(`Campaign ${seed}: ${s.stats.shots} shots, ${s.stats.hits} hits, ${s.stats.wins} battles, HP ${s.hp}, ${s.stats.nodes} nodes.`);
  }
});

module.exports = { planShot, settle, playCampaign };
