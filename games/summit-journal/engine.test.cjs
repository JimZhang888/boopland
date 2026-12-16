const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const E = require('./engine.js');

function started(seed = 17423, pack = 'balanced') {
  const s = E.newGame(seed); assert.equal(E.leaveCamp(s, pack), true); return s;
}
function climb(s, id) {
  assert.equal(E.grip(s, id), true, `grip ${s.pitch}:${s.hold} → ${id}: ${s.last}`);
  assert.equal(s.phase, 'climbing', `unexpected fall at ${s.pitch}:${id}`);
  const feet = E.targets(s).sort((a, b) => {
    const ah = a.hand === id ? 0 : 100, bh = b.hand === id ? 0 : 100;
    return ah + a.cost - bh - b.cost;
  });
  assert.ok(feet.length, `support missing for ${s.pitch}:${id}`);
  assert.equal(E.step(s, feet[0].id), true); return feet[0].id;
}
function restFull(s) { while (s.stamina < 100 && E.isSafe(s)) assert.equal(E.rest(s), true); }
function finishPitch(s, timed = false) {
  for (let row = 1; row <= E.ROWS; row++) {
    restFull(s);
    if (s.stamina < 35 && s.inventory.food) E.consume(s, 'food');
    if (timed) for (let i = 0; i < 3; i++) E.tick(s, 1);
    assert.ok(E.canGrip(s, 'h' + row), `main path gap ${s.seed}/${s.pitch}/${row}`);
    assert.ok(E.grip(s, 'h' + row));
    if (timed) for (let i = 0; i < 3; i++) E.tick(s, 1);
    const target = E.targets(s).filter(f => f.hand === 'h' + row).sort((a, b) => a.cost - b.cost)[0];
    assert.ok(target, `foot gap ${s.seed}/${s.pitch}/${row}`);
    assert.ok(E.step(s, target.id));
    assert.notEqual(s.phase, 'fallen');
  }
}

test('four regions contain five full pitches, with deterministic scenery and supplies', () => {
  for (let p = 0; p < 20; p++) {
    const m = E.makePitch(875, p);
    assert.equal(m.stage, Math.floor(p / 5));
    assert.equal(m.hands.length, 28); assert.equal(m.feet.length, 56);
    assert.equal(m.height, 952);
    assert.deepEqual(m, E.makePitch(875, p));
    assert.equal(m.hands.filter(h => h.reward).length, 4);
  }
  assert.notDeepEqual(E.makePitch(875, 0), E.makePitch(876, 0));
});

test('grip range rejects impossible jumps without changing resources or position', () => {
  const s = started(), before = s.stamina;
  assert.equal(E.grip(s, 'h4'), false); assert.equal(s.pending, null);
  assert.equal(s.hold, 'h0'); assert.equal(s.stamina, before);
  assert.equal(E.grip(s, 'missing'), false);
  assert.equal(E.canGrip(s, 'h1'), true);
});

test('hand placement and foot placement are separate, physically constrained actions', () => {
  const s = started();
  assert.equal(E.grip(s, 'h1'), true); const afterGrip = s.stamina;
  assert.equal(s.hold, 'h0'); assert.equal(s.pending, 'h1');
  assert.equal(E.step(s, 'fh8L'), false); assert.equal(s.stamina, afterGrip);
  assert.equal(E.grip(s, 'h2'), false);
  assert.equal(E.step(s, 'fh1L'), true); assert.equal(s.hold, 'h1');
  assert.equal(s.pending, null); assert.equal(s.moves, 1); assert.ok(s.stamina < afterGrip);
});

test('cancelling a grip does not refund stamina', () => {
  const s = started(); E.grip(s, 'h1'); const spent = s.stamina;
  assert.equal(E.cancel(s), true); assert.equal(s.stamina, spent); assert.equal(s.hold, 'h0');
  assert.equal(E.cancel(s), false);
});

test('weight affects real reach and costs; consuming supplies lightens the pack', () => {
  const a = started(321, 'light'), b = started(321, 'stocked');
  assert.ok(E.weight(a) < E.weight(b)); assert.ok(E.reach(a) > E.reach(b));
  assert.ok(E.gripCost(a, 'h1') < E.gripCost(b, 'h1'));
  climb(b, 'h1'); const weight = E.weight(b), energy = b.stamina;
  E.consume(b, 'food'); assert.ok(E.weight(b) < weight); assert.ok(b.stamina > energy);
});

