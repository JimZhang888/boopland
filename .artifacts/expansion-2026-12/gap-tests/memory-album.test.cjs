const{test}=require('node:test');const assert=require('node:assert/strict');const{closure}=require('./helpers.cjs');
function setup(){return closure('games/memory-album/game.js',"  board.addEventListener('click'",'{shuffleDeck,newRound,flip,bestFor,get state(){return game;}}',{
  dependencies:['games/memory-album/art.js'],overrides:'refresh=()=>{};fitBoard=()=>{};flyToPocket=()=>{};'});}
test('memory each mode contains exactly two of each card; same-card and busy clicks do not score',()=>{
  const {api:E,flush}=setup();for(const n of [6,8,10,12]){E.newRound(n);const counts=new Map();for(const x of E.state.deck)counts.set(x,(counts.get(x)||0)+1);assert.equal(counts.size,n);assert.ok([...counts.values()].every(x=>x===2));}
  E.newRound(6);const other=E.state.deck.findIndex(x=>x!==E.state.deck[0]);E.flip(0);E.flip(0);assert.equal(E.state.flips,1);E.flip(other);assert.equal(E.state.phase,'showing');E.flip(1);assert.equal(E.state.flips,2);flush();assert.equal(E.state.phase,'play');assert.equal(E.state.faceUp.length,0);assert.equal(E.state.collected.length,0);
});
test('memory matching all pairs completes once and old delayed work cannot mutate a restarted board',()=>{
  const {api:E,flush,timers}=setup();E.newRound(6);const original=E.state.deck.slice();for(const id of new Set(original)){
    const pair=original.flatMap((x,i)=>x===id?[i]:[]);E.flip(pair[0]);E.flip(pair[1]);flush();assert.ok(E.state.collected.includes(id));
  }
  assert.equal(E.state.phase,'complete');assert.equal(E.state.flips,12);assert.equal(E.bestFor(6),12);E.flip(0);assert.equal(E.state.flips,12);
  E.newRound(6);E.flip(0);E.flip(E.state.deck.findIndex(x=>x!==E.state.deck[0]));const stale=[...timers.values()];E.newRound(8);stale.forEach(fn=>fn());assert.equal(E.state.count,8);assert.equal(E.state.flips,0);assert.equal(E.state.phase,'play');assert.equal(E.state.collected.length,0);
});
