const assert=require('node:assert/strict');
const {test}=require('node:test');
const {Game,FLOOR,DANGER}=require('./engine.js');
function random(seed=7){return()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};}
function advance(game,seconds){for(let i=0;i<seconds*180;i++)game.update(1/180);}
const tile=(id,x,y,hp=3,type='normal')=>({id,x,y,w:58,h:58,hp,max:hp,type,color:0,hit:0});
test('a full volley collides, scores, returns, and advances exactly one wave',()=>{
  const g=new Game(()=>{},random());g.start();g.aim(270,90);assert.equal(g.fire(),true);assert.equal(g.fire(),false);
  advance(g,24);assert.equal(g.state,'aim');assert.equal(g.wave,2);assert.ok(g.score>0);assert.equal(g.balls.length,0);assert.equal(g.queued,0);assert.ok(g.count>=32);assert.ok(g.origin>=22&&g.origin<=518);
});
test('adjacent bombs chain once, award energy, and collect nearby +5',()=>{
  const events=[];const g=new Game((type)=>events.push(type),random());g.tiles=[tile(1,100,100,1,'bomb'),tile(2,168,100,2,'bomb'),tile(3,236,100,4)];g.pickups=[{x:210,y:190,id:20}];g.damage(g.tiles[0],1);
  assert.ok(g.tiles.every(t=>t.hp===0));assert.equal(events.filter(t=>t==='bomb').length,2);assert.equal(g.combo,3);assert.equal(g.count,35);assert.equal(g.energy,62);
});
test('pause freezes all physics and can resume a volley',()=>{
  const g=new Game(()=>{},random());g.start();g.fire();advance(g,.2);g.pause();const snapshot=JSON.stringify(g);advance(g,10);assert.equal(JSON.stringify(g),snapshot);g.pause();advance(g,.2);assert.equal(g.state,'volley');assert.ok(g.shotTime>.3);
});
test('a brick face reflects a marble without tunnelling at double speed',()=>{
  const g=new Game(()=>{},random());g.tiles=[tile(123,240,200,50)];g.pickups=[];g.state='volley';g.speed=2;g.queued=0;g.balls=[{x:269,y:280,px:269,py:280,vx:0,vy:-670,r:5.1,age:0,hits:new Map()}];g.update(.04);assert.ok(g.balls[0].vy>0);assert.equal(g.tiles[0].hp,49);assert.ok(g.balls[0].y>263);
});
test('piercing consumes the charge and passes through multiple rows',()=>{
  const g=new Game(()=>{},random());g.tiles=[tile(1,240,200,40),tile(2,240,300,40)];g.pickups=[];g.start();g.energy=99;assert.equal(g.toggleFury(),false);g.energy=100;assert.equal(g.toggleFury(),true);g.aim(270,80);g.count=1;g.fire();assert.equal(g.energy,0);advance(g,.7);assert.ok(g.tiles.every(t=>t.hp<40));assert.ok(g.balls[0].vy<0);assert.equal(g.armed,false);
});
test('recall is gated and brings the volley to the next round',()=>{
  const g=new Game(()=>{},random());g.start();g.fire();assert.equal(g.recall(),false);advance(g,2.1);assert.equal(g.recall(),true);assert.equal(g.state,'settle');advance(g,1);assert.equal(g.state,'aim');assert.equal(g.balls.length,0);
});
test('danger-line loss and restart restore a clean game',()=>{
  const g=new Game(()=>{},random());g.state='settle';g.tiles=[tile(1,100,DANGER-70)];g.nextWave();assert.equal(g.state,'over');g.reset();assert.equal(g.state,'intro');assert.equal(g.count,30);assert.equal(g.score,0);assert.equal(g.combo,0);assert.equal(g.wave,1);assert.equal(g.balls.length,0);
});
test('extreme aim angles terminate and never produce invalid coordinates',()=>{
  for(const angle of [-Math.PI+.14,-.14,-Math.PI/2]){const g=new Game(()=>{},random(18));g.start();g.angle=angle;g.fire();advance(g,24);assert.ok(['aim','over'].includes(g.state));assert.ok(Number.isFinite(g.origin));assert.ok(g.tiles.every(t=>Number.isFinite(t.hp)));}
});
test('endless waves remain bounded and all generated rows have bombs',()=>{
  const g=new Game(()=>{},random(125));g.start();for(let i=0;i<150;i++){g.tiles=[];g.pickups=[];g.nextWave();assert.ok(g.tiles.some(t=>t.type==='bomb'));assert.ok(g.count<=120);assert.ok(g.tiles.every(t=>t.x>=0&&t.x+t.w<=540));}assert.equal(g.count,120);
});

