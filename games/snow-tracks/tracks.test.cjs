const T=require('./tracks.js'),test=require('node:test'),assert=require('node:assert/strict');
test('72 cases and a year of daily tracks have unique, physically ordered answers',()=>{
 const seen=new Set();
 for(let d=-72;d<365;d++){
  const i=d<0?d+72:18+d%54, day=d<0?0:d+1;
  const m=T.make(i,day),answers=T.solve(m);
  assert.equal(answers.length,1);
  const [a]=answers;
  assert(T.check(m,a).ok);
  if(!day)seen.add(JSON.stringify([m.paths,m.clues]));
  const footprints=new Map();
  for(let t=0;t<a.length;t++)m.paths[a[t]].forEach((cell,j)=>{
   const v=t+(m.timed?j:0);
   if(footprints.has(cell)){
    const prev=footprints.get(cell);
    const c=m.clues.find(x=>x.kind==='print'&&x.cell===cell);
    assert.notEqual(prev.v,v);
    assert.equal(c.b,prev.v>v?prev.a:a[t]);
   }
   footprints.set(cell,{a:a[t],v});
  });
 }
 assert.equal(seen.size,72);
});
test('Every hint points at one justified placement. Bad and partial orders fail.',()=>{
 for(let i=0;i<72;i++){
  const m=T.make(i),a=T.solve(m)[0];
  assert(!T.check(m,a.slice(1)).ok);
  assert(!T.check(m,a.map(()=>a[0])).ok);
  assert(!T.check(m,a.slice().reverse()).ok);
  let p=[];
  for(const animal of a){
   const h=T.hint(m,p);
   assert.equal(h.index,p.length);
   assert.equal(h.animal,animal);
   const possible=T.solve({...m,clues:h.clues.map(k=>m.clues[k])},p);
   assert(possible.length&&possible.every(o=>o[p.length]===animal));
   p.push(animal);
  }
  assert.equal(T.hint(m,p),null);
 }
});
