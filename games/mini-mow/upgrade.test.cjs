const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {MeadowGame,UPGRADES}=require('./engine.js');
function fresh(route=0,hero=0) {
  const g=new MeadowGame(()=>.4);
  g.start(route,hero);
  g.enemies=[];g.spawnClock=999;g.shotClock=999;
  return g;
}
function place(g,x,y) {
  const e=g.spawn('slime');
  return Object.assign(e,{x:g.player.x+x,y:g.player.y+y,speed:0});
}
function advance(g,seconds) {
  for(let i=0;i<seconds*60;i++)g.step(1/60);
}
test('swept seed detects grazing contact, hits nearest first and misses outside',()=>{
  const g=fresh();
  const far=place(g,17,17), near=place(g,9,17), outside=place(g,3,18.01);
  g.shots.push({x:1200,y:1000,vx:385,vy:0,life:1,damage:20,skip:0});
  g.step(.05);
  assert(near.hp<=0 && far.hp>0 && outside.hp>0);
});
test('collision uses body radii, never hat or shadow, with only one hit per grace window',()=>{
  const g=fresh();place(g,0,-26);g.step(.01);
  assert.equal(g.player.hp,100);
  place(g,0,-25.99);place(g,0,-25.99);g.step(.01);
  assert.equal(g.player.hp,90);advance(g,.8);assert.equal(g.player.hp,90);
});
test('all three heroes have distinct abilities and the dash distance is frame independent',()=>{
  for(const fps of [20,30,60,120]) {
    const g=fresh();g.dash();
    for(let i=0;i<fps;i++)g.step(1/fps);
    assert.ok(Math.abs(g.player.x-1200-152*3.4*.23)<1e-6);
    assert(g.events.some(e=>e.type==='pulse'));
  }
  const pip=fresh(0,1);pip.step(.03,{x:1});advance(pip,.3);
  pip.shotClock=0;place(pip,260,0);pip.step(.01);assert.equal(pip.shots.length,3);
  advance(pip,3);place(pip,230,0);pip.shotClock=0;pip.step(.01);assert.equal(pip.shots.length,1);
  const mint=fresh(1,2);mint.gainXP(65);
  assert.equal(mint.guard,1);
  while(mint.mode==='upgrade')mint.choose(mint.choices[0]);
  mint.player.invincible=0;mint.hurt(90,'ink');assert.equal(mint.guard,0);assert.equal(mint.player.hp,mint.player.maxHp);
});
test('each pair changes contact, splash, dash or collection',()=>{
  const g=fresh();
  Object.assign(g.upgrades,Object.fromEntries(UPGRADES.map(k=>[k,1])));
  assert(g.links.every(Boolean));
  g.shots.push({x:1200,y:1000,vx:385,vy:0,life:1,damage:20,skip:0});
  place(g,32,0);place(g,95,0);g.player.leaves=0;
  advance(g,.3);assert.equal(g.kills,2);
  g.orbit=0;g.player.leaves=2;
  place(g,58,0);const splash=place(g,95,0);g.step(.01);
  assert.equal(splash.hp,8);
  g.player.pulse=1;g.dash();assert(splash.hp<=0);
  g.drop(20,20,1,'xp');g.player.invincible=0;g.hurt(10,'slime');assert(g.drops.every(d=>d.attracted));
});
test('redraw, pair guidance and level cap supplies',()=>{
  const g=fresh();g.gainXP(8);
  for(let i=0;i<2;i++) {
    const old=g.choices;assert(g.redraw());
    assert.equal(new Set(g.choices).size,3);assert(g.choices.some(k=>!old.includes(k)));
  }
  assert.equal(g.redraw(),false);
  g.upgrades.power=1;g.offer();assert(g.choices.includes('seed'));
  g.level=24;g.offer();assert.deepEqual(g.choices,['shelter','gust','dew']);
  assert(g.choose('gust'));assert.equal(g.boonTime,12);
});
test('crane, cumulative bloom and dash-only mill grant distinct rewards',()=>{
  const g=fresh(1);
  g.drop(10,10,2,'xp');
  Object.assign(g.goal,{cx:1200,cy:1000,angle:0});
  g.goal.cy-=42;
  g.step(.01);
  assert.equal(g.seals[0],1);assert(g.drops[0].attracted);
  g.time=29.99;g.step(.02);
  Object.assign(g.goal,{x:1200,y:1000});g.player.hp=50;
  advance(g,.9);g.goal.x+=100;advance(g,.3);assert.equal(g.seals[1],0);
  g.goal.x-=100;advance(g,.8);assert.equal(g.seals[1],1);assert(g.player.hp>=62);
  if(g.mode==='upgrade')g.choose(g.choices[0]);
  g.time=59.99;g.step(.02);
  Object.assign(g.goal,{x:1200,y:1000});g.step(.01);
  assert.equal(g.seals[2],0);g.step(.01,{dash:true});
  assert.equal(g.seals[2],1);assert.equal(g.player.dashCooldown,0);
  assert(!g.dash());
});
test('ink warns before impact, dash protects, leap direction locks before moving',()=>{
  for(const dash of [false,true]) {
    const g=fresh(1);g.rain=0;advance(g,1.3);
    assert.equal(g.player.hp,100);if(dash)g.dash();advance(g,.25);
    assert.equal(g.player.hp,dash?100:86);
  }
  const g=fresh(2),e=g.spawn('boss');Object.assign(e,{x:1340,y:1000,age:4});
  g.step(.01);assert(e.leap>.45);
  g.player.y=1400;advance(g,.65);assert.equal(e.x,1340);
  advance(g,.35);assert(e.x<1340);assert.equal(e.y,1000);
});
test('fixed tour quota and endless waves do not share a time limit',()=>{
  for(const n of [2,3]) {
    const g=fresh(1);g.seals=[3,4,n];g.time=269.99;g.step(.03);
    assert.equal(g.mode,n===3?'won':'lost');
  }
  const g=fresh(2);
  for(const wave of [3,6,9,12,15,30]){
    g.time=wave*30-2;g.step(.01);assert.equal(g.wave,wave);assert.equal(g.mode,'running');
    assert.equal(g.enemies.filter(e=>e.type==='boss').length,1);
    assert(g.pressure<=15);
  }
});
test('all saved states round trip including endless, choices, and corrupt files are ignored',()=>{
  const storage=new Map(),window={};
  vm.runInNewContext(fs.readFileSync(require.resolve('./journal.js'),'utf8'),{window,MeadowGame,
    localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)}});
  const api=window.MeadowJournal;
  for(let route=0;route<=2;route++){
    const g=fresh(route,route);advance(g,1);api.save(g);
    const restored=api.restore();assert.equal(restored.mode,'paused');assert.equal(restored.limit,g.limit);
    assert.deepEqual(JSON.stringify(restored.player),JSON.stringify(g.player));
    g.gainXP(8);api.save(g);assert.equal(api.restore().mode,'upgrade');
    g.player.x=NaN;api.save(g);assert.equal(api.restore(),null);
  }
  storage.set('boopland-mini-mow-run','{bad');assert.equal(api.restore(),null);
});
test('assets, loader count, locales and approved cover remain intact',()=>{
  const path=require('node:path');
  let d;
  vm.runInNewContext(fs.readFileSync(require.resolve('./translations.js'),'utf8'),{BooplandI18n:{register(k,v){d=v;}}});
  for(const row of Object.values(d)) for(const key of Object.keys(d.en)) {
    const tokens=s=>s.match(/\{\w+\}/g)?.sort();
    assert.deepEqual(tokens(row[key]),tokens(d.en[key]),key);
  }
  const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
  assert.equal(+html.match(/data-scripts="(\d+)"/)[1],html.match(/<script src=/g).length-1);
  const ctx={window:{}};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../../gamelist.js'),'utf8'),ctx);
  const row=ctx.window.GAME_LIST.find(e=>e.path==='./games/mini-mow/index.html');
  assert.equal(row.cover,'./games/mini-mow/cover-art-v2.webp');assert.equal(row.color,'#fdf2e1');
});


test('moving goals remain reachable from all corners at all approach angles',()=>{
  const g=fresh(1);
  for(const x of [55,2345]) for(const y of [55,1945]) {
    g.player.x=x;g.player.y=y;
    for(let i=0;i<360;i++){
      g.random=()=>i/360;
      for(let wave=1;wave<=9;wave++){
        g.wave=wave;g.seals[0]=wave===1?0:1;
        g.placeGoal();
        assert(g.goal.cx>=150 && g.goal.cx<=2250 && g.goal.cy>=150 && g.goal.cy<=1850);
        g.challenge(.01);
        assert(g.goal.x>=55 && g.goal.x<=2345 && g.goal.y>=55 && g.goal.y<=1945);
      }
    }
  }
});
