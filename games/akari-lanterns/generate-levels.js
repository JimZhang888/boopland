/* Offline authoring only; normal play loads levels.js with a plain script. */
'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {solve,seeded}=require('./solver.js');
const random=seeded(0xA6A211);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const levels=[]; const seen=new Set();
for(let chapter=0;chapter<4;chapter++) {
  const size=5+chapter;
  let attempts=0;
  while(levels.length<(chapter+1)*6) {
    if(++attempts>50000) throw new Error('Generation budget exhausted');
    const grid=Array.from({length:size},()=>Array.from({length:size},()=>random()<0.24+chapter*0.012?'#':'.'));
    const white=[],lit=new Set(),lamps=[];
    for(let y=0;y<size;y++)for(let x=0;x<size;x++)if(grid[y][x]==='.')white.push(y*size+x);
    if(white.length<size*size*.6 || white.length>size*size*.85)continue;
    for(const i of shuffle(white.slice()))if(!lit.has(i)) {
      lamps.push(i);lit.add(i);const x=i%size,y=Math.floor(i/size);
      for(const [dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]])for(let a=x+dx,b=y+dy;a>=0&&b>=0&&a<size&&b<size&&grid[b][a]==='.';a+=dx,b+=dy)lit.add(b*size+a);
    }
    if(lamps.length<4+chapter)continue;
    const walls=[];
    for(let y=0;y<size;y++)for(let x=0;x<size;x++)if(grid[y][x]==='#') {
      walls.push(y*size+x);
      grid[y][x]=String([[x+1,y],[x-1,y],[x,y+1],[x,y-1]].filter(([a,b])=>a>=0&&b>=0&&a<size&&b<size&&lamps.includes(b*size+a)).length);
    }
    let rows=grid.map(row=>row.join(''));
    if(seen.has(rows.join('')))continue;
    let result=solve(rows);
    if(result.aborted||result.solutions.length!==1)continue;
    // Thin the numbered walls while preserving unique solvability.
    for(const i of shuffle(walls.slice())) {
      const y=Math.floor(i/size),x=i%size,old=grid[y][x];
      if(chapter===0 && random()<.5)continue;
      grid[y][x]='#'; rows=grid.map(row=>row.join(''));
      const trial=solve(rows);
      if(trial.aborted||trial.solutions.length!==1)grid[y][x]=old;
    }
    rows=grid.map(row=>row.join(''));result=solve(rows);
    const id='lantern-'+String(levels.length+1).padStart(2,'0');
    seen.add(rows.join(''));
    levels.push({id,chapter,rows,solution:result.solutions[0],verificationNodes:result.nodes});
  }
  console.log(`Chapter ${chapter+1}: ${attempts} candidates`);
}
levels.sort((a,b)=>a.chapter-b.chapter || a.verificationNodes-b.verificationNodes || a.solution.length-b.solution.length);
levels.forEach((level,i)=>{level.id='lantern-'+String(i+1).padStart(2,'0');});

// Use different wall grammars for each of the six new chapters.
// 4 long alley, 5 three-way junctions, 6 opposing shutters,
// 7 half-turn, 8 diagonal reflection, 9 sparse clues with deep branches.
const daily=[];
function candidate(chapter,n){
  const b=Array.from({length:n},()=>Array(n).fill('.'));
  const walls=[],open=[],lit=new Set(),lamps=[];
  const line=1+Math.floor(random()*(n-2));
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    if(chapter===4&&y===line)continue;
    if(chapter===5&&Math.abs(x-line)+Math.abs(y-line)<=1)continue;
    if(chapter===6&&(x===2||x===n-3)){
      if(y!==(x===2?line:n-1-line)&&y%2===0)b[y][x]='#';
      continue;
    }
    if(random()<(chapter===7||chapter===8?.155:.28)){
      b[y][x]='#';
      if(chapter===7)b[n-1-y][n-1-x]='#';
      if(chapter===8)b[x][y]='#';
    }
  }
  if(chapter===5)b[line][line]='#';
  for(let i=0;i<n*n;i++)(b[Math.floor(i/n)][i%n]==='.'?open:walls).push(i);
  if(open.length<n*n*.63||open.length>n*n*.81)return;
  const dirs=[[1,0],[-1,0],[0,1],[0,-1]];
  for(const i of shuffle(open))if(!lit.has(i)){
    lamps.push(i);lit.add(i);
    for(const [dx,dy] of dirs){
      for(let y=Math.floor(i/n)+dy,x=i%n+dx;b[y]?.[x]==='.';x+=dx,y+=dy)lit.add(y*n+x);
    }
  }
  if(lamps.length<n+2)return;
  for(const i of walls){
    const x=i%n,y=Math.floor(i/n);
    b[y][x]=String(dirs.filter(([dx,dy])=>b[y+dy]?.[x+dx]==='.'&&lamps.includes(i+dx+n*dy)).length);
  }
  if(chapter===5&&Number(b[line][line])<3)return;
  const rows=()=>b.map(row=>row.join(''));
  const unique=()=>{const s=solve(rows(),{maxNodes:1000});return !s.aborted&&s.solutions.length===1?s.nodes:0;};
  if(!unique())return;
  for(const i of shuffle(walls)){
    const x=i%n,y=Math.floor(i/n),old=b[y][x];
    if(chapter===5&&x===line&&y===line)continue;
    b[y][x]='#';
    if(!unique())b[y][x]=old;
  }
  const key=rows().join('').replace(/\d/g,'#');
  if(seen.has(key))return;
  seen.add(key);
  return {chapter,rows:rows(),solution:lamps.sort((a,b)=>a-b),verificationNodes:unique()};
}
const bands=[[1,15],[3,29],[13,51],[21,85],[37,151],[65,999]];
for(let chapter=4;chapter<10;chapter++){
  const n=chapter===4?7:8,[low,high]=bands[chapter-4];
  const group=[];
  for(let t=0;group.length<6;t++){
    if(t>=50000)throw Error('Budget '+chapter+' '+group.length);
    const d=candidate(chapter,n);
    if(!d)continue;
    if(d.verificationNodes>=low&&d.verificationNodes<=high)group.push(d);
  }
  levels.push(...group.sort((a,b)=>a.verificationNodes-b.verificationNodes));
  console.log(chapter,group.map(d=>d.verificationNodes));
}
for(let i=0;i<84;i++){
  let d;
  while(!d)d=candidate(4+i%6,7+i%2);
  daily.push({...d,id:'day-'+i});
}
levels.forEach((d,i)=>d.id='lantern-'+String(i+1).padStart(2,'0'));
const text=`/* Fixed originals. Rebuild offline with generate-levels.js. */
(function(root){
  const levels=${JSON.stringify(levels,null,2)};
  const daily=${JSON.stringify(daily)};
  if(typeof module === "object" && module.exports){
    module.exports=levels;
    Object.defineProperty(levels,'daily',{value:daily});
  }else{root.AkariLevels=levels;root.AkariDaily=daily;}
})(globalThis);
`;
fs.writeFileSync(path.join(__dirname,'levels.js'),text);
