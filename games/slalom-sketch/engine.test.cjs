'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {courses,STEP,PENALTY,createRun,checkGates,step,edges}=require('./engine');

for (const c of courses) {
  test(c.id+' can finish cleanly with player inputs and replays deterministically',()=>{
    function ski(){
      const s=createRun(c);
      for(let i=0;i<60/STEP&&!s.finished;i++){
        const g=c.gates[s.next];
        const error=g ? g.x-s.x-Math.sin(s.angle)*c.speed*.23 : 0;
        step(s,Math.abs(error)>2?Math.sign(error):0);
      }
      return s;
    }
    const a=ski(), b=ski();
    assert.ok(a.finished);assert.equal(a.y,c.finish);
    assert.equal(a.passed,c.gates.length);assert.equal(a.penalty,0);
    assert.deepEqual(a,b);
    const finalTime=a.elapsed;step(a,1);assert.equal(a.elapsed,finalTime);
    assert.ok(a.trail.length>200);
  });
}
test('reverse, repeated, out-of-order and on-line starts do not consume gates',()=>{
  const s=createRun(courses[0]), [a,b]=s.course.gates;
  const forward=g=>checkGates(s,{x:g.x,y:g.y-1},{x:g.x,y:g.y+1});
  const reverse=g=>checkGates(s,{x:g.x,y:g.y+1},{x:g.x,y:g.y-1});
  reverse(a);forward(b);
  checkGates(s,{x:a.x,y:a.y},{x:a.x,y:a.y+1});
  assert.equal(s.next,0);
  forward(a);reverse(a);forward(a);
  assert.equal(s.passed,1);assert.equal(s.next,1);
  checkGates(s,{x:b.x+b.width,y:b.y-1},{x:b.x+b.width,y:b.y+1});
  reverse(b);forward(b);
  assert.equal(s.passed,1);assert.equal(s.next,2);assert.equal(s.penalty,PENALTY);
});
test('gate uses the interpolated crossing point, including the pole boundary',()=>{
  const s=createRun(courses[0]),g=s.course.gates[0],edge=g.x+g.width/2;
  checkGates(s,{x:edge-12,y:g.y-3},{x:edge+12,y:g.y+3});
  assert.deepEqual(s.results,[true]);
  const outside=createRun(s.course);
  checkGates(outside,{x:edge-10,y:g.y-3},{x:edge+12,y:g.y+3});
  assert.deepEqual(outside.results,[false]);
});
test('a segment spanning multiple gates resolves each once and charges each miss once',()=>{
  const s=createRun(courses[1]),end=s.course.finish;
  checkGates(s,{x:1000,y:0},{x:1000,y:end});
  checkGates(s,{x:1000,y:0},{x:1000,y:end});
  assert.equal(s.next,s.course.gates.length);assert.equal(s.passed,0);
  assert.equal(s.penalty,PENALTY*s.next);
});
test('snowdrift slows a run temporarily, then full downhill speed returns',()=>{
  const s=createRun(courses[0]),d=s.course.drifts[0];
  s.x=d.x;s.y=d.y-1;step(s,0);
  assert.equal(s.hit.size,1);assert.ok(s.slow>1);
  const impactY=s.y;step(s,0);
  assert.ok(s.y-impactY<s.course.speed*STEP*.6);
  for(let i=0;i<1.5/STEP;i++)step(s,0);
  assert.equal(s.slow,0);assert.equal(s.hit.size,1);
  const y=s.y;step(s,0);assert.ok(Math.abs(s.y-y-s.course.speed*STEP)<1e-8);
});
test('steering eases into both edges and returns toward straight when released',()=>{
  const s=createRun(courses[2]);step(s,1);assert.ok(s.angle>0&&s.angle<.1);
  for(let i=0;i<60;i++)step(s,1);const right=s.angle;assert.ok(right>.9);
  for(let i=0;i<30;i++)step(s,0);assert.ok(s.angle>0&&s.angle<right/2);
  for(let i=0;i<90;i++)step(s,-1);assert.ok(s.angle<-.9);
});
test('the last course narrows and every gate remains inside its piste',()=>{
  const c=courses[2];
  const width=y=>{const [l,r]=edges(c,y);return r-l;};
  assert.ok(width(c.finish)<width(0)*.6);
  for(const track of courses)for(const g of track.gates){
    const [l,r]=edges(track,g.y);
    assert.ok(g.x-g.width/2>l&&g.x+g.width/2<r);
  }
});

