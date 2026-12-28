'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const E=require('./engine.js'),D=require('./locales.js');
const rng=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
function fixture(rounds=[1,0,1,0],actor=0){const s=E.create(3);s.rounds=[...rounds];s.initial=[Math.max(1,rounds.filter(Boolean).length),Math.max(1,rounds.filter(x=>!x).length)];s.actor=actor;return s;}
test('nine progressive matches and three distinct opponents; endless scales and keeps tools',()=>{
  assert.deepEqual([1,2,3].map(n=>E.config(n,'campaign').tools),[1,2,3]);
  assert.deepEqual([1,4,7].map(n=>E.config(n,'campaign').hp),[3,4,5]);
  assert.deepEqual([1,2,3].map(n=>E.config(n,'campaign').style),[0,1,2]);
  assert.equal(E.config(1,'endless').tools,3);assert.equal(E.create(100,'endless').level,100);
  for(let i=1;i<=9;i++)assert.ok(E.restore(E.create(i)));
});
test('probability follows public counts, private peeks only change the owner’s view',()=>{
  const s=fixture([1,0,0]);assert.equal(E.view(s,0).probability,1/3);
  assert.ok(E.act(s,0,{type:'peek'}));assert.equal(E.view(s,0).probability,1);assert.equal(E.view(s,1).probability,1/3);
  assert.equal(E.view(s,1).known,null);assert.equal(E.view(s,1).opponentKnows,true);
  assert.equal('rounds' in E.view(s,1),false);assert.equal('log' in E.view(s,1),false);
  assert.ok(E.act(s,0,{type:'fire',target:1}));assert.equal(E.view(s,1).probability,0);assert.equal(s.hp[1],2);
});
test('all target, packet and actor combinations transfer the turn correctly',()=>{
  for(const actor of [0,1])for(const round of [0,1])for(const target of [0,1]){
    const s=fixture([round,1,0],actor);s.known=[round,round];s.used=true;
    assert.ok(E.act(s,actor,{type:'fire',target}));assert.equal(s.hp[target],3-round);
    assert.equal(s.actor,round===0&&target===actor?actor:1-actor);assert.equal(s.turn,2);assert.equal(s.used,false);assert.deepEqual(s.known,[null,null]);
  }
});
test('shuffle preserves counts and genuinely invalidates peeks; one tool per opening',()=>{
  const s=fixture();s.known=[1,1];const v=E.view(s,0);
  assert.ok(E.act(s,0,{type:'rotate'},()=>0));assert.notDeepEqual(s.rounds,[1,0,1,0]);
  assert.equal(E.view(s,0).live,v.live);assert.equal(E.view(s,0).blank,v.blank);assert.equal(E.view(s,0).probability,.5);
  assert.deepEqual(s.known,[null,null]);assert.equal(s.actor,0);assert.equal(s.items[0].rotate,0);
  assert.equal(E.act(s,0,{type:'peek'}),false);assert.equal(E.act(s,0,{type:'skip'}),false);
});
test('skip reveals and discards, never harms, retains turn and tool limit across refill',()=>{
  const s=fixture([1,0,1]);assert.ok(E.act(s,0,{type:'skip'}));assert.deepEqual(s.rounds,[0,1]);assert.deepEqual(s.hp,[3,3]);assert.equal(s.event.values.round,1);assert.equal(s.actor,0);assert.equal(s.used,true);
  const last=fixture([0],1);assert.ok(E.act(last,1,{type:'skip'},rng(1)));assert.equal(last.batch,2);assert.equal(last.actor,1);assert.equal(last.used,true);assert.ok(last.rounds.length>1);assert.equal(last.event.key,'skipped');
});
test('refill maintains the resolved turn, replenishes tools up to two and keeps shot feedback',()=>{
  const s=fixture([0]);s.items.forEach(b=>E.TOOLS.forEach(k=>b[k]=2));
  E.act(s,0,{type:'fire',target:0},rng(2));assert.equal(s.actor,0);assert.equal(s.batch,2);assert.equal(s.event.key,'fired');assert.ok(s.items.every(b=>Object.values(b).every(n=>n===2)));
});
test('terminal outcomes freeze the engine and do not refill',()=>{
  for(const target of [0,1]){const s=fixture([1]);s.hp[target]=1;assert.ok(E.act(s,0,{type:'fire',target}));assert.equal(s.status,target?'won':'lost');assert.equal(s.batch,1);assert.equal(s.rounds.length,0);const raw=JSON.stringify(s);assert.equal(E.act(s,s.actor,{type:'peek'}),false);assert.equal(JSON.stringify(s),raw);assert.ok(E.restore(raw));}
});
test('AI cannot distinguish hidden permutations or the opponent’s peek contents',()=>{
  for(let level=1;level<=3;level++)for(const packets of [[1,1,0,0],[0,1,0,1],[0,0,1,1]]){
    const a=fixture([1,0,1,0],1),b=fixture(packets,1);a.level=b.level=level;
    assert.deepEqual(E.view(a,1),E.view(b,1));assert.deepEqual(E.choose(E.view(a,1)),E.choose(E.view(b,1)));
    a.known[0]=a.rounds[0];b.known[0]=b.rounds[0];assert.deepEqual(E.view(a,1),E.view(b,1));assert.deepEqual(E.choose(E.view(a,1)),E.choose(E.view(b,1)));
  }
  const s=fixture([1,0],1);s.known[1]=1;assert.deepEqual(E.choose(E.view(s,1)),{type:'fire',target:0});s.rounds=[0,1];s.known[1]=0;assert.deepEqual(E.choose(E.view(s,1)),{type:'fire',target:1});
});
test('AI styles choose differently on the same public evidence',()=>{
  const v=E.view(fixture([1,1,0,0,0],1),1);v.used=true;
  assert.equal(E.choose({...v,style:0}).target,0);assert.equal(E.choose({...v,style:1}).target,1);
  assert.equal(E.choose({...v,style:2,used:false,opponentKnows:true}).type,'rotate');
});
test('two-packet peeks persist across turns and give the fox a useful legal shuffle response',()=>{
  const s=fixture([1,0,1,0]);assert.ok(E.act(s,0,{type:'peek'}));assert.equal(E.view(s,0).afterNext,0);assert.equal(E.view(s,1).afterNext,null);
  assert.ok(E.act(s,0,{type:'fire',target:1}));assert.equal(s.actor,1);assert.equal(E.view(s,0).known,0);assert.equal(E.view(s,0).afterNext,null);assert.equal(E.view(s,1).known,null);
  assert.equal(E.view(s,1).opponentKnows,true);assert.deepEqual(E.choose(E.view(s,1)),{type:'rotate'});
  E.act(s,1,{type:'rotate'},rng(6));assert.equal(E.view(s,0).known,null);assert.equal(E.view(s,1).opponentKnows,false);assert.equal(E.view(s,0).probability,1/3);
  const q=fixture([0,1,0]);E.act(q,0,{type:'peek'});E.act(q,0,{type:'fire',target:0});assert.equal(q.actor,0);assert.equal(E.view(q,0).probability,1);assert.ok(E.restore(q));
});
test('900 complete legal simulations preserve valid saves and terminate',()=>{
  for(let seed=1;seed<=900;seed++){const r=rng(seed),s=E.create(1+seed%9,seed%2?'campaign':'endless',r);let actions=0;
    while(s.status==='playing'&&actions++<500){const actor=s.actor,decision=E.choose(E.view(s,actor),r);assert.ok(E.act(s,actor,decision,r),'AI offered an illegal action');assert.ok(E.restore(s),'save invariant failed');}
    assert.notEqual(s.status,'playing','match failed to terminate');
  }
});
test('corrupt, inconsistent and unavailable save inputs fail safely',()=>{
  assert.equal(E.restore('{oops'),null);assert.equal(E.restore(null),null);assert.equal(E.restore({}),null);
  for(const mutate of [s=>s.hp[0]=-1,s=>s.rounds=[2],s=>s.known=[2,null],s=>s.actor=4,s=>s.items[0].peek=999,s=>s.status='won',s=>s.turn=Infinity,s=>s.log[0].values={actor:'<script>'},s=>s.level=10,s=>s.rounds=[]]){const s=fixture();mutate(s);assert.equal(E.restore(s),null);}
  const s=fixture();E.act(s,0,{type:'peek'});assert.deepEqual(E.restore(JSON.stringify(s)),s);
});
test('all fourteen dictionaries, local asset paths and integration catalog are complete',()=>{
  assert.equal(Object.keys(D).length,14);const keys=Object.keys(D.en).sort();
  for(const [lang,d] of Object.entries(D)){assert.deepEqual(Object.keys(d).sort(),keys,lang);for(const k of keys){assert.ok(d[k].length>0,lang+':'+k);assert.deepEqual((d[k].match(/\{\w+\}/g)||[]).sort(),(D.en[k].match(/\{\w+\}/g)||[]).sort(),lang+':'+k);}assert.ok(d.guide6.length>40);}
  const fs=require('node:fs'),path=require('node:path'),html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
  for(const m of html.matchAll(/(?:src|href)="([^"]+)"/g))assert.ok(fs.existsSync(path.resolve(__dirname,m[1].split(/[?#]/, 1)[0])),'Missing local file: '+m[1]);
  const entry=JSON.parse(fs.readFileSync(path.join(__dirname,'catalog-entry.json'),'utf8'));assert.equal(entry.category,'策略');assert.equal(Object.keys(entry.locales).length,13);assert.equal(entry.compositeScore,undefined);assert.ok(fs.existsSync(path.resolve(__dirname,'../..',entry.cover)));
});

test('expert mode allows exactly two tools per shot even after reloading',()=>{
  const random=rng(321);
  let s=E.create(1,'campaign',random,true);
  assert.ok(E.act(s,0,{type:'peek'},random));
  const second=s.ahead[0];
  s=E.restore(s);
  assert.ok(E.act(s,0,{type:'skip'},random));
  assert.equal(s.known[0],second);
  assert.ok(!E.act(s,0,{type:'rotate'},random));
  assert.ok(E.act(s,0,{type:'fire',target:1},random));
  assert.equal(s.spent,0);
  assert.ok(E.act(s,1,{type:'rotate'},random));
  assert.ok(E.act(s,1,{type:'peek'},random));
  assert.equal(E.restore({...s,spent:3}),null);
});
