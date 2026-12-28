'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const E=require('./engine.js');
const {play}=require('./simulate.cjs');
const L=require('./locale.js');
const clone=x=>JSON.parse(JSON.stringify(x));
const checkedEnvelope=s=>{const data=JSON.stringify(s);return JSON.stringify({version:E.VERSION,data,checksum:E.hash(data)});};
function rejectsSave(s){assert.equal(E.valid(s),false);assert.throws(()=>E.serialize(s),/invalid state/);assert.equal(E.restore(checkedEnvelope(s)),null);}
function shopState(){let s=E.newGame('TEST-SHOP');while(s.spins>0){s=E.reduce(s,{type:'spin'});s=E.reduce(s,{type:'settle'});}assert.ok(s.earned>=E.QUOTAS[0]);return E.reduce(s,{type:'close'});}
test('content: exactly twenty unique symbols, eighteen charms and twelve rising quotas',()=>{
 assert.equal(E.SYMBOLS.length,20);assert.equal(new Set(E.SYMBOLS.map(x=>x.id)).size,20);assert.equal(E.CHARMS.length,18);assert.equal(E.QUOTAS.length,12);assert.ok(E.QUOTAS.every((v,i)=>i===0||v>E.QUOTAS[i-1]));
});
test('mirror transformations read original row neighbors and never recurse or wrap',()=>{
 const board=['seed','mirror','mirror','mirror','mirror','flower','sun','mirror','seed'];
 const out=E.evaluate(board);assert.deepEqual(out.resolved,['seed','seed','stone','stone','stone','flower','sun','sun','seed']);assert.equal(out.events.filter(e=>e.kind==='copy').length,5);assert.deepEqual(board,['seed','mirror','mirror','mirror','mirror','flower','sun','mirror','seed']);
});
test('trigger phases are ordered; spirals count ordinary triggers; echo runs exactly once',()=>{
 const board=['dew','seed','seed','leaf','flower','sun','spiral','spiral','mirror'];
 const charms=['echo','lens','clock','seal'];const a=E.evaluate(board,charms,{spins:0});
 assert.ok(a.events.every((e,i)=>i===0||e.stage>=a.events[i-1].stage));
 const links=a.events.filter(e=>e.stage===2);const spirals=a.events.filter(e=>e.stage===3);
 assert.equal(spirals.length,3);spirals.forEach(e=>assert.equal(e.amount,2*links.length));
 const echo=a.events.filter(e=>e.kind==='echo');assert.equal(echo.length,1);assert.equal(echo[0].amount,Math.max(...a.events.filter(e=>[2,3].includes(e.stage)).map(e=>e.amount)));
 const beforeClock=a.events.filter(e=>e.stage<6).reduce((sum,e)=>sum+e.amount,0);
 const clock=a.events.find(e=>e.id==='clock');assert.equal(clock.amount,Math.floor(beforeClock*.25));
 assert.equal(a.events.at(-1).amount,Math.floor((beforeClock+clock.amount)*.12));
 assert.equal(a.total,a.events.reduce((sum,e)=>sum+e.amount,0));assert.deepEqual(a,E.evaluate(board,charms,{spins:0}));
});
test('all twenty symbol effects are exercised with their real partners',()=>{
 const fixtures={seed:['dew',3],leaf:['seed',2],flower:['dew',4],mushroom:['moon',3],bee:['flower',5],dew:['cloud',2],sun:['leaf',3],moon:['star',3],star:['moon',4],cloud:['dew',2],key:['lantern',5],lantern:['sun',3]};
 for(const [id,[partner,bonus]] of Object.entries(fixtures)){const b=[id,partner,...Array(7).fill('stone')];const e=E.evaluate(b).events.find(e=>e.kind==='link'&&e.cell===0);assert.equal(e.amount,bonus,id);}
 const event=(b,cell=0)=>E.evaluate(b).events.find(e=>e.kind==='link'&&e.cell===cell)?.amount||0;
 assert.equal(event(['bell','key','stone',...Array(6).fill('stone')]),4);
 assert.equal(event(['thread','bell','stone','key',...Array(5).fill('stone')]),6);
 assert.equal(event(['book','seed','dew',...Array(6).fill('stone')]),8);
 assert.equal(event(['crane','seed','dew','bell',...Array(5).fill('stone')]),16);
 assert.equal(event(['rainbow','seed','dew','bell',...Array(5).fill('stone')]),18);
 assert.equal(event(Array(9).fill('stone')),0);assert.equal(E.evaluate(Array(9).fill('mirror')).resolved[0],'stone');
 assert.equal(E.evaluate(Array(9).fill('spiral')).events.filter(e=>e.kind==='spiral').length,0);
});
test('group and horizontal family bonuses use exact boundaries',()=>{
 const board=['stone','stone','stone','seed','dew','bell','leaf','cloud','key'];
 const r=E.evaluate(board);assert.equal(r.events.find(e=>e.kind==='group').amount,6);assert.equal(r.events.find(e=>e.kind==='row').amount,10);
 const boost=E.evaluate(board,['abacus','ribbon']);assert.equal(boost.events.find(e=>e.kind==='group').amount,12);assert.equal(boost.events.find(e=>e.kind==='row').amount,20);
 assert.equal(E.evaluate(['stone','stone','leaf','seed','dew','bell','leaf','cloud','key']).events.filter(e=>e.kind==='group').length,0);
});
test('settlement awards once; duplicate actions cannot charge or award twice',()=>{
 const original=E.newGame('BOUNDARY');let s=E.reduce(original,{type:'spin'});assert.equal(original.spins,6);assert.equal(s.spins,5);
 assert.equal(E.reduce(s,{type:'spin'}),s);const expected=E.evaluate(s.board).total;s=E.reduce(s,{type:'settle'});
 assert.equal(s.ink,55+expected);assert.equal(s.earned,expected);assert.equal(E.reduce(s,{type:'settle'}),s);
 const shop=shopState();assert.equal(E.reduce(shop,{type:'close'}),shop);assert.equal(shop.ink,55+shop.earned-E.QUOTAS[0]+55);
});
test('holding is capped, redraw preserves held tiles and consumes only unlocked RNG draws',()=>{
 let s=E.reduce(E.newGame('LOCKS'),{type:'spin'});for(let i=0;i<4;i++)s=E.reduce(s,{type:'lock',index:i});
 assert.equal(E.reduce(s,{type:'lock',index:4}),s);assert.equal(E.reduce(s,{type:'lock',index:9}),s);
 const held=s.board.slice(0,4);let rng=s.rng;
 for(let i=0;i<5;i++){rng^=rng<<13;rng^=rng>>>17;rng^=rng<<5;rng>>>=0;}
 s=E.reduce(s,{type:'reroll'});assert.deepEqual(s.board.slice(0,4),held);assert.equal(s.rng,rng);assert.equal(s.rerolls,0);assert.equal(E.reduce(s,{type:'reroll'}),s);
 const enhanced={...E.newGame('LOCKS'),charms:['clip','hinge']};let z=E.reduce(enhanced,{type:'spin'});assert.equal(z.rerolls,2);for(let i=0;i<7;i++)z=E.reduce(z,{type:'lock',index:i});assert.equal(z.locked.filter(Boolean).length,6);
});
test('zero opportunities: last spin may meet quota exactly, otherwise it loses',()=>{
 let s={...E.newGame('LAST'),pool:Array(6).fill('stone'),spins:1};s=E.reduce(E.reduce(s,{type:'spin'}),{type:'settle'});assert.equal(s.phase,'lost');assert.equal(s.earned,81);assert.equal(E.reduce(s,{type:'spin'}),s);
 let pass={...E.newGame('LAST'),pool:Array(6).fill('stone'),spins:1,earned:E.QUOTAS[0]-81,ink:55+E.QUOTAS[0]-81};
 pass=E.reduce(E.reduce(pass,{type:'spin'}),{type:'settle'});assert.equal(pass.spins,0);assert.equal(pass.earned,E.QUOTAS[0]);assert.equal(pass.phase,'ready');assert.equal(E.reduce(pass,{type:'spin'}),pass);pass=E.reduce(pass,{type:'close'});assert.equal(pass.phase,'shop');assert.equal(pass.ink,110);
});
test('shop purchase boundaries, duplicate purchases, discounts and pool caps',()=>{
 const s=shopState(),id=s.shop.symbols[0],cost=E.price(s,'symbol',id);
 const poor={...s,ink:cost-1};assert.equal(E.reduce(poor,{type:'buySymbol',id}),poor);
 const exact=E.reduce({...s,ink:cost},{type:'buySymbol',id});assert.equal(exact.ink,0);assert.equal(exact.pool.length,s.pool.length+1);assert.equal(E.reduce(exact,{type:'buySymbol',id}),exact);
 const full={...s,pool:Array(40).fill('seed')};assert.equal(E.reduce(full,{type:'buySymbol',id}),full);
 const charm=s.shop.charms[0],cc=E.price(s,'charm',charm);const bought=E.reduce({...s,ink:cc},{type:'buyCharm',id:charm});assert.equal(bought.ink,0);assert.ok(bought.charms.includes(charm));assert.equal(E.reduce(bought,{type:'buyCharm',id:charm}),bought);
 const discount={...s,charms:['purse']};assert.equal(E.price(discount,'symbol','seed'),12);assert.equal(E.price(discount,'charm','echo'),63);
});
test('removal costs, free first removal, minimum bag size, two refresh limit',()=>{
 let s=shopState();const min={...s,pool:Array(6).fill('seed')};assert.equal(E.reduce(min,{type:'remove',id:'seed'}),min);
 s.charms.push('eraser');const before=s.ink;s=E.reduce(s,{type:'remove',id:'stone'});assert.equal(s.ink,before);assert.equal(E.removePrice(s),16);
 const old=clone(s);s=E.reduce(s,{type:'refresh'});assert.equal(s.ink,old.ink-8);assert.equal(s.shop.removals,1);s=E.reduce(s,{type:'refresh'});assert.equal(s.ink,old.ink-24);assert.equal(E.reduce(s,{type:'refresh'}),s);
 const next=E.reduce({...s,charms:[...s.charms,'spool']},{type:'next'});assert.equal(next.spins,7);assert.equal(next.earned,0);assert.equal(next.round,1);
});
test('magnet changes actual weighted ticket probabilities and no other family',()=>{
 const s=E.newGame('WEIGHT');const before=E.weights(s),after=E.weights({...s,charms:['magnet']});for(const id of Object.keys(before))assert.equal(after[id],before[id]*(E.BY_ID[id].family==='nature'?2:1));
});
test('family charms, mirror lens, inkwell and compass award only their defined bonuses',()=>{
 const board=['seed','dew','bell','crane','stone','mirror','leaf','sun','key'];
 const plain=E.evaluate(board),boost=E.evaluate(board,['garden','prism','thimble','amulet','lens','inkwell','compass']);
 const base=r=>r.events.filter(e=>e.kind==='base').reduce((a,e)=>a+e.amount,0);
 assert.equal(base(boost)-base(plain),9);
 assert.equal(boost.events.find(e=>e.id==='lens').amount,5);assert.equal(boost.events.find(e=>e.id==='inkwell').amount,6);assert.equal(boost.events.find(e=>e.id==='compass').amount,8);
 assert.ok(!E.evaluate(Array(9).fill('seed'),['compass']).events.some(e=>e.id==='compass'));
});
test('seed replay and save continuation preserve board, shop and RNG exactly',()=>{
 let a=E.reduce(E.newGame('PERSIST'),{type:'spin'});a=E.reduce(a,{type:'lock',index:2});let b=E.restore(E.serialize(a));assert.deepEqual(a,b);
 const sequence=[{type:'reroll'},{type:'settle'},{type:'spin'},{type:'settle'},{type:'spin'},{type:'settle'},{type:'close'},{type:'refresh'},{type:'next'},{type:'spin'}];
 sequence.forEach(action=>{a=E.reduce(a,action);b=E.reduce(b,action);assert.deepEqual(a,b);assert.ok(E.valid(a));});
 assert.deepEqual(E.newGame('PERSIST'),E.newGame('PERSIST'));assert.notEqual(E.newGame('DIFFERENT').rng,E.newGame('PERSIST').rng);
});
test('bad storage, invalid phases, unknown IDs, malformed traces and impossible fields fall back safely',()=>{
 for(const raw of [null,'','garbage','{}','[]','{"version":99}',E.serialize(E.newGame('OK')).replace('55','56')])assert.equal(E.restore(raw),null);
 const pack=s=>{const data=JSON.stringify(s);return JSON.stringify({version:1,data,checksum:E.hash(data)});};
 for(const change of [s=>s.rng=0,s=>s.round=12,s=>s.spins=-1,s=>s.pool=['bad'],s=>s.pool=Array(6).fill('__proto__'),s=>s.charms=['echo','echo'],s=>s.phase='shop',s=>s.phase='won',s=>s.locked=[true],s=>s.last={total:3,events:[]},s=>s.turn=999,s=>s.ink=-1]){const s=E.newGame('BAD');change(s);assert.equal(E.restore(pack(s)),null);}
});
test('unpaid chapter ink cannot fall below earned ink in ready, select or lost saves',()=>{
 // Original report: a checksum-valid save could enter a phase with no available action.
 const stalled={...E.newGame('STALLED'),phase:'ready',spins:0,earned:E.QUOTAS[0],ink:0};
 assert.equal(E.reduce(stalled,{type:'spin'}),stalled);assert.equal(E.reduce(stalled,{type:'close'}),stalled);rejectsSave(stalled);
 const ready=E.reduce(E.reduce(E.newGame('INK-INVARIANT'),{type:'spin'}),{type:'settle'});
 const selecting=E.reduce(ready,{type:'spin'});
 const lost=E.reduce(E.reduce({...E.newGame('LAST-INK'),pool:Array(6).fill('stone'),spins:1},{type:'spin'}),{type:'settle'});
 assert.equal(lost.phase,'lost');
 for(const original of [ready,selecting,lost]){
   assert.ok(original.earned>0);assert.ok(E.valid(original));rejectsSave({...original,ink:original.earned-1});
   const exact={...original,ink:original.earned};assert.deepEqual(E.restore(E.serialize(exact)),exact);
 }
 const payable={...stalled,ink:stalled.earned};const restored=E.restore(E.serialize(payable));
 assert.equal(E.reduce(restored,{type:'close'}).phase,'shop');
});
test('paid shop and victory saves use phase-correct ink bounds and keep valid continuations',()=>{
 const spent={...shopState(),ink:0};assert.ok(spent.ink<spent.earned);
 assert.deepEqual(E.restore(E.serialize(spent)),spent);assert.equal(E.reduce(spent,{type:'next'}).phase,'ready');
 const won=play('PAPER-012');assert.equal(won.phase,'won');
 const minimum=won.earned-E.QUOTAS[won.round];assert.ok(minimum>0);
 const exact={...won,ink:minimum};assert.deepEqual(E.restore(E.serialize(exact)),exact);
 rejectsSave({...won,ink:minimum-1});
});
test('every saved symbol or charm ID rejects coercible nested arrays and non-string values',()=>{
 const fresh=E.newGame('TYPED-IDS'),selecting=E.reduce(fresh,{type:'spin'}),settled=E.reduce(selecting,{type:'settle'}),shop=shopState();
 const fields=[
   [fresh,s=>s.pool,0], [selecting,s=>s.board,0], [shop,s=>s.shop.symbols,0],
   [shop,s=>s.shop.charms,0], [{...fresh,charms:['garden']},s=>s.charms,0],
   [settled,s=>s.last.resolved,0], [settled,s=>s.last.events[0],'id']
 ];
 for(const [original,locate,key] of fields){
   const id=locate(original)[key];
   for(const value of [[id],[[id]],{id},null,1,true,'unknown',new String(id)]){
     const corrupted=clone(original);locate(corrupted)[key]=value;assert.equal(E.valid(corrupted),false,'ID accepted: '+JSON.stringify(value));
     assert.throws(()=>E.serialize(corrupted),/invalid state/);
     // Boxed Strings JSON-encode to a genuine primitive; other malformed IDs remain invalid on disk.
     if(!(value instanceof String))assert.equal(E.restore(checkedEnvelope(corrupted)),null);
   }
 }
 const invalidBoard=selecting.board.slice();invalidBoard[0]=['seed'];assert.throws(()=>E.evaluate(invalidBoard),/invalid board/);
});
test('all fourteen languages cover every UI, symbol and charm key with real localized values',()=>{
 const keys=Object.keys(L.dictionaries.en);assert.equal(L.languages.length,14);
 for(const lang of L.languages){assert.deepEqual(Object.keys(L.dictionaries[lang]),keys);for(const value of Object.values(L.dictionaries[lang])){assert.equal(typeof value,'string');assert.ok(value.length>0);if(['en','fr','de','es','pt-BR','vi','tr','id','ru','it'].includes(lang))assert.ok(!/[\u3400-\u9fff]/.test(value),lang+': '+value);}}
 E.SYMBOLS.concat(E.CHARMS).forEach(s=>assert.ok(L.dictionaries.en['name_'+s.id]));
});
test('independent strategy completes twelve real chapters across twenty-four seeds with legal moves',()=>{
 let wins=0,transitions=0;
 for(let i=1;i<=24;i++){
   const final=play('PAPER-'+String(i).padStart(3,'0'),(s,action)=>{transitions++;assert.ok(E.valid(s),'invalid after '+action.type);if(transitions%29===0)assert.deepEqual(E.restore(E.serialize(s)),s);});
   if(final.phase==='won'){wins++;assert.equal(final.history.length,12);assert.ok(final.history.every(h=>h.earned>=h.quota));assert.equal(E.reduce(final,{type:'close'}),final);}
 }
 assert.equal(wins,24);assert.ok(transitions>5000);
});
test('an unmodified starter bag eventually fails: later quotas require real construction',()=>{
 let s=E.newGame('NO-UPGRADES'),guard=0;
 while(!['lost','won'].includes(s.phase)&&guard++<500){if(s.phase==='ready')s=E.reduce(s,{type:s.spins>0?'spin':'close'});else if(s.phase==='select')s=E.reduce(s,{type:'settle'});else s=E.reduce(s,{type:'next'});}
 assert.equal(s.phase,'lost');assert.ok(s.round>=1&&s.round<11);
});
test('independent hold estimates respect actual weights, never read RNG or change the board',()=>{
 const s=E.reduce(E.newGame('PAPER-012'),{type:'spin'}),before=clone(s);
 assert.equal(E.chance(s,'dew',5),1-.75**5);assert.equal(E.chance(s,'moon',9),0);
 const hint=E.forecast(s);
 assert.deepEqual(hint,E.forecast({...s,rng:456}));
 assert.equal(hint.base,75);assert.equal(hint.proposal.mean,83);
 assert.ok(hint.proposal.held.filter(Boolean).length<=4);assert.deepEqual(s,before);
});
test('three routes score rows, columns and shared edges after mirrors, duet requires both pairs',()=>{
 const check=(route,b,n)=>{
   const r=E.evaluate(b,[],{route});
   assert.equal(r.events.filter(x=>x.kind==='pattern').reduce((a,e)=>a+e.amount,0),n);
   return E.goal({route,round:9},r).done;
 };
 const field=['seed','dew','dew','sun','flower','mirror','bell','leaf','stone'];
 assert(check('bloom',field,24));
 assert(check('dusk',['moon','moon','leaf','star','mushroom','mirror','moon','dew','seed'],24));
 assert(check('loom',['key','lantern','key','stone','stone','stone','bell','thread','bell'],24));
 assert(!check('loom',Array.from({length:9},(_,i)=>i%2?'bell':'thread'),72));
 assert(!check('dusk',Array(9).fill('moon'),0));
});
test('swaps move holds without consuming RNG and a chapter goal is awarded once',()=>{
 let s=E.reduce(E.newGame('PAPER-012','loom'),{type:'spin'});
 s=E.reduce(s,{type:'lock',index:0});
 for(const b of [0,-1,6,9,'8'])assert.equal(E.reduce(s,{type:'swap',a:0,b}),s);
 const m=E.reduce(s,{type:'swap',a:0,b:8});assert.equal(m.rng,s.rng);assert(m.locked[8]&&!m.locked[0]);
 assert.equal(E.score(m).total-E.score(s).total,10);assert.equal(m.swaps,0);
 assert.equal(E.reduce(m,{type:'swap',a:0,b:8}),m);
 s=E.reduce(m,{type:'settle'});assert.equal(s.swaps,1);assert.deepEqual(s.badges,[0]);
 assert.deepEqual(s.log[0].frames.at(-1).held,[8]);assert.equal(s.log[0].total,85);
 s=E.reduce(E.reduce({...s,pool:Array(6).fill('seed')},{type:'spin'}),{type:'settle'});
 assert.equal(s.swaps,1);assert.deepEqual(s.badges,[0]);assert.equal(s.log[1].badge,false);
});
test('targeted workshop trade is bounded and cannot reset on refresh',()=>{
 let s=E.newGame('TEST-SHOP','bloom');
 while(s.spins)s=E.reduce(E.reduce(s,{type:'spin'}),{type:'settle'});
 s={...E.reduce(s,{type:'close'}),ink:52};
 const a={type:'trade',from:'seed',to:'sun'};
 for(const bad of [{...a,to:'moon'},{...a,from:'crane'},{...a,to:'seed'}])assert.equal(E.reduce(s,bad),s);
 const poor={...s,ink:27};assert.equal(E.reduce(poor,a),poor);
 const traded=E.reduce(s,a);assert.equal(traded.ink,24);assert.equal(traded.pool.length,s.pool.length);assert.equal(s.rng,traded.rng);
 s=E.reduce(E.reduce(traded,{type:'refresh'}),{type:'refresh'});
 assert.equal(s.ink,0);s={...s,ink:99};assert.equal(E.reduce(s,a),s);
 assert.deepEqual(E.restore(E.serialize(s)),s);
});
test('extended notes reject malformed data, replay verifies scores, old v1 selection migrates',()=>{
 const fresh=E.newGame('V1'),selected=E.reduce(fresh,{type:'spin'}),settled=E.reduce(selected,{type:'settle'});
 const legacy=clone(selected);for(const k of ['route','frames','swaps','badges','log'])delete legacy[k];
 const migrated=E.restore(checkedEnvelope(legacy));assert.equal(migrated.route,'classic');assert.deepEqual(migrated.board,legacy.board);assert.equal(migrated.rng,legacy.rng);
 assert.equal(E.restore(checkedEnvelope({...selected,route:undefined})),null);
 assert.equal(E.valid({...selected,charms:null}),false);
 const won=play('PAPER-012');
 rejectsSave({...won,phase:'shop',shop:{symbols:[],charms:[],removals:0,refreshes:0}});
 for(const change of [s=>s.route='__proto__',s=>s.frames=[null],s=>s.swaps=3,s=>s.badges=[1],s=>s.log[0].frames[0].held=[1,1],s=>s.log[0].frames[0].board[1]=['seed'],s=>s.log[0].total++]) {
   const bad=clone(settled);change(bad);assert.equal(E.restore(checkedEnvelope(bad)),null);
 }
});
