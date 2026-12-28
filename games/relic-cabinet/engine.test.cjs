const test = require('node:test');
const assert = require('node:assert/strict');
const D = require('./data.js');
const E = require('./engine.js');
const L = require('./locales.js');
const A = require('./art.js');

// Independent solver: no target IDs or engine solution helper are used.
function solve(c, records) {
  return D.items.filter(item => item.family === c.family && c.requirements.every(req => {
    const target = req.ref === undefined ? req.value : D.items[records[req.ref].item][req.key];
    return req.op === 'eq' ? item[req.key] === target : req.op === 'lt' ? item[req.key] < target : item[req.key] > target;
  })).map(item => item.id);
}
function examine(s, id) {
  for (const tool of D.cases[s.index].tools) s = E.act(s,{type:'inspect',item:id,tool});
  return E.act(s,{type:'identify',item:id,identity:id});
}
function finishCase(s) {
  const answers=solve(D.cases[s.index],s.records);
  assert.equal(answers.length,1);
  s=examine(s,answers[0]); s=E.act(s,{type:'submit',item:answers[0]});
  assert.equal(s.status,'receipt');
  return E.act(s,{type:'next'});
}

test('30 unique illustrated objects, 24 cases, six four-case days',()=>{
  assert.equal(D.items.length,30);assert.equal(new Set(D.items.map(i=>JSON.stringify([i.family,i.mark,i.mass,i.glow,i.tone]))).size,30);
  assert.equal(new Set(A.shapes).size,30);assert.equal(D.cases.length,24);
  for(let day=1;day<=6;day++)assert.equal(D.cases.filter(c=>c.day===day).length,4);
  assert.ok(Object.isFrozen(D.items[0]));
});
test('every case is independently uniquely solvable; all cross references point backward',()=>{
  const records=[];
  for(const c of D.cases){
    c.requirements.filter(r=>r.ref!==undefined).forEach(r=>assert.ok(r.ref<c.id));
    const ids=solve(c,records);assert.equal(ids.length,1,`case ${c.id+1}`);
    assert.deepEqual(E.solutions(c.id,records),ids);
    for(const item of D.items)assert.equal(E.mismatch(c,item,records).length===0,ids.includes(item.id));
    records.push({case:c.id,item:ids[0]});
  }
  assert.equal(D.cases.filter(c=>c.requirements.some(r=>r.ref!==undefined)).length,20);
});
test('32 seeded full legal campaigns complete; every candidate tray contains the solution',()=>{
  for(let seed=0;seed<32;seed++){
    let s=E.create(seed);for(let i=0;i<24;i++){
      const ids=E.tray(seed,i);assert.equal(ids.length,6);assert.equal(new Set(ids).size,6);
      assert.ok(ids.includes(solve(D.cases[i],s.records)[0]));
      s=finishCase(s);assert.equal(E.restore(E.serialize(s)).recovered,false);
    }
    assert.equal(s.status,'ending');s=E.act(s,{type:'finish',choice:seed%2?'archive':'harbor'});
    assert.equal(s.status,'won');assert.equal(s.trust,6);assert.equal(s.records.length,24);
    assert.equal(E.restore(E.serialize(s)).state.status,'won');
  }
});
test('candidate order is reproducible, varies by seed and survives saving',()=>{
  assert.deepEqual(E.tray(82,4),E.tray(82,4));assert.notDeepEqual(E.tray(82,4),E.tray(83,4));
  let s=E.create(4294967295);s=finishCase(s);
  assert.deepEqual(E.tray(s.seed,s.index),E.tray(E.restore(E.serialize(s)).state.seed,s.index));
});
test('tools record consistent attributes without changing the item; observation is idempotent',()=>{
  for(const item of D.items){
    const c=D.cases.find(c=>c.family===item.family);let s=E.create();
    while(s.index<c.id)s=finishCase(s);
    for(const tool of D.tools){
      const before=JSON.stringify(item);s=E.act(s,{type:'inspect',item:item.id,tool});
      const again=E.act(s,{type:'inspect',item:item.id,tool});assert.deepEqual(again,s);
      assert.ok(s.observations[item.id].includes(tool));assert.ok(item[D.property[tool]]!==undefined);assert.equal(JSON.stringify(item),before);
    }
  }
});
test('all required tools and an atlas name are needed before a submission can succeed',()=>{
  let s=E.create(),id=solve(D.cases[0],[])[0];s=E.act(s,{type:'submit',item:id});
  assert.equal(s.feedback.kind,'missing');assert.equal(s.trust,6);
  for(const tool of D.cases[0].tools)s=E.act(s,{type:'inspect',item:id,tool});
  s=E.act(s,{type:'submit',item:id});assert.equal(s.feedback.kind,'unidentified');assert.equal(s.records.length,0);
  s=E.act(s,{type:'identify',item:id,identity:id});s=E.act(s,{type:'submit',item:id});assert.equal(s.status,'receipt');
});
test('resonance becomes mandatory from day four, with no trust lost for missing checks',()=>{
  let s=E.create();while(s.index<12)s=finishCase(s);const id=solve(D.cases[12],s.records)[0];
  for(const tool of ['lens','scale','lamp'])s=E.act(s,{type:'inspect',item:id,tool});
  s=E.act(s,{type:'identify',item:id,identity:id});s=E.act(s,{type:'submit',item:id});
  assert.equal(s.status,'playing');assert.deepEqual(s.feedback.tools,['fork']);assert.equal(s.trust,6);
  s=E.act(s,{type:'inspect',item:id,tool:'fork'});s=E.act(s,{type:'submit',item:id});assert.equal(s.status,'receipt');
});
test('wrong identity and wrong request have distinct explanatory errors and do not advance',()=>{
  let s=E.create(),id=solve(D.cases[0],[])[0];s=examine(s,id);
  s=E.act(s,{type:'identify',item:id,identity:(id+1)%30});s=E.act(s,{type:'submit',item:id});
  assert.equal(s.feedback.kind,'identity');assert.equal(s.trust,5);assert.equal(s.index,0);
  const wrong=E.tray(s.seed,0).find(x=>x!==id);s=examine(s,wrong);s=E.act(s,{type:'submit',item:wrong});
  assert.equal(s.feedback.kind,'wrong');assert.ok(s.feedback.failed.length);assert.equal(s.trust,4);assert.equal(s.records.length,0);
  s=examine(s,id);s=E.act(s,{type:'submit',item:id});assert.equal(s.status,'receipt');assert.equal(s.mistakes,2);
});
test('six errors lose; retry rolls back only this day and preserves notes, evidence and earlier files',()=>{
  let s=E.create();while(s.index<6)s=finishCase(s);s=E.act(s,{type:'notes',text:'wave / 40 g'});
  const answer=solve(D.cases[6],s.records)[0],wrong=E.tray(s.seed,6).find(x=>x!==answer);
  s=examine(s,wrong);for(let n=0;n<6;n++)s=E.act(s,{type:'submit',item:wrong});
  assert.equal(s.status,'lost');assert.equal(s.trust,0);assert.equal(s.records.length,6);
  assert.deepEqual(E.act(s,{type:'submit',item:wrong}),s);assert.equal(E.restore(E.serialize(s)).state.status,'lost');
  const observations=s.observations;s=E.act(s,{type:'retry'});
  assert.equal(s.index,4);assert.equal(s.records.length,4);assert.equal(s.trust,6);assert.equal(s.notes,'wave / 40 g');assert.deepEqual(s.observations,observations);
  while(s.index<24)s=finishCase(s);assert.equal(s.status,'ending');
});
test('all three hints agree with independent solutions, never cost trust and cap at three',()=>{
  let s=E.create();for(const c of D.cases){
    const answer=solve(c,s.records)[0];for(let level=1;level<=4;level++){
      s=E.act(s,{type:'hint'});const h=E.hint(s);assert.equal(h.level,Math.min(3,level));assert.equal(s.trust,6);
      for(const req of h.requirements){const actual=D.items[answer][req.key];assert.ok(req.op==='eq'?actual===req.resolved:req.op==='lt'?actual<req.resolved:actual>req.resolved);}
      if(level>=3)assert.deepEqual(h.candidates,[answer]);else assert.deepEqual(h.candidates,[]);
    }s=finishCase(s);
  }
});
test('restart clears progress, evidence, notes and hints but preserves the seed',()=>{
  let s=E.create(67);s=finishCase(s);s=E.act(s,{type:'notes',text:'memo'});s=E.act(s,{type:'hint'});
  assert.deepEqual(E.act(s,{type:'restart'}),E.create(67));assert.deepEqual(E.act(s,{type:'restart',seed:98}),E.create(98));
});
test('state transitions are pure; invalid items/actions cannot advance or finish',()=>{
  const s=E.create(),before=JSON.stringify(s);E.act(s,{type:'inspect',item:s.selected,tool:'lens'});assert.equal(JSON.stringify(s),before);
  for(const action of [{type:'next'},{type:'finish',choice:'harbor'},{type:'submit',item:100},{type:'identify',item:-1,identity:0},{type:'retry'},null])assert.deepEqual(E.act(s,action),s);
  assert.deepEqual(E.solutions(24,[]),[]);
});
test('valid saves round-trip at receipt, day boundary, loss, and both ending choices',()=>{
  let s=E.create();const id=solve(D.cases[0],[])[0];s=examine(s,id);s=E.act(s,{type:'submit',item:id});
  assert.deepEqual(E.restore(E.serialize(s)).state,s);s=E.act(s,{type:'next'});while(s.index<24)s=finishCase(s);
  assert.equal(E.restore(E.serialize(s)).state.status,'ending');
  for(const choice of ['harbor','archive']){const done=E.act(s,{type:'finish',choice});assert.equal(E.restore(E.serialize(done)).state.ending,choice);}
  assert.equal(E.act(s,{type:'finish',choice:'invalid'}).status,'ending');
});
test('renaming an old loan does not invalidate its historical archive on reload',()=>{
  let s=E.create();while(s.index<6)s=finishCase(s);s=E.act(s,{type:'identify',item:0,identity:1});
  assert.equal(E.restore(E.serialize(s)).recovered,false);assert.equal(s.records[0].item,0);
});
test('damaged saves reset safely; impossible progress, foreign IDs and unsafe fields are rejected',()=>{
  for(const raw of ['{','null','[]','"oops"','{}','x'.repeat(70000)])assert.equal(E.restore(raw).recovered,true);
  for(const corrupt of [s=>s.version=7,s=>s.index=24,s=>s.status='won',s=>s.trust=-1,s=>s.trust=0,s=>s.seed=NaN,s=>s.hints=[99],s=>s.observations=JSON.parse('{"__proto__":["lens"]}'),s=>s.observations={'30':['lens']},s=>s.identities={0:300},s=>s.notes={text:'a'},s=>s.notes='x'.repeat(4001),s=>s.selected=29,s=>s.records=[{case:0,item:29}]]){
    const s=E.create();corrupt(s);assert.equal(E.restore(JSON.stringify(s)).recovered,true,JSON.stringify(s));
  }
  let s=finishCase(E.create());s.records[0].item=1;assert.equal(E.restore(E.serialize(s)).recovered,true);
  assert.equal(E.restore(null).recovered,false);
});
test('notes are bounded; plain text survives save; malicious feedback cannot be restored',()=>{
  let s=E.act(E.create(),{type:'notes',text:'<img onerror=1>'});assert.equal(E.restore(E.serialize(s)).state.notes,'<img onerror=1>');
  s=E.act(s,{type:'notes',text:'a'.repeat(5000)});assert.equal(s.notes.length,4000);
  s.feedback={kind:'success',item:999,html:'bad'};assert.equal(E.restore(E.serialize(s)).state.feedback,null);
});
test('all fourteen locales cover every key, content item and template placeholder',()=>{
  assert.equal(Object.keys(L).length,14);const keys=Object.keys(L.en).sort();
  const params=s=>(s.match(/\{\w+\}/g)||[]).sort();
  for(const [lang,d]of Object.entries(L)){
    assert.deepEqual(Object.keys(d).sort(),keys,lang);for(const key of keys){assert.ok(d[key].length,`${lang}.${key}`);assert.deepEqual(params(d[key]),params(L.en[key]),`${lang}.${key}`);}
    for(let i=0;i<30;i++)assert.ok(d['item'+i]);for(let i=0;i<24;i++)assert.ok(d['case'+i]);
    if(!['zh-CN','zh-TW','ja'].includes(lang))for(const value of Object.values(d))assert.equal(/[\u3400-\u9fff]/.test(value),false,lang+': '+value);
  }
});
test('static package has local resources, both shared scripts and a complete integration record',()=>{
  const fs=require('node:fs'),path=require('node:path');
  const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
  for(const match of html.matchAll(/(?:src|href)="([^"]+)"/g)){
    assert.ok(!/^https?:/.test(match[1]));assert.ok(fs.existsSync(path.resolve(__dirname,match[1].split('?')[0])),match[1]);
  }
  assert.ok(html.includes('../../i18n.js'));assert.ok(html.includes('../../analytics.js'));
  const entry=require('./catalog-entry.json');assert.equal(entry.category,'解谜');assert.match(entry.color,/^#[0-9a-f]{6}$/i);
  assert.equal(entry.path,'./games/relic-cabinet/index.html');assert.equal(entry.cover,'./games/relic-cabinet/cover-art-v2.webp');
  assert.equal(Object.keys(entry.locales).length,13);for(const locale of Object.values(entry.locales)){assert.ok(locale.title.length>2);assert.ok(locale.description.length>20);}
  const cover=fs.readFileSync(path.join(__dirname,'cover-art-v2.webp'));
  assert.equal(cover.toString('ascii',0,4),'RIFF');assert.equal(cover.toString('ascii',8,12),'WEBP');
});

test('shift translations, script count and upgrade record',()=>{
  const S=require('./shift-locales.js');
  const html=require('node:fs').readFileSync(require('node:path').join(__dirname,'index.html'),'utf8');
  assert.equal([...html.matchAll(/<script .*?src=/g)].length-2,+html.match(/data-scripts="(\d+)"/)[1]);
  for(const lang of Object.keys(L)){
    for(const [key,source] of Object.entries(S.en)){
      const v=S[lang][key];assert.ok(v && v.trim().length,lang+'.'+key);
      assert.deepEqual((v.match(/\{\w+\}/g)||[]).sort(),(source.match(/\{\w+\}/g)||[]).sort());
    }
    const info=require('./upgrade-entry.json');assert.ok((lang==='zh-CN'?info:info.locales[lang]).description.length>20);
  }
});