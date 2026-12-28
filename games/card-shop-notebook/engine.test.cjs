'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('./engine.js');
const translations = require('./texts.js');
const Art = require('./art.js');

function act(s, type, arg) { const r = E.act(s, type, arg); assert.equal(r.ok, true, type + ': ' + r.error); assert.equal(E.valid(s), true, 'invariants after ' + type); return r; }
function skipDay(s) { for (let i = 0; i < 3; i++) { act(s, 'start'); while (s.phase === 'trade') act(s, 'skip'); } return act(s, 'close'); }
function campaign(seed, goal = 'shop', collect = false, onPrep = null) {
  const s = E.create(seed, goal);
  let guard = 0;
  const buy = (set, n) => { if (s.cash >= E.cost(s, set) * n && E.totalStock(s) + n <= 200) act(s, 'buy', { set, count: n }); };
  while (s.phase !== 'ended' && guard++ < 2000) {
    if (s.phase === 'summary') { act(s, 'next'); continue; }
    if (s.phase === 'prep') {
      if (onPrep) onPrep(s);
      if (s.upgrades.table < 2 && s.cash > E.upgradeCost(s, 'table') + 160) act(s, 'upgrade', { key: 'table' });
      if (s.upgrades.shelves < 1 && s.cash > 260) act(s, 'upgrade', { key: 'shelves' });
      if (s.upgrades.display < 1 && s.cash > 450) act(s, 'upgrade', { key: 'display' });
      for (const set of E.SETS) if (E.unlocked(s, set.id)) {
        if (s.stock[set.id] < 4) buy(set.id, 6);
        act(s, 'fill', { set: set.id });
      }
      act(s, 'start'); continue;
    }
    if (s.phase === 'trade') {
      const g = E.currentGuest(s), set = g.set;
      if (!s.stock[set]) buy(set, 6);
      if (!s.shelf[set]) act(s, 'fill', { set });
      const price = Math.min(g.budget, Math.round(E.SETS[set].price * (g.kind === 2 ? 1.3 : g.kind === 1 ? 1.12 : 1)));
      act(s, 'price', { set, price });
      if (s.shelf[set]) act(s, 'serve', { set }); else act(s, 'skip');
      continue;
    }
    if (s.phase === 'closing') {
      if (collect) {
        // Invest only real trading proceeds. Rotate toward the least complete unlocked set.
        let opens = 0;
        while (s.cash > E.fee(s) + 190 && opens++ < (s.day < 7 ? 4 : 12) && !E.objectives(s).collection) {
          const set = E.SETS.filter(x => E.unlocked(s, x.id)).sort((a,b) => E.setUnique(s,a.id) - E.setUnique(s,b.id))[0].id;
          if (!s.stock[set]) buy(set, 6);
          if (!s.stock[set]) break;
          const pack = act(s, 'open', { set });
          const best = pack.cards.slice().sort((a,b) => E.CARDS[b].rarity - E.CARDS[a].rarity)[0];
          act(s, 'showcase', { card: best });
          if (E.duplicateValue(s)) act(s, 'duplicates', { mode: 'recycle' });
          const missing = E.CARDS.filter(c => E.unlocked(s, c.set) && !s.cards[c.id]).sort((a,b) => E.craftCost(s,a.id) - E.craftCost(s,b.id));
          for (const card of missing) if (s.ink >= E.craftCost(s, card.id)) act(s, 'craft', { card: card.id });
        }
      }
      act(s, 'close');
    }
  }
  assert(guard < 2000, 'campaign must terminate');
  return s;
}

test('initial state, 48 original cards, unlocks and pure deterministic restart', () => {
  const a = E.create(9123), b = E.create(9123);
  assert.deepEqual(a,b); assert(E.valid(a));
  assert.equal(E.CARDS.length,48); assert.equal(new Set(E.CARDS.map(x=>x.id)).size,48);
  for(let i=0;i<4;i++) assert.equal(E.CARDS.filter(c=>c.set===i).length,12);
  assert.equal(new Set(E.CARDS.map(c=>Art.card(c.id))).size,48);
  assert.equal(E.unlocked(a,2),false); assert.equal(E.act(a,'buy',{set:2,count:6}).error,'locked');
  act(a,'open',{set:0}); assert.deepEqual(E.create(9123),b);
  assert.equal(E.create(0).seed,1);
});

