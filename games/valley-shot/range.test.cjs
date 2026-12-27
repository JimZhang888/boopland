// Run with node --test range.test.cjs
const {test}=require('node:test');
const assert=require('node:assert/strict');
const R=require('./range.js');

for(const l of R.lanes){
  const d=l.d;
  // Independent pitch solution at the moment the robot crosses the line.
  const cross=l.first+l.gap*3;
  const y=l.floor+3.23*l.scale;
  let lo=-.137,hi=.029;
  for(let i=0;i<40;i++){
    const p=(lo+hi)/2;
    const dy=R.height(R.flight(d,p),p)-y;
    if(dy>0)hi=p;else lo=p;
  }
  const pitch=(lo+hi)/2;
  const shoot=(offset=0,elevation=0,broken=new Set())=>{
    const angle=pitch+elevation;
    return R.fire(cross-R.flight(d,angle)+offset,angle,broken);
  };
  test(d+' m • hit, flight time, replay and reticle registration',()=>{
    const s=shoot();
    const previousTime=d/(338*Math.cos(pitch));
    assert.ok(Math.abs(s.dt-previousTime/1.25)<1e-8);
    assert.ok(Math.abs(R.height(s.dt/2,pitch)-
      (R.eye+d/2*Math.tan(pitch)-9.81*previousTime**2/8))<1e-8);
    assert.equal(s.target.d,d);
    assert.equal(s.bull,true);
    assert.ok(Math.abs(R.depth(s.end,pitch)-d)<1e-8);
    assert.ok(Math.abs(s.target.x)<1e-8);
    assert.equal(s.dt,s.end);
    assert.deepEqual(R.runner(l,s.target.id,s.time+s.dt),s.target);
    const tick=R.gravity*(d/R.speed)**2/2/d;
    assert.ok(Math.abs(pitch-Math.atan2(y-R.eye,d)-tick)<.0001);
  });
  test(d+' m • misses on both sides and above and below',()=>{
    assert.equal(shoot(-.71).reason,'early');
    assert.equal(shoot(.71).reason,'late');
    assert.equal(shoot(0,.016).reason,'high');
    const low=shoot(0,-.016);
    assert.equal(low.reason,'low');
    assert.equal(low.target.d,d);
    assert.ok(low.dt<=low.end);
  });
  test(d+' m • destroyed targets cannot score twice',()=>{
    const before=new Set([d+'/3']);
    const s=shoot(0,0,before);
    before.clear();
    assert.equal(s.hit,false);
    assert.equal(R.points(s,1),0);
    assert.equal(s.before.size,1);
  });
}
test('A low 500 m shot hits the slope before reaching the target',()=>{
  const s=R.fire(6.88,-.014,new Set());
  assert.equal(s.grounded,true);
  assert.equal(s.target.d,500);
  assert.equal(s.reason,'low');
  assert.ok(R.depth(s.end,s.pitch)<500);
});
test('Lane values, bullseye bonus and capped streak',()=>{
  const hit={target:{d:300},hit:true};
  assert.equal(R.points(hit,1),200);
  assert.equal(R.points({...hit,bull:true},1),400);
  assert.equal(R.points(hit,2),225);
  assert.equal(R.points(hit,9),325);
});
