'use strict';
const E=require('../engine.js');
// A deterministic policy issues only public engine actions. No balances, unlocks,
// clocks, inventories or completion flags are assigned by the solver.
function next(s,route='grower'){
 const q=id=>E.qty(s,id),can=(energy,time=10)=>s.energy>=energy&&s.time+time<=1380;
 if(s.fishing)return {type:'fishFinish',quality:.55};
 if(s.won)return null;
 const reserve={wood:240,stone:200,copper:50,iron:95,crystal:70,herb:10,mushroom:10,berry:12,egg:3,milk:4,wool:4};
 for(let sea=0;sea<4;sea++){if(!s.bundles[sea])for(const [id,n] of Object.entries(E.bundleCost(sea)))reserve[id]=n;}
 for(let i=0;i<3;i++){const o=E.order(s,i);if(!s.completedOrders.includes(o.key)&&q(o.id)>=o.count+(reserve[o.id]||0))return {type:'order',index:i};}
 for(const [id,n] of Object.entries(s.inv)){if(n>(reserve[id]||0)){if(n-(reserve[id]||0)>=1)return {type:'sell',id,all:!reserve[id]};}}
 for(let i=0;i<E.milestones.length;i++){const [id,n]=E.milestones[i],v=id==='floor'?s.mine.best:id==='friend'?Object.values(s.friends).filter(f=>f.xp>=80).length:s.stats[id];if(v>=n&&!s.claimed.includes(i))return {type:'claim',index:i};}
 for(let i=0;i<4;i++)if(!s.bundles[i]&&E.enough(s,E.bundleCost(i)))return {type:'bundle',index:i};
 if(s.day>=84&&s.buildings.length===6&&s.bundles.every(Boolean))return {type:'ceremony'};
 for(const b of E.buildings)if(!s.buildings.includes(b.id)&&E.buildReady(s,b)&&s.money>=b.coin+150&&E.enough(s,b.cost))return {type:'build',id:b.id};
 if(E.level(s,'farm')>=5&&!s.profession)return {type:'profession',id:route};
 if(s.tool<2){const lv=s.tool,cost={wood:15*(lv+1),[lv===0?'copper':'iron']:5*(lv+1)};if(s.money>=250*(lv+1)+400&&E.enough(s,cost))return {type:'upgrade',id:'tool'};}
 if(s.animals.length&&s.fed!==s.day&&s.money>=s.animals.length*8)return {type:'feed'};
 if(s.animals.length&&s.petDay!==s.day&&can(0,8))return {type:'pet'};
 if(route==='artisan'&&s.buildings.includes('mill')){
  const have=id=>s.animals.some(a=>a.id===id);
  for(const id of ['chicken','cow','sheep'])if(!have(id)&&s.money>E.animals[id].price+600)return {type:'animal',id};
  for(const id of ['jam','cheese','cloth']){const r=E.recipes.find(r=>r.id===id);if(can(1)&&E.enough(s,r.cost)&&s.jobs.filter(j=>j.machine===r.machine).length<1)return {type:'craft',id};}
 }
 // Turn spare berries and herbs into usable energy instead of forcing early sleep.
 if(s.energy<20&&s.time<1250){for(const id of ['soup','bread','berry','mushroom'])if(q(id)>0)return {type:'eat',id};}
 for(let i=0;i<24;i++){const p=s.plots[i];if(p.crop&&p.growth>=E.byCrop[p.crop].days&&can(1,5))return {type:'plot',index:i,crop:p.crop};}
 if(s.buildings.includes('well')){const n=s.plots.filter(p=>p.crop&&!p.water).length;if(n&&can(Math.ceil(n*.7),Math.ceil(n*2)))return {type:'waterAll'};}
 else for(let i=0;i<24;i++){const p=s.plots[i];if(p.crop&&!p.water&&can(Math.max(1,3-s.tool),6))return {type:'plot',index:i};}
 const sea=E.season(s),base=E.crops[sea*4],second=E.crops[sea*4+1];
 for(let i=0;i<(route==='artisan'?12:18);i++){
  const p=s.plots[i];if(p.crop)continue;const c=i<3&&!s.bundles[sea]?second:base;
  if(22-E.seasonDay(s)<=c.days)continue;
  if(!p.tilled&&can(Math.max(1,3-s.tool),8))return {type:'plot',index:i,crop:c.id};
  if(!(s.seeds[c.id]>0)&&s.money>=c.cost+20)return {type:'buySeed',id:c.id,n:1};
  if(p.tilled&&s.seeds[c.id]>0&&can(1,5))return {type:'plot',index:i,crop:c.id};
 }
 // Resource-oriented orders only spend stock above restoration reserves.
 for(let i=0;i<3;i++){const o=E.order(s,i);if(!s.completedOrders.includes(o.key)&&q(o.id)>=o.count+(reserve[o.id]||0))return {type:'order',index:i};}
 for(const id of E.npc)if(s.friends[id].talk!==s.day&&can(0,10))return {type:'talk',id};
 const cap=s.buildings.includes('observatory')?40:s.buildings.includes('greenhouse')?35:s.buildings.includes('mill')?25:10;const needsMine=s.buildings.includes('bridge')&&(q('copper')<25||cap>=25&&q('iron')<70||cap>=35&&q('crystal')<65||s.mine.best<cap);
 if(needsMine&&can(12,45)){
  if(s.zone!=='mine'&&!s.mine.floor)return {type:'travel',zone:'mine'};
  if(!s.mine.floor){let floor=1;if(s.mine.best>=25&&q('crystal')<65)floor=26;else if(s.mine.best>=10&&q('iron')<70)floor=11;else if(s.mine.best>=5&&q('copper')>=25)floor=Math.min(36,E.checkpoint(s)+1);floor=Math.min(floor,cap===10?6:cap===25?21:cap===35?31:36);return {type:'mineEnter',floor};}
  if(s.mine.nodes<3)return {type:'mineHit',careful:s.mine.health<30};
  if(s.mine.floor<cap)return {type:'mineDown'};
  if(s.mine.nodes<4)return {type:'mineHit',careful:true};
  return {type:'mineLeave'};
 }
 if(!s.bundles[sea]&&q(['carp','trout','perch','icefish'][sea])<2&&can(6,25))return {type:'fishStart'};
 const gather=['wood','berry','stone','herb','wood','mushroom','berry','stone','wood','herb','mushroom','wood'];
 for(let i=0;i<12;i++){const id=gather[i];if(!s.forage.used.includes(i)&&q(id)<(reserve[id]||20)&&can(Math.max(1,5-s.tool),14)){if(s.zone!=='forest')return {type:'travel',zone:'forest'};return {type:'forage',index:i};}}
 return {type:'sleep'};
}
function run(seed=137,route='grower',maxDays=130){const s=E.create(seed),trace=[],days=[];let steps=0;while(!s.won&&s.day<=maxDays&&steps++<25000){const a=next(s,route);if(!a)break;const r=E.dispatch(s,a);if(!r.ok)throw Error(JSON.stringify({day:s.day,a,r,energy:s.energy,time:s.time}));trace.push(a);if(a.type==='sleep')days.push({day:s.day,money:s.money,buildings:[...s.buildings],bundles:[...s.bundles],best:s.mine.best,actions:s.stats.actions});}return {state:s,trace,days};}
module.exports={next,run};if(require.main===module){const fs=require('node:fs'),path=require('node:path');const reports=[];for(const seed of [137,331,927])for(const route of ['grower','artisan']){const out=run(seed,route);reports.push({seed,route,won:out.state.won,day:out.state.day,steps:out.trace.length,stats:out.state.stats,buildings:out.state.buildings,bundles:out.state.bundles,mine:out.state.mine.best,inventory:out.state.inv,days:out.days});console.log(JSON.stringify({...reports.at(-1),days:undefined,inventory:undefined}));}fs.writeFileSync(path.join(__dirname,'balance-results.json'),JSON.stringify(reports,null,2));}
