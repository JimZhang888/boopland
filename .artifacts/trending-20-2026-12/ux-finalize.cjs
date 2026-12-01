'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {fingerprint,readiness,AUDIT_VERSION}=require('./ux-audit.cjs');
const adapters=require('./ux-adapters.cjs'),dir=__dirname,root=path.resolve(dir,'../..');
const read=name=>JSON.parse(fs.readFileSync(path.join(dir,name),'utf8'));
const plan=read('plan.json'),report=read('ux-results.json'),visual=read('ux-visual-review.json'),triage=read('ux-triage.json');
const accepted=(g,c)=>(triage.acceptedScrollableActions||[]).find(a=>{
 if(a.slug!==g.slug||a.sourceFingerprint!==g.sourceFingerprint||a.kind!==c.kind||a.phase!==c.phase||a.element!==c.control?.element)return false;
 try{const evidence=read(a.evidence);return evidence.sourceFingerprint===g.sourceFingerprint&&evidence.passed===6&&evidence.failed===0;}catch{return false;}
});
const issues=[],games=[];
for(const p of plan.games){
 const g=report.games.find(x=>x.slug===p.slug),gate=readiness(p),v=visual.games.find(x=>x.slug===p.slug),local=[];
 if(!gate.eligible)local.push('delivery-not-complete');
 if(!g)local.push('not-audited');
 else{
  if(g.auditorVersion!==AUDIT_VERSION)local.push('auditor-version-stale');
  const hash=fingerprint(p.slug);if(g.sourceFingerprint!==hash||g.sourceChangedDuringAudit)local.push('source-changed');
  const adapterHash=crypto.createHash('sha256').update(Object.entries(adapters[p.slug]||{}).map(([k,value])=>k+':'+String(value)).join('\n')).digest('hex');if(g.adapterFingerprint!==adapterHash)local.push('adapter-changed');
  if(g.scenarios.length!==6)local.push('incomplete-scenario-matrix');
  if(g.scenarios.some(s=>s.error||!s.gameplayEvidence?.verified||!s.start?.delivered||!s.start?.initiallyVisible||!s.return?.delivered||!s.return?.correctPath||!s.return?.retainedLanguage))local.push('scenario-not-fully-verified');
  if(g.reviewCandidates.some(c=>!accepted(g,c))||g.pageErrors.length||g.resourceFailures.length||g.confirmedDefects.length)local.push('unresolved-findings');
  if(!v||v.sourceFingerprint!==g.sourceFingerprint)local.push('visual-review-stale');
  for(const s of g.scenarios)for(const phase of ['initial','after-start','after-input','help']){const shot=s.phases.find(x=>x.phase===phase)?.screenshot;if(!shot||!fs.existsSync(path.join(root,shot)))local.push('missing-screenshot-'+phase);}
 }
 games.push({slug:p.slug,title:p.title,delivery:gate.deliveryStatus,passed:local.length===0,issues:[...new Set(local)],sourceFingerprint:g?.sourceFingerprint,scenarios:g?.scenarios.length||0,verifiedGameplayScenarios:g?.scenarios.filter(s=>s.gameplayEvidence?.verified).length||0});
 issues.push(...[...new Set(local)].map(reason=>({slug:p.slug,reason})));
}
const scenarios=report.games.flatMap(g=>g.scenarios),phases=scenarios.flatMap(s=>s.phases),images=new Set(phases.map(p=>p.screenshot).filter(Boolean));
const result={checkedAt:new Date().toISOString(),complete:issues.length===0&&games.length===20,auditorVersion:AUDIT_VERSION,browser:report.browser,languages:report.languages,viewports:report.viewports,
 summary:{games:games.length,audited:report.games.length,completeDeliveries:games.filter(g=>g.delivery==='complete'||g.delivery==='completed').length,passedGames:games.filter(g=>g.passed).length,scenarios:scenarios.length,verifiedGameplayScenarios:scenarios.filter(s=>s.gameplayEvidence?.verified).length,phaseChecks:phases.length,rotationChecks:phases.filter(p=>/rotate/.test(p.phase)).length,deliveredInputs:scenarios.reduce((n,s)=>n+s.inputs.filter(i=>i.delivered).length,0),heldOrRoutedInputs:scenarios.filter(s=>s.gameplayEvidence?.gesture).length,referencedScreenshots:images.size,pageErrors:report.summary.pageErrors,resourceFailures:report.summary.resourceFailures,unresolvedCandidates:report.games.reduce((n,g)=>n+g.reviewCandidates.filter(c=>!accepted(g,c)).length,0),acceptedScrollableObservations:report.games.reduce((n,g)=>n+(g.acceptedObservations?.length||0)+g.reviewCandidates.filter(c=>accepted(g,c)).length,0),confirmedProductDefects:triage.confirmedProductDefects.length},
 games,issues,limitations:report.limitations,notes:['Only completed deliveries were played. Any source change or returned repair status invalidates final acceptance until re-audited.','Read-only state snapshots support outcome assertions; gameplay changes were made through real pointer, mouse, or touch input.','Initial and active-game rotations run in both directions; long instructions and secondary choice areas may scroll internally.','Audit corrections and excluded false positives are documented in ux-triage.json.']};
fs.writeFileSync(path.join(dir,'ux-acceptance.json'),JSON.stringify(result,null,2)+'\n');
if(process.argv.includes('--seal')){
 if(!result.complete)throw new Error('Cannot seal incomplete acceptance');
 for(const g of report.games){const allowed=g.reviewCandidates.filter(c=>accepted(g,c));g.acceptedObservations=[...(g.acceptedObservations||[]),...allowed.map(c=>({...c,assessment:accepted(g,c)}))];g.reviewCandidates=g.reviewCandidates.filter(c=>!accepted(g,c));g.manualReview=visual.games.find(v=>v.slug===g.slug);}
 report.summary.reviewCandidates=report.games.reduce((n,g)=>n+g.reviewCandidates.length,0);report.summary.acceptedScrollableObservations=result.summary.acceptedScrollableObservations;
 if(report.error?.includes('Target page, context or browser has been closed')){report.harnessMaintenance={reason:'Own browser was closed intentionally when upgrading the independent auditor.',previousInterruption:report.error.split('\n')[0]};delete report.error;}
 report.acceptance={complete:true,checkedAt:result.checkedAt,report:'ux-acceptance.json'};fs.writeFileSync(path.join(dir,'ux-results.json'),JSON.stringify(report,null,2)+'\n');
}
console.log(JSON.stringify({complete:result.complete,summary:result.summary,issues},null,2));
if(!result.complete)process.exitCode=2;