test('cash, stock and shelf conservation through buys, filling, sales, opening and returns', () => {
  const s=E.create(42), initial=s.cash;
  act(s,'buy',{set:0,count:6}); assert.equal(s.cash,initial-36); assert.equal(s.stock[0],18);
  act(s,'fill',{set:0}); assert.equal(s.shelf[0],6);
  act(s,'open',{set:0}); assert.equal(s.stock[0],17); assert.equal(s.cards.reduce((a,b)=>a+b),3);
  const returned=act(s,'return',{set:0,count:2}); assert.equal(returned.amount,6);
  act(s,'start'); const g=E.currentGuest(s); act(s,'price',{set:g.set,price:1});
  const before=s.cash, stock=s.stock[g.set], r=act(s,'serve',{set:g.set});
  assert.equal(s.cash-before,r.amount); assert.equal(stock-s.stock[g.set],r.sold);
  assert(E.valid(s));
});

test('invalid transactions are atomic and cannot mint stock, money or cards', () => {
  const s=E.create(11);
  act(s,'upgrade',{key:'table'}); act(s,'upgrade',{key:'display'});
  for(const [type,arg] of [['buy',{set:0,count:-1}],['buy',{set:0,count:NaN}],['buy',{set:4,count:6}],['buy',{set:1,count:6}],['return',{set:0,count:13}],['price',{set:0,price:0}],['price',{set:0,price:Infinity}],['craft',{card:48}],['craft',{card:0}],['serve',{set:0}],['upgrade',{key:'bogus'}]]) {
    const snap=E.save(s); assert.equal(E.act(s,type,arg).ok,false,type); assert.equal(E.save(s),snap,type+' must not change state');
  }
});

test('prices monotonically reduce demand; preferences, budget and display affect demand', () => {
  // Use a Tide regular so the off-set offer at 10 stays below the 98% cap.
  const s=E.create(889); act(s,'start');
  const g=E.currentGuest(s); let last=1;
  for(let p=1;p<=E.SETS[g.set].price*4;p++) { const chance=E.demand(s,g.set,p); assert(chance<=last); last=chance; }
  assert.equal(E.demand(s,g.set,g.budget+1),0);
  const other=g.set===0?1:0;
  assert(E.demand(s,g.set,10)>E.demand(s,other,10));
  const first=E.demand(s,other,10);
  while(s.phase==='trade') act(s,'skip');
  act(s,'upgrade',{key:'display'}); act(s,'start');
  assert(E.demand(s,other,10,g)>first);
});

test('seeded packs are reproducible, stay in the chosen pool and obey rarity slots', () => {
  const a=E.create(777), b=E.create(777);
  for(let i=0;i<12;i++) {
    const x=act(a,'open',{set:0}), y=act(b,'open',{set:0}); assert.deepEqual(x,y);
    assert(x.cards.every(id=>id>=0&&id<12)); assert(E.CARDS[x.cards[0]].rarity===0); assert(E.CARDS[x.cards[1]].rarity<=1);
  }
  const before=E.save(a); assert.equal(E.act(a,'open',{set:0}).error,'stock'); assert.equal(E.save(a),before);
  const rarityCounts=[0,0,0,0];
  for(let seed=1;seed<=1000;seed++) { const s=E.create(seed*9817); const r=act(s,'open',{set:1}); rarityCounts[E.CARDS[r.cards[2]].rarity]++; }
  assert(rarityCounts.every(n=>n>20),'all rarity tiers must be reachable');
});

