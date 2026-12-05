const {test}=require('node:test');
const assert=require('node:assert/strict');
const R=require('./repairs.js'),E=require('./engine.js');
// Independent graph oracle: no production route/moves/step calls.
function graph(l,start,full=false){
  const queue=[start],seen=new Map([[start.join(','),0]]),reverse=new Map();let distance=null;
  for(let q=0;q<queue.length;q++){
    const b=queue[q],key=b.join(','),d=seen.get(key);
    const ok=l.type==='pipe'?E.connected(b):l.type==='water'?key===l.target.join(','):b.reduce((n,v,i)=>n+v*l.arms[i],0)===0;
    if(ok&&distance===null){distance=d;if(!full)return {distance};}
    const next=[];
    if(l.type==='pipe')b.forEach((v,i)=>{if(!l.locked.includes(i)){const n=b.slice();n[i]=((v*2)&15)|(v>>3);next.push(n);}});
    else if(l.type==='water')for(const [a,z] of l.edges){if(b[a]&&b[z]<l.caps[z]){const n=b.slice();n[a]--;n[z]++;next.push(n);}}
    else for(let a=0;a<b.length;a++)for(let z=a+1;z<b.length;z++){const n=b.slice();[n[a],n[z]]=[n[z],n[a]];next.push(n);}
    for(const n of next){const k=n.join(',');if(!reverse.has(k))reverse.set(k,new Set());reverse.get(k).add(key);if(!seen.has(k)){seen.set(k,d+1);queue.push(n);}}
  }
  return {distance,seen,reverse};
}
test('all 18 authored commissions start unfinished, have exact pars, and award three stars for optimal play',()=>{
  assert.equal(R.levels.length,18);
  for(const l of R.levels){
    assert.equal(R.solved(l,l.start),false,`level ${l.id} starts solved`);
    const oracle=graph(l,l.start),s=R.fresh(l.id),route=R.route(l,s.board);
    assert.ok(route?.length,`unsolvable level ${l.id}`);assert.equal(route.length,oracle.distance,`par ${l.id}`);
    assert.equal(R.par(l),oracle.distance);
    for(const move of route)assert.ok(R.apply(s,move));
    assert.ok(R.solved(l,s.board));assert.equal(R.stars(s),3);
    assert.equal(R.apply(s,route[0]),false);
  }
});
test('water commissions have no reachable dead end and conserve their total',()=>{
  for(const l of R.levels.filter(l=>l.type==='water')){
    const g=graph(l,l.start,true),seen=new Set([l.target.join(',')]),queue=[l.target.join(',')],total=l.start.reduce((a,b)=>a+b);
    for(let q=0;q<queue.length;q++)for(const k of g.reverse.get(queue[q])||[])if(!seen.has(k)){seen.add(k);queue.push(k);}
    assert.equal(seen.size,g.seen.size,`dead end in ${l.id}`);
    for(const k of seen){const b=k.split(',').map(Number);assert.equal(b.reduce((a,z)=>a+z),total);assert.ok(b.every((v,i)=>v>=0&&v<=l.caps[i]));}
  }
});
test('hints adapt after detours; undo and reload retain both boards and hint usage',()=>{
  for(const l of R.levels){
    const s=R.fresh(l.id),move=R.moves(l,s.board).at(-1);R.apply(s,move);s.assisted=true;
    const restored=R.restoreRun(R.snapshot(s));assert.deepEqual(restored,s);
    R.undo(restored);assert.deepEqual(restored.board,l.start);assert.equal(restored.assisted,true);
    for(const next of R.route(l,s.board))assert.ok(R.apply(s,next));
    assert.ok(R.solved(l,s.board));assert.ok(R.stars(s)<=2);
  }
});
test('invalid, pinned and blocked moves are rejected without changing progress',()=>{
  for(const l of R.levels){const s=R.fresh(l.id),before=R.snapshot(s);
    for(const move of [null,[],[-1],[99],[0,0],['0'],[NaN]])assert.equal(R.apply(s,move),false);
    if(l.type==='pipe')for(const i of l.locked)assert.equal(R.apply(s,[i]),false);
    if(l.type==='water')l.edges.forEach(([a,z],i)=>{if(!s.board[a]||s.board[z]===l.caps[z])assert.equal(R.apply(s,[i]),false);});
    assert.deepEqual(R.snapshot(s),before);
  }
});
test('separate drafts and best stars survive reloads; a weaker replay cannot replace a better record',()=>{
  const book=R.restore(null);
  for(const l of R.levels){const s=R.fresh(l.id);R.apply(s,R.route(l,s.board)[0]);book.runs[l.id]=s;}
  book.current=book.runs[2];let loaded=R.restore(R.serialize(book));assert.deepEqual(loaded,book);
  const s=loaded.current,l=R.levels[s.id];for(const move of R.route(l,s.board))R.apply(s,move);R.record(loaded,s);
  const best=JSON.stringify(loaded.records[s.id]);s.assisted=true;R.record(loaded,s);assert.equal(JSON.stringify(loaded.records[s.id]),best);
  loaded=R.restore(R.serialize(loaded));assert.equal(R.stars(R.restoreRun(loaded.records[s.id])),3);
  for(const raw of ['bad','null','{"version":2}','{"version":1,"current":{"id":900,"actions":[]}}'])assert.equal(R.restore(raw).current,null);
  assert.equal(R.restoreRun({id:0,actions:[[400]]}),null);
  assert.deepEqual(R.restore('{"version":1,"records":{"0":{"id":0,"actions":[]}}}').records,{});
});
test('pipe feedback follows water, marks only reached open connections, and agrees with solved state',()=>{
  assert.deepEqual(E.pipeTrace([5,3,12,12,6,10,9,5,5]),{reached:[],leaks:[0]});
  for(const l of R.levels.filter(l=>l.type==='pipe')){const s=R.fresh(l.id);for(const m of R.route(l,s.board))R.apply(s,m);const trace=E.pipeTrace(s.board);assert.ok(trace.reached.includes(8));assert.deepEqual(trace.leaks,[]);}
});
test('main puzzle undo is replayable and cannot revert committed milestones or act remotely',()=>{
  const configs=[['lock','yard','fitted','gate','dials','dial',0],['pipes','workshop','oiled','power','pipes','pipe',0],['mirrors','tower','lensFitted','won','mirrors','mirror',0],['water','greenhouse','pumpFitted','watered','water','transfer',2],['balance','bridge','cabinetOpen','balanced','weights','weight',0],['signal','station','springFitted','routeReady','signals','stamp',0]];
  for(const [id,room,required,done,field,type,index] of configs){
    const s=E.fresh();s.room=room;s.flags[required]=true;const initial=s[field].slice();E.apply(s,{type,index});if(id==='balance')E.apply(s,{type,index:3});
    assert.notDeepEqual(s[field],initial);assert.ok(E.apply(s,{type:'undoPuzzle',id}).changed);assert.deepEqual(s[field],initial);
    assert.equal(E.apply(s,{type:'undoPuzzle',id}).changed,false);E.apply(s,{type,index});if(id==='balance')E.apply(s,{type,index:3});
    s.flags[done]=true;assert.equal(E.apply(s,{type:'undoPuzzle',id}).changed,false);assert.equal(E.apply(s,{type:'resetPuzzle',id}).changed,false);
  }
  const s=E.fresh();for(const id of ['lock','pipes','water','balance','signal','mirrors'])assert.equal(E.apply(s,{type:'undoPuzzle',id}).changed,false);
  for(const id of ['magnet','cord'])E.apply(s,{type:'interact',id});for(const id of ['magnet','cord'])E.apply(s,{type:'select',id});E.apply(s,{type:'interact',id:'drain'});E.apply(s,{type:'select',id:'gear'});E.apply(s,{type:'interact',id:'gate'});
  E.apply(s,{type:'dial',index:0});E.apply(s,{type:'dial',index:1});E.apply(s,{type:'undoPuzzle',id:'lock'});
  const restored=E.restore(E.serialize(s));assert.deepEqual(restored.dials,[1,0,0]);E.apply(restored,{type:'undoPuzzle',id:'lock'});assert.deepEqual(restored.dials,[0,0,0]);
});
