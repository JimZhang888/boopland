'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const E=require('./engine.js');
const {solveRoom,settle,jump,runUntil}=require('./replay.cjs');
const locales=require('./locales.js');
const tick=(s,n,input={})=>{for(let i=0;i<n;i++)E.step(s,input);};
function fixture(room=0){const s=E.create(0x19abc);s.room=room;s.visited=Array.from({length:room+1},(_,i)=>i);s.checkpoint={room,x:70,y:507};tick(s,2);return s;}

test('24 authored, connected rooms have distinct geometry and bounded content',()=>{
  assert.equal(E.ROOMS.length,24);
  assert.equal(new Set(E.ROOMS.map(r=>JSON.stringify([r.platforms,r.barriers,r.switches,r.walls]))).size,24);
  assert.equal(E.stats(E.create()).total,74);
  for(const r of E.ROOMS){assert.ok(r.seals.length>=2);assert.ok(r.route.length>=3);assert.ok(r.stamp.y>=E.R);for(const b of [...r.platforms,...r.walls,...r.barriers])assert.ok(b.w>0&&b.h>0&&b.x>=0&&b.x+b.w<=E.W);}
});
test('all fourteen dictionaries cover every static and dynamic key without Chinese fallback',()=>{
  assert.deepEqual(Object.keys(locales),['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it']);
  const keys=Object.keys(locales.en).sort();
  for(const [lang,d]of Object.entries(locales)){assert.deepEqual(Object.keys(d).sort(),keys);for(const [key,value]of Object.entries(d)){assert.equal(typeof value,'string');assert.ok(value.length>0);if(['en','fr','de','es','pt-BR','vi','tr','id','ru','it'].includes(lang))assert.ok(!/[\u3400-\u9fff]/.test(value),lang+'/'+key);}}
});
test('ground is stable for a full minute and input speed is bounded',()=>{
  const s=fixture();tick(s,7200);assert.equal(s.player.y,507);assert.equal(s.player.grounded,true);assert.equal(s.player.vy,0);assert.equal(s.deaths,0);
  tick(s,100,{move:1});assert.ok(s.player.vx<=200);assert.ok(s.player.x>100);
});
test('one grounded kernel at a time; no air placement; remote detonation',()=>{
  const s=fixture();assert.equal(E.place(s),true);assert.equal(E.place(s),false);E.detonate(s);assert.ok(s.player.vy < -750);assert.equal(E.place(s),false);assert.equal(E.detonate(s),false);
  tick(s,200);assert.ok(s.player.grounded);assert.equal(E.place(s),true);const bombX=s.bomb.x;tick(s,40,{move:1});assert.equal(s.bomb.x,bombX);assert.equal(E.detonate(s),true);assert.ok(s.player.vx>0);
});
test('Puff imparts an upward arc and allows an actual platform landing',()=>{
  const s=fixture();settle(s,100);jump(s,'pop',250,400);assert.equal(s.player.y,387);assert.ok(s.rooms[0].seals.includes('s0'));assert.equal(s.deaths,0);
});
test('ray intersection handles edges, parallel rays and intervening solid rectangles',()=>{
  const wall={x:100,y:50,w:20,h:100,id:'wall'};
  assert.equal(E.rayRect(0,100,200,100,wall),true);assert.equal(E.rayRect(0,20,200,20,wall),false);
  assert.equal(E.rayRect(110,0,110,200,wall),true);assert.equal(E.rayRect(90,0,90,200,wall),false);
  assert.equal(E.visible(0,100,200,100,[wall]),false);assert.equal(E.visible(0,100,200,100,[wall],'wall'),true);
});
test('solid book spine occludes an explosion impulse',()=>{
  const s=fixture(3);s.player.x=390;s.player.y=480;s.player.vx=0;s.player.vy=0;
  E.explode(s,{type:'pop',x:300,y:480,facing:1});assert.equal(s.player.vx,0);assert.equal(s.player.vy,0);
  E.explode(s,{type:'pop',x:380,y:495,facing:1});assert.ok(s.player.vx>0&&s.player.vy<0);
});
test('a tearing wall shields its far side for this wave, then opens for the next',()=>{
  const s=fixture(2);s.player.x=225;s.player.y=480;s.player.vx=0;s.player.vy=0;
  E.explode(s,{type:'pop',x:150,y:480,facing:1});assert.deepEqual(s.rooms[2].broken,['b0']);assert.equal(s.player.vx,0);
  E.explode(s,{type:'pop',x:150,y:480,facing:1});assert.ok(s.player.vx>600);
});
test('Puff cannot tear thick paper, Echo can; Gust cannot tear either paper',()=>{
  const s=fixture(12),b={x:120,y:480,facing:1};E.explode(s,{...b,type:'pop'});assert.deepEqual(s.rooms[12].broken,[]);E.explode(s,{...b,type:'gust'});assert.deepEqual(s.rooms[12].broken,[]);E.explode(s,{...b,type:'echo'});assert.deepEqual(s.rooms[12].broken,['b0']);
  const soft=fixture(2);E.explode(soft,{x:140,y:480,facing:1,type:'gust'});assert.deepEqual(soft.rooms[2].broken,[]);
});
test('Gust is directional and gives lateral momentum only inside its cone',()=>{
  const s=fixture(6);E.explode(s,{x:43,y:514,type:'gust',facing:1});assert.equal(s.player.vx,700);assert.equal(s.player.vy,-430);
  const back=fixture(6);E.explode(back,{x:97,y:514,type:'gust',facing:1});assert.equal(back.player.vx,0);assert.equal(back.player.vy,0);
  assert.equal(E.affected({x:0,y:0,type:'gust',facing:1},60,160,205),false);assert.equal(E.affected({x:0,y:0,type:'gust',facing:-1},-80,10,205),true);
});
test('only the matching wind activates a pinwheel, and obstacles still occlude it',()=>{
  const s=fixture(6);E.explode(s,{x:240,y:380,type:'pop',facing:1});assert.equal(s.rooms[6].switches.length,0);E.explode(s,{x:240,y:380,type:'echo',facing:1});assert.equal(s.rooms[6].switches.length,0);E.explode(s,{x:240,y:380,type:'gust',facing:1});assert.deepEqual(s.rooms[6].switches,['switch0']);
  // The platform between a source below and the fan above shields the fan.
  const blocked=fixture(6);E.explode(blocked,{x:190,y:475,type:'gust',facing:1});assert.equal(blocked.rooms[6].switches.length,0);
});
test('Echo pods relay beyond the original radius and do not loop forever',()=>{
  const s=fixture(14);const source={x:455,y:244,type:'echo',facing:1};assert.ok(Math.hypot(825-source.x,225-source.y)>E.TYPES.echo.radius);
  E.explode(s,source);assert.deepEqual(s.rooms[14].switches,['switch0']);assert.equal(s.rooms[14].pods.length,2);assert.equal(s.effects.length,3);
  E.explode(s,source);assert.equal(s.rooms[14].pods.length,2);assert.equal(s.effects.length,6);
});
test('locked types cannot be selected and type discovery follows visited rooms',()=>{
  const s=fixture();E.step(s,{type:'echo'});assert.equal(s.type,'pop');assert.deepEqual(E.unlocked(s),['pop']);assert.deepEqual(E.unlocked(fixture(6)),['pop','gust']);assert.deepEqual(E.unlocked(fixture(12)),['pop','gust','echo']);
});
test('doors reject missing petals and switches; a locked room cannot be map-warped',()=>{
  const s=fixture();assert.equal(E.enter(s,1),false);assert.equal(E.enter(s,23,true),false);assert.equal(E.enter(s,24),false);assert.equal(E.enter(s,-1),false);
  tick(s,800,{move:1});assert.equal(s.room,0);assert.ok(s.player.x<=853.001);assert.equal(s.won,false);
});
test('falling and manual reset return to the reached flag and preserve discoveries',()=>{
  const s=fixture();settle(s,100);jump(s,'pop',250,400);jump(s,'pop',465,280);assert.deepEqual(s.checkpoint,{room:0,x:465,y:267});const collected=[...s.rooms[0].seals];
  E.step(s,{place:true});assert.ok(s.bomb);s.player.y=700;E.step(s);assert.equal(s.deaths,1);assert.equal(s.player.x,465);assert.equal(s.player.y,267);assert.equal(s.bomb,null);assert.deepEqual(s.rooms[0].seals,collected);
  tick(s,2);E.step(s,{place:true});E.step(s,{reset:true});assert.equal(s.deaths,1);assert.equal(s.bomb,null);assert.deepEqual(s.rooms[0].seals,collected);
});
test('pause freezes all simulation state and resume does not consume missed time',()=>{
  const s=fixture();E.step(s,{place:true});s.active=false;const before=JSON.stringify(s);tick(s,999,{blast:true,move:1});assert.equal(JSON.stringify(s),before);s.active=true;E.step(s,{blast:true});assert.equal(s.frames,3+1);assert.equal(s.bomb,null);
});
test('fixed-step contract rejects variable dt',()=>{assert.throws(()=>E.step(E.create(),{},.1),RangeError);});
test('high-speed collision cannot tunnel through a solid spine or the floor',()=>{
  const s=fixture(3);s.player.x=300;s.player.y=400;s.player.vx=830;s.player.vy=0;tick(s,15);assert.ok(s.player.x<=317.001);
  s.player.x=80;s.player.y=480;s.player.vx=0;s.player.vy=900;tick(s,30);assert.equal(s.player.y,507);assert.equal(s.player.vy,0);
});
test('seeded repeated stress inputs remain finite and bounded for 100,000 ticks',()=>{
  const s=fixture(17),rnd=E.seeded(19002026);for(let i=0;i<100000;i++){E.step(s,{move:rnd()<.5?-1:1,place:i%91===0,blast:i%91===7,type:['pop','gust','echo'][Math.floor(rnd()*3)],reset:i%2300===0});assert.ok(Number.isFinite(s.player.x)&&Number.isFinite(s.player.y)&&Number.isFinite(s.player.vx)&&Number.isFinite(s.player.vy));assert.ok(s.player.x>=E.R&&s.player.x<=E.W-E.R);assert.ok(Math.abs(s.player.vy)<=900);}assert.equal(s.won,false);
});
test('every room is solved through actual input; every optional stamp is reachable',async t=>{
  const s=E.create(190024);for(let id=0;id<24;id++){await t.test('room '+(id+1),()=>{assert.equal(s.room,id);const before=s.frames;const result=solveRoom(s,true);assert.equal(result.room,id);assert.ok(s.frames>before);assert.equal(s.rooms[id].cleared,true);assert.equal(s.rooms[id].stamp,true);assert.equal(s.deaths,0);});}
  assert.equal(s.won,true);assert.equal(E.stats(s).seals,74);assert.equal(E.stats(s).stamps,24);assert.equal(E.stats(s).cleared,24);
  const frames=s.frames;tick(s,300,{move:1,place:true,blast:true});assert.equal(s.frames,frames);assert.equal(s.won,true);
});
test('full journey is reproducible with the same inputs and seed',()=>{
  const a=E.create(77),b=E.create(77);for(let i=0;i<24;i++){solveRoom(a);solveRoom(b);}assert.equal(E.save(a),E.save(b));assert.equal(a.won,true);
  const fresh=E.create(77);assert.equal(fresh.room,0);assert.equal(fresh.won,false);assert.equal(fresh.blasts,0);assert.equal(E.stats(fresh).seals,0);assert.equal(E.stats(fresh).stamps,0);
});
test('round-trip save resumes at a flag and supports continued full victory',()=>{
  let s=E.create(2026);for(let i=0;i<24;i++){solveRoom(s);const saved=E.save(s),loaded=E.load(saved);assert.equal(loaded.recovered,false,'round trip after room '+i);assert.equal(loaded.state.seed,2026);assert.equal(loaded.state.room,s.room);assert.deepEqual(loaded.state.rooms,s.rooms);s=loaded.state;}
  assert.equal(s.won,true);assert.equal(E.stats(s).cleared,24);
  assert.equal(E.enter(s,0,true),true);assert.equal(s.won,false);E.resetRoom(s);assert.equal(E.load(E.save(s)).recovered,false);assert.equal(E.stats(s).cleared,24);
});
test('checkpoint save drops an airborne bomb safely and retains earned collectibles',()=>{
  const s=E.create(91);tick(s,2);settle(s,100);jump(s,'pop',250,400);jump(s,'pop',465,280);E.step(s,{place:true});E.step(s,{blast:true});const out=E.load(E.save(s));assert.equal(out.recovered,false);assert.equal(out.state.player.x,465);assert.equal(out.state.player.y,267);assert.equal(out.state.bomb,null);assert.equal(out.state.player.vx,0);assert.equal(out.state.rooms[0].seals.length,2);
});
test('malformed, oversized and semantically corrupt saves safely start fresh',()=>{
  const bad=[null,'','{','null','[]','x'.repeat(60001),JSON.stringify({v:99})];
  const corrupt=fn=>{const d=JSON.parse(E.save(E.create()));fn(d);bad.push(JSON.stringify(d));};
  corrupt(d=>d.room=999);corrupt(d=>d.seed=-1);corrupt(d=>d.visited=[0,23]);corrupt(d=>d.visited=[0,0]);corrupt(d=>d.checkpoint.x=Infinity);corrupt(d=>d.checkpoint.room=1);corrupt(d=>d.rooms[0].seals=['fake']);corrupt(d=>d.rooms[0].seals=['s0','s0']);corrupt(d=>d.rooms[0].cleared=true);corrupt(d=>d.rooms[1].stamp=true);corrupt(d=>d.won=true);corrupt(d=>d.frames=-1);corrupt(d=>d.deaths='NaN');
  for(const raw of bad){const l=E.load(raw);assert.equal(l.recovered,true);assert.equal(l.state.room,0);assert.equal(l.state.won,false);assert.equal(E.stats(l.state).seals,0);}
});

test('expert rooms require the stamp, grant one air placement and can all be cleared',()=>{
  try {
    E.ROOMS.forEach(r=>{r.expert=true;});
    const leap=E.create();
    runUntil(leap,{},()=>leap.player.grounded);
    E.step(leap,{place:true}); E.step(leap,{blast:true});
    runUntil(leap,{},()=>!leap.cooldown);
    assert.ok(!leap.player.grounded && E.place(leap));
    assert.ok(!E.canPlace(leap));
    const s=E.create();
    for(let i=0;i<24;i++)solveRoom(s,true);
    assert.ok(s.won && E.stats(s).stamps===24);
    assert.equal(E.load(E.save(s)).recovered,false);
  } finally { E.ROOMS.forEach(r=>{delete r.expert;}); }
});
