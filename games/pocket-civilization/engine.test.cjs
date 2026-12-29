'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const E=require('./engine.js');
const locales=require('./locales-west.js');
const plain=()=>{const s=E.create({seed:42,difficulty:'calm'});for(let y=1;y<8;y++)for(let x=1;x<12;x++)s.tiles[E.idx(x,y)].terrain='plain';return s;};
const doAction=(s,a,p=0)=>{const r=E.act(s,a,p);assert.equal(r.ok,true,JSON.stringify(a)+' '+r.error);return r.state;};
const next=s=>E.endTurn(s).state;
const unit=(s,p,kind,tile)=>{const u={id:s.nextId++,owner:p,kind,tile,hp:E.UNITS[kind].hp,moves:E.UNITS[kind].move,fortified:false};s.units.push(u);return u;};
function city(s,p,tile,pop=1){const c={...E.clone(s.cities[0]),id:s.nextId++,owner:p,tile,pop,food:0,hp:18+pop*2,buildings:[],progress:{},project:null,name:s.cityNames[p]++,completedTurn:0};s.cities.push(c);return c;}
function flood(s,start){const seen=new Set([start]),queue=[start];for(let i=0;i<queue.length;i++)for(const n of E.neighbors(queue[i]))if(E.land(s,n)&&!seen.has(n)){seen.add(n);queue.push(n);}return seen;}
function independentAudit(s){
  assert(E.validate(s),'valid save at turn '+s.turn);
  assert(s.turn<=80);assert(new Set(s.units.map(u=>u.tile)).size===s.units.length);
  assert(new Set(s.cities.map(c=>c.tile)).size===s.cities.length);
  for(const p of [0,1]){
    const f=s.players[p];assert(f.gold>=0&&f.science>=0);assert(s.cities.length<=12);assert(s.units.filter(u=>u.owner===p).length<=18);
    for(const tech of f.tech)for(const req of E.TECH[tech].requires)assert(f.tech.includes(req));
  }
  for(const u of s.units){assert(u.hp>0&&u.hp<=E.UNITS[u.kind].hp);assert(u.moves>=0&&u.moves<=E.UNITS[u.kind].move);assert.notEqual(s.tiles[u.tile].terrain,'water');}
}

test('seed generation is deterministic, diverse, and independent of global randomness',()=>{
  const a=E.create({seed:15}),b=E.create({seed:15});assert.deepEqual(a,b);assert.notDeepEqual(a.tiles,E.create({seed:16}).tiles);
  assert.deepEqual(E.create({seed:-1}),E.create({seed:4294967295}));assert(E.validate(E.create({seed:0})));
});

test('600 seeded islands: all land and ruins connected, reflected resources and equal starts',()=>{
  for(let seed=0;seed<200;seed++)for(const scenario of E.SCENARIOS){
    const s=E.create({seed,scenario}),lands=s.tiles.flatMap((v,n)=>v.terrain==='water'?[]:[n]);
    const left=flood(s,E.idx(2,4)),right=flood(s,E.idx(10,4));assert.equal(left.size,lands.length);assert.equal(right.size,lands.length);
    for(let y=0;y<9;y++)for(let x=0;x<13;x++)assert.deepEqual(s.tiles[y*13+x],s.tiles[y*13+12-x]);
    assert.deepEqual(E.empire(s,0),E.empire(s,1));
    const ruin0=s.tiles.flatMap((v,n)=>v.ruin?[E.distance(E.idx(2,4),n)]:[]).sort();
    const ruin1=s.tiles.flatMap((v,n)=>v.ruin?[E.distance(E.idx(10,4),n)]:[]).sort();assert.deepEqual(ruin0,ruin1);
    assert.deepEqual(E.ownUnits(s,0).map(u=>[u.kind,u.hp,u.moves]),E.ownUnits(s,1).map(u=>[u.kind,u.hp,u.moves]));independentAudit(s);
  }
});

test('commands are immutable and foreign/invalid commands cannot change the original',()=>{
  const s=plain(),copy=E.clone(s),foreign=s.units.find(u=>u.owner===1);
  for(const a of [{type:'move',unit:foreign.id,to:foreign.tile-1},{type:'attack',unit:s.units[0].id,to:-1},{type:'research',tech:'constructor'},{type:'queue',city:s.cities[0].id,project:'__proto__'},{type:'garbage'},null]){
    const r=E.act(s,a);assert.equal(r.ok,false);assert.equal(r.state,s);assert.deepEqual(s,copy);
  }
  const r=E.act(s,{type:'research',tech:'agriculture'});assert(r.ok);assert.notEqual(r.state,s);assert.deepEqual(s,copy);
});

