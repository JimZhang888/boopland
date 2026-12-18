const {test}=require('node:test');
const assert=require('node:assert/strict');
const {recipe,assess}=require('./engine.js');
const box=[[80,80,10],[320,80,10],[320,320,10],[80,320,10],[80,80,10]];
const target=recipe([box]),base=[80,80];
test('a single perimeter can lift from any edge',()=>{
 for(const origin of [[175,80],[320,275],base]){
   const check=assess([box],target,origin,true);
   assert.equal(check.score,100); assert(check.win);
 }
});
test('even a perfect outline cannot take a detached drop with it',()=>{
 const partial=[box,[[210,200,8]]];
 const check=assess(partial,target,base);
 assert.equal(check.cover,100);
 assert(!check.win);assert.equal(check.loose,1);
 const fixed=assess([...partial,[[210,200,8],[210,80,8]]],null,base);
 assert(fixed.win);
});
test('transitive and crossing contacts support the whole candy',()=>{
 const lines=[[[20,90,9],[300,90,9]],[[70,70,7],[70,210,7]],[[44,180,6],[290,180,6]]];
 assert.equal(assess(lines,null,[25,90]).held.size,3);
 assert.equal(assess(lines,null,[310,320]).held.size,0);
});
test('filled surfaces and overtracing cannot game the score',()=>{
 const paint=Array.from({length:25},(_,i)=>[[80,80+i*10,11],[320,80+i*10,11]]);
 for(const lines of [[box,...paint],[box,box],[box,box,box,box]]){
   const check=assess(lines,target,base);
   assert.equal(check.cover,100);
   assert(!check.win);
 }
});
test('short marks are not completed pieces',()=>{
 assert(!assess([[[100,100,14]]],null,[100,100]).win);
 assert(!assess([box.slice(0,3)],target,base).win);
});
test('master orders require a closer trace',()=>{
 const offset=box.map(([x,y,w])=>[x+14,y,w]);
 assert(assess([offset],target,[94,80]).win);
 assert(!assess([offset],target,[94,80],true).win);
});