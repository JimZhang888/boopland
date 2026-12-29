'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../engine.js');
const puzzles = require('../puzzles.js');
const messages = require('../translations.js');
const fs = require('node:fs');
const path = require('node:path');

// Independent solver: simple value backtracking with row/column sets and
// inequality look-ahead. It does not call any engine validation/domain routine.
function independentSolve(p, initial = p.givens, limit = 2) {
  const n = p.size, board = initial.slice(), result = [];
  function options(index) {
    const row = Math.floor(index / n), col = index % n, out = [];
    for (let v = 1; v <= n; v++) {
      let ok = true;
      for (let k = 0; k < n; k++) if ((row * n + k !== index && board[row * n + k] === v) || (k * n + col !== index && board[k * n + col] === v)) { ok = false; break; }
      if (!ok) continue;
      for (const edge of p.inequalities) {
        if (edge.a !== index && edge.b !== index) continue;
        const a = edge.a === index ? v : board[edge.a], b = edge.b === index ? v : board[edge.b];
        if (a && b) { if (edge.op === '<' ? a >= b : a <= b) { ok = false; break; } }
        else if (a && (edge.op === '<' ? a === n : a === 1)) { ok = false; break; }
        else if (b && (edge.op === '<' ? b === 1 : b === n)) { ok = false; break; }
      }
      if (ok) out.push(v);
    }
    return out;
  }
  if (board.some((v, i) => v && !options(i).includes(v))) return [];
  function visit() {
    let index = -1, candidates = null;
    for (let i = 0; i < board.length; i++) if (!board[i]) {
      const list = options(i);
      if (!list.length) return;
      if (!candidates || list.length < candidates.length) { index = i; candidates = list; if (list.length === 1) break; }
    }
    if (index === -1) { result.push(board.slice()); return; }
    for (const v of candidates) { board[index] = v; visit(); board[index] = 0; if (result.length >= limit) return; }
  }
  visit(); return result;
}
const blank = n => ({ id: 'fixture', size: n, givens: Array(n * n).fill(0), inequalities: [] });
const latin = n => Array.from({ length: n * n }, (_, i) => (Math.floor(i / n) + i % n) % n + 1);

