const test = require('node:test');
const assert = require('node:assert/strict');
const F = require('./field.js');

const view = { w: 800, h: 480 };
const centered = b => ({ x: b.x, y: b.y, ...F.frame });
function exposure(time, focus=1) {
  const b=F.pose(0,time,view);
  return F.score(b,centered(b),focus,F.leaves(0,view));
}

test('an empty scene, an out-of-frame bird and a fully covered bird all score zero',()=>{
  const b=F.pose(0,4.8,view);
  assert.equal(F.pose(0,1.5,view),null);
  assert.equal(F.score(null,centered(b),1,[]).total,0);
  assert.equal(F.score(b,{...centered(b),x:567},1,[]).total,0);
  assert.equal(F.score(b,centered(b),1,[{...b,rx:80,ry:80,angle:0}]).total,0);
});
test('the actual foreground leaves cover half the arriving robin, scoring 40 of 80',()=>{
  const half=exposure(2.6);
  assert.ok(half.visible>.49 && half.visible<.52);
  assert.deepEqual([half.position,half.clarity,half.action,half.total],[20,20,0,40]);
  assert.equal(exposure(3.6).total,80);
});
test('centering, focus and characteristic motion are independent and bounded',()=>{
  const b=F.pose(0,4.8,view);
  assert.equal(exposure(4.8).total,100);
  assert.equal(exposure(4.8,0).total,60);
  const side=F.score(b,{...centered(b),x:b.x+32},1,[]);
  assert.ok(side.position<40);
  assert.deepEqual([side.clarity,side.action],[40,20]);
});
test('rapid shutter presses each add one exposure until the roll is exhausted',()=>{
  const s=F.outing();for(let i=1;i<=6;i++){
    assert.ok(F.shoot(s,view));assert.equal(s.shots.length,i);assert.equal(s.film,6-i);
  }
  assert.equal(F.shoot(s,view),null);assert.equal(s.shots.length,6);
  assert.equal(F.outing().film,6);
});
test('every bird can be seen, focused and photographed in action on a single roll',()=>{
  const s=F.outing(()=>.4), seen=new Set();
  for (let n=0;n<6;n++){
    const i=F.current(s);seen.add(i);
    assert.equal(F.pose(i,0,view),null);
    s.time=4;s.focusing=true;
    for(let t=0;t<65;t++){
      const b=F.pose(i,s.time,F.fieldView(s,view));F.aimAt(s,b.x,b.y,view);F.tick(s,.016,view);
    }
    const b=F.pose(i,s.time,F.fieldView(s,view));F.aimAt(s,b.x,b.y,view);
    assert.equal(F.shoot(s,view).total,100);
    F.tick(s,F.visitEnd-s.time+.01,view);
    if(n<5)assert.equal(s.focus,0);
  }
  assert.equal(seen.size,6);assert.equal(s.film,0);
});
test('leaving the subject loses focus, the next bird requires a new focus request',()=>{
  const s=F.outing();s.time=4.8;s.focusing=true;
  for(let i=0;i<60;i++)F.tick(s,.016,view);
  assert.equal(s.focus,1);F.aimAt(s,730,410,view);
  for(let i=0;i<60;i++)F.tick(s,.016,view);
  assert.equal(s.focus,0);F.tick(s,F.visitEnd-s.time+.1,view);assert.equal(s.focusing,false);
});
test('viewfinder stays inside both landscape and portrait scenes',()=>{
  const s=F.outing();
  for(const v of [F.world(286,416),F.world(800,228)]){
    F.aimAt(s,-100,2000,v); const c=F.viewfinder(s,v);
    assert.ok(Math.abs(c.x-c.w/2)<1e-6);assert.ok(Math.abs(c.y-(v.h-c.h/2))<1e-6);
  }
});

