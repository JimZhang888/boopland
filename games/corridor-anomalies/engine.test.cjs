'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const E=require('./engine.js');
const S=require('./scene.js');
const locales=require('./locales.js');

// The observer reads the scene model, never the hidden current identifier.
function observe(state){
  const view=E.view(state),baseline=E.scene(view.chapter);
  return Object.keys(baseline).some(k=>view.scene[k]!==baseline[k])?'back':'forward';
}
function finishChapter(state,wrongAt=-1){
  if(state.phase==='baseline')state=E.step(state,'begin');
  let loops=0;
  while(state.phase==='decision'){
    const answer=observe(state),choice=loops===wrongAt?(answer==='back'?'forward':'back'):answer;
    state=E.step(state,choice);loops++;
    state=E.step(state,'next');
    assert.ok(loops<100,'chapter must remain solvable');
  }
  return state;
}

test('four original chapters each have eight unique scene mutations',()=>{
  assert.equal(E.ANOMALIES.length,32);assert.equal(new Set(E.ANOMALIES.map(a=>a.id)).size,32);
  for(let c=0;c<4;c++)assert.equal(E.ANOMALIES.filter(a=>a.chapter===c).length,8);
});
for(const a of E.ANOMALIES)test('visible mutation: '+a.id+' / '+a.feature,()=>{
  const normal=E.scene(a.chapter),changed=E.scene(a.chapter,a.id);
  assert.deepEqual(Object.keys(normal).filter(k=>normal[k]!==changed[k]),[a.feature]);
  const before=S.render(normal),after=S.render(changed);
  assert.notEqual(after,before);
  assert.ok(after.length>3000,'a real illustrated scene is required');
  assert.ok(!after.includes(a.id),'no answer marker in scene markup');
  assert.ok(!after.includes('undefined')&&!after.includes('NaN'));
  assert.deepEqual(E.scene(a.chapter),normal,'baseline is not mutated');
});
test('normal corridors have no enabled anomalies or feedback leakage',()=>{
  for(let c=0;c<4;c++)assert.ok(Object.entries(E.scene(c)).every(([k,v])=>k==='chapter'||v===false));
  const state=E.step(E.create(392),'begin'),v=E.view(state);
  assert.equal(v.feedback,null);assert.equal(v.current,undefined);assert.equal(v.anomaly,undefined);
  assert.equal(v.journal.length,0);
});
test('each initial chapter deck has every anomaly and exactly eight clean scenes',()=>{
  let state=E.create(31415);
  for(let c=0;c<4;c++){
    state=E.step(state,'begin');const seen=[];
    for(let i=0;i<20;i++){if(i<16)seen.push(state.current);state=E.step(state,observe(state));state=E.step(state,'next');}
    assert.equal(seen.filter(x=>x===null).length,8);
    assert.deepEqual(seen.filter(Boolean).sort(),E.ANOMALIES.filter(a=>a.chapter===c).map(a=>a.id).sort());
  }
  assert.equal(state.phase,'victory');
});
test('visual observer completes 40 seeded full games through real decisions',()=>{
  for(let seed=0;seed<40;seed++){
    let state=E.create(seed);
    for(let chapter=0;chapter<4;chapter++){
      assert.equal(state.chapter,chapter);assert.equal(E.view(state).unlocked,chapter+1);
      state=finishChapter(state);
      assert.equal(state.completed.length,chapter+1);
    }
    assert.equal(state.phase,'victory');assert.equal(state.totalRounds,80);
    assert.equal(state.journal.length,32);assert.equal(state.mistakes,0);
    assert.equal(E.expected(state),null);assert.throws(()=>E.step(state,'forward'));
  }
});
test('both correct actions exactly match visual differences across 100 seeds',()=>{
  for(let seed=100;seed<200;seed++){
    let state=E.step(E.create(seed),'begin');
    for(let i=0;i<12;i++){
      assert.equal(E.expected(state),observe(state));
      const wrong=observe(state)==='back'?'forward':'back';
      assert.equal(E.step(state,wrong).last.correct,false);
      state=E.step(state,observe(state));assert.equal(state.last.correct,true);
      if(i<11)state=E.step(state,'next');
    }
  }
});
test('wrong decisions reset streak, retain earned correct totals and do not unlock early',()=>{
  let state=E.step(E.create(1729),'begin');
  for(let i=0;i<5;i++){state=E.step(state,observe(state));state=E.step(state,'next');}
  assert.equal(state.streak,5);assert.equal(state.correct,5);
  state=E.step(state,observe(state)==='back'?'forward':'back');
  assert.equal(state.streak,0);assert.equal(state.correct,5);assert.equal(state.mistakes,1);
  assert.equal(state.last.cleared,false);assert.equal(E.view(state).unlocked,1);
  state=E.step(state,'next');
  for(let i=0;i<14;i++){state=E.step(state,observe(state));assert.equal(state.last.cleared,false);state=E.step(state,'next');}
  assert.equal(state.correct,19);assert.equal(state.streak,14);
  state=E.step(state,observe(state));assert.equal(state.last.cleared,true);
  state=E.step(state,'next');assert.equal(state.chapter,1);assert.equal(state.phase,'baseline');
});
test('twenty correct alone is insufficient without the ending streak',()=>{
  let state=E.step(E.create(42),'begin');
  for(let i=0;i<19;i++){state=E.step(state,observe(state));state=E.step(state,'next');}
  state=E.step(state,observe(state)==='back'?'forward':'back');state=E.step(state,'next');
  state=E.step(state,observe(state));assert.equal(state.correct,20);assert.equal(state.streak,1);assert.equal(state.last.cleared,false);
  state=E.step(state,'next');
  for(let i=0;i<5;i++){state=E.step(state,observe(state));if(i<4){assert.equal(state.last.cleared,false);state=E.step(state,'next');}}
  assert.equal(state.last.cleared,true);assert.equal(state.streak,6);
});
test('error-heavy multi-round game still completes and covers all journal entries',()=>{
  let state=E.create(872);let turn=0;
  while(state.phase!=='victory'){
    if(state.phase==='baseline')state=E.step(state,'begin');
    else if(state.phase==='feedback')state=E.step(state,'next');
    else {turn++;let choice=observe(state);if(turn%17===5)choice=choice==='back'?'forward':'back';state=E.step(state,choice);}
    assert.ok(turn<200);
  }
  assert.ok(state.mistakes>0);assert.ok(state.totalRounds>80);assert.equal(state.journal.length,32);
});
test('journal records resolved anomalies once, including mistakes, never clean scenes',()=>{
  let state=E.step(E.create(1),'begin');
  for(let i=0;i<30;i++){
    const before=new Set(state.journal),current=state.current;
    state=E.step(state,observe(state)==='back'?'forward':'back');
    if(current)before.add(current);
    assert.deepEqual(new Set(state.journal),before);assert.equal(state.journal.length,before.size);
    state=E.step(state,'next');
  }
  assert.equal(state.journal.length,8);assert.equal(state.chapter,0);assert.equal(state.streak,0);
});
test('every phase and checkpoint restores exactly by deterministic replay',()=>{
  let state=E.create(0xffffffff);
  while(state.phase!=='victory'){
    const restored=E.restore(E.save(state));assert.equal(restored.corrupt,false);assert.deepEqual(restored.state,state);
    if(state.phase==='baseline')state=E.step(state,'begin');
    else if(state.phase==='feedback')state=E.step(state,'next');
    else state=E.step(state,observe(state));
  }
  assert.deepEqual(E.restore(E.save(state)).state,state);
});
test('restoring an unresolved loop does not leak an earlier result or create a journal entry',()=>{
  let state=E.step(E.create(8),'begin');state=E.step(state,observe(state));state=E.step(state,'next');
  const view=E.view(E.restore(E.save(state)).state);
  assert.equal(view.feedback,null);assert.deepEqual(view.scene,E.view(state).scene);assert.deepEqual(view.journal,state.journal);
});
test('invalid, oversized, unsupported and impossible save histories recover safely',()=>{
  const corrupt=['{','null','[]','{}',JSON.stringify({version:1,seed:-1,actions:[]}),JSON.stringify({version:4,seed:1,actions:[]}),JSON.stringify({version:1,seed:1.4,actions:[]}),JSON.stringify({version:1,seed:1,actions:['back']}),JSON.stringify({version:1,seed:1,actions:['begin','begin']}),JSON.stringify({version:1,seed:1,actions:['<script>']}),JSON.stringify({version:1,seed:1,actions:Array(4097).fill('next')})];
  for(const raw of corrupt){const result=E.restore(raw,73);assert.equal(result.corrupt,true);assert.deepEqual(result.state,E.create(73));}
  assert.equal(E.restore(null,4).corrupt,false);
});
test('restarts clear progress and equal seeds give exactly reproducible routes',()=>{
  const complete=finishChapter(E.create(9)),fresh=E.create(9);assert.ok(complete.completed.length);
  assert.equal(fresh.chapter,0);assert.equal(fresh.journal.length,0);assert.equal(fresh.streak,0);
  assert.deepEqual(finishChapter(E.create(9)),finishChapter(fresh));
  assert.notDeepEqual(E.step(E.create(1),'begin').deck,E.step(E.create(2),'begin').deck);
});
test('invalid actions and cross-chapter anomaly models are rejected immutably',()=>{
  const state=E.create(1),snapshot=JSON.stringify(state);
  for(const action of ['forward','back','next','victory',null])assert.throws(()=>E.step(state,action));
  assert.equal(JSON.stringify(state),snapshot);assert.throws(()=>E.scene(0,'glass-1'));assert.throws(()=>E.scene(-1));
});
test('all fourteen complete dictionaries include all 32 truthful anomaly descriptions',()=>{
  const keys=Object.keys(locales.en).sort();
  assert.equal(Object.keys(locales).length,14);
  for(const [language,dict] of Object.entries(locales)){
    assert.deepEqual(Object.keys(dict).sort(),keys,language);
    for(const [key,value] of Object.entries(dict)){
      assert.equal(typeof value,'string');assert.ok(value.trim());
      if(language!=='zh-CN'&&language!=='zh-TW'&&language!=='ja')assert.ok(!/[\u3400-\u9fff]/u.test(value),language+' '+key);
      assert.deepEqual((value.match(/\{\w+\}/g)||[]).sort(),(locales.en[key].match(/\{\w+\}/g)||[]).sort());
    }
    for(let i=0;i<32;i++)assert.ok(dict['a'+i].length>4);
  }
});

