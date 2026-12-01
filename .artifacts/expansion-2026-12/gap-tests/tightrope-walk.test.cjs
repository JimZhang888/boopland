const{test}=require('node:test');const assert=require('node:assert/strict');const{load}=require('./helpers.cjs');
const E=load(['games/tightrope-walk/walk.js'],'RopeWalk');
for(let i=0;i<E.routes.length;i++)test('tightrope '+(i+1)+': feedback controls cross the route and final state freezes',()=>{
  const s=E.start(i);for(let n=0;n<20000&&s.status==='walking';n++){
    const wind=E.weather(s);E.step(s,Math.max(-1,Math.min(1,-s.angle*.12-s.velocity*.065-wind.force/66)));
    assert.ok(Number.isFinite(s.angle));assert.ok(s.distance>=0&&s.distance<=s.route.length);
  }
  assert.equal(s.status,'crossed');const r=E.reward(s);assert.ok(r.points>=0&&r.points<=1000);assert.ok(r.stability>=0&&r.stability<=100);
  const old=JSON.stringify(s);E.step(s,1);assert.equal(JSON.stringify(s),old);assert.equal(E.start(i).distance,0);
});
test('tightrope sustained extreme lean falls and safe first span has no gust',()=>{
  const s=E.start(0);assert.equal(E.weather(s).force,0);for(let i=0;i<20000&&s.status==='walking';i++)E.step(s,1);
  assert.equal(s.status,'fell');assert.ok(Math.abs(s.angle)>=E.limit);const old=JSON.stringify(s);E.step(s,-1);assert.equal(JSON.stringify(s),old);
});