test('research prerequisites, exact payment, switching, and surplus science',()=>{
  let s=plain();s.players[0].science=1000;
  assert.equal(E.act(s,{type:'research',tech:'astronomy'}).ok,false);
  for(const id of ['agriculture','writing','masonry','engineering','philosophy','astronomy'])s=doAction(s,{type:'research',tech:id});
  assert.equal(s.players[0].science,1000-26-42-32-112-126-220);assert.equal(s.players[0].research,null);
  assert.equal(E.act(s,{type:'research',tech:'astronomy'}).ok,false);
  s=plain();s.players[0].science=9;s=doAction(s,{type:'research',tech:'agriculture'});s=doAction(s,{type:'research',tech:'writing'});
  assert.equal(s.players[0].science,9);assert.equal(s.players[0].research,'writing');
  s.players[0].science=40;s=next(s);assert(s.players[0].tech.includes('writing'));assert.equal(s.players[0].science,0);
});

test('civic policies apply explicit tradeoffs to every own city and never grant instant resources',()=>{
  const base=plain();city(base,0,E.idx(5,1));
  const expected={growth:{food:2,production:-1,science:0,gold:0},industry:{food:-2,production:2,science:0,gold:0},scholarship:{food:0,production:0,science:2,gold:-2}};
  for(const [policy,delta] of Object.entries(expected)) {
    const s=doAction(base,{type:'policy',policy});
    assert.equal(s.players[0].gold,base.players[0].gold);assert.equal(s.players[0].science,0);
    for(const c of E.ownCities(base,0))for(const key of Object.keys(delta))assert.equal(E.cityYield(s,c)[key]-E.cityYield(base,c)[key],delta[key]);
    assert.deepEqual(E.cityYield(s,base.cities[1]),E.cityYield(base,base.cities[1]));
    const settled=next(s),rate=E.forecast(s,0);
    assert.equal(settled.players[0].gold,Math.max(0,s.players[0].gold+rate.gold));
    assert.equal(settled.players[0].science,rate.science);
    assert.equal(settled.cities[0].food,E.cityYield(s,s.cities[0]).surplus);
  }
});

test('policy change is limited to once per turn, survives saving, and resets next turn',()=>{
  const original=plain();let s=doAction(original,{type:'policy',policy:'growth'});
  assert.equal(original.players[0].policy,'balanced');
  for(const policy of ['industry','growth','__proto__','constructor',null])assert.equal(E.act(s,{type:'policy',policy}).ok,false);
  assert(!E.legalActions(s).some(a=>a.type==='policy'));
  s=E.deserialize(E.serialize(s));assert.equal(E.act(s,{type:'policy',policy:'industry'}).ok,false);
  s=next(s);assert(E.legalActions(s).some(a=>a.type==='policy'&&a.policy==='industry'));
  s=doAction(s,{type:'policy',policy:'industry'});assert.equal(s.players[0].policyTurn,2);
  s.result={winner:-1,reason:'deadline',turn:s.turn};assert.equal(E.act(s,{type:'policy',policy:'growth'}).ok,false);
});

test('legacy saves retain balanced yields and reject invalid policy metadata',()=>{
  const legacy=plain(),normal=E.cityYield(legacy,legacy.cities[0]);
  for(const player of legacy.players){delete player.policy;delete player.policyTurn;}
  const restored=E.deserialize(E.serialize(legacy));assert.deepEqual(restored,legacy);
  assert.deepEqual(E.cityYield(restored,restored.cities[0]),normal);
  assert.equal(E.act(restored,{type:'policy',policy:'growth'}).ok,true);
  for(const mutate of [s=>s.players[0].policy='constructor',s=>s.players[0].policyTurn=2,s=>s.players[0].policyTurn=-1,s=>s.players[0].policyTurn=0.5]){
    const s=E.clone(legacy);mutate(s);assert.equal(E.validate(s),false);
  }
});

test('wealth and study forecasts match settlement with policy costs counted once',()=>{
  for(const project of ['wealth','study']) {
    let s=plain();s.players[0].tech=['writing'];s=doAction(s,{type:'queue',city:s.cities[0].id,project});s=doAction(s,{type:'policy',policy:'scholarship'});
    const expected=E.forecast(s,0),settled=next(s);
    assert.equal(settled.players[0].gold,s.players[0].gold+expected.gold);
    assert.equal(settled.players[0].science,s.players[0].science+expected.science);
    assert.equal(expected.gold,project==='wealth'?3:0);assert.equal(expected.science,project==='study'?5:4);
  }
});