const P=require('./patrol.js');
test('Beyond 4096 classic actions the old replay is still playable',()=>{
  let s=E.step(E.create(72),'begin');
  for(let i=0;i<2100;i++)s=E.step(E.step(s,observe(s)==='forward'?'back':'forward'),'next');
  assert.equal(s.mistakes,2100);
  assert.deepEqual(E.restore(E.save(s)).state,s);
  assert.equal(finishChapter(s).chapter,1);
});
test('72 motifs, 40 reversible pairs, each has a real difference at three times of day',()=>{
  assert.equal(P.all.length,72);
  assert.equal(new Set(P.all.map(a=>a.id)).size,72);
  for(const [index,a] of P.all.entries()){
    for(const dict of Object.values(locales))assert.ok(dict['a'+index].trim());
    for(const period of [0,1,2])for(const mask of [0,4095]){
      const c={chapter:a.chapter,mask,period,ids:[a.id]};
      const base=P.model(c,true),actual=P.model(c);
      assert.deepEqual(Object.keys(base).filter(k=>base[k]!==actual[k]),[a.feature]);
      assert.notEqual(S.render(base),S.render(actual));
      assert.doesNotMatch(S.render(actual),/undefined|NaN/);
      if(index>=32)assert.equal(actual[a.feature],mask===0);
    }
  }
});
test('3,000 consecutive routes: all six stops, balanced periods, 0/1/2, all choices and full solves',()=>{
  const seen=new Set();let rounds=0;
  for(let seed=0;seed<3000;seed++){
    let s=P.create(seed);
    assert.deepEqual(s.route,P.create(seed).route);
    assert.equal(new Set(s.route.map(r=>r.chapter)).size,6);
    for(const p of [0,1,2])assert.equal(s.route.filter(r=>r.period===p).length,2);
    for(const stop of s.route){
      const deck=stop.rows.flat();
      assert.equal(new Set(deck).size,deck.length);
      assert.ok(stop.rows.some(row=>!row.length));
      assert.ok(stop.rows.some(row=>row.length===2));
      for(const id of deck)seen.add(id);
      s=P.step(s,'begin');
      for(const ids of stop.rows){
        const c=P.card(s),base=P.model(c,true),actual=P.model(c);
        const delta=Object.keys(base).filter(k=>base[k]!==actual[k]);
        assert.equal(ids.length,delta.length);
        for(const choice of P.answers)assert.equal(P.step(s,choice).last.correct,choice===P.answers[delta.length]);
        s=P.step(P.step(s,P.answers[delta.length]),'next');rounds++;
      }
    }
    assert.equal(s.phase,'victory');assert.equal(s.mistakes,0);
    assert.throws(()=>P.step(s,'begin'));
    if(seed%3===2){assert.equal(seen.size,72);seen.clear();}
  }
  console.log('Full patrol decisions checked',rounds);
});
test('All patrol checkpoints restore independently, damaged patrols do not execute arbitrary data',()=>{
  const f=P.read(null);f.run=P.create(999999);f.active=true;
  const check=()=>assert.deepEqual(P.read(P.save(f)),f);
  check();
  while(f.run.phase!=='victory'){
    const s=f.run;
    f.run=P.step(s,s.phase==='baseline'?'begin':s.phase==='feedback'?'next':'forward');
    if(f.run.phase==='feedback'&&!f.run.last.correct)f.errors.push({...P.card(f.run),choice:'forward'});
    check();
  }
  assert.throws(()=>P.create(-1));assert.throws(()=>P.create(1000000));
  for(const item of [{run:{seed:1,actions:['pair']}},{errors:[{ids:['__proto__']}]},{notes:{'stars-1':{}}},{best:{x:88}}])
    assert.equal(P.read(JSON.stringify({...JSON.parse(P.save(f)),...item})).corrupt,true);
});