const {order,tours,daily,interpolate}=require('./engine');
function solve(c,sector=-1,chooseGold=false,cut=0) {
  const s=createRun(c,sector);
  for(let frame=0;frame<7200&&!s.finished;frame++){
    const gate=s.next<s.end?c.gates[s.next]:null;
    const target=chooseGold&&gate?.fork||gate;
    const error=target?target.x-s.x-Math.sin(s.angle)*c.speed*.16:0;
    step(s,Math.abs(error)>2+cut*(target?.width||0)?Math.sign(error):0);
  }
  assert.ok(s.finished,c.id);
  assert.equal(s.splits.length,sector<0?3:1);
  assert.equal(s.splits.at(-1).cs,Math.round((s.elapsed+s.penalty)*100));
  assert.equal(s.passed+s.penalty/PENALTY,s.end-s.first);
  assert.equal(s.trail.at(-1).y,s.finish);
  return s;
}
function verify(c) {
  for(const g of c.gates){
    const [l,r]=edges(c,g.y);
    for(const gate of [g,g.fork].filter(Boolean)){
      assert.ok(gate.x-gate.width/2>l+5&&gate.x+gate.width/2<r-5,c.id);
    }
    if(g.fork)assert.ok(Math.abs(g.x-g.fork.x)>(g.width+g.fork.width)/2);
  }
  const full=solve(c);
  assert.equal(full.penalty,0,c.id);
  assert.equal(full.next,c.gates.length);
  const drills=[0,1,2].map(i=>solve(c,i));
  assert.equal(drills.reduce((n,s)=>n+s.passed,0),full.passed);
  assert.deepEqual(drills.flatMap(s=>s.lines.map(g=>g.index)),c.gates.map((g,i)=>i));
  return full;
}
test('all twelve races and 36 drills can be cleared using left/right/release',()=>{
  assert.equal(new Set(tours.flat()).size,12);
  for(const c of order)verify(c);
});
test('all 512 daily routes and 1536 drills are distinct as full routes and reachable',()=>{
  const seen=new Set();
  for(let i=0;i<512;i++){
    const c=daily(i);assert.deepEqual(c,daily(i+512));
    seen.add(c.gates.map(g=>g.x).join());verify(c);
  }
  assert.equal(seen.size,512);
});
test('the day changes on consecutive seeds including cycle rollover',()=>{
  assert.notDeepEqual(daily(511).gates,daily(512).gates);
  assert.deepEqual(daily(-1),daily(511));
});
test('cross either opening once, gain boost only for gold, miss the gap',()=>{
  const c=order[4],g=c.gates[1];
  for(const [x,passed,boost] of [[g.x,2,0],[g.fork.x,2,2.1],[0,1,0]]){
    const s=createRun(c);checkGates(s,{x:40,y:0},{x:40,y:150});
    for(let i=0;i<2;i++)checkGates(s,{x,y:g.y-2},{x,y:g.y+1});
    assert.equal(s.passed,passed);assert.equal(s.boost,boost);
    assert.equal(s.penalty,(2-passed)*3);
  }
  const regular=solve(c),gold=solve(c,-1,true);
  assert.equal(gold.penalty,0);assert.equal(gold.lines.filter(g=>g.gold).length,3);
  assert.ok(gold.elapsed<regular.elapsed);
});
test('braking tightens response on ice but costs time',()=>{
  const c=order[2],ice=c.ice[0],a=createRun(c),b=createRun(c);
  for(const run of [a,b]){run.x=ice.x;run.y=ice.y+1;}
  step(a,1);step(b,1,STEP,true);
  assert.ok(a.ice&&b.ice&&a.velocity>c.speed&&b.velocity<c.speed&&b.angle>a.angle);
});
test('ghost interpolates at sub-sample time, clamps at finish and tolerates no trail',()=>{
  const s=verify(courses[0]),[a,b]=s.trail;
  assert.equal(interpolate([],0),null);
  assert.equal(interpolate(s.trail,999),s.trail.at(-1));
  const m=interpolate(s.trail,b.time/2);
  assert.equal(m.y,(a.y+b.y)/2);
});
test('three cumulative split stamps include misses without counting them twice',()=>{
  const s=createRun(courses[0]);
  while(!s.finished)step(s,1);
  assert.equal(s.penalty,18);
  assert.deepEqual(s.splits.map(g=>g.miss),[2,4,6]);
  assert.equal(s.splits[2].cs,Math.round(s.elapsed*100)+1800);
});
test('a tight line through the same gates beats centre-to-centre steering',()=>{
  const wide=solve(courses[0]),short=solve(courses[0],-1,false,.34);
  assert.equal(short.penalty,0);assert.ok(wide.elapsed-short.elapsed>2);
});
test('the summit last drill allows either opening from rest, even on ice',()=>{
  const c=order.at(-1);
  for(const gold of [false,true]){
    const run=solve(c,2,gold);
    assert.equal(run.lines[0].gold,gold);
    assert.equal(run.penalty,0);
  }
});
