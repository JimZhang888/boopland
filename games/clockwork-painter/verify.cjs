'use strict';
const assert = require('node:assert/strict');
const {levels,run,valid,repair,chapterSize} = require('./engine.js');
assert.equal(levels.length,8*chapterSize);
assert.equal(new Set(levels.map(l=>l.solution)).size,levels.length);
// A translation, reflection, rotation or recoloring alone is not a new picture.
function shape(b){
  const versions=[];
  for(const a of [-1,1])for(const c of [-1,1])for(const swap of [false,true]){
    const edges=[...b.target.values()].map(e=>[[e.x,e.y],[e.u,e.v]].map(([x,y])=>swap?[a*y,c*x]:[a*x,c*y]));
    const min=k=>Math.min(...edges.flat().map(p=>p[k]));
    const x0=min(0),y0=min(1);
    versions.push(edges.map(e=>e.map(([x,y])=>[x-x0,y-y0].join(',')).sort().join('/')).sort().join(';'));
  }
  return versions.sort()[0];
}
const shapes=new Set();
let maps=0;
for(const [i,l] of levels.entries()){
  const good=run(l,l.solution,l.repeats);
  if((i+1)%chapterSize===0)assert(l.art);
  assert(l.limit<=10 && l.tools.length<=6);
  maps+=l.boards.length;
  assert(good.ok,'sample '+(i+1));
  assert(!run(l,l.seed,l.initial).ok);
  assert(!valid(l,'F'.repeat(l.limit+1),2));
  for(const bad of [0,10,1.5,NaN])assert(!valid(l,'F',bad));
  assert(!valid(l,'X',1));
  const signatures=new Set();
  good.sheets.forEach(({frames},j)=>{
    const b=l.boards[j];
    const signature=shape(b);
    if(i>=12)assert(!shapes.has(signature),'Repeated outline '+(i+1));
    shapes.add(signature);
    signatures.add([...b.target.keys()].sort().join(';'));
    assert.equal(frames.at(-1).hits,b.target.size);
    for(const [kind,items] of [['star',b.marks],['gate',b.doors],['gear',b.turns],['pool',b.pools]]){
      if(items.size) assert(frames.some(f=>f.event===kind),'inactive '+kind);
    }
    if(b.partner)assert(frames.some(f=>f.active===1&&f.stroke));
    if(b.mirror)assert(frames.some(f=>f.strokes.length>=2));
    if(b.ice.size)assert(frames.some(f=>f.strokes.length>(b.mirror?2:1)));
    for(const stroke of frames.flatMap(f=>f.strokes)){
      assert.equal(b.target.get(stroke.key)?.ink,stroke.ink);
    }
    assert.equal(frames.length,l.solution.length*l.repeats+1);
  });
  assert.equal(signatures.size,l.boards.length);
  if(process.argv.includes('--search')){
    // A strip that fails in its first round will also fail for all later lengths.
    // A forward command can slide over at most all ice dots, then land on
    // one more dot. Reflection can double this. Underestimate to prune safely.
    const minMoves=Math.max(...l.boards.map(b=>Math.ceil(b.target.size/(b.ice.size+1)/(b.mirror?2:1))));
    let best=l.solution.length;
    function search(code){
      if(code.length>=best)return;
      const f=code.split('F').length-1;
      if((f+best-1-code.length)*9<minMoves)return;
      if(f){
        const trial=run(l,code,1);
        if(trial.sheets.some(s=>s.issue&&s.issue!=='short'))return;
        for(let n=Math.ceil(minMoves/f);n<=9;n++){
          const test=n===1?trial:run(l,code,n);
          if(test.ok){best=code.length;break;}
          if(test.sheets.some(s=>s.issue&&s.issue!=='short'))break;
        }
      }
      for(const k of l.tools)search(code+k);
    }
    search('');
    console.log(i+1,'minimum',best);
    assert.equal(best,l.solution.length);
  }
}
assert.equal(run(levels[0],'FFL',4).sheets[0].issue,'stray');
assert.deepEqual(repair(levels[0],'FFL',4),{pos:2});
assert.deepEqual(repair(levels[1],'FLFR',2),{rounds:true,n:3});
assert.deepEqual(repair(levels[1],'FLFR',4),{rounds:true,n:3});
assert.deepEqual(repair(levels[5],'FR',7),{pos:1});
assert.equal(repair(levels[5],'LL',7),null);
assert.equal(run(levels[4],'FFR',4).sheets[0].issue,'tint');
const demo=run(levels[5],'Fr',6);
assert(!demo.ok&&demo.sheets.every(s=>s.issue==='short'));
assert(run(levels[5],'Fr',7).sheets.every(s=>s.frames.some(f=>f.event==='skip')));
// Check one transition of each new rule independently of its gold solution.
const frames=(page,code)=>run(levels[page-1],code,1).sheets[0].frames;
const drop=frames(16,'FRF');
assert.equal(drop[1].stroke.ink,0);
assert.equal(drop[3].stroke.ink,1);
assert.equal(frames(31,'FF')[2].dir,2);
assert.deepEqual(frames(46,'F')[1].strokes.map(s=>s.u),[1,2,3]);
assert.deepEqual(frames(61,'F')[1].strokes.map(s=>s.u),[1,-1]);
const pair=frames(91,'FFSRFS');
assert.deepEqual(pair[3].other,{x:2,y:0,dir:0,ink:0});
assert.equal(pair[6].x,2);
assert.equal(pair[6].dir,0);
assert.deepEqual(pair[6].other,{x:1,y:0,dir:3,ink:1});
console.log('Verified',levels.length,'levels,',maps,'sheets');
