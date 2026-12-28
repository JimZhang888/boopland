'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),E=require('./engine.js'),{solve}=require('./solver.cjs');
const clone=x=>JSON.parse(JSON.stringify(x));
const item=(uid,type,x,y,rot=0)=>({uid,type,x,y,rot});
function fixture(items=[],gold=20){const s=E.newGame('rules');s.items=items;s.nextId=Math.max(0,...items.map(i=>i.uid))+1;s.gold=gold;return s;}
test('30 differentiated items and six unique craft outputs',()=>{
  assert.equal(Object.keys(E.ITEMS).length,30);assert.equal(E.RECIPES.length,6);assert.equal(new Set(E.RECIPES.map(r=>r[2])).size,6);
  const sig=new Set();for(const d of Object.values(E.ITEMS)){assert(d.shape.length>=1);assert(d.price>=2);sig.add(JSON.stringify([d.shape,d.stats,d.effect,d.target,d.amount,d.stars]));}assert.equal(sig.size,30);
});
test('seed reproduces initial stock and local rivals; different seed differs',()=>{assert.deepEqual(E.newGame('map'),E.newGame('map'));assert.notDeepEqual(E.newGame('map').enemy,E.newGame('bell').enemy);});
test('initial state and sequential item identity are valid',()=>{const s=E.newGame(1);assert(E.validate(s));assert.equal(s.items.length,4);assert.equal(new Set(s.items.map(i=>i.uid)).size,4);assert.equal(s.phase,'shop');});
test('all rotations preserve occupied area, normalize origin and reject overflow',()=>{
  for(const d of Object.values(E.ITEMS))for(let r=0;r<4;r++){
    const g=E.geometry(d.id,r);assert.equal(g.cells.length,d.shape.length);assert.equal(new Set(g.cells.map(c=>c.join(','))).size,d.shape.length);assert.equal(Math.min(...g.cells.map(c=>c[0])),0);assert.equal(Math.min(...g.cells.map(c=>c[1])),0);
    assert(E.canPlace([],d.id,0,0,r));assert(!E.canPlace([],d.id,-1,0,r));assert(!E.canPlace([],d.id,6,0,r));assert(!E.canPlace([],d.id,0,5,r));
  }
});
test('overlap and out-of-bounds moves are atomic; own cells may be reused',()=>{
  const s=fixture([item(1,'knife',0,0),item(2,'water',1,0)]),before=clone(s);
  assert.equal(E.move(s,1,1,0,0).ok,false);assert.deepEqual(s,before);assert.equal(E.move(s,1,5,4,0).ok,false);assert.deepEqual(s,before);
  assert(E.move(s,1,0,1,0).ok);assert.equal(E.cells(s.items[0]).length,2);assert(E.move(s,1,0,2,1).ok);
});
test('rotation turns directional star slots and creates/removes a real bonus',()=>{
  const s=fixture([item(1,'knife',1,0),item(2,'stone',0,0)]);
  assert.equal(E.profile(s.items).weapons[0].damage,7);assert(E.move(s,2,0,0,2).ok);assert.equal(E.profile(s.items).weapons[0].damage,5);
  assert.deepEqual(E.geometry('stone',1).stars,[[1,0],[0,1]]);
});
test('two stars on the same item count once; wrong item tags do not activate',()=>{
  const items=[item(1,'whetstone',0,0),item(2,'knife',1,0)];assert.equal(E.links(items).length,1);assert.equal(E.profile(items).weapons[0].damage,9);
  items[1].type='water';assert.equal(E.links(items).length,0);
});
test('moving the same stone changes an actual battle outcome',()=>{
  const enemy=[item(1,'knife',0,0)],connected=[item(1,'knife',0,0),item(2,'stone',1,1,2)],disconnected=[item(1,'knife',0,0),item(2,'stone',4,4)];
  assert.equal(E.fight(connected,enemy,1,7).winner,'win');assert.equal(E.fight(disconnected,enemy,1,7).winner,'draw');
});
test('all eight star effects modify their designated combat attributes',()=>{
  const star=(type,target='knife')=>E.profile([item(1,type,0,0),item(2,target,1,0)]);
  assert.equal(star('resin').weapons[0].poison,1);assert.equal(star('stone').weapons[0].damage,7);assert.equal(star('feather').weapons[0].cooldown,1.8*.85);assert.equal(star('clover').weapons[0].crit,.2);assert.equal(star('bell').weapons[0].cost,1);
  assert.equal(star('thread','buckler').shield,28);assert.equal(star('lantern','water').healers[0].heal,2);assert.equal(star('map','boots').regen,2.3+.3+.35);
});
test('stowing and repacking conserve objects and remove combat effects',()=>{const s=fixture([item(1,'knife',0,0),item(2,'water',2,0)]);const p=E.profile(s.items);assert(E.move(s,2,null,null,1).ok);assert.equal(s.items.length,2);assert(E.profile(s.items).regen<p.regen);assert(E.move(s,2,3,3,1).ok);assert.equal(E.profile(s.items).regen,p.regen);});
test('buying, selling and failed repeated purchase conserve coins and identities',()=>{
  const s=fixture([],10);s.shop=[{type:'knife',locked:false},null,null,null];const bought=E.buy(s,0);assert(bought.ok);assert.equal(s.gold,7);assert.equal(s.items.length,1);assert.equal(s.items[0].x,null);const before=clone(s);assert.equal(E.buy(s,0).ok,false);assert.deepEqual(s,before);
  assert.equal(E.sell(s,bought.uid).price,1);assert.equal(s.gold,8);assert.equal(s.items.length,0);const after=clone(s);assert.equal(E.sell(s,bought.uid).ok,false);assert.deepEqual(s,after);
});
test('insufficient funds and stash overflow cannot lose coins or offers',()=>{
  const s=fixture([],0);s.shop[0]={type:'knife',locked:false};const before=clone(s);assert.equal(E.buy(s,0).error,'gold');assert.deepEqual(s,before);
  s.gold=20;s.items=Array.from({length:8},(_,i)=>item(i+1,'berry',null,null));s.nextId=9;const full=clone(s);assert.equal(E.buy(s,0).error,'stashFull');assert.deepEqual(s,full);
});
test('locks survive refresh and advancing a round; locked-all refresh is free',()=>{
  const s=E.newGame(9);E.lock(s,0);const offer=clone(s.shop[0]),coins=s.gold;E.refresh(s);assert.deepEqual(s.shop[0],offer);assert.equal(s.gold,coins-2);
  E.runRound(s);E.nextRound(s);assert.deepEqual(s.shop[0],offer);
  for(let i=0;i<4;i++)if(!s.shop[i].locked)E.lock(s,i);const before=clone(s);assert.equal(E.refresh(s).error,'allLocked');assert.deepEqual(s,before);
});
test('diagonal contact cannot craft and unplaced materials cannot craft',()=>{
  const s=fixture([item(1,'knife',0,0),item(2,'stone',1,2)]),before=clone(s);assert.equal(E.craft(s,0).error,'craftAdjacent');assert.deepEqual(s,before);E.move(s,2,null,null,0);assert.equal(E.craftable(s,0),null);
});
test('all recipes consume exactly two ingredients and repeated crafting is idempotent',()=>{
  for(let ri=0;ri<E.RECIPES.length;ri++){
    const [a,b,out]=E.RECIPES[ri],s=fixture([item(1,a,0,0),item(2,b,null,null)]);let placed=false;
    outer:for(let r=0;r<4;r++)for(let y=0;y<5;y++)for(let x=0;x<6;x++)if(E.canPlace(s.items,b,x,y,r,2)&&E.adjacent(s.items[0],item(2,b,x,y,r))){E.move(s,2,x,y,r);placed=true;break outer;}
    assert(placed);const gold=s.gold,res=E.craft(s,ri);assert(res.ok);assert.equal(s.items.length,1);assert.equal(s.items[0].type,out);assert.equal(s.gold,gold);assert.equal(s.items[0].uid,3);const after=clone(s);assert.equal(E.craft(s,ri).ok,false);assert.deepEqual(s,after);
  }
});
test('cooldown delays first attack and stamina budget causes measurable waits',()=>{
  const arms=[item(1,'hammer',0,0),item(2,'hammer',0,2),item(3,'hammer',3,0),item(4,'hammer',3,2)];const r=E.fight(arms,[],4,1);assert(r.events.filter(e=>e.type==='hit').every(e=>e.t>=4));assert(r.stats[0].starved>0);
  const withWater=[...arms.slice(0,3),item(4,'springflask',5,2),item(5,'springflask',4,2)];const dry=E.fight(arms.slice(0,3),[],4,1),wet=E.fight(withWater,[],4,1);assert(wet.stats[0].starved<dry.stats[0].starved);
});
test('poison, shield penetration, reflection and healing produce combat events',()=>{
  const p=[item(1,'emberstaff',0,0),item(2,'spear',1,0),item(3,'herb',2,0)],enemy=[item(1,'leafshield',0,0),item(2,'knife',2,0),item(3,'resin',3,1,2)];const r=E.fight(p,enemy,3,2);
  assert(r.events.some(e=>e.type==='poison'));assert(r.events.some(e=>e.type==='heal'));assert(r.frames.some(f=>f.actors[1].shield>0&&f.actors[1].hp<r.profiles[1].hp));assert(r.stats[0].hp<r.profiles[0].hp);
});
test('simultaneous knockouts and passive-only packs terminate as draws',()=>{
  const gear=[item(1,'knife',0,0)];assert.equal(E.fight(gear,gear,1,10).winner,'draw');const passive=E.fight([],[],16,1);assert.equal(passive.winner,'draw');assert(passive.duration<=65);assert(passive.events.some(e=>e.type==='fatigue'));
});
test('damage report includes poison and excludes shield absorption and overkill',()=>{
  const p=[item(1,'emberstaff',0,0)],enemy=[item(1,'coat',0,0),item(2,'herb',3,0)],r=E.fight(p,enemy,2,42);
  assert.equal(r.winner,'win');assert(r.duration<45);assert.equal(r.stats[0].damage,r.profiles[1].hp+r.stats[1].healing-r.stats[1].hp);assert(r.events.some(e=>e.type==='poison'));
});
test('combat terminates and deterministic output holds across 64 generated packs',()=>{for(let seed=1;seed<=64;seed++){const s=E.newGame(seed);s.round=(seed%16)+1;const e=E.generateEnemy(s),r=E.fight(s.enemy.items,e.items,s.round,seed);assert(r.duration<=65);assert(['win','loss','draw'].includes(r.winner));assert.deepEqual(E.fight(s.enemy.items,e.items,s.round,seed),r);}});
test('combat state blocks trading and rewards apply only once',()=>{
  const s=E.newGame('single');assert(E.runRound(s).ok);const before=clone(s);assert.equal(E.runRound(s).ok,false);assert.equal(E.buy(s,0).ok,false);assert.equal(E.sell(s,s.items[0].uid).ok,false);assert.equal(E.move(s,s.items[0].uid,null,null,0).ok,false);assert.deepEqual(s,before);
  const reward=8+(s.report.winner==='win'?3:s.report.winner==='draw'?1:0);assert(E.nextRound(s).ok);assert.equal(s.gold,before.gold+reward);const after=clone(s);assert.equal(E.nextRound(s).ok,false);assert.deepEqual(s,after);
});
test('no packed weapon prevents departure without advancing RNG or state',()=>{const s=fixture([item(1,'water',0,0)]),before=clone(s);assert.equal(E.runRound(s).error,'weaponRequired');assert.deepEqual(s,before);});
test('shop and report saves resume exactly, preserving the next random sequence',()=>{
  const original=E.newGame('persist');E.lock(original,1);E.refresh(original);const restored=E.restore(E.serialize(original));assert.equal(restored.recovered,false);assert.deepEqual(restored.state,original);E.refresh(original);E.refresh(restored.state);assert.deepEqual(restored.state,original);E.runRound(original);const report=E.restore(E.serialize(original));assert.equal(report.recovered,false);assert.deepEqual(report.state,original);E.nextRound(original);E.nextRound(report.state);assert.deepEqual(report.state,original);
});
test('malformed, incompatible and structurally corrupt saves safely reset',()=>{
  const base=E.newGame(1),bad=[null,{},'not-json','{"version":1}',JSON.stringify({...base,version:2})];
  for(const mutate of [s=>s.items[1].uid=s.items[0].uid,s=>s.items[0].x=100,s=>s.items[1].x=1,s=>s.rng=0,s=>s.gold=-2,s=>s.items[0].rot=7,s=>s.shop[0].type='unknown',s=>s.phase='finished',s=>s.history=[{}],s=>s.nextId=1]){const s=clone(base);mutate(s);bad.push(JSON.stringify(s));}
  for(const raw of bad){const result=E.restore(raw,99);assert(E.validate(result.state));assert.equal(result.state.round,1);assert.equal(result.state.seed,99);}
  E.runRound(base);for(const mutate of [s=>s.report.frames[0].actors[0].hp='oops',s=>s.report.baseline.damage='oops',s=>s.report.events[0].type='unknown',s=>s.report.stats[0].damage=-1]){const s=clone(base);mutate(s);assert.equal(E.restore(JSON.stringify(s),99).recovered,true);}
});
test('restarting with the same seed resets progress and reproduces the route',()=>{const s=E.newGame(77);E.runRound(s);E.nextRound(s);const reset=E.newGame(s.seed);assert.equal(reset.round,1);assert.equal(reset.wins,0);assert.equal(reset.history.length,0);assert.equal(reset.gold,12);assert.deepEqual(reset,E.newGame(77));});
const invalidItemIDs=[...Object.getOwnPropertyNames(Object.prototype),'','unknown','Knife',null,0,false,[],['knife'],['toString'],{}, {toString:'knife'}];
test('save IDs reject inherited keys and non-string coercions at every persisted item lookup',()=>{
  const shop=E.newGame('id-boundary'),report=clone(shop);E.runRound(report);
  const cases=[
    ['shop',shop,(s,type)=>s.shop[0].type=type],
    ['stash',shop,(s,type)=>s.items.push(item(s.nextId++,type,null,null))],
    ['packed',shop,(s,type)=>s.items[0].type=type],
    ['enemy',shop,(s,type)=>s.enemy.items[0].type=type],
    ['event',report,(s,type)=>s.report.events[0].item=type]
  ];
  for(const type of invalidItemIDs)for(const [where,base,mutate]of cases){
    const s=clone(base);mutate(s,type);const label=where+': '+JSON.stringify(type);
    assert.equal(E.validate(s),false,label);assert.throws(()=>E.serialize(s),/invalid state/,label);
    const restored=E.restore(JSON.stringify(s),99);assert.equal(restored.recovered,true,label);assert.deepEqual(restored.state,E.newGame(99),label);assert(Number.isFinite(restored.state.gold),label);
  }
});
test('report events require item IDs for hits and heals and rebuild derived item lookups',()=>{
  const base=E.newGame('event-boundary');E.runRound(base);
  for(const type of ['hit','critical','heal']){
    const s=clone(base);s.report.events[0].type=type;delete s.report.events[0].item;
    assert.equal(E.validate(s),false,type);assert.equal(E.restore(JSON.stringify(s),1).recovered,true,type);
  }
  for(const type of ['poison','fatigue','reflect']){
    const s=clone(base);s.report.events[0].type=type;delete s.report.events[0].item;assert(E.validate(s));
    s.report.events[0].item='toString';assert.equal(E.validate(s),false,type);
  }
  const s=clone(base);s.report.profiles[0].weapons[0].type='toString';
  const restored=E.restore(JSON.stringify(s),1);assert.equal(restored.recovered,false);assert.deepEqual(restored.state.report.profiles,base.report.profiles);
});
test('invalid item lookups and transaction indices cannot alter inventory or introduce NaN coins',()=>{
  for(const type of invalidItemIDs){
    assert.equal(E.canPlace([],type,0,0),false);assert.throws(()=>E.geometry(type),/geometry/);
    const s=E.newGame('transaction-boundary');s.shop[0].type=type;s.items.push(item(s.nextId++,type,null,null));const before=clone(s),uid=s.items.at(-1).uid;
    for(const action of [()=>E.buy(s,0),()=>E.sell(s,uid),()=>E.move(s,uid,null,null,0),()=>E.lock(s,0)]){
      assert.equal(action().ok,false,JSON.stringify(type));assert.deepEqual(s,before);assert(Number.isFinite(s.gold));
    }
  }
  for(const index of ['toString','constructor','__proto__','0',[0],null,-1,4,NaN]){
    const s=E.newGame('index-boundary'),before=clone(s);assert.equal(E.buy(s,index).ok,false);assert.equal(E.lock(s,index).ok,false);assert.deepEqual(s,before);
  }
  for(const index of ['toString','constructor','__proto__','0',[0],null,-1,6,NaN]){const s=E.newGame(1),before=clone(s);assert.equal(E.craftable(s,index),null);assert.equal(E.craft(s,index).ok,false);assert.deepEqual(s,before);}
});
test('money mutations reject non-finite, coerced and out-of-range balances atomically',()=>{
  for(const gold of [NaN,Infinity,-Infinity,'12',null,undefined,-1,.5,100001])for(const operation of ['buy','sell','refresh','nextRound']){
    const s=E.newGame('money-boundary');if(operation==='nextRound')E.runRound(s);s.gold=gold;const before=structuredClone(s);
    const result=operation==='buy'?E.buy(s,0):operation==='sell'?E.sell(s,s.items[0].uid):operation==='refresh'?E.refresh(s):E.nextRound(s);
    assert.equal(result.ok,false,operation+': '+String(gold));assert.deepEqual(s,before);assert.equal(E.restore(JSON.stringify(s),1).recovered,true);
  }
});
test('sales and next-round rewards cannot overflow the validated coin range',()=>{
  const s=E.newGame('wallet-boundary');s.gold=100000;let before=clone(s);assert.equal(E.sell(s,s.items[0].uid).ok,false);assert.deepEqual(s,before);
  assert(E.buy(s,0).ok);assert.equal(s.gold,99997);assert(E.validate(s));s.gold=99999;assert(E.sell(s,s.items[0].uid).ok);assert.equal(s.gold,100000);assert(E.validate(s));
  E.move(s,s.items.at(-1).uid,0,0,0);assert(E.runRound(s).ok);before=clone(s);assert.equal(E.nextRound(s).ok,false);assert.deepEqual(s,before);assert(Number.isFinite(s.gold));assert(E.validate(s));
});
test('complete losing expedition still reaches all sixteen distinct shop/battle rounds',()=>{
  let s=E.newGame(123);for(let round=1;round<=16;round++){assert.equal(s.round,round);assert.equal(s.phase,'shop');assert(E.runRound(s).ok);assert(E.nextRound(s).ok);s=E.restore(E.serialize(s)).state;}assert.equal(s.phase,'finished');assert.equal(s.history.length,16);assert(s.wins<10);const before=clone(s);assert.equal(E.runRound(s).ok,false);assert.equal(E.nextRound(s).ok,false);assert.deepEqual(s,before);
});
test('independent buyer/packer wins three full campaigns through public rules and saves',()=>{
  for(const seed of ['frontier','postcard',16]){const result=solve(seed),s=result.state;assert.equal(s.phase,'finished');assert.equal(s.history.length,16);assert(s.wins>=10,seed+': '+s.wins+' wins');assert(result.purchases>=16);assert(result.crafts>=1);assert(E.validate(s));assert(s.items.every(i=>i.x!==null));}
});
test('all fourteen languages provide every UI key and all 30 item names',()=>{
  const texts=require('./texts.js'),languages=['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it'],keys=Object.keys(texts.en).sort();assert.deepEqual(Object.keys(texts),languages);
  for(const lang of languages){assert.deepEqual(Object.keys(texts[lang]).sort(),keys);for(const [key,value]of Object.entries(texts[lang])){assert.equal(typeof value,'string',lang+':'+key);assert(value.length>0);if(!['zh-CN','zh-TW','ja'].includes(lang))assert(!/[\u3400-\u9fff]/.test(value),lang+':'+key);}for(const type of Object.keys(E.ITEMS))assert(texts[lang]['item_'+type]);}
});
