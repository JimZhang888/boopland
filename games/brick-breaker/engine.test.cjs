'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('./engine.js');
const messages = require('./translations.js');

function brick(x = 300, y = 200, hp = 1, w = 80, h = 20) { return { id:1, x,y,w,h,hp,maxHp:hp,row:0 }; }
function sandbox(level = 1) {
  const s = E.create({seed:12937,level}); E.launch(s);
  s.bricks = [brick(40,40,100,40,20)]; s.powers=[]; s.events=[]; return s;
}
function ball(s,x,y,vx,vy,id=100) { return {id,x,y,vx,vy}; }
function near(a,b,eps=1e-6) { assert.ok(Math.abs(a-b)<eps, `${a} ≈ ${b}`); }

test('24 legal stages, patterned layouts and increasing endurance', () => {
  const signatures = new Set(); let early=0, late=0;
  for(let level=1;level<=24;level++) {
    const s=E.create({level}); assert.equal(s.level,level); assert.ok(s.bricks.length>=20);
    for(const b of s.bricks) { assert.ok(b.hp>=1 && b.hp<=4); assert.ok(b.x>=0 && b.x+b.w<=s.width); assert.ok(b.y+b.h<s.paddle.y-80); }
    const hp=s.bricks.reduce((n,b)=>n+b.hp,0); if(level<=6) early+=hp; if(level>18) late+=hp;
    signatures.add(JSON.stringify(s.bricks.map(b=>[b.x,b.y,b.hp])));
  }
  assert.ok(late>early*1.8); assert.ok(signatures.size>=18);
});
test('serve only once and initial velocity points upward',()=>{
  const s=E.create(); assert.equal(E.launch(s),true); const v={...s.balls[0]};
  assert.ok(v.vy<0); assert.ok(Math.abs(v.vx)>10); assert.equal(E.launch(s),false); assert.deepEqual(s.balls[0],v);
});
test('continuous collision catches a thin brick crossed at 20,000 units/s',()=>{
  const s=sandbox(); s.bricks=[brick(300,400,2,100,10)]; s.balls=[ball(s,350,600,0,-20000)];
  E.advance(s,.015); assert.equal(s.bricks[0].hp,1); assert.ok(s.balls[0].vy>0); assert.ok(s.balls[0].y>417);
});
test('continuous paddle collision catches a ball that crosses the whole paddle in one frame',()=>{
  const s=sandbox(); s.balls=[ball(s,s.paddle.x,s.paddle.y-100,0,10000)];
  E.advance(s,.02); assert.equal(s.lives,5); assert.ok(s.balls[0].vy<0); assert.ok(s.balls[0].y<s.paddle.y);
});
test('high-speed horizontal wall reflections preserve speed and stay in bounds',()=>{
  const s=sandbox(); s.balls=[ball(s,360,420,20000,0)];
  E.advance(s,.1); assert.equal(s.balls.length,1); assert.ok(s.balls[0].x>=7&&s.balls[0].x<=713); near(Math.abs(s.balls[0].vx),20000);
});
test('flat brick impact obeys independent mirror reflection',()=>{
  const s=sandbox(); s.bricks=[brick(200,300,4,300,20)]; s.balls=[ball(s,310,270,120,400)];
  E.advance(s,.1); assert.equal(s.bricks[0].hp,3); near(s.balls[0].vx,120); near(s.balls[0].vy,-400);
});
test('round corner hit is not mistaken for a square expanded corner',()=>{
  const b={x:92,y:92,vx:20,vy:20}; const rect={x:100,y:100,w:40,h:20};
  const hit=E.sweepCircle(b,rect,7,1); assert.ok(hit); near(hit.t,(8-7/Math.sqrt(2))/20);
  near(hit.nx,-1/Math.sqrt(2)); near(hit.ny,-1/Math.sqrt(2));
});
test('a tangential near-miss outside a rounded brick corner remains a miss',()=>{
  const hit=E.sweepCircle({x:93,y:90,vx:0,vy:2},{x:100,y:100,w:40,h:20},7,2);
  assert.equal(hit,null);
});
test('adjacent bricks sharing a contact plane do not reflect the ball twice',()=>{
  const s=sandbox(); s.bricks=[brick(250,300,2,50,20),{...brick(300,300,2,50,20),id:2}]; s.balls=[ball(s,300,350,0,-400)];
  E.advance(s,.1); assert.equal(s.bricks[0].hp,1); assert.equal(s.bricks[1].hp,1); assert.ok(s.balls[0].vy>0);
});
test('paddle center and edges produce controllable mirrored outgoing angles',()=>{
  const results=[];
  for(const offset of [-.8,0,.8]) { const s=sandbox(); s.balls=[ball(s,s.paddle.x+offset*s.paddle.w/2,s.paddle.y-15,0,300)]; E.advance(s,.04); results.push(s.balls[0]); }
  assert.ok(results[0].vx<0 && results[2].vx>0); near(Math.abs(results[0].vx),results[2].vx);
  assert.ok(Math.abs(results[1].vx)<Math.abs(results[2].vx));
  for(const b of results) { assert.ok(b.vy<0); assert.ok(Math.abs(b.vy)/Math.hypot(b.vx,b.vy)>.35); assert.ok(Math.abs(b.vx)>0); }
});
test('wall-edge paddle bounce escapes instead of being trapped',()=>{
  const s=sandbox(); E.setPaddle(s,0); s.balls=[ball(s,7,s.paddle.y-10,0,600)];
  for(let i=0;i<120;i++) E.advance(s,1/120);
  assert.equal(s.lives,5); assert.ok(s.balls[0].x>25); assert.ok(s.balls[0].y<s.paddle.y-80);
});
test('ball at a wall moving inward never bounces back outward',()=>{
  const s=sandbox(); s.balls=[ball(s,7,500,100,-100)]; E.advance(s,.1); near(s.balls[0].x,17); assert.ok(s.balls[0].vx>0);
});
test('five simultaneous falls cost exactly one life, even after repeated updates',()=>{
  const s=sandbox(); s.balls=Array.from({length:5},(_,i)=>ball(s,100+i*20,s.height+6,0,300,i));
  E.advance(s,.05); assert.equal(s.lives,4); assert.equal(s.status,'ready'); assert.equal(s.balls.length,1);
  for(let i=0;i<100;i++) E.advance(s,.1); assert.equal(s.lives,4);
});
test('a surviving second ball protects the life count',()=>{
  const s=sandbox(); s.balls=[ball(s,10,906,0,200),ball(s,400,500,10,-200,101)]; E.advance(s,.02);
  assert.equal(s.lives,5); assert.equal(s.balls.length,1); assert.equal(s.status,'playing');
});
test('all balls lost at the final life produces one stable failure',()=>{
  const s=sandbox(); s.lives=1; s.balls=[ball(s,10,906,0,300)]; E.advance(s,.02);
  assert.equal(s.lives,0); assert.equal(s.status,'lost'); const score=s.score;
  E.advance(s,.1); assert.equal(s.lives,0); assert.equal(s.score,score); assert.equal(E.launch(s),false);
});
test('last brick clear takes precedence over another ball draining in the same update',()=>{
  const s=sandbox(); s.bricks=[brick(300,300)]; s.balls=[ball(s,340,340,0,-400),ball(s,10,906,0,300,101)];
  E.advance(s,.1); assert.equal(s.status,'cleared'); assert.equal(s.lives,5); assert.equal(s.unlocked,2);
});
test('two balls hitting the final brick award destruction and completion once',()=>{
  const s=sandbox(); s.bricks=[brick(300,300)]; s.balls=[ball(s,330,340,0,-400),ball(s,350,340,0,-400,101)];
  E.advance(s,.1); assert.equal(s.destroyed,1); assert.equal(s.hits,1); assert.equal(s.events.filter(e=>e.type==='cleared').length,1);
  const score=s.score; E.advance(s,.1); assert.equal(s.score,score);
});
test('level 24 clear is victory, never a level 25',()=>{
  const s=sandbox(24); s.bricks=[brick(300,300)]; s.balls=[ball(s,330,340,0,-400)]; E.advance(s,.1);
  assert.equal(s.status,'won'); assert.equal(E.nextLevel(s),false); assert.equal(s.level,24); assert.equal(s.unlocked,24);
});
test('next level resets effects and balls, preserves score and adds chapter life',()=>{
  const s=sandbox(6); s.status='cleared'; s.lives=2; s.score=1000; s.effects.wide=14;
  assert.equal(E.nextLevel(s),true); assert.equal(s.level,7); assert.equal(s.status,'ready'); assert.equal(s.lives,3);
  assert.equal(s.score,1000); assert.equal(s.effects.wide,0); assert.equal(s.balls.length,1); assert.equal(E.nextLevel(s),false);
});
test('multiball spreads both ways and is capped at five',()=>{
  const s=sandbox(); s.balls=[ball(s,360,600,0,-300)]; E.collect(s,'multi');
  assert.equal(s.balls.length,3); assert.ok(s.balls[1].vx<0 && s.balls[2].vx>0);
  E.collect(s,'multi'); E.collect(s,'multi'); assert.equal(s.balls.length,5); assert.equal(new Set(s.balls.map(b=>b.id)).size,5);
});
test('timed powers refresh, expire and restore normal dimensions and speed',()=>{
  const s=sandbox(); E.collect(s,'wide'); E.collect(s,'slow'); const speed=Math.hypot(s.balls[0].vx,s.balls[0].vy);
  assert.equal(s.paddle.w,170); E.advance(s,.1); E.collect(s,'wide'); assert.equal(s.effects.wide,18);
  s.effects.slow=.01; s.effects.wide=.01; E.advance(s,.02); assert.equal(s.paddle.w,112); assert.ok(Math.hypot(s.balls[0].vx,s.balls[0].vy)>speed);
});
test('falling power crossing paddle is caught and only once',()=>{
  const s=sandbox(); s.powers=[{id:99,type:'multi',x:s.paddle.x,y:s.paddle.y-13}]; E.advance(s,.1);
  assert.equal(s.balls.length,3); assert.equal(s.powers.length,0); E.advance(s,.01); assert.equal(s.balls.length,3);
});
test('pause freezes ball positions, elapsed time and power timers',()=>{
  const s=sandbox(); E.collect(s,'wide'); E.pause(s); const before=JSON.stringify({balls:s.balls,elapsed:s.elapsed,effects:s.effects});
  E.advance(s,.1); E.tick(s,100000); assert.equal(JSON.stringify({balls:s.balls,elapsed:s.elapsed,effects:s.effects}),before);
  assert.equal(s.status,'paused'); E.resume(s); assert.equal(s.status,'playing');
});
test('resume clock discards pause interval and clock jumps',()=>{
  const s=sandbox(); E.tick(s,0); E.tick(s,16); near(s.elapsed,.016);
  E.pause(s); E.resume(s); E.tick(s,100000); near(s.elapsed,.016); E.tick(s,100016); near(s.elapsed,.032);
  E.tick(s,500000); near(s.elapsed,.032); E.tick(s,10); near(s.elapsed,.032);
});
test('paused ready mode resumes ready without launching',()=>{
  const s=E.create(); E.pause(s); E.resume(s); assert.equal(s.status,'ready'); near(s.balls[0].vy,0);
});
test('restart clears clock, lives, current score, balls and effects while keeping records',()=>{
  const s=sandbox(12); s.score=5000; s.lives=1; E.collect(s,'multi'); E.collect(s,'wide'); E.tick(s,999); E.pause(s);
  E.restart(s); assert.equal(s.status,'ready'); assert.equal(s.level,1); assert.equal(s.score,0); assert.equal(s.lives,5); assert.equal(s.elapsed,0);
  assert.equal(s.best,5000); assert.equal(s.unlocked,12); assert.equal(s.balls.length,1); assert.equal(s.lastTime,null); assert.equal(s.effects.wide,0);
  E.launch(s); E.tick(s,1000000); assert.equal(s.elapsed,0);
});
test('retry restores the level checkpoint and refreshes lives, not partial-level score',()=>{
  const s=E.create({level:7}); s.checkpoint={level:7,score:1200,lives:2,elapsed:34}; s.score=1500; s.elapsed=60; s.status='lost'; s.lives=0;
  assert.equal(E.retry(s),true); assert.equal(s.level,7); assert.equal(s.score,1200); assert.equal(s.elapsed,34); assert.equal(s.lives,5); assert.equal(s.status,'ready'); assert.equal(E.retry(s),false);
});
test('serialization resumes cleared next level even before the next button',()=>{
  const s=sandbox(6); s.status='cleared'; s.unlocked=7; s.score=600; s.elapsed=100; s.lives=2;
  const restored=E.restore(JSON.stringify(E.save(s))); assert.ok(restored); assert.equal(restored.level,7); assert.equal(restored.lives,3); assert.equal(restored.score,600); assert.equal(restored.status,'ready');
});
test('corrupt and malicious checkpoints fall back cleanly',()=>{
  for(const data of [null,'{',{},'null','[]',{version:999},JSON.stringify({...E.save(E.create()),checkpoint:{level:900}})]) assert.equal(E.restore(data),null);
  for(const [key,value] of [['level',0],['lives',-1],['score',Infinity],['elapsed',-20]]) { const save=E.save(E.create()); save.checkpoint[key]=value; assert.equal(E.restore(save),null); }
});
test('resize keeps progress and ready ball attached across portrait and landscape',()=>{
  const s=E.create({level:16}); s.bricks[0].hp=0; s.score=99; E.resize(s,430);
  assert.equal(s.score,99); assert.equal(s.bricks[0].hp,0); near(s.balls[0].y,s.paddle.y-s.radius-.1);
  E.pause(s); E.resize(s,1040); E.resume(s); near(s.balls[0].y,s.paddle.y-s.radius-.1); assert.equal(s.level,16);
});
test('resizing near an approaching paddle does not embed the ball or lose a life',()=>{
  const s=sandbox(); s.balls=[ball(s,s.paddle.x,s.paddle.y-8,0,300)];
  E.resize(s,430); E.advance(s,.05);
  assert.ok(s.balls[0].vy<0,'ball must still hit the paddle after changing orientation'); assert.equal(s.lives,5);
});
test('shrinking the field preserves a ball’s separation from brick faces',()=>{
  const s=sandbox(); s.bricks=[brick(300,300,3)]; s.balls=[ball(s,340,327.1,0,-300)];
  E.resize(s,430);
  assert.ok(s.balls[0].y>=s.bricks[0].y+s.bricks[0].h+s.radius);
  E.advance(s,.02); assert.equal(s.bricks[0].hp,2); assert.ok(s.balls[0].vy>0);
});
test('negative and invalid elapsed values never mutate gameplay',()=>{
  const s=sandbox(); const before=JSON.stringify(s.balls);
  for(const dt of [-1,NaN,Infinity,0]) E.advance(s,dt); assert.equal(JSON.stringify(s.balls),before); assert.equal(s.elapsed,0);
});
test('fourteen dictionaries have identical keys and placeholder contracts',()=>{
  assert.deepEqual(Object.keys(messages).sort(),['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it'].sort());
  const reference=messages.en;
  for(const [locale,dict] of Object.entries(messages)) {
    assert.deepEqual(Object.keys(dict).sort(),Object.keys(reference).sort(),locale);
    for(const [key,value] of Object.entries(dict)) { assert.ok(typeof value==='string'&&value.length>0,`${locale}.${key}`); assert.deepEqual((value.match(/\{\w+\}/g)||[]).sort(),(reference[key].match(/\{\w+\}/g)||[]).sort(),`${locale}.${key}`); }
  }
});
test('seeded 800-case independent wall oracle detects tunneling and wrong reflection parity',()=>{
  let seed=0x431321; const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
  for(let i=0;i<800;i++) {
    const s=sandbox(); const x=8+rnd()*704, vx=(rnd()-.5)*60000, dt=.005+rnd()*.095;
    s.balls=[ball(s,x,500,vx,0)]; const span=706, raw=x-7+vx*dt, period=span*2;
    const folded=((raw%period)+period)%period; const expected=7+(folded<=span?folded:period-folded);
    const expectedSign=Math.sign(vx)*(folded<span?1:-1);
    E.advance(s,dt); near(s.balls[0].x,expected,.03); assert.equal(Math.sign(s.balls[0].vx),expectedSign);
  }
});
test('seeded 500-case planar brick oracle at a wide range of speeds',()=>{
  let seed=771; const rnd=()=>((seed=(Math.imul(seed,1103515245)+12345)>>>0)/2**32);
  for(let i=0;i<500;i++) {
    const s=sandbox(); const v=2000+rnd()*30000, distance=10+rnd()*100, dt=(distance+20)/v;
    s.bricks=[brick(100,300,3,500,12)]; s.balls=[ball(s,300,312+7+distance,0,-v)];
    E.advance(s,dt); assert.equal(s.bricks[0].hp,2); near(s.balls[0].vy,v); near(s.balls[0].y,339.002,.01);
  }
});
test('identical seeds and inputs yield identical drops and simulation',()=>{
  const a=E.create({seed:115}),b=E.create({seed:115}); E.launch(a); E.launch(b);
  for(let frame=0;frame<2000;frame++) { const x=360+Math.sin(frame*.01)*200; for(const s of [a,b]) { E.setPaddle(s,x); if(s.status==='ready')E.launch(s); E.advance(s,1/120); } }
  assert.deepEqual(a,b);
});

test('pace scales simulation time without moving the frame clock', () => {
  const slow=sandbox(), normal=sandbox();
  E.tick(slow,100); E.tick(normal,100);
  E.tick(slow,140,0.5); E.tick(normal,120);
  assert.deepEqual(slow.balls,normal.balls);
  assert.equal(slow.lastTime,140);
});

test('a row arrow triggers a column arrow once, chipping armor but leaving unrelated bricks intact',()=>{
  const s=sandbox(24);
  s.bricks=[
    {...brick(300,200),axis:'row',col:1},
    {...brick(400,200),id:2,axis:'column',col:2},
    {...brick(400,150,2),id:3,row:1,col:2},
    {...brick(300,150),id:4,row:1,col:1}
  ];
  s.balls=[ball(s,340,231,0,-400)];
  E.advance(s,.02);
  assert.deepEqual(s.bricks.map(b=>b.hp),[0,0,1,1]);
  assert.equal(s.destroyed,2);
  assert.equal(s.hits,3);
});
