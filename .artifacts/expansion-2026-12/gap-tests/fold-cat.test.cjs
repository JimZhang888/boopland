const {test}=require('node:test');const assert=require('node:assert/strict');const {load}=require('./helpers.cjs');
const E=load(['games/fold-cat/puzzle.js'],'FoldCatPuzzle');
for(const [i,p]of E.pages.entries())test('fold page '+(i+1)+': hints yield a legal finish with no folding through the cat',()=>{
  let pos=p.start,heading=null,mask=0,moves=0;
  function walk(){let next;for(let safe=0;safe<100;safe++){next=E.nextStep(p,pos,heading,mask);if(!next)return;pos=next.pos;heading=next.heading;}assert.fail('walking cycle');}
  walk();
  while(pos!==p.goal&&moves++<50){const id=E.hint(p,pos,heading,mask);assert.equal(typeof id,'number');assert.equal(E.onStrip(p.folds[id],pos),false);mask^=1<<id;walk();}
  assert.equal(pos,p.goal);assert.equal(E.nextStep(p,pos,heading,mask),null);assert.equal(E.hint(p,pos,heading,mask),null);
});
test('folded strip is skipped only while folded and heading prevents backtracking',()=>{
  const p=E.pages[0];assert.equal(E.nextStep(p,'11',null,0),null);
  const step=E.nextStep(p,'11',null,1);assert.equal(step.pos,'31');
  assert.equal(E.nextStep(p,'31','E',1).pos,'41');assert.equal(E.onStrip(p.folds[0],'21'),true);
});