test('AI chooses policies through the same once-per-turn command and preserves player policies',()=>{
  const base=plain(),expected=doAction(base,{type:'policy',policy:'growth'},1),ai=E.runAI(base,1);
  assert.equal(ai.players[1].policy,expected.players[1].policy);assert.equal(ai.players[1].policyTurn,1);
  assert.deepEqual(ai.players[0],base.players[0]);
  const locked=doAction(base,{type:'policy',policy:'industry'},1);
  assert.equal(E.runAI(locked,1).players[1].policy,'industry');
});

test('first-turn resource arithmetic and automatic growth match independent totals',()=>{
  let s=plain();s=doAction(s,{type:'queue',city:s.cities[0].id,project:'scout'});s=next(s);
  const c=s.cities[0];assert.equal(s.turn,2);assert.equal(c.food,4);assert.equal(c.pop,1);assert.equal(c.progress.scout,3);
  assert.equal(s.players[0].gold,34);assert.equal(s.players[0].science,2);
  for(let i=0;i<4;i++)s=next(s);assert.equal(s.cities[0].pop,2);assert.equal(s.cities[0].food,0);
});

test('starvation removes one person, food never becomes negative, population capped at eight',()=>{
  let s=plain();s.cities[0].pop=8;s.cities[0].food=0;s.cities[0].focus='production';
  for(const n of E.cityTerritory(s,s.cities[0]))s.tiles[n].terrain='forest';
  s=next(s);assert.equal(s.cities[0].pop,7);assert.equal(s.cities[0].food,0);
  s=plain();s.cities[0].pop=8;s.cities[0].food=62;s=next(s);assert.equal(s.cities[0].pop,8);assert(s.cities[0].food<=62);
});

test('worked tiles are disjoint between cities; improvements only yield when worked',()=>{
  const s=plain();city(s,0,E.idx(4,2),3);s.cities[0].pop=3;
  const worked=E.ownCities(s,0).flatMap(c=>E.cityYield(s,c).worked);assert.equal(worked.length,new Set(worked).size);
  const c=s.cities[0],before=E.cityYield(s,c).science;
  const n=E.cityTerritory(s,c).find(n=>!E.cityYield(s,c).worked.includes(n));s.tiles[n].improvement='academy';c.focus='science';
  assert(E.cityYield(s,c).worked.includes(n));assert.equal(E.cityYield(s,c).science,before+3);
});

test('worker spending, technology, terrain, ownership and one-improvement restriction',()=>{
  let s=plain();const u=s.units.find(u=>u.owner===0&&u.kind==='worker');
  assert.equal(E.act(s,{type:'improve',unit:u.id,improvement:'farm'}).ok,false);
  s.players[0].tech=['agriculture'];s.players[0].gold=11;assert.equal(E.act(s,{type:'improve',unit:u.id,improvement:'farm'}).ok,false);
  s.players[0].gold=12;s=doAction(s,{type:'improve',unit:u.id,improvement:'farm'});
  assert.equal(s.players[0].gold,0);assert.equal(s.units.find(v=>v.id===u.id).moves,0);assert.equal(s.tiles[u.tile].improvement,'farm');assert.equal(E.tileYield(s,u.tile).food,5);
  s.units.find(v=>v.id===u.id).moves=2;s.players[0].gold=100;assert.equal(E.act(s,{type:'improve',unit:u.id,improvement:'farm'}).ok,false);
  s.units.find(v=>v.id===u.id).tile=E.idx(10,2);assert.equal(E.act(s,{type:'improve',unit:u.id,improvement:'farm'}).ok,false);
});

test('worker blockers explain every unmet requirement without changing state',()=>{
  const original=E.create({seed:20261201,difficulty:'calm'}),id=original.units.find(u=>u.owner===0&&u.kind==='worker').id;
  assert.deepEqual(E.improvementBlockers(original,original.units.find(u=>u.id===id),'farm'),['terrain','technology']);
  const cases=[
    ['technology',s=>{s.units.find(u=>u.id===id).tile=E.idx(3,3);}],
    ['terrain',s=>{s.players[0].tech=['agriculture'];}],
    ['moves',s=>{s.players[0].tech=['agriculture'];const u=s.units.find(u=>u.id===id);u.tile=E.idx(3,3);u.moves=0;}],
    ['city',s=>{s.players[0].tech=['agriculture'];s.units.find(u=>u.id===id).tile=E.idx(2,4);}],
    ['territory',s=>{s.players[0].tech=['agriculture'];s.units.find(u=>u.id===id).tile=E.idx(6,4);}],
    ['improved',s=>{s.players[0].tech=['agriculture'];s.units.find(u=>u.id===id).tile=E.idx(3,3);s.tiles[E.idx(3,3)].improvement='farm';}],
    ['gold',s=>{s.players[0].tech=['agriculture'];s.units.find(u=>u.id===id).tile=E.idx(3,3);s.players[0].gold=11;}]
  ];
  for(const [reason,prepare] of cases){const s=E.clone(original);prepare(s);const before=E.clone(s),u=s.units.find(v=>v.id===id);assert.deepEqual(E.improvementBlockers(s,u,'farm'),[reason]);assert.equal(E.act(s,{type:'improve',unit:id,improvement:'farm'}).ok,false);assert.deepEqual(s,before);}
  assert.deepEqual(E.improvementBlockers(original,null,'farm'),['worker']);
});

