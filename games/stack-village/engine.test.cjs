const test=require('node:test');
const assert=require('node:assert/strict');
const E=require('./engine.js');

function cardFixture(entries,seed=1){
  const s=E.create(seed);s.stacks=[];s.nextCard=1;s.nextStack=1;
  for(const [type,n]of Object.entries(entries)){
    const cards=[];for(let i=0;i<n;i++){const c={id:s.nextCard++,type};if(E.TYPES[type].hp)c.hp=E.TYPES[type].hp;if(E.TYPES[type].group==='enemy')c.raid=35;cards.push(c);}
    s.stacks.push({id:s.nextStack++,cards,job:null});
  }
  return s;
}
const {idle,launch,playCampaign}=require('./campaign-solver.cjs');
function counts(s){return Object.fromEntries(Object.keys(E.TYPES).map(t=>[t,E.count(s,t)]));}
const clone=s=>JSON.parse(E.snapshot(s));
const invalidIds=id=>[[id],[[id]],{},null,undefined,true,1,'',id+' ','unknown','toString','constructor','__proto__'];
function rejected(s,label){
  assert.equal(E.validate(s),false,label+' fails validation without coercion');
  const restored=E.restore(E.snapshot(s),71);
  assert.equal(restored.ok,false,label+' is not accepted by restore');
  assert.deepEqual(restored.state,E.create(71),label+' falls back to a clean, deterministic valley');
}

for(const name of ['stack-village-4.json','stack-village-5.json'])test(`save boundary regression: original reviewer fixture ${name}`,()=>{
  const fs=require('node:fs'),path=require('node:path');
  const raw=fs.readFileSync(path.join(__dirname,'fixtures',name),'utf8'),s=JSON.parse(raw);
  assert(Array.isArray(s.stacks[0].cards[0].type),'retain the original malformed value');
  rejected(s,name);assert.equal(E.restore(raw,71).ok,false);
  // Correcting only the malformed field must restore the original legal save.
  s.stacks[0].cards[0].type='meadow';
  const legal=E.restore(E.snapshot(s));assert(legal.ok);assert.equal(E.count(legal.state,'meadow'),1);assert.deepEqual(legal.state,s);
});

test('save card type identifiers require primitive strings and own type keys for all 45 cards',()=>{
  for(const type of Object.keys(E.TYPES)){
    const base=cardFixture({villager:1,[type]:1}),id=idle(base,type)[0].id;assert(E.validate(base));
    for(const value of invalidIds(type)){
      const s=clone(base);E.locate(s,id).cards.find(c=>c.id===id).type=value;
      rejected(s,`${type} <- ${JSON.stringify(value)}`);
    }
    const boxed=clone(base);E.locate(boxed,id).cards.find(c=>c.id===id).type=new String(type);assert.equal(E.validate(boxed),false,'boxed strings are not primitive IDs');
  }
});

test('save job identifiers require primitive strings and own recipe keys, including combat',()=>{
  const working=[];
  for(const recipe of E.RECIPES){
    const input=Object.fromEntries(Object.entries(recipe.need).map(([t,n])=>[t==='person'?'villager':t,n]));
    const s=cardFixture(input),target=launch(s,recipe.id);working.push([s,target,recipe.id]);
  }
  const battle=cardFixture({villager:1,wolf:1}),target=E.locate(battle,idle(battle,'wolf')[0].id).id;
  E.move(battle,idle(battle,'villager')[0].id,target);working.push([battle,target,'combat']);
  for(const [base,target,id]of working){
    assert(E.restore(E.snapshot(base)).ok,`legal ${id} remains loadable`);
    for(const value of invalidIds(id)){const s=clone(base);s.stacks.find(st=>st.id===target).job.recipe=value;rejected(s,`${id} job <- ${JSON.stringify(value)}`);}
  }
});

