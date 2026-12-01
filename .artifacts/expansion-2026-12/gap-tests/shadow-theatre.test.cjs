const{test}=require('node:test');const assert=require('node:assert/strict');const vm=require('node:vm');const{source}=require('./helpers.cjs');
// Pure scoring is tested independently of Canvas rasterization; raster/image picking remains browser QA.
const text=source('games/shadow-theatre/game.js');const compare=vm.runInNewContext(text.slice(0,text.indexOf('(() => {'))+';compareShadowMasks');
function mask(n,filled){const out=new Uint8ClampedArray(n*4);for(const i of filled)out[i*4+3]=255;return out;}
test('shadow completion accepts 86% coverage, rejects missing/extra silhouette and counts union pixels',()=>{
  const target=mask(200,Array.from({length:100},(_,i)=>i));
  assert.equal(compare(target,100,target).matched,true);assert.equal(compare(target,100,mask(200,[])).matched,false);
  assert.equal(compare(target,100,mask(200,Array.from({length:85},(_,i)=>i))).matched,false);
  assert.equal(compare(target,100,mask(200,Array.from({length:86},(_,i)=>i))).matched,true);
  assert.equal(compare(target,100,mask(200,Array.from({length:116},(_,i)=>i))).matched,true);
  assert.equal(compare(target,100,mask(200,Array.from({length:117},(_,i)=>i))).matched,false);
});
test('shadow alpha threshold ignores faint outline pixels and disjoint silhouettes never match',()=>{
  const target=mask(4,[0,1]),actual=mask(4,[0,1]);actual[3]=127;assert.equal(compare(target,2,actual).coverage,.5);actual[3]=128;assert.equal(compare(target,2,actual).matched,true);
  const other=compare(target,2,mask(4,[2,3]));assert.equal(other.coverage,0);assert.equal(other.spill,1);assert.equal(other.matched,false);
});
