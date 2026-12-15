const { test } = require('node:test');
const assert = require('node:assert/strict');
const Act = require('./engine.js');

function waitFor(act, condition) {
  for (let frame = 0; frame < 600 && !act.ended; frame++) {
    if (condition()) return;
    act.advance(1/120);
  }
  assert.fail('Expected event did not arrive.');
}
function firstFour(act) {
  for (let i = 0; i < 4; i++) {
    waitFor(act, () => Act.inZone(act.balls[0]));
    assert.equal(act.catch(i%2), 0);
  }
}

test('the first ball crosses left; early, wrong-side and repeated presses do not score', () => {
  const act = new Act();
  assert.equal(act.catch(0), null);
  waitFor(act, () => Act.inZone(act.balls[0]));
  assert.equal(act.catch(1), null);
  assert.equal(act.catch(0), 0);
  assert.equal(act.catch(0), null);
  assert.equal(act.score, 1);
});
test('both hands can catch the first pair on the same tick in either order', () => {
  for (const order of [[0,1],[1,0]]) {
    const act = new Act();
    firstFour(act);
    assert.equal(act.score, 10);
    waitFor(act, () => act.balls.every(Act.inZone));
    assert.equal(Act.position(act.balls[0]).x, 0);
    assert.equal(Act.position(act.balls[1]).x, 1);
    for (const side of order) assert.notEqual(act.catch(side), null);
    assert.equal(act.streak,6);
    assert.equal(act.score,21);
  }
});
test('the third prop joins at catch twelve; continuous play reaches full speed', () => {
  const act=new Act();
  while (act.catches<72) {
    waitFor(act,()=>act.balls.some(Act.inZone));
    for (const side of [0,1]) {
      act.catch(side);
      if (act.catches<4) assert.equal(act.balls.length,1);
      else if (act.catches<12) assert.equal(act.balls.length,2);
      else assert.equal(act.balls.length,3);
    }
  }
  assert.equal(act.drops,0);
  assert.equal(act.tempo,1.02);
  assert.deepEqual(act.balls.map(b=>b.id),[0,1,2]);
});
test('a missed ball clears the streak, retains score/identity and is served again', () => {
  const act=new Act();
  firstFour(act);
  waitFor(act,()=>act.balls.every(Act.inZone));
  act.catch(0);
  waitFor(act,()=>act.drops===1);
  const missed = act.balls[1];
  assert.equal(missed.phase,'dropped');
  assert.equal(act.streak,0);
  assert.equal(act.score,15);
  waitFor(act,()=>missed.phase==='flight');
  assert.equal(missed.id,1);
  assert.equal(act.balls.length,2);
  waitFor(act,()=>Act.inZone(act.balls[0]));
  act.catch(1);
  assert.equal(act.score,16);
});
test('three drops end the act exactly once, and a new act restores the initial speed', () => {
  const act=new Act();
  firstFour(act);
  while(!act.ended) act.advance(1/60);
  const snapshot=JSON.stringify(act);
  act.advance(.5);
  assert.equal(act.catch(0),null);
  assert.equal(JSON.stringify(act),snapshot);
  assert.equal(act.drops,3);
  const next=new Act();
  assert.equal(next.balls.length,1);
  assert.equal(next.tempo,1.55);
  assert.equal(next.balls[0].duration,next.tempo);
  assert.equal(next.score+next.streak+next.drops,0);
});

function assertSpacing(act) {
  for(const side of [0,1]) {
    const flight=act.balls.filter(b=>b.phase==='flight' && b.target===side)
      .sort((a,b)=>a.duration-a.age-(b.duration-b.age));
    for(let i=1;i<flight.length;i++){
      const a=flight[i-1],b=flight[i];
      assert.ok(b.duration-b.age-(a.duration-a.age+a.window)>=.229999);
    }
  }
}
test('all eight acts reach three stars at 15, 24, 30, 60, 90, 120 and 144 Hz',()=>{
  for(const fps of [15,24,30,60,90,120,144]){
    for(let i=0;i<Act.acts.length;i++){
      const a=new Act('challenge',i);
      for(let f=0;f<fps*90&&!a.ended;f++){
        a.advance(1/fps);
        for(const b of a.balls){
          if(a.ended || b.phase!=='flight'|| b.age<b.duration+b.window*.45)continue;
          const high=i===1||i===2||i===6&&b.type==='ring'||(i===5||i===7)&&!b.high;
          assert.equal(a.catch(b.target,high),b.id);
          assertSpacing(a);
        }
      }
      assert.equal(a.drops,0);
      assert.equal(a.catches,a.sheet.limit);
      assert.equal(a.stars,3,JSON.stringify([fps,i,a.tricks]));
      assert.equal(a.won,true);
    }
  }
});
test('step rehearsal waits forever at center and never scores by holding a prop',()=>{
  const a=new Act('practice',4,true);
  a.advance(10);
  const time=a.time;
  a.advance(20);
  assert.equal(a.time,time);
  const left=a.grab(0);
  assert.equal(a.grab(0),null);
  assert.equal(a.catch(1),1);
  assert.equal(a.release(left),0);
  assert.equal(a.release(left),null);
  assert.equal(a.tricks.pairs,1);
  assert.equal(a.tricks.perfect,2);
});
test('a ring loops normally but a high toss passes it and buys time',()=>{
  const a=new Act('challenge',2), b=a.balls[0];
  const duration=b.duration;
  waitFor(a,()=>Act.inZone(b));
  a.catch(0);
  assert.equal(b.target,0);
  waitFor(a,()=>Act.inZone(b));
  a.catch(0,true);
  assert.equal(b.target,1);
  assert.ok(b.duration>duration);
  assert.equal(a.tricks.switches,1);
  waitFor(a,()=>Act.inZone(b));
  a.catch(1);
  assert.equal(a.tricks.weave,1);
});
test('early tolerance is bounded, and plain catches cannot pass a trick objective',()=>{
  const a=new Act('challenge',1),b=a.balls[0];
  a.advance(b.duration-.14);
  assert.equal(a.grab(0),null);
  a.advance(.015);
  assert.equal(a.catch(0),0);
  while(!a.ended){
    waitFor(a,()=>Act.inZone(b));
    a.catch(b.target);
  }
  assert.equal(a.stars,0);
  assert.equal(a.drops,0);
  assert.equal(a.catches,8);
  assert.equal(a.won,false);
});
test('mixed throws, misses and re-serves never double-book a hand (seed 7731)',()=>{
  let seed=7731;
  function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
  for(const i of [3,4,5,6,7]){
    const a=new Act('practice',i);
    for(let n=0;n<6000;n++){
      a.advance(.05+random()*.045);
      for(const b of a.balls)if(Act.inZone(b)&&random()<.28)a.catch(b.target,random()<.43);
      assertSpacing(a);
    }
    assert.ok(a.drops>10&&a.catches>200&&!a.ended);
  }
});
