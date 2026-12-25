// Run with node --test tests/collection-310.test.cjs. Real rule modules, no browser or external packages.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const root = path.resolve(__dirname, '..');
function read(rel) { return fs.readFileSync(path.join(root,rel),'utf8'); }
const slugs = ["hamster-cheeks","ink-recoil","crescent-biscuits","snowball-return","candle-night","sandwich-flip","rooftop-paws","shutter-bridge","puffer-hoops","cats-dinner"];
function game(number, files, api) {
  const env=vm.createContext({});
  env.window=env;
  for(const file of files.split(' ')) {
    const name='games/'+slugs[number-301]+'/'+file+'.js';
    vm.runInContext(read(name),env,{filename:name});
  }
  return vm.runInContext('({'+api+'})',env);
}
function range(values) {
  return Math.min(...values)+'–'+Math.max(...values);
}

test('301 • clear each string with its actual cascade target', t=>{
  const {Orchard:o}=game(301,'orchard','Orchard');
  let example=false, rows=0;
  for (const level of o.levels) for (const row of level) {
    rows++;
    const four=row.start==='L' && row.fruit==='AABAACBC';
    if(four) {
      example=true;
      assert.equal(o.status(row,o.replay(row,'LLLRRLRR')),'clear');
      for(let n=0;n<64;n++) {
        const s=o.replay(row,'LR'+n.toString(2).padStart(6,'0').replaceAll('0','L').replaceAll('1','R'));
        if(s) assert.notEqual(o.status(row,s),'clear');
      }
    }
    let state=o.replay(row);
    for(let n=row.start.length;n<row.fruit.length;n++) {
      const h=o.hint(row,state);
      assert.equal(h.undo,0);
      state=o.put(row,state,h.move);
    }
    assert.equal(o.status(row,state),'clear');
    assert.equal(state.pairs*2,row.fruit.length);
  }
  assert(example); t.diagnostic(o.levels.length+' levels / '+rows+' strings');
});

test('302 • par, recoil, pickups and non-scoring shots',t=>{
  const {InkLevels,InkLogic:m}=game(302,'logic levels','InkLevels,InkLogic');
  const lens=[];let empty=0;
  for(const def of InkLevels) {
    const b=m.board(def);
    let s=b.initial,shots=m.solve(b,s), blanks=0;
    assert.equal(shots.length,def[1]); lens.push(shots.length);
    for(const key of shots) {
      assert(s.ink>0);
      const {next,hit,eat}=m.move(b,s,+key);
      if(hit<0)blanks++;
      assert.equal(next.ink,s.ink-1+(eat?2:0));
      assert(!b.walls.includes(next.p));
      assert(!(next.b&b.bubbleAt[next.p]));
      assert(!(next.f&b.fruitAt[next.p]));
      s=next;
    }
    assert.equal(s.b,0);if(blanks)empty++;
  }
  assert(empty>0);t.diagnostic(lens.length+' levels / '+range(lens)+' shots / '+empty+' solutions include blank shots');
});

test('303 • cut every order, with real holes and a single-piece constraint',t=>{
  const {Dough:d,Recipes}=game(303,'dough recipes','Dough,Recipes');
  let cuts=0;
  for(const tray of Recipes) {
    const sheet=tray.start.slice(), rest=tray.goals.slice();
    assert(tray.path.length<=tray.budget);
    for(const p of tray.path) {
      assert(d.inside(p));
      const result=d.judge(p,sheet,rest,tray.threshold);
      if(result.hit){assert.equal(result.piece.parts,1);rest[result.index]=null;}
      sheet.push(p);cuts++;
      assert(d.judge(p,sheet,rest,tray.threshold).empty);
    }
    assert(rest.every(x=>!x));
  }
  t.diagnostic(Recipes.length+' trays / '+cuts+' presses');
});

test('304 • win on timing, lose on no input and on repeated early presses',t=>{
  const {SnowMatch:m}=game(304,'duel','SnowMatch');
  const durations=[];
  for(let level=0;level<m.total;level++) for(const policy of ['precise','idle','mash']) {
    const s=m.make(level,1234);
    m.strike(s,0);
    for(let f=1;f<60*210&&!s.result;f++) {
      m.tick(s,1/60);const b=s.balls[0];
      if(policy==='precise'&&m.can(s)&&s.time>=(b.open+b.end)/2)
        m.strike(s,s.mode==='bare'?s.side:s.weak>=0?s.weak:Number(s.wall[0]>s.wall[1]));
      if(policy==='mash'&&f%10===0)m.strike(s,0);
    }
    assert.equal(s.result,policy==='precise'?'won':'lost',level+' '+policy);
    if(policy==='precise')durations.push(+s.time.toFixed(2));
  }
  t.diagnostic(m.total+' matches / '+range(durations)+' simulated seconds');
});

test('305 • shortest route lights every lamp, closed gates consume nothing',t=>{
  const {CandleRoute:m,CandleLevels}=game(305,'route levels','CandleRoute,CandleLevels');
  const steps=[];
  for(const def of CandleLevels) {
    const b=m.board(def),history=[b.initial];
    while(history.at(-1).lit!==b.all&&history.length<=b.par){
      const h=m.hint(b,history);
      assert.equal(h.back,0);
      const s=m.step(b,history.at(-1),h.dir);
      assert(s.h>0);history.push(s);
    }
    assert.equal(history.at(-1).lit,b.all);
    assert.equal(history.length-1,b.par);steps.push(b.par);
  }
  const b=m.board(CandleLevels[0]);
  assert.equal(m.step(b,b.initial,1),null);
  t.diagnostic(steps.length+' levels / '+range(steps)+' steps');
});

