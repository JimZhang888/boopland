const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const E = require('./engine.js');
const run = (game, angle, power) => {
  assert.equal(game.launch(angle, power), true);
  for (let i = 0; i < 1300 && game.state === 'flying'; i++) game.step(E.STEP);
  return game;
};

test('all eight routes have attainable deliveries, including every required mechanism', () => {
  for (let index = 0; index < 8; index++) {
    let won;
    for (let angle = 5; angle <= 80 && !won; angle++) for (let power = 35; power <= 100 && !won; power++) {
      const g = run(new E.Game(index), angle, power);
      if (g.state === 'won') won = g;
    }
    assert.ok(won, `stop ${index + 1} must be solvable`);
    assert.equal(won.stars, 3);
    if (won.level.switch) assert.equal(won.switched, true);
    if (won.level.bounce) assert.ok(won.bounces >= 1);
  }
});
test('moving gates and mailboxes stay solvable at four different starting phases', () => {
  for (const index of [5, 6]) for (const phase of [0, .9, 1.8, 2.7]) {
    let won = false;
    for (let angle = 8; angle < 75 && !won; angle += 2) for (let power = 40; power <= 100 && !won; power++) {
      const g = new E.Game(index); g.time = phase;
      won = run(g, angle, power).state === 'won';
    }
    assert.ok(won, `stop ${index + 1}, phase ${phase}`);
  }
});
test('double launch, invalid input and paused launch do not consume parcels', () => {
  const g = new E.Game();
  assert.equal(g.launch(NaN, 70), false); assert.equal(g.launch(45, Infinity), false); assert.equal(g.launch(45, 0), false);
  g.paused = true; assert.equal(g.launch(42, 78), false); assert.equal(g.shots, 0);
  g.paused = false; assert.equal(g.launch(42, 78), true); assert.equal(g.launch(42, 78), false); assert.equal(g.shots, 1);
});
test('three misses end the stop and a restart restores it', () => {
  const g = new E.Game(7);
  for (let i = 0; i < 3; i++) { run(g, 80, 8); assert.equal(g.shots, i + 1); }
  assert.equal(g.state, 'lost'); assert.equal(g.launch(42, 78), false);
  g.reset(); assert.equal(g.shots, 0); assert.equal(g.state, 'ready'); assert.equal(g.index, 7); assert.equal(g.time, 0);
});
test('delivery stamps depend on attempts, including second and third throw', () => {
  for (let misses = 0; misses < 3; misses++) {
    const g = new E.Game(); for (let i = 0; i < misses; i++) run(g, 80, 8);
    run(g, 42, 78); assert.equal(g.state, 'won'); assert.equal(g.stars, 3 - misses);
    const time = g.time; g.advance(1); assert.equal(g.time, time);
  }
});
test('pause freezes the parcel and mechanics; fixed steps are independent of frame rate', () => {
  const a = new E.Game(5), b = new E.Game(5); a.launch(45,76); b.launch(45,76);
  for (let i = 0; i < 30; i++) a.advance(1/60);
  for (let i = 0; i < 60; i++) b.advance(1/120);
  assert.ok(Math.abs(a.ball.x - b.ball.x) < .001); assert.ok(Math.abs(a.ball.y - b.ball.y) < .001);
  a.paused = true; const before = JSON.stringify(a); a.advance(5); assert.equal(JSON.stringify(a), before);
  a.paused = false; a.advance(10); assert.ok(a.time <= b.time + .101, 'long stalls must be bounded');
});
test('wind changes horizontal speed in the stated direction', () => {
  const tail = new E.Game(2), head = new E.Game(3); tail.launch(45,70); head.launch(45,70);
  for(let i=0;i<30;i++){ tail.step(E.STEP); head.step(E.STEP); }
  assert.ok(tail.ball.vx > head.ball.vx); assert.ok(tail.ball.x > head.ball.x);
});
test('switches open gates and reset after a miss; unmet goals reject delivery', () => {
  const g = new E.Game(4); g.launch(30,78);
  for(let i=0;i<600 && !g.switched && g.state==='flying';i++)g.step(E.STEP);
  assert.equal(g.switched, true); assert.ok(g.drainEvents().includes('switch'));
  g.miss(); assert.equal(g.switched, false); assert.equal(g.eligible(), false);
  const bounce = new E.Game(1); bounce.launch(45,78); bounce.ball.x=bounce.level.target.x; bounce.ball.y=bounce.level.target.y;
  bounce.step(E.STEP); assert.notEqual(bounce.state,'won'); assert.ok(bounce.drainEvents().includes('locked'));
});
test('springboard changes descending velocity upward; thin gates block fast parcels', () => {
  const g=new E.Game(1);g.launch(16,70);
  for(let i=0;i<600 && !g.bounces && g.state==='flying';i++)g.step(E.STEP);
  assert.ok(g.bounces>0);assert.ok(g.ball.vy<0);
  const gate=new E.Game(4);gate.launch(5,100);gate.ball.x=650;gate.ball.y=400;gate.ball.vx=760;gate.ball.vy=0;
  for(let i=0;i<8;i++)gate.step(E.STEP);
  assert.ok(gate.ball.vx<0);assert.equal(gate.switched,false);
});
test('aim preview is deterministic and cannot consume or change the live run', () => {
  const g=new E.Game(7),before=JSON.stringify(g);
  const a=E.preview(7,35,70,0),b=E.preview(7,35,70,0);
  assert.deepEqual(a,b);assert.ok(a.length>5);assert.equal(JSON.stringify(g),before);
});
test('save validation keeps real best scores without trusting unlock counters', () => {
  assert.deepEqual(E.cleanSave(null),{best:Array(24).fill(0),feathers:Array(24).fill(false),receipts:Array(24).fill(null),unlocked:1,current:0});
  const save=E.cleanSave({best:[3,2,0,99,-1,'3',null,2.1],unlocked:999,current:99});
  assert.equal(save.unlocked,3);assert.equal(save.current,2);assert.deepEqual(save.best.slice(0,8),[3,2,0,3,0,0,0,0]);
});
test('all fourteen languages have every UI key and matching placeholders', () => {
  let messages;vm.runInNewContext(fs.readFileSync(path.join(__dirname,'translations.js'),'utf8'),{BooplandI18n:{register:(_,value)=>messages=value}});
  assert.equal(Object.keys(messages).length,14);
  const keys=Object.keys(messages.en).sort();
  for(const [language,dict] of Object.entries(messages)){
    assert.deepEqual(Object.keys(dict).sort(),keys,language);
    for(const key of keys){assert.ok(dict[key].trim(),language+':'+key);assert.deepEqual(dict[key].match(/\{\w+\}/g)||[],messages.en[key].match(/\{\w+\}/g)||[],language+':'+key);}
  }
  const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
  for(const match of html.matchAll(/data-i18n(?:-label)?="([^"]+)"/g))if(!match[1].startsWith('common.'))assert.ok(keys.includes(match[1]),match[1]);
});
test('lobby registration is unique, fully localized, and uses existing local assets', () => {
  const root=path.resolve(__dirname,'../..'),context={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'gamelist.js'),'utf8'),context);
  const entries=context.window.GAME_LIST.filter(e=>e.path==='./games/slingshot-post/index.html');assert.equal(entries.length,1);
  assert.equal(Object.keys(entries[0].locales).length,13);
  assert.ok(fs.existsSync(path.join(root,entries[0].cover)));
  const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
  for(const match of html.matchAll(/(?:src|href)="([^"]+)"/g))assert.ok(fs.existsSync(path.resolve(__dirname,match[1].split(/[?#]/)[0])),match[1]);
  assert.ok(!/type="module"|https?:\/\//.test(html));
});


