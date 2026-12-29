'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, 'auction.js'), 'utf8');
const A = vm.runInNewContext(source + '\nAuction');

function finishComputerTurns(s) {
  while (A.computer(s)) { /* Stop at the hammer or at the player's turn. */ }
}

test('all three pass: no sale, no charge; a lone bidder pays exactly the opening bid', () => {
  const s = A.fresh();
  s.index = 2; // Both collectors value this paper lot below its opening bid.
  A.start(s);
  A.act(s, 0, 'pass');
  finishComputerTurns(s);
  assert.equal(s.sales[0].buyer, null);
  assert.equal(s.sales[0].price, 0);
  assert.deepEqual(s.funds, A.fresh().funds);

  const b = A.fresh();
  b.index = 2;
  A.start(b);
  A.act(b, 0, 'raise');
  finishComputerTurns(b);
  assert.equal(b.sales[0].buyer, 0);
  assert.equal(b.sales[0].price, 24);
  assert.equal(b.funds[0], 96);
});

test('withdrawal leaves both computers bidding and only the final buyer pays', () => {
  const s = A.fresh();
  A.start(s);
  A.act(s, 0, 'raise');
  finishComputerTurns(s);
  assert.equal(s.turn, 0);
  assert.equal(s.price, 28);
  A.act(s, 0, 'pass');
  assert.equal(s.phase, 'bid');
  assert.equal(A.act(s, 0, 'raise'), false);
  finishComputerTurns(s);
  assert.equal(s.sales[0].price, 32);
  assert.equal(s.sales[0].buyer, 1);
  assert.equal(s.funds.join(','), '120,54,94');
  assert.equal(A.computer(s), false);
  assert.equal(s.sales.length, 1);
});

test('an exact budget can win, one chip short cannot bid and keeps the turn', () => {
  for (const budget of [19, 20]) {
    const s = A.fresh();
    s.funds = [budget, 0, 0];
    A.start(s);
    assert.equal(A.act(s, 0, 'raise'), budget === 20);
    if (budget === 19) {
      assert.equal(s.events.length, 0);
      assert.equal(s.leader, null);
      assert.equal(s.turn, 0);
      A.act(s, 0, 'pass');
    }
    finishComputerTurns(s);
    assert.equal(s.funds[0], budget === 19 ? 19 : 0);
    assert.equal(s.sales[0].buyer, budget === 19 ? null : 0);
  }
});

test('each computer accepts its exact next price and passes one chip short', () => {
  for (const actor of [1, 2]) {
    for (const budget of [23, 24]) {
      const s = A.fresh();
      s.funds[1] = 0; s.funds[2] = 0; s.funds[actor] = budget;
      A.start(s);
      A.act(s, 0, 'raise');
      finishComputerTurns(s);
      if (s.phase === 'bid') A.act(s, 0, 'pass');
      finishComputerTurns(s);
      assert.equal(s.sales[0].buyer, budget === 24 ? actor : 0);
      assert.equal(s.funds[actor], budget === 24 ? 0 : 23);
    }
  }
});

test('six lots reconcile to cash and appraised value under 256 replayable bidding strategies', () => {
  const values = [52,32,44,40,52,60];
  for (let seed = 0; seed < 256; seed++) {
    let random = seed;
    const s = A.fresh();
    for (let round = 0; round < 6; round++) {
      const item = A.lots[round];
      assert.equal(item.changes.length, 3);
      assert.equal(A.valueOf(item), values[round]);
      A.start(s);
      let turns = 0;
      while (s.phase === 'bid') {
        assert.ok(++turns < 100);
        if (s.turn === 0) {
          random = (Math.imul(random, 1664525) + 1013904223) >>> 0;
          const raise = random / 0x100000000 > .19 && s.funds[0] >= A.nextPrice(s);
          assert.equal(A.act(s, 0, raise ? 'raise' : 'pass'), true);
        } else A.computer(s);
      }
      assert.equal(s.sales.length, round + 1);
      for (const [actor, balance] of s.funds.entries()) {
        const spend = s.sales.filter(r => r.buyer === actor).reduce((n, r) => n + r.price, 0);
        assert.equal(balance, A.initialFunds[actor] - spend);
        assert.ok(balance >= 0);
      }
      A.next(s);
    }
    assert.equal(s.phase, 'summary');
    const ledger = A.ledger(s);
    assert.equal(ledger.profit, s.funds[0] + ledger.value - A.initialFunds[0]);
  }
});


