const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('./engine.js');
const locales = require('./locales.js');

function fixtureCargo(seed = 1) {
  const s = E.create(seed); E.start(s);
  const i = s.items.find(i => i.type === 0) || s.items[0];
  s.player.x = s.cart.x = i.x; s.player.y = s.cart.y = i.y;
  assert.equal(E.interact(s), true);
  return { s, i };
}
const { travel, solveCampaign } = require('./simulator.cjs');

test('seeded maps: all floor tiles and all items reachable; sufficient quota stock', () => {
  for (const seed of [1, 2, 7, 31, 99, 65535, 123456789, 4294967295]) for (let n = 0; n < 5; n++) {
    const s = E.create(seed, n), same = E.create(seed, n);
    assert.deepEqual(s.grid, same.grid); assert.deepEqual(s.items, same.items);
    for (let y = 1; y < E.ROWS - 1; y++) for (let x = 1; x < E.COLS - 1; x++) if (E.walkable(s, x, y)) assert.ok(E.path(s, s.dock, E.center({ x, y })).length);
    for (const i of s.items) { assert.ok(E.path(s, s.dock, i).length); assert.ok(E.free(s, i.x, i.y, 12)); }
    assert.ok(s.items.reduce((n, i) => n + E.worth(i), 0) > s.quota * 1.4);
  }
  assert.notDeepEqual(E.create(1).grid, E.create(2).grid);
});
test('collision damage capped per hit, contact cooldown, padding and zero floor', () => {
  const { s, i } = fixtureCargo();
  const before = i.condition;
  assert.ok(E.hitCargo(s, 99999) <= E.MAX_DAMAGE);
  assert.ok(before - i.condition <= 9);
  const after = i.condition;
  for (let j = 0; j < 100; j++) E.hitCargo(s, 99999);
  assert.equal(i.condition, after);
  s.cart.hitCooldown = 0; s.upgrades.padding = 2;
  assert.ok(E.hitCargo(s, 9999) <= 9 * .42);
  for (let j = 0; j < 100; j++) { s.cart.hitCooldown = 0; E.hitCargo(s, 200); }
  assert.equal(i.condition, 0); assert.equal(E.worth(i), 0);
  s.cart.hitCooldown = 0; assert.equal(E.hitCargo(s, 69), 0);
});
test('each object is credited once; dropping does not mint money; extraction requires quota and dock', () => {
  const { s, i } = fixtureCargo();
  assert.equal(E.drop(s), true); assert.equal(s.delivered, 0); assert.equal(E.interact(s), true);
  s.player.x = s.cart.x = s.dock.x; s.player.y = s.cart.y = s.dock.y;
  assert.equal(E.interact(s), true); const amount = E.worth(i); assert.equal(s.delivered, amount);
  for (let j = 0; j < 8; j++) E.interact(s);
  assert.equal(s.delivered, amount); assert.equal(i.status, 'sold');
  assert.equal(E.extract(s), false); assert.equal(s.status, 'active'); assert.equal(s.history.length, 0);
});
test('weight, inertia, actual wall collisions and capped frame interval', () => {
  const light = E.create(1), heavy = E.create(1); E.start(light); E.start(heavy);
  heavy.items[0].status = 'loaded'; heavy.items[0].weight = 8;
  for (let n = 0; n < 70; n++) { E.tick(light, { x: 1 }, 1/60); E.tick(heavy, { x: 1 }, 1/60); }
  assert.ok(light.player.x > heavy.player.x); assert.ok(E.distance(heavy.player, heavy.cart) > 5);
  const { s, i } = fixtureCargo();
  s.player.x = 82; s.player.y = 780; s.cart.x = 65; s.cart.y = 780; s.cart.vx = -200;
  E.tick(s, { x: -1 }, .05); assert.ok(i.condition < 100); assert.ok(s.cart.x >= 60);
  const elapsed = s.elapsed; E.tick(s, {}, 400); assert.ok(s.elapsed - elapsed <= .051);
});
test('noise draws a caretaker, Hush spends one use and cooldown prevents reuse', () => {
  const s = E.create(2); E.start(s);
  s.player.x = s.cart.x = 120; s.player.y = s.cart.y = 120;
  Object.assign(s.guards[0], { x: 260, y: 120, stunned: 0 }); s.noise = 80;
  E.tick(s, {}, .05); assert.ok(s.guards[0].alert > 0);
  s.guards[0].timer = .01; E.tick(s, {}, .05);
  assert.equal(s.guards[0].timer,0,'patrol timer remains saveable while chasing');assert.ok(E.restore(E.serialize(s)));
  const count = s.pulse; assert.equal(E.pulse(s), true); assert.equal(s.pulse, count - 1); assert.ok(s.guards[0].stunned > 0);
  assert.equal(E.pulse(s), false); assert.equal(s.pulse, count - 1);
});
test('pause freezes physics, patrols, time and tools; resume has no time jump', () => {
  const s = E.create(3); E.start(s); E.setTarget(s, s.items[0].x, s.items[0].y); E.tick(s, {}, .05); E.pause(s);
  const frozen = E.serialize(s); for (let i = 0; i < 300; i++) E.tick(s, { x: 1 }, .05);
  assert.equal(E.serialize(s), frozen); assert.equal(E.interact(s), false); assert.equal(E.extract(s), false); assert.equal(E.pulse(s), false);
  E.start(s); E.tick(s, {}, .05); assert.equal(s.elapsed, .1);
});
test('time, warnings and insufficient value fail cleanly; restart restores the same reachable night', () => {
  for (const reason of ['timeFail','safetyFail','valueFail']) {
    const s = E.create(81); E.start(s);
    if(reason==='timeFail')s.elapsed=s.limit-.01;
    if(reason==='safetyFail')s.warnings=5;
    if(reason==='valueFail')s.items.forEach(i=>i.condition=0);
    E.tick(s, {}, .05); assert.equal(s.status,'lost'); assert.equal(s.reason,reason); const end=E.serialize(s); E.tick(s,{x:1},.05); assert.equal(E.serialize(s),end);
    const r=E.restart(s); assert.equal(r.status,'ready');assert.equal(r.delivered,0);assert.equal(r.warnings,0);assert.deepEqual(r.grid,s.grid);assert.ok(r.items.every(i=>i.condition===100));E.start(r);assert.equal(r.status,'active');
  }
});
test('storage roundtrip restores safely paused and rejects damaged or forged structure', () => {
  const {s}=fixtureCargo(5); E.tick(s,{},.05);
  const raw=E.serialize(s),r=E.restore(raw); assert.ok(r); assert.equal(r.status,'paused');assert.equal(r.seed,s.seed);assert.equal(r.rng,s.rng);assert.deepEqual(r.items,s.items);E.start(r);assert.equal(r.status,'active');
  for(const raw of ['',null,'{}','[]','{bad',JSON.stringify({version:999}), 'x'.repeat(60001)])assert.equal(E.restore(raw),null);
  const changes=[d=>d.items.push(d.items[0]),d=>d.items[0].id=88,d=>d.items[0].condition=101,d=>d.items[0].sale=999,d=>d.delivered=10000,d=>d.player.x=-999,d=>d.player.vx=null,d=>d.upgrades.rack=9,d=>d.night=88,d=>d.status='complete',d=>d.guards[0].target.x=NaN,d=>d.history=[{}],d=>d.pulse=900];
  for(const change of changes){const d=JSON.parse(raw);change(d);assert.equal(E.restore(JSON.stringify(d)),null);}
});
test('save extensions cannot replace seeded item definitions or inflate a delivery', () => {
  const original=E.create(9127), originalRaw=E.serialize(original), expected=original.items[0];
  for(const [field,value] of [['type',-1],['weight',-100],['value',1e9]]){
    const raw=JSON.parse(originalRaw);raw.items[0].status='loaded';raw.items[0][field]=value;
    const restored=E.restore(JSON.stringify(raw));assert.ok(restored,'unknown extensions are ignored');
    const item=restored.items[0];
    for(const key of ['type','weight','value'])assert.equal(item[key],expected[key],`${field} cannot override ${key}`);
    const before=E.serialize(restored);
    assert.equal(E.hitCargo(restored,120),0);assert.equal(E.interact(restored),false);assert.equal(E.drop(restored),false);
    assert.equal(E.pulse(restored),false);assert.equal(E.extract(restored),false);assert.equal(E.buy(restored,'unknown'),false);
    assert.equal(E.serialize(restored),before,'actions before starting leave saved state untouched');
    E.start(restored);
    assert.doesNotThrow(()=>E.hitCargo(restored,120));assert.ok(E.weight(restored)>0);
    const sale=E.worth(item);assert.ok(sale<=expected.value);assert.equal(E.interact(restored),true);assert.equal(restored.delivered,sale);
    E.interact(restored);assert.equal(restored.delivered,sale,'the normalized item is still credited once');
    assert.equal(E.serialize(original),originalRaw,'loading and invalid actions cannot alter the source state');
  }
});
test('save extensions cannot inject guard routes, replanning timers or prototypes', () => {
  const raw=JSON.parse(E.serialize(E.create(9127))), normal=E.restore(JSON.stringify(raw));
  const injected=JSON.parse('{"route":[{"x":"bad","y":null}],"rethink":1000000000,"speed":1000000000,"__proto__":{"tainted":true}}');
  raw.guards[0]={...raw.guards[0],...injected};
  raw.guards[0].target={...raw.guards[0].target,...JSON.parse('{"route":"bad","__proto__":{"tainted":true}}')};
  const restored=E.restore(JSON.stringify(raw));assert.ok(restored);assert.deepEqual(restored.guards,normal.guards);
  assert.equal(Object.getPrototypeOf(restored.guards[0]),Object.prototype);assert.equal(Object.getPrototypeOf(restored.guards[0].target),Object.prototype);
  E.start(restored);E.start(normal);
  for(let n=0;n<300;n++){E.tick(restored,{x:n<60?1:0},1/30);E.tick(normal,{x:n<60?1:0},1/30);}
  assert.equal(E.serialize(restored),E.serialize(normal),'normal patrol and physics match after ignoring extensions');
});
test('legacy v1 progress survives allowlisted restore across every nested save object', () => {
  const completed=solveCampaign(7).s, originalRaw=E.serialize(completed), raw=JSON.parse(originalRaw);
  const extra=JSON.parse('{"unexpected":{"type":-1},"__proto__":{"tainted":true}}');
  for(const key of ['player','cart','upgrades'])raw[key]={...raw[key],...extra};
  raw.history=raw.history.map(h=>({...h,...extra}));
  raw.items=raw.items.map(i=>({...i,...extra}));
  raw.guards=raw.guards.map(g=>({...g,...extra,target:{...g.target,...extra}}));
  const restored=E.restore(JSON.stringify({...raw,...extra}));assert.ok(restored);assert.equal(restored.version,1);
  assert.equal(E.serialize(restored),originalRaw,'all legitimate v1 fields are retained and only extensions disappear');
  const normalized=JSON.parse(E.serialize(restored));
  assert.equal(JSON.stringify(normalized).includes('tainted'),false);
  assert.equal(Object.prototype.tainted,undefined);
  assert.equal(E.serialize(completed),originalRaw);
});
test('fourteen complete dictionaries have matching placeholders and translated text', () => {
  assert.equal(Object.keys(locales).length,14); const keys=Object.keys(locales.en);
  for(const [lang,dict] of Object.entries(locales)){assert.deepEqual(Object.keys(dict),keys);for(const key of keys){assert.ok(dict[key].trim());assert.deepEqual((dict[key].match(/\{\w+\}/g)||[]).sort(),(locales.en[key].match(/\{\w+\}/g)||[]).sort());if(!['zh-CN','zh-TW','ja'].includes(lang))assert.equal(/[\u4e00-\u9fff]/.test(dict[key]),false);}}
});
test('workshop spending is bounded, upgrades persist, and active shifts cannot buy', () => {
  const s=E.create(8);E.start(s);assert.equal(E.buy(s,'rack'),false);
  // The workshop fixture isolates economy boundaries; full simulations earn access normally.
  s.status='intermission';s.bank=500;
  assert.equal(E.restart(s),null,'a completed shift cannot be restarted to collect its payout twice');
  assert.equal(E.buy(s,'rack'),true);assert.equal(s.bank,425);assert.equal(E.capacity(s),11);
  assert.equal(E.buy(s,'rack'),true);assert.equal(s.bank,290);assert.equal(E.capacity(s),14);
  assert.equal(E.buy(s,'rack'),false);assert.equal(E.buy(s,'unknown'),false);
  assert.equal(E.buy(s,'tool'),true);const n=E.next(s);assert.equal(n.upgrades.rack,2);assert.equal(n.upgrades.tool,1);assert.equal(n.pulse,4);assert.equal(n.bank,s.bank);
  s.bank=0;assert.equal(E.buy(s,'padding'),false);
});
for (const seed of [7, 31, 20261201]) test(`complete five-night rule simulation, seed ${seed}`, () => {
  const {s,log}=solveCampaign(seed);assert.ok(log.loads>=40);assert.ok(log.deliveries>=10);assert.equal(s.history.length,5);
  const {checkpoints,...metrics}=log; console.log('campaign',seed,JSON.stringify(metrics));
});