test('rest is instant on ledges, disallowed while hanging, and available at an anchor', () => {
  const s = started(); climb(s, 'h1');
  assert.equal(E.rest(s), false); const energy = s.stamina;
  E.piton(s); assert.equal(E.rest(s), true); assert.ok(s.stamina > energy);
  climb(s, 'h2'); climb(s, 'h3');
  assert.equal(E.isSafe(s), true); const before = s.stamina;
  E.rest(s); assert.equal(s.stamina, Math.min(100, before + 36));
});

test('time drains hanging stamina but ledges and pause freeze stamina safely', () => {
  const s = started(); E.tick(s, 1); assert.equal(s.stamina, 100);
  climb(s, 'h1'); const before = s.stamina;
  E.tick(s, 1); assert.ok(s.stamina < before);
  E.pause(s); const snapshot = E.serialize(s); E.tick(s, 1);
  assert.equal(E.serialize(s), snapshot); assert.equal(E.grip(s, 'h2'), false);
  E.pause(s, false); assert.equal(E.grip(s, 'h2'), true);
  const pending = s.stamina; E.tick(s, 1); assert.ok(pending - s.stamina > .9);
  assert.equal(E.tick(s, NaN), false);
});

test('weather changes deterministically and tea reduces weather expenditure', () => {
  const s = started(); assert.equal(E.weather(s).id, 'clear');
  for (let i = 0; i < 120; i++) E.tick(s, 1);
  assert.equal(E.weather(s).id, 'rain');
  const cost = E.gripCost(s, 'h1'); E.consume(s, 'tea');
  assert.ok(E.gripCost(s, 'h1') < cost); assert.equal(s.warmth, 100);
  E.tick(s, 1); assert.equal(s.warmth, 99);
});

test('unprotected exhaustion produces a real defeat, with camp recovery', () => {
  const s = started(); climb(s, 'h1');
  for (let i = 0; i < 600 && s.phase === 'climbing'; i++) E.tick(s, 1);
  assert.equal(s.phase, 'fallen'); assert.equal(s.falls, 1);
  assert.equal(E.grip(s, 'h2'), false);
  E.rescue(s); assert.equal(s.phase, 'camp'); assert.equal(s.hold, 'h0');
  assert.equal(s.stamina, 100); assert.equal(s.rescues, 1);
});

test('rope catches a fall within range and consumes its shock-loaded anchor', () => {
  const s = started(); E.piton(s); climb(s, 'h1'); climb(s, 'h2');
  assert.equal(E.protectedByRope(s), true);
  for (let i = 0; i < 600 && !s.catches; i++) E.tick(s, 1);
  assert.equal(s.catches, 1); assert.equal(s.phase, 'climbing');
  assert.equal(s.hold, 'h0'); assert.equal(s.foot, 'fh0L'); assert.equal(s.anchor, null);
  assert.ok(s.health < 100 && s.health > 0); assert.equal(s.stamina, 36);
});

test('rope length is finite, and an old anchor cannot protect an entire wall', () => {
  const s = started(); E.piton(s);
  climb(s, 'h1'); climb(s, 'h2'); climb(s, 'h3'); restFull(s); climb(s, 'h4');
  assert.equal(E.protectedByRope(s), false);
  for (let i = 0; i < 600 && s.phase === 'climbing'; i++) E.tick(s, 1);
  assert.equal(s.phase, 'fallen'); assert.equal(s.catches, 0);
});

test('side-route caches are collected exactly once, with a viable return route', () => {
  const s = started(); climb(s, 'h1'); climb(s, 'h2'); const stock = s.inventory.food;
  climb(s, 'b2'); assert.equal(s.inventory.food, stock + 1); restFull(s);
  climb(s, 'h2'); climb(s, 'b2'); assert.equal(s.inventory.food, stock + 1);
  climb(s, 'h3'); assert.equal(s.hold, 'h3');
});

