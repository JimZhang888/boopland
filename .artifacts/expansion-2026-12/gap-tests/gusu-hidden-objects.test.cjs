const{test}=require('node:test');const assert=require('node:assert/strict');const{closure}=require('./helpers.cjs');
function setup(reduced=true){return closure('games/gusu-hidden-objects/game.js','  new ResizeObserver(frame)',
  '{ids,routes,reset,activate,currentSpot,hit,closeSheet,get state(){return state;},get sheet(){return sheetType;}}',{
  dependencies:['games/gusu-hidden-objects/drawing.js'],overrides:'paint=()=>{};refresh=()=>{};frame=()=>{};notice=()=>{};renderSheet=()=>{};',extra:{matchMedia:()=>({matches:reduced})}});}
test('hidden objects enforce prerequisite interactions and collect all eight once',()=>{
  const {api:E}=setup();E.reset();for(const id of E.ids){const route=E.routes[id];E.activate(id,route.at(-1));assert.equal(E.state.found.has(id),false);
    for(const step of route){const target=E.hit(step.x,step.y);assert.ok(target);assert.equal(target.id,id);assert.equal(target.step.action,step.action);E.activate(id,step);}
    assert.equal(E.state.found.has(id),true);const count=E.state.found.size;E.activate(id,route.at(-1));assert.equal(E.state.found.size,count);
  }
  assert.equal(E.state.found.size,8);assert.equal(E.sheet,'won');assert.equal(E.hit(-1000,-1000),null);E.closeSheet();E.reset();assert.equal(E.state.found.size,0);assert.equal(E.currentSpot('cat').action,'bell');
});
test('hidden cat cannot skip its sailing lock and restart clears the old boat timer',()=>{
  const {api:E,flush}=setup(false);E.reset();const r=E.routes.cat;E.activate('cat',r[0]);assert.equal(E.state.sailing,true);E.activate('cat',r[1]);assert.equal(E.state.curtain,undefined);flush();E.activate('cat',r[1]);E.activate('cat',r[2]);assert.equal(E.state.found.has('cat'),true);
  E.reset();E.activate('cat',r[0]);E.reset();flush();assert.equal(E.state.found.size,0);assert.equal(E.state.bell,undefined);assert.equal(E.currentSpot('cat').action,'bell');
});
