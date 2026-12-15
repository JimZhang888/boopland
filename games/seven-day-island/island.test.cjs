const test = require('node:test');
const assert = require('node:assert/strict');
const game = require('./island.js');

function play(route) {
  const state = game.newVoyage(game.TUTORIAL);
  for (const row of route) {
    row.forEach((job, i) => assert.ok(game.assign(state, i, job)));
    const dusk = game.forecast(state);
    assert.ok(game.endDay(state));
    assert.deepEqual(state.stock, dusk);
  }
  return state;
}

test('the route printed in the journal wins at the seventh sunset', () => {
  const state = play(game.tutorialRoute);
  assert.equal(state.result, 'escaped');
  assert.equal(state.survived, 7);
  assert.deepEqual(state.stock, {water:6, food:4, wood:2, raft:24});
});

test('each die has one job, reassignment only changes the plan', () => {
  const state = game.newVoyage();
  const original = {...state.stock};
  game.assign(state, 0, 'wood');
  const first = game.forecast(state);
  game.assign(state, 0, 'wood');
  assert.deepEqual(game.forecast(state), first);
  game.assign(state, 0, 'water');
  assert.equal(game.forecast(state).wood, original.wood);
  assert.deepEqual(state.stock, original);
  assert.equal(game.assign(state, 3, 'wood'), false);
  assert.equal(game.endDay(state), false);
  game.assign(state, 1, 'wood');
  game.assign(state, 2, 'build');
  assert.ok(game.endDay(state));
  assert.equal(game.endDay(state), false);
  assert.equal(state.day, 2);
});

test('gathering happens before construction; building is limited by timber', () => {
  const moreWood = play([['build', 'wood', 'wood']]);
  assert.equal(moreWood.stock.raft, 4);
  const noWood = play([['build', 'build', 'build']]);
  assert.equal(noWood.stock.raft, 2);
  assert.equal(noWood.stock.wood, 0);
});

test('running out of water overrides a completed raft on the same day', () => {
  const state = play([...game.tutorialRoute.slice(0, 5), ['build', 'food', 'wood'], ['food', 'build', 'food']]);
  assert.equal(state.day, 7);
  assert.equal(state.stock.raft, 24);
  assert.equal(state.stock.water, 0);
  assert.equal(state.result, 'depleted');
  assert.equal(state.survived, 6);
  assert.equal(game.assign(state, 0, 'water'), false);
  assert.equal(game.endDay(state), false);
});

test('food depletion also ends the voyage and only completed days count', () => {
  const state = play(Array(3).fill(['water', 'wood', 'build']));
  assert.ok(state.stock.water > 0);
  assert.equal(state.stock.food, 0);
  assert.equal(state.result, 'depleted');
  assert.equal(state.survived, 2);
});

test('after seven surviving days an unfinished raft misses the tide', () => {
  const state = play(Array(7).fill(['water', 'food', 'wood']));
  assert.equal(state.result, 'stranded');
  assert.equal(state.survived, 7);
  assert.equal(state.day, 7);
});

test('replaying a seed restores the dice, weather, stores and day', () => {
  assert.deepEqual(game.newVoyage(3811), game.newVoyage(3811));
  assert.notDeepEqual(game.newVoyage(3811).chart, game.newVoyage(3812).chart);
  const chart = game.newVoyage(3811).chart;
  assert.equal(chart.length, 7);
  for (const day of chart) {
    assert.equal(day.dice.length, 3);
    assert.ok(day.dice.every(n => Number.isInteger(n) && n >= 1 && n <= 6));
    assert.ok(game.costs[day.weather]);
  }
});

test('all three skills change a hand without changing the original draw',()=>{
  const a=game.newVoyage();
  assert.deepEqual(game.hand(a,2),[4,5,6]);
  a.skill=2;
  assert.equal(game.inspect(a).raw.water,2);
  a.role='scout';
  assert.deepEqual(game.hand(a),[4,5,3]);
  assert.equal(game.inspect(a).raw.food,2);
  a.role='wright';
  assert.deepEqual(game.hand(a),[2,5,3]);
  assert.deepEqual(game.hand(a,1),[4,5,1]);
  assert.deepEqual(a.chart[0].dice,[4,5,1]);
});

