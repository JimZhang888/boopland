const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const Metro=require('./engine.js');
function advance(g,seconds){for(let i=0;i<seconds*20;i++){if(g.supply)g.chooseSupply('train');g.tick(.05);}}
function quiet(){const g=new Metro({seed:42});g.arrivalTimer=1e6;g.stationTimer=1e6;return g;}
function passengerCount(g){return g.score+g.stations.reduce((n,s)=>n+s.queue.length,0)+g.lines.reduce((n,l)=>n+l.trains.reduce((v,tr)=>v+tr.load.length,0),0);}
test('a passenger boards and reaches a matching destination',()=>{const g=quiet();g.setRoute(0,[0,1]);g.spawnPassenger(0,'triangle');advance(g,15);assert.equal(g.score,1);assert.equal(passengerCount(g),1);});
test('a passenger transfers between lines to a square station',()=>{const g=quiet();g.setRoute(0,[0,1]);g.setRoute(1,[1,3]);g.spawnPassenger(0,'square');advance(g,40);assert.equal(g.score,1);assert.equal(passengerCount(g),1);});
test('unserved lines do not attract passengers into a dead route',()=>{const g=quiet();g.setRoute(0,[0,1]);g.setRoute(1,[1,3]);g.assignTrain(1,-1);g.spawnPassenger(0,'square');advance(g,20);assert.equal(g.score,0);assert.equal(g.stations[0].queue.length,1);assert.equal(g.lines[0].trains[0].load.length,0);});
test('a train reverses at its terminal and takes passengers back',()=>{const g=quiet();g.setRoute(0,[0,1]);g.spawnPassenger(1,'circle');advance(g,20);assert.equal(g.score,1);});
test('redrawing, removing a train and clearing a line preserve every passenger',()=>{const g=quiet();g.setRoute(0,[0,1,3]);for(let i=0;i<6;i++)g.spawnPassenger(0,'square');advance(g,1);assert.equal(g.lines[0].trains[0].load.length,6);g.setRoute(0,[4,0,3]);assert.equal(passengerCount(g),6);advance(g,8);g.assignTrain(0,-1);assert.equal(passengerCount(g),6);g.assignTrain(0,1);advance(g,1);g.clearRoute(0);assert.equal(passengerCount(g),6);assert.equal(g.freeTrains,g.fleet);});
test('fleet limits and invalid routes cannot corrupt assignments',()=>{const g=quiet();assert.equal(g.setRoute(4,[0,1]),false);assert.equal(g.setRoute(0,[0,0]),false);assert.equal(g.setRoute(0,[0,100]),false);assert.equal(g.setRoute(0,[0]),false);g.setRoute(0,[0,1]);g.setRoute(1,[1,3]);g.setRoute(2,[0,4]);assert.equal(g.freeTrains,0);assert.equal(g.assignTrain(0,1),false);g.clearRoute(2);assert.equal(g.assignTrain(0,1),true);assert.equal(g.freeTrains,0);});
test('crowding ends service only after a sustained countdown; recovery reduces pressure',()=>{const g=quiet();for(let i=0;i<9;i++)g.spawnPassenger(0,'triangle');advance(g,10);assert.equal(g.gameOver,false);assert.ok(g.stations[0].pressure>9);g.setRoute(0,[0,1]);advance(g,2);assert.ok(g.stations[0].pressure<9);assert.equal(g.gameOver,false);const fail=quiet();for(let i=0;i<9;i++)fail.spawnPassenger(0,'triangle');advance(fail,19);assert.equal(fail.gameOver,true);assert.equal(fail.failedStation,0);});
test('calm mode survives crowding without deleting existing passengers',()=>{const g=new Metro({seed:3,calm:true});g.arrivalTimer=1e6;for(let i=0;i<12;i++)g.spawnPassenger(0,'triangle');advance(g,45);assert.equal(g.gameOver,false);assert.equal(passengerCount(g),12);});
test('weekly supplies freeze time and grant exactly the chosen resources',()=>{const g=quiet();for(let i=0;i<1202;i++)g.tick(.05);assert.equal(g.supply,true);const time=g.time;g.tick(1);assert.equal(g.time,time);assert.equal(g.chooseSupply('bad'),false);assert.equal(g.chooseSupply('line'),true);assert.equal(g.fleet,4);assert.equal(g.unlocked,4);assert.equal(g.chooseSupply('train'),false);g.supply=true;g.chooseSupply('carriage');assert.equal(g.capacity,8);assert.equal(g.fleet,5);g.supply=true;g.chooseSupply('train');assert.equal(g.fleet,7);});
test('long simulations grow stations, preserve riders, and respect capacity',()=>{const g=new Metro({seed:12,calm:true});g.setRoute(0,[0,1,3,4,2]);for(let i=0;i<12000;i++){if(g.supply)g.chooseSupply('carriage');g.tick(.05);if(i%440===0){g.setRoute(0,g.stations.map(s=>s.id));if(g.freeTrains&&g.lines[0].trains.length<5)g.assignTrain(0,1);}assert.equal(passengerCount(g),g.totalSpawned);for(const l of g.lines)for(const tr of l.trains)assert.ok(tr.load.length<=g.capacity);}assert.equal(g.stations.length,18);assert.ok(g.score>150);assert.ok(g.capacity>=20);assert.ok(g.freeTrains>=0);});
test('all fourteen dictionaries have complete keys and interpolation values',()=>{let catalog;vm.runInNewContext(fs.readFileSync(path.join(__dirname,'translations.js'),'utf8'),{BooplandI18n:{register:(scope,c)=>{assert.equal(scope,'metro');catalog=c;}}});assert.equal(Object.keys(catalog).length,14);for(const lang of Object.keys(catalog)){assert.deepEqual(Object.keys(catalog[lang]),Object.keys(catalog.en));for(const [key,text]of Object.entries(catalog[lang])){assert.ok(text.length>0);assert.deepEqual([...text.matchAll(/\{\w+\}/g)].map(x=>x[0]).sort(),[...catalog.en[key].matchAll(/\{\w+\}/g)].map(x=>x[0]).sort());}}});
test('lobby entry is unique and all referenced local resources exist',()=>{const root=path.join(__dirname,'../..');const context={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'gamelist.js'),'utf8'),context);const entries=context.window.GAME_LIST.filter(g=>g.path==='./games/paper-metro/index.html');assert.equal(entries.length,1);assert.equal(Object.keys(entries[0].locales).length,13);assert.ok(fs.existsSync(path.join(root,entries[0].cover)));for(const match of fs.readFileSync(path.join(__dirname,'index.html'),'utf8').matchAll(/(?:src|href)="(\.[^"]+)"/g))assert.ok(fs.existsSync(path.resolve(__dirname,match[1].split(/[?#]/)[0])),match[1]);});