function table(mode,level=0,day='2026-12-16'){
  const g=new Game();g.reset(mode,level,day);g.start();return g;
}
function finish(g){
  for(let i=0;i<4400&&g.state==='volley';i++)g.step();
  assert.equal(g.state,'settle');g.nextWave();
}
test('preview matches actual lead contacts, including warps and springs',()=>{
  let n=0,springs=0,gates=0;
  for(let l=0;l<12;l++)for(let a=-80;a<=80;a+=10){
    const g=table('goals',l);g.turn(a*Math.PI/180);const before=g.snapshot(),preview=g.trajectory();
    assert.deepEqual(before,g.snapshot());g.fire();finish(g);
    const contacts=preview.filter(p=>p.kind!=='tail');
    assert.deepEqual(contacts,g.trace.slice(0,contacts.length));
    n+=contacts.length;springs+=contacts.filter(p=>p.kind==='spring').length;gates+=contacts.filter(p=>p.kind==='gate').length;
    assert.ok(g.last.ticks<4300);
  }
  assert(n>400&&springs&&gates);console.log({n,springs,gates});
});
test('all speed settings and uneven frame times preserve score, origin and board',()=>{
  for(const l of [0,5,9,11]){
    const g=table('goals',l);g.turn(-.6);
    const results=[.5,1,2,4].map((speed,i)=>{
      const h=Game.from(g.snapshot());h.speed=speed;h.fire();
      for(let j=0;j<4000&&['volley','settle'].includes(h.state);j++)h.update([.017,.022,.009,.051][(i+j)%4]);
      assert(['aim','over'].includes(h.state));return h.snapshot();
    });
    for(const r of results)assert.deepEqual(r,results[0]);
  }
});
test('a warp cannot feed itself indefinitely along a straight path',()=>{
  for(const a of [-5,0,5]){
    const g=table('goals',9);g.turn(a*Math.PI/180);g.fire();finish(g);
    assert(g.trace.length<30);assert(g.last.ticks<1800);
  }
});
test('recall and natural replay reconstruct exact final shot without changing live game',()=>{
  for(const recall of [false,true]){
    const g=table('goals',11);g.turn(-70*Math.PI/180);g.fire();advance(g,2.05);
    const saved=g.checkpoint(),restored=Game.restore(JSON.parse(JSON.stringify(saved)));
    assert.deepEqual(restored.snapshot(),g.snapshot());assert.equal(restored.tick,g.tick);
    if(recall){assert(g.recall());assert(restored.recall());}
    else{while(g.state==='volley')g.step();while(restored.state==='volley')restored.step();}
    assert.deepEqual(restored.snapshot(),g.snapshot());
    const original=g.snapshot(),replay=Game.replay(g.last);
    assert.equal(replay.state,'settle');assert.deepEqual(replay.snapshot(),original);
    replay.nextWave();assert.deepEqual(g.snapshot(),original);
  }
});
test('daily, race and level checkpoints round trip, reject broken state and date variation changes layout',()=>{
  for(const mode of ['classic','goals','race','daily']){
    const g=table(mode,0);g.fire();finish(g);
    const data=g.checkpoint(),h=Game.restore(data);assert(h);
    if(h.state==='settle')h.nextWave();assert.deepEqual(h.snapshot(),g.snapshot());
  }
  const g=table('daily');assert.deepEqual(g.tiles,table('daily').tiles);
  assert.notDeepEqual(g.tiles,table('daily',0,'2026-12-17').tiles);
  for(const fields of [{score:-1},{count:1234},{armed:true},{machines:[]},{tiles:[]},{angle:null},{update:1},{wave:7}]){
    const cp=g.checkpoint();Object.assign(cp.before,fields);assert.equal(Game.restore(cp),null);
  }
  assert.equal(Game.restore(null),null);
});
test('relay breaks a distant column once, doubles one spring hit and grants deeper chain points',()=>{
  const g=table('goals');
  g.tiles=[tile(1,36,60,1,'row'),tile(2,376,60,4,'col'),tile(3,376,330,5,'pearl')];
  g.damage(g.tiles[0],1);
  assert.equal(g.pearls,1);assert.equal(g.chain,3);assert.equal(g.score,20+50+85+120);
  const h=table('goals');h.tiles=[tile(1,242,200,10)];h.pickups=[];
  h.machines=[{kind:'spring',id:4,x:270,y:130}];
  const b={x:270,y:180,vx:0,vy:-670,r:5.1,age:0,hits:new Map()};
  for(let i=0;i<20;i++)h.move(b,1/180);
  assert.equal(h.tiles[0].hp,8);assert.equal(b.boost,false);
});
test('goal tables, score race and reference daily have winning solutions',()=>{
  const routes=[[0],[-30],[-36],[-52],[-4],[-48],[-52],[26],[68],[-64,-68],[-50],[-70],
    [34,-48,-48,36,32,-60,-26,62],[28,-70,34,54,4,64]];
  routes.forEach((route,i)=>{
    const g=table(i<12?'goals':i===12?'race':'daily',i<12?i:0);
    for(const a of route){
      g.angle=(a-90)*Math.PI/180;if(g.energy===100)g.toggleFury();assert(g.fire());finish(g);
    }
    assert.equal(g.reason,'won','table '+i);
  });
});

test('near-rail pointer coordinates retain their launch angle',()=>{
  const g=table('goals',9);
  g.origin=63.74388704800068;
  const a=-68*Math.PI/180,len=(g.origin-3)/Math.abs(Math.sin(a));
  g.aim(3,FLOOR-Math.cos(a)*len);
  assert(Math.abs(g.angle-a+Math.PI/2)<1e-12);
});
test('all locales supply the same keys and placeholder names',()=>{
  let messages;
  require('node:vm').runInNewContext(require('node:fs').readFileSync(__dirname+'/translations.js','utf8'),
    {BooplandI18n:{register:(_,m)=>messages=m}});
  assert.equal(Object.keys(messages).length,14);
  const fields=s=>(s.match(/\{\w+\}/g)||[]).sort();
  for(const [lang,m] of Object.entries(messages)){
    assert.deepEqual(Object.keys(m).sort(),Object.keys(messages.en).sort(),lang);
    for(const [key,value] of Object.entries(m)){
      assert(typeof value==='string'&&value.length,lang+' '+key);
      assert.deepEqual(fields(value),fields(messages.en[key]),key);
    }
  }
  console.log('keys per language',Object.keys(messages.en).length);
});