module.exports = { travel, solveCampaign };

test('dispatch routes, protected slot and trip log survive a mid-run save', () => {
  for(let n=0;n<5;n++) {
    const s=E.dispatch(n);
    E.start(s);
    assert.ok(E.go(s,[1,0],true,0));
    const restored=E.restore(E.serialize(s));
    assert.deepEqual(restored.stops,[1,0,-1]);
    assert.equal(restored.reserve,0);
    E.start(restored);
    while(restored.status==='active'&&restored.stops.length) E.tick(restored,{},1/30);
    assert.equal(restored.status,'active');
    assert.ok(E.atDock(restored));
    assert.equal(restored.shield,0);
    assert.deepEqual(E.cargo(restored).map(i=>i.id),[1,0]);
    assert.equal(E.weight(restored),s.items[0].weight+s.items[1].weight+1);
    assert.ok(E.interact(restored));
    assert.equal(restored.shield,-1);
    assert.deepEqual(restored.trips[0].ids,[1,0]);
    assert.ok(E.restore(E.serialize(restored)));
  }
});

test('route planner prices hazardous tiles, refuses overload and yields to manual input',()=>{
  const s=E.dispatch(0);E.start(s);
  const ids=[0,1,5,2,4];
  const fast=E.plan(s,ids,false), safe=E.plan(s,ids,true);
  assert.ok(fast.risk>safe.risk);
  assert.equal(fast.w,11);
  assert.equal(E.go(s,ids,true,0),false);
  assert.equal(E.go(s,[1,1],true),false);
  assert.equal(E.go(s,[0,1],true,0),true);
  E.tick(s,{x:1});
  assert.deepEqual(s.stops,[]);assert.equal(s.reserve,-1);
});

test('drop uses actual loading order, protection follows one cargo only',()=>{
  const s=E.dispatch(0);E.start(s);
  for(const id of [1,0]){
    const i=s.items[id];
    s.cart.x=s.player.x=i.x;s.cart.y=s.player.y=i.y;
    assert.ok(E.interact(s,id));
  }
  assert.ok(E.protect(s,0));
  E.hitCargo(s,160);
  assert.ok(s.items[0].condition>98&&s.items[1].condition<98);
  assert.ok(E.drop(s));assert.equal(s.items[0].status,'loose');assert.equal(s.shield,-1);
  assert.equal(s.items[1].status,'loaded');
});
