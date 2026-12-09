const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),path=require('path');
const root=path.resolve(__dirname,'../..');
function load(slug,file,expression){const c={window:{},module:{exports:{}},console};vm.createContext(c);vm.runInContext(fs.readFileSync(path.join(root,'games',slug,file),'utf8'),c);return vm.runInContext(expression,c);}
test('ferry: hints from every reachable shore lead legally to completion',()=>{
 const E=require('../../games/last-ferry/puzzles.js');
 for(const l of E.levels){const queue=[{east:0,eastbound:true}],seen=new Set();
  for(let i=0;i<queue.length;i++){const s=queue[i],key=s.east*2+Number(s.eastbound);if(seen.has(key))continue;seen.add(key);
   const route=E.shortest(l,s);if(route){let state=s;for(const group of route){const n=E.inspect(l,state,group);assert.ok(!n.error);state=n;}assert.equal(state.east,l.all);}
   const bank=E.dock(l,s);for(let group=bank;group;group=(group-1)&bank){const n=E.inspect(l,s,group);if(!n.error)queue.push(n);}
  }
 }
});
test('post: incremental clues finish every letter and repair an impossible prefix',()=>{
 const E=load('post-office-99','routes.js','window.PostRoutes');
 for(const l of E.levels){let stamps=[];for(let i=0;i<l.steps;i++){const h=E.hint(l,stamps);assert.ok(h);stamps[h.index]=h.token;}assert.ok(E.inspect(l,stamps).ok);assert.equal(E.hint(l,stamps),null);
 const h=E.hint(l,['invalid']);assert.equal(h.index,0);assert.ok(E.inspect(l,[h.token]).reason==='incomplete');}
});
test('clock: nearest assembly hints solve wrong parts, including removing surplus gears',()=>{
 const E=load('clockmakers-bench','mechanism.js','window.ClockBench');
 for(const order of E.orders){const fit=order.nodes.map(n=>n.fixed?n.initial.slice():n.choices.at(-1).slice());
  for(let i=0;i<=order.nodes.length;i++){if(E.inspect(order,fit).result==='ok')break;const h=E.hint(order,fit);assert.ok(h);assert.ok(!order.nodes[h.index].fixed);fit[h.index]=h.part;}
  assert.equal(E.inspect(order,fit).result,'ok');assert.equal(E.hint(order,fit),null);}
});
test('fences: hints only fill empty edges, preserve marks, and stop at a contradiction',()=>{
 const E=require('../../games/pencil-fences/puzzle.js'),maps=require('../../games/pencil-fences/maps.js');
 for(const map of maps){const b=E.build(map.clues),marks=Array(b.edges.length).fill(0);
  for(let i=0;i<marks.length;i++){const before=marks.slice(),h=E.hint(b,marks);assert.deepEqual(marks,before);if(!h)break;assert.equal(marks[h.id],0);marks[h.id]=h.value;assert.equal(E.inspect(b,marks).issues.size,0);}
 }
 const b=E.build(['0']);assert.equal(E.hint(b,[1,0,0,0]),null);
});
test('flight: timed chains expire, bombs cannot multiply points, and damage resets the chain',()=>{
 const {Flight}=require('../../games/paper-flight/engine.js'),f=new Flight();const enemy=()=>({x:100,y:80,r:12,value:10,type:'dart'});
 f.reset();for(let i=0;i<5;i++)f.destroy(enemy());assert.equal(f.score,60);assert.equal(f.combo,5);
 f.comboTime=.001;f.step(.01,{});f.destroy(enemy());assert.equal(f.combo,1);assert.equal(f.score,70);
 f.combo=20;f.comboTime=2;f.enemies=[enemy(),enemy()];const before=f.score;f.erase();assert.equal(f.score-before,20);
 f.player.invincible=0;f.hit();assert.equal(f.combo,0);
});
test('parking: trajectory follows reverse steering, stops at collision and leaves the car intact',()=>{
 const E=require('../../games/old-driver/engine.js');const level=E.levels[0],car={...level.start,steer:.3,lastDirection:1},before={...car};
 const forward=E.trajectory(car,level,1),reverse=E.trajectory(car,level,-1);assert.ok(forward.at(-1).x>car.x);assert.ok(reverse.at(-1).x<car.x);assert.deepEqual(car,before);
 const near={x:750,y:300,angle:0,steer:0};const hit=E.trajectory(near,level,1);assert.ok(hit.at(-1).blocked);assert.ok(hit.length<29);
});
test('elevator: recommendation is legal, respects full cars and does not mutate the queue',()=>{
 const {Shift}=load('elevator-dispatch','dispatch.js','window.ElevatorDispatch');
 const s=new Shift(0),before=JSON.stringify(s);assert.equal(s.recommend(),1);assert.equal(JSON.stringify(s),before);
 s.riders=Array.from({length:4},()=>({to:5}));assert.equal(s.recommend(),5);s.pending=[5];assert.equal(s.recommend(),null);
 s.done=true;assert.equal(s.recommend(),null);
});
test('reverse: each four-question category bag covers all four symbols',()=>{
 const E=require('../../games/reverse-command/engine.js');for(const mode of ['direction','color']){const g=E.newGame(mode);let previous;
 for(let round=0;round<50;round++){const ids=[];for(let i=0;i<4;i++){const q=E.nextQuestion(g);assert.notEqual(q.id,previous);previous=q.id;ids.push(q.id);}assert.equal(new Set(ids).size,4);}}
});
test('auction: opponent profiles vary while money is conserved for a complete auction',()=>{
 const E=load('attic-auction','auction.js','Auction');const outcomes=new Set();
 for(let n=0;n<5;n++){const s=E.fresh(()=>n/5);for(let round=0;round<6;round++){E.start(s);let guard=100;while(s.phase==='bid'&&guard--){if(s.turn===0)E.act(s,0,'pass');else E.computer(s);}assert.ok(guard>0);E.next(s);}
  outcomes.add(JSON.stringify(s.sales.map(x=>x.price)));assert.equal(s.funds.reduce((a,b)=>a+b,0)+s.sales.reduce((a,b)=>a+b.price,0),300);}
 assert.ok(outcomes.size>1);
});
test('parcel: late correct deliveries reward risk without reviving an ended shift',()=>{
 const {SortingGame}=load('parcel-sorter','game.js','window.ParcelGame');const g=new SortingGame(()=>0);g.start();g.parcels=[];g.selected=null;g.spawn(.8);g.sort(0);assert.equal(g.score,15);
 const before=g.remaining;g.tick(100);assert.ok(before-g.remaining<=.101);g.finish('time');const score=g.score;assert.equal(g.sort(0),false);assert.equal(g.score,score);
});
test('juggling: 75ms anticipation is allowed; earlier, wrong-hand and duplicate catches are not',()=>{
 const Act=require('../../games/paper-juggler/engine.js'),a=new Act(),b=a.balls[0];b.age=b.duration-.076;assert.equal(a.catch(0),null);b.age=b.duration-.074;assert.equal(a.catch(1),null);assert.equal(a.catch(0),0);assert.equal(a.catch(0),null);assert.equal(a.catches,1);
});
test('fishing: streaks shorten waits with a lower bound and seen fish reset per trip',()=>{
 const {Game}=require('../../games/one-cast/engine.js'),g=new Game(()=>.5);g.cast();const first=g.wait;g.streak=20;g.cast();assert.ok(g.wait<first);assert.ok(g.wait>=first*.55);g.seen.minnow=1;g.reset();assert.deepEqual(g.seen,{});
});
test('stack: narrow surfaces slow down while wide surfaces retain normal difficulty',()=>{
 const E=require('../../games/paper-stack/engine.js'),wide=E.createGame(),thin=E.createGame();thin.blocks[0].w=12;E.spawn(wide);E.spawn(thin);const a=wide.active.x,b=thin.active.x;E.advance(wide,.1);E.advance(thin,.1);assert.ok(thin.active.x-b<wide.active.x-a);assert.ok(thin.active.x>b);
});
test('tidepool: remixed burrows preserve ecology and the correct tool always matches the displayed species',()=>{
 const E=load('tidepool-journal','shore.js','Tidepool');let different=false;
 for(let n=0;n<30;n++){const trip=E.newTrip(false,true);for(let z=0;z<3;z++){const ids=trip.flats[z].spots.map(p=>p[0]);assert.equal(ids.slice().sort().join(),E.flats[z].spots.map(p=>p[0]).sort().join());different||=ids.join()!==E.flats[z].spots.map(p=>p[0]).join();}
  const id=trip.flats[0].spots[0][0];E.inspect(trip,0);assert.equal(E.gather(trip,E.species[id]),'caught');assert.equal(trip.bucket[0],id);}
 assert.ok(different);
});
test('woodland: repeat outings vary locations while keeping birds within the camera field',()=>{
 const E=require('../../games/woodland-shutter/field.js'),initial=E.birds.map(b=>[b.x,b.y]);E.outing(()=>.9,true);assert.ok(E.birds.some((b,i)=>b.x!==initial[i][0]));for(const b of E.birds)assert.ok(b.x>.1&&b.x<.95&&b.y>.2&&b.y<.9);E.outing(()=>.5);assert.deepEqual(E.birds.map(b=>[b.x,b.y]),initial);
});
