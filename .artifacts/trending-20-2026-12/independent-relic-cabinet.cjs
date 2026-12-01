'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const U=require('./review-b-utils.cjs'),slug='relic-cabinet',dir=path.join(U.root,'games',slug);
function independentCandidates(D,caseIndex,records){
 const c=D.cases[caseIndex];return D.items.filter(item=>item.family===c.family&&c.requirements.every(r=>{
  const comparison=r.ref===undefined?r.value:D.items.find(x=>x.id===records[r.ref]?.item)?.[r.key];
  if(comparison===undefined)return false;
  return r.op==='eq'?item[r.key]===comparison:r.op==='lt'?item[r.key]<comparison:r.op==='gt'?item[r.key]>comparison:false;
 })).map(i=>i.id);
}
module.exports={independentCandidates};
if(require.main===module){
 const f=path.join(dir,'delivery.json'),delivery=fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8')):null;
 if(!/^(complete|completed)$/i.test(delivery?.status||'')){console.log('pending_delivery: '+slug);process.exit(0);}
 const D=require(path.join(dir,'data.js')),E=require(path.join(dir,'engine.js'));
 const report={slug,source:U.snapshot(slug),framework:'independent assertion script',checks:0,cases:[],findings:[],claims:[]};
 const check=(a,b,m)=>{report.checks++;assert.deepEqual(a,b,m);};U.record(slug,{status:'reviewing',source:report.source});
 try{
  check(D.items.length>=30,true,'thirty item definitions');check(D.cases.length>=24,true,'twenty-four case definitions');
  let state=E.create(46817);const actions=[];let archiveReidentification;
  const act=a=>{state=E.act(state,a);actions.push(a);};
  for(let i=0;i<D.cases.length;i++){
   const c=D.cases[i],candidates=independentCandidates(D,i,state.records);check(candidates.length,1,'case '+i+' unique by independent public-attribute matching');
   const tray=E.tray(state.seed,i);check(tray.includes(candidates[0]),true,'solution present in normal tray');
   for(const item of tray)for(const tool of D.tools)act({type:'inspect',item,tool});
   // All tool facts are now observable. The catalogue must distinguish these items.
   for(const item of tray){const target=D.items.find(x=>x.id===item),properties=Object.values(D.property);check(D.items.filter(q=>q.family===target.family&&properties.every(k=>q[k]===target[k])).length,1,'full tool signature identifies item');}
   if(i===6){
    const earlier=state.records[0].item;
    if(tray.includes(earlier)){
     const changed=E.act(state,{type:'identify',item:earlier,identity:tray.find(x=>x!==earlier)}),restored=E.restore(E.serialize(changed));
     archiveReidentification={caseIndex:i,action:{type:'identify',item:earlier,identity:tray.find(x=>x!==earlier)},acceptedIdentity:changed.identities[earlier],recovered:restored.recovered,restoredIndex:restored.state.index};
     if(restored.recovered)report.findings.push({candidate:true,id:'reidentifying-archived-relic-invalidates-valid-save',repro:archiveReidentification});
    }
   }
   act({type:'identify',item:candidates[0],identity:candidates[0]});act({type:'submit',item:candidates[0]});check(state.status,'receipt','normal submit advances case');
   const repeat=E.act(state,{type:'submit',item:candidates[0]});check(repeat.records,state.records,'receipt submission cannot duplicate record');
   const restored=E.restore(E.serialize(state));check(restored.recovered,false,'valid receipt save accepted');check(restored.state.records,state.records,'archive survives reload');
   report.cases.push({caseIndex:i,day:c.day,candidates,actualRecord:state.records.at(-1)});
   act({type:'next'});
  }
  check(state.status,'ending','all cases reach ending');const alternate=E.act(state,{type:'finish',choice:'archive'});check(alternate.status,'won','alternate ending is reachable');check(E.restore(E.serialize(alternate)).state,alternate,'alternate ending reload');act({type:'finish',choice:'harbor'});check(state.status,'won','legal ending selection wins');
  let failure=E.create(46817);const correct=independentCandidates(D,0,[])[0];for(const tool of D.tools)failure=E.act(failure,{type:'inspect',item:correct,tool});failure=E.act(failure,{type:'identify',item:correct,identity:(correct+1)%D.items.length});for(let i=0;i<6;i++){const before=failure.trust;failure=E.act(failure,{type:'submit',item:correct});check(failure.trust,before-1,'wrong label costs exactly one trust');check(failure.index,0,'mistake cannot advance case');}check(failure.status,'lost','six legal wrong submissions lose');const observations=JSON.parse(JSON.stringify(failure.observations));failure=E.act(failure,{type:'retry'});check(failure.status,'playing','retry returns to playable case');check(failure.observations,observations,'retry retains observed evidence');check(failure.trust,6,'retry restores trust');check(failure.mistakes,6,'retry preserves cumulative mistakes');
  for(const raw of ['{','null','[]','{"version":999}',JSON.stringify({...state,index:999}),JSON.stringify({...state,records:[]})])check(E.restore(raw).recovered,true,'corrupt save safely rejected');
  report.actions=actions;report.archiveReidentification=archiveReidentification;report.claims.push('Independent matching uses published request predicates, tool-revealable item properties and prior legal records; no author solution function or target-answer list. Entire campaign uses inspect/identify/submit/next/finish actions.');
  report.changedDuringReview=U.changed(slug,report.source);report.status=report.findings.length?'passed_with_candidate_findings':'passed';
 }catch(e){report.status='failed';report.error=e.stack;process.exitCode=1;}
 fs.writeFileSync(path.join(__dirname,'independent-relic-cabinet-results.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({status:report.status,checks:report.checks,cases:report.cases.length,findings:report.findings,error:report.error}));
}