test('48 fresh campaigns legally research, move and construct all four improvements',()=>{
  for(const scenario of E.SCENARIOS)for(const seed of [1,17,33,20261201])for(const [kind,d] of Object.entries(E.IMPROVEMENTS)) {
    let s=E.create({seed,scenario,difficulty:'calm'});const workerId=s.units.find(u=>u.owner===0&&u.kind==='worker').id;
    // Use legal research and defensive rest while waiting, so an exploring
    // rival scout cannot kill the worker before Currency is finished.
    s=doAction(s,{type:'policy',policy:'scholarship'});
    s=doAction(s,{type:'wait',unit:workerId});
    const learn=id=>{if(s.players[0].tech.includes(id))return;for(const prerequisite of E.TECH[id].requires)learn(prerequisite);s=doAction(s,{type:'research',tech:id});while(!s.players[0].tech.includes(id)&&!s.result)s=next(s);assert(!s.result,'research available from a fresh game');};
    learn(d.tech);if(kind!=='mine')s=doAction(s,{type:'move',unit:workerId,to:E.idx(3,3)});
    const worker=s.units.find(u=>u.id===workerId),before=E.clone(s),yieldBefore=E.tileYield(s,worker.tile);
    assert.deepEqual(E.improvementBlockers(s,worker,kind),[]);
    s=doAction(s,{type:'improve',unit:workerId,improvement:kind});
    assert.equal(s.tiles[worker.tile].improvement,kind);assert.equal(s.players[0].gold,before.players[0].gold-d.gold);assert.equal(s.units.find(u=>u.id===workerId).moves,0);
    const resource={farm:'food',mine:'production',academy:'science',market:'gold'}[kind];assert.equal(E.tileYield(s,worker.tile)[resource]-yieldBefore[resource],kind==='farm'||kind==='mine'?2:3);
    assert.deepEqual(E.deserialize(E.serialize(s)),s);assert.equal(before.tiles[worker.tile].improvement,null);independentAudit(s);
  }
});

test('a worker that spends both moves must wait one turn before farming; worked farm increases real city yield',()=>{
  let s=E.create({seed:20261201,difficulty:'calm'});const id=s.units.find(u=>u.owner===0&&u.kind==='worker').id;
  s=doAction(s,{type:'research',tech:'agriculture'});while(!s.players[0].tech.includes('agriculture'))s=next(s);
  s=doAction(s,{type:'move',unit:id,to:E.idx(1,4)});assert.equal(s.units.find(u=>u.id===id).moves,0);
  assert.deepEqual(E.improvementBlockers(s,s.units.find(u=>u.id===id),'farm'),['moves']);
  s=next(s);const c=s.cities.find(c=>c.owner===0),before=E.cityYield(s,c);s=doAction(s,{type:'improve',unit:id,improvement:'farm'});const after=E.cityYield(s,s.cities.find(v=>v.id===c.id));
  assert(after.worked.includes(E.idx(1,4)));assert.equal(after.food,before.food+2);
});

test('production switching preserves separate progress without transferring investment',()=>{
  let s=plain(),c=s.cities[0];s=doAction(s,{type:'queue',city:c.id,project:'scout'});s=next(s);
  s=doAction(s,{type:'queue',city:c.id,project:'worker'});s=next(s);c=s.cities[0];assert.equal(c.progress.scout,3);assert.equal(c.progress.worker,3);
  s=doAction(s,{type:'queue',city:c.id,project:'scout'});s=next(s);assert.equal(s.cities[0].progress.scout,6);assert.equal(s.cities[0].progress.worker,3);
});

test('settler production requires two people and spends exactly one on completion',()=>{
  let s=plain(),c=s.cities[0];assert.equal(E.act(s,{type:'queue',city:c.id,project:'settler'}).ok,false);
  c.pop=2;c.project='settler';c.progress.settler=65;s=next(s);
  assert.equal(s.cities[0].pop,1);assert.equal(s.cities[0].project,null);assert.equal(E.ownUnits(s,0).filter(u=>u.kind==='settler').length,1);
});

