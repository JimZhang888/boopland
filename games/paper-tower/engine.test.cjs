'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const T=require('./engine.js');

function draw(L,strokes) {
  let edges=[];
  for(const stroke of strokes){
    const result=T.add(edges,stroke,L);
    assert.ok(!result.error,stroke+' '+result.error);
    edges=result.edges;
  }
  return edges;
}
function testLoad(L,edges,extend=true) {
  const s=T.make(edges,L);
  while(!s.stop){
    T.step(s);
    if(extend&&s.stop==='pass')T.push(s);
    assert.ok(s.tick<100000);
  }
  assert.ok(s.joints.every(p=>Number.isFinite(p.x+p.y)));
  return s;
}
for(const [i,L] of T.levels.slice(0,-1).entries()){
  test('Level '+(i+1)+' guide meets both targets',()=>{
    const s=testLoad(L,draw(L,L.guide),false);
    assert.equal(s.stop,'pass');assert.equal(s.held,L.load);assert.equal(s.h,L.h);
  });
  test('Level '+(i+1)+' has a three-star solution inside its budget',()=>{
    const upgrades={2:[6],4:[10,14],6:[5,9,6,10],7:[13,17,9]};
    const y=L.h/2,post=i<4?0:1;
    const strokes=L.guide.map((e,j)=>upgrades[i]?.includes(j)?[...e.slice(0,4),1]:e);
    strokes.push([-1,y,-1,y+1,post],[1,y,1,y+1,post],[-1,y+1,1,y+1,0],[-1,y,1,y+1,0]);
    const edges=draw(L,strokes);
    const s=testLoad(L,edges);
    assert.equal(T.stars(L,s.h,s.held),3,'held '+s.held);
  });
}
test('A diagonal brace raises the first tower from 1 t to 8 t without adding height',()=>{
  const L=T.levels[0],a=testLoad(L,L.start),b=testLoad(L,L.guide);
  assert.deepEqual([a.h,a.held,a.failed.reason],[12,1,'sway']);
  assert.deepEqual([b.h,b.held,b.failed.reason],[12,8,'buckle']);
  assert.equal(b.failed.bar.i,6);
  assert.equal(T.cost(L.guide),264);
});
test('40 m designs can be constructed stroke by stroke and tested without score overrides',()=>{
  const L=T.levels.at(-1);
  for(const wide of [false,true]){
    const edges=draw(L,T.example(wide)),s=testLoad(L,edges);
    assert.equal(s.h,40);assert.equal(s.held,wide?74:14);
    assert.equal(T.stars(L,s.h,s.held),0);
  }
});
test('Only horizontal rigid members set the deck. Adjacent segments form one rail.',()=>{
  const a=[[-1,4,0,4,1],[0,4,1,4,0],[0,4,0,9,1],[-2,6,2,6,2]];
  assert.deepEqual(T.deck(a),{l:-1,r:1,y:4});
  assert.equal(T.deck(a.slice(2)),null);
  assert.equal(T.make([],T.levels[0]),null);
});
test('A floating tray fails and a single spike cannot bypass a height goal',()=>{
  const L=T.levels[0];
  assert.equal(testLoad(L,[[-1,8,1,8,1]]).held,0);
  assert.equal(T.stars(L,10,120),0);assert.equal(T.stars(L,16,3),0);
});
test('Tension-only cables cannot act as pillars',()=>{
  const L=T.levels[0];
  const e=L.guide.map(b=>b[1]===b[3]?b:[...b.slice(0,4),2]);
  assert.equal(testLoad(L,e).held,0);
});
test('Joints split members in either drawing order, plain crossings do not',()=>{
  const L=T.levels.at(-1),a=[-2,3,2,3,0],b=[0,0,0,3,1];
  const one=draw(L,[a,b]),two=draw(L,[b,a]);
  assert.equal(one.length,3);
  assert.deepEqual(one.map(T.id).sort(),two.map(T.id).sort());
  assert.equal(draw(L,[a,[0,0,0,6,0]]).length,2);
  assert.equal(T.add(one,a,L).error,'same');
  const upgraded=T.add(one,a.slice(0,4).concat(1),L);
  assert.equal(upgraded.edges.length,3);assert.equal(upgraded.delta,40);
});
test('An over-budget edit is atomic and invalid anchors are rejected',()=>{
  const L=T.levels[0],e=structuredClone(L.guide);
  assert.equal(T.add(e,[-4,0,5,13,1],L).error,'over');
  assert.equal(T.add(e,[1,0,1,2,0],L).error,'anchor');
  assert.deepEqual(e,L.guide);
});
test('Translations provide matching placeholders and a label for each binding',()=>{
  let labels;
  const read=f=>fs.readFileSync(__dirname+'/'+f,'utf8');
  vm.runInNewContext(read('translations.js'),{BooplandI18n:{register:(k,d)=>{labels=d;}}});
  assert.equal(Object.keys(labels).length,8);
  const args=s=>Array.from(s.matchAll(/\{\w+\}/g),m=>m[0]).sort();
  for(const d of Object.values(labels)){
    for(const k of Object.keys(labels.en)){
      assert.ok(d[k],k);assert.deepEqual(args(d[k]),args(labels.en[k]));
    }
    for(const [,k] of read('index.html').matchAll(/data-i18n(?:-title|-label)?="(?:tower\.)?([\w]+)"/g))assert.ok(d[k],k);
  }
});
