const{test}=require('node:test');const assert=require('node:assert/strict');const{load}=require('./helpers.cjs');
const E=load(['games/post-office-99/routes.js'],'window.PostRoutes');
function solve(l){const q=[{at:l.start,via:0,stamps:[],nodes:[]}];for(const n of q){
  if(n.stamps.length===l.steps){if(n.at===l.stop&&n.via===l.via.length&&(!l.last||n.stamps.at(-1)===l.last))return n;continue;}
  for(const e of l.around[n.at])if(!e.closed)q.push({at:e.to,via:n.via+(l.via[n.via]===e.to?1:0),stamps:[...n.stamps,e.dir],nodes:[...n.nodes,e.to]});}return null;}
for(const[i,l]of E.levels.entries())test('post letter '+(i+1)+': independent route satisfies ordered landmarks and exact delivery length',()=>{
  const solution=solve(l);assert.ok(solution);assert.equal(E.inspect(l,solution.stamps).ok,true);
  assert.equal(E.inspect(l,solution.nodes.map(n=>l.nodes[n])).ok,true);
  for(let n=0;n<l.steps;n++){const result=E.inspect(l,solution.stamps.slice(0,n));assert.equal(result.ok,false);assert.equal(result.reason,'incomplete');}
  const bad=E.inspect(l,[...solution.stamps,'N']);assert.equal(bad.ok,false);
  assert.equal(E.inspect(l,['bogus']).reason,'notNear');assert.equal(E.inspect(l,[]).trail[0],l.start);
});
test('closed bridges cannot be crossed even when a landmark token points to them',()=>{
  for(const l of E.levels.filter(l=>l.closed?.length)){
    for(const r of l.roads.filter(r=>r.closed)){
      const modified={...l,start:r.from};assert.equal(E.inspect(modified,[l.nodes[r.to]]).reason,'bridgeShut');
    }
  }
});
