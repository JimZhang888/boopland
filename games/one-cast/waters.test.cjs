const test=require('node:test'),assert=require('node:assert/strict');
const W=require('./waters.js');
const {Expedition,record,report,tours,cleanBook,enter}=W;
function fish(g,delay=220,style='auto'){
  assert.equal(g.press(),'cast');
  for(let n=0;n<delay;n+=20)g.tick(20);
  assert.equal(g.press(),'hook');
  for(let n=0;n<120&&g.state==='fight';n++){
    if(style==='auto'){
      if(g.tension>g.center+(g.pulse===0?5:-3))g.release();
      if(g.tension<g.center-(g.pulse===0?4:10))g.press();
    }else if(style==='release')g.release();
    g.tick(100);
  }
  assert.equal(g.state,'result');
  return g.result;
}
test('every species, weather, spot and rod works and all orders can be stamped',()=>{
  const b=cleanBook(),g=new Expedition(()=>0);
  let trials=0;
  for(let rig=0;rig<2;rig++)for(let a=0;a<4;a++)for(let w=0;w<3;w++)for(let s=0;s<3;s++){
    g.rig=rig;g.choose(a,w,s);
    const r=fish(g);
    assert.equal(r.type,'catch');assert.equal(r.fish,W.species[W.shoals[a][w][s]].id);
    assert.ok(r.quality>=0&&r.quality<=100);
    record(b,g);trials++;
  }
  assert.equal(Object.keys(b.fish).length,16);
  console.log('casts',trials,'orders',b.orders);
  assert.deepEqual(b.orders,W.tasks.map(steps=>(1<<steps.length)-1));
});
test('all eight tours have three-star input solutions and resume at each stop',()=>{
  const solutions=[];
  for(let id=0;id<tours.length;id++){
    const t=tours[id];
    let b=cleanBook();b.run={id,log:[]};
    for(let n=0;n<t.route.length;n++){
      const g=enter(b.run);
      const route=id===0?[0,1,2]:id===6?[2,1,2,2,2,2]:[...W.flags[id]].map(n=>+n-1);
      g.spot=route[n]??2;
      g.rig=id===5?1:0;g.random=()=>0;
      assert.equal(g.caught,n);assert.equal(g.streak,n);
      const r=fish(g);assert.equal(r.type,'catch');record(b,g);
      b=cleanBook(JSON.parse(JSON.stringify(b)));assert.ok(b.run);
      assert.equal(report(b.run).score,g.score);
    }
    const summary=report(b.run);
    solutions.push({id,spots:b.run.log.map(x=>x.spot+1),...summary});
    console.log(JSON.stringify(solutions.at(-1)));
  }
  assert.deepEqual(solutions.map(x=>x.stars),Array(8).fill(3));
});
test('hook timing, release, overpull and pause',()=>{
  const g=new Expedition(()=>0);
  const first=fish(g,480);assert.ok(first.perfect);
  assert.equal(fish(g,500).perfect,false);
  assert.equal(fish(g,160,'hold').reason,'snap');
  assert.equal(fish(g,160,'release').reason,'slack');
  assert.equal(g.streak,0);assert.equal(g.caught,2);
  g.press();g.press();g.tick(100);g.paused=true;
  const snapshot=JSON.stringify(g);g.tick(5000);g.press();assert.equal(JSON.stringify(g),snapshot);
});
test('bad records and invalid tours are discarded, legacy fish preserved',()=>{
  const raw={best:77,fish:{trout:{count:1,weight:1.2}},medals:[{stars:5}],orders:[4,7,'x'],run:{id:1,log:[{type:'catch',spot:0,fish:'bad'}]}};
  const b=cleanBook(raw);assert.deepEqual(b.fish,raw.fish);assert.equal(b.best,77);
  assert.equal(b.run,null);assert.equal(b.medals[0].stars,0);assert.equal(b.orders[0],0);
  for(const x of [null,true,[],{run:{id:-1}},{run:{id:1,log:[null]}},{run:{id:1,log:[{},{}]}}])assert.deepEqual(cleanBook(x),cleanBook());
});
test('same fish: timely hook, recovery after warning, weather and rods change outcomes',()=>{
  const attempt=(delay,rig=0)=>{
    const g=new Expedition(()=>.25);g.choose(3,2,2);g.rig=rig;
    return fish(g,delay);
  };
  const quick=attempt(360),late=attempt(720),fast=attempt(360,1);
  assert.equal(quick.fish,'starfish');assert.equal(late.fish,quick.fish);
  assert.ok(quick.points>late.points);assert.ok(fast.points>quick.points);
  const g=new Expedition(()=>.5);g.press();g.press();
  while(!g.strain)g.tick(80);
  g.release();
  for(let n=0;n<10;n++)g.tick(100);
  assert.equal(g.strain,0);assert.equal(g.state,'fight');
  console.log('starfish timing / fast rod',quick.points,late.points,fast.points);
});
test('limits, tour flags, event boundaries and long play',()=>{
  const b=cleanBook();const g=new Expedition(()=>.5);
  const result={snap:0,slack:0,catch:0};
  for(let n=0;n<3600;n++){
    g.choose(n%4,Math.floor(n/4)%3,Math.floor(n/12)%3);
    g.rig=Math.floor(n/36)%2;
    const style=['auto','hold','release'][Math.floor(n/72)%3];
    const r=fish(g,320,style);
    result[r.reason||r.type]++;
    record(b,g);
    assert.equal(r.type,style==='auto'?'catch':'miss');
    if(n%100===0)assert.deepEqual(cleanBook(JSON.parse(JSON.stringify(b))),b);
  }
  console.log('3600 casts with constant random sample',result);
  assert.equal(Object.keys(b.fish).length,16);
  assert.ok(result.snap>0&&result.slack>0);
  assert.equal(g.caught,result.catch);
  assert.ok(Number.isSafeInteger(g.score));
});
test('a missed quota cannot earn optional stars, and a failed retry preserves records',()=>{
  const b=cleanBook();b.run={id:0,log:[]};
  for(let i=0;i<3;i++){
    const g=enter(b.run);g.spot=i;fish(g);record(b,g);
  }
  const first={...b.medals[0]};
  assert.equal(first.stars,3);
  b.run={id:0,log:[]};
  for(let i=0;i<3;i++){
    const g=enter(b.run);g.press();for(let j=0;j<19;j++)g.tick(100);
    assert.equal(g.result.reason,'late');record(b,g);
  }
  assert.equal(report(b.run).stars,0);assert.deepEqual(b.medals[0],first);
});
