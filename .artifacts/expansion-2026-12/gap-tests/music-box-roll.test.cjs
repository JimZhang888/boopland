const{test}=require('node:test');const assert=require('node:assert/strict');const{closure}=require('./helpers.cjs');
function setup(){return closure('games/music-box-roll/game.js','  // The axle is at',
  '{tunes,freshRoll,sameScore,choose,punch,check,get state(){return {rolls,finished,selected,accepted,mismatch};}}',{
    overrides:'render=()=>{};renderPlayback=()=>{};enableAudio=()=>{};chime=()=>{};',extra:{abandonGesture(){}}}).api;}
test('music reference tasks require all eight beats including rests and chords',()=>{
  const E=setup();for(let i=0;i<4;i++){E.choose(i);assert.equal(E.state.accepted,false);E.check();assert.ok(E.state.mismatch>=0);assert.equal(E.state.finished[i],false);
    const goal=E.tunes[i].score;for(let b=0;b<8;b++)for(let p=0;p<5;p++)if((E.state.rolls[i][b]^goal[b])&(1<<p))E.punch(b,p);
    E.check();assert.equal(E.state.accepted,true);assert.equal(E.state.finished[i],true);assert.equal(E.sameScore(E.state.rolls[i],goal),true);
    E.punch(0,0);assert.equal(E.state.accepted,false);E.check();assert.equal(E.state.mismatch,0);E.punch(0,0);E.check();assert.equal(E.state.accepted,true);
  }
  assert.ok(E.state.finished.every(Boolean));
});
test('music punch toggles one pitch, preserves other notes and free composition is independent',()=>{
  const E=setup();E.choose(4);assert.ok(E.state.rolls[4].every(x=>x===0));E.punch(0,0);E.punch(0,4);assert.equal(E.state.rolls[4][0],17);E.punch(0,0);assert.equal(E.state.rolls[4][0],16);E.choose(0);assert.equal(E.state.rolls[4][0],16);
  for(let i=0;i<4;i++){const fresh=E.freshRoll(i);for(let b=0;b<8;b++)assert.equal(fresh[b],E.tunes[i].gaps.includes(b)?0:E.tunes[i].score[b]);}
});
