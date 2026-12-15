const test = require('node:test');
const assert = require('node:assert/strict');
const {Descent,H,GAP,START,MAX_FLOORS} = require('./engine.js');
function fixture(type='normal') {
  const g=new Descent(()=>.5);g.reset();g.platforms=[{id:2,row:1,x:170,y:302,w:140,type,visited:false,timer:null,dir:1}];
  Object.assign(g.player,{x:230,y:282,vy:150,standing:null});g.hp=4;return g;
}
test('landing catches a fast fall and only restores energy once',()=>{
  const g=fixture();g.player.vy=480;g.update(.08);assert.equal(g.player.standing,2);assert.equal(g.hp,5);assert.equal(g.player.y,287);
  g.player.standing=null;g.player.y=280;g.player.vy=100;g.update(.08);assert.equal(g.hp,5);
});
test('spikes hurt on landing with an invulnerability window',()=>{
  const g=fixture('spike');g.update(.08);assert.equal(g.hp,2);g.update(.1);assert.equal(g.hp,2);
  for(let i=0;i<13;i++)g.update(.1);assert.equal(g.mode,'over');assert.equal(g.reason,'spikes');
});
test('crumbling platforms disappear and release their passenger',()=>{
  const g=fixture('crumble');g.update(.08);assert.equal(g.player.standing,2);
  for(let i=0;i<6;i++)g.update(.1);assert.equal(g.platforms[0].broken,true);assert.equal(g.player.standing,null);assert.ok(g.player.vy>0);
});
test('spring launches upward; conveyor transports a stationary player',()=>{
  const spring=fixture('spring');spring.update(.08);assert.ok(spring.player.vy<0);assert.equal(spring.player.standing,null);
  const belt=fixture('belt');belt.update(.08);const before=belt.player.x;belt.update(.1);assert.ok(belt.player.x>before+8);
});
test('a missed platform can cause a fall despite camera following',()=>{
  const g=new Descent(()=>.5);g.reset();g.generate=()=>{};g.platforms=[];g.player.standing=null;
  for(let i=0;i<100&&g.mode==='playing';i++)g.update(.1);
  assert.equal(g.mode,'over');assert.equal(g.reason,'fall');assert.ok(g.player.y>g.camera+H);
});
test('ceiling damages and releases the player, rather than trapping them',()=>{
  const g=fixture();g.camera=300;g.update(.02);assert.equal(g.hp,2);assert.equal(g.player.standing,null);assert.ok(g.player.vy>0);
});
test('paused model remains unchanged and restarting clears a finished run',()=>{
  const g=fixture();g.mode='paused';const before=JSON.stringify(g);g.update(.1,1);assert.equal(JSON.stringify(g),before);
  g.reset();assert.equal(g.hp,6);assert.equal(g.floor,0);assert.equal(g.camera,0);assert.equal(g.player.standing,0);
});
function landAtFloor(row) {
  const g=fixture(),platform=g.platforms[0];platform.row=row;platform.y=START+row*GAP;
  g.player.y=platform.y-20;g.camera=platform.y-400;g.floor=row-1;g.nextRow=row+1;
  g.update(.08);return g;
}
test('floors 100 and 998 keep playing; only landing on floor 999 wins',()=>{
  for(const row of [100,998]){const g=landAtFloor(row);assert.equal(g.mode,'playing');assert.equal(g.floor,row);}
  const g=landAtFloor(999);assert.equal(g.mode,'won');assert.equal(g.floor,999);const before=JSON.stringify(g);g.update(.1);assert.equal(JSON.stringify(g),before);
});
function seededGame(seed) {
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const g=new Descent(random);
  g.reset();
  return g;
}
test('platform rows thin out at 100, 200 and 300 without orphan spikes or lost crystals',()=>{
  for(let seed=1;seed<=30;seed++){
    const g=seededGame(seed);g.camera=START+(MAX_FLOORS+2)*GAP;g.generate();
    const route=g.platforms.filter(p=>p.type!=='spike'&&!p.branch);
    assert.equal(route[0].row,0);
    for(let i=1;i<route.length;i++){
      const prev=route[i-1], board=route[i];
      const gap=board.row<=100?1:board.row<=200?2:board.row<=300?3:4;
      assert.equal(board.row-prev.row,gap);
      assert.equal(board.y-prev.y,gap*GAP);
      assert.ok(board.x>=30 && board.x+board.w<=450.001);
    }
    assert.equal(route.at(-1).row,999);
    assert.equal(route.filter(p=>p.gem).length,199);
    const rows=new Set(route.map(p=>p.row));
    assert.ok(g.platforms.every(p=>rows.has(p.row)));
    const final=g.platforms.filter(p=>p.row===999);assert.equal(final.length,1);assert.equal(final[0].type,'normal');assert.equal(final[0].w,210);
  }
});
test('steering alone can land on every safe platform from the start to 999',()=>{
  for(let seed=1;seed<=30;seed++){
    const g=seededGame(seed), p=g.player, dt=1/60;
    let from=g.platforms[0];
    while(g.mode==='playing' && g.time<600){
      const to=g.platforms.find(b=>b.row>from.row && b.type!=='spike');
      const centre=to.x+to.w/2;
      // Clear the edge (including on a spring rebound) before crossing any
      // adjacent spikes, then steer toward the next platform's centre.
      const exit=centre>from.x+from.w/2 ? from.x+from.w+20 : from.x-20;
      const target=p.y+p.height/2<=from.y+8 ? exit : centre;
      const visible=to.y-g.camera<=H-8;
      g.update(dt, visible && Math.abs(target-p.x)>=2 ? Math.sign(target-p.x) : 0);
      assert.equal(g.hp,6);
      assert.ok(p.y+p.height/2-g.camera<H);
      if(g.landedRow!==from.row){
        assert.equal(g.landedRow,to.row);
        assert.ok(to.visited);
        from=to;
      }
      g.events.length=0;
    }
    assert.equal(g.mode,'won',`seed ${seed} stopped at ${g.floor}`);
    assert.equal(g.crystals,199);
  }
});
test('missing the sparse platforms still results in a fall',()=>{
  const g=seededGame(1);
  g.floor=g.landedRow=303;
  g.player.y=START+303*GAP-g.player.height/2;
  g.camera=g.player.y-350;
  g.player.standing=null;
  g.platforms=[];
  g.generate=()=>{};
  for(let i=0;i<30 && g.mode==='playing';i++)g.update(.1);
  assert.equal(g.mode,'over');
  assert.equal(g.reason,'fall');
});


