const R=require('./river.js'), levels=require('./levels.js'), assert=require('node:assert/strict');
assert.equal(levels.length,196);
assert.equal(new Set(levels.map(l=>JSON.stringify(l))).size,levels.length);
// Independent search by placement layers. Exhaust each zero-cost closure before advancing.
function minimum(b){
  const seen=new Set();let queue=[b.initial];
  for(let n=0;queue.length;n++){
    const next=[];
    while(queue.length){
      const s=queue.pop(),key=R.key(s);
      if(seen.has(key))continue;
      seen.add(key);
      if(s.p===b.goal)return n;
      for(const a of R.actions(b,s))(a.kind==='lay'?next:queue).push(a.state);
    }
    queue=next;
  }
  return Infinity;
}
let max=0;
const totals={};
for(const [index,l] of levels.entries()){
  const b=R.build(l),sol=R.solve(b);
  assert.equal(sol.cost,l.par);
  assert.equal(minimum(b),l.par);
  max=Math.max(max,sol.visited);
  let s=b.initial;
  const kinds=new Set();
  for(const a of sol.path){
    const legal=R.actions(b,s);assert.ok(legal.some(k=>R.id(k)===R.id(a)));
    assert.equal(s.wood.length+Number(!!s.hand),l.planks.length);
    const used=R.occupied(b,s);
    for(const id of used){
      assert.ok(b.edges[id]);
      assert.ok(used.every(k=>k===id||!b.edges[id].block.includes(k)));
      if(l.float)assert.ok(!R.touches(b.edges[id],l.float[1-s.raft]));
    }
    if(a.kind==='lay')assert.equal(s.hand,R.length(s.p,a.to));
    if(a.kind==='float')assert.ok(!used.some(id=>R.touches(b.edges[id],s.p)));
    if(a.kind==='break')assert.ok(!s.broken&&a.state.broken);
    if(a.kind==='turn')assert.equal(s.p,l.pivot[0]);
    if(index<100)totals[a.kind]=(totals[a.kind]||0)+1;
    kinds.add(a.kind);s=a.state;
  }
  if(l.float)assert.ok(kinds.has('float'));
  if(l.pivot)assert.ok(kinds.has('turn'));
  if(l.weak)assert.ok(kinds.has('break'));
  assert.equal(s.p,b.goal);assert.deepEqual(R.actions(b,s),[]);
}
assert.equal(R.solve(R.build({posts:[2,32],planks:[]})),null);
const trap=R.build(levels[60]);
let s=R.actions(trap,trap.initial).find(a=>a.kind==='walk').state;
s=R.actions(trap,s).find(a=>a.kind==='break').state;
assert.equal(R.solve(trap,s),null,'crossing empty-handed strands the cub');
const cross=R.build({posts:[2,7,15,19,27,32],planks:[[15,19],[27,32]]});
assert.ok(cross.edges[R.pair(7,27)].block.includes(R.pair(15,19)));
global.BooplandI18n={languages:['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it'].map(code=>({code})),register(scope,dict){
 for(const lang of this.languages)for(const msg of Object.keys(dict.en)){
   assert.ok(dict[lang.code][msg],lang.code+msg);
   assert.deepEqual(dict[lang.code][msg].match(/\{\w+\}/g),dict.en[msg].match(/\{\w+\}/g));
 }
 console.log('messages',Object.keys(dict.en).length);
}};
require('./words.js');
console.log({verified:levels.length,max,totals});
