const test = require('node:test'), assert = require('node:assert/strict');
const E = require('./engine'), S = require('./strategy'), P = require('./practice');

test('all 52 cards, every partition of 26 and invalid counts',()=>{
  const deck = E.create(0).hands.flat();
  for (const c of deck) assert.equal(E.points(c),c==='S12'?13:c.startsWith('H')?1:0);
  assert.equal(deck.reduce((n,c)=>n+E.points(c),0),26);
  for(let a=0;a<=26;a++)for(let b=0;b<=26-a;b++)for(let c=0;c<=26-a-b;c++) {
    const raw=[a,b,c,26-a-b-c];
    const m=raw.indexOf(26), r=E.scoreRound(raw);
    assert.equal(r.moon,m);
    assert.deepEqual(r.delta,m<0?raw:raw.map((n,i)=>i===m?0:26));
  }
  for(const raw of [[1,2,23],[0,0,-1,27],[25,0,0,0],[0,1,0,26],[0,1.5,0,24.5]])assert.throws(()=>E.scoreRound(raw));
});
test('exactly 100 after moon, shared first place and only one scoring event',()=>{
  const s=P.puzzle(3,['H9','C10','H5']);
  s.totals=[30,4,74,56];
  while(s.phase==='play')E.play(s,s.turn,E.legalCards(s)[0]);
  E.collect(s);
  assert.equal(s.phase,'matchEnd');
  assert.deepEqual(s.totals,[30,30,100,82]);
  assert.deepEqual(s.winners,[0,1]);
  assert.throws(()=>E.collect(s));
});
test('all three strategies and coach cannot inspect private cards, seeds or pass history',()=>{
  for(let seed=0;seed<16;seed++) {
    const state=E.create(seed);
    const snap={version:1,seed,actions:[]};
    while(state.phase!=='matchEnd'){
      let action;
      if(state.phase==='pass')action=S.action(state,S.planPass(state.hands[0]),seed%3);
      else if(state.phase==='roundEnd') action={type:'next'};
      else if(state.phase==='collect')action={type:'collect'};
      else {
        const {turn,broken,trick,completed,phase,roundPoints}=state;
        const publicView={turn,broken,trick,completed,phase,roundPoints,
          hands:new Proxy(state.hands,{get(a,key){assert.equal(String(turn),key);return a[key]}})};
        const legal=E.legalCards(state);
        const choices=[0,1,2].map(level=>S.bot(publicView,level));
        choices.push(S.advise(publicView,turn,true).card);
        for(const card of choices)assert.ok(legal.includes(card));
        action={type:'play',player:turn,card:choices[(seed+turn)%3]};
      }
      E.apply(state,action);snap.actions.push(action);
    }
    assert.deepEqual(E.restore(snap),state);
    const invalid=structuredClone(snap);invalid.actions[0].others[1]=invalid.actions[0].others[0];
    assert.throws(()=>E.restore(invalid));
  }
});
test('six deterministic deals are winnable and every step reloads',()=>{
  for(const [i,q] of P.season.entries()){
    const snapshot={version:1,seed:q.seed,actions:[]};
    const s=E.restore(snapshot,q.offset);
    while(!s.result) {
      let a;
      if (s.phase==='pass') a=S.action(s,S.planPass(s.hands[0],i===5),q.level);
      else if (s.phase==='play')a={type:'play',player:s.turn,card:s.turn?S.bot(s,q.level):S.advise(s,0,i===5).card};
      else a={type:'collect'};
      E.apply(s,a);snapshot.actions.push(a);assert.deepEqual(s,E.restore(snapshot,q.offset));
    }
    assert(q.test(s));
    console.log('season',i+1,q.seed,s.result.raw,s.result.delta);
  }
});
test('enumerate every lesson branch and prove at least one win and one loss',()=>{
  for (const [index,q] of P.lessons.entries()) {
    const seen=[];
    function explore(moves) {
      const s=P.puzzle(index,moves);
      const line=P.solve(index,s);
      if(line)assert(q.test(P.puzzle(index,moves.concat(line))));
      if(s.result)seen.push([moves,q.test(s),s.result.delta[0]]);
      else for(const c of E.legalCards(s))explore([...moves,c]);
    }
    explore([]);
    assert(seen.some(row=>row[1])&&seen.some(row=>!row[1]));
    console.log('lesson',index+1,JSON.stringify(seen));
  }
});
test('review compares legal alternatives before changing leader and never changes history',()=>{
  const s=P.puzzle(0,['D5','D13']), before=structuredClone(s);
  assert.deepEqual(P.alternatives(s.completed,11,[]),[
    {card:'D5',winner:3,points:1},{card:'D13',winner:0,points:1}
  ]);
  const ongoing=P.puzzle(0,['D5']);
  assert.deepEqual(P.alternatives(ongoing.completed,11,ongoing.hands[0]),P.alternatives(s.completed,11,[]));
  assert.deepEqual(s,before);
  const first=s.completed.findIndex(t=>!t.plays[0].player);
  if(first>=0)assert.deepEqual(P.alternatives(s.completed,first,[]),[]);
});
test('public void and live card notes update with the trick',()=>{
  const s=P.puzzle(1);
  const {voids,seen,live}=S.readTable(s.completed,s.trick);
  assert.equal(seen.size,41); assert.equal(live.flat().length,11);
  for (let i=0;i<4;i++) for (const suit of voids[i])assert(!s.hands[i].some(c=>E.suit(c)===suit));
  assert.deepEqual(E.sort(live.flat()),E.sort(s.hands.flat()));
});