test('duplicate sell/recycle preserves first copies, crafting consumes exact ink', () => {
  const s=E.create(37); for(let i=0;i<12;i++) act(s,'open',{set:0});
  const u=E.unique(s), value=E.duplicateValue(s), cash=s.cash;
  assert(value>0); act(s,'duplicates',{mode:'sell'}); assert.equal(E.unique(s),u); assert.equal(s.cash,cash+value); assert(s.cards.every(n=>n<=1));
  act(s,'buy',{set:0,count:12}); for(let i=0;i<12;i++) act(s,'open',{set:0});
  const v=E.duplicateValue(s); act(s,'duplicates',{mode:'recycle'}); assert.equal(s.ink,v);
  const missing=E.CARDS.find(c=>c.set===0&&!s.cards[c.id]&&E.craftCost(s,c.id)<=s.ink);
  assert(missing); const ink=s.ink, cost=E.craftCost(s,missing.id); act(s,'craft',{card:missing.id}); assert.equal(s.ink,ink-cost); assert.equal(s.cards[missing.id],1);
  const snap=E.save(s); assert.equal(E.act(s,'craft',{card:missing.id}).error,'owned'); assert.equal(E.save(s),snap);
});

test('upgrades charge once per level, increase capacity/visitors, obey timing and caps', () => {
  const s=E.create(1); act(s,'upgrade',{key:'shelves'}); assert.equal(E.capacity(s),10); assert.equal(s.cash,165);
  act(s,'upgrade',{key:'table'}); assert.equal(s.cash,55); assert.equal(E.fee(s),21);
  act(s,'start'); assert.equal(s.queue.length,5);
  const snap=E.save(s); assert.equal(E.act(s,'upgrade',{key:'shelves'}).error,'prep'); assert.equal(E.save(s),snap);
  const finished=campaign(2); assert.equal(finished.upgrades.table,2); assert.equal(E.upgradeCost(finished,'table'),null);
});

test('day closing is idempotent, respects all three rounds, and reports exact fees', () => {
  const s=E.create(11); assert.equal(E.act(s,'close').ok,false);
  const r=skipDay(s); assert.equal(r.report.day,1); assert.equal(r.report.fee,18); assert.equal(s.cash,222);
  const snap=E.save(s); assert.equal(E.act(s,'close').ok,false); assert.equal(E.save(s),snap);
  act(s,'next'); assert.equal(s.day,2); assert.equal(s.daily.revenue,0); assert.equal(s.history.length,1);
  assert.equal(E.act(s,'next').ok,false);
});

test('bankruptcy has two automatic advances and then an explicit terminal loss, no soft lock', () => {
  const s=E.create(99); act(s,'upgrade',{key:'shelves'}); let rounds=0;
  while(s.phase!=='ended'&&rounds++<14) { skipDay(s); if(s.phase==='summary') act(s,'next'); }
  assert.equal(s.outcome,'bankrupt'); assert.equal(s.rescues,2); assert.equal(s.cash,0); assert(s.debt>0); assert(s.day<14);
  const snap=E.save(s); for(const type of ['buy','start','close','next','open','rescue']) assert.equal(E.act(s,type,{set:0,count:1}).ok,false);
  assert.equal(E.save(s),snap); assert(E.valid(E.create(s.seed)));
});

test('emergency advance is actionable with an empty shop and cannot be farmed', () => {
  const s=E.create(5); act(s,'upgrade',{key:'table'}); act(s,'upgrade',{key:'display'});
  act(s,'buy',{set:0,count:5}); for(let i=0;i<17;i++) act(s,'open',{set:0}); for(let i=0;i<8;i++) act(s,'open',{set:1});
  assert.equal(s.cash,5); assert(E.canRescue(s)); act(s,'rescue'); assert.equal(s.cash,105); assert.equal(s.debt,100);
  assert.equal(E.act(s,'rescue').ok,false); act(s,'buy',{set:0,count:6}); act(s,'fill',{set:0}); act(s,'start'); assert(E.currentGuest(s));
});

