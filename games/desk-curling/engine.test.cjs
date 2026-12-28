const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const page = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'engine.js'), 'utf8'), page);
const { rink, createStone, launchPoint, step, measure } = page.window.DeskCurling;

function play(stones, team, power, angle = 0) {
  const stone = createStone(team, angle, power, launchPoint(stones));
  stones.push(stone);
  for (let tick = 0; tick < 600; tick++) {
    if (!step(stones, 1 / 120)) return stone;
  }
  assert.fail('Caps did not come to rest');
}

test('the closest surviving cap counts anywhere on the desk', () => {
  const stones = [];
  const short = play(stones, 0, 20, 35);
  assert.ok(!short.removed && short.x < rink.startX + 60);
  const farther = play(stones, 1, 45, -35);
  assert.ok(!farther.removed && farther.x < rink.targetX - 200);
  assert.equal(measure(stones).winner, 1);
});

test('a strong hit displaces either team and can decide the end', () => {
  for (const shooter of [0, 1]) {
    const stones = [];
    const guard = play(stones, 0, 78);
    assert.ok(Math.abs(guard.x - rink.targetX) < 5);
    const last = play(stones, shooter, 100);
    assert.ok(guard.removed && !last.removed);
    assert.equal(measure(stones).winner, shooter);
    assert.equal(measure(stones).leaders[0], last);
  }
});

test('an empty desk or equal opposing distances award no point', () => {
  const stones = [];
  assert.ok(play(stones, 0, 100, 35).removed);
  assert.equal(measure(stones).winner, null);
  for (const [team, dx] of [[0, -40], [1, 40]]) {
    stones.push({team, x:rink.targetX + dx, y:rink.centerY});
  }
  assert.equal(measure(stones).winner, null);
  assert.equal(measure(stones).leaders.length, 2);
});

test('a blocked launch mark offers a clear start at the same edge', () => {
  const first = launchPoint([]);
  const blocker = {team:1, ...first};
  const next = launchPoint([blocker]);
  assert.equal(next.x, first.x);
  assert.ok(Math.abs(next.y - first.y) >= 2 * rink.radius);
});

const { shoot, surfaces, travel, judge, books, choose, guide, settle, distance } = page.window.DeskCurling;