test('gold rush pays three per remaining production and cannot complete twice in a turn',()=>{
  let s=plain(),c=s.cities[0];c.project='scout';c.progress.scout=20;s.players[0].gold=30;
  s=doAction(s,{type:'rush',city:c.id});assert.equal(s.players[0].gold,18);assert.equal(s.cities[0].project,null);assert.equal(E.ownUnits(s,0).length,4);
  s=doAction(s,{type:'queue',city:c.id,project:'scout'});s.players[0].gold=1000;
  assert.equal(E.act(s,{type:'rush',city:c.id}).ok,false);assert.equal(E.ownUnits(next(s),0).length,4);
});

test('blocked spawning retains capped production, never stacks units or charges a failed rush',()=>{
  let s=plain(),c=s.cities[0];s.units=s.units.filter(u=>u.owner===1);
  for(const n of [c.tile,...E.cityTerritory(s,c)])unit(s,0,'scout',n);
  c.project='scout';c.progress.scout=23;s.players[0].gold=100;
  assert.equal(E.act(s,{type:'rush',city:c.id}).ok,false);assert.equal(s.players[0].gold,100);
  s=next(s);assert.equal(s.cities[0].progress.scout,24);assert.equal(s.cities[0].project,'scout');independentAudit(s);
});

test('unit and city limits cannot be bypassed through production or founding',()=>{
  const s=plain();s.units=[];
  const free=s.tiles.flatMap((t,n)=>E.land(s,n)&&!E.cityAt(s,n)?[n]:[]);
  for(let i=0;i<18;i++)unit(s,0,'scout',free[i]);assert.equal(E.canProject(s,s.cities[0],'warrior'),false);assert.equal(E.act(s,{type:'queue',city:s.cities[0].id,project:'scout'}).ok,false);
  for(const n of [E.idx(1,1),E.idx(4,1),E.idx(7,1),E.idx(1,7),E.idx(5,7)])city(s,0,n);assert.equal(E.ownCities(s,0).length,6);assert.equal(E.canFound(s,0,E.idx(8,7)),false);
});

test('movement spends terrain cost, respects obstacles and cannot stack or teleport',()=>{
  let s=plain();s.explored=[Array(117).fill(true),Array(117).fill(true)];const u=s.units.find(u=>u.owner===0&&u.kind==='warrior');
  s.tiles[E.idx(3,5)].terrain='hill';s=doAction(s,{type:'move',unit:u.id,to:E.idx(3,5)});assert.equal(s.units.find(v=>v.id===u.id).moves,0);
  assert.equal(E.act(s,{type:'move',unit:u.id,to:E.idx(4,5)}).ok,false);
  s=plain();const scout=s.units[0];assert.equal(E.act(s,{type:'move',unit:scout.id,to:E.idx(10,4)}).ok,false);
  assert.equal(E.act(s,{type:'move',unit:scout.id,to:E.idx(2,3)}).ok,false);
  assert.equal(E.act(s,{type:'move',unit:scout.id,to:E.idx(3,0)}).ok,false);
});

test('ruins visited along a multi-step path grant one reward and reveal intermediate land',()=>{
  let s=plain();const scout=s.units[0];s.tiles[E.idx(4,4)].ruin=true;
  assert.equal(s.explored[0][E.idx(7,4)],false);
  s=doAction(s,{type:'move',unit:scout.id,to:E.idx(5,4)});assert.equal(s.players[0].gold,50);assert.equal(s.players[0].science,12);assert.equal(s.tiles[E.idx(4,4)].ruin,false);assert(s.explored[0][E.idx(7,4)]);
  s=doAction(s,{type:'move',unit:scout.id,to:E.idx(4,4)});assert.equal(s.players[0].gold,50);assert.equal(s.players[0].science,12);
});

test('melee forest and fortification defense, retaliation and fatal blows are deterministic',()=>{
  let s=plain();s.units=[];s.explored[0].fill(true);
  const a=unit(s,0,'warrior',E.idx(5,4)),b=unit(s,1,'warrior',E.idx(6,4));s.tiles[b.tile].terrain='forest';b.fortified=true;
  assert.deepEqual(E.combatPreview(s,a,b.tile),{damage:2,retaliation:2,hp:12,capture:false});
  s=doAction(s,{type:'attack',unit:a.id,to:b.tile});assert.equal(s.units.find(u=>u.id===b.id).hp,10);assert.equal(s.units.find(u=>u.id===a.id).hp,10);assert.equal(s.units.find(u=>u.id===a.id).moves,0);
  s.units.find(u=>u.id===a.id).moves=2;s.units.find(u=>u.id===b.id).hp=2;s=doAction(s,{type:'attack',unit:a.id,to:b.tile});assert(!s.units.some(u=>u.id===b.id));assert.equal(s.units.find(u=>u.id===a.id).hp,10);
});

