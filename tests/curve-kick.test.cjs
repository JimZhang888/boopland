'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const E=require('../games/curve-kick/pitch');

test('弧线任意球 · 直划容错，弯曲方向与采样频率',()=>{
  function stroke(bow,steps){
    return Array.from({length:steps+1},(_,i)=>{
      const f=i/steps;
      return {x:90*f+bow*4*f*(1-f),y:400*f};
    });
  }
  assert.equal(Math.abs(E.strokeSpin(stroke(6,8),130)),0);
  const spin=E.strokeSpin(stroke(52,10),130);
  assert.ok(spin<-.4);
  assert.ok(Math.abs(spin+E.strokeSpin(stroke(-52,80),130))<.02);
  assert.equal(E.strokeSpin(stroke(-100,20),130),1);
});

test('弧线任意球 · 触控瞄准能打通全部挑战，镜像的五球赛球位也能拿满分',()=>{
  const spin=[0,0,0,0,-.65,0,0,0,0,-.48,0,-.7,-.48,.4,-.55,0,-.5,-.32,-.55,0];
  for(const [i,course] of E.courses.entries()){
    const power=course.rule==='power'?.6:0;
    const x=course.tx-E.drift(course,power)+(i===17?.2:0);
    const y=course.ty+([13,14].includes(i)?.18:0);
    for(const side of [1,-1]){
      const c=side===1?course:E.cupCourse(-(i+1));
      const shot=E.aimAt(c,x*side,y,spin[i]*side,power);
      assert.equal(E.simulate(c,shot).stars,3,'level '+(i+1)+' side '+side);
    }
  }
});

test('弧线任意球 · 预判计算人墙和门框，保留门将扑救的悬念',()=>{
  const [first,second,,fourth]=E.courses;
  const preview=(c,o)=>E.simulate(c,o,true);
  assert.equal(preview(fourth,E.initial()).reason,'wall');
  assert.equal(preview(first,{...E.initial(),aim:3.65}).reason,'post');
  assert.equal(preview(second,E.initial()).win,true);
  assert.equal(E.simulate(second,E.initial()).reason,'save');
  for(const power of [0,.6]){
    const shot=E.aimAt(first,first.tx,first.ty,0,power);
    const goal=E.simulate(first,shot).goal;
    assert.ok(Math.abs(goal.y-first.ty)<.02);
  }
});

test('五球赛 · 五个不同球位，连进加分，失误后重新计算',()=>{
  const {draw,turn,scores}=E.newCup();
  assert.equal(turn,0);
  assert.equal(E.cupPoints(scores),0);
  assert.equal(draw.length,5);
  assert.equal(new Set(draw.map(Math.abs)).size,5);
  for(const id of draw){
    const c=E.cupCourse(id);
    assert.equal(c.rule,'goal');
    assert.equal(c.gates.length,0);
  }
  assert.equal(E.cupPoints([3,3,3,3,3]),19);
  assert.equal(E.cupPoints([1,2,0,3,1]),9);
  assert.equal(E.cupPoints([0,0,0,0,0]),0);
});
