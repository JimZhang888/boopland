// Run from the site root with node --test tests/collection-310-six.test.cjs.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');

function game(slug, scripts, symbols) {
  const context = vm.createContext({});
  context.window = context;
  for (const name of scripts) {
    const file = path.join(__dirname,'..','games',slug,name+'.js');
    vm.runInContext(fs.readFileSync(file,'utf8'),context,{filename:file});
  }
  return vm.runInContext('({'+symbols+'})',context);
}

test('302: a voyage needs the dock on the final shot, even with ink left', () => {
  const {InkLogic:m,InkLevels,InkVoyages} = game('ink-recoil',['logic','levels'],'InkLogic,InkLevels,InkVoyages');
  assert.ok(InkVoyages.length);
  for (const def of InkVoyages) {
    const b = m.board(def);
    const original = InkLevels.find(row=>row.slice(2).join('')===def.slice(2).join('').replace('S','.'));
    assert.ok(original && b.dock>=0);
    const path = m.solve(b,b.initial);
    assert.equal(path.length,b.par);
    assert.equal(m.solve(b,{...b.initial,ink:original[0]}),null);
    let s = b.initial;
    for (const dir of path) {
      assert.equal(m.result(b,s),'');
      s = m.move(b,s,+dir).next;
    }
    assert.equal(s.p,b.dock);
    assert.equal(m.result(b,s),'win');
    const miss = {...s,p:b.initial.p,ink:2};
    assert.equal(m.result(b,miss),'miss');
    assert.equal(m.solve(b,miss),null);
  }
});

test('303: touch assists align a complex cut without relaxing its shape requirement', () => {
  const {Dough:d,Recipes} = game('crescent-biscuits',['dough','recipes'],'Dough,Recipes');
  const scale = 237/d.W;
  let rescued = 0;
  for (const recipe of Recipes) {
    const sheet = recipe.start.slice(), rest = recipe.goals.slice();
    for (const p of recipe.path) {
      const target = d.judge(p,sheet,rest,recipe.threshold);
      if (target.hit && target.piece.holes.length>1) {
        const raw = d.clamp({x:p.x+8/scale,y:p.y});
        const snap = r=>d.snap(raw,sheet,rest,recipe.threshold,r);
        const judge = q=>d.judge(q,sheet,rest,recipe.threshold);
        const normal = judge(snap(0)), q = snap(scale), touch = judge(q);
        assert.ok(d.inside(q) && d.dist(raw,q)*scale<8.4);
        if (touch.hit) {
          assert.ok(touch.score>=recipe.threshold && touch.piece.parts===1);
          if (touch.index===target.index && !normal.hit) rescued++;
        }
      }
      if (target.hit) rest[target.index] = null;
      sheet.push(p);
    }
  }
  assert.ok(rescued>0);
});

test('303: bonus cookies may be tangent, never overlapping or outside the dough', () => {
  const {Dough:d} = game('crescent-biscuits',['dough'],'Dough');
  const hole = {x:2,y:3}, tangent = {x:4,y:3};
  assert.ok(d.hasRound([hole]) && d.clearRound(tangent,[hole]));
  assert.ok(!d.clearRound({x:3.999,y:3},[hole]));
  assert.ok(!d.clearRound({x:0,y:0},[]));
  const snapped = d.roundSnap({x:3.9,y:3},[hole],30);
  assert.ok(d.clearRound(snapped,[hole]));
  const full = [];
  for (const x of [1.5,3.5,5.5]) for (const y of [1.5,3.5,5.5]) {
    assert.ok(d.clearRound({x,y},full));
    full.push({x,y});
  }
  assert.ok(!d.hasRound(full));
  full.splice(4,1);
  assert.ok(d.hasRound(full));
});

test('305: flagged lamps change the shortest path and only restrict actual ignitions', () => {
  const {CandleRoute:m,CandleLevels,CandleDetours} = game('candle-night',['route','levels'],'CandleRoute,CandleLevels,CandleDetours');
  const cases = new Set();
  for (const rule of CandleDetours) {
    const original = CandleLevels[rule[0]-1], b = m.board(original,rule);
    assert.ok(b.par>original[2]);
    const history = [b.initial], lamps = [];
    for (let i=0;i<b.par;i++) {
      const last = history.at(-1), hint = m.hint(b,history);
      assert.equal(hint.back,0);
      const s = m.step(b,last,hint.dir);
      if (s.lit!==last.lit) lamps.push(s.pos);
      history.push(s);
    }
    assert.equal(history.at(-1).lit,b.all);
    assert.equal(lamps.at(rule[2]==='first'?0:-1),rule[1]);
    cases.add(rule[2]);
  }
  assert.equal(cases.size,2);
  const b = m.board([4,'SCB',3],[1,1,'last',3]);
  assert.equal(m.step(b,b.initial,1),null);
  const low = m.step(b,{...b.initial,h:3},1);
  assert.equal(low.pos,1);
  assert.equal(low.lit,0);
});