test('every physical clue has text in all languages and every document has one correct appraisal',()=>{
  let words;
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'text.js'),'utf8'),{BooplandI18n:{register(_,m){words=m}}});
  assert.equal(Object.keys(words).length,14);
  for(const lexicon of Object.values(words)){
    assert.deepEqual(Object.keys(lexicon).sort(),Object.keys(words.en).sort());
    for(const item of A.catalogue)for(const suffix of ['','_0','_1','_2']) assert.ok(lexicon[item.id+suffix]);
  }
  const conditions=[ [4,-8],[-4,-12],[-4,4],[-8,-12],[4,-8],[-8,4],[-4,4],[4,-8],[-8,4],[-4,-8],[-4,4],[4,-8] ];
  for(const [i,item] of A.catalogue.entries())assert.deepEqual([...item.changes.slice(1)],conditions[i]);
  for(let d=0;d<5;d++)for(let code=0;code<25;code++){
    const s=A.create(d,code);
    let matches=0;
    for(const [i,item] of s.items.entries()){
      s.index=i;
      let delta=0;
      if(d){
        const [a,b,c]=item.seals;
        const pairs=Number(a===b)+Number(a===c)+Number(b===c);
        const match=[null,a===c,pairs===1,pairs===0,pairs===0||pairs===3][d];
        matches+=Number(match);delta=match?16:-16;
        assert.equal(delta,item.origin);
      }
      const [mark,wear,repair]=item.changes;
      const appraisal=item.base+mark+wear+repair+delta;
      assert.equal(A.valueOf(item),appraisal);
      assert.equal(new Set(A.options(s)).size,3);
      assert.ok(A.options(s).includes(appraisal));
    }
    assert.equal(matches,d?3:0);
  }
});
test('actual limits stay inside the inferred bounds, all turns restore, and the hypothetical winning bid reconciles',()=>{
  let turns=0;
  for(let d=0;d<5;d++)for(let code=0;code<25;code++){
    const s=A.create(d,code);
    s.contract=code%2;
    const check=()=>{
      const copy=A.restore(JSON.parse(JSON.stringify(A.pack(s))));
      assert.deepEqual(copy,s);
      turns++;
    };
    while(s.phase!=='summary'){
      s.estimate=A.options(s)[(code+s.index)%3];
      check(); A.start(s);
      while(s.phase==='bid'){
        check();
        for(const actor of [1,2]){
          const [lo,hi]=A.range(s,actor);
          const cap=A.limit(s,actor);
          assert.ok(lo<=cap&&cap<=hi,[d,code,s.index,actor,lo,cap,hi].join(','));
        }
        if(s.turn)A.computer(s);
        else if((code+s.index)%3===0||!A.act(s,0,'raise'))A.act(s,0,'pass');
      }
      check();
      const sale=s.sales.at(-1);
      if(sale.buyer===0)assert.equal(A.winningBid(s,sale),sale.price);
      A.next(s);
    }
    check();
    for(let a=0;a<3;a++)assert.equal(s.funds[a],A.days[d].funds[a]-s.sales.reduce((sum,r)=>sum+(r.buyer===a?r.price:0),0));
  }
  console.log('Transcript checkpoints:',turns);
});
test('damaged progress cannot skip lots, falsify estimates, or exceed control bounds',()=>{
  const saved=A.pack(A.create(1,2));
  for(const input of [null,{},5,{day:-1},{day:5},{contract:2},{code:25},{code:'1'},{phase:'summary'},{moves:[[999,0,-1]]},{moves:[[null,11,-1]]},{moves:[[null,-1,-1]]},{moves:Array(7).fill([null,0,-1])}]){
    assert.equal(A.restore(input),null);
    if(input&&Object.keys(input).length)assert.equal(A.restore({...saved,...input}),null);
  }
});
test('both commission paths are feasible and every sale day admits a three-seal finish',()=>{
  let paths=0;
  function search(s){
    if(s.phase==='summary'){
      paths++;
      const r=A.ledger(s);
      return [r.bonus>0,r.badges.every(Boolean)];
    }
    s.estimate=A.valueOf(A.current(s));
    A.start(s);
    const possible=[false,false];
    for(const buy of [false,true]){
      const next={...s,active:[...s.active],funds:[...s.funds],events:[],sales:[...s.sales]};
      while(next.phase==='bid'){
        if(next.turn)A.computer(next);
        else if(!buy||!A.act(next,0,'raise'))A.act(next,0,'pass');
      }
      if(buy&&next.leader!==0)continue;
      A.next(next);
      const result=search(next);
      for(let j=0;j<2;j++)possible[j] ||= result[j];
    }
    return possible;
  }
  for(let day=0;day<5;day++)for(let code=0;code<25;code++){
    const pair=A.create(day,code),trio=A.create(day,code);
    trio.contract=1;
    const a=search(pair),b=search(trio);
    assert.ok(a[0]&&b[0]&&(a[1]||b[1]),[day,code].join(':'));
  }
  console.log('Legal buy-or-pass routes:',paths);
});
test('damaged ledger rows leave other auction days and their active session readable', () => {
  const complete = day => {
    const session = A.create(day, 13);
    for (let i=0;i<6;i++) {
      A.start(session);
      while(session.phase==='bid') {
        if(session.turn)A.computer(session);
        else A.act(session,0,'pass');
      }
      A.next(session);
    }
    assert.equal(session.phase,'summary');
    return A.pack(session);
  };
  const saved = {version:1,current:A.pack(A.create(3,5)),records:[complete(0),complete(1),complete(2)]};
  const broken = {...saved, records:[saved.records[0],null,saved.records[2]]};
  const tour = A.restoreTour(broken);
  assert.deepEqual(A.pack(tour.session),saved.current);
  assert.deepEqual(tour.records[0],saved.records[0]);
  assert.equal(tour.records[1],null);
  assert.deepEqual(tour.records[2],saved.records[2]);
  const gap = A.restoreTour({...saved,records:[...saved.records.slice(0,2),{wrong:true}]});
  assert.equal(A.restoreTour({version:1,current:A.pack(gap.session),records:gap.records}).session.day,3);
  const fallback = A.restoreTour({...broken,current:{...saved.current,code:-2}});
  assert.equal(fallback.session.day,2);
  assert.equal(fallback.session.phase,'summary');
  assert.equal(A.restoreTour({...saved,current:null,records:[saved.records[2]]}),null);
  assert.equal(A.restoreTour({...saved,current:null,records:[null]}),null);
  assert.equal(A.restoreTour({...saved,version:2}),null);
});
