'use strict';
// Run from the repository root with node --test tests/first-page.test.cjs.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '../games');
function engine(slug, file='engine') { return require(path.join(root, slug, file+'.js')); }
function catalogue(slug, name) {
  const source = fs.readFileSync(path.join(root, slug, 'game.js'), 'utf8');
  return JSON.parse(source.match(new RegExp('const '+name+'\\s*=\\s*(\\[\\[.*?\\]\\])'))[1]);
}

test('15 parking challenges enforce the fixed car and recompute the shortest route', () => {
  const E=engine('pocket-traffic'), levels=engine('pocket-traffic','levels');
  const variants=catalogue('pocket-traffic','repairs');
  assert.equal(variants.length,15);
  for(const [i,fixed,optimal] of variants){
    const level={...levels[i],fixed};
    assert.ok(optimal>level.optimal);
    const {moves}=E.solve(level);
    assert.equal(moves.length,optimal);
    assert.ok(moves.every(m=>m.id!==fixed));
    const session=E.restoreSession(level,moves);
    assert.ok(E.won(level,session.positions));
    assert.ok(!E.won(level,E.undo(session).positions));
  }
});

test('99 geared plans couple inverse turns, locks, undo, hints and saves',()=>{
  const E=engine('pipe-workshop');
  for(let i=0;i<99;i++){
    const start=E.create(i,true);
    assert.ok(start.pairs.length>0,'missing gears '+i);
    const [a,b]=start.pairs[0];
    const turn=E.act(start,{type:'rotate',index:a});
    assert.equal(turn.cells[b],E.rotate(start.cells[b],-1));
    assert.deepEqual(E.act(turn,{type:'undo'}).cells,start.cells);
    let s=E.act(start,{type:'lock',index:b});
    assert.equal(E.act(s,{type:'rotate',index:a}),s);
    for(let k=0;k<s.cells.length&&s.status!=='solved';k++)s=E.act(s,{type:'hint'});
    assert.equal(E.decode(E.encode(s)).state.status,'solved');
  }
});

test('13 postmarks require a stop and survive a complete route replay',()=>{
  const E=engine('glide-post'),levels=engine('glide-post','levels');
  const list=catalogue('glide-post','stamps');
  assert.equal(list.length,13);
  for(const [i,r,c,par] of list){
    const level={...levels[i],stamp:r*levels[i].n+c,par};
    const {route}=E.search(level),s=E.fresh('s:'+i,level);
    assert.equal(route.length,par);
    assert.ok(!E.stamped(level,s));
    for(const m of route){
      s.history.push(s.positions);s.moves++;
      s.positions=E.move(level,s.positions,m.who,m.dir);
    }
    assert.ok(E.validateState(s,level)&&E.stamped(level,s)&&E.solved(level,s.positions));
    assert.ok(par>levels[i].par);
  }
});

test('cat paw charges once on a level-five merge and moves only the aimed cat',()=>{
  const E=engine('cat-merge'),s=E.createGame();
  E.start(s);s.paws=true;
  s.cats=[E.makeCat(s,3,155,390,{mergeWait:0}),E.makeCat(s,3,189,390,{mergeWait:0})];
  E.advance(s,.05);
  assert.equal(s.charge,1);
  const x=s.cats[0].x;
  assert.ok(!E.nudge(s,x,0));
  assert.ok(E.nudge(s,x,1));
  assert.ok(s.cats[0].vx>0);
  assert.ok(!E.nudge(s,x,1));
});

test('worker preview matches the economy after automatic reassignment',()=>{
  const E=engine('pocket-civilization');
  let checked=0;
  for(let seed=1;seed<=100;seed++){
    const s=E.create({seed}),before=E.forecast(s,0),copy=JSON.stringify(s);
    const worker=s.units.find(u=>u.kind==='worker'&&u.owner===0);
    for(const site of E.worksites(s,worker,'farm')){
      const clone=E.clone(s);clone.tiles[site.tile].improvement='farm';
      const y=E.forecast(clone,0);
      for(const [k,v] of Object.entries(site.change))assert.equal(v,y[k]-before[k]);
      checked++;
    }
    assert.equal(JSON.stringify(s),copy);
  }
  assert.ok(checked>=100);
});

test('both water clock inlets and outlets have different solvable balances',()=>{
  const E=engine('clockwork-town','repairs'),ends=new Set();
  for(const path of [0,1])for(const side of [0,1]){
    let c=E.cascade(path);
    for(let stage=0;stage<4;stage++){
      assert.equal(c.stage,stage);
      const route=stage===2?[side]:E.route(c.l,c.board);
      assert.ok(route?.length);
      c=E.cascade(path,c.trail.concat(route));
    }
    assert.equal(c.stage,4);assert.equal(c.steps,c.par);
    assert.equal(E.cascade(path,c.trail.slice(0,-1)).stage,3);
    ends.add(c.board.join());
  }
  assert.equal(ends.size,4);
});

test('tactical waves preserve counts, order, elite health and save flag',()=>{
  const {Game}=engine('maxtd');
  for(let wave=1;wave<=30;wave++){
    const g=new Game();g.tactical=true;g.wave=wave-1;g.startWave();
    const info=g.waveInfo(wave);
    assert.equal(g.queue.filter(k=>k==='big').length,info.big);
    assert.equal(g.queue.length,info.count);
    if(wave>=3)assert.equal(g.queue[wave%2&&wave%5?1:0],'big');
    if(wave%5===0)assert.equal(g.spawn('big').hp,info.bigHp*1.5);
  }
  const g=new Game();g.tactical=true;
  assert.equal(Game.restore(g.save()).tactical,true);
});