test('306 • adjacent flips preserve all ingredients and reach the exact slice',t=>{
  const {FlipKitchen:m,SandwichOrders}=game(306,'core orders','FlipKitchen,SandwichOrders');
  const lens=[];
  for(const [w,raw,goal] of SandwichOrders) {
    let board=Array.from(raw,x=>x==='.'?'':x);
    const edges=m.neighbors(board.length,w);
    const path=m.solver(goal,edges).search(board);
    assert(path,raw);lens.push(path.length);
    for(const [a,b] of path) {
      assert.equal(Math.abs(a%w-b%w)+Math.abs(Math.floor(a/w)-Math.floor(b/w)),1);
      const after=m.flip(board,edges,a,b);
      assert.equal(after[b],board[b]+Array.from(board[a]).reverse().join(''));
      board=after;
    }
    assert.equal(board.join(''),goal);
  }
  t.diagnostic(lens.length+' orders / '+range(lens)+' flips');
});

test('307 • replay exact endgames against a best reply',t=>{
  const {Roof:m,Endgames}=game(307,'engine puzzles','Roof,Endgames');
  const lens=[];
  for(const def of Endgames){
    let s=m.make(...def), first=m.solve(s),steps=0;
    assert.equal(first.filter(x=>x.score>0).length,1);
    while(m.moves(s).length){
      const best=m.solve(s)[0],prev=s,remove=m.path(s,best.to);
      s=m.play(s,best.to);steps++;
      assert(s.count<prev.count&&s.tiles[best.to]);
      for(const i of remove)assert(!s.tiles[i]);
    }
    assert.equal(s.turn,1);lens.push(steps);
  }
  t.diagnostic(lens.length+' endgames / '+range(lens)+' plies');
});

test('308 • each river admits a walk on the snapshot backs within its film limit',t=>{
  const {ShutterRiver:m}=game(308,'river','ShutterRiver');
  let count=0;
  let variants=0;
  for(let i=0;i<m.courses.length;i++) for(const seed of m.variants[i]) {
    const level=m.build(i,seed);
    variants++;
    assert(!m.route(level,[]).win);
    const times=m.suggestion(level,[],level.film,48);
    assert(times&&times.length<=level.film,'river '+i);
    const prints=times.flatMap((time,k)=>m.snap(level,time,k));
    const r=m.route(level,prints);
    assert(r.win);count+=times.length;
    for(let j=1;j<r.path.length;j++)assert(m.reaches(level,r.path[j-1],r.path[j]));
  }
  t.diagnostic(m.courses.length+' crossings / '+variants+' variants / '+count+' snapshots');
});

test('309 • swim every course, repeat after failure and check momentum',t=>{
  const {Tide:m}=game(309,'tide','Tide');
  const durations=[];
  for(const route of m.charts){
    durations.push(+(route.at(-1).tick/m.hz).toFixed(2));
    for(const held of [false,true]){
      const s=m.start();s.phase='swim';
      while(s.phase==='swim'&&s.tick<=route.at(-1).tick)m.step(s,route,held);
      assert.equal(s.phase,'miss');m.retry(s,route);assert.equal(s.phase,'swim');
      assert.equal(s.passed,s.checkpoint);
    }
    // Plan one press followed by one release per hoop, at 60 Hz, then
    // replay the actual collision checks at the fixed 120 Hz step.
    const p=m.start();p.phase='swim';
    for(const gate of route) {
      let best=-Infinity,release;
      for(let end=p.tick;end<=gate.tick;end+=2) {
        const q={...p};
        while(q.tick<gate.tick)m.move(q,q.tick<end);
        const spare=gate.gap-q.r-Math.abs(q.y-gate.y);
        if(spare>best){best=spare;release=end;}
      }
      assert(best>=0);
      while(p.tick<gate.tick)m.step(p,route,p.tick<release);
      assert.notEqual(p.phase,'miss');
    }
    assert.equal(p.phase,'win');
    assert.equal(p.passed,route.length);
  }
  const s=m.start();for(let i=0;i<m.hz/2;i++)m.move(s,true);
  const before={...s};m.move(s,false);assert(s.r<before.r&&s.y<before.y);
  t.diagnostic(m.charts.length+' routes / '+range(durations)+' seconds without retries');
});

test('310 • legal cans, hidden cats and the only opening in the proposal',t=>{
  const {DinnerPuzzle:m,DinnerLevels}=game(310,'puzzle levels','DinnerPuzzle,DinnerLevels');
  const sizes=[];
  for(const level of DinnerLevels){
    let s=m.start(level);const moves=m.solve(s);
    assert.equal(moves.length,s.tins.length);sizes.push(moves.length);
    for(const to of moves){
      assert.equal(m.watchers(s,to).length,1);
      const later=m.open(s,to);
      assert(later.cats.includes(to));assert(!m.open(later,to));s=later;
    }
    assert(!s.tins.length);
  }
  const first=m.start(DinnerLevels[0]);
  assert.equal(m.solve(first).join(','),'0,9,15');
  assert.equal(m.solve(m.open(first,15)),null);
  t.diagnostic(sizes.length+' puzzles / '+range(sizes)+' cats');
});
