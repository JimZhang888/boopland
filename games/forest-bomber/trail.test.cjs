const {test}=require('node:test');
const assert=require('node:assert/strict');
const T=require('./trail.js');
const E=require('./engine.js');
const solutions=['41121','1141121','11442301114111','1142112','442301111122','144031211411121','00144012144302111111','100411222401111','1400132211111240100','100112440312214430211143320111101','14423011114122400022214111','1400112211433021111141224121'];

test('twelve legal routes achieve par, conserve old positions and reach the cabin',()=>{
  assert.equal(T.maps.length,solutions.length);
  solutions.forEach((route,id)=>{
    const path=T.play(id,route);
    assert.deepEqual(path[0],T.create(id));
    const last=path.at(-1);
    assert.equal(last.mode,'won');assert.equal(last.grid[last.fox],'E');assert.equal(last.steps,last.par);
    assert.ok(T.opened(last));assert.equal(T.step(last,0),null);
    for(const [i,s] of path.entries()){
      const n=path[i+1];if(!n?.wave)continue;
      const prediction=T.forecast(s);
      assert.deepEqual(prediction,n.wave);
      assert.equal(prediction.hits.has(n.fox),false);
    }
  });
});
test('step hint solves each map from scratch, rejects a wasted fruit',()=>{
  for(let id=0;id<T.maps.length;id++){
    let s=T.create(id);
    for(let i=0;i<s.par&&s.mode==='running';i++)s=T.step(s,T.hint(s));
    assert.equal(s.mode,'won');assert.equal(s.steps,s.par);
  }
  assert.equal(T.hint(T.play(0,'24').at(-1)),-1);
});
test('a blocked move consumes no turn, waiting in the wave loses',()=>{
  const s=T.play(0,'41').at(-1);
  assert.equal(T.step(s,3),null);assert.equal(s.left,2);
  assert.equal(T.play(0,'4444').at(-1).mode,'caught');
  assert.equal(T.play(0,'24214').at(-1).mode,'empty');
});
test('wild blue fruit chains, crates and ponds stop one wave and change state',()=>{
  assert.equal(T.forecast(T.create(4)).depth.size,3);
  const bridge=T.play(5,solutions[5]).find(s=>s.wave);
  assert.ok(bridge.grid.includes('='));
  assert.ok(!T.play(2,solutions[2]).at(-1).grid.includes('+'));
});
test('violets reopen and close on successive waves, once per connected batch',()=>{
  const s=T.create(7);
  const k=s.grid.indexOf('v');s.fox=k-1;
  let planted=T.step(s,4);planted.left=1;planted.fox=s.grid.indexOf('E');
  const first=T.step(planted,4);
  assert.equal(first.grid[k],'V');
  first.fox=k-1;planted=T.step(first,4);planted.left=1;planted.fox=s.grid.indexOf('E');
  const last=T.step(planted,4);
  assert.equal(last.grid[k],'v');
});
test('invalid, oversized, nonnumeric and post-finish saves are refused',()=>{
  for(const [id,route] of [[12,'0'],[null,''],[1,'abc'],[0,{}],[0,'4'.repeat(1025)],[0,solutions[0]+'1'],[0,'44440']])assert.equal(T.play(id,route),null);
});
test('all three islands have symmetric supplies, geometry, abilities and retreats',()=>{
  for(let seed=0;seed<60;seed++){
    const s=E.create({seed,duel:true});
    const [p,b]=s.actors.filter(a=>a.alive);
    assert.equal(b.id,seed%3+1);assert.equal(s.remaining,60);
    for(const k of ['speed','hp','capacity','range','shield'])assert.equal(p[k],b[k]);
    for(const row of s.tiles)assert.deepEqual(row,row.slice().reverse());
    for(const i of s.items)assert.ok(s.items.some(j=>j.x===12-i.x&&j.y===i.y&&j.type===i.type));
    for(const a of [p,b]){
      assert.ok(E.walkable(s,a.x,a.y));
      const f={id:-1,x:a.x,y:a.y,range:a.range,explodeAt:E.FUSE};
      assert.ok(E.escapePath(s,a,E.hazards(s,f),f));
    }
  }
});
test('time-ordered danger predicts a later crossing through a removed crate without mutations',()=>{
  const s=E.create({seed:55});
  for(let y=1;y<10;y++)for(let x=1;x<12;x++)s.tiles[y][x]=E.FLOOR;
  s.tiles[4][4]=E.CRATE;
  s.bombs=[{x:4,y:3,range:2,id:1,ownerId:1,explodeAt:.1},{x:3,y:4,range:4,id:2,ownerId:0,explodeAt:1}];
  const before=JSON.stringify(s),danger=E.hazards(s);
  assert.deepEqual(danger.get(E.key(6,4)),[[1,1+E.FLAME]]);assert.equal(JSON.stringify(s),before);
  E.start(s);for(let i=0;i<42;i++)E.step(s,.025,{noAI:true});
  assert.ok(s.flames.some(f=>f.x===6&&f.y===4));
});
test('duel result ends the run and cannot advance to a classic grove',()=>{
  const s=E.create({seed:7,duel:true});E.start(s);
  s.actors.slice(1).forEach(a=>a.alive=false);E.step(s,.025);
  assert.equal(s.mode,'complete');assert.equal(E.next(s),null);
});