test('loose rock risk is seeded and survives a save/load without rerolling', () => {
  let sawFall = false, sawSuccess = false;
  for (let seed = 1; seed <= 20; seed++) {
    const s = started(seed);
    for (let row = 1; row <= 9; row++) { restFull(s); if (s.stamina < 35) E.consume(s, 'food'); climb(s, 'h' + row); }
    const loaded = E.load(E.serialize(s)); assert.ok(loaded);
    E.grip(s, 'b9'); E.grip(loaded, 'b9');
    assert.equal(s.phase, loaded.phase); assert.equal(s.rng, loaded.rng); assert.equal(s.stamina, loaded.stamina);
    if (s.phase === 'fallen') sawFall = true; else sawSuccess = true;
  }
  assert.ok(sawFall && sawSuccess);
});

test('camp checkpoint advances only after all five pitches and restores that mountain', () => {
  const s = started();
  for (let p = 0; p < 5; p++) { finishPitch(s); E.nextPitch(s); }
  assert.equal(s.phase, 'camp'); assert.equal(s.pitch, 5); assert.equal(s.checkpoint.pitch, 5);
  E.leaveCamp(s, 'light'); finishPitch(s); E.nextPitch(s); climb(s, 'h1');
  E.rescue(s); assert.equal(s.pitch, 5); assert.equal(s.phase, 'camp');
  assert.deepEqual(s.inventory, E.PACKS.light); assert.equal(s.checkpoint.pack, 'light');
});

test('twenty seeded, timed expeditions complete through 4 camps and 280 genuine moves', () => {
  for (let seed = 1; seed <= 20; seed++) {
    let s = started(seed * 7307);
    let camps = 1;
    for (let p = 0; p < 20; p++) {
      finishPitch(s, true);
      if (p === 19) break;
      assert.equal(s.phase, 'pitchEnd'); E.nextPitch(s);
      if (s.phase === 'camp') { camps++; assert.ok(E.leaveCamp(s, 'balanced')); }
      s = E.load(E.serialize(s)); assert.ok(s, `save failed at pitch ${p}`);
    }
    assert.equal(camps, 4); assert.equal(s.phase, 'won'); assert.equal(s.moves, 280);
    assert.equal(s.falls, 0); assert.equal(E.grip(s, 'h9'), false); assert.equal(E.nextPitch(s), false);
    assert.equal(E.load(E.serialize(s)).phase, 'won');
  }
});

test('every safe main grip and matching foot is reachable in all weather, including heavy packs', () => {
  for (let seed = 1; seed <= 30; seed++) for (let p = 0; p < 20; p++) {
    // Geometry fixture: no victory is set here; the real campaign simulation above uses only actions.
    const s = started(seed, 'stocked'); s.pitch = p;
    for (const clock of [0, 55, 110, 165]) for (let row = 0; row < E.ROWS; row++) {
      s.weatherClock = clock; s.hold = 'h' + row; s.foot = 'fh' + row + 'L';
      assert.ok(E.canGrip(s, 'h' + (row + 1)), `hand gap ${seed}/${p}/${clock}/${row}`);
      assert.ok(E.canStep(s, 'fh' + (row + 1) + 'L', 'h' + (row + 1)), `foot gap ${seed}/${p}/${row}`);
    }
  }
});

test('save round trips a pending grip, resources, anchor, and checkpoint', () => {
  const s = started(1234); E.piton(s); E.grip(s, 'h1'); E.tick(s, .25);
  const restored = E.load(E.serialize(s)); assert.ok(restored);
  for (const k of Object.keys(s).filter(k => k !== 'last')) assert.deepEqual(restored[k], s[k], k);
  assert.equal(E.step(restored, 'fh1L'), true); assert.equal(restored.hold, 'h1');
});

test('malformed, forged, oversized, and out-of-bounds saves safely return null', () => {
  for (const raw of [null, '', '{', 'null', '[]', '{}', 'x'.repeat(50001)]) assert.equal(E.load(raw), null);
  const baseline = started();
  const mutations = [s => s.seed = 0, s => s.pitch = 20, s => s.stamina = -1, s => s.health = '100',
    s => s.hold = 'h99', s => s.foot = 'fh9L', s => s.pending = 'h10', s => s.inventory.food = 200,
    s => s.collected = ['99:b9'], s => s.collected = ['0:b2', '0:b2'], s => s.checkpoint.pitch = 5,
    s => s.checkpoint.pack = '__proto__', s => s.phase = 'won', s => s.anchor = { hold: 'h4', foot: 'fh0L' },
    s => s.weatherClock = Infinity, s => s.phase = 'alien', s => s.paused = 1];
  for (const mutate of mutations) {
    const s = structuredClone(baseline); mutate(s); assert.equal(E.load(E.serialize(s)), null);
  }
});

