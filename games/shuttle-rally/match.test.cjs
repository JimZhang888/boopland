const test=require('node:test');
const assert=require('node:assert/strict');
const R=require('./match.js');

function receive(mode=1){
  const s=R.setup(mode,mode?1:4,77);
  s.server=1;
  R.ready(s);
  R.input(s,0);
  return s;
}

test('A missed early swing commits this return only',()=>{
  const s=receive();
  R.input(s,1);
  assert.equal(s.msg,'early');
  while(s.phase==='play'){
    R.input(s,1);
    R.step(s);
  }
  assert.equal(s.hits,0);
  assert.deepEqual(s.score,[0,1]);
  while(s.phase==='point')R.step(s);
  R.input(s,0);
  assert.equal(s.cool,0);
  assert(!s.flight.swung);
});

test('The first buffered shot survives a second tap',()=>{
  const s=receive();
  while(s.phase==='play'&&R.windowAt(s)<-14)R.step(s);
  R.input(s,1,.15);
  R.input(s,0);
  assert.deepEqual(s.queue,{type:1,delta:.15});
  while(s.phase==='play'&&s.flight.by)R.step(s);
  assert.deepEqual(s.shots,[0,1,0]);
  assert.equal(s.queue,null);
});

test('Practice still allows recovery from an early swing',()=>{
  const s=receive(0);
  R.input(s,1);
  while(s.phase==='play'&&R.windowAt(s)<0)R.step(s);
  R.input(s,0);
  assert.equal(s.hits,1);
});
