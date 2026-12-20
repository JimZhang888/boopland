// Run with node --test stride.test.cjs. No dependencies or disk writes.
'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const E=require('./stride.js');

function run(leg, seconds, x=0) {
  const s=E.start();
  s.safe=s.x=x;
  E.equip(s,leg);
  for(let i=0;i<E.HZ*seconds;i++) E.step(s);
  return s;
}

test('dot, knots, repeated points, long and invalid samples stay bounded',()=>{
  const cases=[
    [],[[1,2]],[[7,7],[7,7]],[[1,1],[1,1],[1,2]],[[NaN,0],[1,Infinity]],
    [[-40,-40],[40,40],[-40,40],[40,-40],[-40,-40]],
    Array.from({length:241},(_,i)=>[80*(i%2),0]),
    [[0,0],[300000,-100000],[100,2500]], Array.from({length:25000},(_,i)=>[i/50,Math.sin(i/100)*110])
  ];
  for(const p of cases) {
    const leg=E.stroke(p);
    assert(E.validInk(leg.data));
    assert(leg.data.p.length<=121 && leg.cloud.length<=362);
    assert(leg.radius>0 && leg.radius<81);
    const s=run(leg,4);
    assert(s.x>0 && [s.x,s.y,s.angle,s.v,s.vy].every(Number.isFinite));
  }
  assert(!E.validInk({loop:true,p:[[0,0],[0,500]]}));
});

test('contact and bounce depend on the actual stroke, even with the same radius',()=>{
  const line=E.stroke([[0,0],[0,50]]);
  const elbow=E.stroke([[0,0],[0,40],[30,40]]);
  assert.equal(line.radius,elbow.radius);
  assert(Math.abs(run(line,2).x-run(elbow,2).x)>6);
  function bounce(leg){
    const s=E.start();E.equip(s,leg);
    const heights=Array.from({length:115},()=>{E.step(s);return s.y;});
    return Math.max(...heights)-Math.min(...heights);
  }
  assert(bounce(E.legs[0])<1);
  assert(bounce(E.legs[1])>8);
  const d=E.legs.map(l=>run(l,6).x);
  assert.equal(new Set(d.map(Math.floor)).size,4);
  console.log('6 s (m)',d.map(n=>(n/E.M).toFixed(2)));
});

test('long stroke spans first gap, hook clears wall, small loop frees tunnel',()=>{
  const [wheel,,stride,hook]=E.legs;
  assert(run(wheel,3,1210).falls>0);
  const clear=run(stride,6);assert(clear.x>1750 && !clear.falls);
  const wall=run(wheel,3,2890);
  assert.equal(wall.stop,'step');
  E.equip(wall,hook);
  for(let i=0;i<E.HZ;i++)E.step(wall);
  assert(wall.x>3180);
  const tunnel=run(hook,10);
  assert.equal(tunnel.stop,'tunnel');
  E.equip(tunnel,wheel);
  for(let i=0;i<2*E.HZ;i++)E.step(tunnel);
  assert(tunnel.x>2853);
});

test('opening race and serialized replay cross the line together',()=>{
  const inputs=[[0,0],[428,1],[720,2],[1063,0],[1336,3]];
  const a=E.start(),b=E.start();
  while(a.x<E.FINISH && a.t<2400) {
    for(const [tick,i] of inputs)if(tick===a.t) {
      E.equip(a,E.legs[i]);E.equip(b,E.build(JSON.parse(JSON.stringify(E.legs[i].data))));
    }
    E.step(a);E.step(b);
    assert.equal(a.x,b.x);assert.equal(a.y,b.y);
  }
  assert.equal(a.t,1717);assert.equal(a.falls,0);
});

test('repeatable long run exercises every surface and immediate changes',()=>{
  const types=new Set(),s=E.start();
  for(let i=0;i<120*E.HZ;i++){
    const t=E.at(s.x).type;types.add(t);
    const next=E.at(s.x+65).type;
    const leg=E.legs[t==='tunnel'||next==='tunnel'?0:next==='step'||t==='step'?3:2];
    if(leg!==s.leg)E.equip(s,leg);
    E.step(s);
    assert(Number.isFinite(s.x+s.y+s.v+s.vy));
  }
  assert.equal(types.size,6);
  assert(s.x>200*E.M);
});