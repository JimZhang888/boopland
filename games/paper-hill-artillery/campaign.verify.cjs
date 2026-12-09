const fs=require('node:fs'),assert=require('node:assert/strict'),E=require('./engine.js');
const results=[],started=Date.now();
for(let mission=0;mission<12;mission++){
 const s=E.create({mission});let actions=[],ticks=0;
 while(!s.result&&s.turn<150){
  if(s.phase==='aim'){
   let best=null; if(s.team===1){E.prepareAI(s);while(s.phase==='move')E.step(s);if(s.result)break;}
   if(s.team===0){for(const u of s.units.filter(u=>u.team===0&&u.hp>0)){E.select(s,u.id);const p=E.plan(s,2);if(!best||p.score>best.score)best={...p,id:u.id};}E.select(s,best.id);}else best=E.plan(s,s.ai);
   const before={team:s.team,turn:s.turn,active:s.active,x:E.current(s).x,y:E.current(s).y,angle:best.angle,power:best.power,weapon:best.weapon};
   assert.ok(E.applyPlan(s,best));actions.push(before);
  }
  let steps=0;while(!s.result&&s.phase!=='aim'&&steps++<2400){E.step(s);ticks++;}assert.ok(steps<2400,'stuck mission '+mission);
 }
 results.push({mission:mission+1,seed:s.seed,result:s.result,turn:s.turn,shots:s.stats.shots,survivors:s.units.filter(u=>u.team===0&&u.hp>0).length,ticks,actions});console.log(JSON.stringify({...results.at(-1),actions:undefined}));
}
fs.mkdirSync(__dirname+'/evidence',{recursive:true});fs.writeFileSync(__dirname+'/evidence/campaign-engine.json',JSON.stringify({method:'Deterministic engine simulation; legal aim/select/fire APIs. Player trajectory search at precision 2; campaign AI at authored level. Not browser or human play.',durationMs:Date.now()-started,results},null,2));assert.ok(results.every(r=>r.result==='win'),'at least one campaign lacks a winning legal trace');

