// Run with node --test games/clockmakers-bench/mechanism.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const context = {window: {}};
vm.runInNewContext(readFileSync(path.join(__dirname, 'mechanism.js'), 'utf8'), context);
const {orders, initial, inspect} = context.window.ClockBench;

function* assemblies(nodes, index = 0, fitted = []) {
  if (index === nodes.length) {
    yield fitted;
    return;
  }
  const shaft = nodes[index];
  const choices = shaft.fixed ? [shaft.initial] : [[], ...shaft.choices];
  for (const gear of choices) yield* assemblies(nodes, index + 1, [...fitted, gear]);
}

test('every repair order has a working train from its own parts drawer', () => {
  for (const [i, order] of orders.entries()) {
    let solutions = 0;
    for (const train of assemblies(order.nodes)) {
      const {result, measured} = inspect(order, train);
      if (result === 'ok') {
        solutions++;
        assert.equal(measured.n, order.handTurns);
        assert.equal(measured.d, 1);
      }
    }
    assert.ok(solutions, 'order ' + (i + 1));
  }
});

test('the pin spacing distinguishes a gap, a mesh and an oversized wheel', () => {
  const order = orders[0];
  assert.equal(inspect(order, initial(order)).result, 'gap');
  assert.equal(inspect(order, [[16], [32]]).result, 'ok');
  assert.equal(inspect(order, [[16], [36]]).result, 'jam');
});

test('the two routes at the station have equal speed and opposite direction', () => {
  const order = orders[2];
  const top = inspect(order, [[18], [24], [], [], [24]]);
  const bottom = inspect(order, [[18], [], [12], [18], [24]]);
  assert.equal(top.result, 'direction');
  assert.equal(top.measured.n, 3);
  assert.equal(bottom.result, 'ok');
  assert.equal(bottom.measured.n, -3);
});

test('matching distance on different layers cannot transmit power', () => {
  const order = orders[3];
  const wrongLayer = inspect(order, [[16], [24], [0,32]]);
  assert.equal(wrongLayer.result, 'gap');
  assert.ok(wrongLayer.rates[1]);
  assert.equal(wrongLayer.rates[2], null);
  const paired = inspect(order, [[16], [24,12], [0,32]]);
  assert.equal(paired.result, 'ok');
  assert.equal(paired.rates[1].n / paired.rates[1].d, -2 / 3);
  assert.equal(paired.rates[2].n / paired.rates[2].d, 1 / 4);
});

test('a fully connected chronometer at ten elevenths is still a failed repair', () => {
  const order = orders[4], close = inspect(order, initial(order));
  assert.equal(close.result, 'ratio');
  assert.equal(close.measured.n, 10);
  assert.equal(close.measured.d, 11);
  assert.equal(inspect(order, [[16], [24,16], [0,32]]).result, 'ok');
});

test('the theatre train uses two shared shafts and returns to the lower layer', () => {
  const repaired = inspect(orders[5], [[12], [20,16], [12,24], [24]]);
  assert.equal(repaired.result, 'ok');
  assert.equal(repaired.rates[3].n / repaired.rates[3].d, -1 / 5);
});