test('saved log keys and card/recipe references reject coerced or inherited identifiers',()=>{
  const cases=[['key','arrival',s=>s.log[0]],['recipe','forage',s=>{s.log=[{key:'crafted',day:1,values:{recipe:'forage'}}];return s.log[0].values;}],['type','wolf',s=>{s.log=[{key:'defeated',day:1,values:{type:'wolf'}}];return s.log[0].values;}]];
  for(const [key,id,prepare]of cases){
    const legal=E.create(1);prepare(legal);assert(E.restore(E.snapshot(legal)).ok);
    for(const value of invalidIds(id)){const s=E.create(1);prepare(s)[key]=value;rejected(s,`log ${key} <- ${JSON.stringify(value)}`);}
  }
});

test('saved state enums remain string IDs rather than coercible values',()=>{
  for(const [field,id]of [['status','playing'],['mode','story'],['reason','beacon']]){
    for(const value of invalidIds(id)){
      if(field==='reason'&&value==='')continue;
      const s=E.create(1);s[field]=value;rejected(s,`${field} <- ${JSON.stringify(value)}`);
    }
  }
});

test('card counters and rewards require object maps with own card keys',()=>{
  const base=E.create(1);E.pause(base,false);E.tick(base,120);assert(E.restore(E.snapshot(base)).ok);
  for(const field of ['produced','reward']){
    for(const value of [[],[1],null,1,'meadow',true,...['unknown','constructor','toString','__proto__'].map(key=>Object.fromEntries([[key,1]]))]){
      const s=clone(base);if(field==='produced')s.stats.produced=value;else s.lastNight.reward=value;rejected(s,`${field} map <- ${JSON.stringify(value)}`);
    }
  }
});

test('card and stack instance IDs keep their existing integer format',()=>{
  const base=E.create(1);assert(E.restore(E.snapshot(base)).ok);
  for(const field of ['card','stack','nextCard','nextStack'])for(const value of ['1',[1],[[1]],null,{},true]){
    const s=clone(base);if(field==='card')s.stacks[0].cards[0].id=value;else if(field==='stack')s.stacks[0].id=value;else s[field]=value;rejected(s,`${field} <- ${JSON.stringify(value)}`);
  }
  const restored=E.restore(E.snapshot(base)).state;assert(restored.stacks.every(st=>typeof st.id==='number'&&st.cards.every(c=>typeof c.id==='number')));
});

test('all 33 valid in-progress recipes round-trip without changing inputs, timing or outputs',()=>{
  for(const recipe of E.RECIPES){
    const input=Object.fromEntries(Object.entries(recipe.need).map(([t,n])=>[t==='person'?'villager':t,n]));
    const s=cardFixture(input,42);launch(s,recipe.id);E.pause(s,false);E.tick(s,.5);
    const result=E.restore(E.snapshot(s));assert(result.ok,recipe.id+' restores');
    assert.deepEqual(result.state,{...s,paused:true},recipe.id+' preserves all saved data');
    E.pause(result.state,false);E.tick(s,recipe.time-.5);E.tick(result.state,recipe.time-.5);
    assert.deepEqual(result.state,s,recipe.id+' completes identically after restoration');
  }
});

test('content: 45 original cards, 33 recipes, every reference is valid',()=>{
  assert.equal(Object.keys(E.TYPES).length,45);assert.equal(E.RECIPES.length,33);
  assert.equal(new Set(E.RECIPES.map(r=>r.id)).size,33);
  for(const r of E.RECIPES){assert(r.time>0);for(const [t,n]of Object.entries(r.need)){assert(t==='person'||E.TYPES[t]);assert(Number.isInteger(n)&&n>0);}for(const [t,n]of Object.entries(r.consume))assert(n<=r.need[t]);for(const [t,n]of Object.entries(r.out)){assert(E.TYPES[t]);assert(n>0);}}
});

