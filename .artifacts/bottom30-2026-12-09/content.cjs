const fs=require('fs'),vm=require('vm'),path=require('path');
const root=path.resolve(__dirname,'../..');
const file=path.join(root,'games/mirror-lighthouse/optics.js');
let source=fs.readFileSync(file,'utf8');
const E=vm.runInNewContext(source.replace('return { maps: layouts.map(chart), trace, hint };','return { maps: layouts.map(chart), trace, hint, chart, winningMasks };')+'\nMirrorOptics');
let seed=918273;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const extra=[];const dirs=[[0,-1],[1,0],[0,1],[-1,0]];
for(let attempt=0;attempt<10000&&extra.length<4;attempt++){
 const rows=Array.from({length:6},()=>Array(6).fill('.')),seen=new Set();
 let x=0,y=1+Math.floor(random()*4),dir=1,turns=0;rows[y][x]='>';seen.add(x+','+y);
 for(let step=0;step<30;step++){
  const [dx,dy]=dirs[dir];x+=dx;y+=dy;if(x<0||x>5||y<0||y>5||seen.has(x+','+y))break;
  seen.add(x+','+y);
  if(turns>=5&&(random()<.4||step>20)){
   rows[y][x]='T';
   const data=rows.map(r=>r.join('')),map=E.chart(data),wins=E.winningMasks(map);
   const pop=n=>n.toString(2).replace(/0/g,'').length;
   if(wins.length&&wins.every(w=>pop(w^map.start)>=3)&&!extra.some(e=>e.join('')===data.join('')))extra.push(data);
   break;
  }
  if(random()<.65){
   const next=dir^(random()<.5?1:3),[nx,ny]=dirs[next];
   if(x+nx>=0&&x+nx<=5&&y+ny>=0&&y+ny<=5&&!seen.has((x+nx)+','+(y+ny))){
    // Start every mirror opposite its generated winning orientation.
    rows[y][x]=(next^dir)===1?'\\':'/';dir=next;turns++;
   }
  }
 }
}
if(extra.length!==4)throw Error('Could not generate four valid charts');
const backup=path.join(__dirname,'before/games/mirror-lighthouse/optics.js');fs.mkdirSync(path.dirname(backup),{recursive:true});if(!fs.existsSync(backup))fs.copyFileSync(file,backup);
source=source.replace('  const directions =','  layouts.push(...'+JSON.stringify(extra)+');\n  const directions =');fs.writeFileSync(file,source);
console.log(JSON.stringify(extra));
