'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const E=require('./engine.js');
const levels=require('./levels.js');
const {solve,seeded}=require('./solver.js');
const dictionaries=require('./translations.js');
function board(level,lamps=[],notes=[]){const result=E.createState(level).cells;lamps.forEach(i=>result[i]=1);notes.forEach(i=>result[i]=2);return result;}

// Independent, deliberately slow rule oracle: compare coordinate pairs and
// inspect intervening squares, rather than using the engine's rays/neighbors.
function oracle(rows,cells){
  const w=rows[0].length,flat=rows.join(''),white=[...flat].map((ch,i)=>ch==='.'?i:-1).filter(i=>i>=0);
  const lamps=white.filter(i=>cells[i]===1),conflicts=new Set();
  function sees(a,b){
    const ax=a%w,ay=Math.floor(a/w),bx=b%w,by=Math.floor(b/w);
    if(ax!==bx && ay!==by)return false;
    const distance=Math.abs(ax-bx)+Math.abs(ay-by),dx=Math.sign(bx-ax),dy=Math.sign(by-ay);
    for(let n=1;n<distance;n++)if(flat[(ay+dy*n)*w+ax+dx*n]!=='.')return false;
    return true;
  }
  for(const a of lamps)for(const b of lamps)if(a!==b&&sees(a,b)){conflicts.add(a);conflicts.add(b);}
  const lit=white.filter(i=>lamps.some(lamp=>sees(i,lamp)));
  const clues=[...flat].map((ch,index)=>{
    if(!/[0-4]/.test(ch))return null;
    const count=lamps.filter(i=>Math.abs(i%w-index%w)+Math.abs(Math.floor(i/w)-Math.floor(index/w))===1).length;
    return {index,target:Number(ch),count};
  }).filter(Boolean);
  return {lit,conflicts:[...conflicts].sort((a,b)=>a-b),clues,solved:lit.length===white.length&&!conflicts.size&&clues.every(c=>c.count===c.target)};
}

