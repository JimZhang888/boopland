const assert=require('node:assert/strict');
const {finalSnapshot,saveEvidence,annotate}=require('./review-a-helpers.cjs');
const game=finalSnapshot('salvage-shift'),E=game.engine;
let bfsChecks=0,steps=0,saveChecks=0,duplicateChecks=0,loads=0,unloads=0;
function distances(s,point){
 const c={x:Math.floor(point.x/48),y:Math.floor(point.y/48)},out=new Map([[c.y*25+c.x,0]]),q=[c];
 for(let k=0;k<q.length;k++){const p=q[k];for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=p.x+dx,y=p.y+dy,id=y*25+x;if(x<0||x>=25||y<0||y>=19||s.grid[y][x]===1||out.has(id))continue;out.set(id,out.get(p.y*25+p.x)+1);q.push({x,y});}}
 return out;
}
for(const seed of [1327,3219,6571])for(let night=0;night<5;night++){
 const s=E.create(seed,night),d=distances(s,s.dock);let floor=0;
 for(let y=0;y<19;y++)for(let x=0;x<25;x++)if(s.grid[y][x]!==1){floor++;assert.ok(d.has(y*25+x));}
 assert.equal(d.size,floor);for(const i of s.items){assert.ok(d.has(Math.floor(i.y/48)*25+Math.floor(i.x/48)));assert.ok(Number.isInteger(i.value)&&i.value>0);bfsChecks++;}
 assert.ok(s.items.reduce((v,i)=>v+i.value,0)>s.quota*1.4);
}
function invariant(s){
 assert.equal(s.delivered,s.items.filter(i=>i.status==='sold').reduce((v,i)=>v+i.sale,0));
 assert.ok(E.weight(s)>=0&&E.weight(s)<=E.capacity(s));assert.ok(s.items.every(i=>i.condition>=0&&i.condition<=100));
 assert.equal(new Set(s.items.map(i=>i.id)).size,s.items.length);assert.ok(Number.isInteger(s.bank)&&s.bank>=0);
}
function travel(s,p){
 assert.ok(E.setTarget(s,p.x,p.y));let count=0;
 while(s.status==='active'&&(s.route.length||E.distance(s.player,p)>12||E.distance(s.cart,s.player)>20)){
  if(s.guards.some(g=>g.stunned===0&&g.cooldown===0&&E.distance(g,s.player)<110))E.pulse(s);
  const from={x:s.player.x,y:s.player.y};E.tick(s,{},1/30);steps++;count++;
  assert.ok(E.distance(s.player,from)<=148/30+1e-8,'all movement is continuous and speed-bounded');
  if(count%300===0)invariant(s);assert.ok(count<16000);
 }
 assert.equal(s.status,'active',`night ${s.night}: ${s.reason}`);
}
let s=E.create(31);const nights=[];
for(let night=0;night<5;night++){
 assert.ok(E.start(s));let decisions=0;
 while(s.delivered<s.quota){
  const d=distances(s,s.player),cargo=E.cargo(s),weight=E.weight(s),needed=s.quota-s.delivered;
  const options=s.items.filter(i=>i.status==='loose'&&i.weight+weight<=E.capacity(s)).map(i=>({i,score:(d.get(Math.floor(i.y/48)*25+Math.floor(i.x/48))+4)*i.weight/Math.max(1,Math.floor(i.value*i.condition/100))})).sort((a,b)=>a.score-b.score);
  const deliver=cargo.length&&(!options.length||weight>=E.capacity(s)-1||cargo.reduce((n,i)=>n+Math.floor(i.value*i.condition/100),0)>=needed);
  if(deliver){
   travel(s,s.dock);const money=s.delivered,expected=E.cargo(s).reduce((n,i)=>n+Math.floor(i.value*i.condition/100),0);assert.ok(E.interact(s));assert.equal(s.delivered,money+expected);unloads++;
   const after=s.delivered;E.interact(s);assert.equal(s.delivered,after);duplicateChecks++;
  }else{assert.ok(options.length);travel(s,options[0].i);const remaining=s.items.filter(i=>i.status==='loose').length;assert.ok(E.interact(s));assert.equal(s.items.filter(i=>i.status==='loose').length,remaining-1);loads++;}
  invariant(s);const restored=E.restore(E.serialize(s));assert.ok(restored);assert.equal(restored.status,'paused');assert.deepEqual(restored.items,s.items);assert.equal(restored.delivered,s.delivered);assert.equal(restored.rng,s.rng);saveChecks++;
  // Restore at legal decision boundaries to exercise actual resume flow.
  s=restored;E.start(s);assert.ok(++decisions<150);
 }
 travel(s,s.dock);const bank=s.bank;assert.ok(E.extract(s));assert.equal(s.bank,bank+90+Math.floor((s.delivered-s.quota)*.35));
 const end=E.serialize(s);assert.equal(E.extract(s),false);assert.equal(E.serialize(s),end);assert.equal(E.restart(s),null);duplicateChecks++;
 nights.push({night:night+1,seconds:+s.elapsed.toFixed(2),delivered:s.delivered,quota:s.quota,warnings:s.warnings});
 s=E.restore(end);assert.ok(s);saveChecks++;
 if(night<4){for(const kind of ['rack','tool','padding']){const cost=E.cost(s,kind),old=s.bank;if(E.buy(s,kind)){assert.equal(s.bank,old-cost);break;}assert.equal(s.bank,old);}s=E.next(s);assert.ok(s);}
}
assert.equal(s.status,'complete');assert.equal(s.history.length,5);invariant(s);
const paused=E.create(913);E.start(paused);E.tick(paused,{x:1},.05);E.pause(paused);const frozen=E.serialize(paused);for(let i=0;i<50;i++)E.tick(paused,{x:1},.05);assert.equal(E.serialize(paused),frozen);assert.equal(E.pulse(paused),false);
const report={slug:game.slug,revision:game.revision,sourceUnchanged:game.unchanged(),maps:15,reachableItemChecks:bfsChecks,legalCampaigns:1,nights,continuousMovementSteps:steps,loads,unloads,saveChecks,duplicateChecks,allFiveNightsComplete:true,pauseFrozen:true,authorTestReview:'Simulator and browser tests inspected; live campaigns use setTarget/tick/interact/extract/buy/next rather than direct position/progress edits. Teleports in engine tests are explicitly local physics/economy fixtures, not clear evidence.'};
saveEvidence('salvage-rules-a.json',report);console.log(JSON.stringify(report,null,2));
