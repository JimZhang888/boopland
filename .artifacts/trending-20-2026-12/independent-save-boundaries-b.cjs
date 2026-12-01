'use strict';
const fs=require('node:fs'),path=require('node:path'),U=require('./review-b-utils.cjs');
const slugs=['night-guestbook','rescue-dispatch','stack-village','sky-traffic','card-shop-notebook','deep-dig-notebook','paper-beast-lineage','relic-cabinet','paper-blast-path','seat-harmony'];
const clone=x=>JSON.parse(JSON.stringify(x));
const checksum=text=>{let h=2166136261;for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),16777619);return(h>>>0).toString(16);};
const report={scope:'Focused malformed-save ID/type/prototype/numeric review, not a normal-play exploit claim',checks:[],findings:[],hashes:{}};
function test(slug,name,base,edit,decode,encode=JSON.stringify,persisted,consequence){
 const changed=clone(base);edit(changed);const raw=encode(changed);let accepted,loaded,error;
 try{loaded=decode(raw);accepted=!!loaded;}catch(e){error=e.stack;}
 const record={slug,name,accepted:!!accepted,error:error||null};
 if(accepted&&persisted&&persisted(loaded)){
  record.invalidValuePreserved=true;
  let effect;try{effect=consequence?consequence(loaded):'Malformed ID remains in accepted save';}catch(e){effect={exception:e.message};}
  record.effect=effect;report.findings.push({...record,reproStateFile:slug+'-'+report.findings.length+'.json'});fs.mkdirSync(path.join(__dirname,'save-boundary-repros'),{recursive:true});fs.writeFileSync(path.join(__dirname,'save-boundary-repros',report.findings.at(-1).reproStateFile),raw);
 }
 report.checks.push(record);
}
for(const slug of slugs){
 const dir=path.join(U.root,'games',slug),delivery=path.join(dir,'delivery.json');if(!fs.existsSync(delivery)||!/^complete/.test(JSON.parse(fs.readFileSync(delivery,'utf8')).status||'')){report.checks.push({slug,pending:true});continue;}
 const E=require(path.join(dir,'engine.js'));report.hashes[slug]=U.hash(path.join(dir,'engine.js'));
 if(slug==='night-guestbook'){
  const base={v:1,seed:1,log:[]},encode=s=>JSON.stringify({...s,check:checksum(JSON.stringify(s))});
  for(const value of ['toString','constructor','__proto__',['balanced'],[['balanced']],{}])test(slug,'start plan '+JSON.stringify(value),base,s=>s.log=[{type:'start',plan:value}],E.deserialize,encode,s=>typeof s.plan!=='string');
  for(const value of ['toString','constructor','__proto__',['ask'],[['ask']],{}])test(slug,'inspection method '+JSON.stringify(value),base,s=>s.log=[{type:'start',plan:'balanced'},{type:'inspect',index:0,method:value}],E.deserialize,encode,s=>Object.values(s.inspected).some(v=>v.some(x=>typeof x!=='string')),s=>({checks:s.checks,publicWord:E.publicGuest(s,0).word,publicChecked:E.publicGuest(s,0).checked,expected:'invalid save rejected; alternatively correctly recorded ask reveals a word'}));
 }else if(slug==='rescue-dispatch'||slug==='card-shop-notebook'||slug==='deep-dig-notebook'||slug==='paper-beast-lineage'){
  const fresh=slug==='rescue-dispatch'?E.createGame(1):slug==='card-shop-notebook'?E.create(1):E.newGame(1),save=slug==='card-shop-notebook'?E.save(fresh):E.serialize(fresh),env=JSON.parse(save),base=JSON.parse(env.payload);
  const encode=s=>{const payload=JSON.stringify(s);return JSON.stringify({...env,payload,checksum:checksum(payload)});};
  const decode=slug==='deep-dig-notebook'?raw=>{const r=E.deserialize(raw);return r.ok?r.state:null;}:slug==='card-shop-notebook'?E.load:E.restore;
  const desc=slug==='rescue-dispatch'?{get:s=>s.heroes[0].id,set:(s,v)=>s.heroes[0].id=v,valid:'aya'}:slug==='card-shop-notebook'?{get:s=>s.goal,set:(s,v)=>s.goal=v,valid:'shop'}:slug==='deep-dig-notebook'?{get:s=>s.phase,set:(s,v)=>s.phase=v,valid:'playing'}:{get:s=>s.archive[0].skills.at(-1),set:(s,v)=>s.archive[0].skills.push(v),valid:'sunrise'};
  for(const value of ['toString','constructor','__proto__',[desc.valid],[[desc.valid]],{}])test(slug,'string identifier '+JSON.stringify(value),base,s=>desc.set(s,value),decode,encode,s=>typeof desc.get(s)!=='string',slug==='paper-beast-lineage'?s=>{const skill=s.archive[0].skills.at(-1);E.startBattle(s);return{storedSkill:skill,normalUISelectionRecognized:s.battle.units[0].skills.includes('sunrise'),saveStillValid:!!E.restore(E.serialize(s))};}:null);
  const field=slug==='rescue-dispatch'?'funds':slug==='card-shop-notebook'?'cash':slug==='deep-dig-notebook'?'money':'turns';
  for(const value of [null,[0],'0',-1,1e100])test(slug,'number '+field+' '+JSON.stringify(value),base,s=>s[field]=value,decode,encode,s=>typeof s[field]!=='number'||!Number.isFinite(s[field]));
 }else if(slug==='stack-village'){
  const base=E.create(1),decode=raw=>{const r=E.restore(raw);return r.ok?r.state:null;};
  for(const value of ['toString','constructor','__proto__',['meadow'],[['meadow']],{}])test(slug,'card type '+JSON.stringify(value),base,s=>s.stacks[0].cards[0].type=value,decode,JSON.stringify,s=>typeof s.stacks[0].cards[0].type!=='string',s=>({storedType:s.stacks[0].cards[0].type,normalMeadowCount:E.count(s,'meadow'),expectedMeadowCount:1}));
  for(const value of [null,[0],'0',-1,1e100])test(slug,'clock number '+JSON.stringify(value),base,s=>s.time=value,decode,JSON.stringify,s=>typeof s.time!=='number'||!Number.isFinite(s.time));
 }else if(slug==='sky-traffic'){
  const base=E.newCampaign(1);
  for(const value of ['toString','constructor','__proto__',['swift'],[['swift']],{}])test(slug,'aircraft type '+JSON.stringify(value),base,s=>s.planes[0].type=value,E.deserialize,JSON.stringify,s=>typeof s.planes[0].type!=='string',s=>{s.paused=false;E.step(s,.1);return{type:s.planes[0].type,finite:Number.isFinite(s.planes[0].x)&&Number.isFinite(s.planes[0].fuel)};});
  for(const value of [null,[0],'0',-1,1e100])test(slug,'aircraft fuel '+JSON.stringify(value),base,s=>s.planes[0].fuel=value,E.deserialize,JSON.stringify,s=>typeof s.planes[0].fuel!=='number'||!Number.isFinite(s.planes[0].fuel));
 }else if(slug==='relic-cabinet'){
  const base=E.create(1),decode=raw=>{const r=E.restore(raw);return !r.recovered?r.state:null;};
  for(const value of ['toString','constructor','__proto__',[0],[[0]],{}])test(slug,'identity '+JSON.stringify(value),base,s=>s.identities[0]=value,decode,JSON.stringify,s=>typeof s.identities[0]!=='number');
  for(const value of ['toString','constructor','__proto__',['lens'],[['lens']],{}])test(slug,'observation tool '+JSON.stringify(value),base,s=>s.observations[0]=[value],decode,JSON.stringify,s=>typeof s.observations[0][0]!=='string');
  for(const value of [null,[0],'0',-1,1e100])test(slug,'trust number '+JSON.stringify(value),base,s=>s.trust=value,decode,JSON.stringify,s=>typeof s.trust!=='number'||!Number.isFinite(s.trust));
 }else if(slug==='paper-blast-path'){
  const base=JSON.parse(E.save(E.create(1))),decode=raw=>{const r=E.load(raw);return r.recovered?null:r.state;};
  for(const value of ['toString','constructor','__proto__',['pop'],[['pop']],{}])test(slug,'selected blast type '+JSON.stringify(value),base,s=>s.type=value,decode,JSON.stringify,s=>typeof s.type!=='string');
  for(const value of ['toString','constructor','__proto__',['s0'],[['s0']],{}])test(slug,'collected seal '+JSON.stringify(value),base,s=>s.rooms[0].seals=[value],decode,JSON.stringify,s=>typeof s.rooms[0].seals[0]!=='string');
  for(const value of [null,[0],'0',-1,1e100])test(slug,'frame number '+JSON.stringify(value),base,s=>s.frames=value,decode,JSON.stringify,s=>typeof s.frames!=='number'||!Number.isFinite(s.frames));
 }else if(slug==='seat-harmony'){
  const levels=require(path.join(dir,'levels.js')),base=E.newProgress(levels),decode=raw=>{const r=E.restore(raw,levels);return r.recovered?null:r.progress;};
  for(const value of ['toString','constructor','__proto__',[0],[[0]],{}])test(slug,'seat index '+JSON.stringify(value),base,s=>s.state.placements[0]=value,decode,JSON.stringify,s=>typeof s.state.placements[0]!=='number');
  for(const value of [null,[0],'0',-1,1e100])test(slug,'move number '+JSON.stringify(value),base,s=>s.state.moves=value,decode,JSON.stringify,s=>typeof s.state.moves!=='number'||!Number.isFinite(s.state.moves));
 }
}
report.summary={checks:report.checks.length,accepted:report.checks.filter(c=>c.accepted).length,malformedIDsPreserved:report.findings.length,exceptions:report.checks.filter(c=>c.error).length};
fs.writeFileSync(path.join(__dirname,'save-boundary-results-b.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({summary:report.summary,findings:report.findings},null,2));
