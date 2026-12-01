'use strict';
// Independent CSP oracle; does not call SeatHarmony.solve/evaluateRule/hazards.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const U=require('./review-b-utils.cjs');
const slug='seat-harmony',dir=path.join(U.root,'games',slug);
function rulesOkay(level,placements,i,requireComplete=false){
 const s=level.seats[placements[i]];if(!s)return true;
 const man=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
 for(const r of level.people[i].rules){
  if(r.type==='window'&&!s.window)return false;
  if(r.type==='aisle'&&!s.aisle)return false;
  if(r.type==='front'&&level.seats.some(t=>t.y<s.y))return false;
  if(r.type==='back'&&level.seats.some(t=>t.y>s.y))return false;
  if(r.type==='table'&&s.table!==r.table)return false;
  if(r.type==='quiet'||r.type==='fresh'){
   const emission=r.type==='quiet'?'noisy':'scented',environment=r.type==='quiet'?'noise':'scent';
   if(s[environment])return false;
   if(level.people.some((p,j)=>j!==i&&p[emission]&&level.seats[placements[j]]&&man(s,level.seats[placements[j]])<=1))return false;
  }
  const other=level.seats[placements[r.target]];if(r.target===undefined)continue;if(!other){if(requireComplete)return false;continue;}
  const d=man(s,other);
  if(r.type==='neighbor'&&d!==1)return false;
  if(r.type==='apart'&&d<2)return false;
  if(r.type==='near'&&d>2)return false;
  if(r.type==='far'&&d<3)return false;
  if(r.type==='together'&&s.table!==other.table)return false;
  if(r.type==='separate'&&s.table===other.table)return false;
 }
 return true;
}
function independentlySolve(level,limit=2){
 const values=Array(level.people.length).fill(null),occupied=new Set(),solutions=[];let nodes=0;
 const consistent=()=>level.people.every((_,i)=>rulesOkay(level,values,i));
 function visit(left){
  if(++nodes>2_000_000)throw new Error('Independent search budget exceeded: '+level.id);
  if(!left){solutions.push(values.slice());return;}
  let chosen=-1,options=null;
  for(let i=0;i<values.length;i++)if(values[i]===null){
   const domain=[];
   for(let s=0;s<level.seats.length;s++)if(!occupied.has(s)){values[i]=s;if(consistent())domain.push(s);values[i]=null;}
   if(!domain.length)return;
   if(!options||domain.length<options.length){chosen=i;options=domain;}
  }
  for(const s of options){values[chosen]=s;occupied.add(s);visit(left-1);occupied.delete(s);values[chosen]=null;if(solutions.length>=limit)return;}
 }
 visit(values.length);return{solutions,nodes};
}
module.exports={rulesOkay,independentlySolve};
if(require.main===module){
 const deliveryPath=path.join(dir,'delivery.json');const delivery=fs.existsSync(deliveryPath)?JSON.parse(fs.readFileSync(deliveryPath,'utf8')):null;
 if(!/^(complete|completed)$/i.test(delivery?.status||'')){console.log('pending_delivery: '+slug);process.exit(0);}
 const E=require(path.join(dir,'engine.js')),raw=require(path.join(dir,'levels.js')),levels=Array.isArray(raw)?raw:raw.levels||raw.LEVELS;
 assert.ok(Array.isArray(levels),'identify published level list');
 const report={slug,source:U.snapshot(slug),framework:'independent assertion script',levels:[],checks:0,claims:[]};
 const check=(actual,expected,msg)=>{report.checks++;assert.deepEqual(actual,expected,msg);};
 U.record(slug,{status:'reviewing',source:report.source});
 try{
  check(levels.length>=32,true,'at least 32 authored puzzles');
  const progress=E.newProgress(levels);let seed=0x8e94c27a;const random=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return(seed>>>0)/4294967296;};
  for(let li=0;li<levels.length;li++){
   const level=levels[li],sol=independentlySolve(level);check(sol.solutions.length>0,true,level.id+': independently satisfiable');
   report.levels.push({id:level.id,solutionsAtLeast:sol.solutions.length,nodes:sol.nodes,witness:sol.solutions[0]});
   if(li>=24)check(sol.solutions.length,1,'last eight puzzles are independently unique');
   check(progress.current,li,'campaign progressed through public unlock command');
   const state=progress.state;
   sol.solutions[0].forEach((s,i)=>check(E.move(level,state,i,s),true,'normal placement accepted'));
   check(E.evaluate(level,state).won,true,'independent complete assignment wins through normal moves');
   check(E.markWin(progress,levels),true,'normal win records stars');
   const restored=E.restore(E.save(progress),levels);check(restored.recovered,false,'valid campaign save accepted');check(restored.progress,progress,'save round-trip retains exact game state');
   if(li+1<levels.length)check(E.openLevel(progress,levels,li+1),true,'next level unlocks');
   for(let iteration=0;iteration<100;iteration++){
    const seats=level.seats.map((_,i)=>i).sort(()=>random()-.5),placements=level.people.map((_,i)=>random()<.25?null:seats[i]);
    const synthetic={...E.createState(level),placements};const result=E.evaluate(level,synthetic);
    const happy=placements.map((s,i)=>s!==null&&rulesOkay(level,placements,i,true));
    check(result.guests.map(p=>p.happy),happy,level.id+': independent constraint oracle agrees on unique-seat fixture');
    check(result.won,happy.every(Boolean),level.id+': victory requires every visible preference');
   }
   const s=E.createState(level);E.move(level,s,0,0);if(level.people.length>1){E.move(level,s,1,1);const before=s.placements.slice();E.move(level,s,0,1);check(s.placements.slice(0,2),[1,0],'swap moves prior occupant to origin');E.undo(s);check(s.placements,before,'undo restores both swapped people');}
   for(const [person,destination]of [[-1,0],[10000,0],[0,-1],[0,10000],[0,.5]]){const before=JSON.stringify(s);check(E.move(level,s,person,destination),false,'invalid move rejected');check(JSON.stringify(s),before,'invalid move atomic');}
  }
  for(const raw of ['{','null','[]',JSON.stringify({...progress,version:999}),JSON.stringify({...progress,current:900}),JSON.stringify({...progress,state:{...progress.state,placements:progress.state.placements.map(()=>0)}}),JSON.stringify({...progress,state:{...progress.state,moves:-1}}),JSON.stringify({...progress,state:{...progress.state,history:[[999]]}})])check(E.restore(raw,levels).recovered,true,'corrupt campaign safely resets');
  report.claims.push('All levels solved independently and completed consecutively through create/move/markWin/openLevel commands. No injected win/score/unlock state was used in the campaign witness.');
  report.claims.push('Generated partial placement boards are explicitly synthetic rule-comparison fixtures, not complete-run evidence.');
  report.changedDuringReview=U.changed(slug,report.source);report.status='passed';
 }catch(e){report.status='failed';report.error=e.stack;process.exitCode=1;}
 fs.writeFileSync(path.join(__dirname,'independent-seat-harmony-results.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({status:report.status,checks:report.checks,levels:report.levels.length,error:report.error}));
}
