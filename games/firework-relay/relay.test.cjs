const R=require('./relay'),assert=require('node:assert/strict'),test=require('node:test');
test('36 reproducible cards with three attainable star thresholds and full chains',()=>{
  for(let i=0;i<36;i++){
    const m=R.make(i),h=m.hint;
    assert.deepEqual(R.make(i),m);
    const s=R.run(m.seeds,h.x,h.y,h.t);
    assert.equal(s.count,m.seeds.length);
    assert.equal(s.bursts.length,s.count+1);
    assert.equal(R.stars(m,s.count,s.depth),3);
    assert.equal(R.stars(m,s.count-1),2);
    assert.equal(R.stars(m,m.goal),1);
    assert.equal(R.stars(m,m.goal-1),0);
    assert(s.depth>=3);
    if(i>=2)assert.equal(R.stars(m,s.count,m.minDepth-1),2);
  }
});
test('After the introduction the center alone cannot clear a card at all times',()=>{
  for(let i=2;i<36;i++){
    const b=R.make(i);
    assert(Array.from({length:24},(_,n)=>n/3).some(t=>R.run(b.seeds,180,210,t).count<b.goal),i+1);
  }
});
test('Fan direction, fuse, single-target tracking and a cold start',()=>{
  const seed=(x,k='ring')=>({x,y:200,ax:0,ay:0,phase:0,dir:0,kind:k});
  const shoot=k=>R.run([seed(160,k),seed(75),seed(250)],160,200,0);
  assert.equal(shoot('fan').count,2);
  assert.equal(shoot('seek').count,2);
  assert.equal(shoot('seek').bursts[1].target,1);
  assert.equal(shoot('delay').count,3);
  assert(shoot('delay').bursts[1].t>.68);
  assert.equal(R.run([seed(90)],350,12,0).count,0);
});

