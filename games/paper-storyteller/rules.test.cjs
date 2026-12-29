'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),E=require('./engine.js');
let tests=0;const report=[];
function ok(condition,message){assert.ok(condition,message);tests++;}
for(const l of E.levels){
 let board=Array(l.size).fill(null);
 l.solution.forEach((f,i)=>{board=E.place(l,board,i,f.scene,f.cast);});
 const result=E.simulate(l,board);ok(result.complete,'Legal solution '+(l.id+1));
 ok(result.frames.every(x=>x.valid),'All panels legal '+l.id);
 ok(!E.simulate(l,Array(l.size).fill(null)).complete,'Blank rejected '+l.id);
 let negative=null,alternative=null;
 for(let i=0;i<l.size;i++)for(let j=i+1;j<l.size;j++){
  const b=E.copy(board);[b[i],b[j]]=[b[j],b[i]];const r=E.simulate(l,b);
  if(!r.complete)negative??=b;else if(JSON.stringify(b)!==JSON.stringify(board))alternative??=b;
 }
 for(let i=0;i<l.size;i++)for(const a of E.PEOPLE)for(const b of E.PEOPLE){
  if(a===b&&E.SCENES[board[i].scene]===2)continue;
  const n=E.place(l,board,i,board[i].scene,E.SCENES[board[i].scene]===1?[a]:[a,b]);const r=E.simulate(l,n);
  if(!r.complete)negative??=n;else if(JSON.stringify(n)!==JSON.stringify(board))alternative??=n;
 }
 ok(!!negative,'Find a full legal counterexample '+l.id);ok(!E.simulate(l,negative).complete,'Counterexample rejected '+l.id);
 ok(!!alternative,'Equivalent story exists '+l.id);ok(E.simulate(l,alternative).complete,'Equivalent story accepted '+l.id);
 report.push({level:l.id+1,solution:board,counterexample:negative,equivalent:alternative,passed:true});
}
const sandbox={scenes:Object.keys(E.SCENES),size:8,initial:{},goals:[]};
const sim=(...f)=>{const level={...sandbox,size:f.length};return E.simulate(level,f.map(x=>E.frame(...x.split(':')))).state;};
ok(!sim('archive:m','workshop:m:n').lantern.fixed,'Knowledge alone cannot repair without friendship');
ok(!sim('bench:m:n','workshop:m:n').lantern.fixed,'Friendship alone cannot repair without knowledge');
ok(!sim('archive:m','bench:m:n','rain:m:n','workshop:m:n').lantern.fixed,'Wet friends cannot repair');
ok(sim('rain:m:n','umbrella:m','rain:m:n').people.n.wet,'Umbrella does not dry already-wet clothes');
ok(sim('umbrella:m','gift:n:e').umbrella==='m','Nonowner cannot transfer umbrella');
ok(sim('rumor:m:n','archive:n','apology:n:m').blames.includes('mn'),'Wrong person apologizing does not clear blame');
ok(sim('rumor:m:n','rumor:n:m','archive:m','apology:m:n').blames.includes('nm'),'Apology clears only its own direction');
ok(!E.friends(sim('rumor:m:n','rumor:n:m','archive:m','apology:m:n'),'m','n'),'Remaining reverse blame blocks friendship');
ok(!sim('rumor:m:n','archive:m','bench:m:n').people.n.knows,'Conflict blocks truth-sharing on bench');
ok(sim('archive:e','bench:e:m','bench:m:n').people.n.knows,'Truth propagates causally through friends');
ok(!sim('archive:m','bench:m:n','workshop:m:n','festival:e:n').lantern.lit,'Festival requires lantern holder');
ok(sim('archive:m','bench:m:n','workshop:m:n','handoff:m:e').lantern.owner==='e','Lantern transfers to nonfriend');
ok(!E.validFrame(E.levels[0],E.frame('rain','m','m')),'Duplicate cast illegal');
assert.throws(()=>E.place(E.levels[0],[null,null],0,'festival',['m','n']));tests++;
for(const bad of [null,{},[],{version:2},{version:1,level:-4,completed:[-1,18,'1',null],boards:{0:[{scene:'rain',cast:['m','m']}]},hints:{0:Infinity}}]){
 const s=E.sanitizeSave(bad);ok(s.level>=0&&s.level<18&&s.completed.length===0,'Corrupt save sanitized');
}
global.window={};global.BooplandI18n={register(){}};require('./words.js');
const dictionaries=window.StoryDictionaries,keys=Object.keys(dictionaries.en).sort();
const languages=Object.keys(dictionaries).length;
assert.deepEqual(Object.keys(dictionaries).sort(),['zh-CN','zh-TW','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','ru','it'].sort());tests++;
const placeholders=text=>(text.match(/\{\w+\}/g)||[]).sort();
for(const [lang,dict] of Object.entries(dictionaries)){
 assert.deepEqual(Object.keys(dict).sort(),keys);tests++;
 ok(Object.values(dict).every(v=>typeof v==='string'&&v.trim()),'Complete language '+lang);
 ok(dict.wet!==dict.dry,'Wet and dry states must be distinct in '+lang);
 for(const prefix of ['name_','scene_','title_','goal_']){
  const values=keys.filter(k=>k.startsWith(prefix)).map(k=>dict[k]);
  ok(new Set(values).size===values.length,'Distinct '+prefix+' labels in '+lang);
 }
 for(const key of keys){
  assert.deepEqual(placeholders(dict[key]),placeholders(dictionaries.en[key]),lang+' '+key);tests++;
 }
}
const evidence={suite:'causal-rules',assertions:tests,levels:18,languages,report};
fs.mkdirSync(path.join(__dirname,'evidence'),{recursive:true});fs.writeFileSync(path.join(__dirname,'evidence','rules-results.json'),JSON.stringify(evidence,null,2));
console.log(JSON.stringify({passed:true,assertions:tests,levels:18,equivalentStories:18,counterexamples:18,languages}));
