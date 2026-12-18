const assert=require('node:assert/strict');
const L=require('./engine.js');
function solution(s,steps=[]) {
  if (L.shootable(s)) {
    for(const bend of [0,37,-37,72,-72,103,-103])for(const x of [263,137,257,143,245,155]){
      const move={to:-1,x,bend}, shot=L.simulate(s,move);
      if(shot.stars===3)return [...steps,move];
    }
  }
  if(s.passes>=s.par)return;
  for(const to of [1,2,0].filter(i=>i!==s.owner)){
    if(s.task==='wall' && s.passes===s.par-1 && to!==s.last)continue;
    for(const [dx,dy] of [[0,0],[0,-80],[-80,-85],[80,-85],[0,-130],[-110,0],[110,0],[-70,-110],[70,-110]]){
      const p=s.us[to];
      for(const lob of [false,true]){
        const move={to,lob,paths:{[to]:[L.point(p.x+dx,p.y+dy)]}};
        const next=L.simulate(s,move);
        if(!next||next.state.result!=='plan')continue;
        const a=solution(next.state,[...steps,move]);if(a)return a;
      }
    }
  }
}
if(require.main===module){
  const found=[];
  for(const index of L.boards.keys()){
    const moves=solution(L.level(index));
    console.log(index+1,JSON.stringify(moves)); if(!moves)continue;
    found.push(index);
    for(let rank=0;rank<=3;rank++)for(const mirror of [false,true]){
      let st=L.level(index,rank,mirror);
      const sol=solution(st);assert.ok(sol,'no '+(index+1)+' rank '+rank);
      for(const move of sol){
        const run=L.simulate(st,move);
        assert.deepEqual(run.state,L.simulate(st,move).state);
        assert.equal(run.frames.at(-1),run.state); st=run.state;
      }
      assert.equal(st.result,'goal');
    }
  }
  assert.equal(found.length,L.boards.length);
  const first=L.level(0), shot=x=>L.simulate(first,{to:-1,x,bend:0}).state.result;
  assert.equal(shot(110),'wide');assert.equal(shot(200),'save');assert.equal(shot(263),'goal');
  assert.equal(L.simulate(L.level(1),{to:-1,x:263}),null);
  assert.equal(L.simulate(first,{to:0}),null);
  assert.equal(L.simulate({...first,passes:4},{to:1}),null);
  assert.equal(L.simulate(L.level(2),{to:-1,x:200}).state.result,'block');
  const chipped=L.simulate(L.level(3),{to:1,lob:true});
  assert.equal(chipped.state.result,'plan');
  assert.equal(L.simulate(chipped.state,{to:0,lob:true}),null);
  assert.equal(L.simulate(L.level(3),{to:1}).state.result,'block');
  assert.equal(L.route(first.us[1],[{x:330,y:320}],132).len,132);
  const direct=L.simulate(first,{to:2}),dummy=L.simulate(first,{to:2,paths:{1:[{x:99,y:249}]}});
  assert.notDeepEqual(direct.state.them,dummy.state.them);
  console.log('Verified',found.length,'levels at 4 ranks, both directions');
}
module.exports=solution;