test('archers fire at range two without retaliation and cannot capture cities',()=>{
  let s=plain();s.units=[];s.explored[0].fill(true);const archer=unit(s,0,'archer',E.idx(8,4));s.cities[1].hp=1;
  s=doAction(s,{type:'attack',unit:archer.id,to:s.cities[1].tile});assert.equal(s.cities[1].owner,1);assert.equal(s.cities[1].hp,1);assert.equal(s.units[0].hp,9);assert.equal(s.result,null);
  s.units[0].moves=2;assert.equal(E.act(s,{type:'attack',unit:archer.id,to:s.cities[0].tile}).ok,false);
});

test('bronze upgrades combat while walls absorb siege damage and raise city defense',()=>{
  const s=plain();s.units=[];s.explored[0].fill(true);const a=unit(s,0,'warrior',E.idx(9,4)),c=s.cities[1];
  assert.equal(E.combatPreview(s,a,c.tile).damage,5);s.players[0].tech=['masonry','bronze'];assert.equal(E.combatPreview(s,a,c.tile).damage,6);
  c.buildings=['walls'];c.hp=32;assert.equal(E.cityMaxHp(c),32);assert.equal(E.combatPreview(s,a,c.tile).damage,5);assert.equal(E.combatPreview(s,a,c.tile).retaliation,4);
  const r=doAction(s,{type:'attack',unit:a.id,to:c.tile});assert.equal(r.cities[1].hp,27);assert.equal(r.units[0].hp,8);
});

test('garrisons absorb attacks before the city; only melee capture ends conquest',()=>{
  let s=plain();s.units=[];s.explored[0].fill(true);const a=unit(s,0,'warrior',E.idx(9,4)),g=unit(s,1,'worker',E.idx(10,4));g.hp=1;s.cities[1].hp=3;
  s=doAction(s,{type:'attack',unit:a.id,to:g.tile});assert.equal(s.cities[1].owner,1);assert.equal(s.cities[1].hp,3);
  s.units[0].moves=2;s=doAction(s,{type:'attack',unit:a.id,to:E.idx(10,4)});assert.equal(s.cities[1].owner,0);assert.equal(s.units[0].tile,E.idx(10,4));assert.deepEqual(s.result,{winner:0,reason:'conquest',turn:1});assert(E.validate(s));
});

test('capturing a seventh city is legal and remains fully saveable beyond the settlement limit',()=>{
  let s=plain();s.units=[];s.explored[0].fill(true);
  for(const n of [E.idx(1,1),E.idx(4,1),E.idx(7,1),E.idx(1,7),E.idx(5,7)])city(s,0,n);
  assert.equal(E.ownCities(s,0).length,6);const a=unit(s,0,'warrior',E.idx(9,4));s.cities[1].hp=1;
  s=doAction(s,{type:'attack',unit:a.id,to:E.idx(10,4)});assert.equal(E.ownCities(s,0).length,7);assert.equal(s.result.winner,0);assert(E.validate(s));assert.deepEqual(E.deserialize(E.serialize(s)),s);
});

test('rest heals and stays defensive across turns for both sides until the unit moves',()=>{
  let s=plain();const u=s.units[0];u.hp=1;s=doAction(s,{type:'wait',unit:u.id});assert(s.units[0].fortified);
  s=next(s);assert.equal(s.units[0].hp,5);assert.equal(s.units[0].moves,3);assert.equal(s.units[0].fortified,true);
  assert(E.ownUnits(s,1).some(u=>u.fortified));s=doAction(s,{type:'move',unit:u.id,to:E.idx(4,4)});assert.equal(s.units[0].fortified,false);
});

test('founding respects distance, spends the settler and reveals the new city territory',()=>{
  let s=plain();s.units=[];const u=unit(s,0,'settler',E.idx(4,4));assert.equal(E.act(s,{type:'found',unit:u.id}).ok,false);
  u.tile=E.idx(5,4);s=doAction(s,{type:'found',unit:u.id});assert.equal(E.ownCities(s,0).length,2);assert.equal(E.ownUnits(s,0).length,0);assert(s.explored[0][E.idx(8,4)]);assert(E.validate(s));
});

test('science victory requires the completed project and freezes future actions',()=>{
  let s=plain();s.players[0].tech=Object.keys(E.TECH);const c=s.cities[0];c.project='beacon';c.progress.beacon=207;
  assert.equal(s.result,null);s=next(s);assert.deepEqual(s.result,{winner:0,reason:'science',turn:1});assert.equal(E.endTurn(s).ok,false);assert.equal(E.act(s,{type:'wait',unit:s.units[0].id}).ok,false);assert(E.deserialize(E.serialize(s)).result);
});

test('AI science completion is a player defeat, not a player success',()=>{
  let s=plain();s.players[1].tech=Object.keys(E.TECH);const c=s.cities[1];c.project='beacon';c.progress.beacon=207;
  s=next(s);assert.deepEqual(s.result,{winner:1,reason:'science',turn:1});
});

