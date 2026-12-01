const assert=require('node:assert/strict'),path=require('node:path');
const {finalSnapshot,saveEvidence,annotate}=require('./review-a-helpers.cjs');
const game=finalSnapshot('ricochet-delvers'),E=game.engine,{pilot}=require(path.join(game.snapshot,'simulation.cjs'));
let sweepChecks=0,fusionChecks=0,damageChecks=0,saves=0,pausedChecks=0,duplicates=0;
for(let i=0;i<1000;i++){
 const r=2+i%40,y=r*(.01+(i%100)/120),L=150,angle=i*2.39996323,cx=13+i%23,cy=-17+i%11;
 const rotate=(x,y)=>[cx+x*Math.cos(angle)-y*Math.sin(angle),cy+x*Math.sin(angle)+y*Math.cos(angle)];
 const a=rotate(-L,y),b=rotate(L,y),expected=(L-Math.sqrt(r*r-y*y))/(2*L);
 assert.ok(Math.abs(E.sweepCircle(...a,...b,cx,cy,r)-expected)<1e-10);sweepChecks++;
 const missA=rotate(-L,r+1),missB=rotate(L,r+1);assert.equal(E.sweepCircle(...missA,...missB,cx,cy,r),null);sweepChecks++;
}
// Isolated recipes test material conservation, including pre-existing output.
for(const [index,recipe] of E.RECIPES.entries())for(let a=1;a<=4;a++)for(let b=1;b<=4;b++)for(let out=0;out<=2;out++)for(const active of [true,false]){
 const s=E.createGame(1);s.phase='forge';s.inventory=[{type:recipe.a,mass:a},{type:recipe.b,mass:b},...(out?[{type:recipe.out,mass:out}]:[]),{type:'echo',mass:1}].filter((o,i,all)=>all.findIndex(x=>x.type===o.type)===i);
 // Use a distinct ballast, avoiding recipe input overlap.
 const ballast=E.BASE_TYPES.find(t=>![recipe.a,recipe.b,recipe.out].includes(t));s.inventory=s.inventory.filter(o=>[recipe.a,recipe.b,recipe.out].includes(o.type));s.inventory.push({type:ballast,mass:1});s.equipped=active?[recipe.a,ballast]:[ballast];
 const total=s.inventory.reduce((n,o)=>n+o.mass,0);assert.ok(E.fuse(s,index));assert.equal(s.inventory.reduce((n,o)=>n+o.mass,0),total);assert.equal(s.inventory.find(o=>o.type===recipe.out).mass,a+b+out);assert.ok(!s.inventory.some(o=>o.type===recipe.a||o.type===recipe.b));
 const before=E.serialize(s);assert.equal(E.fuse(s,index),false);assert.equal(E.serialize(s),before);fusionChecks++;
}
for(const type of Object.keys(E.TYPES))for(const mass of [1,2,3,5])for(const guard of [false,true]){
 const s=E.createGame(7);E.startWave(s);s.autoFire=false;s.enemies=[];
 const e=E.makeEnemy(s,false,{kind:guard?'guard':'grub',x:300,y:180,hp:1000,maxHp:1000,speed:0});
 const b=E.launch(s,type,mass,300,240,0,-435);const expected=(9+mass*3.5)*(guard&&!E.TYPES[type].pierce&&!E.TYPES[type].freeze?.72:1);
 E.impact(s,b,e);assert.ok(Math.abs(e.hp-(1000-expected))<1e-10);damageChecks++;
}
let s=E.createGame(726031);assert.ok(E.startWave(s));let count=0,rewards=0,bases=0,liveFusions=0,continuations=0;
while(!['victory','defeat'].includes(s.phase)&&count<300000){
 if(s.phase==='battle'){
  const input=pilot(s);const old={x:s.hero.x,y:s.hero.y};E.step(s,input);count++;
  assert.ok(Math.hypot(s.hero.x-old.x,s.hero.y-old.y)<=225/120+1e-8);assert.ok(Number.isFinite(s.castle)&&s.castle>=0&&s.castle<=s.maxCastle);
  if(count%2000===0&&s.phase==='battle'){
   assert.ok(E.validate(s));const restored=E.restore(E.serialize(s));assert.deepEqual(restored,s);saves++;
   E.pause(restored,true);const before=E.serialize(restored);E.advance(restored,.25,{fire:true,moveX:1,pulse:true});assert.equal(E.pulse(restored),false);assert.equal(E.serialize(restored),before);pausedChecks++;E.pause(restored,false);
   for(let n=0;n<10&&s.phase==='battle';n++){const input=pilot(s);E.step(s,input);E.step(restored,input);count++;assert.deepEqual(restored,s);continuations++;}
   s=restored;
  }
 }else if(s.phase==='reward'){
  const beforeMass=E.totalEssence(s),beforeHp=s.castle;
  let index=s.castle<s.maxCastle*.47?2:s.offers.findIndex(o=>o.kind==='orb'&&['mist','ember','frost','spark','thorn','bloom'].includes(o.type));if(index<0)index=0;const offer={...s.offers[index]};
  assert.ok(E.chooseReward(s,index));rewards++;assert.equal(E.totalEssence(s),beforeMass+(offer.kind==='orb'?1:0));assert.equal(s.castle,offer.kind==='repair'?Math.min(s.maxCastle,beforeHp+45):beforeHp);
  const after=E.serialize(s);assert.equal(E.chooseReward(s,index),false);assert.equal(E.serialize(s),after);duplicates++;
 }else if(s.phase==='base'){
  const kind=s.castle<s.maxCastle*.62?'garden':s.base.workshop===0?'workshop':'tower',n=s.base[kind];assert.ok(E.chooseBase(s,kind));assert.equal(s.base[kind],n+1);bases++;
  const after=E.serialize(s);assert.equal(E.chooseBase(s,kind),false);assert.equal(E.serialize(s),after);duplicates++;
 }else if(s.phase==='forge'){
  for(const index of [0,5,3,2,1,4]){const before=E.serialize(s),total=E.totalEssence(s);if(E.fuse(s,index))liveFusions++;else assert.equal(E.serialize(s),before);assert.equal(E.totalEssence(s),total);}
  while(s.equipped.length>3)assert.ok(E.equip(s,s.equipped.at(-1)));
  const desired=s.inventory.slice().sort((a,b)=>(b.mass+(['mist','voltaic','briar'].includes(b.type)?8:0))-(a.mass+(['mist','voltaic','briar'].includes(a.type)?8:0))).slice(0,3).map(o=>o.type);
  for(const type of [...s.equipped])if(!desired.includes(type)&&s.equipped.length>1)assert.ok(E.equip(s,type));
  for(const type of desired)if(!s.equipped.includes(type))assert.ok(E.equip(s,type));
  assert.ok(E.startWave(s));const after=E.serialize(s);assert.equal(E.startWave(s),false);assert.equal(E.serialize(s),after);duplicates++;
 }else throw Error(s.phase);
}
assert.equal(s.phase,'victory');assert.equal(s.stats.waves,20);assert.equal(s.stats.bosses,4);assert.equal(rewards,19);assert.equal(bases,3);assert.ok(s.stats.shots>2000);assert.ok(E.validate(s));
const mutations=[x=>x.inventory[0].type=['ember'],x=>x.inventory[0].type='toString',x=>x.equipped[0]=['ember'],x=>x.inventory[0].mass=0,x=>x.stats.waves=20,x=>x.base.garden=4,x=>x.rng=0,x=>x.phase='victory'];
for(const mutate of mutations){const bad=E.createGame(1);mutate(bad);assert.equal(E.restore(E.serialize(bad)),null);}
const report={slug:game.slug,revision:game.revision,sourceUnchanged:game.unchanged(),sweepChecks,fusionChecks,damageChecks,legalFullCampaigns:1,actualPhysicsSteps:count,simulatedCombatSeconds:+(s.tick/120).toFixed(3),waves:s.stats.waves,bosses:s.stats.bosses,shots:s.stats.shots,kills:s.stats.kills,rewards,bases,liveFusions,saveRoundTrips:saves,exactResumedPhysicsSteps:continuations,pauseChecks:pausedChecks,duplicateChecks:duplicates,corruptSavesRejected:mutations.length,policy:'Author aim/movement pilot is reused. Campaign progression, reward/fusion accounting, movement bounds and restoration were independently orchestrated and asserted. No direct combat/progress mutation is used in this campaign.',authorTestReview:'Read engine tests and campaign source; browser tests restore checkpoints from simulate(), then exercise real menu/button/touch bindings. Fixed-rule scenario mutations are separate from full-campaign evidence.'};
saveEvidence('ricochet-rules-a.json',report);annotate(game.slug,{status:'complete-no-major-findings',revision:game.revision,reviewedAt:new Date().toISOString(),productionSourceUnchanged:game.unchanged(),findings:[],independentValidation:report,evidence:['ricochet-rules-a.json'],limits:['Aim policy reused from author; collision/fusion oracles and transition accounting are independent.','Simulated combat time excludes human decision time and is not a human play-duration measurement.']});console.log(JSON.stringify(report,null,2));