for(const recipe of E.RECIPES)test(`recipe conservation: ${recipe.id}`,()=>{
  const input=Object.fromEntries(Object.entries(recipe.need).map(([t,n])=>[t==='person'?'villager':t,n]));
  const s=cardFixture(input),before=counts(s),beforeCards=s.stacks.flatMap(x=>x.cards).map(x=>({...x}));
  const target=launch(s,recipe.id);
  assert.deepEqual(counts(s),before,'starting a job does not consume or duplicate inputs');
  E.pause(s,false);E.tick(s,recipe.time-0.5);assert.deepEqual(counts(s),before,'inputs remain reserved before completion');
  E.tick(s,.5);
  for(const type of Object.keys(E.TYPES)){
    const expected=before[type]-(recipe.consume[type]||0)+(recipe.out[type]||0);
    assert.equal(E.count(s,type),expected,`${recipe.id}: ${type}`);
  }
  for(const c of beforeCards)if(!recipe.consume[c.type])assert(E.locate(s,c.id),`catalyst ${c.type} keeps its identity`);
  assert(!s.stacks.find(x=>x.id===target)?.job);assert(E.validate(s));
});

test('one card cannot occupy two stacks; busy input cannot be reused or fed',()=>{
  const s=E.create(9);const person=idle(s,'person')[0],forest=idle(s,'forest')[0],river=idle(s,'river')[0];
  assert(E.move(s,person.id,E.locate(s,forest.id).id).ok);
  assert.equal(E.move(s,person.id,E.locate(s,river.id).id).error,'busy');
  const ids=s.stacks.flatMap(x=>x.cards).map(c=>c.id);assert.equal(new Set(ids).size,ids.length);
  const recruit=cardFixture({hut:1,bread:2,villager:1});launch(recruit,'recruit');assert.equal(E.availableFood(recruit),0);
});

test('illegal combinations and missing IDs leave the state unchanged',()=>{
  const s=E.create(5),before=E.snapshot(s);const forest=idle(s,'forest')[0],river=idle(s,'river')[0];
  assert.equal(E.move(s,forest.id,E.locate(s,river.id).id).error,'invalid');assert.equal(E.snapshot(s),before);
  assert.equal(E.move(s,9999,null).error,'missing');assert.equal(E.move(s,forest.id,9999).error,'missing');assert.equal(E.snapshot(s),before);
});

test('pause, speed, cancellation and repeat preserve the production clock',()=>{
  const s=cardFixture({forest:1,villager:1});const target=launch(s,'logging');
  E.tick(s,100);assert.equal(s.time,0);assert.equal(s.stacks[0].job.remaining,14);
  E.pause(s,false);E.speed(s,2);E.tick(s,3);assert.equal(s.time,6);assert.equal(s.stacks[0].job.remaining,8);
  E.pause(s,true);const frozen=E.snapshot(s);E.tick(s,90);assert.equal(E.snapshot(s),frozen);
  assert(E.cancel(s,target));assert.equal(E.count(s,'wood'),0);assert.equal(E.count(s,'villager'),1);assert.equal(E.count(s,'forest'),1);
  const again=launch(s,'logging');assert(E.repeat(s,again));E.pause(s,false);E.speed(s,1);E.tick(s,28);assert.equal(E.count(s,'wood'),4);assert.equal(s.stacks.find(x=>x.id===again).job.remaining,14);
  const unchanged=E.snapshot(s);for(const x of [NaN,Infinity,-2,0])E.tick(s,x);assert.equal(E.snapshot(s),unchanged);
});

test('food accounting: full food is consumed once; cold nights, starvation and healing',()=>{
  const fed=cardFixture({villager:2,bread:1,berry:1});fed.stacks[0].cards[0].hp=3;E.pause(fed,false);E.tick(fed,120);
  assert.equal(fed.day,2);assert.equal(fed.lastNight.demand,4);assert.equal(fed.lastNight.eaten,4);assert.equal(E.availableFood(fed),0);assert.equal(E.people(fed)[0].hp,4);assert(fed.paused);
  const frozen=E.snapshot(fed);E.tick(fed,1000);assert.equal(E.snapshot(fed),frozen,'night requires acknowledgment');
  const cold=cardFixture({villager:2,berry:4});cold.day=5;E.pause(cold,false);E.tick(cold,120);assert.equal(cold.lastNight.demand,6);assert.equal(cold.lastNight.missing,2);assert(E.people(cold).every(c=>c.hp===4));
  const empty=cardFixture({villager:1});for(let i=0;i<3;i++){E.pause(empty,false);E.tick(empty,120);}assert.equal(empty.status,'lost');assert.equal(empty.reason,'people');
});