test('expansion needs five cities, sixteen people and three uninterrupted round ends',()=>{
  function ready(){const s=plain();s.cities[0].pop=4;for(const n of [E.idx(1,1),E.idx(4,1),E.idx(7,1),E.idx(1,7)])city(s,0,n,4);return s;}
  let s=ready();s=next(s);assert.equal(s.players[0].union,1);assert.equal(s.result,null);s=next(s);assert.equal(s.players[0].union,2);s=next(s);assert.deepEqual(s.result,{winner:0,reason:'expansion',turn:3});
  s=next(ready());for(const c of E.ownCities(s,0))c.pop=1;s=next(s);assert.equal(s.players[0].union,0);assert.equal(s.result,null);
});

test('simultaneous expansion victories end as a saved shared result',()=>{
  let s=plain();for(const c of s.cities)c.pop=4;
  for(const n of [E.idx(1,1),E.idx(4,1),E.idx(1,7),E.idx(4,7)])city(s,0,n,4);
  for(const n of [E.idx(8,1),E.idx(11,1),E.idx(8,7),E.idx(11,7)])city(s,1,n,4);
  s.players[0].union=s.players[1].union=2;s=next(s);assert.deepEqual(s.result,{winner:-1,reason:'expansion',turn:1});assert.deepEqual(E.deserialize(E.serialize(s)),s);
});

test('the 80th turn is playable and unresolved games end exactly at its close',()=>{
  let s=plain();s.turn=79;s=next(s);assert.equal(s.turn,80);assert.equal(s.result,null);
  s=doAction(s,{type:'research',tech:'agriculture'});s=next(s);assert.deepEqual(s.result,{winner:-1,reason:'deadline',turn:80});
});

test('save round trip includes progress, fog, unit actions, history and deterministic continuation',()=>{
  let s=plain();s=doAction(s,{type:'research',tech:'agriculture'});s=doAction(s,{type:'queue',city:s.cities[0].id,project:'worker'});s=doAction(s,{type:'move',unit:s.units[0].id,to:E.idx(5,4)});s=next(s);
  const restored=E.deserialize(E.serialize(s));assert.deepEqual(restored,s);assert.notEqual(restored,s);
  let a=s,b=restored;for(let i=0;i<8;i++){a=next(a);b=next(b);}assert.deepEqual(a,b);
});

test('malformed, excessive, duplicate, impossible and prototype-like saves are rejected',()=>{
  const raw=E.serialize(plain());for(const value of ['',null,'{}','{','x'.repeat(150001),raw.replace('pocket-civilization','other')])assert.equal(E.deserialize(value),null);
  const mutations=[s=>s.version=9,s=>s.turn=81,s=>s.players[0].gold=-1,s=>s.players[0].tech=['astronomy'],s=>s.tiles[0].terrain='lava',s=>s.units[0].moves=100,s=>s.units[0].hp=0,s=>s.units[0].tile=s.units[1].tile,s=>s.units[0].id=s.cities[0].id,s=>s.cities[0].project='constructor',s=>s.cities[0].progress={constructor:4},s=>s.explored[0]=[],s=>s.cities[0].tile=s.cities[1].tile,s=>s.units[0].tile=s.cities[1].tile,s=>s.log=[{turn:1,key:'<script>'}]];
  for(const mutation of mutations){const s=plain();mutation(s);assert.equal(E.deserialize(JSON.stringify({format:'pocket-civilization',version:1,state:s})),null);}
});

test('replay resets all progress while retaining the exact seeded starting island',()=>{
  const start=E.create({seed:9,scenario:'upland',difficulty:'bold'});let s=start;for(let i=0;i<12;i++)s=next(s);const replay=E.create({seed:s.seed,scenario:s.scenario,difficulty:s.difficulty});assert.deepEqual(replay,start);
  const action=E.act(start,{type:'move',unit:start.units[0].id,to:E.idx(4,4)});assert(action.ok);assert.deepEqual(start,replay,'the old immutable snapshot is a complete undo boundary');
});

test('AI actions terminate, exhaust available units and never invent resources',()=>{
  let s=plain();s.players[1].tech=['agriculture','masonry','writing'];s.players[1].science=300;s.players[1].gold=100;s.turn=10;
  const before=E.clone(s),after=E.runAI(s,1);assert.deepEqual(before,s);assert(after.units.filter(u=>u.owner===1).every(u=>u.moves===0));
  const events=after.log.slice(before.log.length),ruins=events.filter(e=>e.owner===1&&e.key==='ruin').length,tech=events.filter(e=>e.owner===1&&e.key==='discovered').reduce((n,e)=>n+E.TECH[e.item].cost,0);
  const builtTiles=after.tiles.filter((t,n)=>t.improvement!==before.tiles[n].improvement);const spent=builtTiles.reduce((n,t)=>n+E.IMPROVEMENTS[t.improvement].gold,0);
  assert.equal(after.players[1].gold,before.players[1].gold+18*ruins-spent);assert.equal(after.players[1].science,before.players[1].science+12*ruins-tech);independentAudit(after);
});

