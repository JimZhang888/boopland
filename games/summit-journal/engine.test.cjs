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
function restOnce(s) {
  if(s.stamina<100 && E.recovery(s)) assert.ok(E.rest(s));
}
function provision(s) {
  restOnce(s);
  if(s.stamina>33) return;
  if(s.inventory.tea) E.consume(s,'tea');
  else if(s.inventory.food) E.consume(s,'food');
  else if(s.inventory.pitons){E.piton(s);restOnce(s);}
}
function finishPitch(s, timed = false) {
  for (let i=0; s.phase==='climbing';i++) {
    assert.ok(i<22);
    provision(s);
    const move=E.guide(s)[0];
    assert.ok(move,'guide '+s.pitch);
    if (timed) for(let t=0;t<2;t++) E.tick(s,1);
    assert.ok(E.grip(s,move.hold));
    if (timed) for(let t=0;t<2;t++) E.tick(s,1);
    assert.ok(E.step(s,move.foot));
    assert.notEqual(s.phase,'fallen');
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
  E.rest(s); assert.equal(s.stamina, Math.min(100, before + 28));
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
  climb(s, 'h1'); climb(s, 'h2'); climb(s, 'h3'); restOnce(s); climb(s, 'h4');
  assert.equal(E.protectedByRope(s), false);
  for (let i = 0; i < 600 && s.phase === 'climbing'; i++) E.tick(s, 1);
  assert.equal(s.phase, 'fallen'); assert.equal(s.catches, 0);
});

test('side-route caches are collected exactly once, with a viable return route', () => {
  const s = started(); climb(s, 'h1'); climb(s, 'h2'); const stock = s.inventory.food;
  climb(s, 'b2'); assert.equal(s.inventory.food, stock + 1); restOnce(s);
  climb(s, 'h2'); climb(s, 'b2'); assert.equal(s.inventory.food, stock + 1);
  climb(s, 'h3'); assert.equal(s.hold, 'h3');
});

