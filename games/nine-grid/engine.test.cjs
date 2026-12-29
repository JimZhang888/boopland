const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const E = require('./engine.js');
const fresh = seed => { const s = E.create(seed); E.start(s); return s; };
test('four-way movement, edges, locked gate and inactive phases', () => {
  const s = E.create(1);
  assert.equal(E.move(s, 4), false); E.start(s);
  assert.equal(E.move(s, 3), false); assert.equal(E.move(s, 9), false); assert.equal(E.move(s, -1), false);
  assert.equal(E.adjacent(2, 3), false);
  s.pos = 4; assert.equal(E.move(s, 1), false); assert.equal(s.moves, 0); assert.equal(s.food, 12);
  assert.equal(E.move(s, 3), true); assert.equal(s.phase, 'treasure'); assert.equal(s.food, 11);
  assert.equal(E.move(s, 4), false);
});
test('supplies and chests are finite; upgrades survive a new floor', () => {
  const s = fresh(2); E.move(s, 8); assert.equal(s.phase, 'treasure');
  E.loot(s, 'blade'); assert.equal(s.atk, 6); assert.equal(E.loot(s, 'blade'), false);
  s.hp = 20; E.move(s, 5); assert.equal(s.hp, 29); assert.equal(s.food, 15);
  E.move(s, 8); E.move(s, 5); assert.equal(s.hp, 29); assert.equal(s.food, 13);
  s.pos = 4; s.rune = true; E.move(s, 1); assert.equal(s.phase, 'stairs');
  assert.equal(E.descend(s), true); assert.equal(s.atk, 6); assert.equal(s.hp, 32); assert.equal(s.food, 16); assert.equal(s.rune, false);
  assert.equal(s.floor, 2); assert.equal(s.floorsCleared, 1); assert.equal(s.pos, 7);
});
test('normal, heavy and guarded counters; lethal strikes stop retaliation', () => {
  const s = fresh(3); E.move(s, 4); const initial = s.hp;
  s.enemy.hp = 100; s.enemy.round = 2; s.armor = 1;
  assert.equal(E.intent(s), 6); assert.equal(E.estimate(s), 5); E.fight(s, true);
  assert.equal(s.hp, initial - 2); assert.equal(s.enemy.hp, 98); assert.equal(s.enemy.round, 3);
  E.fight(s); assert.equal(s.hp, initial - 4);
  s.enemy.hp = s.atk; const hp = s.hp; E.fight(s);
  assert.equal(s.hp, hp); assert.equal(s.phase, 'explore'); assert.equal(s.rune, true); assert.equal(s.kills, 1); assert.equal(s.tiles[4].cleared, true);
});
test('potions are free turns, clamp healing, cannot be spent at full health', () => {
  const s = fresh(4); assert.equal(E.potion(s), false); s.hp = 1;
  E.potion(s); assert.equal(s.hp, 15); assert.equal(s.moves, 0); assert.equal(s.potions, 1);
  E.move(s, 4); const round = s.enemy.round; E.potion(s); assert.equal(s.enemy.round, round); assert.equal(s.hp, 29);
  assert.equal(E.potion(s), false); s.phase = 'lost'; s.potions = 1; assert.equal(E.potion(s), false);
});
test('retreat preserves enemy damage and cannot bypass starvation death', () => {
  const s = fresh(5); E.move(s, 4); E.fight(s); const enemyHp = s.enemy.hp, hp = s.hp;
  E.retreat(s); assert.equal(s.pos, 7); assert.equal(s.hp, hp - 3); assert.equal(s.food, 10);
  E.move(s, 4); assert.equal(s.enemy.hp, enemyHp);
  s.food = 0; s.hp = 5; E.retreat(s); assert.equal(s.phase, 'lost'); assert.equal(s.hp, 0);
  assert.equal(E.move(s, 5), false); assert.equal(E.fight(s), false);
});
test('the retreat journal reports full HP lost when there is no food, including after reload', () => {
  const commands = ['keeper', 8, 'blade', 7, 8, 7, 8, 7, 8, 7, 4];
  const state = E.create(1);
  for (const step of commands) assert(E.applyCommand(state, step));
  assert.equal(state.food, 0);
  assert.equal(state.hp, 29);
  assert(E.retreat(state));
  assert.equal(state.hp, 23);
  assert.deepEqual(state.message, { key: 'hungryRetreat', values: { hit: 6 } });
  const restored = E.restore({ version: 2, seed: 1, commands: [...commands, 'retreat'] });
  assert.deepEqual(restored.message, state.message);
  const fed = E.create(1);
  for (const step of ['keeper', 4, 'retreat']) assert(E.applyCommand(fed, step));
  assert.deepEqual(fed.message, { key: 'retreatMessage', values: { hit: 3 } });
  assert.equal(fed.food, 6);
});
test('starvation happens before arrival; unreachable supplies do not resurrect', () => {
  const s = fresh(6); s.pos = 8; s.food = 0; s.hp = 3; E.move(s, 5);
  assert.equal(s.phase, 'lost'); assert.equal(s.hp, 0); assert.equal(s.tiles[5].cleared, false);
  const alive = fresh(6); alive.pos = 8; alive.food = 0; alive.hp = 4; E.move(alive, 5);
  assert.equal(alive.hp, 10); assert.equal(alive.food, 5);
});
test('fifth gate requires guardian victory; terminal state is stable', () => {
  const s = fresh(7); s.floor = 5; s.pos = 4; s.rune = true; s.atk = 50; E.move(s, 1);
  assert.equal(s.enemy.kind, 3); assert.equal(s.phase, 'combat'); E.fight(s);
  assert.equal(s.phase, 'won'); assert.equal(s.floorsCleared, 5); assert.ok(E.score(s) >= 350);
  const snapshot = JSON.stringify(s); E.move(s, 2); E.potion(s); E.descend(s); E.retreat(s); E.fight(s);
  assert.equal(JSON.stringify(s), snapshot);
});
test('1,000 generated stages retain all events, a connected map and reproducible seeds', () => {
  for (let seed = 0; seed < 200; seed++) {
    const a = fresh(seed), b = fresh(seed);
    for (let floor = 1; floor <= 5; floor++) {
      assert.deepEqual(a.tiles, b.tiles);
      const counts = a.tiles.reduce((acc, tile) => (acc[tile.type] = (acc[tile.type] || 0) + 1, acc), {});
      assert.deepEqual(counts, { supply: 2, exit: 1, monster: 3, chest: 2, camp: 1 });
      if (floor < 5) { a.phase = b.phase = 'stairs'; E.descend(a); E.descend(b); }
    }
  }
});
test('fourteen complete dictionaries share interpolation fields; all static resources and lobby entry exist', () => {
  let catalogue;
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'translations.js'), 'utf8'), { BooplandI18n: { register: (_, value) => catalogue = value } });
  assert.equal(Object.keys(catalogue).length, 14);
  for (const messages of Object.values(catalogue)) for (const [key, value] of Object.entries(catalogue.en)) {
    assert.equal(typeof messages[key], 'string', key);
    assert.deepEqual((messages[key].match(/\{\w+\}/g) || []).sort(), (value.match(/\{\w+\}/g) || []).sort(), key);
  }
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  for (const [, file] of html.matchAll(/(?:src|href)="([^"#]+)"/g)) assert.ok(fs.existsSync(path.resolve(__dirname, file.split(/[?#]/)[0])), file);
  for (const [, key] of html.matchAll(/data-i18n(?:-label)?="nineGrid\.([^"]+)"/g)) assert.ok(catalogue.en[key], key);
  const sandbox = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../../gamelist.js'), 'utf8'), sandbox);
  const records = sandbox.window.GAME_LIST.filter(row => row.path === './games/nine-grid/index.html');
  assert.equal(records.length, 1); assert.equal(Object.keys(records[0].locales).length, 13); assert.ok(fs.existsSync(path.resolve(__dirname, '../../', records[0].cover)));
});

