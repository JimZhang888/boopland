// Run from the project root with node --test tests/collection-320.test.cjs
// Execute the shipped game scripts with an isolated window and no browser dependencies.
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');

function rules(slug, files, name) {
  const context = vm.createContext({});
  context.window = context;
  for (const file of files.split(' ')) {
    const filename = path.join(root, 'games', slug, file + '.js');
    vm.runInContext(fs.readFileSync(filename, 'utf8'), context, {filename});
  }
  return vm.runInContext('({' + name + '})', context);
}

test('311 • quilts and daily boards cover each bed once, with all cats stretched', t=>{
  const {Stretch:r,Quilts:q}=rules('cat-stretch','logic levels','Stretch,Quilts');
  const stages=[...q.stages,...q.daily];
  for(const code of stages){
    const b=r.parse(code), path=b.solve();
    assert(path && path.length===b.cats.length,code);
    const end=b.inspect(path);
    assert(end.won && end.mask===b.full && end.used===b.all,code);
    const flat=end.paths.flat();
    assert.equal(new Set(flat).size,flat.length);
    assert.equal(flat.length+b.cats.length+b.pillows.length,b.w*b.h);
    // A stretched cat may not start a second time.
    assert.equal(b.inspect([path[0],path[0]]).seq.length,1);
  }
  const intro=r.parse(q.stages[0]);
  assert.equal(intro.solve().join(','),'0,11,6');
  for(const first of [11,6]){
    const s=intro.inspect([first]);
    assert.equal(intro.solve(s.mask,s.used),null);
  }
  t.diagnostic(q.stages.length+' main quilts, '+q.daily.length+' daily quilts');
});

test('312 • a legal dodge followed by a catch works on every course and speed', t => {
  const {MoleRun: m} = rules('mole-mallet', 'engine', 'MoleRun');
  let turns=0, doubles=0;
  for (const level of m.courses.keys()) for (const speed of [0,1,2]) {
    const s = m.create({mode:'stages',level,speed,clock:0}, 1913+level);
    const course = m.courses[level];
    m.start(s);
    for (let frame=0; frame<6000 && m.active(s); frame++) {
      // Gold nuts give two points but break a chain. Take only as many as needed early.
      const needDouble = s.total + course.route.length - s.n < course.goal;
      const catchAt = s.fork && needDouble ? 2 - s.target : s.target;
      // Leave the impact hole before catching a rebound. Cross two holes in separate taps.
      if (s.phase==='lock' && s.pos===s.anchor) {
        m.tap(s,s.anchor===1 ? (catchAt===0?0:2) : 1);
      } else if (s.phase==='fly' && s.pos!==catchAt && !s.move) {
        m.tap(s,catchAt);
      }
      m.tick(s,1/30);
    }
    assert(s.win && !s.hits && !s.misses, 'stage '+(level+1)+' speed '+speed);
    assert.equal(s.n,course.route.length);
    assert(s.total>=course.goal && s.best>=course.chain);
    doubles+=s.total-s.n;
    turns+=s.n;
  }
  t.diagnostic(m.courses.length+' courses, '+turns+' safe catches including '+doubles+' doubles');
});

test('313 • all candy challenges are solvable and the opening fork needs a delayed chain', t => {
  const {Sweets:c, CandyLevels:levels}=rules('candy-shove','engine levels','Sweets,CandyLevels');
  let example=false;
  for (const spec of levels) {
    let s=c.puzzle(spec);
    if(s.board==='BBYYYYBYBGYR' && s.hand==='R'){
      example=true;
      const winners=[];
      for(let i=0;i<3;i++)for(let j=0;j<3;j++){
        const first=c.play(s,i), second=c.play(first.state,j);
        if(second.state.cleared>=6) {
          assert.equal(first.move.count,0);
          assert.equal(second.move.waves,2);
          winners.push([i,j]);
        }
      }
      assert.deepEqual(winners,[[0,1]]);
    }
    while (!c.ended(s)) {
      const row=c.hint(s);
      assert(row>=0 && row<s.board.length/s.w);
      const {state,move}=c.play(s,row,true);
      assert.equal(move.out,s.board[(row+1)*s.w-1]);
      assert.equal(state.hand,move.out==='.'?s.bag[0]:move.out);
      assert.equal(state.cleared-s.cleared,move.frames.reduce((sum,f)=>sum+f.hit.size,0));
      assert.equal(c.matches(state.board,state.w).size,0);
      s=state;
    }
    assert(s.cleared>=s.goal);
  }
  assert(example);
  t.diagnostic(levels.length+' puzzles');
});

test('314 • every recommended relay clears the bar and canopy, using the prior jumper', t => {
  const {Relay:r}=rules('capy-launch','relay','Relay');
  for(const level of r.levels){
    const moves=[];
    let current=r.state(level);
    const possible=r.advice(level,current).score;
    while (current.gate) {
      const {key,spot}=r.advice(level,current);
      const jump=r.inspect(current.fly,key,spot,current.gate);
      assert.equal(jump.result,'ok');
      assert(Math.abs(r.arc(jump.h,0.5)-jump.h)<1e-6);
      moves.push([key,spot]);
      current=r.state(level,moves);
      assert.equal(current.fly,key);
    }
    assert.equal(current.count,possible);
    assert.equal(moves.length,level.gates.length);
  }
  const intro=r.levels[0];
  assert(r.state(intro,[['b',1]]));
  assert.equal(r.state(intro,[['b',1],['r',1]]),null);
  assert(r.state(intro,[['r',1],['b',1]]));
  t.diagnostic(r.levels.length+' relays');
});

