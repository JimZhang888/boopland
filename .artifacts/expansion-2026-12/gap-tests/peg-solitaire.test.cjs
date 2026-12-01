const{test}=require('node:test');const assert=require('node:assert/strict');const{load}=require('./helpers.cjs');
const E=load(['games/peg-solitaire/puzzles.js'],'PegPuzzles');
for(const[i,b]of E.boards.entries())test('peg board '+(i+1)+': each legal jump consumes one peg; authored and cached routes finish',()=>{
  let s=b.initial,n=E.remaining(s);assert.equal(n,b.route.length+1);
  for(const m of b.route){assert.equal(E.legal(s,m),true);const before=s;s=E.jump(b,s,m.from.name,m.to.name);assert.equal(E.remaining(s),--n);assert.equal(E.jump(b,s,m.from.name,m.to.name),s);assert.notEqual(s,before);}
  assert.equal(E.remaining(s),1);assert.equal(E.jump(b,b.initial,'missing','D4'),b.initial);
  s=b.initial;for(let safe=0;E.remaining(s)>1&&safe<40;safe++){const search=E.search(b,s);let result;do{result=search.next();}while(!result.done);assert.ok(result.value);assert.equal(E.legal(s,result.value),true);s^=result.value.mask;}
  assert.equal(E.remaining(s),1);assert.equal(E.remaining(b.initial),b.route.length+1);
});
test('peg legal rule requires occupied source and middle with an empty target',()=>{
  const b=E.boards[0],m=b.jumps[0];assert.equal(E.legal(0n,m),false);assert.equal(E.legal(m.from.bit,m),false);assert.equal(E.legal(m.mask,m),false);assert.equal(E.legal(m.pair,m),true);
});
