// Offline authoring tool. The shipped game loads levels.js as an ordinary script.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const E = require('./engine.js');
let seed = 0x14ca7e;
function random() { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const levels = [];
for (let chapter = 0; chapter < 4; chapter++) {
  const size = 5 + chapter;
  for (let step = 0; step < 6; step++) {
    const count = [4, 6, 8, 10][chapter] + (step >= 3 ? 1 : 0);
    let accepted = null;
    for (let attempt = 0; attempt < 200000 && !accepted; attempt++) {
      const tents = [];
      for (const cell of shuffle(Array.from({ length: size * size }, (_, i) => i))) {
        if (tents.every(t => !E.touching(t, cell, size))) tents.push(cell);
        if (tents.length === count) break;
      }
      if (tents.length !== count) continue;
      const trees = [];
      let ok = true;
      for (const tent of shuffle(tents.slice())) {
        const choices = shuffle(E.neighbors(tent, size).filter(i => !tents.includes(i) && !trees.includes(i)));
        if (!choices.length) { ok = false; break; }
        trees.push(choices[0]);
      }
      if (!ok) continue;
      const rows = Array(size).fill(0), cols = Array(size).fill(0);
      tents.forEach(i => { rows[Math.floor(i / size)]++; cols[i % size]++; });
      // Later chapters avoid trivially empty strips where possible.
      if (chapter >= 2 && rows.filter(x => x === 0).length + cols.filter(x => x === 0).length > 4) continue;
      const p = { id: 'camp-' + String(levels.length + 1).padStart(2, '0'), size, chapter, trees: trees.sort((a, b) => a - b), rows, cols };
      const result = E.solve(p, { limit: 2 });
      if (result.solutions.length !== 1) continue;
      if (levels.some(l => l.size === size && JSON.stringify(l.trees) === JSON.stringify(p.trees))) continue;
      p.solution = result.solutions[0];
      accepted = p;
    }
    if (!accepted) throw new Error('Could not generate level ' + levels.length);
    levels.push(accepted);
  }
}

// Reject isomorphic copies, including rotations and mirror images.
const signatures=new Set();
function signature(p){
  const n=p.size;
  return Array.from({length:8},(_,k)=>{
    const transform=i=>{
      let a=Math.floor(i/n),b=i%n;
      if(k&1) [a,b]=[b,a];
      return (k&2?n-1-a:a)*n+(k&4?n-1-b:b);
    };
    return n+':'+[p.trees,p.solution].map(xs=>xs.map(transform).sort((a,b)=>a-b).join(',')).join('/');
  }).sort()[0];
}
for(const p of levels) signatures.add(signature(p));
function make(size,count,ring){
  const n=size, tents=[], trees=[];
  if(ring){
    const corner=Math.floor(random()*(n-2))*n+Math.floor(random()*(n-2));
    tents.push(corner,corner+2,corner+2*n,corner+2*n+2);
    trees.push(corner+1,corner+n,corner+n+2,corner+2*n+1);
  }
  for(const i of shuffle(Array.from({length:n*n},(_,i)=>i))){
    if(!tents.some(j=>E.touching(j,i,n)||i===j)) tents.push(i);
    if(tents.length===count)break;
  }
  if(tents.length!==count)return;
  for(const tent of shuffle(tents.slice(trees.length))){
    const choice=shuffle(E.neighbors(tent,n).filter(i=>!trees.includes(i)))[0];
    if(choice===undefined)return;
    trees.push(choice);
  }
  const rows=Array(n).fill(0),cols=rows.slice();
  tents.forEach(i=>{rows[Math.floor(i/n)]++;cols[i%n]++});
  return {size,trees:trees.sort((a,b)=>a-b),rows,cols,solution:tents.sort((a,b)=>a-b)};
}
const bank=[];
for(let i=24;i<188;i++){
  const chapter=Math.floor(i/6),daily=i>=60,ring=chapter===7||daily&&i%11===0;
  const n=daily?[6,7,8,7,8,8,7][i%7]:[7,7,8,8,8,8][chapter-4];
  const count=daily?{6:7,7:9,8:11}[n]:[8,9,10,11,10,11][chapter-4]+Number(i%6>3&&chapter!==6);
  let accepted;
  for(let attempt=0;attempt<40000&&!accepted;attempt++){
    const p=make(n,count,ring);
    if(!p)continue;
    p.id=(daily?'pool-':'camp-')+(i+1); p.chapter=daily?-1:chapter;
    const zeros=[...p.rows,...p.cols].filter(v=>!v).length;
    if(zeros>(chapter===6?0:daily?4:3)) continue;
    if(chapter===5&&p.solution.filter(t=>p.trees.filter(j=>E.adjacent(t,j,n)).length>1).length<4) continue;
    const result=E.solve(p);
    if(result.solutions.length!==1)continue;
    if(!daily){
      const info=E.inspect(p,E.createState(p).cells);
      if(chapter===4&&!info.lines.some(l=>l.need>1&&l.candidates.length>l.need&&E.lineFit(l).forced.length))continue;
      if(chapter>=8){
        // Look for a genuine bottleneck after all single-tree and strip deductions.
        let st=E.createState(p), first=-1;
        while(!st.won){
          const tip=E.advice(p,st);
          if(tip.reason==='branch'){first=st.moves;break}
          st=E.mark(p,st,tip.index,tip.value);
        }
        if(first<0||chapter===9&&first>2)continue;
      }
    }
    const key=signature(p);
    if(signatures.has(key))continue;
    signatures.add(key);accepted=p;
  }
  if(!accepted)throw Error('Cannot generate '+i);
  (daily?bank:levels).push(accepted);
  if(!daily)console.log(i+1,accepted.rows,accepted.cols);
}
const code = "(function(root){\n  'use strict';\n  const levels = " + JSON.stringify(levels,null,2) + ";\n  const bank = [\n"+bank.map(p=>'    '+JSON.stringify(p)).join(',\n')+"\n  ];\n  if (typeof module === 'object' && module.exports) { module.exports = levels; Object.defineProperty(levels,'bank',{value:bank}); }\n  else {root.TentCampLevels = levels; root.TentCampBank = bank;}\n})(typeof globalThis !== 'undefined' ? globalThis : this);\n";
fs.writeFileSync(path.join(__dirname, 'levels.js'), code);
console.log('Generated', levels.length, 'puzzles and',bank.length,'daily bases with seed 0x14ca7e.');
