'use strict';
const S=require('./sea.js');
const test=require('node:test');
const assert=require('node:assert/strict');

test('Gate crossing uses the intersection point, exactly on the line counts',()=>{
  const c=S.courses[0],g=c.gates[0];
  for(const [side,ok] of [[0,true],[g.w,true],[-g.w,true],[-g.w-.1,false],[g.w+.1,false]]){
    const b=S.create(g.x+side);
    Object.assign(b,{y:g.y-.02,v:90});
    S.step(c,b);
    assert.equal(b.n,ok?1:0);assert.equal(b.miss,!ok);
    for(let i=0;i<100;i++)S.step(c,b);
    assert.equal(b.splits.length,1);assert.equal(b.n,1);
    assert.equal(b.misses,ok?0:1);
  }
});
test('Crosswind is faster than irons, gusts and current affect motion independently',()=>{
  assert.ok(S.polar(45)>7*S.polar(0));assert.ok(S.polar(100)>S.polar(180));
  assert.ok(Math.abs(S.flow(S.courses[0],235,116).boost-1.59)<1e-8);
  assert.equal(S.flow(S.courses[2],133,111).current,22);
  assert.equal(S.flow(S.courses[2],256,222*2.43).current,-24);
  assert.equal(S.wrap(359),-1);
});
test('Collision slows, then clears a rock in headwind without penetration',()=>{
  const c=S.courses[8],r=c.rocks[0],b=S.create(r.x);
  Object.assign(b,{y:r.y-r.r-8.1,n:1,v:88});
  S.step(c,b);
  assert.equal(b.hits,1);assert.ok(b.v<25);
  for(let i=0;i<160;i++){
    S.step(c,b);assert.ok(Math.hypot(r.x-b.x,r.y-b.y)>=r.r+8-.001);
  }
  assert.ok(b.y>r.y+r.r);assert.equal(b.hits,1);
});
test('Forecast and replay never modify the boat',()=>{
  const c=S.courses[0],b=S.create(),before=JSON.stringify(b);
  const expected=S.preview(c,b);assert.ok(expected.ok);assert.equal(JSON.stringify(b),before);
  while(!b.n)S.step(c,b);
  assert.equal(b.x,expected.x);assert.equal(b.y,expected.y);
  const middle=S.sample(b,.05);assert.equal(middle[1],b.trail[1][1]/2);
});
test('All routes finish, replay deterministically and have a winning line',()=>{
  assert.equal(S.courses.length,12);
  let points=0;
  for(const c of S.courses){
    const racers=[0,1,2].map(k=>S.trial(c,k));
    // Search different helm update rhythms and approaches from the same player spawn.
    let best=racers[0];
    for(const rhythm of [6,12,18,30,45,54,66])for(const tactic of [0,1,2]){
      const b=S.create();
      for(let i=0;!b.done&&i<8000;i++){
        if(i%rhythm===0)S.pilot(c,b,tactic);
        S.step(c,b);
      }
      if(b.done&&b.time<best.time)best=b;
    }
    const place=1+racers.slice(1).filter(b=>b.time<best.time).length;
    points+=4-place;
    console.log(c.id+1,best.time.toFixed(2),...racers.slice(1).map(b=>b.time.toFixed(2)),'place',place);
    assert.equal(place,1);
    racers.forEach((b,k)=>{
      assert.ok(b.done);assert.equal(b.splits.length,c.gates.length);
      assert.deepEqual(b.trail,S.trial(c,k).trail);
      assert.ok(b.trail.every(([x,y,h])=>Number.isFinite(x+y+h)&&x>=12&&x<=388));
      const last=b.time;S.step(c,b);assert.equal(b.time,last);
    });
  }
  assert.equal(points,36);
});

test('An idle helm cannot win a race by automatic gate correction',()=>{
  for(const c of S.courses){
    const b=S.create();
    while(!b.done&&b.frames<40000) S.step(c,b);
    assert.ok(b.done && b.time>Math.min(S.trial(c,1).time,S.trial(c,2).time));
  }
});

test('Logbook skips malformed values and recovers best times independently of the replay',()=>{
  for(const value of [null, true, 1, 'bad', [], {times:[true,{}, {time:'bad'}]}]){
    const db=S.logbook(value);
    assert.equal(db.times.filter(Boolean).length,0);
    assert.equal(db.trophy,0);
    assert.deepEqual(db.cup,[]);
  }
  const entries=S.courses.map(c=>({...S.trial(c,0),rank:1}));
  const stored=JSON.parse(JSON.stringify({times:entries,cup:[2,1],trophy:18,show:false}));
  stored.times[1].trail[0]=null;
  stored.times[2].splits[1]='bad';
  stored.times[3].rank=8;
  const db=S.logbook(stored);
  assert.deepEqual(db.times[0],entries[0]);
  for(const i of [1,2])assert.deepEqual(db.times[i],{time:entries[i].time,rank:1});
  assert.equal(db.times[3],null);
  assert.deepEqual(db.cup,[2,1]);
  assert.equal(db.trophy,18);
  assert.equal(db.show,false);
});

test('Paused boats survive a round trip on all courses, corrupted paths do not resume',()=>{
  for(const c of S.courses){
    const b=S.create();
    for(let frame=0;frame<120;frame++)S.step(c,b);
    assert.equal(S.canResume(c,JSON.parse(JSON.stringify(b))),true);
    for(const invalid of [{trail:[{}]},{splits:['oops']},{x:null},{fast:'1'},{n:-1},{avoid:{}}]){
      assert.equal(S.canResume(c,{...b,...invalid}),false);
    }
  }
});