test('restart with the same seed resets all progression and preserves the route', () => {
  const s = started(951); climb(s, 'h1'); E.piton(s);
  const fresh = E.newGame(s.seed);
  assert.equal(fresh.moves, 0); assert.equal(fresh.phase, 'camp'); assert.equal(fresh.anchor, null);
  assert.equal(fresh.stamina, 100); assert.deepEqual(E.map(fresh), E.makePitch(951, 0));
});

test('classic v1 saves retain an unfinished grip and rope, new IDs are strictly typed', () => {
  const s=started(701,'stocked');
  assert.ok(E.piton(s));assert.ok(E.grip(s,'h1'));
  const old=structuredClone(s);
  delete old.kit;delete old.line;
  const restored=E.load(E.serialize(old));
  assert.equal(restored.line,'fern');assert.equal(restored.kit,'chalk');
  assert.deepEqual(restored.anchor,s.anchor);
  assert.equal(restored.pending,'h1');
  assert.deepEqual(restored.inventory,s.inventory);
  for(const bad of [[],['boots'],null,{},'__proto__','']){
    assert.equal(E.load(E.serialize({...s,kit:bad})),null);
    assert.equal(E.load(E.serialize({...s,line:bad})),null);
    const fresh=E.newGame(57,'glacier');
    const before=E.serialize(fresh);assert.equal(E.leaveCamp(fresh,'light',bad),false);
    assert.equal(E.serialize(fresh),before);
  }
});

test('gear, weather and paired footholds change the cost of the same move',()=>{
  const s=E.newGame(713,'glacier');
  E.leaveCamp(s,'balanced','boots');
  assert.equal(E.weather(s).id,'frost');
  const grip=E.gripCost(s,'h1'),step=E.stepCost(s,'fh1R');
  const chalk={...s,kit:'chalk'};
  assert.equal(E.gripCost(chalk,'h1'),grip-3);
  assert.equal(E.stepCost(chalk,'fh1R'),step+3);
  const warmed={...s,warmth:50};
  assert.ok(E.gripCost(warmed,'h1')<grip);
  const h=E.hand(s,'h1');
  assert.equal(h.bonus,'L');
  assert.ok(E.stepCost(s,'fh1L')<E.stepCost(s,'fh1R'));
  const folio=started(71);folio.kit='folio';
  for(let i=1;i<=9;i++){restFull(folio);climb(folio,'h'+i);}
  assert.ok(E.risk(folio,'b9')>0);
  assert.ok(E.piton(folio));assert.equal(E.risk(folio,'b9'),0);
  climb(folio,'b9');assert.equal(E.notes(folio),1);
});

test('the additional faces have distinct traverses and complete via real choices after saves',()=>{
  const shapes=new Set();
  for(const line of E.LINES){
    let s=E.newGame(20261216,line);
    let total=0;
    do{
      if(s.phase==='camp')assert.ok(E.leaveCamp(s,'balanced','chalk'));
      const m=E.map(s);
      if(line!=='daily')shapes.add(JSON.stringify(m.hands.map(h=>[h.x,h.y,h.kind])));
      if(line!=='fern'){
        const shelf=m.hands.find(h=>h.bridge);
        assert.ok(shelf);
        assert.ok(E.distance(E.hand(s,'h'+shelf.row),E.hand(s,'h'+(shelf.row+1)))>126);
      }
      const plan=E.guide(s);
      assert.ok(plan.length>=14);
      const before=s.moves;
      while(s.phase==='climbing'){
        assert.ok(s.moves-before<25);
        restFull(s);
        if(s.stamina<35 && s.inventory.food)E.consume(s,'food');
        const move=E.guide(s)[0];
        assert.ok(move);
        assert.ok(E.grip(s,move.hold));
        s=E.load(E.serialize(s));assert.ok(s);
        assert.ok(E.step(s,move.foot));
        assert.notEqual(s.phase,'fallen');
      }
      total++;
    }while(E.nextPitch(s));
    assert.equal(total,E.length(s));
    assert.equal(E.load(E.serialize(s)).phase,'won');
  }
  assert.equal(shapes.size,60);
});

