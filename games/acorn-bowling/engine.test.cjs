// node --test games/acorn-bowling/engine.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const {classic, classicLane, courseCount, levels, roll, score} = require('./engine.js');

const ids = level => level.pins.map((_,i) => i);
const full = ids(classic);
const strikes = n => Array(n).fill(10);
const laneAt = (rack,course=0) => classicLane({course,rolls:strikes(rack)});

test('Every course has a route to 300 with straight shots at default power, requiring aim changes', () => {
  const options = new Map();
  for(let i=0;i<12;i++){
    const lane = laneAt(i);
    const aims = [];
    for(let aim=-200;aim<=200;aim+=5){
      if(!roll(lane,full,aim,0,.85).left.length)aims.push(aim);
    }
    assert.ok(aims.length>=2,JSON.stringify(lane.wind));
    options.set(JSON.stringify(lane.wind),aims);
  }
  assert.equal(options.size,12);
  for(let course=0;course<courseCount;course++){
    const rolls = [];
    let common;
    for(let i=0;i<12;i++){
      const lane = classicLane({rolls,course});
      const aims = options.get(JSON.stringify(lane.wind));
      common = common ? common.filter(a=>aims.includes(a)) : aims;
      rolls.push(10-roll(lane,full,aims[0],0,.85).left.length);
    }
    assert.deepEqual(common,[]);
    assert.equal(score(rolls).total,300);
  }
});

test('Opposite strong winds require a change of input even with a hook or extra power', () => {
  const winds = Array.from({length:12},(_,i)=>laneAt(i))
    .filter(l=>l.wind.early && Math.abs(l.wind.force)===3);
  assert.equal(winds.length,2);
  for(const bend of [-100,-50,0,50,100]){
    for(const power of [.12,.5,.85,1]){
      for(let aim=-285;aim<=285;aim+=5){
        assert.ok(winds.some(l=>roll(l,full,aim,bend,power).left.length));
      }
    }
  }
});

test('Wind follows the rack, including a gutter, spare and tenth-frame bonus balls', () => {
  const after = (...extra) => classicLane({rolls:[...strikes(9),...extra]}).wind;
  assert.deepEqual(classicLane({rolls:[0]}),laneAt(0));
  assert.notDeepEqual(laneAt(0),laneAt(0,1));
  assert.deepEqual(after(7),after());
  assert.notDeepEqual(after(7,3),after());
  assert.deepEqual(after(7,3),after(10));
  assert.deepEqual(after(10,0),after(10));
  assert.deepEqual(after(10,6),after(10));
  assert.notDeepEqual(after(10,10),after(10));
});

test('Each preview exactly matches the roll until impact, including misses', () => {
  for(let i=0;i<12;i++){
    for(const [aim,bend,power] of [[20,0,.85],[0,-50,1],[50,100,.35],[-250,0,.12]]){
      const input = [laneAt(i),full,aim,bend,power];
      const preview = roll(...input,true);
      const shot = roll(...input);
      assert.deepEqual(preview.path,shot.path.slice(0,preview.path.length));
      assert.deepEqual(preview.impact,shot.impact);
      assert.equal(preview.first,shot.first);
      assert.deepEqual(roll(...input).left,shot.left);
    }
  }
});

test('Standard scoring resolves bonuses only when the required rolls are in', () => {
  assert.equal(score([10,10]).total,0);
  assert.equal(score([10,10,5]).total,25);
  assert.equal(score([7,3,5]).total,15);
  assert.equal(score(Array(21).fill(5)).total,150);
  assert.equal(score([10,7,3,9,0,10,0,8,8,2,0,6,10,10,10,8,1]).total,167);
  const tenth = score([...strikes(10),0,10]);
  assert.deepEqual(tenth.rows[9].marks,['X','–','/']);
  assert.equal(tenth.total,280);
});

test('The original 24 trick shots still earn gold, starting with a centered swipe', () => {
  const routes = [
    [[0,0]],[[-90,0]],[[15,50]],[[-45,100],[27.5,-100]],[[-112.5,0],[112.5,0]],[[-90,100]],
    [[-12.5,100]],[[72.5,-100]],[[147.5,0],[-55,-100]],[[-22.5,0]],[[0,-100]],[[82.5,50],[-7.5,-100]],
    [[105,-50]],[[-70,-50]],[[42.5,-100]],[[30,-100],[-27.5,100]],[[-85,100]],[[92.5,50],[-90,100]],
    [[-12.5,100]],[[-82.5,50],[97.5,100]],[[-85,-100]],[[160,0],[25,100]],[[80,-50],[-115,50]],[[-35,100]]
  ];
  assert.equal(levels.length,routes.length);
  levels.forEach((level,i)=>{
    let left=ids(level),star=false;
    assert.ok(routes[i].length<=level.balls);
    for(const [aim,bend] of routes[i]){
      const shot=roll(level,left,aim,bend,1);
      left=shot.left;
      star ||= shot.star;
    }
    assert.ok(star&&!left.length,'Level '+(i+1));
  });
});