test('picnic patterns and chained power-ups agree with the hint rules',()=>{
  const E=engine('animal-match');
  const plain=()=>Array.from({length:64},(_,i)=>({type:(i%8+Math.floor(i/8))%5}));
  for(const [run,special] of [[[0,1,2,3],'row'],[[0,8,16,24],'column'],[[0,1,2,8,16],'blast'],[[0,1,2,3,4],'rainbow']]){
    const board=plain();
    run.forEach(i=>board[i].type=5);
    assert.equal(E.wave(board).prize.special,special);
  }
  const board=plain();board[0].special='rainbow';board[1].special='column';
  assert.ok(E.validSwap(board,0,1));
  const {hits}=E.wave(E.swapped(board,0,1),[0,1]);
  assert.ok(hits.includes(56));
  const ice=E.picnic(3);
  assert.equal(E.advanceGoal(ice,board,[18,18]).marks[18],1);
  const crate=E.advanceGoal(E.picnic(4),board,[17]);
  assert.equal(crate.marks[18],1);
  assert.equal(E.advanceGoal(crate,board,[18]).marks[18],undefined);
});

test('freight has finite capacity, two optional legs and a hard deadline',()=>{
  const E=engine('caravan-trader');
  let s=E.create({seed:21}),o=s.orders[0];s.city=o.city;s.visited[s.city]=true;
  s.delivered=2;s.cargo[o.good]=o.qty;
  s=E.act(s,{type:'deliver',id:o.id}).state;
  const decline=E.act(s,{type:'decline'}).state;
  assert.equal(decline.cash,s.cash);assert.equal(decline.relay,null);
  assert.equal(E.act({...s,cargo:[30,0,0,0,0,0]},{type:'relay'}).code,'capacity');
  for(let i=1;i<=2;i++){
    const before=E.load(s);
    s=E.act(s,{type:'relay'}).state;
    assert.equal(E.load(s),before+s.relay.qty);
    assert.deepEqual(E.deserialize(E.serialize(s)),s);
    assert.equal(E.act(s,{type:'relay'}).ok,false);
    const work=state=>E.act(state,{type:'work'}).state;
    const late=work(work(s));
    assert.equal(late.relay,null);assert.equal(late.cash,s.cash+130);
    const to=s.relay.city,r=E.route(s,to,'normal');
    assert.equal(E.estimate(s,to,'normal'),E.wealth({...s,city:to})-E.wealth(s)-r.fee+s.relay.reward);
    s=E.act(s,{type:'travel',to}).state;
    assert.equal(s.log[1].key,'freight');
    assert.ok(E.validate(s));
  }
  assert.equal(s.relay,null);
});

test('offline warehouse codes reject invalid routes and preserve the minimum push count',()=>{
  const E=engine('cat-sokoban');
  const text=' '.repeat(10)+' @$ .'+' '.repeat(10),code='CAT1-'+btoa(text);
  assert.equal(E.importRoom(code).room.par,2);
  assert.equal(E.importRoom(code+'-RR').rival.pushes,2);
  assert.ok(E.importRoom(code+'-RL').error);
  assert.ok(E.importRoom(code+'-RRD').error);
  assert.ok(E.importRoom('CAT1-'+btoa('#'.repeat(25))).error);
});

test('45 damaged bridges fail the trial, yet one legal member restores each crossing',()=>{
  const E=engine('paper-bridge'),faults=catalogue('paper-bridge','faults');
  assert.equal(faults.length,45);
  function run(l,edges){
    const s=E.createSimulation(l,edges);
    for(let i=0;i<16000&&s.status==='running';i++)E.advance(s,1/60);
    return s.status;
  }
  for(const [i,k] of faults){
    const level=E.LEVELS[i],design=E.example(level),parts=design.filter((_,j)=>j!==k);
    assert.notEqual(design[k].type,'road');
    assert.equal(E.planConnection(level,parts,design[k]).pieces.length,1);
    assert.ok(E.connected(level,parts));
    assert.equal(run(level,parts),'lost','initial '+i);
    assert.equal(run(level,design),'won','repaired '+i);
  }
});

test('two different eight-item suitcases allow three perfect starter looks',()=>{
  const context={window:{}};
  vm.runInNewContext(fs.readFileSync(path.join(root,'paper-wardrobe','engine.js'),'utf8'),context);
  const E=context.window.PaperWardrobe,s=E.freshState();
  for(const sets of [
    [['pinafore','rainBoots','clearUmbrella'],['teaDress','ankleBoots','sandCoat'],['nightDress','rainBoots','woolCoat']],
    [['teaDress','rainBoots','sandCoat'],['pinafore','ankleBoots','sandCoat'],['blueDress','rainBoots','woolCoat','darkTights']]
  ]){
    const ids=[...new Set(sets.flat())];
    const trip=E.suitcase(s,{ids,started:true});
    assert.ok(trip.started);
    trip.looks=sets.map((set,i)=>E.tripLook(trip.ids,[...set,'starDress'],E.tripTasks[i],s.outfit));
    const restored=E.suitcase(s,JSON.parse(JSON.stringify(trip)));
    restored.looks.forEach((look,i)=>assert.equal(E.evaluate(look,E.tripTasks[i]).score,100));
  }
  assert.ok(!E.suitcase(s,{ids:['starDress'],started:true}).started);
});
