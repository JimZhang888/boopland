'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const F=require('./flight.js'),{run}=require('./bot.cjs');

test('A predictable first leg, drag swaps, and limits',()=>{
 const s=F.fresh(1);
 assert.deepEqual(F.preview(s).energy,[9,9,10,10,6]);
 assert.equal(F.lift(s),false);
 assert.equal(F.feed(s,0),false);
 assert.equal(F.swap(s,0,8),false);
 assert.ok(F.swap(s,4,0));
 assert.equal(F.preview(s).energy[4],0);
 assert.equal(F.fly(s),false);
 assert.ok(F.feed(s,4));
 assert.equal(F.preview(s).energy[4],3);
 assert.ok(F.feed(s,4));
 assert.ok(F.recover(s));assert.equal(F.recover(s),false);
 assert.ok(F.fly(s));assert.equal(s.energy[4],3);
 assert.ok(F.swap(s,4,3));assert.ok(F.fly(s));
 assert.equal(s.lift,2);
 assert.ok(F.lift(s));assert.equal(F.preview(s).nextLift,0);
 assert.ok(F.lift(s));assert.equal(F.preview(s).nextLift,2);
 assert.ok(F.valid(s));
});
test('Exhaustion is forecast. Failure needs confirmation and never advances distance',()=>{
 const s=F.fresh(218);F.swap(s,4,0);
 const old=structuredClone(s);
 assert.ok(!F.fly(s));assert.deepEqual(s,old);
 assert.ok(F.fly(s,true));assert.equal(s.phase,'lost');
 assert.deepEqual(s.failed,[4]);assert.equal(s.km,0);assert.ok(F.valid(s));
 assert.ok(!F.swap(s,4,0)&&!F.recover(s)&&!F.feed(s,4)&&!F.fly(s,true));
});
test('Fork grants once; advertised skies and bonuses agree with the following leg',()=>{
 for(let seed=1;seed<=100;seed++){
  let s=F.fresh(seed);
  for(let n=0;n<3;n++)assert.ok(F.fly(s));
  assert.equal(s.phase,'fork');assert.ok(!F.fly(s));
  assert.ok(!F.camp(s,3));
  for(const road of F.choices(s)){
   let c=structuredClone(s),sky=F.forecast(seed,1,road);
   assert.ok(F.camp(c,road));assert.ok(!F.camp(c,road));assert.ok(F.valid(c));
   assert.equal(c.supply,2+F.roads[road].food);
   const rest=road===1&&sky[0].sky==='head'?2:F.roads[road].rest;
   assert.deepEqual(c.energy,s.energy.map((v,i)=>Math.min(v+rest,F.max[i])));
   assert.equal(c.lift,road===2&&sky[0].sky==='pass'?Math.min(3,s.lift+2):s.lift);
   assert.deepEqual(F.sky(c),sky);
   assert.deepEqual(F.preview(c).weather,sky[0]);
  }
 }
});
test('Same day, diverging routes, cap and badge checks',()=>{
 for(const route of ['high','low']){
  const {s,moves}=run(20261218,route,'craft');
  assert.equal(s.phase,'won');assert.equal(s.km,route==='high'?1560:1260);
  const daily=F.fresh(20261218,true);
  for(const [[a,b],up,aid,feed,road] of moves){
   if(a!==-1)F.swap(daily,a,b);
   if(up)F.lift(daily);
   if(aid)F.recover(daily);
   if(feed!=null)F.feed(daily,feed);
   const p=F.preview(daily);
   assert.ok(F.valid(daily));assert.ok(F.fly(daily));
   assert.deepEqual(p.energy,daily.energy);
   if(road!=null)assert.ok(F.camp(daily,road));
   assert.ok(F.valid(daily));
  }
  assert.deepEqual(daily,{...s,daily:true});
  assert.ok(!F.fly(daily)&&!F.recover(daily)&&!F.swap(daily,0,2));
 }
 const all=run(88,'high','craft').s;
 assert.ok(all.phase==='won'&&F.badges(all).every(Boolean));
});
test('Damaged saves and invalid routes',()=>{
 const v=F.fresh(33);
 for(const obj of [null,[],{},...[
  {energy:[15,0,2,2,3]},{leads:[5]},{meal:6},{soar:true},{order:[3,2,2,0,4]},
  {lift:4},{kit:-1},{km:1},{phase:'fork'},{leg:13},{roads:[3,2,2]}
 ].map(x=>({...v,...x}))])assert.equal(F.valid(obj),false);
});
test('Strategy samples; these are deterministic bots, not player win rates',()=>{
 for(const style of ['fixed','strong','craft']){
  const count=[];
  for(const route of ['high','low','lake']){
   let wins=0;
   for(let i=0;i<500;i++){
    const {s}=run(i*257,route,style);
    if(s.phase==='won')wins++;
   }
   count.push(wins);
  }
  console.log(style,count);
  assert.deepEqual(count,{fixed:[0,0,0],strong:[78,179,153],craft:[432,473,486]}[style]);
 }
});
test('Catalogue and all dynamic messages have complete dictionaries',()=>{
 let dict;
 global.BooplandI18n={register:(_,d)=>dict=d};
 require('./words.js');
 delete global.BooplandI18n;
 const entry=require('./catalog-entry.json');
 assert.equal(Object.keys(dict).length,14);
 for(const [lang,words] of Object.entries(dict)){
  assert.equal(words.title,lang==='zh-CN'?entry.title:entry.locales[lang].title);
  for(const [key,word] of Object.entries(dict.en)){
   assert.ok(words[key].length);
   assert.deepEqual(words[key].match(/{\w+}/g),word.match(/{\w+}/g));
  }
 }
});