test('AI settlement planning does not read unexplored coastline information',()=>{
  for(let seed=1;seed<=40;seed++){
    const s=E.create({seed});for(const u of s.units)u.moves=0;unit(s,1,'settler',s.cities[1].tile);
    const a=E.clone(s),b=E.clone(s);
    for(let n=0;n<117;n++)if(!s.explored[1][n]&&!E.cityAt(s,n)&&!E.unitAt(s,n)&&!s.tiles[n].ruin){a.tiles[n].terrain='water';b.tiles[n].terrain='plain';}
    assert.deepEqual(E.ownUnits(E.runAI(a,1),1),E.ownUnits(E.runAI(b,1),1));
  }
});

test('24 seeded randomized legal games preserve invariants through a real ending',()=>{
  for(let seed=1;seed<=24;seed++){
    let s=E.create({seed:seed*7919,scenario:E.SCENARIOS[seed%3],difficulty:E.DIFFICULTIES[seed%3]}),rng=E.random(seed*1237);
    while(!s.result){
      for(let k=0;k<5&&!s.result;k++){
        const actions=E.legalActions(s);if(!actions.length)break;
        const a=actions[Math.floor(rng()*actions.length)];s=doAction(s,a);independentAudit(s);
      }
      if(!s.result)s=next(s);independentAudit(s);
    }
    assert(s.result.turn<=80);assert.deepEqual(E.deserialize(E.serialize(s)),s);
  }
});

test('30 full deterministic AI matches reach science and expansion wins for both sides',()=>{
  const endings=new Set();
  for(let seed=1;seed<=30;seed++){
    let s=E.create({seed,scenario:E.SCENARIOS[seed%3],difficulty:E.DIFFICULTIES[seed%3]});
    while(!s.result){s=E.runAI(s,0);if(!s.result)s=next(s);independentAudit(s);}
    endings.add(s.result.reason+'-'+s.result.winner);
  }
  for(const ending of ['science-0','science-1','expansion-0','expansion-1'])assert(endings.has(ending),ending+' reachable from a fresh map');
});

test('all eight localizations contain the same 239 keys and interpolation variables',()=>{
  assert.deepEqual(Object.keys(locales).sort(),['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it'].sort());
  const keys=Object.keys(locales.en).sort();assert.equal(keys.length,239);
  for(const [lang,dict] of Object.entries(locales)){
    assert.deepEqual(Object.keys(dict).sort(),keys);
    for(const key of keys){assert.equal(typeof dict[key],'string');assert(dict[key].trim());assert.deepEqual((dict[key].match(/\{\w+\}/g)||[]).sort(),(locales.en[key].match(/\{\w+\}/g)||[]).sort(),lang+' '+key);assert(!/<\/?[a-z]/i.test(dict[key]));}
  }
});

test('static entry references local existing scripts/styles and only this game assets',()=>{
  const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
  for(const match of html.matchAll(/(?:src|href)="([^"#]+)"/g)){assert(!/^https?:/.test(match[1]));assert(fs.existsSync(path.resolve(__dirname,match[1].split(/[?#]/)[0])));}
  assert.equal((html.match(/src="\.\.\/\.\.\/analytics\.js(?:\?v=[\w.-]+)?"/g)||[]).length,1);
  assert.equal((html.match(/src="\.\.\/\.\.\/i18n\.js(?:\?v=[\w.-]+)?"/g)||[]).length,1);
  for(const match of html.matchAll(/data-i18n(?:-label|-title)?="pocketCiv\.([^"]+)"/g))assert(locales.en[match[1]],match[1]);
});

test('catalog handoff has the requested category, path, cover and thirteen complete locales',()=>{
  const entry=JSON.parse(fs.readFileSync(path.join(__dirname,'catalog-entry.json'),'utf8'));
  assert.equal(entry.title,'袖珍文明');assert.equal(entry.category,'策略');assert.equal(entry.path,'./games/pocket-civilization/index.html');assert.match(entry.color,/^#[0-9a-f]{6}$/i);
  for(const lang of ['en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it']){assert.equal(entry.locales[lang].title,locales[lang].title);assert(entry.locales[lang].description.length>10);}
  assert(fs.existsSync(path.resolve(__dirname,'../..',entry.cover)));assert(entry.description.length>10);
});
