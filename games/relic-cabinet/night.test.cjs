const test=require('node:test'), assert=require('node:assert/strict');
const N=require('./night.js');
const rows=[0,1,2,3,4],cols=[0,1,2,3];
// Independent truth table and Cartesian assignment solver. No game solution
// helpers or tag->bag lookup table are used to compute a supported answer.
const assignments=[];
for(const a of rows)for(const b of rows)for(const c of rows)for(const d of rows)for(const e of rows){
  const list=[a,b,c,d,e];if(new Set(list).size===5)assignments.push(list);
}
function choose(board) {
  return rows.filter(i=>board.clues.reduce((n,[k,v])=>n+Number(board.tags[i][k]===v),0)===2);
}
function verify(board,answer,paths=assignments,log=[],counts=[0,0,0,0]) {
  const sample={...board,order:paths[0]};
  assert.deepEqual(N.evidence(sample,log),paths);
  const possible=Array.from(new Set(paths.map(p=>p.indexOf(answer)))).sort();
  assert.deepEqual(N.locations(paths,answer),possible);
  for(const bag of rows){
    const r={scans:log,bag,row:answer};
    assert.equal(N.evaluate(sample,r)==='sealed',possible.length===1&&possible[0]===bag);
    if(possible.length===1)for(const row of rows.filter(x=>x!==answer)){
      assert.notEqual(N.evaluate(sample,{...r,row}),'sealed');
    }
  }
  if(possible.length===1)return paths.length;
  assert.ok(log.length<board.budget);
  const move=N.plan(sample,log,answer);
  assert.ok(Array.isArray(move),JSON.stringify({board,answer,log}));
  const [b,k]=move;
  assert.ok(counts[k]<board.cap);
  const parts=Object.groupBy(paths,p=>board.tags[p[b]][k]);
  assert.equal(Object.keys(parts).length,2);
  return Object.values(parts).reduce((sum,p)=>sum+verify(board,answer,p,[...log,move],counts.map((n,i)=>n+(i===k))),0);
}
test('complete public decision trees cover all 120 packings, each graph, eligible target and tier',()=>{
  let n=0;
  for(const graph of ['01 02 03 04','01 12 23 34','01 02 03 34']){
    const tags=rows.map(i=>graph.split(' ').map(pair=>Number(pair.includes(i))));
    for(let tier=0;tier<3;tier++){
      const checked=new Set();
      for(let mask=1;mask<16;mask++)for(let values=0;values<16;values++){
        if(values&~mask)continue;
        const clues=cols.filter(k=>mask>>k&1).map(k=>[k,values>>k&1]);
        if(clues.length!==tier+2)continue;
        const board={tags,clues,budget:[6,5,6][tier],cap:tier===2?2:6};
        const ids=choose(board);
        assert.deepEqual(N.matches(board),ids);
        if(ids.length!==1||checked.has(ids[0]))continue;
        checked.add(ids[0]);n+=verify(board,ids[0]);
      }
      assert.ok(checked.size>0);
    }
  }
  console.log('canonical packing proofs',n);
});
test('generated manifests, 256 full shifts, legal inspections, proof, archive, round trip',()=>{
  const seen=new Set(),answers=new Set();
  let scans=0;
  for(let seed=0;seed<256;seed++) {
    let s=N.create(seed);
    for(let index=0;index<6;index++) {
      const b=N.make(seed,index);
      b.ids.forEach(id=>seen.add(id));
      const result=choose(b);assert.equal(result.length,1);
      const row=result[0];answers.add(b.ids[row]);
      assert.equal(b.clues.length,2+Math.floor(index/2));
      assert.equal(new Set(b.tags.map(a=>a.join())).size,5);
      assert.equal(new Set(b.ids).size,5);
      const edges=cols.map(k=>{
        const first=rows.filter(i=>b.tags[i][k]===b.tags[0][k]);
        assert.ok([2,3].includes(first.length));
        return first.length===2?first:rows.filter(i=>!first.includes(i));
      });
      assert.equal(new Set(edges.map(x=>x.join())).size,4);
      assert.equal(new Set(edges.flat()).size,5);
      s=N.act(s,{type:'row',row});
      let possible=assignments;
      while(new Set(possible.map(a=>a.indexOf(row))).size>1){
        assert.equal(N.act(s,{type:'submit'}).current.status,'open');
        const [bag,k]=N.plan(b,s.current.scans,row);
        s=N.act(s,{type:'bag',bag});s=N.act(s,{type:'scan',k});scans++;
        assert.deepEqual(N.act(s,{type:'scan',k}),s);
        const value=b.tags[b.order[bag]][k];
        possible=possible.filter(a=>b.tags[a[bag]][k]===value);
        assert.deepEqual(N.evidence(b,s.current.scans),possible);
      }
      assert.ok(s.current.scans.length>=2);
      s=N.act(s,{type:'bag',bag:possible[0].indexOf(row)});
      s=N.act(s,{type:'submit'});assert.equal(s.current.status,'sealed');
      assert.deepEqual(N.restore(JSON.stringify(s)),s);
      s=N.act(s,{type:'next'});
    }
    assert.equal(s.history.length,5);
  }
  assert.equal(seen.size,30);assert.equal(answers.size,30);
  console.log('generated proofs',256*6,'scans',scans);
});
test('no oracle, bad claims, retry repacking, damaged night archives',()=>{
  const b=N.make(30,0);
  let s=N.create(30);const [row]=choose(b),bag=b.order.indexOf(row);
  s=N.act(s,{type:'row',row});s=N.act(s,{type:'bag',bag});
  assert.deepEqual(N.act(s,{type:'submit'}),s);
  for(const a of [{type:'scan',k:-1},{type:'bag',bag:7},{type:'row',row:5},{type:'next'},{type:'again'}]) assert.deepEqual(N.act(s,a),s);
  const corrupted=change=>{const v=structuredClone(s);change(v);assert.equal(N.restore(JSON.stringify(v)),null);};
  corrupted(x=>x.current.status='sealed');corrupted(x=>x.history=[x.current]);
  corrupted(x=>x.current.scans=[[0,0],[0,0]]);corrupted(x=>x.current.attempt=-1);
  corrupted(x=>x.current.row=5);corrupted(x=>x.current.bag='0');
  for(const a of ['{','null','{}','x'.repeat(9000)])assert.equal(N.restore(a),null);
  while(N.evaluate(b,s.current)==='more') {
    const [slot,k]=N.plan(b,s.current.scans,row);
    s=N.act(N.act(s,{type:'bag',bag:slot}),{type:'scan',k});
  }
  s=N.act(s,{type:'bag',bag:(bag+1)%5});
  s=N.act(s,{type:'submit'});assert.equal(s.current.status,'conflict');
  assert.deepEqual(N.restore(JSON.stringify(s)),s);
  s=N.act(s,{type:'again'});assert.equal(s.current.attempt,1);
  assert.deepEqual(s.current.scans,[]);
  const next=N.make(30,0,1);
  assert.notDeepEqual(b.order,next.order);assert.deepEqual(b.tags,next.tags);
});test('exhausted budget rejects even a lucky answer, and a proved bag cannot rescue a wrong row',()=>{
  // Work down the first bags instead of partitioning the manifest.
  let failed=false,wrong=false;
  for(let seed=0;seed<50 && !(failed&&wrong);seed++){
    let s=N.create(seed);const b=N.make(seed,0),[answer]=choose(b);
    s=N.act(s,{type:'row',row:answer});
    for(const bag of rows){
      s=N.act(s,{type:'bag',bag});
      for(const k of cols)s=N.act(s,{type:'scan',k});
    }
    const states=assignments.filter(p=>s.current.scans.every(([bag,k])=>b.tags[p[bag]][k]===b.tags[b.order[bag]][k]));
    assert.equal(s.current.scans.length,b.budget);
    assert.deepEqual(N.act(s,{type:'scan',k:0}),s);
    if(new Set(states.map(p=>p.indexOf(answer))).size>1){
      const trial=N.act(N.act(s,{type:'bag',bag:b.order.indexOf(answer)}),{type:'submit'});
      assert.equal(trial.current.status,'ambiguous');assert.deepEqual(N.restore(JSON.stringify(trial)),trial);
      failed=true;
    }
    const other=rows.find(i=>i!==answer && new Set(states.map(p=>p.indexOf(i))).size===1);
    if(other!==undefined){
      s=N.act(s,{type:'row',row:other});s=N.act(s,{type:'bag',bag:b.order.indexOf(other)});
      s=N.act(s,{type:'submit'});assert.equal(s.current.status,'mismatch');
      assert.deepEqual(N.restore(JSON.stringify(s)),s);wrong=true;
    }
  }
  assert.ok(failed&&wrong);
});
