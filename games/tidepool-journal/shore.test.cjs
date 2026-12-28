'use strict';
/* Run with node --test shore.test.cjs. The shipped game uses plain browser scripts. */
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {runInNewContext} = require('node:vm');
const game = runInNewContext(readFileSync(join(__dirname, 'shore.js'), 'utf8') + ';Tidepool');

function collect(trip, spot) {
  const [species] = trip.flats[trip.zone].spots[spot];
  assert.equal(game.inspect(trip, spot), 'sign');
  assert.equal(game.gather(trip, game.species[species]), 'caught');
}
test('one harvest per hole and four finds per bucket', () => {
  const trip = game.newTrip();
  collect(trip, 0);
  assert.equal(game.inspect(trip, 0), 'empty');
  assert.equal(game.gather(trip, 'spade'), 'choose');
  for (const index of [3,1,2]) collect(trip, index);
  game.inspect(trip, 4);
  assert.equal(game.gather(trip, 'tongs'), 'full');
  assert.equal(trip.bucket.length, 4);
  assert.equal(trip.holes[0].length, 4);
  assert.equal(trip.left, 10);
});
test('return at the exact tide deadline banks all finds just once', () => {
  const trip = game.newTrip();
  game.move(trip, 2);
  for (const index of [3,0,1,2]) collect(trip, index);
  assert.equal(trip.left, game.flats[2].walk);
  const result = game.back(trip);
  assert.equal(result.type, 'landed');
  assert.equal(result.kept.length, 4);
  assert.equal(trip.left, 0);
  assert.equal(game.back(trip), result);
  assert.equal(game.gather(trip, 'net'), 'finished');
});
test('high tide on the beach and late departure both release the catch', () => {
  for (const lateDeparture of [false, true]) {
    const trip = game.newTrip();
    game.move(trip, 2);
    collect(trip, 0);
    game.inspect(trip, 1);
    const remaining = lateDeparture ? game.flats[2].walk - 1 : 0;
    while (trip.left > Math.max(7,remaining)) assert.equal(game.gather(trip, 'spade'), 'wrong');
    while (trip.left > remaining) game.wait(trip);
    if (lateDeparture) game.back(trip);
    assert.equal(trip.result.type, 'rescued');
    assert.equal(trip.result.kept.length, 0);
    assert.deepEqual([...trip.result.lost], ['hermit']);
  }
});
test('a lesson neither runs down the clock nor banks its specimen', () => {
  const trip = game.newTrip(true);
  assert.equal(game.inspect(trip, 1), 'teachSpot');
  game.inspect(trip, 0);
  for (let tryNumber = 0; tryNumber < 30; tryNumber++) game.gather(trip, 'net');
  assert.equal(trip.left, game.limit);
  collect(trip, 0);
  assert.equal(trip.tutorialStep, 2);
  assert.equal(game.back(trip).type, 'practised');
  assert.equal(trip.result.kept.length, 0);
});
test('the original six can reach shore, with separate holes on each flat', () => {
  const seen = new Set();
  for (let zone = 0; zone < game.flats.length; zone++) {
    const trip = game.newTrip();
    game.move(trip, zone);
    for (const index of zone===1?[2,0,1,3]:[3,0,1,2]) collect(trip, index);
    game.back(trip).kept.forEach(id => seen.add(id));
  }
  for (const id of ['razor','cockle','crab','shrimp','hermit','cuttle']) assert.ok(seen.has(id));
  const trip = game.newTrip();
  collect(trip, 0);
  game.move(trip, 1);
  collect(trip, 0);
  game.move(trip, 0);
  assert.equal(game.inspect(trip, 0), 'empty');
});



// A perfect bucket never needs a detour. Enumerate all ordered quartets,
// then play a witness for every commission on a remixed board.
function* quartets(ids, path=[]) {
  if (path.length === 4) yield path;
  else for (const id of ids) if (!path.includes(id)) yield* quartets(ids,[...path,id]);
}
test('each seasonal request has a perfect route and all 50 species reach shore',()=>{
  const seen=new Set();
  for (const [s,quests] of game.jobs.entries()) {
    const ids=game.calendar[s];
    assert.equal(new Set(ids).size,15);
    const routes=quests.map(()=>[]);
    for(const path of quartets(ids)) {
      const job=quests.findIndex(target=>target.every(id=>path.includes(id)));
      if(job<0) continue;
      let left=game.limit,z=0;
      if (!path.every(id=>{
        const {zone,from,to}=game.info(s,id);
        left-=2*Math.abs(z-zone);
        z=zone;
        left-=2;
        return left+2<=from && left+2>=to && left>=game.flats[z].walk;
      })) continue;
      quests.forEach((target,i)=>{if(target.every(id=>path.includes(id))) routes[i].push(path);});
    }
    for (const [j,paths] of routes.entries()) {
      assert.ok(paths.length, 'season '+s+' request '+j);
      const path=paths[0];
      let t=game.newTrip(false,true,()=>.341,s,j);
      for(const id of path) {
        const {zone}=game.info(s,id);
        game.move(t,zone);
        collect(t,t.flats[zone].spots.findIndex(p=>p[0]===id));
        const replay=game.restore(game.snapshot(t));
        assert.deepEqual(replay,t);
        t=replay;
      }
      const r=game.back(t);
      assert.equal(r.seal,2);
      assert.equal(r.type,'landed');
      r.kept.forEach(id=>seen.add(id));
      console.log(s,j,paths.length,path.join(' > '));
    }
  }
  assert.equal(seen.size,50);
  assert.equal(Object.keys(game.species).length,50);
});
test('too early and too late preserve both time and hole',()=>{
  const t=game.newTrip();
  game.inspect(t,4);
  assert.equal(game.gather(t,'tongs'),'early');
  assert.equal(t.left,18);
  for(let i=0;i<6;i++) game.wait(t);
  game.inspect(t,3);
  assert.equal(game.gather(t,'spade'),'late');
  assert.equal(t.left,6);
  collect(t,4);
  assert.equal(game.back(t).kept[0],'fiddler');
});
test('reject invalid resumes',()=>{
  const data=game.snapshot(game.newTrip());
  for (const item of [null,{}, {...data,season:4},{...data,job:6},{...data,selected:-1},
    {...data,order:data.order.slice().reverse()},{...data,log:['wait',9]},
    {...data,log:Array(9).fill('wait')},{...data,log:[[0,'spade'],[0,'spade']]}])
    assert.equal(game.restore(item),null);
});

test('all fourteen dictionaries include each sighting, tool, trace, observation and parameter',()=>{
  let words;
  runInNewContext(readFileSync(join(__dirname,'words.js'),'utf8'),{
    BooplandI18n:{register:(scope,data)=>{assert.equal(scope,'tidepool');words=data;}}
  });
  assert.deepEqual(Object.keys(words),['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it']);
  const tokens=s=>(s.match(/{\w+}/g)||[]).sort();
  for (const [lang,text] of Object.entries(words)) {
    assert.deepEqual(Object.keys(text).sort(),Object.keys(words.en).sort());
    for(const id of Object.keys(game.species)) {
      for(const key of [id,id+'Look',game.species[id],game.signs[id]]) assert.ok(text[key],lang+' '+key);
    }
    for(const key of Object.keys(words.en)) assert.deepEqual(tokens(text[key]),tokens(words.en[key]),lang+' '+key);
  }
  console.log('keys per language:',Object.keys(words.en).length);
});
