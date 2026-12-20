// Run with node --test orbit.test.cjs
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {Cosmos:C}=require('./orbit.js');
const noop=()=>{};
function fly(s,seconds,events=noop) {
  for(let i=0;i<seconds/C.DT;i++) C.step(s,events);
}
test('one simulated hour, no secular drift on a tight orbit or unbounded trails',()=>{
  const s=C.create('free'),p=C.planet(82,0,1);
  s.bodies.push(p);
  fly(s,3600);
  assert.equal(s.bodies.length,1);
  assert.ok(Math.abs(Math.hypot(p.x,p.y)-82)<.03);
  assert.ok(p.turns>1500);
  assert.equal(p.stage,4);
  assert.equal(p.trail.length,400);
});
test('swept collision, an exact graze, a close pass and a miss',()=>{
  for(const gap of [-.5,0,4,20]) {
    const s=C.create('free'), hits=[];
    s.bodies.push(C.planet(120,-100,0,{vx:0,vy:24000}),
      C.planet(156+gap,0,1,{vx:0,vy:0}));
    C.step(s,(type)=>hits.push(type));
    if(gap<=0) assert.deepEqual(hits,['crash','crash']);
    else assert.deepEqual(hits,gap<13?['near']:[]);
  }
  for(const [vx,expected] of [[-60000,'fall'],[60000,'escape']]) {
    const s=C.create('free'),p=C.planet(120,0,0,{vx,vy:0});
    s.bodies.push(p);C.step(s,noop);
    assert.equal(p.hit,expected);assert.equal(s.bodies.length,0);
  }
});
test('fixed step prediction agrees with flight, including moving suns',()=>{
  for(const mode of ['free','twin']) {
    for(let i=0;i<100;i++) {
      const s=C.create(mode);
      s.ticks=53*i;
      s.bodies.push(C.planet(0,-228,1));
      const p=C.planet(90+i*2,0,4,{vx:100*Math.sin(i*8),vy:Math.cos(i)*260});
      const {result,path}=C.predict(s,p);
      s.bodies.push(p);
      for(let j=0;j<2600 && !p.hit && Math.abs(p.turns)<1;j++) C.step(s,noop);
      assert.equal(p.hit || (Math.abs(p.turns)>=1?'orbit':'drift'),result);
      assert.deepEqual([p.x,p.y],path.at(-1));
    }
  }
});
test('all three fleet levels and binary goal can be won and remain stable',()=>{
  for(const mode of ['fleet','twin']) {
    const s=C.create(mode);
    for(const r of mode==='twin'?[192,264]:[90,137,184,231,278]) s.bodies.push(C.planet(r,0,s.bodies.length));
    for(let level=0;level< (mode==='fleet'?3:1);level++) {
      s.done=false;s.level=level;s.hold=0;
      let won=0;
      fly(s,60,e=>{if(e==='won')won++;});
      assert.equal(won,1);assert.equal(s.bodies.length,mode==='fleet'?5:2);
    }
  }
});
test('garden only grows within belt and requires three colors',()=>{
  const s=C.create('life');
  for(const [i,r] of [119,166,215,275].entries()) s.bodies.push(C.planet(r,0,[0,1,1,3][i]));
  fly(s,34);
  assert.deepEqual(s.bodies.map(p=>p.stage),[4,4,4,0]);
  assert.equal(s.done,false);
  s.bodies[2].color=4;fly(s,1);assert.equal(s.done,true);
});
test('paint bounded over 20 minutes, snapshot isolation and deterministic restoration',()=>{
  const s=C.create('paint',true);
  fly(s,1200);
  const copy=C.pack(s), text=JSON.stringify(copy);
  assert.ok(copy.ink.length<=C.MAX_INK && copy.ink.length>6000);
  assert.ok(text.length<250000);
  const restored=C.restore(JSON.parse(text),'paint');
  fly(s,6);fly(restored,6);
  assert.equal(JSON.stringify(copy),text);
  assert.deepEqual(C.pack(restored),C.pack(s));
  assert.equal(C.restore({...copy,bodies:[null]},'paint'),null);
  assert.equal(C.restore({...copy,bodies:[{...copy.bodies[0],vx:Infinity}]},'paint'),null);
  assert.equal(C.restore(copy,'twin'),null);
});