test('306: every remix keeps the ingredients but requires a different opening', () => {
  const {FlipKitchen:m,SandwichOrders,SandwichRemix} = game('sandwich-flip',['core','orders'],'FlipKitchen,SandwichOrders,SandwichRemix');
  assert.ok(SandwichRemix.length);
  for (const [id,goal] of SandwichRemix) {
    const [width,raw,original] = SandwichOrders[id-1];
    const b = Array.from(raw,c=>c==='.'?'':c), edges = m.neighbors(b.length,width);
    const normal = m.solver(original,edges), alt = m.solver(goal,edges);
    const route = alt.search(b);
    assert.equal(route.length,goal.length-1);
    assert.ok(route.reduce((s,[a,z])=>m.flip(s,edges,a,z),b).includes(goal));
    for (const [i,neighbors] of edges.entries()) for (const j of neighbors) {
      const next = m.flip(b,edges,i,j);
      if (next && alt.search(next)) assert.equal(normal.search(next),null);
    }
  }
});


test('309: every tide course admits a full-star run and all its checkpoints restart', () => {
  const {Tide:m} = game('puffer-hoops',['tide'],'Tide');
  const shapes = new Set();
  for (const route of m.tides) {
    shapes.add(JSON.stringify(route.map(g=>[g.tick,g.y,g.gap])));
    const s = m.start();
    s.phase = 'swim';
    for (const gate of route) {
      // Search for one release per hoop at 30 Hz. Replay it with the live collision rule.
      let best = Infinity, release;
      for (let t=s.tick;t<=gate.tick;t+=4) {
        const q = {tick:s.tick,y:s.y,v:s.v,r:s.r};
        while (q.tick<gate.tick) m.move(q,q.tick<t);
        const offset = Math.abs(q.y-gate.y);
        if (m.fits(q,gate) && offset<best) { best=offset; release=t; }
      }
      assert.ok(best<=m.bullseye(gate));
      while (s.tick<gate.tick) m.step(s,route,s.tick<release);
      assert.notEqual(s.phase,'miss');
      if (gate.end && s.phase!=='win') {
        const again = {...s,stars:0,phase:'miss'};
        m.retry(again,route);
        assert.equal(again.phase,'swim');
        assert.equal(again.stars,s.stars);
        assert.equal(again.passed,s.passed);
        assert.equal(again.tick,gate.tick);
      }
    }
    assert.equal(s.phase,'win');
    assert.equal(s.stars,route.length);
    assert.ok(s.tick/m.hz>=30 && s.tick/m.hz<=60);
  }
  assert.ok(shapes.size>0);
  assert.equal(shapes.size,m.tides.length);
});

test('310: moving only the marked tin changes the winning first choice', () => {
  const {DinnerPuzzle:m,DinnerPairs} = game('cats-dinner',['puzzle','levels'],'DinnerPuzzle,DinnerPairs');
  function first(level) {
    const start = m.start(level);
    return start.tins.filter(tin=>{
      const next = m.open(start,tin);
      return next && m.solve(next);
    });
  }
  assert.ok(DinnerPairs.length);
  for (const {from,to,original,changed} of DinnerPairs) {
    assert.deepEqual(original[1],changed[1]);
    assert.deepEqual(original[2].map(p=>p===from?to:p),changed[2]);
    const a = first(original), b = first(changed);
    assert.ok(a.length && b.length);
    assert.ok(b.every(tin=>!a.includes(tin===to?from:tin)));
  }
});

test('310: recovery retains the longest solvable prefix without silently changing the route', () => {
  const {DinnerPuzzle:m,DinnerLevels} = game('cats-dinner',['puzzle','levels'],'DinnerPuzzle,DinnerLevels');
  let trapped = 0;
  for (const level of DinnerLevels) {
    const start = m.start(level);
    for (const tin of start.tins) {
      const next = m.open(start,tin);
      if (!next) continue;
      const route = Object.freeze([tin]);
      const fix = m.recovery(level,route);
      assert.equal(fix.steps,m.solve(next)?0:1);
      trapped += fix.steps;
      assert.equal(m.replay(level,[...fix.board.route,...fix.solution]).tins.length,0);
    }
  }
  assert.ok(trapped>0);
});
