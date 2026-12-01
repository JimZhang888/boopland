const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {finalSnapshot,saveEvidence}=require('./review-a-helpers.cjs');
const game=finalSnapshot('backpack-frontier'),E=game.engine;
const clone=x=>JSON.parse(JSON.stringify(x)),key=points=>points.map(p=>p.join(',')).sort().join(';');
// Independent grid oracle: explicit four rotation matrices, then translate by the
// occupied footprint minimum. Stars share that same offset, not their own minimum.
function geom(type,rot){const item=E.ITEMS[type],matrix=[[1,0,0,1],[0,-1,1,0],[-1,0,0,-1],[0,1,-1,0]][rot];const rotate=([x,y])=>[matrix[0]*x+matrix[1]*y,matrix[2]*x+matrix[3]*y],shape=item.shape.map(rotate),minx=Math.min(...shape.map(p=>p[0])),miny=Math.min(...shape.map(p=>p[1])),shift=([x,y])=>[x-minx,y-miny];return {cells:shape.map(shift),stars:item.stars.map(rotate).map(shift)};}
const world=item=>item.x===null?[]:geom(item.type,item.rot).cells.map(([x,y])=>[x+item.x,y+item.y]);
function allowed(items,type,x,y,rot,ignore){if(typeof type!=='string'||!Object.hasOwn(E.ITEMS,type)||![x,y,rot].every(Number.isInteger)||rot<0||rot>3)return false;const cells=geom(type,rot).cells.map(([a,b])=>[a+x,b+y]);const occupied=new Set(items.filter(i=>i.uid!==ignore).flatMap(world).map(p=>p.join(',')));return cells.every(([a,b])=>a>=0&&a<6&&b>=0&&b<5&&!occupied.has(a+','+b));}
function linkOracle(items){const out=[];for(const s of items.filter(i=>i.x!==null)){const d=E.ITEMS[s.type],stars=new Set(geom(s.type,s.rot).stars.map(([x,y])=>[x+s.x,y+s.y].join(',')));for(const t of items.filter(i=>i.x!==null&&i.uid!==s.uid))if(E.ITEMS[t.type].tag===d.target&&world(t).some(p=>stars.has(p.join(','))))out.push([s.uid,t.uid,d.effect,d.amount].join(':'));}return out.sort();}
const blockers=[[],[{uid:101,type:'berry',x:0,y:0,rot:0},{uid:102,type:'berry',x:2,y:2,rot:0},{uid:103,type:'berry',x:5,y:4,rot:0}],[{uid:101,type:'coat',x:2,y:1,rot:0},{uid:102,type:'water',x:4,y:3,rot:1}]];
let geometryChecks=0,placementChecks=0,linkChecks=0;
for(const type of Object.keys(E.ITEMS))for(let rot=0;rot<4;rot++){
 const oracle=geom(type,rot),actual=E.geometry(type,rot);assert.equal(key(actual.cells),key(oracle.cells));assert.equal(key(actual.stars),key(oracle.stars));geometryChecks++;
 for(const items of blockers)for(let x=-1;x<=6;x++)for(let y=-1;y<=5;y++){assert.equal(E.canPlace(items,type,x,y,rot),allowed(items,type,x,y,rot));placementChecks++;}
}
for(const sourceType of Object.keys(E.ITEMS).filter(id=>E.ITEMS[id].stars.length))for(let sr=0;sr<4;sr++){
 const source={uid:1,type:sourceType,x:1,y:1,rot:sr};
 for(const targetType of ['knife','water','buckler','boots'])for(let tr=0;tr<4;tr++)for(let x=0;x<6;x++)for(let y=0;y<5;y++){
  if(!allowed([source],targetType,x,y,tr))continue;
  const items=[source,{uid:2,type:targetType,x,y,rot:tr}],expected=linkOracle(items),actual=E.links(items).map(l=>[l.source,l.target,l.effect,l.amount].join(':')).sort();assert.deepEqual(actual,expected);linkChecks++;
 }
}
let crafts=0;
for(let index=0;index<E.RECIPES.length;index++){
 const [a,b,result]=E.RECIPES[index],s=E.newGame('CRAFT-'+index);s.items=[{uid:1,type:a,x:0,y:0,rot:0},{uid:2,type:b,x:null,y:null,rot:0}];s.nextId=3;
 const first=new Set(world(s.items[0]).map(p=>p.join(',')));let chosen=null;
 outer:for(let rot=0;rot<4;rot++)for(let x=0;x<6;x++)for(let y=0;y<5;y++)if(allowed(s.items,b,x,y,rot,2)){
  const item={uid:2,type:b,x,y,rot};if(world(item).some(([cx,cy])=>[[cx-1,cy],[cx+1,cy],[cx,cy-1],[cx,cy+1]].some(p=>first.has(p.join(','))))){chosen=item;break outer;}
 }
 assert(chosen);assert(E.move(s,2,chosen.x,chosen.y,chosen.rot).ok);const money=s.gold;assert(E.craft(s,index).ok);assert.equal(s.items.length,1);assert.equal(s.items[0].type,result);assert.equal(s.items[0].uid,3);assert.equal(s.gold,money);const before=JSON.stringify(s);assert.equal(E.craft(s,index).ok,false);assert.equal(JSON.stringify(s),before);crafts++;
}
const knife=[{uid:1,type:'knife',x:0,y:0,rot:0}];
const duel=E.fight(knife,knife,1,7);assert.equal(duel.winner,'draw');assert.equal(duel.duration,25.2);assert.deepEqual(duel.stats.map(s=>s.attacks),[14,14]);
const free=E.fight(knife,[],1,7);assert.equal(free.winner,'win');assert.equal(free.duration,25.2);assert.equal(free.stats[0].damage,68);assert.equal(free.stats[0].hp,68);
const connected=[...knife,{uid:2,type:'whetstone',x:1,y:0,rot:2}],plain=[...knife,{uid:2,type:'whetstone',x:4,y:2,rot:0}];
const a=E.fight(connected,knife,1,7),b=E.fight(plain,knife,1,7);assert.equal(a.winner,'win');assert.equal(b.winner,'draw');
let combatChecks=0;
for(let seed=1;seed<=40;seed++){
 const s=E.newGame(seed),other=E.newGame(seed+100),r=E.fight(s.enemy.items,other.enemy.items,1,seed);
 assert(r.duration>0&&r.duration<=65);assert.deepEqual(E.fight(s.enemy.items,other.enemy.items,1,seed),r);
 if(r.duration<45)for(let side=0;side<2;side++){const deficit=r.profiles[1-side].hp+r.stats[1-side].healing-r.stats[1-side].hp;assert(Math.abs(r.stats[side].damage-deficit)<=.11,'damage equals health lost plus healing, excluding shield and overkill');}
 combatChecks++;
}
// Audit the author's solver independently, tracking every live state it owns. This
// proves its full-campaign tests cannot forge stats between public rule operations.
function monitoredAuthorRun(seed){
 const tracked=new Map(),calls=[];let externalChecks=0;
 const assertUntouched=s=>{if(tracked.has(s)){assert.equal(JSON.stringify(s),tracked.get(s),'solver changed a live state outside public game operations');externalChecks++;}};
 const api={...E};
 for(const [name,fn] of Object.entries(E))if(typeof fn==='function')api[name]=(...args)=>{
  const s=args[0],live=tracked.has(s);if(live)assertUntouched(s);
  const before=live?clone(s):null,result=fn(...args);
  if(name==='newGame')tracked.set(result,JSON.stringify(result));
  if(name==='restore'&&!result.recovered)tracked.set(result.state,JSON.stringify(result.state));
  if(live){
   if(['buy','sell','move','craft','refresh','lock','runRound','nextRound'].includes(name)){
    calls.push({name,args:args.slice(1),ok:result?.ok});
    if(result?.ok&&name==='buy'){assert.equal(before.gold-s.gold,E.ITEMS[before.shop[args[1]].type].price);assert.equal(s.items.length,before.items.length+1);}
    if(result?.ok&&name==='sell'){assert.equal(s.gold-before.gold,Math.max(1,Math.floor(E.ITEMS[before.items.find(i=>i.uid===args[1]).type].price/2)));assert.equal(s.items.length,before.items.length-1);}
    if(result?.ok&&name==='craft')assert.equal(s.items.length,before.items.length-1);
    if(result?.ok&&name==='nextRound'&&before.round<16)assert.equal(s.gold-before.gold,8+Math.floor(before.round/4)+(before.report.winner==='win'?3:before.report.winner==='draw'?1:0));
    if(!result?.ok)assert.deepEqual(s,before,'rejected operation must be atomic');
    for(const i of s.items)if(i.x!==null)assert(allowed(s.items,i.type,i.x,i.y,i.rot,i.uid),'legal operation produced invalid occupancy');
    assert.equal(new Set(s.items.map(i=>i.uid)).size,s.items.length);
   }
   tracked.set(s,JSON.stringify(s));
  }
  return result;
 };
 const module={exports:{}};
 vm.runInNewContext(fs.readFileSync(path.join(game.snapshot,'solver.cjs'),'utf8'),{require:name=>{if(name!=='./engine.js')throw Error('unexpected dependency');return api;},module,exports:module.exports,console,process:{argv:[]},Date},{filename:'author-solver-audit.cjs'});
 const result=module.exports.solve(seed);assert(tracked.has(result.state));for(const s of tracked.keys())assertUntouched(s);
 assert.equal(result.state.phase,'finished');assert.equal(result.state.history.length,16);assert(result.state.wins>=10);
 return {seed,wins:result.state.wins,draws:result.state.draws,realRuleCalls:calls.length,externalMutationChecks:externalChecks,purchases:result.purchases,crafts:result.crafts,forgedStateDetected:false};
}
const campaigns=['frontier','postcard',16].map(monitoredAuthorRun);
const report={slug:game.slug,revision:game.revision,sourceUnchanged:game.unchanged(),geometryChecks,placementChecks,linkChecks,crafts,combatChecks,combatHandCalculations:{knifeDuelSeconds:25.2,attacksPerSide:14,damageToUnarmoredTarget:68,placementChangesOutcome:true},authorCampaignMutationAudits:campaigns,scope:'The three campaign policies come from the author. Their live state transitions were independently monitored and checked; they are not claimed as newly authored independent policies.'};
saveEvidence('backpack-rules-a.json',report);console.log(JSON.stringify(report,null,2));
