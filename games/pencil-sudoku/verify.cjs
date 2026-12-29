// Run with: node games/pencil-sudoku/verify.cjs
'use strict';
const assert = require('node:assert/strict');
const { puzzles, newGame, edit, inspect, undo } = require('./sudoku.js');

// Independent of the game's unit tables and completion check. Stop after two solutions.
function solve(givens) {
  const n = Math.sqrt(givens.length), side = Math.sqrt(n), full = (1 << n) - 1;
  const rows = Array(n).fill(0), cols = rows.slice(), boxes = rows.slice();
  const cells = givens.slice(), solutions = [];
  const boxAt = (r, c) => Math.floor(r / side) * side + Math.floor(c / side);
  function flip(i, bit) {
    const r = Math.floor(i / n), c = i % n;
    rows[r] ^= bit; cols[c] ^= bit; boxes[boxAt(r, c)] ^= bit;
  }
  function options(i) {
    const r = Math.floor(i / n), c = i % n;
    return full & ~(rows[r] | cols[c] | boxes[boxAt(r, c)]);
  }
  for (const [i, v] of cells.entries()) {
    assert(Number.isInteger(v) && v >= 0 && v <= n);
    if (!v) continue;
    const bit = 1 << (v - 1);
    if (!(options(i) & bit)) return [];
    flip(i, bit);
  }
  function visit() {
    let best = -1, smallest = n + 1, mask = 0;
    for (let i = 0; i < cells.length; i++) {
      if (cells[i]) continue;
      const allowed = options(i);
      if (!allowed) return;
      let count = 0;
      for (let k = allowed; k; k &= k - 1) count++;
      if (count < smallest) { best = i; smallest = count; mask = allowed; }
    }
    if (best < 0) { solutions.push(cells.slice()); return; }
    for (let k = mask; k && solutions.length < 2; k &= k - 1) {
      const bit = k & -k;
      cells[best] = Math.log2(bit) + 1;
      flip(best, bit);
      visit();
      flip(best, bit);
      cells[best] = 0;
    }
  }
  visit();
  return solutions;
}