const J=require('./journal.js');
test('a third leaves room in the direction of gaze, in both directions',()=>{
  for(const i of [0,1]){
    const b=F.pose(i,4.9,view),a=centered(b),off=b.face*F.frame.w/6;
    assert.equal(F.score(b,{...a,x:b.x+off},1,[]).total,100);
    assert.equal(F.score(b,{...a,x:b.x+off},1,[]).lead,true);
    assert.ok(F.score(b,{...a,x:b.x-off},1,[]).position<35);
  }
});
function solve(route,g,v,seed=7){
  let random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const s=F.outing(random,true,route,g.target);
  for(let j=0;j<6;j++){
    const i=F.current(s);
    const lead=g.style===1||g.style===2&&j%2===1;
    s.time=3.25;s.focusing=true;
    let result;
    // Aim every 20 ms through two possible gestures. Use the first qualifying shot.
    for(let step=0;step<316;step++){
      const b=F.pose(i,s.time,F.fieldView(s,v));
      F.aimAt(s,b.x+(lead?b.face*F.frame.w/6:0),b.y,v);
      const q=F.score(b,F.viewfinder(s,v),s.focus,F.leaves(i,F.fieldView(s,v)));
      if(q.action===20&&q.position>=35&&q.total>=g.min&&q.lead===lead){
        result=F.shoot(s,v);break;
      }
      F.tick(s,.02,v);
    }
    assert.ok(result,'route '+route+' species '+i+' style '+g.style+' seed '+seed);
    assert.deepEqual(J.restoreShot(JSON.parse(JSON.stringify(result))),result);
    F.next(s);
  }
  assert.equal(F.stars(s.shots,g),3);
  return s;
}
test('all nine routes and 54 rotating daily briefs solve in six exposures on four shapes',()=>{
  const seen=new Set(), rotation=new Set();
  for(const v of [F.world(298,301),F.world(360,565),F.world(540,171),F.world(958,443)]){
    F.routes.forEach((pool,r)=>{
      assert.equal(new Set(pool).size,6);
      for(let seed=1;seed<=12;seed++){
        const s=solve(r,F.brief(r),v,seed*859);
        s.shots.forEach(p=>seen.add(p.index));
      }
    });
    for(let j=0;j<54;j++){
      const d=F.daily(new Date(2026,11,16+j,12));
      rotation.add(d.route+'-'+d.target);
      solve(d.route,F.brief(d.route,d),v,j+1);
    }
  }
  assert.equal(seen.size,18);assert.equal(rotation.size,54);
});
test('rare visitors have a guaranteed turn and return on every cycle',()=>{
  for(const i of F.rare){
    const where=F.routes.filter(pool=>pool.includes(i));assert.equal(where.length,1);
    const s=F.outing(Math.random,true,F.routes.indexOf(where[0]));
    for(let n=0;n<80;n++){
      const visits=new Set();
      for(let k=0;k<6;k++){
        visits.add(F.current(s));F.tick(s,F.visitEnd,view);
      }
      assert.equal(visits.size,6);assert.ok(visits.has(i));
    }
  }
});
test('duplicates cannot satisfy diversity; blank shots affect film but earn nothing',()=>{
  const g=F.brief(0),s=solve(0,g,view);
  assert.equal(F.progress(Array(6).fill(s.shots[0]),g)[0][0],1);
  const empty=F.outing();
  for(let i=0;i<6;i++)F.shoot(empty,view);
  assert.equal(F.stars(empty.shots,g),0);
});
test('legacy scores, malformed saves, complete archives, replay and day change',()=>{
  const data={[J.legacy]:'[91,100,40,23,"70",null]'},get=k=>data[k],set=(k,v)=>data[k]=v;
  const day=F.daily(new Date(2026,11,16)),book=J.load(get,day);
  assert.deepEqual(book.best.slice(0,6),[91,100,40,0,0,0]);assert.equal(book.album.filter(Boolean).length,0);
  for(let r=0;r<9;r++){
    const s=solve(r,F.brief(r),view);book.state=s;
    const frames=s.shots.splice(0);
    for(const frame of frames){s.shots.push(frame);s.film=6-s.shots.length;J.record(book,day)}
  }
  J.save(book,set);
  const restored=J.load(get,day);
  assert.equal(restored.album.filter(Boolean).length,18);
  assert.deepEqual(restored.records,Array(9).fill(3));
  assert.deepEqual(restored.state.shots,book.state.shots);
  assert.equal(J.load(get,F.daily(new Date(2026,11,17))).daily.stars,0);
  for(const invalid of ['{',null,'42','{"album":[null,{}],"records":"abc","state":{"route":"x"}}']){
    data[J.key]=invalid;const b=J.load(get,day);
    assert.equal(b.state.film,6);assert.equal(b.best[1],100);
  }
});

test('other tabs share records but not their live visit or remaining film',()=>{
  const d=F.daily(),a=J.load(()=>null,d),b=J.load(()=>null,d);
  b.state=solve(5,F.brief(5),view);J.record(b,d);
  J.merge(a,b);
  assert.equal(a.records[5],3);assert.equal(a.state.film,6);
  assert.equal(a.album.filter(Boolean).length,1);
});