test('24 alternate arcs collect their feather and deliver without hidden state', () => {
  const routes=[[55,78,0],[52,50,0],[54,74,0],[49,84,0],[22,97,0],[58,77,0],[41,57,.48],[31,63,0],
    [49,62,0],[49,86,0],[41,86,0],[51,94,1],[50,82,4.32],[54,79,0],[46,81,1.5],[30,55,0],
    [30,86,0],[37,73,0],[8,75,0],[36,42,0],[26,97,0],[41,88,0],[23,53,0],[15,64,0]];
  assert.equal(routes.length,E.LEVELS.length);
  for(const [index,[angle,power,time]] of routes.entries()){
    const live=new E.Game(index);
    live.time=time;
    run(live,angle,power);
    assert.equal(live.state,'won','stop '+(index+1));
    assert.equal(live.picked,true);
    assert.ok(live.eligible());
    assert.ok(live.trail.every(p=>p.y>=0));
    const log=JSON.stringify(live.last);
    const replay=E.simulate(index,live.last,live.last.duration);
    assert.deepEqual(replay.last,live.last);
    assert.equal(JSON.stringify(live.last),log);
    if(live.level.relay)assert.deepEqual(live.marks.filter(m=>['relay','switch'].includes(m.kind)).map(m=>m.kind),['relay','switch']);
    if(live.level.double)assert.equal(live.boards,3);
  }
});
test('legacy save, invalid values and feather requirements',()=>{
  const migrated=E.cleanSave({best:[3,1,2,3,2,3,1,3],current:7});
  assert.equal(migrated.current,7);assert.equal(migrated.unlocked,9);
  assert.equal(migrated.best.length,24);assert.ok(!migrated.feathers.some(Boolean));
  const bad=E.cleanSave({best:[null,2,1],current:-44,feathers:[true,'yes',true]});
  assert.equal(bad.current,0);assert.equal(bad.unlocked,1);
  assert.deepEqual(bad.feathers.slice(0,3),[false,false,true]);
});
test('practice never grants stars or consumes an official parcel',()=>{
  const real=new E.Game(0), practice=new E.Game(0,true);
  for(let i=0;i<6;i++){run(practice,5,8);assert.equal(practice.state,'ready');}
  run(practice,55,78);assert.equal(practice.state,'won');assert.equal(practice.stars,0);
  assert.equal(real.shots,0);
});
test('changing air, power relay and clock change outcomes',()=>{
  const f=E.LEVELS[21].flows[0];
  assert.equal(E.flowAt(f,1,false),0);assert.ok(E.flowAt(f,1,true)>0);assert.ok(E.flowAt(f,4,true)<0);
  const arc={angle:54,power:79,time:0};
  assert.equal(E.simulate(13,arc).state,'won');
  assert.equal(E.simulate(13,{...arc,time:1.4}).last.reason,'closed');
  assert.equal(E.simulate(20,{angle:36,power:75,time:0}).last.reason,'expired');
  const g=new E.Game(16);g.launch(20,70);Object.assign(g.ball,{x:g.level.relay.x,y:g.level.relay.y});
  g.step(E.STEP);assert.equal(g.active,0);assert.equal(g.gateOpen(),false);
});
test('dynamic preview correctly samples moving gates and relay arcs',()=>{
  for(const [index,l] of E.LEVELS.entries()){
    const [angle,power]=l.aim,time=.84,g=new E.Game(index);g.time=time;
    const points=E.preview(index,angle,power,time);g.launch(angle,power);
    for(let i=0;i<210&&g.state==='flying';i++){
      g.step(E.STEP);
      if(i%9===0&&g.ball)assert.deepEqual(points[i/9],{x:g.ball.x,y:g.ball.y});
    }
  }
});

test('a receipt carries only a finite playable recipe and cannot unlock a route',()=>{
  const valid={angle:42,power:78,time:1.22};
  const data=E.cleanSave({best:[3,1,1],receipts:[{...valid,stars:7},{...valid,angle:Infinity},{...valid,time:-5},valid]});
  assert.deepEqual(data.receipts[0],valid);assert.equal(data.unlocked,4);
  assert.ok(data.receipts.slice(1).every(r=>r===null));
  assert.equal(E.simulate(0,data.receipts[0]).state,'won');
});