function verify() {
  assert.equal(solve(Array(16).fill(0)).length, 2);
  assert.equal(solve([1, 1, ...Array(14).fill(0)]).length, 0);
  assert.equal(new Set(puzzles.map(p => p.id)).size, puzzles.length);
  for (const puzzle of puzzles) {
    const solutions = solve(puzzle.givens);
    assert.equal(solutions.length, 1, puzzle.id);
    const game = newGame(puzzle), answer = solutions[0], blanks = [];
    for (const [i, given] of puzzle.givens.entries()) {
      if (!given) { blanks.push(i); continue; }
      for (const operation of [[0,false],[given % puzzle.size + 1,false],[given,true]]) {
        assert.equal(edit(game,i,...operation),false);
      }
      assert.equal(game.values[i],given);
    }
    for (const i of blanks) edit(game, i, answer[i], true);
    assert.equal(inspect(game).empty, blanks.length);
    assert.equal(inspect(game).solved, false);
    const last = blanks.pop();
    for (const i of blanks) edit(game, i, answer[i]);
    const oldNote = game.notes[last];
    edit(game, last, 0);
    assert.equal(game.notes[last], 0);
    assert.equal(undo(game), last);
    assert.equal(game.notes[last], oldNote);
    edit(game, last, answer[last] % puzzle.size + 1);
    const invalid = inspect(game);
    assert.equal(invalid.empty, 0);
    assert(invalid.conflicts.has(last));
    assert.equal(invalid.solved, false);
    assert.equal(undo(game),last);
    edit(game, last, answer[last]);
    assert.deepEqual(game.values, answer);
    assert.equal(inspect(game).solved,true);
    console.log(puzzle.id + ': unique solution; givens, notes, erase, undo, conflicts and completion passed');
  }
  const game = newGame(puzzles[0]), index = game.values.indexOf(0);
  const peer = [...game.peers[index]].find(j => !game.values[j]);
  edit(game, peer, 2, true);
  edit(game, peer, 4, true);
  edit(game, index, 2);
  assert.equal(game.notes[peer], 1 << 4);
  undo(game);
  assert.equal(game.notes[peer], (1 << 2) | (1 << 4));
  edit(game, peer, 2, true);
  assert.equal(game.notes[peer],1 << 4);
  console.log('Peer-note cleanup, toggle and compound undo passed.');
}
if (require.main === module) verify();
module.exports = { solve };
// Independent MRV search above checks the exact-cover implementation too.
function library() {
  const S=require('./sudoku.js');
  const sample=S.puzzles[0], values=solve(sample.givens)[0];
  const draft={values, started:true, completed:true, elapsed:1007};
  assert.equal(S.completedTime(sample,draft),1007);
  for (const change of [
    {elapsed:0},{elapsed:-1},{elapsed:NaN},{elapsed:'1007'},{started:false},{completed:false},
    {values:values.map(n=>5-n)},{values:values.slice(1)},{values:values.map((n,i)=>i===1?0:n)}
  ]) assert.equal(S.completedTime(sample,{...draft,...change}),null);
  const codes=new Set(), totals={}, proofs={};
  const rows=[...puzzles,...S.days.map((_,i)=>S.daily(i))];
  for(const [kind,examples] of Object.entries(S.drills)) {
    examples.forEach((code,i)=>rows.push({id:kind+'-'+i,kind,givens:Array.from(code,Number),size:Math.sqrt(code.length)}));
  }
  function verifyMove(m,answer,mask) {
    for(const i of m.targets) {
      assert(mask[i]&m.bit);
      if (m.put) assert.equal(answer[i],m.put);
      else assert(!(1<<answer[i]&m.bit));
    }
  }
  for(const p of rows){
    const code=p.givens.join('');
    assert(!codes.has(code),p.id);
    codes.add(code);
    const solutions=solve(p.givens);
    assert.equal(solutions.length,1,p.id);
    assert.deepEqual(S.solve(p.givens),solutions,p.id);
    const g=newGame(p),answer=solutions[0],log={};
    if (p.kind) {
      const mask=S.candidates(g);
      const m=S.step(g,mask,p.kind);
      assert.equal(m.kind,p.kind);
      verifyMove(m,answer,mask);
    }
    const notes=S.candidates(g);
    assert(S.writeNotes(g,notes));
    assert.deepEqual(g.notes,notes);
    const first=g.values.indexOf(0);
    edit(g,first,answer[first]);
    assert.deepEqual(g.notes,S.candidates(g));
    edit(g,first,0);
    assert.deepEqual(g.notes,notes);
    undo(g);
    assert.deepEqual(g.notes,S.candidates(g));
    undo(g);
    undo(g);assert(g.notes.every(v=>!v));
    while(g.values.includes(0)){
      const moves=S.explain(g,answer);
      assert(moves.length);
      for (const m of moves) {
        log[m.kind]=(log[m.kind]||0)+1;
        totals[m.kind]=(totals[m.kind]||0)+1;
        verifyMove(m,answer,m.before);
        if(m.put)assert(edit(g,m.targets[0],m.put));
        else{
          assert(m.after.every((b,i)=>g.values[i]||b&(1<<answer[i])));
          assert(m.after.some((b,i)=>b!==m.before[i]));
          S.writeNotes(g,m.after);
        }
      }
    }
    assert(inspect(g).solved);
    assert.deepEqual(g.values,answer);
    while(g.history.length)undo(g);
    assert.deepEqual(g.values,p.givens);
    assert(g.notes.every(v=>!v));
    if (p.group==='expert')assert(log.pair||log.wing);
    if (p.group==='easy')assert.equal(Object.keys(log).length,1);
    if (log.trial)assert.equal(p.id,'hard-2');
    proofs[p.id]=log;
  }
  for(let d=0;d<S.days.length*9;d++) {
    const p=S.daily(d);
    const solutions=solve(p.givens);
    assert.equal(solutions.length,1);
    assert.deepEqual(S.solve(p.givens),solutions);
    assert.deepEqual(S.daily(d+S.days.length*9).givens,p.givens);
  }
  for(const n of [4,9]){
    const blank=Array(n*n).fill(0);
    assert.equal(S.solve(blank).length,2);
    blank[0]=blank[1]=1;
    assert.equal(S.solve(blank).length,0);
  }
  console.log(JSON.stringify({distinct:codes.size,dailyCycle:S.days.length*9,totals,proofs},null,2));
}
if(require.main===module) library();
