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
    const route=g.platforms.filter(p=>p.type!=='spike');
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