test('315 • each bridge carries the rabbit, including cart and bell changes', t=>{
  const {Timber:m,Crossings:plans}=rules('timber-crossing','balance levels','Timber,Crossings');
  let shifts=0, failedSupports=0;
  for(const plan of plans){
    const level=m.level(plan);
    const route=m.guide(level)(level.start);
    assert(route && route.length);
    let s=level.start;
    for(const id of route){
      const info=m.measure(level,s);
      assert(!info.failure && !info.won);
      for (const beam of level.planks) {
        const next=m.move(level,s,beam.id,info);
        if (next && m.measure(level,next).failure) failedSupports++;
      }
      if(id===-1)shifts++;
      s=m.move(level,s,id);
      assert(s);
    }
    const end=m.measure(level,s);
    assert(end.won && end.sum===level.total);
  }
  const first=m.level(plans[0]);
  assert(m.measure(first,m.move(first,first.start,0)).failure);
  assert(m.measure(first,m.move(first,first.start,1)).won);
  assert(failedSupports>0 && shifts>0);
  t.diagnostic(plans.length+' bridges, '+shifts+' manual cart shifts');
});

test('316 • contact order, stationary defenders and active interceptions',t=>{
  const {Chase:m}=rules('eagle-chicks','flight','Chase');
  const a={x:0,y:0}, b={x:100,y:0};
  assert.equal(m.hit(a,b,b,a,10),.45);
  assert.equal(m.hit(a,b,{x:0,y:30},{x:100,y:30},10),Infinity);
  let blocks=0;
  for (const stage of m.levels.keys()) for(const active of [false,true]){
    const f=new m.Flight('hen',stage,false,71243);
    f.start();
    for(let tick=0;tick<14000 && !f.finished;tick++){
      if(active && f.control && f.phase==='aim' && f.phaseTime>.3 && tick%10===0){
        const pos=m.project(f.eagle,f.tail,f.hen);
        f.aimAt(pos.d>22?m.lerp(f.eagle,f.tail,.48):f.hen);
      }
      f.tick();
    }
    assert(f.finished);
    if(active) blocks+=Number(f.phase==='won');
    else assert.notEqual(f.phase,'won');
  }
  assert(blocks>0);
  t.diagnostic(m.levels.length+' stages, '+blocks+' won by an active defender on a fixed seed');
});

test('317 • every pattern forms closed loops visiting all its pins exactly once',t=>{
  const {Loom:l}=rules('thread-bloom','loom','Loom');
  for(const [level,pattern] of l.patterns.entries()){
    const s=l.study(level);
    assert(l.validStudy(s));
    for(const layer of pattern.layers){
      const points=l.route(pattern.shape,layer.step);
      assert.equal(points[0],points.at(-1));
      assert.equal(points.length,l.boards[pattern.shape].length+1);
      assert.equal(new Set(points).size,points.length-1);
      assert(points.flat().every(Number.isFinite));
    }
  }
  assert(l.validPiece(l.start()));
  assert(!l.validPiece({...l.start(),layers:[]}));
  t.diagnostic(l.patterns.length+' studies, '+l.shapes.length+' board shapes');
});

test('318 • material changes replay exactly, including finishes and elapsed ticks',t=>{
  const {MarbleRace:m}=rules('marble-shift','race','MarbleRace');
  let passiveWins=0;
  for(const track of m.tracks){
    const {car,trace}=m.run(track,(track,r)=>m.pilot(track,r,12));
    assert(car.finished && trace.length>0);
    const again=m.replay(track,trace,car.tick);
    assert.equal(again.time,car.time);
    assert.equal(again.x,car.x);
    assert(again.finished);
    assert.equal(m.replay(track,[car.tick],car.tick),null);
    const idle=m.run(track,()=>false).car, ghost=m.run(track,m.pilot).car;
    if(idle.finished && idle.time<ghost.time)passiveWins++;
  }
  assert.equal(passiveWins,0);
  t.diagnostic(m.tracks.length+' tracks');
});

test('319 • identical simultaneous inputs preserve symmetry, unattended bouts end', t=>{
  const {PaperDuel:m}=rules('paper-sumo','sumo','PaperDuel');
  for(let difficulty=0;difficulty<m.total;difficulty++) {
    const g=m.create(difficulty,true,29);
    const solo=m.create(difficulty,false,29);
    for(let k=0;k<40*m.HZ;k++){
      m.step(g,k%67===0?3:0);
      assert(Math.abs(g.f[0].x+g.f[1].x)<1e-6);
      m.step(solo,0);
    }
    assert.equal(solo.result,1);
  }
  t.diagnostic(m.total+' opponents');
});

test('320 • shortest routes really clean the whole rink and reach the dish',t=>{
  const {SoapRules:r, SoapLevels:levels}=rules('soap-slide','rules levels','SoapRules,SoapLevels');
  let example=false;
  for(const level of levels){
    const rink=r.rink(level),dist=rink.solve();
    let pos=rink.initial;
    assert(dist.has(pos));
    if(level.join('/')==='*.*../S.*H./*....'){
      example=true;
      assert.equal(dist.get(pos),5);
      assert(!dist.has(rink.slide(pos,1)));
      assert.equal([2,0,1,2,1].reduce(rink.slide,pos),rink.home);
    }
    while(pos!==rink.home){
      const n=dist.get(pos);
      const next=[0,1,2,3].map(d=>rink.slide(pos,d)).find(s=>dist.get(s)===n-1);
      assert.notEqual(next,undefined);
      pos=next;
    }
    assert.equal(rink.remaining(pos),0);
  }
  assert(example);
  t.diagnostic(levels.length+' rinks');
});

