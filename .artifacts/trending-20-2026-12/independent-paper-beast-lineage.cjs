'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),U=require('./review-b-utils.cjs');
const slug='paper-beast-lineage',dir=path.join(U.root,'games',slug),delivery=path.join(dir,'delivery.json');
if(!fs.existsSync(delivery)||!/^complete/.test(JSON.parse(fs.readFileSync(delivery,'utf8')).status||'')){console.log('pending_delivery: '+slug);process.exit(0);}
const ep=path.join(dir,'engine.js'),E=require(ep),report={slug,framework:'independent assertions around public-action campaign witness',source:U.snapshot(slug),checks:0,runs:[],commands:[]};
const check=(v,e,msg)=>{report.checks++;assert.deepEqual(v,e,msg);};
const clone=x=>JSON.parse(JSON.stringify(x)),man=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
const inside=(x,y)=>Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<7&&y<6;
function costMap(b,u){
 const d=Array(42).fill(Infinity),occupied=new Set(b.units.filter(v=>v.hp>0&&v.id!==u.id).map(v=>v.y*7+v.x));d[u.y*7+u.x]=0;
 // Bellman-Ford relaxation provides an algorithm independent of production's sorted queue.
 for(let n=0;n<42;n++){let changed=false;for(let at=0;at<42;at++)if(Number.isFinite(d[at]))for(const delta of [[-1,0],[1,0],[0,-1],[0,1]]){
  const x=at%7+delta[0],y=Math.floor(at/7)+delta[1],to=y*7+x;if(!inside(x,y)||b.map[y][x]==='#'||occupied.has(to))continue;
  const nd=d[at]+(b.map[y][x]==='i'&&!u.traits.includes('wax')?2:1);if(nd<d[to]){d[to]=nd;changed=true;}
 }if(!changed)break;}return d;
}
function segmentBox(a,z,c){
 let lo=0,hi=1;for(const axis of ['x','y']){const v=z[axis]-a[axis],min=c[axis]-.5,max=c[axis]+.5;if(!v){if(a[axis]<min||a[axis]>max)return false;continue;}let t1=(min-a[axis])/v,t2=(max-a[axis])/v;if(t1>t2)[t1,t2]=[t2,t1];lo=Math.max(lo,t1);hi=Math.min(hi,t2);if(lo>hi+1e-12)return false;}return true;
}
function sight(b,a,z){for(let y=0;y<6;y++)for(let x=0;x<7;x++)if(b.map[y][x]==='#'&&segmentBox(a,z,{x,y}))return false;return true;}
function allowed(s,u,k,x,y){
 const sk=E.SKILLS[k];if(s.phase!=='battle'||!u||u.team!=='ally'||u.hp<=0||!sk||!u.skills.includes(k)||u.ap<sk.cost||!inside(x,y))return false;
 const range=sk.range+(sk.range>1&&sk.type!=='jump'&&u.traits.includes('farsight')?1:0);if(man(u,{x,y})>range||sk.type!=='jump'&&!sight(s.battle,u,{x,y}))return false;
 const target=s.battle.units.find(t=>t.hp>0&&t.x===x&&t.y===y);return sk.type==='jump'?s.battle.map[y][x]!=='#'&&!target:!!target&&(sk.type==='hit'?target.team==='enemy':target.team==='ally');
}
function invariant(s){
 check(new Set(s.archive.map(b=>b.id)).size,s.archive.length,'individual identities unique');check(s.roster.length,4,'four current creatures');
 for(const b of s.archive){check(b.genes.every(g=>Number.isInteger(g)&&g>=0&&g<=3),true,'bounded genes');check(new Set(b.traits).size,2,'two distinct traits');if(b.generation>1)check(b.parents.every(id=>s.archive.find(p=>p.id===id)?.generation===b.generation-1),true,'parents belong to immediately preceding generation');}
 if(s.battle){const live=s.battle.units.filter(u=>u.hp>0);check(new Set(live.map(u=>u.x+','+u.y)).size,live.length,'one live unit per tile');for(const u of s.battle.units){check(inside(u.x,u.y)&&s.battle.map[u.y][u.x]!=='#',true,'unit remains on legal board tile');check(Number.isInteger(u.hp)&&u.hp>=0&&u.hp<=u.maxHp&&u.ap>=0&&u.ap<=4&&u.shield>=0&&u.shield<=18,true,'hp AP shield bounds');}}
 check(E.restore(E.serialize(s)),s,'public-action state survives exact serialization');
}
function compareBoard(s){for(const u of s.battle.units.filter(u=>u.team==='ally'&&u.hp>0)){
 const costs=costMap(s.battle,u);for(let y=0;y<6;y++)for(let x=0;x<7;x++){
  const got=E.pathTo(s.battle,u,x,y,u.speed);check(got?.cost??Infinity,costs[y*7+x]<=u.speed?costs[y*7+x]:Infinity,'independent weighted path cost');
  for(const k of u.skills)check(!E.canUse(s,u.id,k,x,y),allowed(s,u,k,x,y),'independent skill range/team/AP/supercover line of sight');
 }}
}
const wrapped={...E};
for(const name of ['startBattle','move','useSkill','endTurn','chooseReward','breed','retry'])wrapped[name]=function(s,...args){
 const before=clone(s),actor=['move','useSkill'].includes(name)?before.battle?.units.find(u=>u.id===args[0]):null;
 if(name==='breed')for(let pairing=1;pairing<=3;pairing++){
  const unchanged=JSON.stringify(s),p=E.offspring(s,pairing);check(JSON.stringify(s),unchanged,'preview never advances RNG or mutates parents');check(E.offspring(s,pairing),p,'pair preview deterministic');
  if(p){check(p.children.map(c=>c.job).sort(),s.roster.map(id=>s.archive.find(b=>b.id===id).job).sort(),'breeding retains all four occupations');for(const c of p.children){const parents=c.parents.map(id=>s.archive.find(b=>b.id===id));check(c.genes.every((g,i)=>parents.some(p=>Math.abs(g-p.genes[i])<=1)),true,'each gene within one mutation of a parent');check(c.skills.every(k=>E.STARTERS[c.job].includes(k)||parents.some(p=>p.skills.includes(k))),true,'learned skill provenance');}}
 }
 const r=E[name](s,...args);report.commands.push({seed:s.seed,name,args,ok:r.ok});
 if(!r.ok)check(s,before,'illegal command is atomic');else{
  if(name==='move'){const cost=costMap(before.battle,actor)[args[2]*7+args[1]];check(cost<=actor.speed&&actor.ap>=1&&!actor.root,true,'move legal by independent shortest path');check(s.battle.units.find(u=>u.id===actor.id).ap,actor.ap-1,'move costs one AP');}
  if(name==='useSkill'){check(allowed(before,actor,args[1],args[2],args[3]),true,'performed skill independently legal');check(s.battle.units.find(u=>u.id===actor.id).ap,actor.ap-E.SKILLS[args[1]].cost,'skill exact AP deduction');}
  if(name==='startBattle')compareBoard(s);if(name==='endTurn'&&s.phase==='battle')for(const u of s.battle.units.filter(u=>u.team==='ally'&&u.hp>0))check(u.ap,u.maxAp,'new round restores AP');
  invariant(s);
 }return r;
};
require.cache[require.resolve(ep)].exports=wrapped;const bot=require(path.join(dir,'solver.cjs'));
U.record(slug,{status:'reviewing',source:report.source});
try{
 check(E.TRAITS.length>=12,true,'trait content');check(Object.keys(E.SKILLS).length>=16,true,'skill content');
 for(const seed of [1,17,20261201]){const start=report.commands.length,r=bot.campaign(seed,true);check(r.state.phase,'victory','legal policy reaches ending');check(r.state.cleared,12,'all twelve battles cleared');check(r.state.generation,3,'three actual generations');check(r.state.archive.length,12,'four individuals per generation');report.runs.push({seed,phase:r.state.phase,cleared:r.state.cleared,actions:report.commands.length-start,rounds:r.state.history.map(h=>h.rounds)});}
 const s=E.newGame(45);wrapped.startBattle(s);const original=clone(s);for(const args of [[-1,0,0],[1,-1,3],[1,2,5],[1,3,1]])check(wrapped.move(s,...args).ok,false,'illegal actor/outside/occupied/wall movement rejected');check(s,original,'bad moves leave state intact');
 for(const raw of ['{','[]','null','',E.serialize(s).slice(0,-3)])check(E.restore(raw),null,'corrupt save rejected');
 for(const edit of [x=>x.roster[1]=x.roster[0],x=>x.archive[0].genes[0]=9,x=>x.battle.units[0].hp=-1,x=>x.battle.units[0].x=100]){const bad=clone(s);edit(bad);check(E.restore(E.serialize(bad)),null,'structural corruption rejected even with valid envelope checksum');}
 const lost=E.newGame(1);wrapped.startBattle(lost);for(let n=0;n<31&&lost.phase==='battle';n++)wrapped.endTurn(lost);check(lost.phase,'defeat','legal passive play can lose');const archive=clone(lost.archive);check(wrapped.retry(lost).ok,true,'normal retry accepted');check(lost.archive,archive,'retry preserves lineage');check(wrapped.startBattle(lost).ok,true,'retry starts playable battle');
 report.claims=['Campaign policy is author-supplied but source-audited: it only invokes public commands. All accepted actions are independently checked; no victory, genes, HP, positions or progress are injected.','Path and line-of-sight oracles use separate algorithms. Corruption fixtures are not counted as playthrough evidence.'];report.changedDuringReview=U.changed(slug,report.source);report.status='passed';
}catch(e){report.status='failed';report.error=e.stack;process.exitCode=1;}
fs.writeFileSync(path.join(__dirname,'independent-paper-beast-lineage-results.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({status:report.status,checks:report.checks,runs:report.runs,error:report.error}));
