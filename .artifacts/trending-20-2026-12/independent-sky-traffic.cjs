'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const U=require('./review-b-utils.cjs'),slug='sky-traffic',dir=path.join(U.root,'games',slug);
const f=path.join(dir,'delivery.json'),delivery=fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8')):null;
if(!/^(complete|completed)$/i.test(delivery?.status||'')){console.log('pending_delivery: '+slug);process.exit(0);}
const E=require(path.join(dir,'engine.js')),report={slug,source:U.snapshot(slug),framework:'independent assertion script',checks:0,runs:[],claims:[]};
const check=(a,b,m)=>{report.checks++;assert.deepEqual(a,b,m);};U.record(slug,{status:'reviewing',source:report.source});
function closest(a,b,c,d){
 // Numerical minimization of relative squared separation; independent of the production projection formula.
 const value=t=>{const x=a.x+(b.x-a.x)*t-c.x-(d.x-c.x)*t,y=a.y+(b.y-a.y)*t-c.y-(d.y-c.y)*t;return x*x+y*y;};
 let lo=0,hi=1;for(let k=0;k<80;k++){const p=lo+(hi-lo)/3,q=hi-(hi-lo)/3;if(value(p)<value(q))hi=q;else lo=p;}
 return Math.sqrt(Math.min(value(0),value(1),value((lo+hi)/2)));
}
function campaign(seed){
 let s=E.newCampaign(seed),active=null,frames=0,commands=[];s.paused=false;commands.push({frame:0,type:'pause',value:false});
 while(!['won','lost'].includes(s.status)&&frames<700000){
  if(s.status==='shiftComplete'){check(E.advance(s),true,'legal next-shift command');commands.push({frame:frames,type:'advance'});s.paused=false;commands.push({frame:frames,type:'pause',value:false});active=null;}
  let p=s.planes.find(p=>p.id===active);
  if(!p){
   p=s.planes.filter(p=>p.kind==='arrival').sort((a,b)=>a.fuel-b.fuel)[0]||s.planes.find(p=>p.phase==='queued');
   if(p){
    active=p.id;
    if(p.kind==='arrival'){const runway=s.runways.slice().sort((a,b)=>Math.abs(a.y-p.y)-Math.abs(b.y-p.y))[0];check(E.assignLanding(s,p.id,runway.id),true,'UI landing route command');commands.push({frame:frames,type:'land',plane:p.id,runway:runway.id});}
    else if(E.takeoff(s,p.id))commands.push({frame:frames,type:'takeoff',plane:p.id});else active=null;
   }
  }else if(p.kind==='arrival'&&p.phase==='airborne'&&p.holding&&p.route.length===0){
   const runway=s.runways.slice().sort((a,b)=>Math.abs(a.y-p.y)-Math.abs(b.y-p.y))[0];check(E.assignLanding(s,p.id,runway.id),true,'normal go-around reassignment');commands.push({frame:frames,type:'land',plane:p.id,runway:runway.id});
  }
  const before=s.planes.map(p=>({id:p.id,x:p.x,y:p.y,heading:p.heading,speed:p.speed,phase:p.phase,type:p.type}));
  E.step(s,1/30);frames++;
  check(s.planes.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)&&Number.isFinite(p.speed)&&Number.isFinite(p.heading)),true,'finite flight state');
  if(s.status==='playing')check(s.handled+s.planes.length,s.released,'aircraft count conserved');
  for(const old of before){const now=s.planes.find(p=>p.id===old.id);if(!now||old.phase!=='airborne'||now.phase!=='airborne')continue;const delta=Math.atan2(Math.sin(now.heading-old.heading),Math.cos(now.heading-old.heading));check(Math.abs(delta)<=E.TYPES[now.type].turn/30+1e-8,true,'airborne yaw limit');check(Math.abs(now.speed-old.speed)<=E.TYPES[now.type].accel/30+1e-8,true,'acceleration limit');}
  if(frames%997===0&&s.status==='playing'){const restored=E.deserialize(E.serialize(s));check(!!restored,true,'mid-flight save accepted');check(restored.paused,true,'restored game is safely paused');restored.paused=false;s=restored;}
 }
 return{seed,status:s.status,incident:s.incident,shift:s.shift,frames,seconds:s.totalTime,results:s.results,commands};
}
try{
 let seed=0x191847ab;const rnd=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return(seed>>>0)/4294967296;};const point=()=>({x:rnd()*1000-50,y:rnd()*800-50});
 for(let i=0;i<2000;i++){const a=point(),b=point(),c=point(),d=point();check(Math.abs(E.sweptDistance(a,b,c,d)-closest(a,b,c,d))<1e-6,true,'independent simultaneous-motion distance');check(Math.abs(E.segmentDistance(a,b,c)-closest(a,b,c,c))<1e-6,true,'independent segment/obstacle distance');}
 check(E.sweptDistance({x:0,y:0},{x:100,y:0},{x:50,y:-50},{x:50,y:50}),0,'crossing between endpoints detected');
 const paused=E.newCampaign(5),copy=JSON.stringify(paused);E.step(paused,10);check(JSON.stringify(paused),copy,'pause freezes world and timers');
 const broken=JSON.parse(E.serialize(paused));broken.planes[1].id=broken.planes[0].id;check(E.deserialize(JSON.stringify(broken)),null,'duplicate aircraft IDs rejected');
 for(const raw of ['{','null','[]','{}'])check(E.deserialize(raw),null,'broken saves rejected');
 for(const runSeed of [314159,17]){const run=campaign(runSeed);report.runs.push(run);check(run.status,'won','serial controller completes all six shifts');check(run.results.length,6,'six complete shift results');}
 report.claims.push('Distance checks use independent numerical minimization. Complete flight policy uses assignLanding/takeoff/advance and fixed step, with paused toggled exactly as a UI pause control. No aircraft coordinates, handled counts, fuel or victory flags are injected.');
 report.changedDuringReview=U.changed(slug,report.source);report.status='passed';
}catch(e){report.status='failed';report.error=e.stack;process.exitCode=1;}
fs.writeFileSync(path.join(__dirname,'independent-sky-traffic-results.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({status:report.status,checks:report.checks,runs:report.runs.map(({commands,...r})=>r),error:report.error}));