test('combat: reinforcement, simultaneous damage, loot, protection and defeat',()=>{
  const s=cardFixture({guard:2,wraith:1,palisade:1});const enemy=idle(s,'wraith')[0],st=E.locate(s,enemy.id).id;
  for(const c of idle(s,'guard').slice())assert(E.move(s,c.id,st).ok);
  assert.equal(s.stacks.find(x=>x.id===st).job.recipe,'combat');assert.equal(E.cancel(s,st),false);
  E.pause(s,false);E.tick(s,9);assert.equal(E.enemies(s).length,0);assert.equal(s.stats.defeated,1);assert.equal(E.count(s,'crystal'),2);assert.equal(E.people(s).length,2);assert.equal(E.people(s).find(c=>c.id===1).hp,3);
  const loss=cardFixture({villager:1,wraith:1});E.move(loss,idle(loss,'villager')[0].id,E.locate(loss,idle(loss,'wraith')[0].id).id);E.pause(loss,false);E.tick(loss,6);assert.equal(loss.status,'lost');assert.equal(loss.reason,'people');
  const raid=cardFixture({villager:1,raider:1});E.pause(raid,false);E.tick(raid,35);assert.equal(E.people(raid)[0].hp,3);E.tick(raid,20);assert.equal(raid.status,'lost');
});

test('population cap, exploration milestone, heal and seeded expedition outcomes',()=>{
  const s=cardFixture({hut:1,bread:2,villager:5});const r=E.RECIPE.recruit,picked=[idle(s,'hut')[0],...idle(s,'bread'),idle(s,'villager')[0]];const target=E.locate(s,picked[0].id).id;
  for(const c of picked.slice(1))E.move(s,c.id,target);assert.equal(s.stacks.find(x=>x.id===target).job,null);assert.equal(E.count(s,'bread'),2);assert.equal(E.capacity(s),5);
  const explore=cardFixture({ruins:1,villager:1});for(let i=0;i<3;i++){launch(explore,'explore');E.pause(explore,false);E.tick(explore,28);}assert.equal(explore.stats.explored,3);assert.equal(E.count(explore,'cave'),1);assert.equal(E.count(explore,'crystal'),1);
  const heal=cardFixture({villager:1,bandage:1});E.people(heal)[0].hp=2;launch(heal,'heal');E.pause(heal,false);E.tick(heal,8);assert.equal(E.people(heal)[0].hp,5);
  const a=cardFixture({map:1,villager:1},42),b=cardFixture({map:1,villager:1},42);for(const x of [a,b]){launch(x,'expedition');E.pause(x,false);E.tick(x,24);}assert.equal(E.snapshot(a),E.snapshot(b));assert.notEqual(a.rng,a.seed);
});

test('save resumes a reserved job deterministically; damaged and inconsistent saves fall back safely',()=>{
  const original=cardFixture({ruins:1,villager:1},99);launch(original,'explore');E.pause(original,false);E.tick(original,12.5);
  const restored=E.restore(E.snapshot(original));assert(restored.ok);assert(restored.state.paused);E.pause(restored.state,false);E.tick(original,15.5);E.tick(restored.state,15.5);assert.equal(E.snapshot(restored.state),E.snapshot(original));
  const base=E.create(17),corrupt=[];
  for(const alter of [s=>s.stacks[0].cards.push({...s.stacks[1].cards[0]}),s=>s.rng=-1,s=>s.time=NaN,s=>s.stacks[0].cards[0].type='unknown',s=>s.stacks[0].job={recipe:'logging',remaining:5,total:14,repeat:false},s=>s.stats.produced.wood=-1,s=>s.nextCard=1,s=>s.day=13,s=>s.lastNight={day:0},s=>s.status='won']){const s=JSON.parse(E.snapshot(base));alter(s);corrupt.push(JSON.stringify(s));}
  for(const raw of ['{','null','[]','',...corrupt]){const result=E.restore(raw,17);assert.equal(result.ok,false);assert.equal(E.snapshot(result.state),E.snapshot(base));}
  assert.equal(E.snapshot(E.create(17)),E.snapshot(base),'restart is reproducible');
});

