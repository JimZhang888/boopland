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
test('all fourteen languages cover every static and dynamic message',()=>{
  assert.equal(Object.keys(text).length,14);for(const [lang,dict]of Object.entries(text)){assert.deepEqual(Object.keys(dict),Object.keys(text.en));for(const value of Object.values(dict)){assert.equal(typeof value,'string');assert(value.length);if(['en','fr','de','es','pt-BR','vi','tr','id','ru','it'].includes(lang))assert(!/[\u4e00-\u9fff]/.test(value));}}
});

test('every diggable square and all checkpoints connect across 1024 seeded maps',()=>{
  const signatures=new Set();
  for(let i=0;i<1024;i++){
    const seed=(i*2654435761)>>>0,s=E.newGame(seed,true),queue=[9],seen=new Set(queue);
    for(const id of queue)for(const [dx,dy] of E.DIRS){
      const x=id%19+dx,y=Math.floor(id/19)+dy,next=E.index(x,y);
      if(x>=0&&x<19&&y>=0&&y<65&&s.hp[next]>=0&&!seen.has(next)){seen.add(next);queue.push(next)}
    }
    assert.equal(queue.length,s.map.filter(c=>c.hp!==-1).length);
    const relics=E.markers(seed,true);
    signatures.add(JSON.stringify(relics));
    for(let z=0;z<4;z++){
      const {x,y}=relics[z];
      assert.equal(s.map[E.index(x,y)].relic,z);
      for(let flag=1;flag<=2;flag++)assert(seen.has(E.checkpoint(s,z,flag)));
      assert(s.map.filter(c=>c.zone===z&&c.kind==='wall').length>=58);
      const prices=s.map.filter(c=>c.zone<=z&&c.weight).map(c=>c.value).sort((a,b)=>a-b);
      const income=prices.slice(0,Math.ceil(prices.length/2)).reduce((a,b)=>a+b);
      const costs=Object.values(E.PRICES).flatMap(p=>p.slice(0,z+1)).reduce((a,b)=>a+b);
      assert(income>costs);
    }
  }
  assert.equal(signatures.size,1024);
});
for(const seed of [0,42,7,212,4294967295,1642026])test('expedition '+seed+' solved and replayed with exact return forecasts',()=>{
  const {state:s,log}=makePilot(seed,{record:true,expedition:true}).run();
  assert.deepEqual(s.flags,[3,3,3,3]);assert.equal(s.completed,12);assert.equal(s.phase,'won');
  const replay=E.newGame(seed,true);
  for(const a of log){
    const before=E.forecast(replay),battery=replay.energy;
    const r=E.perform(replay,a);assert(r.ok);
    if(r.code==='returned')assert.equal(r.values.sale,before.sale);
    if(r.code==='moved'||r.code==='followed')assert.equal(replay.energy,battery);
    if(replay.turns%20===0)assert(E.deserialize(E.serialize(replay)).ok);
  }
  assert.deepEqual(s,replay);assert.deepEqual(E.deserialize(E.serialize(s)).state,s);
  console.log(JSON.stringify({seed,trips:s.trips,hits:s.used,turns:s.turns,rescues:s.rescues,dug:s.dug}));
});
test('remote and forged routes fail, real same-trip seals survive a reload and seal on return',()=>{
  const pilot=makePilot(42,{expedition:true}),s=pilot.state,a=E.checkpoint(s,0,1),b=E.checkpoint(s,0,2);
  for(const id of [1,-1,3.4,9999,a,b])assert.equal(E.perform(s,{type:'follow',id}).code,'noPath');
  pilot.go(a);assert.equal(s.flags[0],1);pilot.home();assert.equal(s.flags[0],0);
  pilot.act({type:'follow',id:a});assert.equal(s.flags[0],1);
  pilot.go(b,a);assert.equal(s.flags[0],2);
  const persisted=E.deserialize(E.serialize(s));assert(persisted.ok);assert.equal(persisted.state.flags[0],2);
  pilot.home();assert.equal(s.flags[0],3);
  for(const change of [s=>s.flags[1]=3,s=>s.flags[0]=1,s=>s.history[0].track=[8],s=>s.spent=-1,s=>s.used=1e9,s=>s.previous={used:1},s=>s.expedition='yes']){
    const clone=structuredClone(s);change(clone);assert(!E.deserialize(E.serialize(clone)).ok);
  }
});
test('long play: 20000 tunnel steps, 200 lifts, capped history and reloading',()=>{
  const p=makePilot(42,{expedition:true}),s=p.state;
  p.go(E.index(9,2));p.home();
  const id=E.index(9,2);
  for(let i=0;i<200;i++){
    p.act({type:'follow',id});
    for(let j=0;j<100;j++)p.act({type:'step',dx:0,dy:j%2?1:-1});
    assert.equal(s.energy,E.battery(s));p.home();
    if(i%10===0)assert(E.deserialize(E.serialize(s)).ok);
  }
  p.act({type:'follow',id});
  for(let j=0;j<900;j++)p.act({type:'step',dx:0,dy:j%2?1:-1});
  assert.equal(s.track.length,512);p.home();
  assert.equal(s.history.length,6);const raw=E.serialize(s);
  assert(raw.length<30000);assert.deepEqual(E.deserialize(raw).state,s);
  console.log(JSON.stringify({longTurns:s.turns,trips:s.trips,saveLength:raw.length}));
});
test('localized strings preserve placeholders and grade conditions',()=>{
  for(const [lang,dict] of Object.entries(text)){
    for(const [key,value] of Object.entries(text.en)){
      const terms=v=>(v.match(/\{\w+\}/g)||[]).sort();
      assert.deepEqual(terms(dict[key]),terms(value),lang+' '+key);
    }
    assert.equal(dict.badges.split(' / ').length,3);
  }
});


test('both relic pairs affect actual hits and mining on a legal expedition',()=>{
  const p=makePilot(42,{expedition:true,record:true}),{log}=p.run(),s=E.newGame(42,true);
  const observed=new Set();
  for(const a of log){
    const id=a.type==='step'?E.index(s.x+a.dx,s.y+a.dy):-1;
    const c=s.map[id],before=s.energy,hp=s.hp[id],power=s.upgrades.drill+1;
    const leaf=E.paired(s,0),compass=E.paired(s,1);
    const r=E.perform(s,a);
    if(!(hp>0))continue;
    if(compass&&c.kind==='stone'){
      assert.equal(s.hp[id],Math.max(0,hp-power-3));observed.add('stone');
    }
    if(s.hp[id])continue;
    if(c.kind==='chalk'){
      for(const [dx,dy] of E.DIRS){
        const n=E.index(s.x+dx,s.y+dy);
        if(s.map[n].zone===1)assert(s.hp[n]<=1);
      }
      observed.add('chalk');
    }
    if(c.kind==='root'){assert.equal(hp,1);observed.add('root')}
    if(c.kind==='spring'||leaf&&c.kind==='gem'){
      assert.equal(s.energy,Math.min(E.battery(s),before-1+(c.kind==='spring'?8:4)));
      assert.equal(r.code,'charged');observed.add(c.kind);
    }
    if(c.kind==='amber'&&!c.flag){assert.equal(c.weight,3);assert.equal(c.value,195);observed.add('amber')}
  }
  assert.deepEqual([...observed].sort(),['amber','chalk','gem','root','spring','stone']);
});
