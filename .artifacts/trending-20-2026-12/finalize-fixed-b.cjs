'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),U=require('./review-b-utils.cjs');
const exact=JSON.parse(fs.readFileSync(path.join(__dirname,'save-fix-verification-b.json'),'utf8'));
for(const slug of process.argv.slice(2)){
 const previous=JSON.parse(fs.readFileSync(U.reportPath,'utf8')).games.find(g=>g.slug===slug);
 assert(previous,'B-scope game required');
 const check=exact.games.find(g=>g.slug===slug),normal=JSON.parse(fs.readFileSync(path.join(__dirname,'independent-'+slug+'-results.json'),'utf8'));
 assert.equal(check.status,'passed');assert.equal(normal.status,'passed');assert.equal(check.engineSha256,normal.source.sha256['engine.js']);
 assert.deepEqual(U.changed(slug,normal.source),[],'all delivered sources unchanged since valid-flow recheck');
 const findings=(previous.findings||[]).map(f=>f.confirmed?{...f,resolution:'verified_fixed',fixVerification:{verifiedAt:new Date().toISOString(),engineSha256:check.engineSha256,originalRepros:check.cases,exactReproChecks:check.checks,normalFlowAssertions:normal.checks,exactReproCommand:'node .artifacts/trending-20-2026-12/verify-original-save-repros-b.cjs',normalFlowCommand:'node .artifacts/trending-20-2026-12/independent-'+slug+'.cjs'}}:f);
 const summary=U.record(slug,{status:'passed',findings,source:normal.source,verification:{...previous.verification,assertions:normal.checks,changedSourceFiles:[],repairRechecked:true}});
 console.log(JSON.stringify({slug,normalFlowAssertions:normal.checks,originalReproChecks:check.checks,summary}));
}