test('rim on the line stays, center on the line stays, center beyond exits on all four sides',()=>{
  for(const [axis,line,sign] of [['x',27,-1],['x',833,1],['y',26,-1],['y',378,1]]) {
    for(const offset of [-18,0,.01]){
      const s=createStone(0,0,0,launchPoint([]));
      s[axis]=line+sign*offset;
      step([s],1/240);
      assert.equal(s.removed,offset>0);
    }
  }
  const l=books.train[3];
  const s=shoot([],0,19,80,460,true);
  assert.ok(s.trace.edges.has(0) && !s.stones[0].removed && judge(l,s).success);
});
test('constant initial speed, analytic stopping distance, friction and preview agree',()=>{
  for(const f of surfaces) for (let p=20;p<=100;p++){
    const shot=shoot([],0,0,p,f,true);
    const prediction=guide([],0,p,f);
    const expected=(.085*p**2+.3*p)*400/f;
    assert.ok(Math.abs(travel(p,f)-expected)<1e-9);
    assert.equal(shot.stones[0].removed,expected>721);
    assert.ok(Math.abs(prediction.length-Math.min(721,expected))<1e-8);
    if(expected<721) assert.ok(Math.abs(shot.trace.travel[0]-expected)<1e-7);
    assert.ok(shot.frames.every((frame,i)=>!i||frame[0][3]<=shot.frames[i-1][0][3]));
  }
});
test('head-on impulse transfers 90 percent of normal velocity, never rewards the removed cap',()=>{
  const a=createStone(0,0,80,{x:100,y:202}), b=createStone(1,0,0,{x:136,y:202});
  const initial=a.vx;
  step([a,b],1/240);
  assert.ok(Math.abs(b.vx-(initial-400/240)*.9)<1e-6);
  const hit=shoot([createStone(1,0,0,{x:657,y:202})],0,0,100,400,true);
  assert.equal(hit.trace.hits.length,1);
  assert.ok(hit.stones[0].removed);
  assert.equal(measure(hit.stones).winner,0);
  assert.equal(guide([createStone(1,0,0,{x:657,y:202})],0,100,400).length,509);
});
test('nearest tie tolerance and cumulative points, cup transitions leave original points untouched',()=>{
  const points=[1,0];
  for(const delta of [0,.0008,.001,.0012]) {
    const result=measure([{x:617,y:202,team:1},{x:697+delta,y:202,team:0}]);
    assert.equal(result.winner,delta<=.001?null:1);
    const next=settle('cup',points,result.winner,2);
    assert.equal(next.tally[1],delta<=.001?0:1);
    assert.equal(next.series,false);
  }
  assert.ok(settle('cup',points,0,0).advance);
  assert.ok(settle('cup',points,0,2).champion);
  assert.ok(settle('cup',[1,1],1,2).lost);
  assert.equal(settle('duo',points,0,0).series,false);
  assert.deepEqual(points,[1,0]);
});
test('every level has a legal solution. Replaying the same shot never moves the setup',()=>{
  const solutions={
    train:[[0,78],[-11,69],[9,76],[19,80],[0,78],[0,92],[-1,84],[0,78],[-7,69]],
    puzzle:[[0,78],[3,90],[0,98],[5.5,91],[-4.5,77],[-.5,96],[-.5,98],[-3,97],[-5.5,76],[2,97],[-1,87],[-1,91]]
  };
  for(const [mode,list] of Object.entries(books)) list.forEach((l,i)=>{
    const original=JSON.stringify(l);
    for(const a of l.initial) for(const b of l.initial) if (a!==b) assert.ok(distance(a,b.x,b.y)>=36);
    const playOne=()=>shoot(l.initial,0,...solutions[mode][i],surfaces[l.surface],true);
    const shot=playOne();
    assert.ok(judge(l,shot).success,mode+i);
    assert.equal(JSON.stringify(shot.stones),JSON.stringify(playOne().stones));
    assert.equal(original,JSON.stringify(l));
    assert.ok(!judge(l,shoot(l.initial,0,35,100,surfaces[l.surface],true)).success);
  });
});
test('puzzle includes the rim by center, excludes equal opponent distance and out caps',()=>{
  const l=books.puzzle[0], shot=shoot([],0,0,78,400,true);
  shot.stones[0].x=760;
  assert.equal(judge(l,shot).counted.length,1);
  shot.stones.push({x:554,y:202,team:1});
  assert.equal(judge(l,shot).counted.length,0);
  shot.stones[1].removed=true;
  assert.equal(judge(l,shot).counted.length,1);
  shot.stones[0].x+=.001;
  assert.equal(judge(l,shot).counted.length,0);
});
test('all rival policies use public controls, without touching the existing position',()=>{
  for(const [i,f] of surfaces.entries()) {
    const setup=books.puzzle[10].initial;
    const snap=JSON.stringify(setup);
    const {angle,power}=choose(setup,1,i,f,()=>.32);
    assert.ok(angle>=-35 && angle<=35 && Number.isInteger(angle*2));
    assert.ok(Number.isInteger(power)&&power>=20&&power<=100);
    assert.equal(snap,JSON.stringify(setup));
  }
});

test('a cap parked on the edge is not a fresh line contact on every turn',()=>{
  const still=createStone(1,0,0,{x:620,y:27});
  const shot=shoot([still],0,0,78,400,true);
  assert.equal(shot.trace.edges.size,0);
  assert.equal(shot.stones[0].removed,false);
});
test('each locale covers the same keys and values and the proposed descriptions are complete',()=>{
  let dict;
  const BooplandI18n={register(scope,catalog){assert.equal(scope,'deskCurling');dict=catalog;}};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'translations.js'),'utf8'),{window:{BooplandI18n},BooplandI18n});
  const entry=require('./upgrade-entry.json');
  for(const k of ['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it']) {
    assert.deepEqual(Object.keys(dict[k]).sort(),Object.keys(dict.en).sort());
    for(const [id,value] of Object.entries(dict[k])) {
      assert.ok(value.trim());
      assert.deepEqual((value.match(/\{\w+\}/g)||[]).sort(),(dict.en[id].match(/\{\w+\}/g)||[]).sort());
    }
    assert.ok((k==='zh-CN'?entry:entry.locales[k]).description.trim());
  }
});