const {TIME_LIMIT,SPRINT}=require('./engine');
function trace(course,seed,rate,route,end=999,verify=false){
  const g=new Descent();
  g.reset(course,seed);
  let from=g.platforms[0], frames=0, boards=0, damage=0, blocks=0, restores=0;
  const visited=new Set();
  const rateAt=i=>Array.isArray(rate)?rate[i%rate.length]:rate;
  while(g.mode==='playing'&&g.time<1800&&g.landedRow<end){
    const dt=1/rateAt(frames++);
    if(route==='ride'&&g.ground?.type==='shaft'&&g.charges)assert.ok(g.dash());
    let d=0,to;
    if(!g.ride){
      to=g.platforms.find(b=>b.row>from.row&&b.type!=='spike'&&(route!=='cache'||b.type!=='shaft'));
      assert.ok(to,'missing next platform at '+from.row);
      const centre=to.x+to.w/2;
      const exit=centre>from.x+from.w/2 ? from.x+from.w+21 : from.x-21;
      const x=g.player.y+15<=from.y+8?exit:centre;
      d=to.y-g.camera<=H-8&&Math.abs(x-g.player.x)>=2?Math.sign(x-g.player.x):0;
    }
    let copy;
    if(verify&&(frames%89===0||g.ride&&g.ride.t<dt*2)){
      copy=new Descent();
      const state=g.snapshot();
      assert.ok(copy.restore(state),'bad restore at '+g.floor+' / '+g.time);
      assert.equal(copy.mode,'paused');
      copy.mode='playing';copy.update(dt,d);restores++;
    }
    const expected=g.ride?.id;
    g.update(dt,d);
    if(g.landedRow!==from.row){
      const next=g.events.find(e=>e.type==='land')?.board;
      const label=[course,seed,rate,route,from.row,'->',g.landedRow].join(' ');
      assert.ok(next,label);
      assert.equal(next.id,expected??to.id,label);
      visited.add(next.type);
      boards++;
      from=next;
    }
    for(const e of g.events){
      if(e.type==='hurt')damage++;
      if(e.type==='block')blocks++;
    }
    g.events.length=0;
    if(copy)assert.deepEqual(copy.snapshot(),g.snapshot());
  }
  const label=[course,seed,rate,route,g.floor,g.reason].join(' ');
  assert.equal(g.mode,course==='endless'?'playing':'won',label);
  assert.equal(damage+blocks,0,label);
  if(course==='journey'){
    assert.equal(g.floor,999);
    assert.equal(boards+2*g.shortcuts,358);
    if(route==='cache')assert.equal(g.samples,31);
    if(route==='ride')assert.ok(g.shortcuts>30);
  }
  if(course==='endless')assert.ok(g.landedRow>=end,label);
  return {course,seed,rate,route,boards,shortcuts:g.shortcuts,gems:g.crystals,samples:g.samples,
    time:+g.time.toFixed(3),depth:g.floor,restores,types:[...visited],damage,blocks};
}
test('fork routes are continuously reachable at fixed and mixed frame rates',t=>{
  const runs=[];
  for(const rate of [20,30,60,90,120,144,[20,60,30,144,72]]){
    for(const route of ['cache','ride']){
      for(let seed=1;seed<=5;seed++)runs.push(trace('journey',seed,rate,route));
      runs.push(trace('sprint',8,rate,route));
      runs.push(trace('endless',68,rate,route,1200));
    }
  }
  for(const course of ['journey','sprint','endless']){
    const items=runs.filter(r=>r.course===course);
    t.diagnostic(JSON.stringify({course,runs:items.length,boards:items.reduce((n,r)=>n+r.boards,0),
      minDepth:Math.min(...items.map(r=>r.depth)),shortcuts:items.reduce((n,r)=>n+r.shortcuts,0),
      shortest:Math.min(...items.map(r=>r.time)),longest:Math.max(...items.map(r=>r.time)),
      damage:items.reduce((n,r)=>n+r.damage+r.blocks,0),types:[...new Set(items.flatMap(r=>r.types))]}));
  }
});
test('round trip saves at different phases, including inside the shaft',t=>{
  const stats=trace('journey',214,60,'ride',999,true);
  assert.ok(stats.restores>220);t.diagnostic(JSON.stringify(stats));
});
test('sprint fixed route supports specimen and express runs and enforces timeout',()=>{
  const a=trace('sprint',7,60,'ride'),b=trace('sprint',54,60,'cache');
  assert.equal(a.depth,SPRINT);assert.equal(a.shortcuts,4);assert.equal(b.shortcuts,0);
  assert.ok(b.gems>a.gems&&b.time>a.time&&b.time<TIME_LIMIT);
  const g=new Descent();g.reset('sprint');
  g.time=TIME_LIMIT-.02;g.update(.1);assert.equal(g.reason,'timeout');
  assert.equal(g.mode,'over');assert.equal(g.dash(),false);
});
test('dash has one charge per landing, brakes falls and survives pause / reload',()=>{
  const g=new Descent();g.reset('journey',156);
  assert.ok(g.dash(-1));assert.equal(g.charges,1);assert.equal(g.dash(1),false);
  g.update(.08,1);assert.ok(g.player.x<200);
  const save=g.snapshot(),h=new Descent();assert.ok(h.restore(save));
  assert.equal(h.dash(),false);h.update(.08);assert.deepEqual(h.snapshot(),save);
  h.mode='playing';
  for(let i=0;i<6;i++){g.update(.09,0);h.update(.09,0);assert.deepEqual(g.snapshot(),h.snapshot());}
  assert.equal(h.landedRow,1);
  h.player.standing=null;h.player.vy=410;
  assert.ok(h.dash(1));assert.equal(h.charges,0);assert.equal(h.player.vy,0);
  h.player.used=false;assert.equal(h.dash(),false);
});
test('shield absorbs one hazard, prism center vs edge and vent drift matter',()=>{
  for(const type of ['cache','prism']){
    const g=fixture(type);g.update(.08);
    assert.equal(g.shield,true);assert.equal(g.charges,3);g.hurt('spikes');
    assert.equal(g.hp,4);assert.equal(g.shield,false);
    g.player.invincible=0;g.hurt('spikes');assert.equal(g.hp,2);
  }
  const edge=fixture('prism');edge.player.x=180;edge.update(.08);assert.equal(edge.shield,false);
  const w=fixture('wind');const initial=w.player.x;w.update(.08);assert.ok(w.player.x>initial);
});
test('rail carries its passenger and the ember has a grace period',()=>{
  const g=fixture('rail');g.platforms[0].base=170;g.update(.1);
  const local=g.player.x-g.platforms[0].x;g.update(.1);
  assert.ok(Math.abs(g.player.x-g.platforms[0].x-local)<1e-6);
  const hot=fixture('ember');
  for(let i=0;i<10;i++)hot.update(.1);
  assert.equal(hot.hp,4);hot.update(.1);assert.equal(hot.hp,2);
});
test('reject partial, corrupt and out-of-range saves without mutating play',()=>{
  const g=seededGame(50),s=g.snapshot();
  for(const save of [null,{},'{}',{...s,check:0},{...s,json:s.json.slice(0,-1)}]){
    assert.equal(g.restore(save),false);assert.deepEqual(g.snapshot(),s);
  }
  for(const change of [{hp:100},{floor:-42},{course:'x'},{player:{}},{platforms:[]},{ride:{id:-1}}]){
    const h=seededGame(20);
    Object.assign(h,change);assert.equal(g.restore(h.snapshot()),false);
    assert.deepEqual(g.snapshot(),s);
  }
});
