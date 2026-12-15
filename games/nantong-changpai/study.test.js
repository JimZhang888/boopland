'use strict';
const test=require('node:test'), assert=require('node:assert/strict');
const E=require('./engine'), S=require('./study');
test('lessons and all exercises use real sets and every winning discard is accepted',()=>{
  assert.equal(S.lessons.length,6);
  const keys=[[29],[3],[28],[19,20],[28],[6,7,26],[29],[0],[29],[19,20,28],[1],[19,20]];
  for(const [i,p] of S.problems.entries()) {
    const v=p.v;
    const all=[...v.hand,...v.melds.flatMap(m=>m.tiles),...v.indicators,...p.discards];
    assert.equal(new Set(all).size,all.length);
    assert.equal(v.hand.length+E.groups(v)*3,23);
    assert.deepEqual(v.known,E.counts(all));
    const rows=S.analyze(v);
    // Independent enumeration of all discard / replacement pairs.
    for(const r of rows) {
      const hand=v.hand.filter(u=>u!==r.uid);
      let live=0, peak=0;
      for(let u=0;u<120;u++) if(!all.includes(u)) {
        const score=E.winningScore({hand:hand.concat(u),melds:v.melds},v.indicators,{card:E.type(u)});
        if(score) {live++;peak=Math.max(peak,score.total);}
      }
      assert.equal(r.peak,peak);
      if(r.d===0) assert.equal(r.live,live);
    }
    assert.deepEqual(S.solve(p).map(x=>x.card).sort((a,b)=>a-b),keys[i]);
    assert.ok(S.solve(p)[0].live>0);
    console.log('puzzle',i+1,p.goal,keys[i],S.solve(p)[0].live,S.solve(p)[0].peak);
  }
});
test('public strategy responds to outcomes and has no hidden hand or draw access',()=>{
  assert.equal(S.pace([[10,-10,0]]),'sharp');
  assert.equal(S.pace([[10,0,-10],[-20,10,10]]),'steady');
  assert.equal(S.pace([[10,0,-10],[-20,10,10],[-30,20,10]]),'gentle');
  let changed=0;
  for(let seed=0;seed<40;seed++) {
    const s=E.create(seed,2);
    for(let i=0;i<3;i++) E.act(s,{kind:'pass'});
    const v=S.publicView(s,2); s.deck.reverse(); s.players[0].hand.reverse(); s.players[1].hand.reverse();
    assert.deepEqual(v,S.publicView(s,2));assert.ok(!v.players&&!v.deck);
    if(S.policy(v,2,'sharp').uid!==S.policy(v,2,'gentle').uid) changed++;
  }
  assert.ok(changed>0);console.log('differing sharp / gentle opening choices',changed,'of 40');
});
test('v1 structural checks reject invalid cards, melds, phase, reactions, totals',()=>{
  const s=E.create(87);
  assert.ok(E.valid(s));
  for(const change of [
    x=>x.deck[2]=x.deck[1],x=>x.players[0].hand.push(x.deck.pop()),x=>x.players[0].score=NaN,
    x=>x.players[0].melds.push({kind:'dragon',card:99,tiles:[]}),x=>x.phase='reaction',
    x=>x.phase='over',x=>x.players[1].initial=[93],x=>x.current=2,x=>x.event=null
  ]) {
    const x=structuredClone(s);change(x);assert.equal(E.valid(x),false);
  }
  while(s.phase!=='over') {
    if(s.phase==='reaction') {const x=structuredClone(s);x.reaction.tile=500;assert.equal(E.valid(x),false);}
    E.act(s,E.decide(E.view(s,s.current)));
  }
  assert.ok(E.valid(s));s.result.deltas[0]++;assert.equal(E.valid(s),false);
});
test('adaptive matches at all paces survive v1 round-trips, conserve all 120 cards and settle pairwise',()=>{
  const modes=['gentle','steady','sharp'];
  for(const mode of modes) {
    let scores=[0,0,0], events={},winners=[0,0,0,0],steps=0;
    for(let seed=1;seed<=60;seed++) {
      const s=E.create(seed,seed%3,scores,seed);let n=0;
      while(s.phase!=='over' && ++n<600) {
        assert.ok(E.valid(JSON.parse(JSON.stringify(s))),JSON.stringify([seed,n,s.phase]));
        const a=S.policy(S.publicView(s,s.current),s.current,mode);events[a.kind]=(events[a.kind]||0)+1;
        assert.ok(E.act(s,a));steps++;
      }
      assert.equal(s.phase,'over');assert.ok(E.valid(JSON.parse(JSON.stringify(s))));
      const r=s.result;winners[r.winner??3]++;
      const values=s.players.map((p,i)=>r.winner==null?0:i===r.winner?E.winningScore(p,s.indicators,r.info).total:Math.ceil(E.baseScore(p,s.indicators).total/10)*10);
      for (let i=0;i<3;i++) {
        const delta=2*values[i]-values[(i+1)%3]-values[(i+2)%3];
        assert.equal(r.deltas[i],delta);assert.equal(s.players[i].score,scores[i]+delta);
      }
      scores=s.players.map(p=>p.score);assert.equal(scores.reduce((a,b)=>a+b),0);
    }
    console.log({mode,winners,events,scores,steps});
  }
});
