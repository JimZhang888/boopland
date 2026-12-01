const {test}=require('node:test');
const assert=require('node:assert/strict');
const E=require('../../../games/last-ferry/puzzles.js');
function oracle(level){
  const queue=[{east:0,side:0,path:[]}],seen=new Set(['0:0']);
  for(const s of queue){
    if(s.east===level.all)return s.path;
    const available=s.side?s.east:level.all^s.east;
    for(let m=1;m<=level.all;m++){
      if((m&available)!==m)continue;
      const ids=level.pieces.filter((_,i)=>m&(1<<i));
      if(!ids.some(x=>level.rowers.includes(x))||ids.reduce((a,id)=>a+E.items[id].weight,0)>level.capacity)continue;
      const east=s.east^m;
      if([east,level.all^east].some(bank=>{
        const people=level.pieces.filter((id,i)=>!E.items[id].cargo&&(bank&(1<<i)));
        return people.length===2&&level.pairs.some(pair=>pair.every(id=>people.includes(id)));
      }))continue;
      const key=east+':'+(1-s.side);if(seen.has(key))continue;seen.add(key);
      queue.push({east,side:1-s.side,path:[...s.path,m]});
    }
  }return null;
}
for(const [i,l]of E.levels.entries())test('ferry '+(i+1)+': independently solved minimum route replays and fully undoes',()=>{
  const route=oracle(l);assert.ok(route&&route.length);assert.equal(E.shortest(l).length,route.length);
  const s=E.newGame();
  for(const m of route){s.selected=m;const next=E.sail(l,s);assert.equal(next.error,undefined);assert.ok(s.east>=0&&s.east<=l.all);}
  assert.equal(s.east,l.all);assert.equal(s.history.length,route.length);
  for(const m of route)assert.equal(E.undo(s),true);
  assert.equal(s.east,0);assert.equal(s.eastbound,true);assert.equal(E.undo(s),false);
});
test('ferry invalid manifests leave both banks and history unchanged',()=>{
  const l=E.levels[1],s=E.newGame();
  assert.equal(E.sail(l,s).error,'empty');
  s.selected=1<<l.pieces.indexOf('tea');assert.equal(E.sail(l,s).error,'noPilot');
  s.selected=l.all;assert.equal(E.sail(l,s).error,'over');
  assert.equal(s.east,0);assert.equal(s.history.length,0);
  s.selected=1;assert.equal(E.sail(l,s).error,undefined);
  s.selected=2;assert.equal(E.sail(l,s).error,'wrongShore');assert.equal(s.history.length,1);
});
