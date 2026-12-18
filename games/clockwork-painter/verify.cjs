'use strict';
const assert=require('node:assert/strict');
const {levels,simulate,blank,daily,MAX,BUDGET,pairs}=require('./engine');
const signatures=new Map();
let total=0,alternatives=0;
function verify(l){
  const r=simulate(l,l.src);
  assert.equal(r.ok,true,l.src);
  assert.equal(r.ink.size,l.target.size);
  assert.ok(l.src.length<=MAX);
  assert.ok(r.trace.length<=BUDGET+1);
  assert.ok(r.trace.length>1);
  assert.ok(!simulate(l,l.seed).ok);
  assert.ok(!simulate(l,'').ok);
  assert.ok(simulate(l,'LR'+l.src).ok);
  assert.ok(!simulate(l,'9F]9F]').ok);
  if(l.src.includes('?')){
    assert.ok(r.trace.some(f=>f.pass===true));
  }
  if(l.duo)for(const n of [0,1])assert.ok(r.trace.some(f=>f.active===n&&f.stroke));
  total+=r.trace.length-1;
}
for(const [n,l] of levels.entries()){
  verify(l);
  if(!l.src.includes('M')){
    const flat=simulate(l,l.src).trace.slice(1)
      .map(f=>l.src[f.idx]).filter(c=>'FLRUDabcS'.includes(c)).join('');
    if(flat!==l.src&&flat.length<=MAX){
      assert.equal(simulate(l,flat).ok,true,'unrolled '+(n+1));
      alternatives++;
    }
  }
  let signature=[...l.target.values()].map(e=>e.id+e.c).sort().join('|');
  assert.ok(!signatures.has(signature),'duplicate: '+(n+1)+' and '+signatures.get(signature));
  signatures.set(signature,n+1);
}
for(let day=0;day<365;day++){
  let key=new Date(Date.UTC(2026,0,1+day)).toISOString().slice(0,10);
  verify(daily(key));
  assert.deepEqual(daily(key),daily(key));
}
const run=s=>simulate(blank(),s);
assert.equal(run('9999LR]]]]').reason,'budget');
assert.equal(run('999999999]]]]]]]]]').reason,'budget');
assert.equal(run('9F]').reason,'edge');
assert.equal(run('FUFDF').ink.size,2);
assert.equal(run('FRRbF').ink.size,1);
assert.equal([...run('FRRbF').ink.values()][0].c,'b');
assert.equal(run('3F]').ink.size,3);
assert.equal(run('MFLF]').ink.size,3);
assert.equal(run('FF?b]F').trace.at(-1).bots[0].c,'b');
assert.equal(run('F?b]F').trace.at(-1).bots[0].c,'a');
assert.equal(run('SFSF').ink.size,2);
for(const invalid of ['9F','F]','A','F'.repeat(MAX+1),null,{}])assert.equal(pairs(invalid),null);
assert.ok(simulate(levels[0],'FRFRFRF').ok);
assert.ok(simulate(levels[11],'FFRFFRFFRFF').ok);
assert.equal(simulate(levels[0],'bFRFRFRF').reason,'color');
assert.equal(simulate(levels[0],'F').reason,'missing');
assert.equal(simulate(levels[0],'FF').reason,'extra');
console.log({levels:levels.length,signatures:signatures.size,daily:365,steps:total,alternatives});
