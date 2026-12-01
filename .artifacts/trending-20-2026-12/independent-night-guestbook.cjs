'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const U=require('./review-b-utils.cjs'),slug='night-guestbook',dir=path.join(U.root,'games',slug);
const deliveryFile=path.join(dir,'delivery.json'),delivery=fs.existsSync(deliveryFile)?JSON.parse(fs.readFileSync(deliveryFile,'utf8')):null;
if(!/^(complete|completed)$/i.test(delivery?.status||'')){console.log('pending_delivery: '+slug);process.exit(0);}
const E=require(path.join(dir,'engine.js')),copy=s=>JSON.parse(JSON.stringify(s));
const report={slug,source:U.snapshot(slug),framework:'independent assertion script',checks:0,runs:[],claims:[]};
const check=(a,b,m)=>{report.checks++;assert.deepEqual(a,b,m);};
U.record(slug,{status:'reviewing',source:report.source});
// All decisions below read only publicGuest. Hidden human/fault and proof are not used.
function observe(s){
 const accepted=[];
 for(let i=0;i<5;i++){
  let p=E.publicGuest(s,i);check(Object.hasOwn(p,'human'),false,'public view hides identity');check(Object.hasOwn(p,'fault'),false,'public view hides fault');
  if(p.seal!==p.expected.seal||p.trace!==p.expected.trace)continue;
  const method=p.kind==='neighbor'?'ask':'register';
  check(E.act(s,{type:'inspect',index:i,method}).ok,true,'all remaining visitors are checkable within normal budget');
  p=E.publicGuest(s,i);
  if((p.kind==='neighbor'&&p.word===p.expected.word)||(p.kind==='traveler'&&p.ticket===p.serial))accepted.push(i);
 }
 return accepted;
}
function campaign(seed){
 let visited=0;const dead=new Set();
 function search(old){
  if(++visited>100000)throw new Error('Legal-choice search budget exceeded');
  if(old.phase==='ended')return old.ending==='closed'?null:old;
  const s=copy(old),key=[s.night,s.warmth,s.trust,s.saved,s.carry].join(':');if(dead.has(key))return null;
  check(E.act(s,{type:'start',plan:'balanced'}).ok,true,'normal preparation');
  const humans=observe(s),options=[];
  for(let mask=0;mask<(1<<humans.length);mask++){
   const admitted=humans.filter((_,i)=>mask&(1<<i));if(admitted.length>3)continue;
   const gift=admitted.reduce((n,i)=>n+({woodworker:3,baker:2,gardener:1}[E.publicGuest(s,i).role]||0),0);
   options.push({admitted,value:admitted.length*5+gift});
  }
  options.sort((a,b)=>b.value-a.value);
  for(const {admitted}of options){
   const next=copy(s);
   for(let i=0;i<5;i++)check(E.act(next,{type:'decide',index:i,choice:admitted.includes(i)?'admit':'leave'}).ok,true,'legal bed-limited decision');
   check(E.act(next,{type:'settle'}).ok,true,'normal night settlement');
   const last=next.reports.at(-1);for(const r of last.records)check(r.human,humans.includes(Number(r.id.split('g')[1])),'observed clues agree with post-night identity');
   const roles=admitted.map(i=>E.publicGuest(s,i).role),gift=roles.reduce((n,r)=>n+({woodworker:3,baker:2,gardener:1}[r]||0),0),support=roles.filter(r=>['weaver','scribe'].includes(r)).length;
   check(next.warmth,Math.max(0,Math.min(18,s.warmth+3+gift-(2+(s.night%3===0?1:0)+admitted.length))),'independent warm-food/occupancy ledger');
   check(next.trust,Math.max(0,Math.min(12,s.trust+support+(admitted.length>=2?1:admitted.length===0?-1:0))),'independent trust and support ledger');
   check(next.carry,Math.min(3,Math.min(2,s.checks)+2*roles.filter(r=>r==='lamplighter').length),'unused checks and lightkeeper carry cap');
   if(next.phase==='review')check(E.act(next,{type:'next'}).ok,true,'normal next-night transition');
   const result=search(next);if(result)return result;
  }
  dead.add(key);return null;
 }
 return{state:search(E.create(seed)),searchedStates:visited};
}
try{
 for(const seed of [1,7,42,20261201]){
  const {state,searchedStates}=campaign(seed);check(!!state,true,'legal public-clue policy completes campaign');check(state.night,10,'ten nights reached');check(state.reports.length,10,'one settlement per night');
  const recovered=E.deserialize(E.serialize(state));check(recovered,state,'legal command-log save restores exact campaign');
  report.runs.push({seed,ending:state.ending,saved:state.saved,mistakes:state.mistakes,visitorCount:state.reports.flatMap(x=>x.records).length,searchedStates,commands:state.log});
 }
 const s=E.create(19);E.act(s,{type:'start',plan:'balanced'});let result=E.act(s,{type:'inspect',index:0,method:'ask'});check(result.ok,true,'initial check');
 const before=JSON.stringify(s);E.act(s,{type:'inspect',index:0,method:'ask'});check(JSON.stringify(s),before,'repeated check does not cost twice');
 E.act(s,{type:'decide',index:0,choice:'admit'});const after=JSON.stringify(s);E.act(s,{type:'decide',index:0,choice:'admit'});check(JSON.stringify(s),after,'repeated admission does not occupy second bed');
 check(E.act(s,{type:'decide',index:0,choice:'leave'}).ok,false,'settled decision cannot be changed');
 for(const limit of [1,2]){let q=E.create(11);while(q.phase!=='ended'){if(q.phase==='review')E.act(q,{type:'next'});E.act(q,{type:'start',plan:'balanced'});const real=observe(q).sort((a,b)=>({woodworker:3,baker:2,gardener:1}[E.publicGuest(q,b).role]||0)-({woodworker:3,baker:2,gardener:1}[E.publicGuest(q,a).role]||0)).slice(0,limit);for(let i=0;i<5;i++)E.act(q,{type:'decide',index:i,choice:real.includes(i)?'admit':'leave'});E.act(q,{type:'settle'});}check(q.ending,limit===1?'quiet':'shelter','legally earned lower-admission ending');check(E.deserialize(E.serialize(q)),q,'alternate ending reload');}
 let lost=E.create(39);while(lost.phase!=='ended'){if(lost.phase==='review')E.act(lost,{type:'next'});E.act(lost,{type:'start',plan:'cots'});for(let i=0;i<5;i++)E.act(lost,{type:'decide',index:i,choice:i<4?'admit':'leave'});E.act(lost,{type:'settle'});}check(lost.ending,'closed','careless legal admissions can lose');check(E.create(lost.seed),E.create(39),'fresh same-seed game clears all past consequences');
 for(const raw of ['{','null','[]','{}',E.serialize(s).replace('"v":1','"v":2')])check(E.deserialize(raw),null,'broken or versioned save rejected');
 report.claims.push('Four full ten-night command witnesses derive identity only from publicGuest clues and legal checks. Search explores legal bed allocations; it does not inject resources, identities, nights or endings.');
 report.changedDuringReview=U.changed(slug,report.source);report.status='passed';
}catch(e){report.status='failed';report.error=e.stack;process.exitCode=1;}
fs.writeFileSync(path.join(__dirname,'independent-night-guestbook-results.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({status:report.status,checks:report.checks,runs:report.runs.length,error:report.error}));