test('camp can use fresh timber and food switch is free on later days',()=>{
  const s=game.newVoyage();
  s.tasks=['camp','wood','water'];
  const next=game.inspect(s);
  assert.equal(next.camp,true);
  assert.deepEqual(next.stock,{water:5,food:3,wood:4,raft:0});
  game.endDay(s);
  assert.equal(game.assign(s,0,'camp'),false);
  s.supply='food';
  assert.equal(game.forecast(s).food,2);
  assert.equal(game.forecast(s).water,3);
});

test('exact signal burns three timber instead of five, and camp comes first',()=>{
  const s=game.newVoyage();
  s.stock.wood=6;
  s.tasks=['camp','signal','food'];
  assert.equal(game.inspect(s).fires,1);
  assert.equal(game.inspect(s).stock.wood,0);
  s.tasks[2]='signal';
  const excess=game.inspect(s);
  assert.equal(excess.camp,true);
  assert.equal(excess.issue,'lowWood');
  assert.equal(excess.missing,2);
  assert.equal(excess.fires,0);
  s.stock.wood=8;
  game.endDay(s);
  assert.equal(s.fires,1);
  assert.equal(s.nextFire,3);
  assert.equal(game.assign(s,1,'signal'),false);
});
test('terrain changes one harvest total, not each die; chains change the next day',()=>{
  const a=game.newVoyage(93,'grove','skipper',false);
  a.tasks=['wood','wood','food'];
  assert.equal(game.inspect(a).gain.wood,11);
  assert.equal(game.conditions(a,4).food,4);
  assert.equal(game.conditions(a,5).water,1);
  assert.equal(game.conditions(a,6).wood,1);
  a.land='reef';
  assert.equal(game.inspect(a).gain.wood,8);
  assert.equal(game.inspect(a).gain.food,3);
  assert.equal(game.conditions(a,4).food,3);
});
test('five days to signal a ship, with save/replay and a day-five fallback',()=>{
  const s=game.newVoyage(3811,'grove','scout',false);
  const path=[
    [['wood','signal','camp'],1,'water'],
    [['wood','food','food'],1,'food'],
    [['food','wood','signal'],2,'food'],
    [['food','water','food'],0,'water'],
    [['signal','signal','signal'],null,'water']
  ];
  for(const [tasks,skill,supply] of path) {
    tasks.forEach((j,i)=>assert.ok(game.assign(s,i,j)));
    Object.assign(s,{skill,supply});
    assert.deepEqual(game.restore(game.save(s)),s);
    assert.ok(game.endDay(s));
  }
  assert.equal(s.result,'rescued');
  const snapshot=game.save(s);
  assert.deepEqual(game.restore(snapshot),s);
  const retry=game.restore(snapshot,4);
  assert.equal(retry.day,5);
  assert.equal(retry.fires,2);
  assert.equal(retry.result,null);
  assert.equal(game.restore({...snapshot,log:[...s.log,...s.log]}),null);
  assert.equal(game.restore({...snapshot,seed:-3}),null);
  assert.equal(game.restore({...snapshot,role:'unknown'}),null);
  snapshot.log[1].tasks[0]='signal';
  assert.equal(game.restore(snapshot),null);
});
test('all daily assignments on representative weather charts respect nonnegative inventory and preview parity',()=>{
  for(const land of game.lands)for(const role of game.roles)for(let d=1;d<=7;d++) {
    const base=game.newVoyage(3811,land,role,false);
    for(const a of game.jobs)for(const b of game.jobs)for(const c of game.jobs) {
      const s={...base,day:d,tasks:[a,b,c],log:[]};
      const f=game.inspect(s);
      assert.ok(Object.values(f.stock).every(x=>Number.isInteger(x)&&x>=0));
      assert.ok(game.endDay(s));
      assert.deepEqual(s.stock,f.stock);
      assert.equal(s.result,f.result);
      if(!s.stock.water||!s.stock.food)assert.equal(s.result,'depleted');
    }
  }
});

test('optimistic raft limit preserves tutorial wins but catches a route spent gathering',()=>{
  const s=game.newVoyage(), gather=game.newVoyage();
  for(const row of game.tutorialRoute){
    s.tasks=row.slice();
    assert.equal(game.raftLimit(s,game.inspect(s)),24);
    game.endDay(s);
    gather.tasks=['water','food','wood'];
    if(gather.day===6)assert.ok(game.raftLimit(gather,game.inspect(gather))<24);
    game.endDay(gather);
  }
});
