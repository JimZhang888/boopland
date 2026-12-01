const assert=require('node:assert/strict');
const {finalSnapshot,saveEvidence,annotate}=require('./review-a-helpers.cjs');
const game=finalSnapshot('peg-expedition'),E=game.engine;
let scoreChecks=0,physicsChecks=0,duplicateChecks=0,restores=0,decisions=0;
const state=E.newRun('INDEPENDENT-PHYSICS');E.chooseRoute(state,0);E.launch(state,.25);
const initial=E.clone(state.shot),dt=1/120;
for(let n=1;n<=6;n++){
 E.advance(state,dt);
 assert.ok(Math.abs(state.shot.x-(initial.x+n*initial.vx*dt))<1e-9);
 assert.ok(Math.abs(state.shot.y-(initial.y+n*initial.vy*dt+420*dt*dt*n*(n+1)/2))<1e-9);
 assert.equal(state.shot.hits,0);physicsChecks++;
}
// Test-specific wall fixture; it is never used as campaign evidence.
state.shot.x=349;state.shot.y=26;state.shot.vx=500;state.shot.vy=0;
E.advance(state,dt);assert.equal(state.shot.x,350);assert.equal(state.shot.vx,-410);physicsChecks++;
for(const [type,power] of Object.entries({stone:4,needle:3,ward:3,bloom:3,comet:5}))for(let level=1;level<=3;level++)for(const crit of [false,true])for(const lens of [false,true])for(const compass of [false,true]){
 const s=E.newRun('SCORE');s.relics=[...(lens?['lens']:[]),...(compass?['compass']:[])];
 const shot={orb:{type,level},hits:17,crit,bonus:16};
 const mult=crit?((type==='needle'?3:2)+(lens?.5:0)):1;
 assert.equal(E.shotDamage(s,shot),Math.round(17*(power+2*(level-1))*mult+16+(compass?12:0)));scoreChecks++;
}
function settle(s){for(let i=0;i<1450&&['shot','enemy'].includes(s.phase);i++)E.advance(s,E.DT);assert.ok(!['shot','enemy'].includes(s.phase));}
function chooseShot(s){
 let best;
 for(let h=0;h<s.hand.length;h++)for(let k=0;k<=24;k++){
  const p=E.clone(s),angle=-1.1+2.2*k/24;assert.ok(E.launch(p,angle,h));settle(p);
  const damage=s.enemies.reduce((n,e,i)=>n+e.hp-p.enemies[i].hp,0);
  const score=damage+3*(p.hp-s.hp)+(p.phase==='reward'?50:0)-(p.phase==='lost'?10000:0);
  if(!best||score>best.score)best={h,angle,score};
 }
 return best;
}
function checkpoint(s){
 assert.equal(E.valid(s),true);const r=E.restore(E.serialize(s));assert.deepEqual(r,s);restores++;
 if(['combat','shot','enemy'].includes(s.phase)){
  const piles=[...s.hand,...s.draw,...s.discard];assert.equal(piles.length,s.deck.length);assert.deepEqual([...piles].sort((a,b)=>a-b),s.deck.map(o=>o.id).sort((a,b)=>a-b));
 }
 assert.ok(Number.isFinite(s.gold)&&s.gold>=0);assert.ok(s.hp>=0&&s.hp<=s.maxHp);
 return r;
}
let s=E.newRun('INDEPENDENT-PEG-A'),shopVisits=0,shots=0,midFlightComparisons=0,rewardCount=0;
while(!['won','lost'].includes(s.phase)&&decisions<500){
 decisions++;
 if(s.phase==='map'){
  // Exercise a real shop once per act as well as camps and the ruin event.
  const choose=s.node===2&&s.hp>=90&&s.gold>=50?1:0;assert.ok(E.chooseRoute(s,choose));
 }else if(s.phase==='combat'){
  const pick=chooseShot(s);assert.ok(E.launch(s,pick.angle,pick.h));shots++;
  const before=E.serialize(s);assert.equal(E.launch(s,0,0),false);assert.equal(E.serialize(s),before);duplicateChecks++;
  E.advance(s,.217);const restored=checkpoint(s);settle(s);settle(restored);assert.deepEqual(restored,s);midFlightComparisons++;
 }else if(s.phase==='reward'){
  const upgrade=s.rewards.findIndex(r=>r.kind==='upgrade'),relic=s.rewards.findIndex(r=>r.kind==='relic'),heal=s.rewards.findIndex(r=>r.kind==='heal');
  const target=s.deck.filter(o=>o.level<3).sort((a,b)=>a.level-b.level||a.id-b.id)[0];
  const index=s.hp<55&&heal>=0?heal:upgrade>=0&&target?upgrade:relic>=0?relic:heal>=0?heal:1;
  assert.ok(E.takeReward(s,index,target?.id));rewardCount++;const before=E.serialize(s);assert.equal(E.takeReward(s,index,target?.id),false);assert.equal(E.serialize(s),before);duplicateChecks++;
 }else if(s.phase==='rest'){
  const target=s.deck.find(o=>o.level<3);assert.ok(E.rest(s,s.hp<85||!target?0:1,target?.id));
 }else if(s.phase==='event')assert.ok(E.eventChoice(s,s.hp>70?1:0));
 else if(s.phase==='shop'){
  shopVisits++;
  const target=s.deck.filter(o=>o.level<3).sort((a,b)=>a.level-b.level)[0];
  if(s.hp<s.maxHp&&s.gold>=20){assert.ok(E.buy(s,'heal'));const before=E.serialize(s);assert.equal(E.buy(s,'heal'),false);assert.equal(E.serialize(s),before);duplicateChecks++;}
  if(target&&s.gold>=30)assert.ok(E.buy(s,'upgrade',target.id));
  assert.ok(E.leaveShop(s));
 }else throw Error(s.phase);
 s=checkpoint(s);
}
assert.equal(s.phase,'won');assert.equal(s.stats.nodes,24);assert.equal(s.stats.wins,18);assert.equal(rewardCount,18);assert.ok(shots>35);
const frozen=E.serialize(s);E.advance(s,30);assert.equal(E.launch(s,0),false);assert.equal(E.takeReward(s,0),false);assert.equal(E.serialize(s),frozen);
const corrupts=[x=>x.deck[0].type=['stone'],x=>x.deck[0].type='toString',x=>x.relics=['constructor'],x=>x.deck.push({...x.deck[0]}),x=>x.hp=-1,x=>x.phase='won',x=>x.stats.nodes=24,x=>x.rng=0];
for(const corrupt of corrupts){const c=E.newRun('BAD');corrupt(c);assert.equal(E.restore(E.serialize(c)),null);}
const report={slug:game.slug,revision:game.revision,sourceUnchanged:game.unchanged(),scoreChecks,physicsChecks,completeCampaigns:1,independentPolicy:true,decisions,shots,shopVisits,rewards:rewardCount,nodes:s.stats.nodes,battles:s.stats.wins,hits:s.stats.hits,finalHp:s.hp,midFlightComparisons,saveRestores:restores,duplicateChecks,corruptSavesRejected:corrupts.length,authorTestReview:'Full engine/browser tests inspected. Campaigns launch actual shots and advance fixed-step physics; HP/progress mutations exist only in explicitly named isolated boundary fixtures. UI frame loop gates advancement on started, overlay hidden and document visible.'};
saveEvidence('peg-rules-a.json',report);annotate(game.slug,{status:'complete-no-major-findings',revision:game.revision,reviewedAt:new Date().toISOString(),productionSourceUnchanged:game.unchanged(),findings:[],independentValidation:report,evidence:['peg-rules-a.json'],limits:['Analytic free-flight/restitution/scoring oracles cover selected mechanics, not a second full physics engine.','Human session duration was not measured.']});console.log(JSON.stringify(report,null,2));
