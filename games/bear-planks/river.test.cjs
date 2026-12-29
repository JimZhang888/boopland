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
const Ink=require('./ink.js');
function checkButtons(b,s,legal,index) {
  for(const wide of [false,true]){
    const pos=n=>wide?[68+100*(6-R.y(n)),90+100*R.x(n)]:[56+100*R.x(n),90+100*R.y(n)];
    const [width,height]=wide?[754,552]:[512,752];
    const [px,py]=pos(s.p),marks=[];
    for(const a of legal){
      let [x,y]=pos(a.to);
      if(a.kind==='take'){
        x=(px+x)/2;y=(py+y)/2;
        if(R.length(a.to,s.p)===1){
          const [dx,dy]=Ink.liftOffset(width,px,py,x,y);
          x+=dx;y+=dy;
        }
      }
      const at='level '+(index+1)+' '+(wide?'wide ':'tall ')+R.id(a);
      assert.ok(x>=22&&y>=22&&x<=width-22&&y<=height-22,at);
      for(const other of marks)assert.ok(Math.hypot(x-other.x,y-other.y)>44,at+' overlaps '+other.name);
      marks.push({name:R.id(a),x,y});
    }
  }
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
    checkButtons(b,s,legal,index);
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
