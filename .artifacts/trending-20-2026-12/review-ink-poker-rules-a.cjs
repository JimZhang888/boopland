const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {finalSnapshot,saveEvidence,annotate,base}=require('./review-a-helpers.cjs');
const game=finalSnapshot('ink-poker'),E=game.engine;
const previous=require(path.join(base,'rule-review-a-snapshots/ink-poker/c48a05cdc8fe/engine.js'));
assert.equal(E.evaluate.toString(),previous.evaluate.toString(),'full independent enumeration remains applicable only if evaluator is unchanged');
function packed(s){const data=JSON.stringify(s);let checksum=2166136261;for(const c of data){checksum^=c.charCodeAt(0);checksum=Math.imul(checksum,16777619);}return JSON.stringify({version:1,data,checksum:checksum>>>0});}
function fixture(cards,stamps=[]){const s=E.newGame('FIXTURE');s.stamps=stamps;s.hand=s.deck.slice(0,8).map(c=>c.id);s.draw=s.deck.slice(8).map(c=>c.id);s.spent=[];cards.forEach((c,i)=>Object.assign(s.deck[i],{rank:c[0],suit:c[1],mark:c[2]||'plain'}));return {s,ids:s.hand.slice(0,cards.length)};}
let scoringFixtures=0;
const score=(f,expected)=>{const p=E.preview(f.s,f.ids);assert.equal(p.ok,true);assert.equal(p.score,expected);scoringFixtures++;return p;};
const decorated=fixture([[2,'S','etch'],[3,'H','foil'],[4,'C','glass'],[5,'D'],[6,'S']],['margin','press','binding']);score(decorated,1941);decorated.s.stamps=['press','margin','binding'];score(decorated,1738);
const pair=fixture([[8,'S'],[8,'H'],[14,'D','glass'],[11,'C'],[2,'D']]);score(pair,52);pair.s.levels.pair=2;score(pair,164);pair.s.stamps=['petal','charcoal'];score(pair,228);
score(fixture([[14,'S'],[2,'H'],[3,'C'],[4,'D'],[5,'S']]),220);
score(fixture([[7,'S'],[7,'H'],[7,'C'],[7,'D'],[7,'S']]),1550);
score(fixture([[7,'H'],[7,'H'],[7,'H'],[7,'H'],[7,'H']]),3120);
score(fixture([[3,'C'],[3,'C'],[3,'C'],[4,'C'],[4,'C']]),1884);
let shop=E.newGame('PAPER');while(shop.phase==='play')assert.ok(E.play(shop,E.bestHand(shop).ids).ok);assert.equal(shop.phase,'shop');
const invalid=['toString','constructor','__proto__',['margin'],[['margin']],{},null,3];let rejectedSaves=0,atomicFailures=0;
for(const id of invalid)for(const kind of ['offer','owned']){
 const s=E.clone(shop);if(kind==='offer')s.shop.offers[0].id=id;else s.stamps[0]=id;
 assert.equal(E.deserialize(packed(s)),null);rejectedSaves++;
 const before=JSON.stringify(s);assert.equal((kind==='offer'?E.buyStamp(s,0):E.sell(s,id)).ok,false);assert.equal(JSON.stringify(s),before);atomicFailures++;
}
for(const bad of ['toString','constructor','__proto__',['etch'],[['remove']],null,3]){
 const s=E.clone(shop),before=JSON.stringify(s);assert.equal(E.editCard(s,s.deck[0].id,bad).ok,false);assert.equal(JSON.stringify(s),before);atomicFailures++;
}
// Observe the author's normal public-API client, disallowing unreported state edits.
let live=null,expected=null,apiCalls=0,plays=0,roundTrips=0,phaseFailures=0;
function conserve(s){const ids=s.deck.map(c=>c.id).sort(),all=[...s.hand,...s.draw,...s.spent].sort();assert.deepEqual(all,ids);assert.equal(new Set(all).size,ids.length);assert.ok(Number.isInteger(s.money)&&s.money>=0);}
const proxy={...E};
for(const [name,fn] of Object.entries(E))if(typeof fn==='function')proxy[name]=(...args)=>{
 const monitored=args[0]===live&&live!==null;if(monitored)assert.equal(JSON.stringify(live),expected,'solver changed state outside engine: '+name);
 const before=monitored?JSON.stringify(live):null,p=name==='play'&&monitored?E.preview(live,args[1]):null,oldScore=live?.score,oldTotal=live?.totalScore;
 const result=fn(...args);
 if(name==='newGame'){live=result;expected=JSON.stringify(live);}
 else if(monitored){
  apiCalls++;if(result?.ok===false){assert.equal(JSON.stringify(live),before);phaseFailures++;}
  if(name==='play'&&result.ok){assert.equal(live.score-oldScore,p.score);assert.equal(live.totalScore-oldTotal,p.score);assert.deepEqual(result.preview,p);plays++;}
  conserve(live);expected=JSON.stringify(live);
 }
 return result;
};
const moduleObject={exports:{}};vm.runInNewContext(fs.readFileSync(path.join(game.snapshot,'simulation.cjs'),'utf8'),{module:moduleObject,exports:moduleObject.exports,require:id=>{assert.equal(id,'./engine.js');return proxy;},console,process:{argv:[]}}, {filename:'observed-ink-simulation.cjs'});
const run=moduleObject.exports.simulate('PAPER',{checkpoint(s){conserve(s);assert.deepEqual(E.deserialize(E.serialize(s)),s);roundTrips++;}});
assert.equal(run.state.phase,'won');assert.equal(run.state.wins,24);assert.equal(JSON.stringify(run.state),expected);assert.ok(plays>=24);
const report={slug:game.slug,revision:game.revision,sourceUnchanged:game.unchanged(),scoringFixtures,reusedIndependentEnumeration:{hands:2598960,oldRevision:'c48a05cdc8fe',evaluatorFunctionIdentical:true,evidence:'ink-poker-enumeration-a.json'},originalTwoReproductionsRejected:true,rejectedSemanticSaves:rejectedSaves,invalidTransactionsAtomic:atomicFailures,fullCampaigns:1,clearedChallenges:run.state.wins,scoredPlays:plays,monitoredAPICalls:apiCalls,saveRoundTrips:roundTrips,failedCampaignTransactionsAtomic:phaseFailures,externalStateMutations:false,authorTestReview:'Author simulation inspected and run with public API state-mutation monitoring; preview score equals each real score increase. The 24-trial campaign does not patch money/levels/deck/progress.'};
saveEvidence('ink-poker-rules-a.json',report);
const file=path.join(base,'rule-review-a.json'),review=JSON.parse(fs.readFileSync(file,'utf8')),finding=review.findings.find(f=>f.id==='A-IP-01');finding.status='resolved';finding.reproduction=["Legally reach shop with play(bestHand). Mutate s.shop.offers[0].id='toString'; a correctly checksummed old save was accepted and buyStamp(s,0) set money=NaN.","Mutate s.stamps[0]='toString'; old deserialize accepted it and sell(s,'toString') set money=NaN."];finding.resolution={revision:game.revision,retestedAt:new Date().toISOString(),originalTwoReproductionsRejected:true,rejectedSemanticSaves:rejectedSaves,atomicInvalidTransactions:atomicFailures,evidence:'ink-poker-rules-a.json'};fs.writeFileSync(file,JSON.stringify(review,null,2));
annotate(game.slug,{status:'complete-fixed-and-retested',revision:game.revision,reviewedAt:new Date().toISOString(),productionSourceUnchanged:game.unchanged(),findings:['A-IP-01'],independentValidation:report,evidence:['ink-poker-enumeration-a.json','ink-poker-rules-a.json'],limits:['Full enumeration was reused after exact evaluator-function comparison; all changed ID/transaction paths were freshly tested.','Campaign policy is the author\'s, independently monitored; human duration was not measured.']});console.log(JSON.stringify(report,null,2));