const {daily,nearest,hint,valid,same} = context.window.ClockBench;
function checkMotion(o,train,state){
  const {contacts,rates,phase,readings}=state;
  for (const {a,b,za,zb,plane,angle} of contacts) {
    assert.equal(train[a][plane],za);
    assert.equal(train[b][plane],zb);
    assert.equal(!!rates[a],!!rates[b]);
    if(!rates[a])continue;
    // Opposite velocities, no slip at either pitch radius. The two
    // angular offsets at the contact must add to precisely half a pitch.
    assert.equal(rates[a].n*za*rates[b].d,-rates[b].n*zb*rates[a].d);
    for(const turn of [0,.375,o.inputTurns]){
      const theta=i=>phase[i]+turn*2*Math.PI*rates[i].n/rates[i].d;
      const pitch=((angle-theta(a))*za+(angle+Math.PI-theta(b))*zb)/Math.PI;
      assert.ok(Math.abs(pitch-2*Math.round((pitch-1)/2)-1)<1e-7,'phase '+pitch);
    }
  }
  for(const [id,value] of Object.entries(o.targets||{})){
    const r=readings[o.nodes.findIndex(n=>n.id===id)];
    assert.equal(r?r.n/r.d:0,value);
  }
}
test('enumerate all builds, including direction, split hand, speed and stalled drives',()=>{
  assert.equal(orders.length,30);
  const results={},solved=[],pars=[];
  let total=0;
  for (const o of orders) {
    let successes=0, min=Infinity;
    const start=initial(o);
    assert.ok(valid(o,start));
    for(const fit of assemblies(o.nodes)){
      const state=inspect(o,fit);
      ++total;results[state.result]=(results[state.result]||0)+1;
      if(state.result!=='ok')continue;
      ++successes;
      checkMotion(o,fit,state);
      min=Math.min(min,fit.reduce((acc,p,i)=>acc+!same(p,start[i]),0));
    }
    assert.ok(successes>0 && min>0);
    assert.equal(nearest(o,start).changed.length,min);
    solved.push(successes);pars.push(min);
    for(let left=min;left;--left){
      const move=hint(o,start);
      start[move.index]=move.part;
      assert.ok(valid(o,start));
      assert.equal(nearest(o,start).changed.length,left-1);
    }
    assert.equal(hint(o,start),null);
  }
  for(const key of ['gap','direction','jam','ratio','secondary','ok'])assert.ok(results[key]);
  console.log(JSON.stringify({total,results,solved,pars}));
});
test('a connected odd cycle stalls, even when pitch spacing is perfect',()=>{
  const o={nodes:[{x:0,y:0},{x:20,y:0},{x:10,y:Math.sqrt(300)}],inputTurns:1,handTurns:-1};
  const a=inspect(o,[[20],[20],[20]]);
  assert.equal(a.contacts.length,3);assert.equal(a.result,'jam');assert.ok(a.conflict);
  const dual=inspect({...o,nodes:o.nodes.slice(0,2)},[[20,16],[20,24]]);
  assert.equal(dual.contacts.length,2);assert.equal(dual.result,'jam');assert.ok(dual.conflict);
  assert.equal(inspect(orders[18],initial(orders[18])).result,'secondary');
  const stop=orders[24],fit=nearest(stop,initial(stop)).best.slice();
  fit[1]=[24,24];assert.equal(inspect(stop,fit).result,'secondary');
});
test('one correction at a time from every legal position, including removing wheels',()=>{
  let corrections=0,removed=0;
  for(const o of orders)for(const fit of assemblies(o.nodes)){
    const first=nearest(o,fit).changed.length, clue=hint(o,fit);
    if(!first){assert.equal(clue,null);continue}
    const next=fit.slice();next[clue.index]=clue.part;
    ++corrections;if(!clue.part.length)++removed;
    assert.ok(valid(o,next));assert.equal(nearest(o,next).changed.length,first-1);
  }
  assert.ok(removed>0);
  console.log({corrections,removed});
});
test('dated work has an exact dual target, distinct local days, stable retries and a manual solution',()=>{
  const dates=new Set();let builds=0,answers=0;
  for(let i=0;i<96;i++){
    const date=new Date(Date.UTC(2026,11,16+i)).toISOString().slice(0,10);
    const o=daily(date);
    assert.deepEqual(o,daily(date));
    assert.ok(Object.keys(o.targets).length);
    const key=JSON.stringify(o.nodes);assert.ok(!dates.has(key));dates.add(key);
    const start=initial(o);
    assert.notEqual(inspect(o,start).result,'ok');
    let solved=0;
    for(const fit of assemblies(o.nodes)){
      ++builds;
      const state=inspect(o,fit);
      if(state.result==='ok'){++solved;checkMotion(o,fit,state)}
    }
    assert.ok(solved>0,date);
    answers+=solved;
  }
  console.log({days:dates.size,builds,answers});
});
