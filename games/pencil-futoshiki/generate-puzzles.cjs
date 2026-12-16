'use strict';
// Offline authoring tool; the game uses the committed, static puzzles.js.
const fs = require('node:fs');
const path = require('node:path');
const E = require('./engine.js');
function rng(seed) { return () => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return (seed >>> 0) / 4294967296; }; }
function shuffle(a, random) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
const puzzles = [];
for (let book = 0; book < 4; book++) for (let page = 0; page < 6; page++) {
  const size = 4 + Math.floor(page / 2), seed = 122026 + book * 997 + page * 71, random = rng(seed);
  const range = Array.from({ length: size }, (_, i) => i), rows = shuffle(range, random), cols = shuffle(range, random), symbols = shuffle(range.map(x => x + 1), random);
  const solution = rows.flatMap(r => cols.map(c => symbols[(r + c) % size]));
  const inequalities = [];
  for (let a = 0; a < size * size; a++) for (const b of [a % size < size - 1 ? a + 1 : -1, a + size < size * size ? a + size : -1]) if (b >= 0) inequalities.push({ a, b, op: solution[a] < solution[b] ? '<' : '>' });
  const puzzle = { id: `futo-${String(puzzles.length + 1).padStart(2, '0')}`, size, book: book + 1, page: page + 1, seed, givens: solution.slice(), inequalities };
  const targetGivens = size - 1 + (page % 2 === 0 ? 1 : 0);
  for (const i of shuffle(range.flatMap(r => range.map(c => r * size + c)), random)) {
    if (puzzle.givens.filter(Boolean).length <= targetGivens) break;
    const old = puzzle.givens[i]; puzzle.givens[i] = 0;
    if (E.solve(puzzle).length !== 1) puzzle.givens[i] = old;
  }
  const targetEdges = Math.floor(size * size * (page % 2 === 0 ? 0.48 : 0.40));
  for (const e of shuffle(inequalities, random)) {
    if (puzzle.inequalities.length <= targetEdges) break;
    const old = puzzle.inequalities;
    puzzle.inequalities = old.filter(x => x !== e);
    if (E.solve(puzzle).length !== 1) puzzle.inequalities = old;
  }
  puzzle.inequalities.sort((a, b) => a.a - b.a || a.b - b.b);
  puzzles.push(puzzle);
}

// Mix Latin square families by randomized legal row construction.
// Reject non-unique reductions. Rank by residual work after three levels of deduction.
function craft(n, seed, extra) {
  const rand = rng(seed), digits = Array.from({length:n},(_,i)=>i+1);
  const grid = [];
  function complete(i) {
    if (i === n*n) return true;
    for(const v of shuffle(digits,rand)) {
      if (grid.some((x,k)=>x===v && (k%n===i%n || Math.floor(k/n)===Math.floor(i/n)))) continue;
      grid.push(v);
      if (complete(i+1)) return true;
      grid.pop();
    }
    return false;
  }
  complete(0);
  const edges = [];
  grid.forEach((v,a)=>{
    for(const b of [a+1,a+n]) if(b<n*n && (b===a+n || b%n))
      edges.push({a,b,op:v<grid[b]?'<':'>'});
  });
  const p = {id:'draft',size:n,seed,givens:grid.slice(),inequalities:edges};
  for (const i of shuffle(grid.map((_,i)=>i),rand)) {
    if(p.givens.filter(Boolean).length <= extra) break;
    p.givens[i]=0;
    if(E.solve(p).length !== 1) p.givens[i]=grid[i];
  }
  for(const e of shuffle(edges,rand)){
    const old=p.inequalities;
    p.inequalities=old.filter(other=>other!==e);
    if(E.solve(p).length!==1) p.inequalities=old;
  }
  const walk=i=>1+Math.max(0,...p.inequalities.filter(e=> (e.op==='<'?e.a:e.b)===i).map(e=>walk(e.op==='<'?e.b:e.a)));
  const chain=Math.max(...grid.map((_,i)=>walk(i)));
  const b=p.givens.slice();
  let rounds=0;
  while(true){
    const found=b.map((v,i)=>!v && E.candidates(p,b,i).length===1);
    if(!found.some(Boolean)) break;
    found.forEach((f,i)=>{if(f)b[i]=grid[i]}); rounds++;
  }
  const left=b.filter(v=>!v).length;
  const open=E.domains(p,p.givens).filter(m=>m&(m-1)).length;
  return {p,chain,rounds,left,open,score:open*1000+left*10+rounds};
}
const daily=[];
for (const n of [4,5,6]) {
  const pool=[];
  for(let k=0;k<96;k++) pool.push(craft(n,907000+n*10000+k*59,Math.max(0, n+2-Math.floor(k/10))));
  pool.sort((a,b)=>a.score-b.score);
  const take=(list,at)=>pool.splice(pool.indexOf(list[at]),1)[0];
  const dailyCount=n===4?8:10;
  for(let k=0;k<dailyCount;k++)daily.push(take(pool,2+Math.floor(k*pool.length/dailyCount)).p);
  const count=n===4?6:n===5?18:24;
  for(let k=0;k<count;k++) {
    const chains=pool.filter(x=>x.chain>=3);
    const group=n===4 && chains.length ? chains : pool;
    const chosen=take(group,Math.max(0,Math.floor((group.length-1)*k/(count-1))));
    const {p,chain,left,open,rounds}=chosen;
    puzzles.push({...p,id:'futo-'+(puzzles.length+1),book:1+Math.floor(puzzles.length/6),page:1+puzzles.length%6});
    console.log(puzzles.length,n,{chain,left,open,rounds});
  }
}
// Interleave week sizes. These seeds are independent of the notebooks.
const dailyDeck=Array.from({length:28},(_,i)=>({...daily[(i*9)%28],id:'seed-'+i}));
const pack=xs=>'[\n  '+xs.map(x=>JSON.stringify(x)).join(',\n  ')+'\n]';
const output = `// Seeded puzzles. Regenerate with node generate-puzzles.cjs
(function(root) {
  'use strict';
  const puzzles = ${pack(puzzles)};
  Object.defineProperty(puzzles,'dailyDeck',{value:${pack(dailyDeck)}});
  if (typeof module === 'object' && module.exports) module.exports = puzzles;
  else root.FutoshikiPuzzles = puzzles;
})(typeof globalThis !== 'undefined' ? globalThis : this);
`;
fs.writeFileSync(path.join(__dirname,'puzzles.js'),output,'utf8');
