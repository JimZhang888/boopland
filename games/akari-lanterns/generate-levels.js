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
const text='/* 24 original, seeded, independently verified unique Akari puzzles. */\n(function(root){\n  const levels='+JSON.stringify(levels,null,2)+';\n  if(typeof module === "object" && module.exports) module.exports=levels;\n  else root.AkariLevels=levels;\n})(typeof globalThis !== "undefined" ? globalThis : this);\n';
fs.writeFileSync(path.join(__dirname,'levels.js'),text);
console.log(`Wrote ${levels.length} levels; verification nodes: ${levels.map(l=>l.verificationNodes).join(', ')}`);
