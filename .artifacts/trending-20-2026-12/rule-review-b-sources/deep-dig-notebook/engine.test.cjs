'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const E=require('./engine.js'),{makePilot}=require('./solver.cjs'),text=require('./text.js');
test('fixed seeds reproduce terrain and four distinct regions',()=>{
  const a=E.newGame(),b=E.newGame();assert.deepEqual(a.map,b.map);assert.notDeepEqual(a.map,E.newGame(44).map);
  assert.deepEqual(E.RELICS.map(p=>E.zone(p.y)),[0,1,2,3]);assert.equal(a.map.filter(c=>c.kind==='relic').length,4);
  for(let z=0;z<4;z++)assert(a.map.filter(c=>c.zone===z&&c.weight).reduce((n,c)=>n+c.value,0)>E.PRICES.drill[Math.min(z,2)]*2);
});
test('only orthogonally adjacent tiles can be mined and empty tiles cannot yield again',()=>{
  const s=E.newGame(),before=E.serialize(s);for(const [dx,dy]of [[1,1],[0,2],[0,0],[-2,0],[.5,.5]])assert.equal(E.perform(s,{type:'dig',dx,dy}).code,'adjacent');assert.equal(E.serialize(s),before);
  assert.equal(E.perform(s,{type:'dig',dx:1,dy:0}).code,'empty');
  const p=makePilot();p.mineOne();const id=p.state.bag[0],oldGold=E.bagValue(p.state)+E.soldValue(p.state);const x=p.state.x,y=p.state.y;let neighbor=E.DIRS.find(([dx,dy])=>p.state.hp[E.index(x+dx,y+dy)]===0);assert(neighbor);p.act({type:'step',dx:neighbor[0],dy:neighbor[1]});p.act({type:'step',dx:-neighbor[0],dy:-neighbor[1]});assert.equal([...p.state.bag,...p.state.sold].filter(n=>n===id).length,1);assert.equal(E.bagValue(p.state)+E.soldValue(p.state),oldGold);
});
test('every dug tile stays surface-connected and walking has no power cost',()=>{
  const p=makePilot();for(let i=0;i<25;i++){p.mineOne();assert(E.path(p.state));}const energy=p.state.energy,route=E.path(p.state);if(route.length>2){const n=route[1];p.act({type:'step',dx:n%E.WIDTH-p.state.x,dy:Math.floor(n/E.WIDTH)-p.state.y});assert.equal(p.state.energy,energy);}p.home();assert.equal(p.state.energy,E.battery(p.state));
});
test('full packs reject ore before consuming power or changing rock damage',()=>{
  const p=makePilot();p.go(E.index(9,6));while(E.load(p.state)<E.capacity(p.state)-1)p.mineOne();
  const s=p.state; // Search an ore on the frontier; fill using legal commands if needed.
  let tested=false;
  for(let attempt=0;attempt<30&&!tested;attempt++){
    const targets=s.map.map((c,id)=>({c,id})).filter(({c,id})=>c.weight>0&&s.hp[id]>0&&c.zone===0&&E.load(s)+c.weight>E.capacity(s));
    for(const {id}of targets){const x=id%E.WIDTH,y=Math.floor(id/E.WIDTH);for(const [dx,dy]of E.DIRS){const nx=x-dx,ny=y-dy;if(nx<0||nx>=E.WIDTH||ny<0||ny>=E.HEIGHT)continue;const route=E.path(s,E.index(s.x,s.y),E.index(nx,ny));if(!route||route.some(n=>n<E.WIDTH))continue;for(const n of route.slice(1))p.act({type:'step',dx:n%E.WIDTH-s.x,dy:Math.floor(n/E.WIDTH)-s.y});const before=E.serialize(s);assert.equal(E.perform(s,{type:'dig',dx,dy}).code,'fullBag');assert.equal(E.serialize(s),before);tested=true;break;}if(tested)break;}
    if(!tested)p.mineOne();
  }
  assert(tested);
});
test('cell restores bounded power, is single-use, and restocks at camp',()=>{
  const p=makePilot();p.mineOne();const before=p.state.energy;p.act({type:'cell'});assert.equal(p.state.energy,Math.min(E.battery(p.state),before+Math.ceil(E.battery(p.state)*.6)));assert.equal(p.state.cell,0);assert.equal(E.perform(p.state,{type:'cell'}).code,'noCell');p.home();assert.equal(p.state.cell,1);assert.equal(E.perform(p.state,{type:'cell'}).code,'atCamp');
});
test('empty power ends a trip; rescue preserves relics, terrain, upgrades and half the cargo',()=>{
  const p=makePilot();p.go(E.index(4,14));let s=p.state;assert.deepEqual(s.carried,[0]);
  // Spend the remaining battery through legal adjacent digs; no stat injection.
  while(s.phase==='playing'){
    let moved=false;for(const [dx,dy]of E.DIRS){const x=s.x+dx,y=s.y+dy;if(x<1||x>17||y<1||y>16)continue;const id=E.index(x,y);if(s.hp[id]>0&&E.load(s)+s.map[id].weight<=E.capacity(s)){p.act({type:'step',dx,dy});moved=true;break;}}
    if(!moved){const open=[];for(let id=19;id<17*19;id++)if(s.hp[id]===0&&E.DIRS.some(([dx,dy])=>{const x=id%19+dx,y=Math.floor(id/19)+dy;return x>0&&x<18&&y>0&&y<=16&&s.hp[E.index(x,y)]>0&&E.load(s)+s.map[E.index(x,y)].weight<=E.capacity(s);})){const route=E.path(s,E.index(s.x,s.y),id);if(route){open.push(route);break;}}assert(open.length);for(const n of open[0].slice(1))p.act({type:'step',dx:n%19-s.x,dy:Math.floor(n/19)-s.y});}
  }
  assert.equal(s.energy,0);assert.equal(E.perform(s,{type:'return'}).code,'dark');const terrain=[...s.hp],cargo=s.bag.length,oldLost=s.lost.length;p.act({type:'rescue'});assert.equal(s.phase,'playing');assert.equal(s.lost.length-oldLost,Math.floor(cargo/2));assert(s.relics.includes(0));assert.deepEqual(s.hp,terrain);assert.equal(s.y,0);assert.equal(s.energy,E.battery(s));assert(E.deserialize(E.serialize(s)).ok);
});
test('upgrades require camp and honest money; deep layers require the proper drill',()=>{
  const p=makePilot();assert.equal(E.perform(p.state,{type:'upgrade',gear:'drill'}).code,'poor');p.mineOne();assert.equal(E.perform(p.state,{type:'upgrade',gear:'drill'}).code,'campOnly');p.home();p.earn(100);const money=p.state.money;p.act({type:'upgrade',gear:'drill'});assert.equal(p.state.upgrades.drill,1);assert.equal(p.state.money,money-90);p.go(E.index(9,32));assert.equal(E.perform(p.state,{type:'step',dx:0,dy:1}).code,'hard');p.home();p.upgrade('drill',3);assert.equal(E.perform(p.state,{type:'upgrade',gear:'drill'}).code,'maxed');
});
test('partial rock damage, position, cargo and random seed survive save and reload',()=>{
  const p=makePilot(32);p.mineOne();const s=p.state;for(const [dx,dy]of E.DIRS){const id=E.index(s.x+dx,s.y+dy);if(s.hp[id]>0&&s.map[id].zone===0&&E.load(s)+s.map[id].weight<=E.capacity(s)){p.act({type:'dig',dx,dy});break;}}const round=E.deserialize(E.serialize(s));assert(round.ok);assert.deepEqual(round.state,s);
});
test('tier limits keep optional spending below available ore, even after rescue losses',()=>{
  const p=makePilot();p.upgrade('battery',1);assert.equal(E.perform(p.state,{type:'upgrade',gear:'battery'}).code,'gearLocked');p.upgrade('bag',1);assert.equal(E.perform(p.state,{type:'upgrade',gear:'bag'}).code,'gearLocked');
  for(const seed of [E.DEFAULT_SEED,42,20261201]){const s=E.newGame(seed);
    for(let z=0;z<3;z++){
      const ore=s.map.filter(c=>c.zone<=z&&c.weight).map(c=>c.value).sort((a,b)=>a-b);
      // Count all accessible regions together, including mixed-region cargo.
      // Retaining only the cheapest half still funds all upgrades and the gate.
      const minimumRevenue=ore.slice(0,Math.ceil(ore.length/2)).reduce((a,b)=>a+b,0);
      const allAvailableCosts=Object.values(E.PRICES).reduce((sum,prices)=>sum+prices.slice(0,z+1).reduce((a,b)=>a+b,0),0);
      assert(minimumRevenue>allAvailableCosts,'Unsafe economy at layer '+z);
    }
  }
});
test('corrupt, oversized, unsupported, disconnected and forged saves reset safely',()=>{
  for(const bad of ['',null,'{}','[1,2]','{','x'.repeat(200001),E.serialize(E.newGame()).replace('1642026','1642027')]){const r=E.deserialize(bad);assert(!r.ok);assert.deepEqual(r.state,E.newGame());}
  const changes=[s=>s.energy=-1,s=>s.money=Infinity,s=>s.hp[100]=0,s=>s.x=400,s=>s.upgrades.drill=99,s=>s.completed=12,s=>s.bag=[55,55],s=>s.map=null];
  for(const change of changes.slice(0,-1)){const s=E.newGame();change(s);assert(!E.deserialize(E.serialize(s)).ok);}
});
test('restarting reconstructs the same untouched map and clears the ledger',()=>{
  const p=makePilot(999);p.mineOne();p.home();const restarted=E.newGame(p.state.seed);assert.deepEqual(restarted,E.newGame(999));assert.equal(restarted.dug,0);assert.equal(restarted.money,0);assert.equal(restarted.completed,0);
});
for(const seed of [E.DEFAULT_SEED,42,20261201])test('complete campaign through legal actions, with reloads at milestones: seed '+seed,()=>{
  let stages=0;const {state,actions}=makePilot(seed,{onStage:()=>stages++}).run();assert.equal(state.phase,'won');assert.equal(state.completed,12);assert.deepEqual(state.relics,[0,1,2,3]);assert.equal(state.y,0);assert(state.dug>=130);assert(E.soldValue(state)>=700);assert(state.trips>8);assert(actions>400);assert(stages>=8);assert(E.deserialize(E.serialize(state)).ok);assert.equal(E.perform(state,{type:'step',dx:0,dy:1}).code,'finished');
});
test('all eight languages cover every static and dynamic message',()=>{
  assert.equal(Object.keys(text).length,8);for(const [lang,dict]of Object.entries(text)){assert.deepEqual(Object.keys(dict),Object.keys(text.en));for(const value of Object.values(dict)){assert.equal(typeof value,'string');assert(value.length);if(['en','fr','de','es','pt-BR'].includes(lang))assert(!/[\u4e00-\u9fff]/.test(value));}}
});
