'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),U=require('./review-b-utils.cjs');
const reportPath=path.join(__dirname,'save-fix-verification-b.json'),report=fs.existsSync(reportPath)?JSON.parse(fs.readFileSync(reportPath,'utf8')):{scope:'Re-load the exact pre-fix malformed files, gated on re-completed delivery',games:[]};
const before=JSON.parse(fs.readFileSync(path.join(__dirname,'save-boundary-before-fixes-b.json'),'utf8'));
const support=JSON.parse(fs.readFileSync(path.join(__dirname,'support-bad-save-results.json'),'utf8'));
for(const slug of ['night-guestbook','stack-village','sky-traffic','paper-beast-lineage','room-drafts','summit-journal']){
 const dir=path.join(U.root,'games',slug),delivery=JSON.parse(fs.readFileSync(path.join(dir,'delivery.json'),'utf8'));
 if(!/^complete/.test(delivery.status||'')){if(!report.games.some(g=>g.slug===slug))report.games.push({slug,status:'pending_delivery'});continue;}
 const E=require(path.join(dir,'engine.js')),decode=slug==='night-guestbook'?E.deserialize:slug==='stack-village'?raw=>{const r=E.restore(raw);return r.ok?r.state:null;}:slug==='sky-traffic'?E.deserialize:slug==='summit-journal'?E.load:E.restore;
 const result={slug,status:'checking',engineSha256:U.hash(path.join(dir,'engine.js')),deliveryStatus:delivery.status,checks:0,cases:[],verifiedAt:new Date().toISOString()};
 try{
  const entries=slug==='room-drafts'||slug==='summit-journal'?support.filter(f=>f.slug===slug).map(f=>({name:f.field+' '+JSON.stringify(f.type??f.pack),file:path.join(__dirname,'support-save-repros',f.repro)})):before.findings.filter(f=>f.slug===slug).map(f=>({name:f.name,file:path.join(__dirname,'save-boundary-repros',f.reproStateFile)}));
  for(const entry of entries){assert.equal(decode(fs.readFileSync(entry.file,'utf8')),null,'original malformed save must be rejected: '+entry.name);result.checks++;result.cases.push({...entry,rejected:true});}
  if(slug==='night-guestbook'){let s=E.create(91);for(const plan of [['balanced'],[['balanced']],'toString']){const old=E.serialize(s);assert.equal(E.act(s,{type:'start',plan}).ok,false);assert.equal(E.serialize(s),old);result.checks+=2;}E.act(s,{type:'start',plan:'balanced'});E.act(s,{type:'inspect',index:0,method:'ask'});assert.deepEqual(E.deserialize(E.serialize(s)),s);result.checks++;}
  if(slug==='stack-village'){const s=E.create(91);assert.deepEqual(E.restore(E.snapshot(s)).state,s);result.checks++;}
  if(slug==='sky-traffic'){const s=E.newCampaign(91);assert.deepEqual(E.deserialize(E.serialize(s)),s);result.checks++;}
  if(slug==='paper-beast-lineage'){const s=E.newGame(91);E.startBattle(s);E.move(s,1,0,4);assert.deepEqual(E.restore(E.serialize(s)),s);result.checks++;}
  if(slug==='room-drafts'){let s=E.newGame(91);s=E.action(s,{type:'door',dir:0}).state;s=E.action(s,{type:'choose',index:0}).state;assert.deepEqual(E.restore(E.serialize(s)),s);result.checks++;}
  if(slug==='summit-journal'){const s=E.newGame(91);for(const pack of [['balanced'],[['balanced']],'toString']){const old=E.serialize(s);assert.equal(E.leaveCamp(s,pack),false);assert.equal(E.serialize(s),old);result.checks+=2;}E.leaveCamp(s,'balanced');E.grip(s,'h1');const loaded=E.load(E.serialize(s));assert.deepEqual({...loaded,last:s.last},s);result.checks++;}
  result.status='passed';
 }catch(e){result.status='failed';result.error=e.stack;}
 report.games=report.games.filter(g=>g.slug!==slug).concat(result);
}
report.updatedAt=new Date().toISOString();report.summary={games:report.games.length,passed:report.games.filter(g=>g.status==='passed').length,pending:report.games.filter(g=>g.status==='pending_delivery').length,failed:report.games.filter(g=>g.status==='failed').length,checks:report.games.reduce((n,g)=>n+(g.checks||0),0)};report.status=report.summary.passed===6?'complete':'in_progress';fs.writeFileSync(reportPath,JSON.stringify(report,null,2));console.log(JSON.stringify({summary:report.summary,games:report.games.map(({cases,delivery,...r})=>r)},null,2));
