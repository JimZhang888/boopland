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

const W = require('./watch.js');

test('Everyday first pulls, even very high ones, roll the tabby and uncover the right kitten',()=>{
  const lvl=Q.level(0),e=W.plan(lvl).events[0];
  assert.equal(e.kind,'roll');
  assert.ok(e.start>e.at+1&&e.stop<5);
  const middle=W.pose(e,.5);
  assert.ok(middle[0].side>0&&middle[0].side<1);
  for(const x of [-29,29])
    assert.ok(Q.dist(Q.bodyPoint(e.from[0],x,134),Q.bodyPoint(e.to[0],x,134))>15);
  const box=[{x:-50,y:45},{x:50,y:45},{x:50,y:150},{x:-50,y:150}];
  const resting={s:1,a:0,x:0,y:0};
  assert.equal(Q.coverage(resting,box).warm,true);
  assert.equal(Q.coverage({...resting,reach:31},box).warm,false);
  const initial=lvl.rest;
  for(const y of [110,198,305,351]){
    const s=Q.drag(lvl,initial,Q.N,-25,y-510,[5]);
    assert.ok(state(lvl,s).stats.every(c=>c.warm));
    const move=W.tug(lvl,s,e);
    assert.ok(Q.dist(move.to[move.k],s[move.k])>100);
    for(const u of [.1,.5,.9,1]){
      const mid=W.drape(s,move.to,u);
      assert.ok(!Q.crosses(Q.outline(mid)));
    }
    const after=state({...lvl,cats:e.to},move.to);
    assert.deepEqual(after.stats.map(s=>s.warm),[true,false]);
    assert.ok(after.stats[1].ratio<.5);
  }
});

test('Grace, stable recovery and waking are per cold spell, independent of pulls',()=>{
  const c=W.fresh();
  W.tick(c,4,false);
  assert.equal(c.loss,0);
  W.tick(c,3.99,false);
  assert.equal(c.wakes,0);
  W.tick(c,.2,true);
  W.tick(c,.02,false);
  W.tick(c,4,false);
  assert.equal(c.wakes,1);
  assert.ok(Math.abs(c.loss-8.01)<1e-6);
  W.tick(c,.5,true);
  W.tick(c,8,false);
  assert.equal(c.wakes,2);
  assert.equal(W.result(c).stars,1);
  assert.deepEqual(W.restore(JSON.parse(JSON.stringify(c)),32),c);
  for(const bad of [{time:33},{loss:-1},{wakes:1.1},{cold:null},{cold:NaN}])
    assert.equal(W.restore({...c,...bad},32),null);
  const warm=W.fresh();
  for(let i=0;i<3;i++){
    W.tick(warm,1.45,false,true);
    W.tick(warm,4,false);
    W.tick(warm,5,true);
  }
  assert.deepEqual(W.result(warm),{warmth:100,wakes:0,stars:3});
  assert.deepEqual(W.result({...warm,pulls:99}),W.result(warm));
  for(const [loss,wakes,stars] of [[3.2,0,3],[3.5,0,2],[9.6,1,2],[10,1,1],[8,2,1]])
    assert.equal(W.result({time:32,loss,wakes}).stars,stars);
});

test('Each scheduled disturbance is repairable with ordinary grabs on phones and desktops',()=>{
  const kinds=new Set();
  for(const radius of [36,63])for(let id=0;id<Q.nights+8;id++){
    const lvl=Q.level(id), plan=W.plan(lvl);
    assert.ok(plan.end>=30&&plan.end<=60);
    let sheet=lvl.rest,last=0;
    function tuck(stage){
      for(let step=0;step<=12;step++){
        const {stats,pins}=state(lvl,sheet);
        if(stats.every(s=>s.warm))return;
        const h=Q.suggest(lvl,sheet,stats,pins,radius);
        assert.ok(h,'hint missing');
        const p=sheet[h.k],g=Q.grabAt(sheet,pins,p,radius);
        sheet=Q.drag(lvl,sheet,g.k,h.to.x-p.x,h.to.y-p.y,g.fixed.map(p=>p.k));
      }
      assert.fail('night '+(id+1)+' '+stage+' radius '+radius);
    }
    tuck('start');
    for(const e of plan.events){
      kinds.add(e.kind);
      if(last)assert.ok(e.at-last>W.grace);
      last=e.stop;
      sheet=W.tug(lvl,sheet,e).to;
      lvl.cats=e.to;
      assert.ok(!Q.crosses(Q.outline(sheet)));
      assert.ok(sheet.every(p=>p.x>=32&&p.x<=608&&p.y>=100&&p.y<=681));
      tuck(e.kind);
    }
    assert.ok(plan.end-last>W.wake);
  }
  assert.equal(kinds.size,6);
});

test('All languages have the same interpolation fields for all game messages',()=>{
  const vm=require('node:vm'),fs=require('node:fs');
  let messages;
  const BooplandI18n={register(scope,rows){messages=rows;}};
  vm.runInNewContext(fs.readFileSync(require.resolve('./words.js'),'utf8'),{window:{BooplandI18n},BooplandI18n});
  assert.equal(Object.keys(messages).length,14);
  for(const dict of Object.values(messages)){
    assert.deepEqual(Object.keys(dict).sort(),Object.keys(messages.en).sort());
    for(const [key,entry] of Object.entries(dict)){
      assert.ok(entry,key);
      if(!key.endsWith('One'))assert.deepEqual((entry.match(/{\w+}/g)||[]).sort(),(messages.en[key].match(/{\w+}/g)||[]).sort(),key);
    }
  }
});
