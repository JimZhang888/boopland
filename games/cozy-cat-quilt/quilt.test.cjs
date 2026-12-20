// Run from this directory with node --test quilt.test.cjs
const assert = require('node:assert/strict');
const test = require('node:test');
const Q = require('./quilt.js');

function state(lvl, sheet) {
  const rim=Q.outline(sheet);
  const stats=lvl.cats.map(cat=>Q.coverage(cat,rim));
  return {stats,pins:Q.grips(lvl,sheet,stats)};
}

test('A tummy without hind paws, or hind paws alone, cannot win',()=>{
  const c={x:0,y:0,s:1,a:0};
  function covered(y,h) {
    const rectangle=[[-50,y],[50,y],[50,y+h],[-50,y+h]].map(([x,y])=>({x,y}));
    return Q.coverage(c,rectangle).warm;
  }
  assert.equal(covered(50,78),false);
  assert.equal(covered(80,90),false);
  assert.equal(covered(50,100),true);
});

test('The first grasp works along the hem and at its corner, leaving the paw fixed',()=>{
  const lvl=Q.level(0), s=lvl.rest;
  const {stats,pins}=state(lvl,s);
  assert.deepEqual(stats.map(r=>r.warm),[true,false]);
  assert.equal(pins.length,1);
  const paw=pins[0];
  assert.equal(Q.grabAt(s,pins,paw.p,42).fixed.length,0);
  assert.equal(Q.grabAt(s,pins,{x:10,y:50},42),null);
  for(const i of [9,10,11,12]) {
    const {k,fixed}=Q.grabAt(s,pins,s[i],42);
    const moved=Q.drag(lvl,s,k,0,-155,fixed.map(p=>p.k));
    assert.deepEqual(moved[paw.k],s[paw.k]);
    assert.ok(state(lvl,moved).stats.every(r=>r.warm));
  }
});

test('Pulling the other way can uncover a warm kitten without altering the undo snapshot',()=>{
  const lvl=Q.level(0), s=lvl.rest;
  const {pins}=state(lvl,s);
  const snapshot=JSON.stringify(s);
  const moved=Q.drag(lvl,s,pins[0].k,30,145,[]);
  assert.equal(state(lvl,moved).stats[0].warm,false);
  assert.equal(JSON.stringify(s),snapshot);
});

test('All main nights and the first bonus nights can be solved with reachable pulls',()=>{
  for(let id=0; id<Q.nights+8; id++) {
    const lvl=Q.level(id);
    let s=lvl.rest;
    let {stats,pins}=state(lvl,s);
    assert.equal(stats.every(c=>c.warm),false);
    for(let step=0; step<12 && !stats.every(c=>c.warm); step++) {
      const {k,to}=Q.suggest(lvl,s,stats,pins,44);
      const grab=Q.grabAt(s,pins,s[k],44);
      s=Q.drag(lvl,s,grab.k,to.x-s[k].x,to.y-s[k].y,grab.fixed.map(p=>p.k));
      for (const p of s) assert.ok(p.x>=32 && p.x<=608 && p.y>=100 && p.y<=681);
      ({stats,pins}=state(lvl,s));
    }
    assert.ok(stats.every(c=>c.warm),'night '+(id+1));
  }
});
