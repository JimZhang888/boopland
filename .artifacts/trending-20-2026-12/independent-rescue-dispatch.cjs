'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const U=require('./review-b-utils.cjs'),slug='rescue-dispatch',dir=path.join(U.root,'games',slug);
const f=path.join(dir,'delivery.json'),delivery=fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8')):null;
if(!/^(complete|completed)$/i.test(delivery?.status||'')){console.log('pending_delivery: '+slug);process.exit(0);}
const E=require(path.join(dir,'engine.js')),report={slug,source:U.snapshot(slug),framework:'independent assertion script',checks:0,runs:[],claims:[]};
const check=(a,b,m)=>{report.checks++;assert.deepEqual(a,b,m);};U.record(slug,{status:'reviewing',source:report.source});
function independentPreview(s,t,ids){
 const team=ids.map(id=>s.heroes.find(h=>h.id===id)),totals=[0,0,0];
 for(const h of team){const d=E.HEROES.find(x=>x.id===h.id),penalty=h.fatigue>=9?2:h.fatigue>=6?1:0;d.stats.forEach((v,i)=>totals[i]+=Math.max(0,v+h.training[i]-penalty));}
 if(ids.includes('aya')&&ids.length>1)totals[0]++;
 if(ids.includes('basil')&&['depot','river'].includes(t.site))totals[1]++;
 if(ids.includes('dara')&&ids.length>=3)for(let i=0;i<3;i++)totals[i]++;
 if(ids.includes('emi')&&['garden','river'].includes(t.site))totals[2]+=2;
 const travel=Math.max(1,t.distance-s.upgrades.bikes-(ids.includes('cleo')?1:0));
 const effort=Math.max(1,2+Math.ceil(t.duration/2)+travel+t.effort-(ids.includes('finn')&&ids.length>1?1:0));
 const finishAt=s.tick+travel+t.duration,returnAt=finishAt+travel;
 let worst=1;for(let i=0;i<3;i++)if(t.need[i])worst=Math.min(worst,totals[i]/t.need[i]);
 const chance=Math.floor(worst*worst*100+1e-7);
 const ok=s.phase==='playing'&&t.status==='waiting'&&ids.length>=t.minTeam&&t.depends.every(id=>s.tasks.find(t=>t.id===id)?.status==='success')&&finishAt<=t.due&&returnAt<=18&&team.every(h=>h.hired&&!h.busy&&h.fatigue+effort<=10);
 return{ok,totals,travel,effort,finishAt,returnAt,chance};
}
function campaign(seed){
 let s=E.createGame(seed);const actions=[];
 function act(action){
  const old=s,r=E.apply(s,action);check(r.ok,true,'normal command accepted '+JSON.stringify(action));s=r.state;actions.push(action);
  let cost=0;if(action.type==='upgrade')cost=action.upgrade==='beds'?8:10;if(action.type==='recruit')cost=E.HEROES.find(h=>h.id===action.hero).cost;
  if(action.type==='train')cost=5+2*old.heroes.find(h=>h.id===action.hero).training.reduce((a,b)=>a+b,0);
  const earned=action.type==='advance'?s.tasks.filter(t=>t.status==='success'&&old.tasks.find(x=>x.id===t.id).status!=='success').reduce((n,t)=>n+t.reward,0)+(s.history.length>old.history.length?3:0):0;
  check(s.funds,old.funds-cost+earned,'independent funding ledger');
  for(const h of s.heroes){const assignments=s.tasks.filter(t=>t.team.includes(h.id)&&t.returnAt>s.tick);check(assignments.length<=1,true,'one concurrent task per volunteer');check(h.fatigue>=0&&h.fatigue<=10,true,'fatigue bounds');}
  check(E.restore(E.serialize(s)),s,'valid scheduling state saves exactly');
 }
 act({type:'start'});
 while(!['won','lost'].includes(s.phase)){
  if(actions.length>1000)throw new Error('Scheduling policy action budget');
  if(s.phase==='night'){act({type:'nextDay'});continue;}
  for(const def of E.HEROES)if(def.unlock<=s.day&&!s.heroes.find(h=>h.id===def.id).hired&&s.funds>=def.cost)act({type:'recruit',hero:def.id});
  for(const upgrade of ['bikes','beds'])if(!s.upgrades[upgrade]&&s.funds>=(upgrade==='beds'?8:10))act({type:'upgrade',upgrade});
  if(s.day>=4)for(const [hero,skill]of [['aya','care'],['basil','repair'],['cleo','reach']]){
   const h=s.heroes.find(h=>h.id===hero),i=E.SKILLS.indexOf(skill),price=5+2*h.training.reduce((a,b)=>a+b,0);if(!h.busy&&h.training[i]<2&&s.funds>=price)act({type:'train',hero,skill});
  }
  let sent;
  do{
   sent=false;const available=s.heroes.filter(h=>h.hired&&!h.busy).map(h=>h.id),choices=[];
   for(const t of s.tasks.filter(t=>t.status==='waiting'))for(let mask=1;mask<(1<<available.length);mask++){
    const ids=available.filter((_,i)=>mask&(1<<i)),o=independentPreview(s,t,ids),actual=E.preview(s,t.id,ids);
    check(actual.ok,o.ok,'independent availability/time/fatigue rules');
    for(const key of ['totals','travel','effort','finishAt','returnAt','chance'])check(actual[key],o[key],'independent preview '+key);
    if(o.ok&&o.chance===100)choices.push({task:t.id,ids,due:t.due,size:ids.length,excess:o.totals.reduce((n,v,i)=>n+v-t.need[i],0)});
   }
   choices.sort((a,b)=>a.due-b.due||a.size-b.size||a.excess-b.excess);
   if(choices.length){const c=choices[0];act({type:'dispatch',task:c.task,team:c.ids});sent=true;}
  }while(sent);
  act({type:'advance'});
 }
 return{state:s,actions};
}
try{
 for(const seed of [1,42,20261201]){const {state,actions}=campaign(seed);check(state.phase,'won','eight days and final coordination event legally completed');check(state.history.length,8,'one settlement per day');report.runs.push({seed,phase:state.phase,day:state.day,trust:state.trust,funds:state.funds,actions});}
 let s=E.apply(E.createGame(2),{type:'start',token:'a'}).state;
 const dup=E.apply(s,{type:'advance',token:'a'});check(dup.ok,false,'duplicate token rejected');check(dup.state,s,'duplicate does not progress time');
 const stale=E.apply(s,{type:'advance',revision:0});check(stale.ok,false,'stale revision rejected');
 for(const seed of [5,17,41]){let risk=E.apply(E.createGame(seed),{type:'start'}).state;const p=independentPreview(risk,risk.tasks[0],['cleo']);check(p.chance>0&&p.chance<100,true,'visible partial-skill task is genuinely risky');risk=E.apply(risk,{type:'dispatch',task:risk.tasks[0].id,team:['cleo']}).state;let restored=E.restore(E.serialize(risk));for(let tick=0;tick<p.returnAt;tick++){risk=E.apply(risk,{type:'advance'}).state;restored=E.apply(restored,{type:'advance'}).state;check(restored,risk,'risk result cannot reroll by restoring during travel');}}
 let lost=E.apply(E.createGame(71),{type:'start'}).state;for(let i=0;i<160&&lost.phase!=='lost';i++)lost=E.apply(lost,{type:lost.phase==='night'?'nextDay':'advance'}).state;check(lost.phase,'lost','legal neglect causes real trust failure');check(E.apply(lost,{type:'advance'}).ok,false,'terminal loss cannot advance');
 for(const raw of ['{','null','[]','{}',E.serialize(s).slice(0,-4)])check(E.restore(raw),null,'broken save rejected');
 report.claims.push('Independent subset scheduler computes visible skill, travel, fatigue, time and dependency rules without production preview; it compares those predictions and issues only public apply commands. Full runs contain no injected resources/skills or direct time mutation.');
 report.changedDuringReview=U.changed(slug,report.source);report.status='passed';
}catch(e){report.status='failed';report.error=e.stack;process.exitCode=1;}
fs.writeFileSync(path.join(__dirname,'independent-rescue-dispatch-results.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({status:report.status,checks:report.checks,runs:report.runs.length,error:report.error}));