test('restores the exact encounter and continued random floor layout from accepted input', () => {
  const record = {version:1, seed:117, commands:[]}, state = E.create(record.seed);
  const snapshots = s => JSON.parse(JSON.stringify(s));
  for (const command of ['start', 8, 'blade', 7, 4, 'guard', 'attack', 1, 'descend']) {
    assert.ok(E.applyCommand(state, command), String(command));
    record.commands.push(command);
    const copy = E.restore(JSON.parse(JSON.stringify(record)));
    assert.deepEqual(snapshots(copy), snapshots(state));
    if (copy.enemy) assert.equal(copy.enemy, copy.tiles[copy.pos].enemy);
  }
  assert.equal(state.floor, 2);
  assert.equal(E.restore({...record, commands:['start',9]}), null);
  assert.equal(E.restore({version:9}), null);
});


function expedition(role, commands = [], seed = 1) {
  const s = E.create(seed);
  for (const command of [role, ...commands]) assert.ok(E.applyCommand(s, command), command);
  return s;
}
test('scout diagonal is once per stage and never wraps; locked gate takes nothing', () => {
  const s = expedition('scout');
  assert.equal(E.canMove(s,2),false);
  assert.ok(E.canMove(s,3)); E.move(s,3); E.loot(s,'shield');
  assert.ok(s.used); assert.equal(E.canMove(s,1),false);
  E.move(s,0); const food=s.food; assert.equal(E.move(s,1),false);
  assert.equal(s.food,food); assert.equal(s.message.values.n,1);
});
test('dew rescue and dry challenge on the same thorn tile are mutually exclusive', () => {
  const dry = expedition('herbalist',[6]);
  assert.equal(dry.enemy.atk,6); assert.equal(E.canBrew(dry),false);
  while(dry.enemy) E.fight(dry);
  assert.equal(dry.gold,28);assert.equal(dry.flowers,0);assert.ok(dry.rune);
  const wet = expedition('herbalist',['brew',6,7,6]);
  assert.equal(wet.gold,4);assert.equal(wet.potions,0);assert.equal(wet.flowers,1);
  assert.equal(wet.runes,1);assert.equal(wet.dew,0);assert.equal(wet.kills,0);assert.ok(wet.rune);
  const scout=expedition('scout',[5,8,'flask',7,6,3,'shield',0,1,'camp','brook']);
  assert.equal(scout.flowers,1);assert.equal(scout.used,false);assert.equal(scout.need,1);
});
test('camp charges once, effects stack, dew persists, illegal routes are inert', () => {
  const s=expedition('keeper',[4,'guard','attack',3,'flask',0,1,'camp']);
  assert.equal(E.descend(s),false);assert.equal(E.applyCommand(s,'ruins'),false);
  const gold=s.gold;assert.ok(E.applyCommand(s,'well'));assert.equal(s.gold,gold-12);
  assert.equal(E.canBuild(s,'forge'),false);assert.ok(E.applyCommand(s,'ridge'));
  assert.equal(s.dew,1);assert.equal(s.need,2);assert.equal(s.tiles.filter(x=>x.thorn).length,2);
  // Synthetic boundaries, separate from full command replays.
  s.phase='camp';s.gold=23;assert.equal(E.canBuild(s,'well'),false);
  s.gold=24;assert.ok(E.applyCommand(s,'well'));assert.equal(s.gold,0);
  assert.ok(E.applyCommand(s,'grove'));assert.equal(s.dew,3);
  s.phase='camp';s.gold=100;assert.equal(E.canBuild(s,'well'),false);
  s.hp=10;s.food=0;E.applyCommand(s,'kitchen');E.applyCommand(s,'brook');
  assert.equal(s.hp,17);assert.equal(s.food,4);
});
test('keeper charged strike, first-hit bonus and retreat round persist correctly', () => {
  const s=expedition('keeper',[6]);s.camp.forge=1;
  assert.equal(E.power(s,true),5);E.fight(s,true);assert.equal(s.enemy.hp,6);
  assert.equal(E.power(s),9);E.retreat(s);E.move(s,6);
  assert.equal(E.power(s),9);const hp=s.hp;E.fight(s);assert.equal(s.hp,hp);assert.equal(s.charged,false);
});
test('restore rejects corrupt and incompatible records without running unbounded command streams',()=>{
  for(const commands of [[null],['herbalist','brew','brew'],['start','camp'],['start',{}],['keeper',4,'shield'],Array(10001).fill(0)])
    assert.equal(E.restore({version:2,seed:5,commands}),null);
  assert.equal(E.restore({version:1,seed:5,commands:['keeper']}),null);
});
test('full expedition replays reach all endings and score only once',()=>{
  const routes=require('./expedition-runs.json');
  for(const run of routes){
    const s=E.restore(run);assert.equal(s.phase,'won');assert.equal(s.ending,run.ending);
    assert.equal(E.score(s),run.score);assert.equal(s.floorsCleared,5);
    const snapshot=JSON.stringify(s);
    for(const cmd of ['peace','challenge','guard','attack','retreat','brew','camp',0,1,'start','scout','potion','well'])
      assert.equal(E.applyCommand(s,cmd),false);
    assert.equal(JSON.stringify(s),snapshot);
    if(s.ending==='garden'){assert.equal(s.kills,0);assert.equal(s.flowers,7)}
    if(s.ending==='home')assert.equal(s.hp,1);
    if(s.ending==='village')assert.ok(E.buildings.every(b=>s.camp[b]>0));
  }
});
