const {test}=require('node:test');
const assert=require('node:assert/strict');
const R=require('./repairs.js'),E=require('./engine.js');
// Independent breadth-first oracle: do not reuse production route/moves/step.
function distance(l){
  const queue=[[l.start,0]],seen=new Set([l.start.join(',')]);
  for(let q=0;q<queue.length;q++){
    const [b,d]=queue[q];
    if(l.type==='pipe'?E.connected(b):l.type==='water'?b.join(',')===l.target.join(','):b.reduce((n,v,i)=>n+v*l.arms[i],0)===0)return d;
    const next=[];
    if(l.type==='pipe')b.forEach((v,i)=>{if(!l.locked.includes(i)){const n=b.slice();n[i]=((v*2)&15)|(v>>3);next.push(n);}});
    else if(l.type==='water'){for(const [a,z] of l.edges)if(b[a]>0&&b[z]<l.caps[z]){const n=b.slice();n[a]--;n[z]++;next.push(n);}}
    else for(let a=0;a<b.length;a++)for(let z=a+1;z<b.length;z++){const n=b.slice();[n[a],n[z]]=[n[z],n[a]];next.push(n);}
    for(const n of next){const key=n.join(',');if(!seen.has(key)){seen.add(key);queue.push([n,d+1]);}}
  }
  return null;
}
test('90 generated tickets have independent optimal distances, legal solutions and deterministic reloads',()=>{
  for(const type of ['pipe','water','balance']){
    const boards=new Set();
    for(let ticket=1;ticket<=30;ticket++){
      const id=R.mixedId(type,ticket),l=R.get(id),s=R.fresh(id),initial=JSON.stringify(l);
      boards.add(JSON.stringify([l.start,l.target,l.arms,l.locked]));
      assert.equal(R.par(l),distance(l),id);assert.ok(R.par(l)>0);
      for(const move of R.route(l,s.board)){assert.ok(R.apply(s,move));if(type==='water'){assert.equal(s.board.reduce((a,b)=>a+b),l.target.reduce((a,b)=>a+b));assert.ok(s.board.every((v,i)=>v>=0&&v<=l.caps[i]));}}
      assert.equal(R.stars(s),3);assert.deepEqual(R.restoreRun(R.snapshot(s)),s);
      // Evict the cache to verify reproducibility, not object identity.
      for(let n=100;n<125;n++)R.get(R.mixedId('balance',n));
      assert.equal(JSON.stringify(R.get(id)),initial);
    }
    assert.ok(boards.size>=25,type+' lacks meaningful variation');
  }
});
test('mixed drafts, assistance, retry, next ticket and classic stars stay isolated across saves',()=>{
  const book=R.restore(null),classic=R.fresh(0);
  for(const move of R.route(R.get(0),classic.board))R.apply(classic,move);R.record(book,classic);
  const best=JSON.stringify(book.records[0]);
  for(const type of ['pipe','water','balance']){
    const id=R.nextMixed(book,type),s=book.current,l=R.get(id);
    R.apply(s,R.route(l,s.board)[0]);s.assisted=true;
    assert.equal(R.nextMixed(book,type),id,'unfinished ticket must not be discarded');
    assert.deepEqual(R.restore(R.serialize(book)),book);
    assert.ok(R.undo(s));assert.deepEqual(s.board,l.start);assert.equal(s.assisted,true);
    for(const move of R.route(l,s.board))R.apply(s,move);R.record(book,s);assert.equal(R.stars(s),2);
    const replay=R.fresh(id);for(const move of R.route(l,replay.board))R.apply(replay,move);R.record(book,replay);
    assert.equal(R.stars(R.restoreRun(book.records[id])),3);
    assert.equal(R.nextMixed(book,type),R.mixedId(type,2));assert.equal(book.records[id],undefined);
  }
  assert.equal(JSON.stringify(book.records[0]),best);assert.equal(Object.keys(book.runs).length,3);
  assert.deepEqual(R.restore(R.serialize(book)),book);
});
test('corrupt and excessive ticket IDs cannot create puzzles or overwrite valid legacy saves',()=>{
  for(const id of ['mix-pipe-0','mix-pipe-01','mix-pipe-1000000','mix-no-1','__proto__',null,{},-1])assert.ok(!R.get(id));
  const raw={version:1,current:{id:'mix-water-1',actions:[[999]]},mixes:{pipe:'mix-water-2',water:'mix-water-2'},records:{0:{id:0,actions:[]}},runs:{}};
  const book=R.restore(JSON.stringify(raw));assert.equal(book.current,null);assert.deepEqual(book.mixes,{water:'mix-water-2'});assert.deepEqual(book.records,{});
  assert.equal(R.nextMixed(book,'__proto__'),null);
});