test('camp pack IDs reject coercible values and inherited keys before changing state', () => {
  const coercible = { [Symbol.toPrimitive]() { throw new Error('Pack IDs must not be coerced'); } };
  const badIds = ['toString', 'constructor', '__proto__', 'hasOwnProperty', 'valueOf', '', 'missing',
    null, true, 1, [], ['balanced'], [['balanced']], [[['balanced']]], ['light'], [['stocked']],
    ['balanced', 'light'], {}, new String('balanced'), Object.create({ toString: () => 'balanced' }), coercible];
  for (const pack of badIds) {
    const s = E.newGame(1), before = E.serialize(s);
    assert.equal(E.leaveCamp(s, pack), false);
    assert.equal(E.serialize(s), before, 'an invalid pack must not change phase, inventory, or checkpoint');
  }
  const defaultPack = E.newGame(1);
  assert.equal(E.leaveCamp(defaultPack), true);
  assert.equal(defaultPack.checkpoint.pack, 'balanced');
});

test('original review saves reject inherited, array, and nested-array checkpoint pack IDs', () => {
  // Verbatim copies of the read-only support-save-repros/summit-journal-{4..8}.json audit fixtures.
  for (let n = 4; n <= 8; n++) {
    const name = `summit-journal-${n}.json`;
    const raw = fs.readFileSync(path.join(__dirname, 'fixtures', name), 'utf8');
    assert.equal(E.load(raw), null, name);
  }
});

test('saved checkpoint pack IDs require primitive strings for every loadout', () => {
  for (const name of Object.keys(E.PACKS)) {
    for (const pack of [[name], [[name]], [[[name]]], { 0: name, length: 1 }, null, false, 0,
      'toString', 'constructor', '__proto__', 'hasOwnProperty', '', 'missing']) {
      const s = started(1, name); s.checkpoint.pack = pack;
      assert.equal(E.load(E.serialize(s)), null, JSON.stringify(pack));
    }
    const missingPack = started(1, name); delete missingPack.checkpoint.pack;
    assert.equal(E.load(E.serialize(missingPack)), null);
  }
});

test('rescue rejects invalid in-memory checkpoint pack IDs without partial mutation', () => {
  for (const pack of [['balanced'], [['balanced']], 'constructor', '__proto__', null]) {
    const s = started(1); climb(s, 'h1'); s.checkpoint.pack = pack;
    const before = E.serialize(s);
    assert.equal(E.rescue(s), false);
    assert.equal(E.serialize(s), before);
  }
});

test('all legitimate pack saves preserve rescue, camp selection, and continued climbing', () => {
  for (const pack of Object.keys(E.PACKS)) {
    const s = started(1, pack); climb(s, 'h1'); E.consume(s, 'tea');
    const live = E.load(E.serialize(s)); assert.ok(live);
    assert.equal(live.checkpoint.pack, pack); assert.equal(typeof live.checkpoint.pack, 'string');
    assert.deepEqual(live.inventory, s.inventory); climb(live, 'h2');
    for (let i = 0; i < 1000 && live.phase === 'climbing'; i++) E.tick(live, 1);
    assert.equal(live.phase, 'fallen');
    const fallen = E.load(E.serialize(live)); assert.ok(fallen); assert.equal(E.rescue(fallen), true);
    const camp = E.load(E.serialize(fallen)); assert.ok(camp);
    assert.equal(camp.phase, 'camp'); assert.equal(camp.checkpoint.pack, pack);
    assert.deepEqual(camp.inventory, E.PACKS[pack]); assert.equal(E.leaveCamp(camp, camp.checkpoint.pack), true);
    assert.deepEqual(camp.inventory, E.PACKS[pack]);
    const moves = camp.moves; climb(camp, 'h1');
    const continued = E.load(E.serialize(camp)); assert.ok(continued); climb(continued, 'h2');
    assert.equal(continued.moves, moves + 2); assert.equal(continued.checkpoint.pack, pack);
  }
});