test('save/resume preserves next customer and next pack with robust corruption fallback', () => {
  const s=E.create(1234,'album'); act(s,'start'); act(s,'serve',{set:E.currentGuest(s).set});
  const a=E.load(E.save(s)); assert.deepEqual(a,s);
  assert.deepEqual(act(s,'open',{set:0}),act(a,'open',{set:0})); assert.deepEqual(s,a);
  assert.deepEqual(act(s,'serve',{set:0}),act(a,'serve',{set:0}));
  for(const raw of [null,'','undefined','{}','{broken',JSON.stringify(s),E.save(s).replace('checksum','x'),E.save(s).slice(0,-4),'x'.repeat(200001)]) assert.equal(E.load(raw),null);
  for(const mutate of [x=>x.cash++,x=>x.stock[0]++,x=>x.cards[0]++,x=>x.shelf[0]=50,x=>x.rng=0,x=>x.phase='alien',x=>x.queue[0].budget=-3,x=>x.history.push({day:9}),x=>x.ink=900]) {
    const bad=JSON.parse(JSON.stringify(s)); mutate(bad); assert.equal(E.valid(bad),false); assert.throws(()=>E.save(bad));
  }
});

test('full 14-day business strategy wins across 20 seeds using only legal actions', () => {
  for(let seed=1;seed<=20;seed++) {
    const s=campaign(seed*731,'shop'); assert.equal(s.day,14); assert.equal(s.history.length,14); assert.equal(s.outcome,'win','seed '+seed); assert(E.objectives(s).business);
    assert.equal(s.rescues,0); assert(E.load(E.save(s))); assert(s.ledger.sold.reduce((a,b)=>a+b)>=160);
  }
});

test('full collector strategy wins across 20 seeds with genuine sales, opening and crafting', () => {
  for(let seed=1;seed<=20;seed++) {
    const s=campaign(seed*997,'album',true); assert.equal(s.day,14); assert.equal(s.outcome,'win','seed '+seed+' '+JSON.stringify(E.objectives(s)));
    assert(E.objectives(s).collection); assert(s.ledger.opened.reduce((a,b)=>a+b)>0); assert(s.ledger.crafted>0); assert(E.load(E.save(s)));
  }
});

test('14-day solvent but missed-goal campaign ends in a clear result', () => {
  const s=campaign(77,'album',false); assert.equal(s.day,14); assert.equal(s.outcome,'goals'); assert.equal(E.unique(s),0); assert(E.objectives(s).business);
});

test('all fourteen locales contain every interface key and all 48 distinct card names', () => {
  const keys=Object.keys(translations.en).sort(); assert.equal(Object.keys(translations).length,14);
  for(const [lang,d] of Object.entries(translations)) {
    assert.deepEqual(Object.keys(d).sort(),keys,lang); assert(Object.values(d).every(s=>typeof s==='string'&&s.length));
    assert.equal(new Set(E.CARDS.map(c=>d['card'+c.id])).size,48);
    if(!['zh-CN','zh-TW','ja'].includes(lang)) assert(!Object.values(d).some(s=>/[\u4e00-\u9fff]/.test(s)),lang+' contains Chinese fallback');
    for(const k of keys) assert.deepEqual([...d[k].matchAll(/\{(\w+)\}/g)].map(m=>m[1]).sort(),[...translations.en[k].matchAll(/\{(\w+)\}/g)].map(m=>m[1]).sort(),lang+'.'+k);
  }
});

test('all facility levels are reachable through earned income, capped and saved', () => {
  const s=campaign(731,'shop',false,state=>{
    for(const key of ['table','shelves','display']) {
      const cost=E.upgradeCost(state,key);
      if(cost!==null&&state.cash>cost+220)act(state,'upgrade',{key});
    }
  });
  assert.deepEqual(s.upgrades,{shelves:3,table:2,display:2});assert.equal(E.capacity(s),18);
  for(const key of ['table','shelves','display'])assert.equal(E.upgradeCost(s,key),null);
  assert.equal(s.ledger.upgradeSpend,75+140+220+110+190+95+170);assert.deepEqual(E.load(E.save(s)).upgrades,s.upgrades);
});