test('route changes during a stop deliver matching riders once and preserve riders continuing onward', () => {
  for (const change of ['remove', 'clear', 'redraw']) {
    const game = quiet(), route = [0, 1, 3];
    game.setRoute(0, route);
    for (const station of [1, 3]) game.spawnPassenger(0, game.stations[station].type);
    const [arriving, continuing] = game.stations[0].queue;
    const train = game.lines[0].trains[0];
    for (let ticks = 0; ticks < 600 && train.index === 0; ticks++) game.tick(0.025);
    assert.equal(train.index, 1);
    assert.ok(train.dwell > 0 && train.load.includes(arriving) && train.load.includes(continuing));
    if (change === 'remove') game.assignTrain(0, -1);
    if (change === 'clear') game.clearRoute(0);
    if (change === 'redraw') game.setRoute(0, route);
    assert.equal(game.score, 1, change);
    assert.deepEqual(game.stations[1].queue, [continuing]);
    if (change === 'remove') game.assignTrain(0, 1);
    if (change === 'clear') game.setRoute(0, route);
    advance(game, 45);
    assert.equal(game.score, 2);
    assert.equal(passengerCount(game), 2);
  }
});

test('a draft can connect stranded riders or remove a transfer without mutating the city',()=>{
  const g=new Metro({seed:1});
  g.setRoute(0,[0,1]);
  g.stations[0].queue.push({id:11,type:'square'},{id:12,type:'triangle'});
  const old=JSON.stringify(g);
  assert.deepEqual(g.demand()[0],{station:0,gap:1,change:0,full:1});
  assert.deepEqual(g.demand(1,[1,3])[0],{station:0,gap:0,change:1,full:1});
  assert.deepEqual(g.demand(1,[0,3])[0],{station:0,gap:0,change:0,full:2});
  assert.equal(JSON.stringify(g),old);
  g.setRoute(1,[2,4]);g.setRoute(2,[1,4]);
  assert.equal(g.demand(0,[0,3])[0].gap,1);
});
