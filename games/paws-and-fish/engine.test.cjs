// Run with node --test games/paws-and-fish/engine.test.cjs
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {Match,dt,stun,risk}=require('./engine.js');
const game=(turn=0)=>new Match({turn,id:-1,rand:()=>.5});
function pass(g,sec) {
  for(let n=0;n<Math.round(sec/dt);n++) g.tick();
}
function tap(g,i) {g.press(i,true);g.press(i,false)}
function tug() {
  const g=game();
  g.press(0,true);
  pass(g,.62);
  g.press(1,true);
  pass(g,.18);
  assert.equal(g.phase,'tug');
  g.press(0,false);g.press(1,false);
  return g;
}
test('idle never times out, first to three, no score repeats',()=>{
  const g=game();
  pass(g,20);
  assert.equal(g.phase,'ready');
  for(let j=0;j<3;j++) {
    if(g.turn===0) {g.press(0,true); pass(g,.91)}
    else pass(g,6.05);
    assert.equal(g.winner,0);
    assert.deepEqual(g.score,[j+1,0]);
    pass(g,1.6);
    assert.equal(g.done,j===2);
  }
  pass(g,8);
  assert.deepEqual(g.score,[3,0]);
});
test('wind-up, live rim, +200ms reaction, mirrored hit and role switch',()=>{
  for(let i=0;i<=1;i++) {
    const g=game(i);g.press(i,true);
    pass(g,.115);assert.equal(g.paw,0);
    while(g.paw<risk) g.tick();
    pass(g,.20);tap(g,1-i);
    pass(g,.12);assert.equal(g.phase,'play');
    pass(g,.06);assert.equal(g.reason,'caught');assert.equal(g.winner,1-i);
    pass(g,1.65);assert.equal(g.turn,1-i);assert.deepEqual(g.down,[false,false]);
  }
});
test('bait, withdraw, punish a missed swipe even against 25 taps/s',()=>{
  const g=game();
  g.press(0,true);pass(g,.28);g.press(0,false);tap(g,1);
  pass(g,.25);assert.equal(g.paw,0);assert(g.stun>.95*stun);
  g.press(0,true);
  for(let i=0;i<23;i++){tap(g,1);pass(g,.04)}
  assert.equal(g.reason,'steal');assert.equal(g.winner,0);
});
test('tapping cannot steal, holding cannot repeat a swat',()=>{
  const g=game();
  for(let j=0;j<75;j++) {tap(g,0);pass(g,.082)}
  assert.equal(g.reason,'time');
  const h=game();
  h.press(1,true);pass(h,1.5);h.press(0,true);pass(h,.92);
  assert.equal(h.winner,0);
});
test('tug false start, close tie, simultaneous release, timeout and decisive pulls',()=>{
  const early=tug();pass(early,.6);tap(early,1);pass(early,.9);
  assert.equal(early.reason,'early');assert.equal(early.winner,0);
  const g=tug();pass(g,1.38);tap(g,0);pass(g,.033);tap(g,1);pass(g,.07);
  assert.equal(g.reason,'tie');assert.deepEqual(g.score,[0,0]);
  pass(g,1.62);assert.equal(g.turn,0);
  const timeout=tug();pass(timeout,2.24);assert.equal(timeout.reason,'tie');
  for(let i=0;i<2;i++){
    const h=tug();pass(h,1.38);tap(h,i);pass(h,.07);
    assert.equal(h.reason,'pull');assert.equal(h.winner,i);
  }
});
test('rivals cannot distinguish an unseen input from waiting',()=>{
  for(let id=0;id<9;id++){
    const a=new Match({id,rand:()=>.5}),b=new Match({id,rand:()=>.5});
    a.phase='play';b.press(0,true);pass(a,.1);pass(b,.1);
    assert.deepEqual({...a.brain,rand:0},{...b.brain,rand:0});
    assert.equal(a.slap,b.slap);
  }
});
test('all nine rivals finish attacking and have different visible patterns',()=>{
  const traces=new Set();
  for(let id=0;id<9;id++){
    const g=new Match({id,turn:1,rand:()=>.5});g.phase='play';
    const trace=[];
    for(let i=0;i<720 && g.phase==='play';i++){
      g.tick();
      if(g.fx.length){trace.push(i);g.fx.length=0}
    }
    assert.equal(g.reason,'steal'); traces.add(trace.join(','));
  }
  assert.equal(traces.size,9);
});
