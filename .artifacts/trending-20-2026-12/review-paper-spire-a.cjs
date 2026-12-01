const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {finalSnapshot,saveEvidence,annotate,base}=require('./review-a-helpers.cjs');
const game=finalSnapshot('paper-spire'),E=game.engine;
const packed=s=>{const data=JSON.stringify(s);return JSON.stringify({version:1,data,checksum:E.hash(data)});};
function battle(){const s=E.createGame('INDEPENDENT-PAPER');assert.ok(E.dispatch(s,{type:'enter',lane:E.legalNodes(s)[0].lane}).ok);return s;}
function conservation(s){if(s.battle){const all=['draw','hand','discard','exhaust'].flatMap(k=>s.battle[k]);assert.equal(new Set(all).size,s.deck.length);assert.deepEqual(all.slice().sort((a,b)=>a-b),s.deck.map(c=>c.uid).sort((a,b)=>a-b));}assert.ok(Number.isInteger(s.player.energy)&&s.player.energy>=0);assert.ok(Number.isInteger(s.player.gold)&&s.player.gold>=0);}
const invalid=['toString','constructor','__proto__',['strike'],[['strike']],{},null,17];let rejected=0,atomicFailures=0;
for(const id of invalid){
 const s=battle(),uid=s.battle.hand[0];s.deck.find(c=>c.uid===uid).id=id;const before=JSON.stringify(s);
 assert.equal(E.restore(packed(s)),null);rejected++;assert.equal(E.dispatch(s,{type:'play',uid,target:0}).ok,false);assert.equal(JSON.stringify(s),before);assert.ok(Number.isFinite(s.player.energy));atomicFailures++;
}
// Independently compute per-hit rounding, first-attack bell, block absorption and piercing.
let damageChecks=0;
const definitions={strike:{base:[7,10],hits:1},flurry:{base:[3,4],hits:3},needle:{base:[17,23],hits:1,pierce:true},ram:{base:[3,7],hits:1,bash:true},echo:{base:[11,15],hits:1,all:true}};
for(const [id,d] of Object.entries(definitions))for(const up of [false,true])for(const strength of [0,2])for(const weak of [0,1])for(const vulnerable of [0,2])for(const block of [0,7,50])for(const bell of [false,true]){
 const s=battle(),uid=s.battle.hand[0],c=s.deck.find(c=>c.uid===uid);c.id=id;c.up=up;
 s.player.status.strength=strength;s.player.status.weak=weak;s.player.block=11;s.player.energy=3;if(bell)s.relics.push('bell');
 s.battle.enemies[0].hp=s.battle.enemies[0].maxHp=500;s.battle.enemies[0].block=block;s.battle.enemies[0].status.vulnerable=vulnerable;
 if(d.all)s.battle.enemies.push(E.clone(s.battle.enemies[0]));
 const perHit=Array.from({length:d.hits},(_,i)=>Math.floor((d.base[+up]+strength+(d.bash?11:0)+(bell&&i===0?3:0))*(weak?.75:1)*(vulnerable?1.5:1)));
 let guard=block,loss=0;for(const damage of perHit){const absorbed=d.pierce?0:Math.min(guard,damage);guard-=absorbed;loss+=damage-absorbed;}
 assert.equal(E.cardDamage(s,c,s.battle.enemies[0]),perHit.reduce((a,b)=>a+b,0));
 const preview=E.previewCard(s,c,0);assert.deepEqual(preview.map(row=>row[1]),perHit.map(n=>d.all?`${n} / ${n}`:String(n)));
 const cost=E.CARD[id].cost;assert.ok(E.dispatch(s,{type:'play',uid,target:0}).ok);assert.equal(s.player.energy,3-cost);
 for(const enemy of s.battle.enemies){assert.equal(enemy.hp,500-loss);assert.equal(enemy.block,guard);}conservation(s);damageChecks++;
}
// Monitor the author policy's complete run, with state changes allowed only inside dispatch.
let live=null,expected=null,legalActions=0,plays=0,saveChecks=0,duplicateRejections=0;const phases={};
const api={...E};
api.createGame=(...args)=>{live=E.createGame(...args);expected=JSON.stringify(live);return live;};
api.dispatch=(s,a)=>{
 if(s!==live)return E.dispatch(s,a);assert.equal(JSON.stringify(s),expected,'solver performed a state edit outside dispatch');
 const before=E.clone(s),card=a.type==='play'?s.deck.find(c=>c.uid===a.uid):null;
 if(a.type==='enter'){
  assert.equal(s.phase,'map');const candidate=s.maps[s.act][s.row+1].find(n=>n.lane===a.lane);assert.ok(candidate);assert.ok(s.row<0||candidate.type==='boss'||Math.abs(candidate.lane-s.lane)<=1);
 }
 const result=E.dispatch(s,a);assert.equal(result.ok,true);legalActions++;if(a.type==='play'){plays++;const effect=E.CARD[card.id].effects.find(e=>e[0]==='energy');assert.equal(s.player.energy,before.player.energy-E.CARD[card.id].cost+(effect?effect[card.up?2:1]:0));}
 if(a.type==='buy')assert.equal(s.player.gold,before.player.gold-(a.kind==='relic'?85:before.shop.cards[a.index].cost));
 if(a.type==='remove')assert.equal(s.player.gold,before.player.gold-50);
 if(a.type==='reward')assert.equal(s.deck.length,before.deck.length+(a.index>=0?1:0));
 conservation(s);assert.ok(E.validate(s));assert.deepEqual(E.restore(E.serialize(s)),s);saveChecks++;
 if(!phases[s.phase])phases[s.phase]=E.clone(s);
 // Replay only single-use commands; drawing may legitimately bring a played card back.
 if(['reward','rest','upgrade','event','leave','buy','remove'].includes(a.type)){
  const after=JSON.stringify(s);assert.equal(E.dispatch(s,a).ok,false);assert.equal(JSON.stringify(s),after);duplicateRejections++;
 }
 expected=JSON.stringify(s);return result;
};
const moduleObject={exports:{}};vm.runInNewContext(fs.readFileSync(path.join(game.snapshot,'solver.cjs'),'utf8'),{module:moduleObject,exports:moduleObject.exports,require:id=>{assert.equal(id,'./engine.js');return api;},console,process:{argv:[]}}, {filename:'observed-paper-solver.cjs'});
const run=moduleObject.exports.run('PAPER');assert.equal(run.state.phase,'won');assert.equal(run.state.history.length,24);assert.equal(run.state.stats.bosses,3);assert.equal(JSON.stringify(run.state),expected);assert.ok(plays>60);
for(const place of ['reward','shop'])for(const id of invalid){const s=E.clone(phases[place]);if(place==='reward')s.reward.cards[0]=id;else s.shop.cards[0].id=id;assert.equal(E.restore(packed(s)),null);rejected++;const before=JSON.stringify(s);assert.equal(E.dispatch(s,place==='reward'?{type:'reward',index:0}:{type:'buy',index:0,kind:'card'}).ok,false);assert.equal(JSON.stringify(s),before);atomicFailures++;}
// A complete old-format, legitimately reached battle survives unchanged on the fixed engine.
const old=require(path.join(base,'rule-review-a-snapshots/paper-spire/4d00be1692aa/engine.js')),legacy=old.createGame('LEGACY-INDEPENDENT');old.dispatch(legacy,{type:'enter',lane:old.legalNodes(legacy)[0].lane});const loaded=E.restore(old.serialize(legacy));assert.deepEqual(loaded,legacy);const action={type:'endTurn'};old.dispatch(legacy,action);E.dispatch(loaded,action);assert.deepEqual(loaded,legacy);
const report={slug:game.slug,revision:game.revision,sourceUnchanged:game.unchanged(),originalReproductionRejected:true,malformedSaveCasesRejected:rejected,invalidActionsAtomic:atomicFailures,independentDamageScenarios:damageChecks,completeCampaigns:1,legalActions,playedCards:plays,bosses:run.state.stats.bosses,nodes:run.state.history.length,saveRoundTrips:saveChecks,duplicateRejections,legacySaveAndNextActionIdentical:true,externalStateMutations:false,authorTestReview:'Read solver, engine tests and browser action dispatcher. Browser full run maps the complete legal trace to visible clicks, then compares snapshots with the rule engine. Independent monitor allowed campaign mutations only inside real dispatch; no edited HP/gold/energy/progress clear.'};
saveEvidence('paper-spire-rules-a.json',report);const file=path.join(base,'rule-review-a.json'),review=JSON.parse(fs.readFileSync(file,'utf8')),finding=review.findings.find(f=>f.id==='A-PS-01');finding.status='resolved';finding.resolution={revision:game.revision,retestedAt:new Date().toISOString(),originalReproductionRejected:true,malformedSaveCasesRejected:rejected,invalidActionsAtomic:atomicFailures,legacyCompatible:true,evidence:'paper-spire-rules-a.json'};fs.writeFileSync(file,JSON.stringify(review,null,2));
annotate(game.slug,{status:'complete-fixed-and-retested',revision:game.revision,reviewedAt:new Date().toISOString(),productionSourceUnchanged:game.unchanged(),findings:['A-PS-01'],independentValidation:report,evidence:['paper-spire-rules-a.json'],limits:['Campaign planning policy is the author\'s, independently monitored; damage/rounding/block oracle is separately written.','Human duration was not measured.']});console.log(JSON.stringify(report,null,2));
