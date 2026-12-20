// Run with node --test physics.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('./physics.js');

function pull(s, dx, dy, frames, x=0, y=0, profile=()=>1) {
  T.start(s,x,y);
  for(let i=0;i<frames;i++) {
    const f=profile(i)/frames;
    T.step(s,dx*f,dy*f);
  }
  T.release(s);
  let n=0;
  while(!T.step(s)) assert.ok(++n<600, 'Motion must settle within five seconds');
  T.settle(s);
  return s;
}
test('all arrangements start stable and stay at rest',()=>{
  T.levels.forEach((_,id)=>{
    const s=T.create(id);
    for(let i=0;i<600;i++) T.step(s);
    for(const p of s.dishes) {
      assert.equal(p.drift,0);
      assert.equal(p.peak,0);
      assert.equal(p.tipped,false);
    }
  });
});
test('speed, angle, grip and acceleration change the outcome',()=>{
  const fast=pull(T.create(0),350,0,10);
  const slow=pull(T.create(0),350,0,70);
  assert.ok(fast.clear && T.result(fast).ok);
  assert.ok(!T.result(slow).ok);
  const straight=pull(T.create(1),-330,0,17);
  const oblique=pull(T.create(1),-261,200,17);
  assert.ok(T.result(straight).ok);
  assert.equal(T.result(oblique).reason,'split');
  const centre=pull(T.create(0),0,330,9);
  const side=pull(T.create(0),0,330,9,-192,0);
  assert.ok(Math.abs(side.a)>.1);
  assert.ok(T.result(side).score<T.result(centre).score);
  const speeding=pull(T.create(0),250,0,24,0,0,i=>(2*i+1)/24);
  const slowing=pull(T.create(0),250,0,24,0,0,i=>(47-2*i)/24);
  assert.ok(speeding.clear && !slowing.clear);
});
test('a partial pull is playable and a quick short flick cannot clear the table',()=>{
  const s=pull(T.create(0),35,0,1);
  assert.ok(!s.clear && s.x>0 && T.grab(s,0,0));
  pull(s,0,-355,10);
  assert.ok(s.clear);
  assert.equal(s.pulls,2);
});
test('collisions, tipping, cat and jam use different failure conditions',()=>{
  assert.ok(pull(T.create(7),-304,126,35).hits>0);
  assert.equal(T.result(pull(T.create(2),-285,-164,14)).reason,'spill');
  assert.equal(T.result(pull(T.create(4),-261,200,20)).reason,'awake');
  assert.equal(T.result(pull(T.create(5),330,0,8)).reason,'jarLeft');
  assert.ok(T.result(pull(T.create(5),330,0,13)).ok);
});
test('each scene has a three-star solution, with no spontaneous drift between layers',()=>{
  const samples=[
    [-348,0,7],[-90,-336,7],[-90,-336,7],[0,-348,7],[-348,0,7],
    [348,0,12],[90,-336,7],[-90,-336,7],[174,-301,7],[0,-348,7],
    [-174,301,11,120],[-348,0,7]
  ];
  samples.forEach(([dx,dy,n,offset=0],id)=>{
    const state=T.create(id);
    for(let i=0;i<T.layers[id];i++) {
      const sign=i%2?-1:1;
      const x=sign*(-130*dx-offset*dy)/348;
      const y=sign*(-130*dy+offset*dx)/348;
      assert.ok(T.grab(state,x,y));
      pull(state,sign*dx,sign*dy,n,x,y);
      assert.equal(state.left,Math.max(1,T.layers[id]-i-1));
      assert.equal(state.clear,i===T.layers[id]-1);
      for(const p of state.dishes) assert.equal(Math.hypot(p.vx,p.vy),0);
    }
    assert.equal(T.result(state).stars,3,'table '+(id+1));
  });
});
