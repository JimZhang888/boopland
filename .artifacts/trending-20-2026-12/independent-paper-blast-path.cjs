'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),U=require('./review-b-utils.cjs');
const slug='paper-blast-path',dir=path.join(U.root,'games',slug),delivery=path.join(dir,'delivery.json');
if(!fs.existsSync(delivery)||!/^complete/.test(JSON.parse(fs.readFileSync(delivery,'utf8')).status||'')){console.log('pending_delivery: '+slug);process.exit(0);}
const ep=path.join(dir,'engine.js'),E=require(ep),report={slug,framework:'independent physics/progress assertions around public fixed-step input replay',source:U.snapshot(slug),checks:0,runs:[]};
const check=(a,b,m)=>{report.checks++;assert.deepEqual(a,b,m);};const clone=x=>JSON.parse(JSON.stringify(x));
function ready(s){const d=E.ROOMS[s.room],r=s.rooms[s.room];return d.seals.every(x=>r.seals.includes(x.id))&&d.switches.every(x=>r.switches.includes(x.id));}
function solids(s){const d=E.ROOMS[s.room],r=s.rooms[s.room];return[...d.ground,...d.platforms,...d.walls,...d.barriers.filter(x=>!r.broken.includes(x.id)),...(ready(s)?[]:[{x:866,y:430,w:22,h:90}])];}
function invariant(s){
 const p=s.player;check([p.x,p.y,p.vx,p.vy,s.cooldown,s.frames].every(Number.isFinite),true,'physics never NaN/infinite');check(p.x>=13-1e-6&&p.x<=947+1e-6&&p.y>=13-1e-6&&p.y<=660+1e-6,true,'finite player remains within simulated safety bounds');
 check(solids(s).some(b=>p.x+13>b.x+.002&&p.x-13<b.x+b.w-.002&&p.y+13>b.y+.002&&p.y-13<b.y+b.h-.002),false,'moving player never penetrates a solid platform or wall');
 check(s.rooms.every((r,i)=>['seals','broken','switches','pods'].every(k=>new Set(r[k]).size===r[k].length&&r[k].every(id=>(k==='broken'?E.ROOMS[i].barriers:E.ROOMS[i][k]).some(d=>d.id===id)))),true,'collected/progress identifiers are valid and unique');
}
let frameChecks=0;const wrapped={...E,step(s,input={},dt){const before={room:s.room,frames:s.frames,won:s.won,active:s.active,deaths:s.deaths},r=E.step(s,input,dt);
 if(before.active&&!before.won){check(s.frames,before.frames+1,'one fixed-step frame');invariant(s);frameChecks++;}
 if(s.room!==before.room){check(s.room,before.room+1,'campaign route only moves forward through exits');check(s.rooms[before.room].cleared,true,'exited room is legally cleared');}
 return r;
}};
require.cache[require.resolve(ep)].exports=wrapped;const replay=require(path.join(dir,'replay.cjs'));U.record(slug,{status:'reviewing',source:report.source});
try{
 check(E.ROOMS.length>=20,true,'authored room count');check(Object.keys(E.TYPES).length,3,'three blast interactions');
 for(const collectStamp of [false,true]){let s=E.create(4319),rooms=[];
  for(let i=0;i<E.ROOMS.length;i++){
   check(s.room,i,'campaign sequential room entry');const result=replay.solveRoom(s,collectStamp);rooms.push(result);check(s.rooms[i].cleared,true,'room clears through actual step inputs');
   const restored=E.load(E.save(s));check(restored.recovered,false,'legal room transition save accepted');check(restored.state.rooms,s.rooms,'all room progress survives reload');check(restored.state.visited,s.visited,'visited room set survives reload');
   if(!s.won)s=restored.state;
  }
  check(s.won,true,'all rooms reach actual exit ending');check(s.rooms.every(r=>r.cleared),true,'ending requires all rooms cleared');if(collectStamp)check(s.rooms.filter(r=>r.stamp).length,E.ROOMS.length,'optional stamps all physically collectible');
  report.runs.push({seed:s.seed,collectStamp,rooms,final:{won:s.won,frames:s.frames,deaths:s.deaths,blasts:s.blasts,...E.stats(s)}});
 }
 const s=E.create(2);s.active=false;const old=clone(s);E.step(s,{move:1,place:true,blast:true});check(s,old,'paused input cannot change simulation');s.active=true;
 check(E.enter(s,20,true),false,'map cannot enter an unvisited room');check(E.enter(s,1),false,'uncleared exit cannot advance');
 for(const raw of ['{','null','[]','',E.save(s).slice(0,-3),JSON.stringify({...JSON.parse(E.save(s)),room:24}),JSON.stringify({...JSON.parse(E.save(s)),visited:[0,0]}),JSON.stringify({...JSON.parse(E.save(s)),won:true})])check(E.load(raw).recovered,true,'corrupt/unearned progress save rejected');
 // Synthetic geometry fixtures below are not used to prove a legal campaign.
 const obstacle={x:40,y:40,w:20,h:20,id:'wall'};
 for(const [a,z,expected]of [[{x:0,y:50},{x:100,y:50},true],[{x:0,y:39},{x:100,y:39},false],[{x:50,y:0},{x:50,y:100},true],[{x:0,y:0},{x:100,y:100},true]])check(E.rayRect(a.x,a.y,z.x,z.y,obstacle),expected,'wall segment blocking boundary');
 for(const facing of [-1,1]){const src={x:200,y:200,type:'gust',facing};check(E.affected(src,200+100*facing,200,205),true,'gust forwards');check(E.affected(src,200-100*facing,200,205),false,'gust backwards');check(E.affected(src,200,260,205),false,'gust side cone');check(E.affected(src,200+206*facing,200,205),false,'gust finite reach');}
 const checkpoint=E.create(3);for(let n=0;n<20;n++)E.step(checkpoint,{move:1});const resetBefore=clone(checkpoint.rooms);E.step(checkpoint,{reset:true});check(checkpoint.player.x,checkpoint.checkpoint.x,'reset returns to actual checkpoint');check(checkpoint.rooms,resetBefore,'checkpoint reset preserves earned pickups');
 report.frameChecks=frameChecks;report.claims=['Both full 24-room input replays use the author-provided authored route and controller. Source inspected: controller writes no positions, progress, inventory or victory; only step inputs. Independent per-frame geometry/progress checks wrap it.','Full-map/route knowledge is a test witness, not a claim of human difficulty or completion time. Synthetic ray/cone fixtures and UI-equivalent pause flag are reported separately.'];report.changedDuringReview=U.changed(slug,report.source);report.status='passed';
}catch(e){report.status='failed';report.error=e.stack;process.exitCode=1;}
fs.writeFileSync(path.join(__dirname,'independent-paper-blast-path-results.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({status:report.status,checks:report.checks,frameChecks,runs:report.runs.map(r=>r.final),error:report.error}));
