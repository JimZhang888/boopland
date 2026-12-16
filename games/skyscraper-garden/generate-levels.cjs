/* Offline authoring only. No runtime randomness or network dependencies. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const E = require('./engine.js');
let seed = 0x13b00f;
function random() { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return (seed >>> 0) / 4294967296; }
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const levels = [];
for (let size = 4; size <= 6; size++) {
  for (let num = 1; num <= 8; num++) {
    const indices = Array.from({ length: size }, (_, i) => i);
    const rows = shuffle(indices), cols = shuffle(indices), symbols = shuffle(indices.map(i => i + 1));
    const solution = rows.flatMap(r => cols.map(c => symbols[(r + c) % size]));
    const level = { id: `${size}-${num}`, size, chapter: size - 4, number: num, clues: E.makeClues(solution, size), givens: Array(size * size).fill(0), solution };
    // A few fixed seedlings keep the first puzzles welcoming. More difficult
    // gardens get only the fixed cells that uniqueness actually requires.
    const cells = shuffle(Array.from({ length: size * size }, (_, i) => i));
    const starterCount = size === 4 ? Math.max(0, 4 - Math.floor(num / 2)) : 0;
    for (let i = 0; i < starterCount; i++) level.givens[cells[i]] = solution[cells[i]];
    let alternatives = E.solve(level, 2);
    while (alternatives.length !== 1) {
      const wrong = alternatives.filter(s => s.some((v, i) => v !== solution[i]));
      const cell = cells.filter(i => !level.givens[i]).sort((a, b) => wrong.filter(s => s[b] !== solution[b]).length - wrong.filter(s => s[a] !== solution[a]).length)[0];
      level.givens[cell] = solution[cell];
      alternatives = E.solve(level, 2);
    }
    for (const cell of cells.slice(starterCount)) {
      if (!level.givens[cell]) continue;
      level.givens[cell] = 0;
      if (E.solve(level, 2).length !== 1) level.givens[cell] = solution[cell];
    }
    // Omit selected edge clues, accepting a removal only if one solution remains.
    const edgeOrder = shuffle(E.SIDES.flatMap(side => indices.map(index => ({ side, index }))));
    const target = size === 4 ? 2 + Math.floor(num / 3) : size === 5 ? 4 + Math.floor(num / 2) : 6 + Math.floor(num / 2);
    let removed = 0;
    for (const { side, index } of edgeOrder) {
      if (removed >= target) break;
      const before = level.clues[side][index];
      level.clues[side][index] = 0;
      if (E.solve(level, 2).length === 1) removed++;
      else level.clues[side][index] = before;
    }
    levels.push(level);
    console.log(`${level.id}: ${level.givens.filter(Boolean).length} givens, ${4 * size - removed} clues, unique`);
  }
}

// Further chapters use randomized Latin rectangles with row backtracking.
// Reject boards equivalent by rotation or reflection, including daily seeds.
function signature(board,n) {
  let a = board.slice(), keys = [];
  for(let i=0;i<4;i++){
    keys.push(a.join(''), a.map((_,k)=>a[k-k%n+n-1-k%n]).join(''));
    a = a.map((_,k)=>a[(n-1-k%n)*n+Math.floor(k/n)]);
  }
  return new Set(keys).size === 8 ? keys.sort()[0] : 'symmetric:'+keys.sort()[0];
}
const used = new Set(levels.map(l=>signature(l.solution,l.size)));
function latin(n) {
  const board = [], cols = Array(n).fill(0);
  function row(r,remaining) {
    if(r===n) return true;
    const c = n-remaining.length;
    for(const v of shuffle(remaining)) {
      if(cols[c] & 1<<v) continue;
      board.push(v); cols[c] |= 1<<v;
      if(c+1===n ? row(r+1,values) : row(r, remaining.filter(x=>x!==v))) return true;
      cols[c] ^= 1<<v; board.pop();
    }
    return false;
  }
  const values = Array.from({length:n},(_,i)=>i+1);
  if(!row(0,values)) throw Error('Latin rectangle');
  return board;
}
function build(size,chapter,number) {
  const indices = Array.from({length:size},(_,i)=>i);
  for(let attempt=0;attempt<2000;attempt++) {
    const solution = latin(size), sig=signature(solution,size);
    if(used.has(sig) || (chapter<0 && sig.startsWith('symmetric:'))) continue;
    const clues=E.makeClues(solution,size);
    const id=chapter<0?'seed-'+number:size+'-'+(Math.floor(chapter/3)*8+number);
    const p={id,size,chapter,number,clues,givens:Array(size*size).fill(0),solution};
    if(chapter>=6) {
      // No direct tallest or ascending clues.
      for(const side of E.SIDES) clues[side]=clues[side].map(v=>v===1||v===size?0:v);
    } else if(chapter>=3) {
      // One observation per axis line. Alternate ends across the grid.
      for(const i of indices) for(const sides of [['top','bottom'],['left','right']]) clues[shuffle(sides)[0]][i]=0;
    } else {
      for(const [s,i] of shuffle(E.SIDES.flatMap(s=>indices.map(i=>[s,i]))).slice(0,size)) clues[s][i]=0;
    }
    const cells=shuffle(solution.map((_,i)=>i));
    let tries=0, answers=E.solve(p);
    while(answers.length>1 && tries++<4) {
      const wrong=answers.filter(a=>a.some((v,i)=>v!==solution[i]));
      const i=cells.find(i=>wrong.every(a=>a[i]!==solution[i])) ?? cells.find(i=>wrong.some(a=>a[i]!==solution[i]));
      p.givens[i]=solution[i];
      answers=E.solve(p);
    }
    if(answers.length!==1) continue;
    if(chapter>=6) {
      const edges=shuffle(E.SIDES.flatMap(s=>indices.map(i=>[s,i]))).filter(([s,i])=>clues[s][i]);
      let remove=Math.floor(number/2);
      for(const [s,i] of edges) {
        if(!remove) break;
        const v=clues[s][i]; clues[s][i]=0;
        if(E.solve(p).length!==1) clues[s][i]=v;
        else remove--;
      }
    }
    used.add(sig); return p;
  }
  throw Error('Exhausted candidates '+chapter+' '+number);
}
for(let chapter=3;chapter<9;chapter++) {
  const batch=Array.from({length:8},(_,i)=>build(4+chapter%3,chapter,i+1));
  // Order within each lesson by local ambiguity before line intersections.
  const cost = p => {
    let total=0;
    for(const side of ['left','top']) for(let i=0;i<p.size;i++)
      total+=Math.log(E.domain(p,p.givens,side,i).length);
    return total;
  };
  batch.sort((a,b)=>cost(a)-cost(b));
  batch.forEach((l,i)=>{l.number=i+1;l.id=l.size+'-'+(Math.floor(chapter/3)*8+l.number);levels.push(l)});
  console.log('chapter',chapter, batch.map(l=>l.id));
}
const daily=Array.from({length:96},(_,i)=>build(4+i%3,-1,i+1));
const data = a=>'[\n  '+a.map(p=>JSON.stringify(p)).join(',\n  ')+'\n]';
fs.writeFileSync(path.join(__dirname,'levels.js'), `/* Generated offline with generate-levels.cjs. */
(function (root) {
  const levels = ${data(levels)};
  Object.defineProperty(levels, 'daily', { value: ${data(daily)} });
  if (typeof module === 'object' && module.exports) module.exports = levels;
  else root.GardenLevels = levels;
})(typeof globalThis === 'object' ? globalThis : this);
`);
