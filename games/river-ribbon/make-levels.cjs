/* Offline puzzle editor: intersect the legal channels, crossings and landmarks.
   Every exported page is then checked against all its possible shapes. */
const fs=require('node:fs'),assert=require('node:assert/strict'),R=require('./rules.js');
const linked=process.argv.includes('--linked');
const moves=linked?R.linkedMoves:R.moves;
let seed=linked?852174:20936201;
function rnd(n){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return Math.floor(seed*n/4294967296)}
const pick=a=>a[rnd(a.length)], shuffled=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){let j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const seen=new Set(),levels=[];
const layout=(h,b,g)=>JSON.stringify([h,b,g].map(points=>points.slice().sort()));
const original=linked?JSON.parse(fs.readFileSync(__dirname+'/levels.js','utf8').split('=')[1].split(';')[0]):[];
const known=new Set(original.map(l=>layout(l.h,l.b,l.g)));
function emit(start,h,b,g,flip){
  assert(!known.has(layout(h,b,g)));
  known.add(layout(h,b,g));
  const l={start,h,b,g,flip},valid=R.all(start.length-1,flip).filter(s=>R.check(l,s).ok);
  assert.equal(valid.length,1,JSON.stringify(l));l.answer=valid[0];l.par=moves(l.start,l.answer);
  assert(l.par>=1);levels.push(l);seen.add(l.answer.join(''));
}
if(linked){
  emit([3,3,0],[],[[1,2],[1,4]],[],false);
  emit([2,4,0],[],[[5,2]],[[4,4]],false);
  emit([4,3,0],[],[[3,2]],[[4,1]],false);
}else{
  emit([3,0],[],[[1,3]],[],false);
emit([2,0],[],[],[[3,1]],false);
emit([4,0],[[3,3]],[[2,3]],[],false);
}
const memo={};
function library(n,flip){
  const key=n+':'+flip;
  if(memo[key])return memo[key];
  const states=R.all(n,flip), geom=states.map(R.geometry),items=[];
  const fixed=[[0,3],[3,0],[6,3],[3,6]];
  for(let x=.8;x<=5.21;x+=.2)for(let y=.8;y<=5.21;y+=.2){
    const p=[+x.toFixed(2),+y.toFixed(2)];
    if(fixed.some(q=>Math.hypot(q[0]-x,q[1]-y)<1.12))continue;
    if(R.rows[n].some(d=>Math.abs(y-d)<.415))continue;
    for(let what of ['b','g','h']){
      const set=new Uint8Array(states.length),fit=[];
      geom.forEach(({water,road},j)=>{
        const a=R.distance(p,water),b=R.distance(p,road);
        set[j]=what==='h'?Math.min(a,b)>=.62:what==='b'?a<.31:b<.31;
        if(what==='h'?Math.min(a,b)>.77:what==='b'?a<.14&&b>.58:b<.14&&a>.6)fit.push(j)
      });
      if(fit.length)items.push({p,set,fit,what})
    }
  }
  const options=states.map(()=>({b:[],g:[],h:[]}));
  for(const e of items)for(const i of e.fit)options[i][e.what].push(e);
  return memo[key]={states,options}
}
function generate(n,flip,counts,par){
  const {states,options}=library(n,flip);
  for(let tries=0;tries<9500;tries++){
    const id=rnd(states.length),goal=states[id],want=pick(counts);
    if(seen.has(goal.join(''))&&tries<250)continue;
    if(n===4&&goal.slice(1,n).some((x,i)=>Math.abs(x-goal[i])>3))continue;
    if(goal.slice(0,n).every(x=>x===3))continue;
    const all=[],batch=shuffled(want.split(''));
    for(const t of batch){
      const pool=options[id][t];
      if(!pool.length)break;
      let best,limit=Infinity;
      for(let k=0;k<15;k++){
        const e=pick(pool);
        if(all.some(x=>Math.hypot(x.p[0]-e.p[0],x.p[1]-e.p[1])<1))continue;
        let left=0;
        for(let j=0;j<states.length;j++)if(e.set[j]&&all.every(i=>i.set[j]))left++;
        if(left<limit){best=e;limit=left}
      }
      if(!best)break;
      all.push(best);
      if(limit===1)break;
    }
    if(all.length<2||all.length>want.length||(!all.some(i=>i.what==='b')&&!all.some(i=>i.what==='g')))continue;
    if(n>=3&&(!all.some(i=>i.what==='b')||!all.some(i=>i.what==='g')))continue;
    const keep=all.every((obj,k)=>states.some((_,j)=>!obj.set[j]&&all.every((i,z)=>k===z||i.set[j])));
    if(!keep||states.some((v,j)=>j!==id&&all.every(i=>i.set[j])))continue;
    let positions=states.filter(s=>moves(s,goal)===par&&s[n]===0&&(!linked||s[0]!==goal[0]));
    if(!positions.length)continue;
    const initial=positions.find(s=>s.slice(0,n).every(x=>x===3))||pick(positions);
    const pts=t=>all.filter(i=>i.what===t).map(i=>i.p);
    if(known.has(layout(pts('h'),pts('b'),pts('g'))))continue;
    emit(initial,pts('h'),pts('b'),pts('g'),flip);
    return;
  }
  throw Error([levels.length,n,flip,counts,par])
}
for(let j=3;j<9;j++)generate(2,false,['hhbg','bbh','hgg'],j<5?1:2);
if(linked){
  for(let j=9;j<14;j++)generate(2,false,['hhbg','bbg','hgg'],2);
}else{
emit([3,3,0],[[4,3],[5,4.5],[1,3.5]],[],[],false);
emit([4,4,0],[[5,5],[2.5,1.5],[2.5,4.5]],[],[],false);
emit([2,1,0],[[3,3],[4.5,1],[3,5]],[],[],false);
for(let y of [2.5,3.5])emit([3,3,0],[[4,1],[1,5]],[[2,3]],[[5,y]],false);
}
for(let i=14;i<144;i++){
 let chapter=i<48?Math.floor(i/12):1+(i%3);
 let n=chapter===1?3:chapter===2?i<28?2:3:4;
 let flip=chapter>1;
 generate(n,flip,['hbbgg','hhbgg','hhbbg','hhbgbg'],flip&&i%4===3?n+1:n-(i%6===2?1:0));
}
assert.equal(new Set(levels.map(l=>JSON.stringify([l.h,l.b,l.g]))).size,levels.length);
const dest=linked?'/linked.js':'/levels.js',name=linked?'linkedLevels':'riverLevels';
fs.writeFileSync(__dirname+dest,'const '+name+' = [\n'+levels.map(l=>'  '+JSON.stringify(l)).join(',\n')+'\n];\n');
console.log(levels.length,'unique puzzles',seen.size,'distinct solutions');