test('plain and numbered walls stop light in both axes',()=>{
  for(const middle of ['#','0','1','2','3','4']){
    const horizontal=E.parse(['..'+middle+'..']);
    const vertical=E.parse(['.','.',middle,'.','.']);
    for(const level of [horizontal,vertical]){
      const a=E.analyze(level,board(level,[0,4]));
      assert.deepEqual(a.lit,[true,true,false,true,true]);
      assert.equal(a.conflicts.length,0);
    }
  }
});
test('light travels orthogonally, never diagonally',()=>{
  const l=E.parse(['...','...','...']);
  const a=E.analyze(l,board(l,[0]));
  assert.deepEqual(a.lit.map((v,i)=>v?i:-1).filter(i=>i>=0),[0,1,2,3,6]);
});
test('lamps see through empty squares and pencil notes',()=>{
  const l=E.parse(['.....']);const a=E.analyze(l,board(l,[0,4],[2]));
  assert.deepEqual(a.conflicts,[0,4]);assert.equal(a.litCount,5);assert.equal(a.solved,false);
});
test('crossing beams are legal when their lamps cannot see each other',()=>{
  const l=E.parse(['..','..']);const a=E.analyze(l,board(l,[0,3]));
  assert.equal(a.solved,true);assert.equal(a.conflicts.length,0);
  assert.equal(E.validateSolution(l,[1,2]),true,'alternative legal solution is accepted');
});
test('numbers count only immediate orthogonal lamps',()=>{
  const l=E.parse(['...','.2.','...']);
  assert.equal(E.analyze(l,board(l,[1,3])).clues[0].exact,true);
  assert.equal(E.analyze(l,board(l,[0,8])).clues[0].count,0);
  assert.equal(E.analyze(l,board(l,[1,3,5])).clues[0].over,true);
});
test('zero clues forbid adjacent lamps but not diagonally placed lamps',()=>{
  const l=E.parse(['...','.0.','...']);
  assert.equal(E.analyze(l,board(l,[0])).hasErrors,false);
  assert.equal(E.analyze(l,board(l,[1])).hasErrors,true);
});
test('illuminating every white square does not bypass an unmet number',()=>{
  const l=E.parse(['.2','..']);const a=E.analyze(l,board(l,[2]));
  assert.equal(a.dark.length,0);assert.equal(a.clues[0].count,0);assert.equal(a.solved,false);
  assert.equal(E.validateSolution(l,[0,3]),true);
});
test('a dark isolated region prevents completion',()=>{
  const l=E.parse(['..#..']);const a=E.analyze(l,board(l,[0]));
  assert.deepEqual(a.dark,[3,4]);assert.equal(a.solved,false);
});
test('notes can remain on a solved board and do not obstruct light',()=>{
  const l=E.parse(['...']);assert.equal(E.analyze(l,board(l,[0],[1,2])).solved,true);
});
test('solution validator rejects duplicates, walls, non-integers and conflicts',()=>{
  const l=E.parse(['..#..']);
  for(const s of [[0,0,3],[0,2,3],[0,3.1],[0,1,3],[-1,3],null])assert.equal(E.validateSolution(l,s),false);
});
test('invalid layouts and board values are rejected',()=>{
  for(const rows of [[],[''],['..','.'],['.a'],['###']])assert.throws(()=>E.parse(rows));
  const l=E.parse(['.#.']);
  for(const values of [[1,0],[1,1,0],[0,0,3],[null,0,0],new Array(3)])assert.throws(()=>E.analyze(l,values));
});
test('lamp/note actions replace each other and toggling twice clears',()=>{
  const l=E.parse(['..']),original=E.createState(l);
  const lamp=E.toggle(l,original,0),note=E.toggle(l,lamp,0,2),clear=E.toggle(l,note,0,2);
  assert.equal(lamp.cells[0],1);assert.equal(note.cells[0],2);assert.equal(clear.cells[0],0);
  assert.equal(original.cells[0],0);assert.equal(original.history.length,0);assert.equal(clear.moves,3);
});
test('walls and out-of-range inputs leave state untouched',()=>{
  const l=E.parse(['.#.']),s=E.createState(l);
  for(const i of [-1,1,3,NaN,0.5])assert.equal(E.toggle(l,s,i),s);
  assert.equal(E.toggle(l,s,0,99),s);
});
test('undo reverses lamps and notes, with a stable empty-history boundary',()=>{
  const l=E.parse(['...']),s=E.toggle(l,E.toggle(l,E.createState(l),0),1,2);
  const one=E.undo(s),zero=E.undo(one);
  assert.deepEqual(one.cells,[1,0,0]);assert.equal(one.moves,1);
  assert.deepEqual(zero.cells,[0,0,0]);assert.equal(E.undo(zero),zero);
  assert.deepEqual(s.cells,[1,2,0]);
});
test('restart clears lamps, notes, history, moves, hints and time',()=>{
  const l=E.parse(['...']);const s=E.toggle(l,E.createState(l),1,2);s.seconds=90;s.hints=2;
  assert.deepEqual(E.restart(l),E.createState(l));assert.equal(s.cells[1],2);
});
test('resume round trip preserves history, notes, hints and elapsed time',()=>{
  const l=E.parse(['...'],'resume');const s=E.toggle(l,E.toggle(l,E.createState(l),0),1,2);s.seconds=67;s.hints=1;
  const p=E.restoreProgress([l],JSON.stringify({version:1,current:0,completed:[],sessions:[s]}));
  assert.deepEqual(p.sessions[0],s);assert.deepEqual(E.undo(p.sessions[0]).cells,[1,0,0]);
});
test('damaged saves recover and invalid history never enters the board',()=>{
  const l=E.parse(['.#.'],'restore');
  for(const raw of ['{bad',null,'null','[]',JSON.stringify({version:44}),JSON.stringify({version:1,sessions:[{id:'restore',cells:[1,1,0]}]})]){
    assert.deepEqual(E.restoreProgress([l],raw).sessions[0],E.createState(l));
  }
  const p=E.restoreProgress([l],{version:1,current:Infinity,completed:['bad','restore','restore'],sessions:[{id:'restore',cells:[1,0,2],moves:-4,hints:NaN,seconds:Infinity,history:[null,{cells:[0,1,0],moves:3}]}]});
  assert.equal(p.current,0);assert.deepEqual(p.completed,['restore']);
  assert.deepEqual(p.sessions[0].cells,[1,0,2]);assert.equal(p.sessions[0].history.length,0);assert.equal(p.sessions[0].seconds,0);
});
test('hint repairs a wrong lamp, is undoable, and retains its usage count',()=>{
  const l=E.parse(['.2','..']),s=E.toggle(l,E.createState(l),2);
  const hint=E.hint(l,s,[0,3]);assert.equal(hint.kind,'remove');assert.equal(hint.index,2);
  assert.equal(hint.state.hints,1);assert.equal(E.undo(hint.state).cells[2],1);assert.equal(E.undo(hint.state).hints,1);
  assert.throws(()=>E.hint(l,s,[0]));
});
test('hints replace blocking notes, reach victory and stop on solved boards',()=>{
  const l=E.parse(['.2','..']);let s=E.toggle(l,E.createState(l),0,2);
  s=E.hint(l,s,[0,3]).state;assert.equal(s.cells[0],1);
  s=E.hint(l,s,[0,3]).state;assert.equal(E.analyze(l,s.cells).solved,true);
  assert.equal(E.hint(l,s,[0,3]).state,s);assert.equal(E.hint(l,s,[0,3]).index,null);
  assert.equal(E.analyze(l,E.undo(s).cells).solved,false);
});
test('undo history stays bounded after long play and restores after save',()=>{
  const l=E.parse(['...']);let s=E.createState(l);for(let i=0;i<250;i++)s=E.toggle(l,s,0);
  assert.equal(s.history.length,200);assert.equal(E.restoreState(l,JSON.parse(JSON.stringify(s))).history.length,200);
});
test('300 reproducible random states agree with an independent coordinate oracle',()=>{
  const random=seeded(0x11a6a21);
  for(let trial=0;trial<300;trial++){
    const rows=Array.from({length:4},()=>Array.from({length:4},()=>random()<.3?(random()<.5?'#':String(Math.floor(random()*5))):'.').join(''));
    rows[0]='.'+rows[0].slice(1);const l=E.parse(rows);
    const cells=l.cells.map(ch=>ch==='.'?Math.floor(random()*3):0),a=E.analyze(l,cells),b=oracle(rows,cells);
    assert.equal(a.solved,b.solved,`seeded case ${trial}`);
    assert.deepEqual(a.conflicts.slice().sort((a,b)=>a-b),b.conflicts);
    assert.deepEqual(l.white.filter(i=>a.lit[i]),b.lit);
    assert.deepEqual(a.clues.map(({index,target,count})=>({index,target,count})),b.clues);
  }
});
test('independent solver matches exhaustive enumeration of 80 tiny random puzzles',()=>{
  const random=seeded(0x24fade);
  for(let trial=0;trial<80;trial++){
    const rows=Array.from({length:2},()=>Array.from({length:3},()=>random()<.3?(random()<.5?'#':String(Math.floor(random()*4))):'.').join(''));
    rows[0]='.'+rows[0].slice(1);const l=E.parse(rows),expected=[];
    for(let mask=0;mask<2**l.white.length;mask++){
      const lamps=l.white.filter((_,bit)=>mask&(1<<bit));if(oracle(rows,board(l,lamps)).solved)expected.push(lamps.join(','));
    }
    const found=solve(rows,{limit:1000});assert.equal(found.aborted,false);
    assert.deepEqual(found.solutions.map(s=>s.join(',')).sort(),expected.sort(),`tiny case ${trial}`);
  }
});
test('catalogue contains 60 distinct originals in ten chapters',()=>{
  assert.equal(levels.length,60);assert.equal(new Set(levels.map(l=>l.rows.join(''))).size,60);
  assert.equal(new Set(levels.map(l=>l.id)).size,60);
  for(let chapter=0;chapter<10;chapter++)assert.equal(levels.filter(l=>l.chapter===chapter).length,6);
});
for(const [i,definition]of [...levels,...levels.daily].entries())test(`puzzle ${String(i+1).padStart(2,'0')} has exactly one independently verified solution`,()=>{
  const l=E.parse(definition.rows,definition.id),result=solve(definition.rows,{limit:2});
  assert.equal(result.aborted,false);assert.equal(result.solutions.length,1);
  assert.deepEqual(result.solutions[0].slice().sort((a,b)=>a-b),definition.solution.slice().sort((a,b)=>a-b));
  assert.equal(oracle(definition.rows,board(l,definition.solution)).solved,true);
  assert.equal(E.validateSolution(l,definition.solution),true);
  let state=E.createState(l);for(const lamp of definition.solution)state=E.toggle(l,state,lamp);
  assert.equal(E.analyze(l,state.cells).solved,true);assert.equal(E.analyze(l,E.restart(l).cells).solved,false);
  assert.equal(E.analyze(l,E.undo(state).cells).solved,false);
  assert.equal(E.analyze(l,E.restoreState(l,JSON.parse(JSON.stringify(state))).cells).solved,true);
});
test('eight full dictionaries have identical keys and interpolation variables',()=>{
  assert.deepEqual(Object.keys(dictionaries).sort(),['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it'].sort());
  const keys=Object.keys(dictionaries.en).sort(),tokens=s=>[...s.matchAll(/\{(\w+)\}/g)].map(m=>m[1]).sort();
  for(const [language,dict]of Object.entries(dictionaries)){
    assert.deepEqual(Object.keys(dict).sort(),keys,language);
    for(const key of keys){assert.equal(typeof dict[key],'string');assert.ok(dict[key].length);assert.deepEqual(tokens(dict[key]),tokens(dictionaries.en[key]),`${language}.${key}`);}
  }
});
test('static localization bindings, offline scripts and required shared scripts resolve',()=>{
  const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
  for(const m of html.matchAll(/data-i18n(?:-label)?="akari\.([^"]+)"/g))assert.ok(dictionaries.en[m[1]],m[1]);
  const scripts=[...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map(m=>m[1].replace(/\?v=[\w.-]+$/, ''));
  assert.equal(scripts.filter(p=>p==='../../i18n.js').length,1);assert.equal(scripts.filter(p=>p==='../../analytics.js').length,1);
  for(const src of scripts){assert.ok(!/^https?:/.test(src));assert.ok(fs.existsSync(path.resolve(__dirname,src.split('?')[0])),src);}
  assert.ok(!/fetch\s*\(|type="module"/.test(html));
});

const L=require('./logic');
test('All 144 puzzles are distinct. Full proof paths are legal and reversible',()=>{
  const all=[...levels,...levels.daily];
  assert.equal(new Set(all.map(l=>l.rows.join(''))).size,144);
  const counts={};
  for(const d of all){
    const l=E.parse(d.rows,d.id);let s=E.createState(l);
    for(let n=0;n<d.solution.length;n++){
      const p=L.proof(l,s,d.solution);
      assert.ok(d.solution.includes(p.index)&&!s.cells[p.index]);
      for(const frame of p.frames){
        assert.ok(E.validCells(l,frame.cells));
        counts[frame.key]=(counts[frame.key]||0)+1;
      }
      const next=L.apply(l,s,p);
      assert.deepEqual(E.undo(next).cells,s.cells);
      s=next;
    }
    assert.equal(L.proof(l,s,d.solution),null);
    assert.equal(E.analyze(l,s.cells).solved,true);
    for(const i of l.white){
      const blank=E.createState(l),ray=L.inspect(l,blank.cells,i);
      assert.deepEqual(ray.group,l.rays[i]);
      if(d.solution.includes(i))continue;
      const bad=E.toggle(l,blank,i),p=L.proof(l,bad,d.solution);
      assert.equal(p.value,E.EMPTY);assert.equal(p.index,i);
      assert.deepEqual(L.apply(l,bad,p).cells,blank.cells);
    }
  }
  console.log('Proof frames',counts);
});
test('Daily rotation and date change across year boundary',()=>{
  const set=new Set();
  for(let i=0;i<84;i++)set.add(L.dailyIndex(L.dayKey(new Date(2026,11,i+1)),84));
  assert.equal(set.size,84);
});
