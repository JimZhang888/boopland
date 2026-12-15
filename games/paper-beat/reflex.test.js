'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {levels,Session,answer,restore,calibrate,summarize}=require('./reflex-engine.js');

test('every object pair, all stages and 100 seeds clear with two fingers and with a pointer',()=>{
  for(let seed=1;seed<=100;seed++) for(const [i,level] of levels.entries()) for(const dual of [true,false]) {
    let state=seed,now=0;
    const random=()=>((state=state*16807%2147483647)-1)/2147483646;
    const s=new Session(i,160,false,[],random);
    const counts={...level.cases};
    while(s.phase!=='finish'){
      assert.equal(s.phase,'wait');
      assert.ok(s.until-now>=450 && s.until-now<1400);
      s.tick(now=s.until);
      const choice=(s.card.includes('L')?1:0)+(s.card.includes('S')?2:0);
      assert.equal(answer(s.card),choice);
      assert.ok(--counts[s.card]>=0);
      if(!choice) s.tick(now+=level.limit+1);
      else if(dual&&choice===3) {
        s.press(2,now+=300);s.press(1,now+=25);
        s.release(2,now);s.release(1,now);
      } else s.press(choice,now+=320);
      assert.equal(s.phase,'done');s.tick(now=s.until);
    }
    assert.equal(s.stats.hits,level.total);
    assert.equal(s.stats.stars,3);
    assert.equal(s.stats.chain,level.total);
    const data=restore();data.records[i].log=s.log;
    assert.deepEqual(restore(data).records[i].log,s.log);
  }
});
function scene(card,learn=false) {
  const s=new Session(3,160,learn,[card]);s.tick(1500);return s;
}
test('window endpoints, order, contact overlap, one score per trial',()=>{
  for(const first of [1,2])for(const gap of [0,159.9,160,160.1]) {
    const s=scene('SL');
    s.press(first,1600);s.press(first,1601);s.press(3-first,1600+gap);
    s.press(3,1800);s.release(first,1900);s.release(3-first,2000);
    assert.equal(s.log.length,1);assert.equal(s.stats.hits,Number(gap<=160));
    s.tick(6000,true);assert.equal(s.phase,'done');s.tick(6001);assert.equal(s.phase,'finish');
  }
  const s=scene('SL');s.press(1,1700);s.release(1,1701);s.press(2,1702);
  assert.deepEqual(s.stats.errors,{split:1});
  const end=scene('SL');end.press(2,end.until);end.press(1,end.until+160);
  assert.equal(end.stats.hits,1);
});
test('timeout, early, stone inhibition, wrong side and swapped positions',()=>{
  for(const [card,bit,delay,reason] of [
    ['XL',1,1550,'ok'],['XL',1,1550.1,'late'],['XL',2,50,'side'],
    ['XX',1,80,'stone'],['XX',3,1500,'stone'],['XX',1,1600,'ok'],
    ['SX',2,450,'ok'],['LX',3,310,'side']
  ]) {
    const s=scene(card);s.press(bit,1500+delay);assert.equal(s.log[0].reason,reason);
  }
  const s=new Session(1,160);
  s.press(1,0);s.press(2,0);assert.deepEqual(s.stats.errors,{early:1});
  s.tick(99999);assert.equal(s.log.length,1);assert.equal(s.phase,'wait');
});
test('study waits indefinitely for chosen answer and manual advance',()=>{
  const s=scene('XX',true);s.tick(1e8);assert.equal(s.phase,'show');
  s.press(0,1e8);s.tick(1e9);assert.equal(s.stats.hits,1);
  assert.equal(s.phase,'done');s.next(1e10);assert.equal(s.phase,'finish');
});
test('calibration respects outliers and valid range, malformed save isolated',()=>{
  assert.deepEqual([[0,0,500],[40,500,35],[490,375,20]].map(calibrate),[95,120,240]);
  for(const data of [null,[],5,{index:7,tolerance:NaN,records:[{stars:5,best:Infinity,log:Array(8).fill(null)}]}]) {
    assert.deepEqual(restore(data),restore());
  }
  const data=restore();data.records[0].log=Array(8).fill({card:'__proto__'});
  assert.deepEqual(restore(data),restore());
});
test('progressive objectives distinguish accuracy, streak and speed',()=>{
  const assess=(pattern,ms=300)=>summarize(levels[0],[...pattern].map(c=>({reason:c==='1'?'ok':'side',card:'L_',ms}))).stars;
  assert.equal(assess('11111000'),0);assert.equal(assess('11101110'),1);
  assert.equal(assess('11111001'),2);assert.equal(assess('11111111',751),2);
  assert.equal(assess('11111111',750),3);
});
