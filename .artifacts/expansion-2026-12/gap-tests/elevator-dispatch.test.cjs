const{test}=require('node:test');const assert=require('node:assert/strict');const{load}=require('./helpers.cjs');
const{Shift}=load(['games/elevator-dispatch/dispatch.js'],'window.ElevatorDispatch');
for(let i=0;i<3;i++)test('elevator shift '+(i+1)+': automated dispatch conserves passengers, capacity and final tally',()=>{
  const s=new Shift(i),total=s.plan.waves.reduce((n,w)=>n+w.length-2,0);
  for(let k=0;k<2500&&!s.done;k++){
    if(!s.trip&&!s.pending.length){const target=s.riders[0]?.to||s.waiting.findIndex((line,j)=>j>0&&line.length);s.request(target>0?target:1);}
    s.advance(.1);assert.ok(s.riders.length<=4);assert.ok(s.position>=1&&s.position<=5);
    assert.equal(s.serial,s.delivered+s.left+s.riders.length+s.waitingCount);
    const ids=[...s.riders,...s.waiting.flat()].map(p=>p.id);assert.equal(new Set(ids).size,ids.length);
  }
  assert.equal(s.done,true);assert.equal(s.delivered+s.left,total);assert.ok(s.delivered>0);
  const report=JSON.stringify(s.report());s.advance(100);assert.equal(s.request(3),false);assert.equal(JSON.stringify(s.report()),report);
  const restart=new Shift(i);assert.equal(restart.now,0);assert.equal(restart.delivered,0);assert.equal(restart.left,0);
});
test('elevator ready, invalid requests, duplicate destination and cancellation preserve state',()=>{
  const s=new Shift(0),before=JSON.stringify(s);s.advance(100);assert.equal(JSON.stringify(s),before);
  for(const floor of [0,6,1.2,NaN])assert.equal(s.request(floor),false);
  assert.equal(JSON.stringify(s),before);assert.equal(s.request(5),true);assert.equal(s.request(5),false);
  assert.equal(s.request(2),true);assert.equal(s.cancel(-1),false);assert.equal(s.cancel(0),true);assert.equal(s.pending.length,0);
  const clock=s.now;s.advance(NaN);s.advance(Infinity);s.advance(-1);assert.equal(s.now,clock);
});
test('elevator event stepping gives the same result across time partitioning',()=>{
  const a=new Shift(1),b=new Shift(1);for(const floor of [1,4,5,2,1]){a.request(floor);b.request(floor);}
  a.advance(30);for(let i=0;i<300;i++)b.advance(.1);
  assert.deepEqual(JSON.parse(JSON.stringify(a.report())),JSON.parse(JSON.stringify(b.report())));assert.equal(a.floor,b.floor);assert.equal(a.waitingCount,b.waitingCount);assert.equal(a.riders.length,b.riders.length);
});