test('full legal 12-day campaign solver survives multiple seeds, then enters free play',()=>{
  for(const seed of [1,42,20261201]){
    const {s,steps,actions}=playCampaign(seed);assert.equal(steps,1440);assert(actions>150);assert(E.restore(E.snapshot(s)).ok);
    assert(E.free(s));assert.equal(s.day,13);assert.equal(s.mode,'free');E.pause(s,false);E.tick(s,120);assert.equal(s.day,14);assert.equal(s.status,'playing');assert(E.validate(s));
  }
});

test('day 12 failure conditions are explicit; terminal state blocks mutations',()=>{
  for(const [items,reason]of [[{villager:3,berry:12},'beacon'],[{villager:2,berry:12,beacon:1},'population'],[{guard:3,berry:12,beacon:1,wolf:1},'enemies']]){
    const s=cardFixture(items);s.day=12;s.time=119;E.pause(s,false);E.tick(s,1);assert.equal(s.status,'lost');assert.equal(s.reason,reason);
    const before=E.snapshot(s);E.tick(s,999);assert.equal(E.snapshot(s),before);assert.equal(E.move(s,E.people(s)[0].id,null).error,'finished');assert.equal(E.free(s),false);
  }
});

test('starvation releases a dead combatant without leaving an invalid reserved job',()=>{
  const s=cardFixture({villager:1,guard:1,wraith:1});s.time=119;
  const worker=idle(s,'villager')[0];worker.hp=1;
  E.move(s,worker.id,E.locate(s,idle(s,'wraith')[0].id).id);E.pause(s,false);E.tick(s,1);
  assert.equal(E.count(s,'villager'),0);assert.equal(E.count(s,'guard'),1);assert.equal(E.locate(s,idle(s,'wraith')[0].id).job,null);assert(E.validate(s));assert(E.restore(E.snapshot(s)).ok);
});

test('fractional ticks cannot shorten or lose time from repeated jobs',()=>{
  function run(chunks){const s=cardFixture({forest:1,villager:1});const id=launch(s,'logging');E.repeat(s,id);E.pause(s,false);for(const dt of chunks)E.tick(s,dt);return s;}
  const a=run([41.9]),b=run(Array(419).fill(.1));assert.equal(E.count(a,'wood'),4);assert.equal(E.count(b,'wood'),4);assert(Math.abs(a.stacks[0].job.remaining-b.stacks[0].job.remaining)<1e-8);
  E.tick(a,.1);E.tick(b,.1);assert.equal(E.count(a,'wood'),6);assert.equal(E.count(b,'wood'),6);
});

test('all fourteen locales have complete, non-placeholder dictionaries and catalog metadata',()=>{
  const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');let messages;
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'i18n.js'),'utf8'),{StackVillage:E,window:{},BooplandI18n:{register:(_,d)=>messages=d}});
  assert.equal(Object.keys(messages).length,14);
  const keys=Object.keys(messages.en).sort();for(const [lang,dict]of Object.entries(messages)){assert.deepEqual(Object.keys(dict).sort(),keys);for(const text of Object.values(dict))assert.equal(typeof text,'string');if(!['zh-CN','zh-TW','ja'].includes(lang))assert(!/[\u3400-\u9fff]/.test(Object.values(dict).join('')),lang+' must not fall back to Chinese');}
  const entry=JSON.parse(fs.readFileSync(path.join(__dirname,'catalog-entry.json'),'utf8'));assert.equal(entry.category,'策略');assert.equal(Object.keys(entry.locales).length,13);assert.equal(entry.path,'./games/stack-village/index.html');
});

test('previewing every destination is read-only and agrees with committing a move',()=>{
  const s=E.create(9102), before=JSON.stringify(s);
  for(const source of s.stacks) for(const target of s.stacks) {
    const card=source.cards.at(-1);
    const preview=E.previewMove(s,card.id,target.id);
    const result=E.move(JSON.parse(before),card.id,target.id);
    assert.equal(preview.ok,result.ok);
    assert.equal(preview.error,result.error);
  }
  assert.equal(JSON.stringify(s),before);
});