test('random legal and rejected actions preserve every accounting invariant', () => {
  let rng=923121;const next=()=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng;};
  let s=E.create(871);
  for(let i=0;i<2500;i++) {
    if(s.phase==='ended')s=E.create(next());
    const set=next()%4, actions=[['buy',{set,count:next()%25}],['open',{set}],['fill',{set}],['return',{set,count:1}],['price',{set,price:next()%105}],['duplicates',{mode:next()%2?'sell':'recycle'}],['craft',{card:next()%48}],['rescue',{}],['start',{}],['serve',{set}],['skip',{}],['close',{}],['next',{}],['upgrade',{key:['shelves','table','display'][next()%3]}]];
    const [type,arg]=actions[next()%actions.length], before=E.save(s), result=E.act(s,type,arg);
    assert(E.valid(s),'random action '+type);if(!result.ok)assert.equal(E.save(s),before);
    if(i%31===0){const reloaded=E.load(E.save(s));assert.deepEqual(reloaded,s);s=reloaded;}
  }
});

module.exports = { campaign };

test('same counter, three choices: price, favorite animal or a swap', () => {
  const s=E.create(6,'club');
  for(let i=0;i<5;i++)act(s,'open',{set:0});
  assert(s.cards[0] && E.duplicateValue(s)>0);
  const take=s.cards.findIndex((n,i)=>!n && i<24 && !E.CARDS[i].rarity);
  const card=s.cards.findIndex(n=>n>1);
  act(s,'wish',{card:take});act(s,'start');
  const a=E.load(E.save(s)), b=E.load(E.save(s));
  const g=E.currentGuest(s);
  assert(g.regular && g.face===0 && g.set===0);
  act(s,'price',{set:g.set,price:g.budget+1});
  assert.equal(act(s,'serve',{set:0}).sold,0);
  assert.equal(s.bonds[0],0);
  act(a,'showcase',{card:0});
  assert(act(a,'serve',{set:0}).sold>0);
  assert.equal(a.bonds[0],1);assert.equal(a.ink,2);
  const cash=b.cash,stock=[...b.stock];
  assert.equal(E.offer(b),take);
  act(b,'swap',{card,take});
  assert.equal(b.bonds[0],2);assert.equal(b.cards[take],1);assert.equal(b.wish,-1);
  assert.deepEqual(b.stock,stock);assert.equal(b.cash,cash);
  assert(!E.act(b,'swap',{card,take}).ok);
});
test('show locks its card, directs requests, awards once and preserves cash reconciliation',()=>{
  const s=E.create(915);
  const cards=act(s,'open',{set:1}).cards;
  act(s,'showcase',{card:cards[0]});act(s,'plan',{plan:2});
  const snap=E.save(s);
  assert(!E.act(s,'plan',{plan:1}).ok);assert(!E.act(s,'showcase',{card:cards[1]}).ok);
  assert.equal(E.save(s),snap);
  for(let round=0;round<3;round++){
    act(s,'start');assert.deepEqual(s.queue.slice(1,3).map(g=>g.set),[1,1]);
    while(s.phase==='trade'){
      const set=E.currentGuest(s).set;
      if(!s.stock[set])act(s,'buy',{set,count:6});
      if(!s.shelf[set])act(s,'fill',{set});
      act(s,'serve',{set});
    }
  }
  const ink=s.ink;
  act(s,'close');assert.equal(s.daily.stamp,1);assert.equal(s.ink,ink+12);
  assert.equal(s.cash,240-12+s.daily.revenue-s.daily.stockSpend-s.history[0].fee);
  assert(!E.act(s,'close').ok);
  const bad=E.load(E.save(s));bad.history[0].stamp=0;
  assert.equal(E.valid(bad),false);
  act(s,'next');act(s,'showcase',{card:cards[1]});
});
test('continuation retains stock and album, cannot bank past-week progress twice',()=>{
  const s=campaign(123,'album',true);
  const prior=JSON.stringify([s.cards,s.bonds,s.ledger,s.stock,s.cash]);
  act(s,'extend');
  assert.equal(s.day,15);assert.equal(E.finalDay(s),28);
  assert.equal(JSON.stringify([s.cards,s.bonds,s.ledger,s.stock,s.cash]),prior);
  assert(!E.act(s,'extend').ok);
  while(s.phase!=='ended'){skipDay(s);if(s.phase==='summary')act(s,'next')}
  assert.equal(s.day,28);assert.equal(s.outcome,'goals');
  assert.equal(E.week(s,0).won,false);assert.equal(E.week(s,1).won,false);
  assert(!E.act(s,'extend').ok);
});
