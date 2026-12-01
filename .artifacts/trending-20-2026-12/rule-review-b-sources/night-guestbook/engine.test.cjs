'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('./engine.js');
const locales = require('./locales.js');
const {malformedSaves,legacySave,legacyExpected}=require('./save-fixtures.cjs');

function act(state, command) { const r=E.act(state,command); assert.equal(r.ok,true,JSON.stringify(command)+': '+r.error); return r; }

// This solver reads only publicGuest. It does not read human/fault, call proof,
// edit the state, or inject a win. It pays for each needed verification.
function investigate(state) {
  const real=[];
  for(let i=0;i<5;i++) {
    let g=E.publicGuest(state,i);
    if(g.seal!==g.expected.seal || g.trace!==g.expected.trace) continue;
    const method=g.kind==='neighbor'?'ask':'register';
    if(state.checks<E.COSTS[method]) act(state,{type:'oil'});
    act(state,{type:'inspect',index:i,method});
    g=E.publicGuest(state,i);
    if(g.kind==='neighbor' ? g.word===g.expected.word : g.ticket===g.serial) real.push({index:i,role:g.role});
  }
  return real;
}
function choose(real,n) {
  const rank={woodworker:6,baker:5,gardener:3,lamplighter:2,weaver:1,scribe:1};
  return real.sort((a,b)=>rank[b.role]-rank[a.role]).slice(0,n).map(g=>g.index);
}
function play(seed,limit=3,plan='balanced',onNight) {
  let state=E.create(seed);
  for(let n=0;n<10 && state.phase!=='ended';n++) {
    if(state.phase==='review')act(state,{type:'next'});
    act(state,{type:'start',plan});
    const real=investigate(state), admitted=choose(real,Math.min(limit,state.beds));
    for(let i=0;i<5;i++)act(state,{type:'decide',index:i,choice:admitted.includes(i)?'admit':'leave'});
    act(state,{type:'settle'});
    if(onNight)state=onNight(state);
  }
  return state;
}

test('seeded roster: ten nights, fifty distinct visitors, all clue faults agree with identity',()=>{
  for(const seed of [0,1,11,12345,0xffffffff]) {
    const ids=new Set(), combinations=new Set(), outfits=new Set();
    for(let night=1;night<=10;night++) {
      const roster=E.makeNight(seed,night);
      assert.deepEqual(roster,E.makeNight(seed,night));
      assert.equal(roster.length,5);
      assert.equal(roster.filter(g=>g.kind==='traveler').length,2);
      assert.equal(roster.filter(g=>g.human).length,night%2===0?4:3);
      for(const g of roster) {
        ids.add(g.id); combinations.add([g.kind,g.route,g.role,g.ticket,g.word,g.seal,g.trace].join('|'));
        outfits.add([g.style.coat,g.style.hat,g.style.hair].join('|'));
        const proof=E.proof({seed,night},g), wrong=proof.filter(f=>!f.matches);
        assert.equal(wrong.length,g.human?0:1);
        assert.equal(wrong[0]?.key||null,g.fault);
      }
    }
    assert.equal(ids.size,50);assert.equal(combinations.size,50);assert.equal(outfits.size,50);
  }
  assert.notDeepEqual(E.makeNight(1,1),E.makeNight(2,1));
});

test('private identity and unpaid answers never appear in the public guest',()=>{
  const s=E.create(55), g=E.publicGuest(s,0);
  assert.equal('human' in g,false);assert.equal('fault' in g,false);assert.equal(g.word,null);assert.equal(g.serial,null);
  act(s,{type:'start',plan:'balanced'});
  act(s,{type:'inspect',index:0,method:'ask'});
  assert.notEqual(E.publicGuest(s,0).word,null);assert.equal(E.publicGuest(s,0).serial,null);
});

test('each visitor can be deduced from public clues within the balanced budget',()=>{
  for(let seed=0;seed<150;seed++) {
    const s=E.create(seed);act(s,{type:'start',plan:'balanced'});
    const real=investigate(s).map(g=>g.index);
    assert.deepEqual(real,s.guests.map((g,i)=>g.human?i:-1).filter(i=>i>=0));
    assert.ok(s.checks>=0);assert.equal(s.borrowed,false);
  }
});