test('72 puzzles in twelve books with 28 separate daily seeds', () => {
  assert.equal(puzzles.length, 72); assert.equal(new Set(puzzles.map(p => p.id)).size, 72);
  assert.equal(new Set(puzzles.map(p => JSON.stringify([p.givens,p.inequalities]))).size, 72);
  assert.equal(puzzles.dailyDeck.length,28);
  const all=puzzles.concat(puzzles.dailyDeck);
  assert.equal(new Set(all.map(p=>JSON.stringify([p.givens,p.inequalities]))).size,100);
  for(let book=5;book<=12;book++) {
    const group=puzzles.filter(p=>p.book===book);
    assert.deepEqual(group.map(p=>p.size),Array(6).fill(book===5?4:book<=8?5:6));
    const remaining=group.map(p=>E.domains(p,p.givens).filter(mask=>mask&(mask-1)).length);
    assert.deepEqual(remaining,[...remaining].sort((a,b)=>a-b));
  }
  for (let book = 1; book <= 4; book++) assert.deepEqual(puzzles.filter(p => p.book === book).map(p => p.size), [4,4,5,5,6,6]);
});
for (const p of puzzles.concat(puzzles.dailyDeck)) test(`${p.id}: independently prove exactly one legal solution`, () => {
  assert.ok(E.validPuzzle(p));
  const solutions = independentSolve(p); assert.equal(solutions.length, 1);
  assert.deepEqual(E.solve(p), solutions);
  const solved = solutions[0];
  for (let axis = 0; axis < 2; axis++) for (let a = 0; a < p.size; a++) assert.deepEqual(Array.from({ length: p.size }, (_, b) => solved[axis ? b * p.size + a : a * p.size + b]).sort(), Array.from({ length: p.size }, (_, i) => i + 1));
  for (const e of p.inequalities) assert.ok(e.op === '<' ? solved[e.a] < solved[e.b] : solved[e.a] > solved[e.b]);
  p.givens.forEach((v, i) => { if (v) assert.equal(solved[i], v); });
});
test('rows and columns each reject duplicates; Sudoku boxes do not apply', () => {
  const p = blank(4), solution = latin(4); assert.ok(E.isComplete(p, solution));
  const row = Array(16).fill(0); row[0] = row[1] = 2;
  assert.ok(E.conflicts(p, row).some(x => x.type === 'row'));
  const col = Array(16).fill(0); col[0] = col[4] = 3;
  assert.ok(E.conflicts(p, col).some(x => x.type === 'column'));
  assert.equal(E.isComplete(p, row), false); assert.deepEqual(E.solve(p, col), []);
});
for (const vertical of [false,true]) for (const op of ['<','>']) test(`strict ${op} inequality works ${vertical ? 'vertically' : 'horizontally'}`, () => {
  const p = blank(4), b = vertical ? 4 : 1; p.inequalities = [{a:0,b,op}];
  for (let x = 1; x <= 4; x++) for (let y = 1; y <= 4; y++) {
    const board = p.givens.slice(); board[0] = x; board[b] = y;
    assert.equal(E.conflicts(p, board).some(i => i.type === 'inequality'), !(op === '<' ? x < y : x > y));
  }
});
test('fixed clues reject values, erasure and pencil notes without an undo entry', () => {
  const p = puzzles[0], s = E.createState(p), i = p.givens.findIndex(Boolean);
  for (const value of [0,1,2,3,4]) { assert.equal(E.enter(p,s,i,value),s); assert.equal(E.enter(p,s,i,value,true),s); }
  const altered = s.values.slice(); altered[i] = 0;
  assert.ok(E.conflicts(p, altered).some(x => x.type === 'given')); assert.deepEqual(E.solve(p, altered), []);
});
test('pencil toggles, clearing and candidate refresh are reversible as one action', () => {
  const p = puzzles[0], a = E.createState(p), i = a.values.indexOf(0);
  const b = E.enter(p,a,i,2,true); assert.equal(b.values[i],0); assert.equal(b.notes[i],2);
  assert.deepEqual(E.undo(p,b).notes,a.notes);
  const c = E.enter(p,b,i,2,true); assert.equal(c.notes[i],0);
  const d = E.fillNotes(p,b); assert.deepEqual(E.undo(p,d).notes,b.notes);
  const e = E.enter(p,b,i,3); assert.equal(e.notes[i],0); assert.equal(e.values[i],3);
  assert.equal(E.enter(p,e,i,1,true),e);
  assert.deepEqual(E.undo(p,e).notes,b.notes);
  assert.equal(E.enter(p,b,i,0).notes[i],0);
});
test('candidate bounds respect both ends of a sign even beside empty cells', () => {
  const p=blank(4); p.inequalities=[{a:0,b:1,op:'<'},{a:4,b:8,op:'>'}];
  assert.deepEqual(E.candidates(p,p.givens,0),[1,2,3]); assert.deepEqual(E.candidates(p,p.givens,1),[2,3,4]);
  assert.deepEqual(E.candidates(p,p.givens,4),[2,3,4]); assert.deepEqual(E.candidates(p,p.givens,8),[1,2,3]);
});
test('completion requires a full valid board; undo reopens it and restart clears it', () => {
  const p=puzzles[4], solution=independentSolve(p)[0]; let s=E.createState(p);
  assert.equal(E.check(p,s).status,'incomplete');
  for (let i=0;i<solution.length;i++) if (!p.givens[i]) s=E.enter(p,s,i,solution[i]);
  assert.equal(E.check(p,s).status,'complete'); assert.ok(E.isComplete(p,s.values));
  const undo=E.undo(p,s); assert.equal(E.isComplete(p,undo.values),false); assert.equal(undo.values.filter(v=>!v).length,1);
  const restarted=E.createState(p); assert.deepEqual(restarted.values,p.givens); assert.equal(restarted.history.length,0); assert.equal(restarted.hints,0); assert.equal(restarted.elapsedMs,0);
  const bad=s.values.slice(); const i=p.givens.findIndex(v=>!v); bad[i]=bad[i]%p.size+1;
  assert.equal(E.isComplete(p,bad),false); assert.equal(E.check(p,{...s,values:bad}).status,'conflict');
});
test('locally legal wrong branch is reported as a dead end, not a win', () => {
  let found=false;
  for (const p of puzzles) {
    const s=E.createState(p), solution=independentSolve(p)[0];
    for (let i=0;i<s.values.length && !found;i++) if (!s.values[i]) for (const v of E.candidates(p,s.values,i)) if (v!==solution[i]) {
      const branch=E.enter(p,s,i,v); assert.equal(E.conflicts(p,branch.values).length,0); assert.equal(E.check(p,branch).status,'deadend'); found=true; break;
    }
    if(found) break;
  }
  assert.ok(found,'test must exercise an actual locally consistent dead end');
});
test('hints repair errors, can be undone, never change clues, and stop at completion', () => {
  const p=puzzles[1], solution=independentSolve(p)[0], original=E.createState(p), i=original.values.indexOf(0);
  const wrong=E.enter(p,original,i,solution[i]%p.size+1), hinted=E.hint(p,wrong,i);
  assert.equal(hinted.kind,'repair'); assert.equal(hinted.state.values[i],solution[i]); assert.deepEqual(E.undo(p,hinted.state).values,wrong.values); assert.equal(E.undo(p,hinted.state).hints,1);
  let s=original; for(let count=0;count<p.size*p.size;count++){ const result=E.hint(p,s); s=result.state; if(E.isComplete(p,s.values))break; }
  assert.ok(E.isComplete(p,s.values)); p.givens.forEach((v,j)=>{if(v)assert.equal(s.values[j],v);}); assert.equal(E.hint(p,s).state,s);
});
test('save round trip preserves values, notes, undo, elapsed time, hint count and completed state', () => {
  const p=puzzles[0]; let s=E.createState(p); s=E.enter(p,s,s.values.indexOf(0),2,true); s=E.hint(p,s).state; s={...s,elapsedMs:83422};
  const restored=E.restore(p,E.serialize(s)); assert.deepEqual(restored,s); assert.deepEqual(E.undo(p,restored),E.undo(p,s));
  const solution=independentSolve(p)[0]; const done={...s,values:solution,notes:solution.map(()=>0)};
  assert.ok(E.isComplete(p,E.restore(p,E.serialize(done)).values));
  restored.values[0]=99; assert.notDeepEqual(restored.values,s.values,'restored arrays must not alias');
});
test('malformed, mismatched, tampered or excessive saves safely reject', () => {
  const p=puzzles[0], s=E.createState(p), clue=p.givens.findIndex(Boolean);
  const changes=[null,[],{},'broken',{...s,version:999},{...s,puzzleId:'other'},{...s,values:[1]},{...s,notes:Array(16).fill(999)},{...s,hints:-1},{...s,elapsedMs:Infinity},{...s,elapsedMs:-2},{...s,history:[{}]},{...s,history:Array(161).fill({values:s.values,notes:s.notes})}];
  const changed=structuredClone(s); changed.values[clue]=0; changes.push(changed);
  const noteOnClue=structuredClone(s);noteOnClue.notes[clue]=1;changes.push(noteOnClue);
  for(const value of changes) assert.equal(E.restore(p,value),null);
  assert.equal(E.restore(p,'{"__proto__":{"polluted":true}}'),null); assert.equal({}.polluted,undefined);
});
test('invalid indexes/numbers are no-ops; empty undo and repeated entry do not create history', () => {
  const p=puzzles[0],s=E.createState(p),i=s.values.indexOf(0);
  assert.equal(E.undo(p,s),s);
  for(const [index,v] of [[-1,1],[16,2],[0.5,1],[i,5],[i,-1],[i,NaN],[i,'2']]) assert.equal(E.enter(p,s,index,v),s);
  assert.equal(E.enter(p,s,i,0),s); const filled=E.enter(p,s,i,1); assert.equal(E.enter(p,filled,i,1),filled);
});
test('undo history is bounded at 160 real edits and survives restoration', () => {
  const p=puzzles[0],i=p.givens.indexOf(0);let s=E.createState(p);
  for(let move=0;move<200;move++)s=E.enter(p,s,i,move%2+1);
  assert.equal(s.history.length,160);s=E.restore(p,E.serialize(s));
  for(let move=0;move<160;move++)s=E.undo(p,s);
  assert.equal(s.history.length,0);assert.equal(s.values[i],2);assert.equal(E.undo(p,s),s);
});
test('seeded 2160-action state machine preserves locks, round trips and undo symmetry', () => {
  let seed=0x120030; const rand=n=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return(seed>>>0)%n;};
  for(const p of puzzles){ let s=E.createState(p);for(let turn=0;turn<30;turn++){
    const source=s, before=structuredClone(s), mode=rand(5), i=rand(p.size*p.size),v=rand(p.size+1);
    if(mode<3)s=E.enter(p,s,i,v,mode===2);else if(mode===3)s=E.fillNotes(p,s);else s=E.hint(p,s).state;
    p.givens.forEach((given,j)=>{if(given)assert.equal(s.values[j],given);});
    assert.deepEqual(E.restore(p,E.serialize(s)),s);
    assert.deepEqual(source,before,'actions must not mutate the input state');
    if(s.history.length>before.history.length){const undone=E.undo(p,s);assert.deepEqual(undone.values,before.values);assert.deepEqual(undone.notes,before.notes);}
  }}
});
test('seeded independent cross-check of 288 partial-board solution counts', () => {
  let seed=91127;const random=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return(seed>>>0)/4294967296;};
  for(let run=0;run<288;run++){
    const p=puzzles[run%puzzles.length],board=p.givens.slice();
    for(let k=0;k<4;k++){const i=Math.floor(random()*board.length);if(!p.givens[i])board[i]=Math.floor(random()*(p.size+1));}
    assert.equal(E.solve(p,board).length,independentSolve(p,board).length,`${p.id} trial ${run}`);
  }
});
test('fourteen complete dictionaries have matching interpolation fields and all UI keys', () => {
  assert.deepEqual(Object.keys(messages),['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it']);
  const keys=Object.keys(messages.en).sort(),fields=s=>(s.match(/\{\w+\}/g)||[]).sort();
  for(const [lang,dict] of Object.entries(messages)){assert.deepEqual(Object.keys(dict).sort(),keys);for(const key of keys){assert.ok(typeof dict[key]==='string'&&dict[key].length,`${lang}.${key}`);assert.deepEqual(fields(dict[key]),fields(messages.en[key]),`${lang}.${key}`);}}
  const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
  for(const match of html.matchAll(/data-i18n(?:-label)?="futoshiki\.([^"]+)"/g))assert.ok(messages.en[match[1]],match[1]);
});
test('entrypoint stays static and includes shared language/analytics once', () => {
  const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
  assert.equal((html.match(/src="\.\.\/\.\.\/i18n\.js(?:\?v=[\w.-]+)?"/g)||[]).length,1);
  assert.equal((html.match(/src="\.\.\/\.\.\/analytics\.js(?:\?v=[\w.-]+)?"/g)||[]).length,1);
  assert.ok(html.includes('href="../../games.html"')); assert.ok(!html.includes('type="module"'));
  for(const match of html.matchAll(/(?:src|href)="([^"#]+)"/g))assert.ok(fs.existsSync(path.resolve(__dirname,'..',match[1].split('?')[0])),match[1]);
  assert.ok(!fs.readFileSync(path.join(__dirname,'../game.js'),'utf8').includes('fetch('));
});

test('all 448 distinct calendar variants have independent unique solutions',()=>{
  const seen=new Set();
  for(let day=0;day<448;day++){
    const p=E.daily(puzzles.dailyDeck,day);
    assert.ok(E.validPuzzle(p));
    seen.add(JSON.stringify([p.givens,p.inequalities.slice().sort((a,b)=>a.a-b.a||a.b-b.b)]));
    const sols=independentSolve(p);
    assert.equal(sols.length,1);
    assert.deepEqual(E.solve(p),sols);
    assert.deepEqual(E.daily(puzzles.dailyDeck,day+448),{...p,day:day+448,id:'day-'+(day+448)});
  }
  assert.equal(seen.size,448);
});
test('all hints progress to completion and chain exclusions preserve the solution',()=>{
  const kinds=new Set();
  for(const p of puzzles.concat(puzzles.dailyDeck)){
    let s=E.createState(p);
    const solution=independentSolve(p)[0];
    while(!E.isComplete(p,s.values)) {
      const step=E.suggest(p,s); kinds.add(step.kind);
      assert.equal(solution[step.index],step.value);
      assert.ok(step.left.includes(step.value));
      for (let i=0;i<p.givens.length;i++) if(!s.values[i]){
        const d=E.explain(p,s.values,i);
        assert.deepEqual(d.near,E.candidates(p,s.values,i));
        assert.ok(d.left.includes(solution[i]));
        d.chain.forEach((j,k)=>{if(k)assert.ok(solution[j]>solution[d.chain[k-1]])});
      }
      const next=E.hint(p,s).state;
      assert.equal(next.hints,s.hints+1);
      assert.equal(next.values.filter(Boolean).length,s.values.filter(Boolean).length+1);
      s=next;
    }
    assert.deepEqual(s.values,solution);
  }
  assert.deepEqual([...kinds].sort(),['branch','chain','onlycolumn','onlyrow','single']);
});
test('focused notes and rollback are single reversible edits',()=>{
  const p=puzzles[0],a=E.createState(p),i=a.values.indexOf(0);
  const b=E.writeNotes(p,a,i,[2,3]),c=E.enter(p,b,i,4),d=E.rewind(p,c,b);
  assert.equal(d.notes[i],6); assert.equal(d.values[i],0);
  assert.deepEqual(E.undo(p,d).values,c.values);
  assert.equal(E.rewind(p,c,{values:[],notes:[]}),c);
});

test('trial traces use only forced singles and end at independently impossible forks',()=>{
  let checked=0;
  for (const p of puzzles.concat(puzzles.dailyDeck)){
    let s=E.createState(p);
    while(!E.isComplete(p,s.values)){
      const x=E.suggest(p,s);
      if(x.kind==='branch')for(const v of x.left)if(v!==x.value){
        const result=E.refute(p,s.values,x.index,v);
        assert.ok(result,p.id);
        const b=s.values.slice();
        for(const [k,[i,n]] of result.path.entries()){
          if(k)assert.deepEqual(E.explain(p,b,i).left,[n]);
          b[i]=n;
        }
        assert.deepEqual(E.explain(p,b,result.index).left,result.options);
        assert.equal(independentSolve(p,b).length,0);
        checked++;
      }
      s=E.hint(p,s).state;
    }
  }
  assert.ok(checked>100);
});