test('loose rock risk is seeded and survives a save/load without rerolling', () => {
  let sawFall = false, sawSuccess = false;
  for (let seed = 1; seed <= 20; seed++) {
    const s = started(seed);
    for (let row = 1; row <= 9; row++) { restOnce(s); if (s.stamina < 35) E.consume(s, 'food'); climb(s, 'h' + row); }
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

test('twenty timed expeditions finish all 4 camps with fewer moves than straight climbing', () => {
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
    assert.equal(camps, 4); assert.equal(s.phase, 'won'); assert.ok(s.moves<260 && s.moves>=140);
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
  delete old.kit;delete old.line;delete old.rested;delete old.start;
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
  for(let i=1;i<=9;i++){restOnce(folio);climb(folio,'h'+i);}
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
      assert.ok(plan.length>=7 && plan.length<20);
      const before=s.moves;
      while(s.phase==='climbing'){
        assert.ok(s.moves-before<25);
        provision(s);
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


test('the first boot changes the next reach and a pending leap survives reload',()=>{
  for (const seed of [17423,20261220,123,456,888]) {
    let s=started(seed);
    assert.ok(E.grip(s,'h1'));
    const normal=structuredClone(s);
    assert.ok(E.step(normal,'fh1L'));
    assert.equal(E.canGrip(normal,'h3'),false);
    assert.ok(E.targets(s).some(f=>f.id==='fh1R'&&f.launch));
    assert.ok(E.step(s,'fh1R'));
    assert.ok(E.targets(s).some(h=>h.leap && h.id==='h3'));
    assert.ok(E.grip(s,'h3'));
    s=E.load(E.serialize(s));
    assert.equal(s.pending,'h3');
    assert.ok(E.step(s,E.targets(s)[0].id));assert.equal(s.moves,2);
    assert.equal(s.hold,'h3');
  }
});
test('rest cannot be farmed by reloading, traversing back or adding a piton',()=>{
  let s=started();climb(s,'h1');climb(s,'h2');climb(s,'b2');
  assert.equal(E.recovery(s),36);assert.ok(E.rest(s));
  climb(s,'h2');climb(s,'b2');E.piton(s);s=E.load(E.serialize(s));
  const before=s.stamina;
  assert.equal(E.rest(s),false);assert.equal(s.stamina,before);
  assert.equal(s.last,'spentRest');
  assert.equal(E.load(E.serialize({...s,rested:['h777']})),null);
  assert.equal(E.load(E.serialize({...s,rested:['h1','h1']})),null);
  assert.equal(E.load(E.serialize({...s,start:{...s.start,inventory:{food:900}}})),null);
});
test('retry is pitch-local, preserves previous history and restores supplies and RNG',()=>{
  const s=started();finishPitch(s);E.nextPitch(s);
  const initial=structuredClone(s);
  climb(s,'h1');climb(s,'h2');climb(s,'b2');E.rest(s);
  E.consume(s,'tea');E.piton(s);climb(s,'h3');
  const live=E.load(E.serialize(s));assert.ok(E.retry(live));
  live.last=initial.last;
  assert.deepEqual(live,initial);
  finishPitch(live);
  assert.ok(E.retry(live));assert.equal(live.pitch,1);
  assert.deepEqual(live.inventory,initial.inventory);
});
test('repeated left foot and free rests alone no longer clear the mountain',()=>{
  for(const seed of [17423,20261220,123,456,888]) {
    const s=started(seed);
    for(let i=0;i<20;i++){
      if(s.phase==='camp')E.leaveCamp(s);
      for(let j=1;j<=14&&s.phase==='climbing';j++){
        restOnce(s);
        E.tick(s,1);E.grip(s,'h'+j);E.tick(s,1);E.step(s,'fh'+j+'L');
      }
      if(!E.nextPitch(s))break;
    }
    assert.equal(s.phase,'fallen');
    assert.ok(E.retry(s));assert.equal(s.phase,'climbing');
  }
});


test('supply planner and short path are distinct and both can be climbed',()=>{
  const fresh=started(17423);
  const fast=E.guide(fresh), cache=E.guide(fresh,true);
  assert.ok(fast.length<cache.length);
  assert.deepEqual(cache.filter(m=>E.hand(fresh,m.hold).reward).map(m=>m.hold),['b2','b5','b8']);
  for(const route of [fast,cache]) {
    let s=structuredClone(fresh);
    for(const m of route){
      provision(s);
      assert.ok(E.grip(s,m.hold));assert.ok(E.step(s,m.foot));
    }
    assert.equal(s.phase,'pitchEnd');
    assert.ok(s.stamina>0);
  }
});
test('a sketch restores stamina once, including across saves',()=>{
  let s=started(71);s.kit='folio';
  for(let i=1;i<=9;i++){provision(s);climb(s,'h'+i);}
  assert.ok(E.piton(s));
  assert.ok(E.grip(s,'b9'));
  const f=E.targets(s)[0], before=s.stamina;
  assert.ok(E.step(s,f.id));assert.equal(s.stamina,Math.min(100,before-f.cost+24));
  s=E.load(E.serialize(s));climb(s,'h9');
  const again=s.stamina;climb(s,'b9');
  assert.ok(s.stamina<again);assert.equal(E.notes(s),1);
});


test('earned stamps combine over retries and the best replay remains playable',()=>{
  const win={SummitEngine:E,localStorage:{getItem(){return null;},setItem(){}}};
  require('node:vm').runInNewContext(fs.readFileSync(path.join(__dirname,'journal.js'),'utf8'),{window:win});
  const b=win.SummitBook,s=started(17423,'stocked');
  s.kit='folio';
  function run(quick){
    const frames=[];b.record(s,frames,'ready');
    function act(event,...args){
      const ok=event==='food'||event==='tea'?E.consume(s,event):E[event](s,...args);
      assert.ok(ok,event);b.record(s,frames,event);
    }
    function go(id,foot){
      act('grip',id);
      act('step',foot||E.targets(s)[0].id);
    }
    for(let i=0;s.phase==='climbing';i++){
      assert.ok(i<20);
      if(E.recovery(s)&&s.stamina<92)act('rest');
      if(s.stamina<42)act('food');
      if(quick){const g=E.guide(s)[0];go(g.hold,g.foot);}
      else if(s.hold==='h9'&&!E.notes(s)){act('piton');go('b9');}
      else go('h'+(E.hand(s).row+1));
    }
    assert.equal(s.phase,'pitchEnd'); b.finish(s,frames);
  }
  run(true);const best=b.page(s);
  assert.deepEqual([...best.medals],[true,false,true,true]);
  E.retry(s);run(false);
  assert.deepEqual([...b.page(s).medals],[true,true,true,true]);
  assert.deepEqual(b.page(s).frames,best.frames);
});
