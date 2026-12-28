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
    const y=L.h/2,post=i<4?0:i===4?3:1;
    const strokes=L.guide.map((e,j)=>{
      if(upgrades[i]?.includes(j))return [...e.slice(0,4),post===3?3:1];
      // Save weight on internal crossbars, then reinforce the actual deck.
      return i>=5&&e[1]===e[3]?[...e.slice(0,4),0]:e;
    });
    strokes.push([-1,y,-1,y+1,post],[1,y,1,y+1,post],[-1,y+1,1,y+1,i<4?0:1],[-1,y,1,y+1,0]);
    if(i===11)strokes.push([4,0,1,6,2],[-4,0,-1,2,1]);
    const edges=draw(L,strokes);
    const s=testLoad(L,edges);
    assert.equal(T.stars(L,s.h,s.held),3,'held '+s.held);
  });
}
test('A diagonal brace prevents the initial sway failure without adding height',()=>{
  const L=T.levels[0],a=testLoad(L,L.start),b=testLoad(L,L.guide);
  assert.deepEqual([a.h,a.failed.reason],[12,'sway']);
  assert.ok(a.held<L.load);
  assert.deepEqual([b.h,b.held,b.failed.reason],[12,9,'buckle']);
  assert.equal(b.failed.bar.i,5);
  assert.equal(T.cost(L.guide),264);
});
test('40 m designs can be constructed stroke by stroke and tested without score overrides',()=>{
  const L=T.levels.at(-1);
  for(const wide of [false,true]){
    const edges=draw(L,T.example(wide)),s=testLoad(L,edges);
    assert.equal(s.h,40);assert.equal(s.held,wide?78.9:12.1);
    assert.ok(s.failed.load>s.held);
    assert.equal(T.stars(L,s.h,s.held),0);
  }
});
test('Free load increases every tick past both a broken strut and 120 t until the deck fails',()=>{
  const L=T.levels.at(-1),edges=draw(L,T.loadExample());
  const s=T.make(edges,L);
  while(!s.failed){
    const lastLoad=s.load,lastHeld=s.held;
    T.step(s);
    assert.ok(!s.stop && s.tick<30000);
    assert.ok(s.load>lastLoad);
    assert.ok(s.held>=lastHeld && s.held<=s.load);
    if(s.tick*T.dt<.5)assert.equal(s.held,0);
  }
  assert.ok(s.firstBreak.load<120 && s.held>120);
  assert.equal(s.failed.reason,'deckBreak');
  // The plate is already in motion at failure. A high instantaneous reading
  // is not necessarily a stable load even half a second before collapse.
  const t=s.tick*T.dt-.5;
  assert.ok(s.held<=t*(1+t/4));
  assert.equal(s.held,121.6);
  assert.equal(s.failed.bar,s.firstBreak.bar);
  const {load,held}=s;
  for(let i=0;i<600;i++)T.step(s);
  assert.equal(s.stop,'end');
  assert.equal(s.load,load);
  assert.equal(s.held,held);
});
test('Unattached platforms never earn free-build load while falling',()=>{
  const s=testLoad(T.levels.at(-1),[[-1,20,1,20,1]]);
  assert.equal(s.failed.reason,'drop');
  assert.equal(s.held,0);
});
test('Free build accepts 360 members, rejects a 361st and still allows material changes',()=>{
  const L=T.levels.at(-1),xs=[-4,-3,0,3,4],strokes=[];
  // Twenty floors of five posts, four beams and nine braces each.
  for(let y=1;y<=20;y++){
    for(const [i,x] of xs.entries()){
      for(const foot of xs.slice(Math.max(i-1,0),i+2))strokes.push([foot,y-1,x,y,1]);
      if(i)strokes.push([xs[i-1],y,x,y,0]);
    }
    strokes.push([-4,y-1,0,y,1]);
  }
  const edges=draw(L,strokes);
  assert.equal(edges.length,360);
  assert.equal(T.add(edges,[4,19,0,20,1],L).error,'full');
  assert.deepEqual(edges,strokes);
  const swap=T.add(edges,[-4,19,-4,20,0],L);
  assert.equal(swap.edges.length,360);
  assert.ok(testLoad(L,edges).held>0);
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
const free=T.levels.at(-1);
const close=(a,b,eps=1e-8)=>assert.ok(Math.abs(a-b)<eps,a+' vs '+b);
function threePosts(material=0,top=0){
  return draw(free,[...[-3,0,3].map(x=>[x,0,x,2,material]),[-3,2,3,2,top],
    [0,0,3,2,0],[0,0,-3,2,0]]);
}
function atLoad(edges,offset=0){
  const s=T.make(edges,{...free,offset});
  for(let i=0;i<1500;i++)T.step(s);
  close(s.load,4.0625);
  return s;
}
test('An unevenly divided deck conserves load and moment at every offset',()=>{
  const e=draw(free,[[-4,3,-1,3,0],[-1,3,0,3,1],[0,3,4,3,3]]);
  for(const offset of [-.45,-.22,-.06,0,.04,.24,.46]){
    const s=T.make(e,{...free,offset});
    close(s.contacts.reduce((sum,p)=>sum+p.share,0),1);
    close(s.contacts.reduce((sum,p)=>sum+p.share*p.X,0),8*offset);
    assert.ok(s.contacts.every(p=>p.share>0));
  }
});
test('Centred load reaches the middle post. No wind, no lateral bias or edge-first break',()=>{
  const edges=threePosts(),s=atLoad(edges);
  const [a,b,c]=s.bars;
  close(a.force,c.force);
  close(s.contacts[1].x,0);
  assert.ok(-b.force>3.8&&Math.abs(a.force)<.4);
  const reversed=edges.map(([x,y,X,Y,m])=>[X,Y,x,y,m]).reverse();
  for(const trial of [edges,reversed]){
    const run=testLoad(free,trial),bar=run.firstBreak.bar;
    assert.equal(run.firstBreak.reason,'buckle');
    assert.equal(bar.a.X,0);assert.equal(bar.b.X,0);
    assert.equal(run.firstBreak.bars.length,1);
  }
});
test('Mirror the load and the reactions and tray deflections mirror too',()=>{
  const left=atLoad(threePosts(),-.25),right=atLoad(threePosts(),.25);
  for(let i=0;i<3;i++)close(left.bars[i].force,right.bars[2-i].force);
  close(left.left.y,right.right.y);
  assert.ok(right.bars[0].force>0&&right.bars[2].force<0);
  assert.equal(right.contacts.length,2);
});
test('Symmetric simultaneous failures are kept as a pair in both drawing orders',()=>{
  const e=draw(free,[[-3,0,-3,2,0],[3,0,3,2,0],[0,0,-3,2,0],[0,0,3,2,0],[-3,2,3,2,1]]);
  const a=testLoad(free,e),b=testLoad(free,e.slice().reverse());
  assert.equal(a.firstBreak.tick,b.firstBreak.tick);
  for(const s of [a,b])assert.deepEqual(s.firstBreak.bars.map(b=>b.a.X).sort(),[-3,3]);
});
test('The three-post example stays symmetric with mixed materials under eccentric loads',()=>{
  for(const post of [0,1,3])for(const beam of [0,1,3]){
    const edges=draw(free,T.postExample(post,beam));
    for(const offset of [.1,.25,.4]){
      const a=testLoad({...free,offset},edges),b=testLoad({...free,offset:-offset},edges);
      assert.equal(a.held,b.held);
      assert.equal(a.failed.tick,b.failed.tick);
      assert.equal(a.firstBreak?.reason,b.firstBreak?.reason);
    }
  }
});
test('Concrete carries more compression, less tension and more dead weight than steel',()=>{
  const post=m=>testLoad(free,threePosts(m,1));
  const wood=post(0),steel=post(1),concrete=post(3);
  assert.equal(concrete.bars[1].compression,42);
  assert.equal(concrete.held,41.8);
  assert.ok(concrete.held>steel.held&&steel.held>wood.held);
  assert.equal(concrete.firstBreak.reason,'buckle');
  assert.ok(concrete.bars[0].a.weight>steel.bars[0].a.weight);
  const tie=m=>testLoad(free,draw(free,[[0,0,-1,1,1],[0,0,1,1,1],[-1,1,1,1,m]]));
  const weak=tie(3);
  assert.equal(weak.firstBreak.reason,'pull');
  assert.ok(weak.held<tie(0).held&&tie(0).held<tie(1).held);
});
test('Short concrete beam fails in shear, long one in bending. Steel improves both',()=>{
  const trial=(x,m)=>testLoad(free,draw(free,[[0,0,-x,1,1],[0,0,x,1,1],
    [-3,0,-x,1,1],[3,0,x,1,1],[-x,1,x,1,m]]));
  const a=trial(1,3),b=trial(2,3);
  assert.equal(a.firstBreak.reason,'shear');
  assert.equal(b.firstBreak.reason,'bend');
  assert.ok(b.held<a.held&&a.held<trial(1,0).held);
  assert.ok(a.held<trial(1,1).held&&b.held<trial(2,1).held);
});
test('For a simply supported beam the shear and bending match uniform patch loading',()=>{
  const s=atLoad([[-3,0,-3,2,1],[3,0,3,2,1],[0,0,3,2,1],[0,0,-3,2,1],[-3,2,3,2,1]]);
  const b=s.plate.spans[0],w=s.plate.shoe.hi-s.plate.shoe.lo;
  close(b.shear,(s.load+b.m.weight*b.d)/2);
  close(b.moment,s.load*(2*b.d-w)/8+b.m.weight*b.d**2/8);
  assert.ok(T.beamSag(b,.5)<0);
});
test('A loose piece cannot brace a rectangular mechanism or steal the first failure',()=>{
  const frame=[[-3,0,-3,2,1],[3,0,3,2,1],[-3,2,3,2,1]];
  const a=testLoad(free,frame),b=testLoad(free,[...frame,[-4,0,-5,1,1]]);
  assert.equal(a.held,b.held);
  assert.ok(a.held<testLoad(free,[...frame,[0,0,-3,2,1]]).held);
  const run=testLoad(free,[...threePosts(),[4,0,5,18,3]]);
  assert.equal(run.firstBreak.bar.i,1);
});
test('Translations provide matching placeholders and a label for each binding',()=>{
  let labels;
  const read=f=>fs.readFileSync(__dirname+'/'+f,'utf8');
  vm.runInNewContext(read('translations.js'),{BooplandI18n:{register:(k,d)=>{labels=d;}}});
  assert.equal(Object.keys(labels).length,14);
  const args=s=>Array.from(s.matchAll(/\{\w+\}/g),m=>m[0]).sort();
  for(const d of Object.values(labels)){
    for(const m of T.types)assert.ok(d[m.name]);
    for(const k of ['buckle','pull','shear','bend','deckBreak','first'])assert.ok(d[k]);
    for(const k of Object.keys(labels.en)){
      assert.ok(d[k],k);assert.deepEqual(args(d[k]),args(labels.en[k]));
    }
    for(const [,k] of read('index.html').matchAll(/data-i18n(?:-title|-label)?="(?:tower\.)?([\w]+)"/g))assert.ok(d[k],k);
  }
});
