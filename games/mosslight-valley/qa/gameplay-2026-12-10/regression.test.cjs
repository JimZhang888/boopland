'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),E=require('../../engine.js'),S=require('../solver.cjs');
const ok=(s,a)=>{const r=E.dispatch(s,a);assert.ok(r.ok,JSON.stringify({a,r,day:s.day}));return r;};
test('better fishing always retains seasonal donation fish and never lowers catch value',()=>{
 for(let season=0;season<4;season++)for(let rod=0;rod<=3;rod++){
  let previousValue=0;for(const quality of [.32,.5,.65,.66,.82,.83,.88,.89,1]){
   const s=E.create();s.day=season*21+1;s.rod=rod;const base=['carp','trout','perch','icefish'][season];ok(s,{type:'fishStart'});const r=ok(s,{type:'fishFinish',quality});assert.ok(E.qty(s,base)>=1);
   const value=E.qty(s,base)*E.prices[base]+E.qty(s,'salmon')*E.prices.salmon+E.qty(s,'moonfish')*E.prices.moonfish;assert.ok(value>=previousValue);previousValue=value;
   if(r.key==='caughtBonus'){assert.equal(E.qty(s,base),1);assert.equal(E.qty(s,r.values.bonus),1);assert.equal(s.stats.fish,2);}
  }
 }
});
test('the whole visible green band catches; instant casting starts outside it for every rod',()=>{
 for(let rod=0;rod<=3;rod++)for(const level of [0,5,10]){
  const s=E.create();s.rod=rod;s.skills.fish=level*level*12;
  const half=E.fishWidth(s)/2,positions=[50-half,50-half+.01,50,50+half-.01,50+half];
  assert.ok(E.fishPosition(0)<50-half);assert.equal(E.fishQuality(s,E.fishPosition(0)),0);
  for(const x of positions){const a=E.create();a.rod=rod;a.skills.fish=s.skills.fish;ok(a,{type:'fishStart'});ok(a,{type:'fishFinish',quality:E.fishQuality(a,x)});assert.ok(a.stats.fish>0,'in-band position '+x);}
  for(const x of [50-half-.01,50+half+.01,NaN,Infinity])assert.equal(E.fishQuality(s,x),0);
 }
});
test('new and older greenhouse crops are automatically watered without wasting energy',()=>{
 const s=E.create();s.day=64;s.buildings=['bridge','well','mill','greenhouse'];s.seeds.melon=1;
 ok(s,{type:'plot',index:36});ok(s,{type:'plot',index:36,crop:'melon'});assert.equal(s.plots[36].water,true);
 s.plots[36].water=false; // Previous-version save: automatic irrigation still applies.
 assert.equal(E.isWatered(s,36),true);const before=JSON.stringify(s);
 assert.equal(E.dispatch(s,{type:'waterAll'}).key,'nothing');assert.equal(JSON.stringify(s),before);
 assert.equal(E.dispatch(s,{type:'plot',index:36}).key,'growing');assert.equal(JSON.stringify(s),before);
 ok(s,{type:'sleep'});assert.equal(s.plots[36].growth,1);assert.ok(E.decode(E.encode(s)));
});
test('harvesting a regrowing crop in rain keeps effective watering and no duplicate charge',()=>{
 const s=E.create();while(E.weather(s)!=='rain')ok(s,{type:'sleep'});s.buildings=['bridge','well'];
 s.plots[0]={tilled:true,crop:'pea',growth:E.byCrop.pea.days,water:true,fertilized:false};
 ok(s,{type:'plot',index:0});assert.equal(s.plots[0].water,true);assert.equal(E.isWatered(s,0),true);
 const energy=s.energy;assert.equal(E.dispatch(s,{type:'waterAll'}).key,'nothing');assert.equal(s.energy,energy);
});
test('zero-money zero-inventory boundary state can restart through free daily forage',()=>{
 const s=E.create();s.money=0;s.inv={};s.seeds={};ok(s,{type:'travel',zone:'forest'});ok(s,{type:'forage',index:0});ok(s,{type:'sell',id:'wood',all:true});ok(s,{type:'buySeed',id:'radish'});
 ok(s,{type:'travel',zone:'farm'});ok(s,{type:'plot',index:0});ok(s,{type:'plot',index:0,crop:'radish'});
 for(let n=0;n<3;n++){if(!E.isWatered(s,0))ok(s,{type:'plot',index:0});ok(s,{type:'sleep'});}
 ok(s,{type:'plot',index:0});ok(s,{type:'sell',id:'radish'});assert.ok(s.money>0);assert.equal(s.stats.harvest,1);assert.ok(E.validate(s));
});
test('missing the first spring can recover in a later year without resetting',()=>{
 const s=E.create();for(let i=0;i<21;i++)ok(s,{type:'sleep'});const trace=[];
 for(let step=0;step<20000&&!s.won&&s.day<=252;step++){const a=S.next(s);assert.ok(a);ok(s,a);if(a.type==='sleep')trace.push({day:s.day,money:s.money,bundles:[...s.bundles]});}
 assert.ok(s.won);assert.ok(s.day>84);assert.ok(s.bundles.every(Boolean));assert.equal(s.buildings.length,6);
 fs.writeFileSync(path.join(__dirname,'late-start-recovery.json'),JSON.stringify({kind:'public-action simulation; first 21 days deliberately slept through',won:s.won,day:s.day,money:s.money,trace},null,2));
});

