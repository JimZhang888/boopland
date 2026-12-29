const fs=require('node:fs'),assert=require('node:assert/strict'),S=require('./rules.js');
const adjacent=process.argv.includes('--adjacent');
const distance=adjacent?S.adjacentSteps:S.steps;
let seed=adjacent?182243:15021;
const rnd=n=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return Math.floor(seed*n/4294967296)};
const pick=a=>a[rnd(a.length)];
const levels=[],names=new Set();
if(adjacent){
  const original=JSON.parse(fs.readFileSync(__dirname+'/levels.js','utf8').split('=')[1].split(';')[0]);
  for(const l of original)names.add(JSON.stringify([l.start.length,S.total(l.start),l.days]));
}
function emit(start,max,days){
  const l={start,max,days}, key=JSON.stringify([start.length,S.total(start),days]);
  if(names.has(key))return false;
  if(adjacent)l.adjacent=true;
  const f=S.futures(l);
  if(f.some(g=>g.length===0)||S.possible(start,days[0]))return false;
  l.par=S.plan(l);
  names.add(key);levels.push(l);return true
}
const day=w=>({sun:[0,0],w});
if(!adjacent)emit([2,1,1],3,[day([1,0,2,3])]);
function diff(a,b){return a.w.filter((v,i)=>v!==b.w[i]).length}
function generate(n,max,num,long,minimum){
  for(let tries=0;tries<8000;tries++){
    const count=n+rnd(n+1),forms=S.splits(n,max,count);
    const plans=[],goals=[];
    let last=pick(forms);
    for(let d=0;d<num;d++){
      const sun=long?pick([[0,1],[1,0],[0,0]]):[0,0],durations=[];
      for(let i=0;i<=n;i++)durations.push(!i?0:i===n?1:rnd(2));
      const spec={sun,w:durations.map((dir,i)=>2*dir+Number(S.shadow(last,i,dir,sun[dir])))};
      if(d>0&&(diff(plans.at(-1),spec)<1||S.possible(last,plans.at(-1))))break;
      const valid=forms.filter(h=>S.possible(h,spec));
      if(d>0&&valid.some(h=>goals.at(-1).includes(h)))break;
      plans.push(spec);goals.push(valid);
      last=pick(forms.filter(h=>distance(last,h)===1&&!valid.includes(h)));
      if(!last)break
    }
    if(plans.length!==num||num===1&&goals[0].length>1||num>1&&goals[0].length<2||long&&!plans.some(p=>p.sun.includes(1)))continue;
    const future=S.futures({start:forms[0],max,days:plans,adjacent});
    if(!future[0].length||num>1&&future[0].length>=goals[0].length)continue;
    const goodStarts=forms.filter(h=>!goals[0].includes(h)&&Math.min(...future[0].map(x=>distance(x,h)))===minimum);
    if(goodStarts.length&&emit(pick(goodStarts),max,plans))return
  }
  throw Error(levels.length+' not enough plans')
}
for(let j=adjacent?0:1;j<12;j++)generate(3,3,1,false,1+Math.floor(j/(adjacent?4:6)));
if(!adjacent)for(const goal of [[1,1,2,3],[1,0,3,3]])emit([2,0,2],3,[day([1,1,3,3]),day(goal)]);
for(let j=adjacent?12:14;j<144;j++){
 const chapter=j<48?Math.floor(j/12):1+j%3;
 const n=chapter<2&&j<19?3:4;
 generate(n,n,chapter===3?3:2,chapter>=2,adjacent?(j<19?1+j%2:2+j%3):(j<19?1:2+j%2))
}
assert.equal(levels.length,144);
const dest=adjacent?'/adjacent.js':'/levels.js',name=adjacent?'adjacentLevels':'streetLevels';
fs.writeFileSync(__dirname+dest,'const '+name+' = [\n'+levels.map(l=>'  '+JSON.stringify(l)).join(',\n')+'\n];\n');
console.log('Validated',levels.length,'distinct sets of wishes');
