'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const B = require('./shift.js').Breakfast;
const atStart = line => line.split(' ').map(part => [...part].map(k => [0,Number(k)]));
const routes = [
  '0 145','0 245','0 1 245','1145','00 4545','11 22 4545',
  '00 145','00 22 4545','11 1 454545','00 11 22 4545','00 11 11 4545','00 00 22 4545'
];
test('every star can be earned, including the two-portion orders',()=>{
  assert.equal(routes.length,B.menu.length);
  for(const [i,line] of routes.entries()) {
    const r=B.order(i), a=atStart(line);
    assert.equal(a.length,r.par);
    const w=B.simulate(r,a);
    assert.equal(w.served,r.goal,line);
    assert.ok(w.done>0&&w.done<=B.END);
    assert.deepEqual(w.stock,[0,0,0]);
    assert.equal(w.team.some(c=>c.hand>=0),false);
  }
});
test('orders at the last tick count, a late handoff never does',()=>{
  const a=atStart('0 145'),r=B.order(0);
  const slack=B.END-B.simulate(r,a).done;
  for(const row of a) for(const e of row) e[0]=slack;
  assert.equal(B.simulate(r,a).done,B.END);
  for(const row of a) for(const e of row) e[0]++;
  assert.equal(B.simulate(r,a).served,0);
});
test('earliest arrival wins, then chef number. FIFO for a busy kitchen',()=>{
  let w=B.simulate(B.order(0),atStart('0 0'));
  assert.deepEqual(w.taken[0],[1]);
  assert.equal(w.events.find(e=>e.key==='taken').by,1);
  w=B.simulate(B.order(0),[[[1,0]],[[0,0]]]);
  assert.deepEqual(w.taken[0],[2]);
  w=B.simulate(B.order(-1,{items:'0',layout:0}),[[[3,0]],[[0,0]],[[2,0]]]);
  assert.deepEqual(w.taken[0],[2,3,1]);
  assert.ok(w.events.some(e=>e.key==='busy'&&e.by===2));
});
test('early bag waits, empty serving and already filled hands are explained',()=>{
  const w=B.simulate(B.order(0),atStart('0 1 5405'));
  assert.ok(w.done);
  for(const name of ['missing','empty','full']) assert.ok(w.events.some(e=>e.key===name));
  assert.equal(w.events.filter(e=>e.key==='served').length,1);
});
test('retaking one chef preserves both other inputs, even across a save',()=>{
  const a=atStart('0 0 45'),r=B.order(0);
  assert.equal(B.simulate(r,a).served,0);
  const before=JSON.stringify(a);
  const replacement=JSON.parse(before);
  replacement[1]=[[28,1]];
  const w=B.simulate(r,replacement);
  assert.equal(w.served,1);
  assert.deepEqual(w.team[0].commands,a[0]);
  assert.deepEqual(w.team[2].commands,a[2]);
  assert.equal(JSON.stringify(a),before);
});
test('live input, varied frame sizes and restore give identical state at every checkpoint',()=>{
  const a=[[[0,0],[175,0]],[[11,1],[16,1]],[[0,2],[170,2]],[[26,4],[54,5],[59,4],[235,5]]];
  const r=B.order(9), t=a.map(()=>[]);
  let w=B.open(r,t);
  const checkpoints=[1,2,7,36,80,130,131,134,176,192,287,329,381,401,500];
  for(const target of checkpoints) {
    while(w.tick<target&&!w.done) {
      a.forEach((list,i)=>t[i].push(...list.filter(e=>e[0]===w.tick)));
      B.step(w);
    }
    const restored=B.simulate(r,JSON.parse(JSON.stringify(t)),w.tick);
    assert.deepEqual(restored,w);
    assert.deepEqual(w.events,B.simulate(r,a,w.tick).events);
  }
  assert.equal(w.served,2);
});
test('malformed recordings cannot become commands',()=>{
  for(const bad of [null,{},[1],[[[11,3]]],[[[20,1],[19,2]]],[[[500,0]]],[[['0',1]]],Array(6).fill([])])
    assert.equal(B.validTracks(bad),false);
  assert.ok(B.validTracks(atStart('0 145')));
});