test('paid checks are budgeted, repeated checks free, invalid requests do not mutate',()=>{
  const s=E.create(11);act(s,{type:'start',plan:'cots'});
  act(s,{type:'inspect',index:0,method:'register'});assert.equal(s.checks,4);
  const snapshot=E.serialize(s);assert.equal(act(s,{type:'inspect',index:0,method:'register'}).changed,false);assert.equal(E.serialize(s),snapshot);
  act(s,{type:'inspect',index:1,method:'register'});act(s,{type:'inspect',index:2,method:'register'});assert.equal(s.checks,0);
  const empty=E.serialize(s);assert.equal(E.act(s,{type:'inspect',index:3,method:'ask'}).error,'budget');assert.equal(E.serialize(s),empty);
  assert.equal(E.act(s,{type:'inspect',index:9,method:'ask'}).ok,false);
  assert.equal(E.act(s,{type:'inspect',index:0,method:'__proto__'}).ok,false);
  assert.equal(E.act(s,{type:'start',plan:'__proto__'}).ok,false);
  act(s,{type:'oil'});assert.equal(s.warmth,7);assert.equal(s.checks,3);
  assert.equal(E.act(s,{type:'oil'}).ok,false);assert.equal(s.warmth,7);
});

test('beds are finite; duplicate admissions and settlements are idempotent',()=>{
  const s=E.create(2);act(s,{type:'start',plan:'study'});
  act(s,{type:'decide',index:0,choice:'admit'});const snapshot=E.serialize(s);
  assert.equal(act(s,{type:'decide',index:0,choice:'admit'}).changed,false);assert.equal(E.serialize(s),snapshot);assert.equal(s.used,1);
  assert.equal(E.act(s,{type:'decide',index:0,choice:'leave'}).ok,false);
  assert.equal(E.act(s,{type:'inspect',index:0,method:'ask'}).error,'decided');
  act(s,{type:'decide',index:1,choice:'admit'});assert.equal(s.used,2);
  assert.equal(E.act(s,{type:'decide',index:2,choice:'admit'}).error,'beds');
  assert.equal(E.act(s,{type:'settle'}).error,'unfinished');
  for(let i=2;i<5;i++)act(s,{type:'decide',index:i,choice:'leave'});
  act(s,{type:'settle'});const after=E.serialize(s);
  assert.equal(E.act(s,{type:'settle'}).ok,false);assert.equal(E.serialize(s),after);assert.equal(s.reports.length,1);
});

test('gifts, echoes, cold-night heating and carried checks use the documented arithmetic',()=>{
  const result=play(801,3,'balanced',s=>{
    const r=s.reports.at(-1);const occupants=r.records.filter(g=>g.decision==='admit');
    const gifts=occupants.filter(g=>g.human).reduce((n,g)=>n+({woodworker:3,baker:2,gardener:1}[g.role]||0),0);
    const echoes=occupants.filter(g=>!g.human).length;
    assert.equal(r.gifts,gifts);assert.equal(r.heating,2+(s.night%3===0?1:0));
    assert.equal(r.cost,occupants.length+r.heating+3*echoes);
    assert.equal(s.warmth,Math.max(0,Math.min(18,r.before.warmth+3+gifts-r.cost)));
    assert.ok(s.carry>=0 && s.carry<=3);
    for(const rec of r.records)assert.equal(rec.facts.every(f=>f.matches),rec.human);
    return s;
  });
  assert.equal(result.night,10);assert.equal(result.ending,'beacon');
});

test('independent public-evidence solver completes 100 ten-night campaigns',()=>{
  for(let seed=0;seed<100;seed++) {
    const s=play(seed);
    assert.equal(s.phase,'ended',`seed ${seed}`);assert.equal(s.night,10,`seed ${seed}`);
    assert.equal(s.ending,'beacon',`seed ${seed}: ${s.ending}, warmth ${s.warmth}`);
    assert.equal(s.saved,30);assert.equal(s.mistakes,0);assert.ok(s.warmth>0);assert.ok(s.trust>0);
  }
});

test('full campaigns reach shelter and quiet endings without altering state',()=>{
  const shelter=play(11,2);assert.equal(shelter.ending,'shelter');assert.equal(shelter.saved,20);assert.equal(shelter.reports.length,10);
  const quiet=play(11,1);assert.equal(quiet.ending,'quiet');assert.equal(quiet.saved,10);assert.equal(quiet.reports.length,10);
});

