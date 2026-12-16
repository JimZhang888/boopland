/* Offline second edition. Generate connected masks and eliminate competing solutions.
 * The 24 original pages keep their original IDs, order and clue sets. */
const E = require('./engine.js');
let seed = 0x938f5140;
function random() { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return (seed >>> 0) / 4294967296; }
const pick = list => list[Math.floor(random() * list.length)];
function shape(n) {
  const w = pick([[5,6],[6,7,7],[8,8,9]][n]), h = pick([w,w,w-1]);
  const grid = Array.from({length:w*h}, (_,i) => i >= w && i%w && random() < .78 ? '.' : '#');
  let changed;
  do {
    changed = false;
    for (let i=w+1; i<grid.length; i++) if (grid[i] === '.' &&
      (grid[i-1] !== '.' && grid[i+1] !== '.' || grid[i-w] !== '.' && grid[i+w] !== '.')) {
      changed = true; grid[i] = '#';
    }
  } while(changed);
  const size = grid.filter(s=>s==='.').length;
  if (size < [11,19,30][n] || size > [17,27,44][n]) return;
  for (let i=1; i<w; i++) if (!grid.some((v,j)=>j%w===i && v==='.')) return;
  const rows = Array.from({length:h},(_,r)=>grid.slice(r*w,(r+1)*w).join(''));
  if (rows.slice(1).some(s=>!s.includes('.'))) return;
  const p = E.topology(rows);
  const seen = new Set([p.white[0]]);
  for (const i of seen) for (const id of p.memberships[i]) for (const j of p.runs[id].cells) seen.add(j);
  if (seen.size !== size || p.runs.some(r=>r.cells.length>5)) return;
  return p;
}
function design(p,level) {
  let a=Array(p.width*p.height).fill(0);
  function change(i) {
    const used = p.memberships[i].flatMap(id=>p.runs[id].cells.map(j=>a[j]));
    const options = [1,2,3,7,8,9,1,2,8,9,1,9].filter(d=>!used.includes(d));
    a[i]=pick(options.length?options:[4,5,6].filter(d=>!used.includes(d))) || a[i];
  }
  const available=p.white.slice();
  while(available.length) change(available.splice(Math.floor(random()*available.length),1)[0]);
  let best=Infinity, bestGrid=a.slice();
  for(let attempt=0;attempt<220;attempt++){
    p.runs.forEach(r=>r.sum=r.cells.reduce((sum,i)=>sum+a[i],0));
    const info=p.runs.map(r=>E.combinations(r.cells.length,r.sum).reduce((m,c)=>m|c,0));
    const cost=p.white.reduce((s,i)=>s+E.digits(info[p.memberships[i][0]]&info[p.memberships[i][1]]).length,0);
    if(cost<=best || random()<.04) { bestGrid=a.slice(); best=cost; }
    if(cost>p.white.length*3.7 || (cost>best && random()>.12)){
      a=bestGrid.slice(); change(pick(p.white));continue;
    }
    const s=E.solve(p,null,2,level===2?450:100);
    if(!s.exhausted && s.solutions.length===1) {
      if (level===0 && s.nodes>9 || level===1 && s.nodes<3 || level===2 && s.nodes<15) return;
      const layout=Array.from({length:p.height},(_,i)=>a.slice(i*p.width,(i+1)*p.width).map(d=>d||'#').join(''));
      return {layout,nodes:s.nodes};
    }
    const diff=p.white.filter(i=>s.solutions.some(v=>v[i]!==a[i]));
    a=bestGrid.slice(); change(pick(diff.length?diff:p.white));
  }
}
module.exports = function extend(legacy) {
  const out=legacy.slice(), used=new Set(legacy.map(r=>JSON.stringify(E.topology(r.layout).white)));
  for(const [n,difficulty] of ['easy','medium','hard'].entries()){
    const pages=[];
    for (let k=0;k<4000000 && pages.length<36;k++) {
      const p=shape(n);
      if(!p || used.has(JSON.stringify(p.white))) continue;
      const rec=design(p,n);
      if(!rec)continue;
      used.add(JSON.stringify(p.white)); pages.push({...rec,size:p.white.length});
      console.log(difficulty,pages.length,p.white.length,rec.nodes,k);
    }
    if(pages.length!==36) throw Error('insufficient pages');
    pages.sort((a,b)=>a.size+3*Math.log(a.nodes)-b.size-3*Math.log(b.nodes));
    let number=9;
    pages.forEach(({layout},i)=>{
      const daily=i%5===1 || i%5===3;
      const id=(daily?'day-'+difficulty+'-'+i:difficulty+'-'+String(number++).padStart(2,'0'));
      out.push({id,difficulty,layout});
    });
    if(number!==31) throw Error('page count');
  }
  return out;
};
