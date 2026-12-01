const{test}=require('node:test');const assert=require('node:assert/strict');const{closure}=require('./helpers.cjs');
function setup(){return closure('games/woodblock-print/studio.js',"  surface.addEventListener('pointerdown'",
  '{works,assess,printBlock,undo,move,finished,current,select(id){state.selected=id;},reset(i){index=i;folios[i]=fresh(i);render();},get state(){return state;}}',{
    dependencies:['games/woodblock-print/art.js'],overrides:'render=()=>{work=works[index];state=folios[index];};renderOverlay=()=>{};'}).api;}
test('woodblock all four works can score exactly 100 and duplicate finishing print is ignored',()=>{
  const E=setup();for(const[i,w]of E.works.entries()){E.reset(i);for(let id=0;id<w.blocks.length;id++){E.select(id);Object.assign(E.current(),{x:0,y:0,angle:0,ink:w.ink[id]});E.printBlock();}
    assert.equal(E.finished(),true);assert.equal(Object.values(E.assess()).reduce((a,b)=>a+b,0),100);const n=E.state.layers.length;E.printBlock();assert.equal(E.state.layers.length,n);E.undo();assert.equal(E.finished(),false);assert.equal(E.state.layers.length,n-1);E.printBlock();assert.equal(E.finished(),true);
  }
});
test('woodblock position/angle limits, ink and print order affect score; restart clears layers',()=>{
  const E=setup();E.reset(0);E.move(100,-100,100);assert.equal(E.current().x,32);assert.equal(E.current().y,-32);assert.equal(E.current().angle,18);
  E.move(-100,100,-100);assert.equal(E.current().x,-32);assert.equal(E.current().y,32);assert.equal(E.current().angle,-18);
  for(const id of [2,1,0]){E.select(id);Object.assign(E.current(),{x:32,y:32,angle:18,ink:'invalid'});E.printBlock();}
  assert.equal(Object.values(E.assess()).reduce((a,b)=>a+b,0),0);E.reset(0);assert.equal(E.state.layers.length,0);E.undo();assert.equal(E.state.layers.length,0);assert.equal(E.finished(),false);
});
