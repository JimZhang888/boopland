const{test}=require('node:test');const assert=require('node:assert/strict');const{closure}=require('./helpers.cjs');
function setup(){return closure('games/color-code/game.js','  for (let index = 0; index < ATTEMPTS;',
  '{score,reset,stamp,submit,get state(){return {answer,history,draft,selected,phase,note};}}',{extra:{render(){}}}).api;}
function oracle(a,b){const exact=a.reduce((s,v,i)=>s+(v===b[i]),0);let all=0;for(let c=0;c<6;c++)all+=Math.min(a.filter(x=>x===c).length,b.filter(x=>x===c).length);return{exact,near:all-exact};}
test('code feedback handles repeated colors without double counting, across every secret',()=>{
  const E=setup();for(let n=0;n<1296;n++){let v=n;const code=Array.from({length:4},()=>{const d=v%6;v=Math.floor(v/6);return d;});
    const guesses=[code,[...code].reverse(),[0,0,0,0],[1,1,2,2],[2,3,4,5],[5,5,5,5]];
    for(const guess of guesses)assert.deepEqual({...E.score(code,guess)},oracle(code,guess));
  }
});
test('code incomplete attempts, exact win, eight misses, frozen stamps and restart',()=>{
  const E=setup();E.reset();E.submit();assert.equal(E.state.history.length,0);assert.equal(E.state.note,'incomplete');
  for(const color of E.state.answer)E.stamp(color);E.submit();assert.equal(E.state.phase,'win');assert.equal(E.state.history.length,1);
  const old=JSON.stringify(E.state);E.stamp(2);assert.equal(JSON.stringify(E.state),old);
  E.submit();assert.equal(E.state.phase,'playing');assert.equal(E.state.history.length,0);
  const wrong=E.state.answer.map(c=>(c+1)%6);for(let attempt=0;attempt<8;attempt++){for(const c of wrong)E.stamp(c);E.submit();}
  assert.equal(E.state.phase,'lose');assert.equal(E.state.history.length,8);E.submit();assert.equal(E.state.phase,'playing');assert.ok(E.state.draft.every(x=>x===null));
});