test('careless intake can close the station, followed by a genuine clean restart',()=>{
  const s=E.create(39);
  while(s.phase!=='ended') {
    if(s.phase==='review')act(s,{type:'next'});
    act(s,{type:'start',plan:'cots'});
    for(let i=0;i<5;i++)act(s,{type:'decide',index:i,choice:i<4?'admit':'leave'});
    act(s,{type:'settle'});
  }
  assert.equal(s.ending,'closed');assert.ok(s.warmth===0||s.trust===0);assert.ok(s.reports.length<10);
  assert.equal(E.act(s,{type:'next'}).ok,false);assert.equal(E.act(s,{type:'start',plan:'balanced'}).ok,false);
  const clean=E.create(s.seed);assert.deepEqual(clean,E.create(39));assert.equal(clean.reports.length,0);assert.equal(clean.checks,0);assert.equal(clean.used,0);
});

test('saves replay the actual commands at every phase and mid-investigation',()=>{
  let s=E.create(54321);assert.deepEqual(E.deserialize(E.serialize(s)),s);
  act(s,{type:'start',plan:'balanced'});act(s,{type:'select',index:2});act(s,{type:'inspect',index:2,method:'ask'});
  act(s,{type:'decide',index:2,choice:'leave'});assert.deepEqual(E.deserialize(E.serialize(s)),s);
  const resumed=play(18,3,'balanced',s=>{const loaded=E.deserialize(E.serialize(s));assert.deepEqual(loaded,s);return loaded;});
  assert.deepEqual(resumed,play(18));assert.equal(resumed.ending,'beacon');
});

test('truncated, tampered, oversized and incompatible saves safely return null',()=>{
  const valid=E.serialize(E.create(12));
  for(const bad of ['',null,'null','[]','{}','not json',valid.slice(0,-3),valid.replace('"seed":12','"seed":13'),valid.replace('"v":1','"v":2'),'x'.repeat(200001)]) assert.equal(E.deserialize(bad),null);
  const checksum=text=>{let h=2166136261;for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),16777619);return (h>>>0).toString(16);};
  for(const log of [[{type:'settle'}],[{type:'start',plan:'balanced'},{type:'start',plan:'balanced'}],[{type:'select',index:-1}],Array(2001).fill({type:'oil'})]) {
    const data={v:1,seed:1,log};assert.equal(E.deserialize(JSON.stringify({...data,check:checksum(JSON.stringify(data))})),null);
  }
});

function signedSave(log,seed=11) {
  const data={v:1,seed,log}, text=JSON.stringify(data);
  let h=2166136261;
  for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),16777619);
  return JSON.stringify({...data,check:(h>>>0).toString(16)});
}

test('original checksummed array-ID audit saves are rejected',()=>{
  for(const {name,raw} of malformedSaves) {
    const data=JSON.parse(raw);
    assert.equal(signedSave(data.log,data.seed),raw,`${name}: checksum is valid`);
    assert.equal(E.deserialize(raw),null,name);
  }
});

test('live actions reject non-string enum IDs before coercion and without state changes',()=>{
  const cases=[
    {command:{type:'start',plan:'balanced'},field:'plan'},
    {command:{type:'inspect',index:0,method:'ask'},field:'method',receiving:true},
    {command:{type:'inspect',index:0,method:'register'},field:'method',receiving:true},
    {command:{type:'decide',index:0,choice:'admit'},field:'choice',receiving:true},
    {command:{type:'decide',index:0,choice:'leave'},field:'choice',receiving:true},
    ...['start','select','inspect','decide','oil','settle','next'].map(type=>({command:{type},field:'type'}))
  ];
  for(const {command,field,receiving} of cases) {
    const id=command[field];let coerced=0;
    const custom={toString(){coerced++;return id;},[Symbol.toPrimitive](){coerced++;return id;}};
    const badIds=[undefined,null,0,1,true,false,{},[],[id],[[id]],new String(id),custom,'','unknown','toString','constructor','__proto__'];
    for(const value of badIds) {
      const s=E.create(11);if(receiving)act(s,{type:'start',plan:'balanced'});
      const before=JSON.stringify(s);
      assert.equal(E.act(s,{...command,[field]:value}).ok,false,`${command.type}.${field} must be a permitted primitive string`);
      assert.equal(JSON.stringify(s),before,'rejection must not spend checks, fill beds, or append to the log');
    }
    assert.equal(coerced,0,'invalid ID objects must never be coerced');
  }
  const arrayAction=Object.assign([],{type:'start',plan:'balanced'}), s=E.create(11);
  assert.equal(E.act(s,arrayAction).ok,false);assert.deepEqual(s,E.create(11));
});

