'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const E=require('./engine.js');
const {simulate}=require('./simulation.cjs');
const D=require('./translations.js');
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
  const small=E.clone(s);small.deck=small.deck.slice(0,20);assert.equal(E.editCard(small,small.deck[0].id,'remove').error,'minDeck');assert.equal(small.money,before);
  const large=E.clone(s);while(large.deck.length<80)large.deck.push({...large.deck[0],id:'c'+large.nextId++});assert.equal(E.editCard(large,large.deck[0].id,'copy').error,'maxDeck');assert.equal(large.money,before);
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
test('all eight locales cover the same keys, hands, bosses and 26 stamp rules',()=>{
  const keys=Object.keys(D.en).sort();assert.equal(Object.keys(D).length,8);
  for(const [locale,dict] of Object.entries(D)){assert.deepEqual(Object.keys(dict).sort(),keys,locale);for(const value of Object.values(dict))assert.equal(typeof value,'string');for(const stamp of E.STAMPS){assert.ok(dict['stamp_'+stamp.id]);assert.ok(dict['desc_'+stamp.id]);}if(!['zh-CN','ja'].includes(locale))for(const [key,value] of Object.entries(dict))assert.equal(/[\u3400-\u9fff]/u.test(value),false,locale+':'+key);}
});
