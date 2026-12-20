
// Run from the repository with node games/firework-relay/balance.cjs
// Free-play inputs only. The in-game frozen demo has its own one-star cap.
'use strict';
const R=require('./relay.js');
const assert=require('node:assert/strict');
const rows=[];
for(let i=0;i<36;i++){
  const old=R.replayBoard(i,2),current=R.make(i),h=current.hint;
  const wins=(b,x,y,t)=>{
    const s=R.run(b.seeds,x,y,t);
    return Number(R.stars(b,s.count,s.depth)===3);
  };
  let before=0,center=0,aim=0,near=0;
  for(let frame=0;frame<480;frame++){
    const t=frame/60;
    before+=wins(old,180,210,t);
    center+=wins(current,180,210,t);
    aim+=wins(current,h.x,h.y,t);
  }
  for(let dt=-9;dt<=9;dt++)for(const dx of [-6,0,6])for(const dy of [-6,0,6]){
    near+=wins(current,h.x+dx,h.y+dy,(8+h.t+dt/60)%8);
  }
  assert.equal(wins(current,h.x,h.y,h.t),1);
  assert.ok(near>0);
  if(i<2)assert.equal(center,before);
  if([18,20,21,23].includes(i))assert.ok(center<60 && aim>=200);
  rows.push({level:i+1,before,center,aim,near});
}
console.table(rows);
console.log(Object.fromEntries(['before','center','aim','near'].map(k=>[k,rows.reduce((n,r)=>n+r[k],0)])));
