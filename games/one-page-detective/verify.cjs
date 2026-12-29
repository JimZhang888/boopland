const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const E = require('./engine.js');
const root = path.resolve(__dirname,'../..');
const catalogues = {};
const sandbox = {window:null,BooplandI18n:{register:(scope,messages)=>{catalogues[scope]=messages;}}};
sandbox.window = sandbox;
vm.createContext(sandbox);
for (const name of ['translations.js','cases.js','case-translations.js','festival.js']) vm.runInContext(fs.readFileSync(path.join(__dirname,name),'utf8'),sandbox);
sandbox.DetectiveCases.deal(1799251449);
const {definitions,fields,stories} = sandbox.DetectiveCases;
const permutations = [[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
let proofs=0, combos=0, recon=0;
function validate(d) {
  const fresh = E.fresh(d);
  assert.equal(E.solve(fresh,d),'incomplete');
  assert.equal(E.challenge(fresh,d),'incomplete');
  assert.equal(E.collect(fresh,-1),false);
  for (let i=0;i<6;i++) E.collect(fresh,i);
  E.collect(fresh,2);
  assert.equal(fresh.found.length,6);
  // Exhaust all 18 testimony/evidence combinations: only authored contradictions work.
  for(let w=0;w<3;w++) for(let e=0;e<6;e++) {
    combos++;const s = E.restore(fresh,d); s.witness=w; s.evidence=e;
    assert.equal(E.challenge(s,d),d.pairs.some(p=>p.w===w&&p.e===e)?'linkFound':'wrongPair');
  }
  for (const p of d.pairs) { fresh.witness=p.w;fresh.evidence=p.e;assert.equal(E.challenge(fresh,d),'linkFound'); }
  assert.equal(E.ready(fresh),true);
  fresh.witness=d.pairs[0].w;fresh.evidence=d.pairs[0].e;
  assert.equal(E.challenge(fresh,d),'alreadyLinked');
  if(d.proof) {
    fresh.actor=d.actor;
    assert.equal(E.solve(fresh,d),'needProof');
    let accepted=0;
    for(let i=0;i<5;i++)for(let j=i+1;j<6;j++)for(let value=0;value<3;value++){
      const s={...fresh,proof:[i,j],value}; proofs++;
      if (E.check(s,d)==='verified')accepted++;
    }
    assert.equal(accepted,1);
    Object.assign(fresh,{verified:true,proof:[...d.proof],value:d.answer});
    assert.equal(E.restore({...fresh,proof:[3,3]},d).verified,false);
  }
  // Every actor/order hypothesis has exactly one valid conclusion.
  let solutions=0;
  for(let actor=0;actor<3;actor++) for(const order of permutations) {
    const s=E.restore(fresh,d);s.actor=actor;s.order=order.slice();
    recon++;const result=E.solve(s,d);
    if(result==='solved') {solutions++;assert.equal(E.restore(JSON.parse(JSON.stringify(s)),d).solved,true);}
    else assert.equal(s.solved,false);
  }
  assert.equal(solutions,1);
  const s=E.restore(fresh,d);s.actor=d.actor;
  assert.equal(E.move(s,0,-1),false);assert.equal(E.move(s,2,1),false);
  s.order=[2,0,1];E.move(s,0,1);E.move(s,1,1);
  assert.deepEqual(s.order,[0,1,2]);s.order=[...d.order];assert.equal(E.solve(s,d),'solved');
  const corrupt=E.restore({found:[0,0,-1,'1',7],links:[0,1,99],order:[0,0,2],actor:8,witness:-1,evidence:5,tab:'bad',solved:true},d);
  assert.deepEqual(corrupt.found,[0]);assert.equal(corrupt.links.length,d.pairs.filter(p=>p.e===0).length);assert.equal(corrupt.solved,false);
  assert.deepEqual(corrupt.order,E.startOrder(d));assert.equal(corrupt.tab,'witnesses');
}
for (const d of definitions) validate(d);
assert.equal(definitions.length,13);
const languages=['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it'];
for(const lang of languages) {
  for(const scope of Object.keys(catalogues)) {
    assert.deepEqual(Object.keys(catalogues[scope][lang]).sort(),Object.keys(catalogues[scope].en).sort());
    for(const [key,value] of Object.entries(catalogues[scope][lang])) {
      assert.ok(typeof value==='string'&&value.trim(),`${lang}/${key}`);
      assert.deepEqual((value.match(/\{\w+\}/g)||[]).sort(),(catalogues[scope].en[key].match(/\{\w+\}/g)||[]).sort(),`${lang}/${key} placeholders`);
    }
  }
  assert.equal(stories[lang].length,13);
  stories[lang].forEach(c=>assert.equal(c.length,fields.length));
}
for(const file of fs.readdirSync(__dirname).filter(x=>/\.(html|js|css)$/.test(x)&&x!=='verify.cjs')) {
  const text=fs.readFileSync(path.join(__dirname,file),'utf8');
  if(file.endsWith('.js')) new vm.Script(text,{filename:file});
  if(file.endsWith('.html')) for(const match of text.matchAll(/(?:src|href)="([^"?#]+)(?:[?#][^"]*)?"/g)) {
    if(!/^[a-z]+:/.test(match[1])) assert.ok(fs.existsSync(path.resolve(__dirname,match[1])),match[1]);
  }
}
const listContext={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'gamelist.js'),'utf8'),listContext);
const entries=listContext.window.GAME_LIST.filter(g=>g.path==='./games/one-page-detective/index.html');
assert.equal(entries.length,1);assert.equal(entries[0].category,'解谜');
for(const lang of languages.filter(x=>x!=='zh-CN')) assert.ok(entries[0].locales[lang].title);
assert.ok(fs.existsSync(path.resolve(root,entries[0].cover)));
assert.equal(entries[0].color,'#fbeedc');
assert.equal(entries[0].cover,'./games/one-page-detective/cover-art-v2.webp');
const suggestion=require('./upgrade-entry.json');
for(const l of languages.slice(1)) assert.ok(suggestion.locales[l].description);
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
assert.equal(+html.match(/data-scripts="(\d+)"/)[1],html.match(/<script /g).length-2);
console.log('fixed + random slot:',{combos,proofs,recon});
// Recompute each answer from the evidence, independently of the selected target,
// slot keys, timeline permutation, and generated solution.
function reason(d,pages) {
  const {times,claims,watch,offsets,slots,base,labels,formula,order}=d.facts;
  const minutes = s=>{
    const [h,m]=s.match(/\d\d:\d\d/)[0].split(':').map(Number);
    return 60*h+m;
  };
  const actual=times.map((v,i)=> {
    // Decode the English log as shown, including the correction sign.
    const line=pages[1]['d'+slots.indexOf(i)];
    const delta=Number(line.match(/(\d+) min/)?.[1]||0);
    const result=minutes(line)+(line.includes('slow')?delta:-delta);
    assert.equal(v,result);return result;
  });
  for(const page of pages) {
    for(let i=0;i<3;i++){
      const record=page['d'+slots.indexOf(i)];
      assert.equal(minutes(record),actual[i]+offsets[i]);
      assert.equal(minutes(page['w'+i]),claims[i]);
      assert.ok(page['w'+i].startsWith(page['e'+slots.indexOf(watch[i])]));
      assert.equal(page['s'+i],page['e'+slots.indexOf(order[i])]);
      assert.equal(minutes(page.stamps[i]),actual[order[i]]);
      const list=page['d'+slots.indexOf(4)];
      assert.ok(list.includes(page['n'+i]+'  '+labels[i]));
    }
    if(formula)assert.ok(page['d'+slots.indexOf(3)].endsWith(formula));
  }
  const wrong=watch.flatMap((event,w)=>claims[w]!==actual[event]?[{w,e:slots.indexOf(event)}]:[]);
  assert.equal(wrong.length,2);assert.equal(JSON.stringify(d.pairs),JSON.stringify(wrong));
  assert.equal(new Set(times).size,3);
  assert.deepEqual(Array.from(d.order,i=>actual[order[i]]),[...actual].sort((a,b)=>a-b));
  const matches=Array.from(labels).filter(mark=>{
    const pos=['①','②','③'].indexOf(mark);
    switch(d.kind) {
      case 0:return [...mark].reverse().join('')===formula;
      case 1:return formula.split(' + ').every(v=>mark.includes(v));
      case 2:{const [full,tare]=formula.split(' / ').map(parseFloat);return parseFloat(mark)+tare===full;}
      case 3:return [...mark].every((v,i)=>formula[i]!==v);
      case 4:{const [a,b]=mark.split('–').map(t=>Number(t.slice(0,2))*60+Number(t.slice(3)));return actual[0]>=a&&actual[0]<=b;}
      case 5:{const [m,n]=formula.split(' / ').map(parseFloat);return parseFloat(mark)*n===Math.round(m*100);}
      case 6:return ['③','②','①'][pos]===formula;
      case 7:return !formula.split(' + ').includes(mark);
      case 8:{let shift=0;for(let m=base+4;m<=actual[0];m+=4)shift=(shift+1)%3;return shift===pos;}
    }
  });
  assert.equal(matches.length,1);
  assert.equal(matches[0],labels[d.actor]);assert.equal(matches[0],d.options[d.answer]);
  assert.deepEqual(Array.from(d.proof,id=>slots[id]),[d.kind===4||d.kind===8?0:3,4]);
}
for(const d of definitions.slice(3)) reason(d,sandbox.DetectiveCases.make(d.seed,d===definitions[12]?undefined:d.kind).pages);
const outcomes=Array.from({length:9},()=>new Set());
for(let i=0;i<4500;i++){
  const seed=(Math.imul(i,2654435761)>>>0);
  const {d,pages}=sandbox.DetectiveCases.make(seed);
  outcomes[d.kind].add(d.actor+'|'+d.order.join(''));
  reason(d,pages);
  for(const page of pages) for(const v of Object.values(page)) assert.ok(v&&!String(v).includes('undefined'));
  if(i<450) validate(d);
}
assert.ok(outcomes.every(x=>x.size===18));
console.log({actorsAndOrdersPerFamily:outcomes.map(o=>o.size),combos,proofs,recon});
console.log('PASS: 12 story cases, random slot, 4500 generated puzzles (450 exhaustive), storage, 14 languages, local resources, lobby entry.');