test('checksummed logs validate all enum fields and numeric visitor indexes',()=>{
  const cases=[
    {command:{type:'start',plan:'balanced'},field:'plan',prefix:[]},
    {command:{type:'inspect',index:0,method:'ask'},field:'method',prefix:[{type:'start',plan:'balanced'}]},
    {command:{type:'inspect',index:0,method:'register'},field:'method',prefix:[{type:'start',plan:'balanced'}]},
    {command:{type:'decide',index:0,choice:'admit'},field:'choice',prefix:[{type:'start',plan:'balanced'}]},
    {command:{type:'decide',index:0,choice:'leave'},field:'choice',prefix:[{type:'start',plan:'balanced'}]},
    ...['start','select','inspect','decide','oil','settle','next'].map(type=>({command:{type},field:'type',prefix:[]}))
  ];
  for(const {command,field,prefix} of cases) {
    for(const value of [null,0,1,true,false,{},[],[command[field]],[[command[field]]],'','unknown','toString','constructor','__proto__']) {
      assert.equal(E.deserialize(signedSave([...prefix,{...command,[field]:value}])),null,`${command.type}.${field}: ${JSON.stringify(value)}`);
    }
  }
  for(const command of [{type:'select',index:1},{type:'inspect',index:0,method:'ask'},{type:'decide',index:0,choice:'admit'}]) {
    for(const index of [null,false,true,'0',[0],[[0]],{},-1,5,0.5]) {
      assert.equal(E.deserialize(signedSave([{type:'start',plan:'balanced'},{...command,index}])),null);
    }
  }
});

test('pre-fix v1 saves and all permitted string enums still restore and continue',()=>{
  const s=E.deserialize(legacySave);assert.ok(s);assert.equal(E.serialize(s),legacySave);
  const actual=Object.fromEntries(Object.keys(legacyExpected).filter(k=>!['word','serial'].includes(k)).map(k=>[k,s[k]]));
  actual.word=E.publicGuest(s,0).word;actual.serial=E.publicGuest(s,1).serial;
  assert.deepEqual(actual,legacyExpected);
  for(let i=2;i<5;i++)act(s,{type:'decide',index:i,choice:'leave'});
  act(s,{type:'settle'});act(s,{type:'next'});assert.equal(s.night,2);
  for(const plan of Object.keys(E.PLANS)) {
    const s=E.create(11);act(s,{type:'start',plan});
    act(s,{type:'select',index:1});
    for(const method of Object.keys(E.COSTS))act(s,{type:'inspect',index:1,method});
    assert.equal(typeof E.publicGuest(s,1).word,'string');assert.equal(typeof E.publicGuest(s,1).serial,'string');
    assert.deepEqual(E.publicGuest(s,1).checked,['ask','register']);assert.equal(s.checks,E.PLANS[plan].checks-3);
    act(s,{type:'decide',index:0,choice:'leave'});act(s,{type:'decide',index:1,choice:'admit'});
    assert.deepEqual(E.deserialize(E.serialize(s)),s);
  }
});

test('all eight dictionaries contain the same complete set of translated keys',()=>{
  assert.equal(Object.keys(locales).length,8);
  const keys=Object.keys(locales.en).sort();assert.ok(keys.length>=150);
  for(const [lang,dictionary] of Object.entries(locales)) {
    assert.deepEqual(Object.keys(dictionary).sort(),keys);
    for(const [key,value] of Object.entries(dictionary)) {
      assert.equal(typeof value,'string');assert.ok(value.length>0,`${lang}.${key}`);
      assert.deepEqual([...value.matchAll(/\{(\w+)\}/g)].map(m=>m[1]).sort(),[...locales.en[key].matchAll(/\{(\w+)\}/g)].map(m=>m[1]).sort(),`${lang}.${key}`);
      if(['en','de','fr','es','pt-BR'].includes(lang))assert.equal(/[\u4e00-\u9fff]/.test(value),false,`${lang}.${key}`);
    }
  }
});

module.exports={investigate,play};
