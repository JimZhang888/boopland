const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const E = require('./engine.js');
const bot = require('./solver.cjs');
const battle = seed => { const s = E.newGame(seed || 17); assert.equal(E.startBattle(s).ok, true); return s; };
test('initial seed, four unique units, content count and deterministic restart', () => {
  assert.deepEqual(E.newGame('garden'), E.newGame('garden'));
  assert.equal(E.TRAITS.length, 12); assert.equal(Object.keys(E.SKILLS).length, 16);
  const s = E.newGame(1), before = JSON.stringify(s);
  assert.equal(E.startBattle(s, [1, 1, 2, 3]).error, 'party');
  assert.equal(E.startBattle(s, [1, 2, 3, 99]).error, 'party');
  assert.equal(JSON.stringify(s), before);
  E.startBattle(s); E.endTurn(s); assert.deepEqual(E.newGame(1), JSON.parse(before));
});
test('AP costs, occupied cells, impassable folds, movement range and ink path cost', () => {
  const s = battle(), u = E.unitById(s, 1), initial = u.ap;
  assert.equal(E.move(s, 1, 2, 5).error, 'path');
  assert.equal(E.move(s, 1, 3, 1).error, 'path');
  assert.equal(E.move(s, 1, 6, 0).error, 'path');
  assert.equal(u.ap, initial);
  assert.equal(E.move(s, 1, 0, 4).ok, true); assert.equal(u.ap, initial - 1);
  assert.equal(E.move(s, 1, 0, 5).ok, true); assert.equal(E.move(s, 1, 0, 4).ok, true);
  assert.equal(E.move(s, 1, 0, 5).error, 'ap');
  const b = s.battle; u.x = 2; u.y = 3;
  assert.equal(E.pathTo(b, u, 3, 3, 1), null);
  assert.equal(E.pathTo(b, u, 3, 3, 2).cost, 2);
  u.traits.push('wax'); assert.equal(E.pathTo(b, u, 3, 3, 1).cost, 1);
});
test('skill range, supercover line of sight, AP, learned skills and correct target team', () => {
  const s = battle(), archer = E.unitById(s, 2), enemy = E.unitById(s, -2);
  assert.equal(E.canUse(s, 1, 'dart', 3, 0), 'skill');
  assert.equal(E.canUse(s, 1, 'crease', 3, 0), 'range');
  archer.x = 3; archer.y = 2; enemy.x = 3; enemy.y = 0;
  assert.equal(E.canUse(s, 2, 'dart', 3, 0), 'sight');
  archer.x = 5; archer.y = 1;
  assert.equal(E.useSkill(s, 2, 'dart', 3, 0).ok, true); assert.equal(archer.ap, 2);
  assert.equal(E.canUse(s, 2, 'dart', archer.x, archer.y), 'target');
  archer.ap = 0; assert.equal(E.useSkill(s, 2, 'dart', 3, 0).error, 'ap');
});
test('paths are orthogonal, avoid occupied intermediate tiles and respect weighted detours', () => {
  const s=battle(), b=s.battle, u=E.unitById(s,1); b.map[4][0]='#';
  assert.equal(E.pathTo(b,u,0,3,3),null);
  const route=E.pathTo(b,u,0,3,4); assert.equal(route.cost,4);
  let previous=u;
  for(const p of route.path){assert.equal(E.dist(previous,p),1);assert.notEqual(b.map[p.y][p.x],'#');assert.equal(E.occupied(b,p.x,p.y),undefined);previous=p;}
  const copy=JSON.stringify(s);assert.equal(E.move(s,1,-1,5).ok,false);assert.equal(JSON.stringify(s),copy);
});
test('turn ending replenishes AP, exposes fixed intent and ends at round 30', () => {
  const s = battle(); E.move(s, 1, 0, 4);
  const intents = JSON.stringify(s.battle.intents); E.move(s, 2, 2, 4);
  assert.equal(JSON.stringify(s.battle.intents), intents);
  E.endTurn(s); assert.equal(s.battle.round, 2); assert.equal(E.unitById(s, 1).ap, E.unitById(s, 1).maxAp);
  // Isolated no-action termination fixture; core endTurn still owns defeat.
  for (const u of s.battle.units.filter(u => u.team === 'enemy')) { u.stun = true; }
  s.battle.round = 30; E.endTurn(s); assert.equal(s.phase, 'defeat');
  assert.equal(E.endTurn(s).error, 'phase'); assert.equal(E.retry(s).ok, true); assert.equal(s.cleared, 0);
  assert.equal(E.startBattle(s).ok, true); assert.equal(s.battle.round, 1);
});
test('enemy intents strike marked cells, not a unit that dodged away', () => {
  const s = battle(), ally = E.unitById(s, 1), enemy = E.unitById(s, -1);
  ally.x = 0; ally.y = 4; enemy.x = 0; enemy.y = 3;
  s.battle.intents = [{ id: -1, dest: {x:0,y:3}, center:{x:0,y:4}, tiles:[{x:0,y:4}], power:5 }];
  const hp = ally.hp; E.move(s, 1, 1, 4); E.endTurn(s); assert.equal(ally.hp, hp);
});
test('healing, shields, root and stun use actual target rules', () => {
  const s = battle(), a = E.unitById(s, 1), healer = E.unitById(s, 3), e = E.unitById(s, -1);
  healer.x = 1; healer.y = 5; a.hp -= 9;
  assert.equal(E.useSkill(s, 3, 'mend', 0, 5).ok, true); assert.ok(a.hp > a.maxHp - 9);
  assert.equal(E.useSkill(s, 1, 'shelter', 0, 5).ok, true); assert.ok(a.shield >= 8);
  e.x = 1; e.y = 3; assert.equal(E.useSkill(s, 3, 'tangle', 1, 3).ok, true); assert.equal(e.root, true);
  a.skills.push('ram'); e.x = 0; e.y = 4; e.hp = 50;
  assert.equal(E.useSkill(s, 1, 'ram', 0, 4).ok, true); assert.equal(e.stun, true);
});
test('root cancels planned enemy movement and stun cancels a marked attack', () => {
  const s=battle(), ally=E.unitById(s,1), enemy=E.unitById(s,-1), healer=E.unitById(s,3);
  ally.x=0;ally.y=4;enemy.x=0;enemy.y=2;healer.x=1;healer.y=3;
  s.battle.intents=[{id:-1,dest:{x:0,y:3},center:{x:0,y:4},tiles:[{x:0,y:4}],power:4}];
  const hp=ally.hp;assert.equal(E.useSkill(s,3,'tangle',0,2).ok,true);E.endTurn(s);
  assert.equal(enemy.y,2);assert.equal(ally.hp,hp);assert.equal(enemy.root,false);
  enemy.x=0;enemy.y=3;enemy.hp=enemy.maxHp;enemy.stun=true;
  s.battle.intents=[{id:-1,dest:{x:0,y:3},center:{x:0,y:4},tiles:[{x:0,y:4}],power:4}];
  E.endTurn(s);assert.equal(ally.hp,hp);assert.equal(enemy.stun,false);
});
test('all sixteen skills resolve legal effects, AP costs, area targets and jumps', () => {
  for(const [key,sk] of Object.entries(E.SKILLS)){
    const s=battle(),b=s.battle,u=E.unitById(s,1),enemy=E.unitById(s,-1),neighbor=E.unitById(s,-2);
    u.skills.push(...Object.keys(E.SKILLS).filter(k=>!u.skills.includes(k)));u.x=1;u.y=3;u.ap=3;
    enemy.x=1;enemy.y=2;neighbor.x=0;neighbor.y=2;enemy.hp=enemy.maxHp;neighbor.hp=neighbor.maxHp;
    let x=1,y=2,target=enemy;
    if(sk.type==='heal'||sk.type==='shield'){target=u;x=u.x;y=u.y;u.hp-=10;}
    if(sk.type==='jump'){x=4;y=3;}
    const hp=target.hp,shield=target.shield,otherHp=neighbor.hp;
    assert.equal(E.useSkill(s,u.id,key,x,y).ok,true,key);assert.equal(u.ap,3-sk.cost,key+' AP');
    if(sk.type==='hit'){assert.ok(enemy.hp<hp,key+' damage');if(sk.area)assert.ok(neighbor.hp<otherHp,key+' area');}
    if(sk.type==='heal')assert.ok(target.hp>hp,key+' healing');
    if(sk.type==='shield')assert.ok(target.shield>shield,key+' shield');
    if(sk.type==='jump')assert.deepEqual({x:u.x,y:u.y},{x:4,y:3});
  }
});
test('save envelopes reject malformed, tampered, out-of-range and duplicate data', () => {
  const s = battle(); assert.deepEqual(E.restore(E.serialize(s)), s);
  for (const raw of ['', '{}', 'null', '{bad', E.serialize(s).replace('payload','broken')]) assert.equal(E.restore(raw), null);
  for (const edit of [x => x.roster[1] = x.roster[0], x => x.archive[0].genes[0] = 4, x => x.battle.units[0].hp = -1,
    x => x.archive[0].skills = ['fake'], x => x.battle.units[0].x = 99, x => x.rng = null, x => x.battle.units[1].x = x.battle.units[0].x]) {
    const bad = E.clone(s); edit(bad); assert.equal(E.restore(E.serialize(bad)), null);
  }
});
for (const fixture of ['invalid-skill-array.json', 'invalid-skill-nested-array.json']) test('reject original independent-review save: ' + fixture, () => {
  // These are byte-for-byte copies of the reviewer's checksummed repro saves.
  const raw = fs.readFileSync(path.join(__dirname, 'fixtures', fixture), 'utf8');
  const payload = JSON.parse(JSON.parse(raw).payload);
  assert.equal(Array.isArray(payload.archive[0].skills.at(-1)), true);
  assert.equal(E.validate(payload), false);
  assert.equal(E.restore(raw), null);
});
const invalidIds = id => [[id], [[id]], { id }, null, true, 0, '', 'toString', 'constructor', '__proto__', 'unknown'];
function rejectIdVariants(base, label, validId, edit) {
  assert.deepEqual(E.restore(E.serialize(base)), base, label + ': valid baseline');
  for (const badId of invalidIds(validId)) {
    const damaged = E.clone(base); edit(damaged, badId);
    assert.equal(E.validate(damaged), false, label + ': ' + JSON.stringify(badId));
    assert.equal(E.restore(E.serialize(damaged)), null, label + ': checksummed restore ' + JSON.stringify(badId));
  }
}
test('every campaign phase rejects non-string and unknown archive skill, trait and job IDs', () => {
  const phases = new Map(), s = E.newGame(42);
  for (let i = 0; i < 300; i++) {
    if (!phases.has(s.phase)) phases.set(s.phase, E.clone(s));
    if (s.phase === 'victory') break;
    bot.advance(s);
  }
  const lost = battle(42); while (lost.phase === 'battle') E.endTurn(lost);
  phases.set(lost.phase, lost);
  assert.deepEqual([...phases.keys()].sort(), ['battle', 'breed', 'camp', 'defeat', 'reward', 'victory']);
  for (const [phase, saved] of phases) {
    rejectIdVariants(saved, phase + ': archive skills', 'sunrise', (x, v) => x.archive[0].skills.push(v));
    rejectIdVariants(saved, phase + ': archive traits', 'sturdy', (x, v) => { x.archive[0].traits[0] = v; });
    rejectIdVariants(saved, phase + ': archive job', 'fold', (x, v) => { x.archive[0].job = v; });
    rejectIdVariants(saved, phase + ': phase', phase, (x, v) => { x.phase = v; });
  }
});
test('battle copies, enemies, terrain and log IDs are validated without coercion', () => {
  const s = battle(42); E.useSkill(s, 1, 'shelter', 0, 5);
  const fields = [
    ['ally skill', 'sunrise', (x, v) => x.battle.units[0].skills.push(v)],
    ['ally trait', 'sturdy', (x, v) => { x.battle.units[0].traits[0] = v; }],
    ['ally job', 'fold', (x, v) => { x.battle.units[0].job = v; }],
    ['ally team', 'ally', (x, v) => { x.battle.units[0].team = v; }],
    ['enemy kind', 'cutter', (x, v) => { x.battle.units[4].kind = v; }],
    ['enemy skill', 'sunrise', (x, v) => x.battle.units[4].skills.push(v)],
    ['enemy trait', 'sturdy', (x, v) => x.battle.units[4].traits.push(v)],
    ['optional enemy job', 'fold', (x, v) => { x.battle.units[4].job = v; }],
    ['optional ally kind', 'cutter', (x, v) => { x.battle.units[0].kind = v; }],
    ['terrain', '.', (x, v) => { x.battle.map[0][0] = v; }],
    ['log kind', 'shield', (x, v) => { x.battle.log[0].kind = v; }]
  ];
  for (const [label, validId, edit] of fields) rejectIdVariants(s, label, validId, edit);
  const before = E.serialize(s);
  for (const invalid of invalidIds('shelter')) assert.equal(E.useSkill(s, 1, invalid, 0, 5).error, 'skill');
  assert.equal(E.serialize(s), before, 'invalid skill commands cannot spend AP or mutate state');
});
test('reward IDs reject nested values while a legitimately learned sunrise survives camp and battle restore', () => {
  const s = E.newGame(42);
  while (s.phase !== 'reward') bot.advance(s);
  assert.equal(s.rewards.includes('sunrise'), true);
  rejectIdVariants(s, 'reward skill', 'sunrise', (x, v) => { x.rewards[1] = v; });
  const before = E.serialize(s);
  for (const invalid of invalidIds('sunrise')) assert.equal(E.chooseReward(s, 1, invalid).ok, false);
  assert.equal(E.serialize(s), before, 'invalid rewards cannot alter the archive or phase');
  assert.equal(E.chooseReward(s, 1, 'sunrise').ok, true);
  assert.equal(s.phase, 'camp');
  const restoredCamp = E.restore(E.serialize(s)); assert.deepEqual(restoredCamp, s);
  assert.equal(E.startBattle(restoredCamp).ok, true);
  assert.equal(E.unitById(restoredCamp, 1).skills.includes('sunrise'), true);
  assert.notEqual(E.canUse(restoredCamp, 1, 'sunrise', 0, 0), 'skill');
  assert.deepEqual(E.restore(E.serialize(restoredCamp)), restoredCamp);
});
test('genetics stay bounded, retain provenance and reproduce for the same seed and pairing', () => {
  // Reach breeding through all four real battles, without setting campaign outcomes.
  let parent = E.newGame(17);
  for (let i = 0; i < 200 && parent.phase !== 'breed'; i++) bot.advance(parent);
  assert.equal(parent.phase, 'breed');
  const original = JSON.stringify(parent);
  for (let n = 0; n < 160; n++) {
    const s = E.clone(parent); s.rng = n;
    for (const pairing of [1, 2, 3]) {
      const p = E.offspring(s, pairing); assert.deepEqual(p, E.offspring(s, pairing));
      for (const child of p.children) {
        assert.equal(child.parents.length, 2); assert.notEqual(...child.parents);
        assert.ok(child.genes.every(v => Number.isInteger(v) && v >= 0 && v <= 3));
        assert.equal(new Set(child.traits).size, 2); assert.ok(child.traits.every(t => E.TRAITS.includes(t)));
        assert.ok(child.skills.every(k => E.STARTERS[child.job].includes(k) || child.parents.some(id => E.beastById(s, id).skills.includes(k))));
      }
    }
  }
  assert.equal(JSON.stringify(parent), original, 'preview cannot consume RNG or alter parents');
  const preview = E.offspring(parent, 2); E.breed(parent, 2);
  assert.deepEqual(parent.archive.slice(4), preview.children); assert.equal(E.restore(E.serialize(parent)).generation, 2);
  assert.equal(E.startBattle(parent, [1,2,3,4]).error, 'party');
});
for (const seed of [1, 17, 42, 20261201]) test('complete 12-battle, 3-generation legal campaign and every-step restoration, seed ' + seed, () => {
  const played = bot.campaign(seed, true), plain = bot.campaign(seed, false);
  assert.equal(played.state.phase, 'victory'); assert.equal(played.state.cleared, 12);
  assert.equal(played.state.archive.length, 12); assert.equal(played.state.history.filter(h => h.stage === 3).length, 3);
  assert.ok(played.actions > 150); assert.deepEqual(played.state, plain.state);
  assert.equal(E.startBattle(played.state).error, 'phase');
});
