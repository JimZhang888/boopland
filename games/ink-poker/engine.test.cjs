'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const E=require('./engine.js');
const {simulate}=require('./simulation.cjs');
const D=require('./translations.js');
const fs=require('node:fs');
const path=require('node:path');
const legacyShopSave=fs.readFileSync(path.join(__dirname,'fixtures/shop-v1.json'),'utf8').trim();
const card=(rank,suit='S',i=0,mark='plain')=>({id:'t'+i,rank,suit,mark});
const cards=(ranks,suits=['S','H','C','D','S'])=>ranks.map((r,i)=>card(r,suits[i],i));
function fixture(list,stamps=[]){const s=E.newGame('fixture');s.deck=list;s.hand=list.map(c=>c.id);s.draw=[];s.spent=[];s.stamps=stamps;return s;}
function conserve(s){const ids=[...s.hand,...s.draw,...s.spent];assert.equal(ids.length,s.deck.length);assert.equal(new Set(ids).size,s.deck.length);assert.deepEqual([...ids].sort(),s.deck.map(c=>c.id).sort());}
function reachShop(seed='PAPER'){const s=E.newGame(seed);while(s.phase==='play')assert.equal(E.play(s,E.bestHand(s).ids).ok,true);assert.equal(s.phase,'shop');return s;}
function envelope(s){const data=JSON.stringify(s);let h=2166136261;for(const c of data){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return JSON.stringify({version:1,data,checksum:h>>>0});}

test('recognizes every standard and modified-deck hand; only combination cards score',()=>{
  const samples=[['high',[14,2,5,7,9]],['pair',[9,9,2,5,14]],['twoPair',[5,5,3,3,14]],['three',[7,7,7,5,9]],['straight',[3,4,5,6,7]],['flush',[2,4,7,10,14],Array(5).fill('H')],['fullHouse',[3,3,3,4,4]],['four',[6,6,6,6,14]],['straightFlush',[10,11,12,13,14],Array(5).fill('S')],['five',[8,8,8,8,8]],['flushHouse',[4,4,4,6,6],Array(5).fill('D')],['flushFive',[14,14,14,14,14],Array(5).fill('C')]];
  for(const [type,ranks,suits] of samples)assert.equal(E.evaluate(cards(ranks,suits)).type,type);
  assert.deepEqual(E.evaluate(cards([9,9,2,5,14])).scoring,['t0','t1']);
  assert.deepEqual(E.evaluate(cards([9,7,2,5,14])).scoring,['t4']);
  assert.equal(E.evaluate([]),null);assert.equal(E.evaluate(cards([2,3,4,5,6,7])),null);
});
test('Ace can end either straight, but cannot wrap through king and two',()=>{
  for(const a of [[14,2,3,4,5],[10,11,12,13,14],[2,3,4,5,6]])assert.equal(E.evaluate(cards(a)).type,'straight');
  for(const a of [[12,13,14,2,3],[13,14,2,3,4],[2,3,4,5,5],[2,3,4,5]])assert.notEqual(E.evaluate(cards(a)).type,'straight');
  assert.equal(E.cardValue(card(14)),11);assert.equal(E.cardValue(card(12)),10);
});
test('exhaustive enumeration of all 2,598,960 five-card hands matches independent poker frequencies',()=>{
  const deck=E.newGame('enumerate').deck,counts={high:0,pair:0,twoPair:0,three:0,straight:0,flush:0,fullHouse:0,four:0,straightFlush:0};
  for(let a=0;a<48;a++)for(let b=a+1;b<49;b++)for(let c=b+1;c<50;c++)for(let d=c+1;d<51;d++)for(let e=d+1;e<52;e++)counts[E.evaluate([deck[a],deck[b],deck[c],deck[d],deck[e]]).type]++;
  assert.deepEqual(counts,{high:1302540,pair:1098240,twoPair:123552,three:54912,straight:10200,flush:5108,fullHouse:3744,four:624,straightFlush:40});
});
test('preview is pure, uses actual selected cards, and play commits exactly that score and trace',()=>{
  const s=E.newGame('preview'),ids=E.bestHand(s).ids,before=E.serialize(s),p=E.preview(s,ids);
  for(let i=0;i<10;i++)assert.deepEqual(E.preview(s,ids),p);
  assert.equal(E.serialize(s),before);const r=E.play(s,ids);assert.deepEqual(r.preview,p);assert.deepEqual(s.last,p);assert.equal(s.score,p.score);conserve(s);
});
test('addition and multiplication fire left to right; card foil precedes vellum',()=>{
  const list=cards([2,3,4,5,6]);let s=fixture(list,['margin','press']);let a=E.preview(s,s.hand);assert.equal(a.mult,12);assert.equal(a.score,600);
  E.moveStamp(s,'press',-1);let b=E.preview(s,s.hand);assert.equal(b.mult,10);assert.equal(b.score,500);
  list[0].mark='glass';list[1].mark='foil';s=fixture(list,['margin','press']);a=E.preview(s,s.hand);
  assert.equal(a.mult,((4+3)*1.25+4)*1.5);assert.equal(a.score,Math.floor(50*a.mult));assert.deepEqual(a.trace.slice(-3).map(x=>x.key),['glass','stamp','stamp']);
});
test('all 24 scoring stamps implement their described numeric effects',()=>{
  const pair=cards([7,7,2,4,12]),straight=cards([2,3,4,5,6]),flush=cards([2,4,7,9,12],Array(5).fill('H'));
  const cases=[['graphite',pair,30,0,1],['petal',pair,8,0,1],['charcoal',pair,8,0,1],['sprout',straight,48,0,1],['portrait',cards([12,12]),30,0,1],['palette',pair,30,0,1],['stitch',pair,50,0,1],['ruler',straight,80,0,1],['margin',pair,0,4,1],['rose',pair,0,2,1],['raven',pair,0,2,1],['twins',pair,0,8,1],['trio',cards([7,7,7]),0,10,1],['odd',pair,0,4,1],['miniature',cards([7,7]),0,4,1],['echo',pair,0,5,1],['dawn',pair,0,10,1],['vault',pair,0,10,1],['press',pair,0,0,1.5],['prism',straight,0,0,1.6],['velvet',flush,0,0,1.65],['folio',pair,0,0,1.5],['patience',pair,0,0,1.5],['binding',pair,0,0,1.15]];
  for(const [id,list,dc,dm,x] of cases){const s=fixture(list);s.previous='pair';s.money=55;if(id==='folio')s.levels.pair=3;const base=E.preview(s,s.hand);s.stamps=[id];const out=E.preview(s,s.hand);assert.equal(out.chips,base.chips+dc,id);assert.equal(out.mult,(base.mult+dm)*x,id);}
});
test('conditional stamps are inactive when their stated conditions are absent',()=>{
  const s=fixture(cards([2,4,6,8,13]),['twins','trio','ruler','velvet','echo','folio']);const base=E.preview(fixture(cards([2,4,6,8,13])),['t0','t1','t2','t3','t4']);
  assert.equal(E.preview(s,s.hand).score,base.score);
  s.stamps=['dawn','patience'];s.played=1;s.discarded=1;assert.equal(E.preview(s,s.hand).score,base.score);
});
test('tip pays on wins and pocket grants its exchange only when the next round starts',()=>{
  const a=E.newGame('economy'),b=E.clone(a);a.stamps.push('tip');const ids=E.bestHand(a).ids;E.play(a,ids);E.play(b,ids);assert.equal(a.money,b.money+2);
  assert.equal(a.phase,'shop');a.stamps.push('pocket');const old=a.discardsLeft;assert.equal(a.discardsLeft,old);E.next(a);assert.equal(a.discardsLeft,4);assert.equal(E.validate(a),true);
});
test('invalid plays, duplicate selections and oversize selections leave state untouched',()=>{
  const s=E.newGame('reject'),before=E.serialize(s);
  for(const ids of [[],[s.hand[0],s.hand[0]],['c999'],s.hand.slice(0,6)])assert.equal(E.play(s,ids).ok,false);
  assert.equal(E.serialize(s),before);
});
test('exchange limits, draw exhaustion and card conservation',()=>{
  const s=E.newGame('exchange');for(let i=0;i<3;i++){const old=s.hand.slice(0,5),len=s.draw.length;assert.equal(E.discard(s,old).ok,true);assert.equal(s.draw.length,len-5);assert.ok(old.every(id=>s.spent.includes(id)));conserve(s);}
  const before=E.serialize(s);assert.equal(E.discard(s,s.hand.slice(0,1)).error,'noDiscards');assert.equal(E.serialize(s),before);
  const f=fixture(cards([2,3]));assert.equal(E.discard(f,f.hand.slice(0,1)).error,'emptyDraw');
});
test('shop charges exactly once, rejects insufficient money and cannot be used during a trial',()=>{
  const s=reachShop();const index=s.shop.offers.findIndex(o=>E.STAMP_MAP[o.id].price<=s.money);const id=s.shop.offers[index].id,m=s.money;
  assert.equal(E.buyStamp(s,index).ok,true);assert.equal(s.money,m-E.STAMP_MAP[id].price);assert.ok(s.stamps.includes(id));const paid=s.money;assert.equal(E.buyStamp(s,index).ok,false);assert.equal(s.money,paid);
  const before=E.serialize(s);assert.equal(E.buyStamp(s,99).ok,false);assert.equal(E.serialize(s),before);
  const poor=E.clone(s);poor.money=0;const open=poor.shop.offers.findIndex(o=>!o.sold);assert.equal(E.buyStamp(poor,open).error,'poor');assert.equal(poor.money,0);
  E.next(s);assert.equal(E.buyStamp(s,0).error,'shopOnly');assert.equal(E.lesson(s,'pair').error,'shopOnly');
});
test('lessons upgrade true base values; rerolls cost progressively and preserve edit limits',()=>{
  const s=reachShop();const m=s.money,cost=E.lessonPrice(s,'pair');E.lesson(s,'pair');assert.equal(s.money,m-cost);assert.equal(s.levels.pair,2);
  const f=fixture(cards([8,8]));f.levels.pair=2;const p=E.preview(f,f.hand);assert.equal(p.chips,10+15+16);assert.equal(p.mult,4);
  const id=s.deck[0].id;assert.equal(E.editCard(s,id,'etch').ok,true);const money=s.money;assert.equal(E.reroll(s).ok,true);assert.equal(s.money,money-2);assert.equal(s.shop.rerolls,1);assert.equal(s.shop.edits,1);assert.equal(new Set(s.shop.offers.map(o=>o.id)).size,3);
  const max=E.clone(s);max.levels.pair=20;assert.equal(E.lesson(max,'pair').error,'maxLevel');
});
test('deck edits have unique identities, preserve all zones, replace finishes and enforce four edits',()=>{
  const s=reachShop('EDIT'),id=s.deck.find(c=>c.rank===14).id,count=s.deck.length;
  assert.equal(E.editCard(s,id,'rank').ok,true);assert.equal(s.deck.find(c=>c.id===id).rank,2);
  assert.equal(E.editCard(s,id,'foil').ok,true);assert.equal(E.editCard(s,id,'copy').ok,true);assert.equal(s.deck.length,count+1);assert.equal(s.deck.at(-1).mark,'foil');assert.notEqual(s.deck.at(-1).id,id);conserve(s);
  assert.equal(E.editCard(s,id,'remove').ok,true);assert.equal(s.deck.length,count);assert.equal(s.deck.some(c=>c.id===id),false);conserve(s);
  assert.equal(E.editCard(s,s.deck[0].id,'rank').error,'editLimit');assert.equal(E.validate(s),true);
});
test('deck min/max and duplicate finishes reject before taking money',()=>{
  const s=reachShop();s.deck[0].mark='etch';let before=s.money;assert.equal(E.editCard(s,s.deck[0].id,'etch').error,'sameMark');assert.equal(s.money,before);
  const small=E.clone(s);small.deck=small.deck.slice(0,20);for(const zone of ['hand','draw','spent'])small[zone]=small[zone].filter(id=>small.deck.some(c=>c.id===id));assert.equal(E.validate(small),true);assert.equal(E.editCard(small,small.deck[0].id,'remove').error,'minDeck');assert.equal(small.money,before);
  const large=E.clone(s);while(large.deck.length<80){const c={...large.deck[0],id:'c'+large.nextId++};large.deck.push(c);large.draw.push(c.id);}assert.equal(E.validate(large),true);assert.equal(E.editCard(large,large.deck[0].id,'copy').error,'maxDeck');assert.equal(large.money,before);
  assert.equal(E.editCard(s,s.deck[0].id,'suit',s.deck[0].suit).error,'invalid');
});
test('all eight third-trial rules affect limits or exact scoring',()=>{
  const s=E.newGame('boss');s.round=2;assert.equal(E.boss(s),'dry');assert.equal(E.limits(s).discards,2);
  s.stage=2;assert.equal(E.limits(s).size,7);s.stage=3;assert.equal(E.limits(s).hands,4);s.stage=7;assert.deepEqual(E.limits(s),{hands:4,discards:2,size:7});
  const f=fixture(cards([12,12,12,4,4],['H','D','C','S','H']));f.round=2;f.stage=1;assert.equal(E.preview(f,f.hand).chips,40+5+5+10+4+2);
  f.stage=5;assert.equal(E.preview(f,f.hand).chips,40+4+4);
  f.stage=4;assert.equal(E.preview(f,f.hand.slice(0,4)).error,'needFive');assert.equal(E.preview(f,f.hand).ok,true);
  f.stage=6;f.levels.pair=8;assert.equal(E.preview(f,f.hand.slice(0,2)).mult,1);
});
test('a depleted five-card-only trial loses instead of trapping the player with fewer than five cards',()=>{
  const s=E.newGame('depleted');s.stage=4;s.round=2;s.wins=14;s.deck=s.deck.slice(0,20);s.hand=s.deck.slice(0,8).map(c=>c.id);s.draw=s.deck.slice(8).map(c=>c.id);s.spent=[];
  assert.equal(E.validate(s),true);for(const n of [4,4,3])assert.equal(E.discard(s,s.hand.slice(0,n)).ok,true);
  assert.equal(E.play(s,s.hand.slice(0,5)).ok,true);assert.equal(s.hand.length,4);assert.equal(s.handsLeft,4);assert.equal(s.phase,'lost');assert.equal(E.validate(s),true);assert.ok(E.deserialize(E.serialize(s)));
});
test('24 real trials clear without injecting money, levels, score or victory',()=>{
  for(const seed of ['PAPER','INK','WORKSHOP','2026']){
    let checkpoints=0;const result=simulate(seed,{checkpoint(s){conserve(s);assert.equal(E.validate(s),true);assert.deepEqual(E.deserialize(E.serialize(s)),s);checkpoints++;}});
    assert.equal(result.state.phase,'won',seed);assert.equal(result.state.wins,24);assert.equal(result.state.stage,7);assert.equal(result.state.round,2);assert.ok(result.log.length>=30);assert.equal(new Set(result.log.map(x=>x.trial)).size,24);assert.ok(checkpoints>=53);assert.equal(E.next(result.state).ok,false);assert.equal(E.play(result.state,result.state.hand.slice(0,1)).ok,false);
  }
});
test('poor legal play eventually loses; replaying the original seed resets all progression',()=>{
  const s=E.newGame('loss');let safety=0;while(['play','shop'].includes(s.phase)&&safety++<80){if(s.phase==='shop')E.next(s);else{const c=E.cardsFor(s,s.hand).sort((a,b)=>a.rank-b.rank)[0];E.play(s,[c.id]);}}
  assert.equal(s.phase,'lost');assert.equal(s.handsLeft,0);assert.ok(s.score<E.target(s));assert.equal(E.validate(s),true);const r=E.newGame('loss');assert.equal(r.wins,0);assert.equal(r.score,0);assert.equal(r.money,10);assert.equal(r.deck.length,52);assert.equal(r.handsLeft,5);assert.deepEqual(r,E.newGame('loss'));
});
test('saved RNG resumes the same discard, stock, restock and next-shuffle stream',()=>{
  const a=E.newGame('RNG-save');E.discard(a,a.hand.slice(0,3));const b=E.deserialize(E.serialize(a));assert.deepEqual(b,a);
  for(let n=0;n<6;n++){
    if(a.phase==='play'){const best=E.bestHand(a);assert.deepEqual(E.play(a,best.ids),E.play(b,best.ids));}
    else if(a.phase==='shop'){if(a.money>=2+a.shop.rerolls){E.reroll(a);E.reroll(b);}E.next(a);E.next(b);}
    assert.deepEqual(a,b);
  }
  assert.notDeepEqual(E.newGame('other').hand,E.newGame('RNG-save').hand);
});
test('bad JSON, damaged checksums and internally impossible save data safely fail closed',()=>{
  const s=E.newGame('safe'),valid=E.serialize(s);assert.ok(E.deserialize(valid));
  for(const raw of [null,'','{','null','[]','{}',valid.slice(0,-2),valid.replace('safe','unsafe'),'x'.repeat(100001)])assert.equal(E.deserialize(raw),null);
  const mutations=[x=>x.money=-1,x=>x.rng=2**32,x=>x.deck[1].id=x.deck[0].id,x=>x.hand.push(x.hand[0]),x=>x.draw.pop(),x=>x.stamps.push('missing'),x=>x.levels.pair=0,x=>x.phase='won',x=>x.wins=24,x=>x.handsLeft=0,x=>x.deck[0].rank=1,x=>x.stage=8,x=>x.nextId=2,x=>x.last={ok:true,type:'pair',score:10,trace:[{key:'bad',values:{},chips:1,mult:2}]},x=>x.shop={}];
  for(const mutate of mutations){const bad=E.clone(s);mutate(bad);assert.equal(E.deserialize(envelope(bad)),null);}
});
test('original offer toString corruption is rejected at save, load and purchase without changing resources',()=>{
  const s=reachShop('CORRUPTION');s.shop.offers[0].id='toString';const before=structuredClone(s);
  assert.equal(E.validate(s),false);assert.throws(()=>E.serialize(s),/Invalid game state/);assert.equal(E.deserialize(envelope(s)),null);
  assert.deepEqual(E.buyStamp(s,0),{ok:false,error:'invalid'});assert.deepEqual(s,before);assert.equal(Number.isFinite(s.money),true);
});
test('original owned toString corruption is rejected at save, load and sale without changing resources',()=>{
  const s=reachShop('CORRUPTION');s.stamps[0]='toString';const before=structuredClone(s);
  assert.equal(E.validate(s),false);assert.throws(()=>E.serialize(s),/Invalid game state/);assert.equal(E.deserialize(envelope(s)),null);
  assert.deepEqual(E.sell(s,'toString'),{ok:false,error:'invalid'});assert.deepEqual(s,before);assert.equal(Number.isFinite(s.money),true);
});
test('inherited keys and nested or non-string stamp IDs cannot be coerced into accepted catalogue keys',()=>{
  const valid=E.deserialize(legacyShopSave);
  const invalidIds=['toString','constructor','__proto__','valueOf','hasOwnProperty','isPrototypeOf','propertyIsEnumerable','__defineGetter__',null,undefined,true,false,0,1,[],[[]],{}, {id:'graphite'},['toString'],[['toString']]];
  for(const field of ['offer','owned'])for(const value of [...invalidIds,[field==='offer'?valid.shop.offers[0].id:'graphite'],[[field==='offer'?valid.shop.offers[0].id:'graphite']]]){
    const s=E.clone(valid);if(field==='offer')s.shop.offers[0].id=value;else s.stamps[0]=value;
    const before=structuredClone(s);assert.equal(E.validate(s),false,field);assert.throws(()=>E.serialize(s),/Invalid game state/);assert.equal(E.deserialize(envelope(s)),null,field);
    const result=field==='offer'?E.buyStamp(s,0):E.sell(s,value);assert.equal(result.ok,false);assert.deepEqual(s,before);assert.equal(Number.isFinite(s.money),true);
  }
});
test('nested card, zone and scoring-trace identifiers are rejected without throwing or coercion',()=>{
  const mutations=[s=>s.deck[0].id=[s.deck[0].id],s=>s.deck[0].id=[[s.deck[0].id]],s=>s.hand[0]=[s.hand[0]],s=>s.draw[0]=[[s.draw[0]]],s=>s.spent[0]=[s.spent[0]],s=>s.last.scoring[0]=[s.last.scoring[0]],s=>s.last.trace.find(t=>t.key==='card').values.id=['c1'],s=>s.last.trace.find(t=>t.key==='stamp').values.id=['graphite'],s=>s.last.trace.find(t=>t.key==='stamp').values.id='constructor'];
  for(const mutate of mutations){const s=E.deserialize(legacyShopSave);mutate(s);assert.equal(E.validate(s),false);assert.throws(()=>E.serialize(s),/Invalid game state/);assert.equal(E.deserialize(envelope(s)),null);}
});
test('transaction arguments require primitive strings and own action keys; every rejected call is atomic',()=>{
  const s=E.deserialize(legacyShopSave),before=structuredClone(s),id=s.deck[0].id;
  const inherited=['toString','constructor','__proto__','valueOf','hasOwnProperty','__defineSetter__'];
  const values=[null,undefined,true,false,0,1,NaN,Infinity,[],[[]],{},Object.create(null),new String('graphite'),Symbol('graphite'),1n,{toString(){throw new Error('Must not coerce');}}];
  const reject=fn=>{assert.equal(fn().ok,false);assert.deepEqual(s,before);assert.equal(Number.isFinite(s.money),true);};
  for(const value of [...inherited,...values,['graphite'],[['graphite']]]){reject(()=>E.sell(s,value));reject(()=>E.moveStamp(s,value,1));reject(()=>E.lesson(s,value));assert.equal(E.lessonPrice(s,value),Infinity);reject(()=>E.editCard(s,value,'etch'));}
  for(const value of [...inherited,...values,['remove'],[['remove']],['etch'],[['suit']],new String('copy')])reject(()=>E.editCard(s,id,value,'H'));
  for(const value of [...inherited,...values,['H'],[['H']],new String('H')])reject(()=>E.editCard(s,id,'suit',value));
  for(const value of [...inherited,...values,'0',[0],[[0]],-1,3,0.5]){if(value!==0&&value!==1)reject(()=>E.buyStamp(s,value));}
});
test('malformed transaction state and numeric boundaries leave coins, inventory, edit counts and RNG unchanged',()=>{
  const mutations=[s=>s.money='20',s=>s.money=NaN,s=>s.money=Infinity,s=>s.money=null,s=>s.shop.edits='0',s=>s.shop.rerolls=[0],s=>s.levels.pair=[1],s=>s.shop.offers[0].sold=0,s=>s.shop.offers[0].id=s.stamps[0],s=>s.stamps[1]=s.stamps[0],s=>s.deck[0].rank=[2]];
  for(const mutate of mutations){const s=E.deserialize(legacyShopSave);mutate(s);const before=structuredClone(s);for(const fn of [()=>E.buyStamp(s,0),()=>E.sell(s,'graphite'),()=>E.lesson(s,'pair'),()=>E.reroll(s),()=>E.editCard(s,s.deck[0].id,'etch'),()=>E.next(s)]){assert.equal(fn().ok,false);assert.deepEqual(s,before);}}
  const capped=E.deserialize(legacyShopSave);capped.money=1000000;let before=structuredClone(capped);assert.equal(E.sell(capped,'graphite').ok,false);assert.deepEqual(capped,before);
  capped.shop.rerolls=1000;before=structuredClone(capped);assert.equal(E.reroll(capped).ok,false);assert.deepEqual(capped,before);
});
test('stamp and edit price catalogues have no inherited keys and cannot acquire mutated prices',()=>{
  for(const map of [E.STAMP_MAP,E.EDIT_COSTS]){assert.equal(Object.getPrototypeOf(map),null);assert.equal(Object.isFrozen(map),true);for(const key of ['toString','constructor','__proto__'])assert.equal(Object.hasOwn(map,key),false);assert.throws(()=>{map.toString={price:NaN};},TypeError);}
  assert.throws(()=>{E.STAMP_MAP.graphite.price=NaN;},TypeError);assert.throws(()=>{E.EDIT_COSTS.etch=NaN;},TypeError);assert.equal(E.STAMP_MAP.graphite.price,6);assert.equal(E.EDIT_COSTS.etch,4);
});
test('all seven primitive-string edit actions remain legal and charge their exact immutable prices',()=>{
  for(const action of ['remove','copy','rank','suit','etch','foil','glass']){
    const s=E.deserialize(legacyShopSave),c=s.deck[0],old=structuredClone(c),money=s.money,size=s.deck.length;
    assert.equal(E.editCard(s,c.id,action,'H').ok,true,action);assert.equal(s.money,money-E.EDIT_COSTS[action]);assert.equal(s.shop.edits,1);assert.equal(E.validate(s),true);conserve(s);
    if(action==='remove')assert.equal(s.deck.length,size-1);
    else if(action==='copy'){assert.equal(s.deck.length,size+1);assert.deepEqual({...s.deck.at(-1),id:old.id},old);}
    else if(action==='rank')assert.equal(c.rank,old.rank+1);
    else if(action==='suit')assert.equal(c.suit,'H');
    else assert.equal(c.mark,action);
  }
});
test('pre-fix v1 save remains byte-compatible and resumes all legal shop transactions and seeded draws',()=>{
  const direct=JSON.parse(JSON.parse(legacyShopSave).data),restored=E.deserialize(legacyShopSave);assert.ok(restored);assert.deepEqual(restored,direct);assert.equal(E.serialize(restored),legacyShopSave);
  const actions=[s=>E.buyStamp(s,0),s=>E.sell(s,'graphite'),s=>E.lesson(s,'pair'),s=>E.editCard(s,s.deck[0].id,'etch'),s=>E.reroll(s),s=>E.next(s),s=>E.play(s,E.bestHand(s).ids)];
  for(const action of actions){const a=action(direct),b=action(restored);assert.equal(a.ok,true);assert.deepEqual(a,b);assert.deepEqual(restored,direct);assert.equal(E.validate(restored),true);assert.ok(Number.isFinite(restored.money));assert.deepEqual(E.deserialize(E.serialize(restored)),restored);}
});
test('all fourteen locales cover the same keys, hands, bosses and 26 stamp rules',()=>{
  const keys=Object.keys(D.en).sort();assert.equal(Object.keys(D).length,14);
  for(const [locale,dict] of Object.entries(D)){assert.deepEqual(Object.keys(dict).sort(),keys,locale);for(const value of Object.values(dict))assert.equal(typeof value,'string');for(const stamp of E.STAMPS){assert.ok(dict['stamp_'+stamp.id]);assert.ok(dict['desc_'+stamp.id]);}if(!['zh-CN','zh-TW','ja'].includes(locale))for(const [key,value] of Object.entries(dict))assert.equal(/[\u3400-\u9fff]/u.test(value),false,locale+':'+key);}
});
