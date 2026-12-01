'use strict';
// Independent constraint models: never import or call a game's solver.
const pop=n=>{let k=0;for(;n;n&=n-1)k++;return k;};
const bit=v=>1<<v;
const values=m=>Array.from({length:10},(_,v)=>v).filter(v=>m&bit(v));
const sum=a=>a.reduce((x,y)=>x+y,0);
function permutations(n){const out=[];function visit(a,left){if(!left.length){out.push(a);return;}for(const x of left)visit([...a,x],left.filter(y=>y!==x));}visit([],Array.from({length:n},(_,i)=>i+1));return out;}
function tuplesSolve(count,domains,constraints,{limit=2,nodeLimit=300000,accept=()=>true}={}){
  const solutions=[];let nodes=0,exhausted=false;
  function visit(ds,cs){if(solutions.length>=limit||exhausted)return;if(++nodes>nodeLimit){exhausted=true;return;}
    ds=ds.slice();cs=cs.map(c=>({...c}));let changed=true;
    while(changed){changed=false;for(const c of cs){c.tuples=c.tuples.filter(t=>t.every((v,j)=>ds[c.cells[j]]&bit(v)));if(!c.tuples.length)return;
      for(let j=0;j<c.cells.length;j++){let union=0;for(const t of c.tuples)union|=bit(t[j]);const index=c.cells[j],next=ds[index]&union;if(!next)return;if(next!==ds[index]){ds[index]=next;changed=true;}}
    }}
    let index=-1;for(let i=0;i<count;i++)if(pop(ds[i])>1&&(index<0||pop(ds[i])<pop(ds[index])))index=i;
    if(index<0){const solution=ds.map(m=>values(m)[0]);if(accept(solution))solutions.push(solution);return;}
    for(const v of values(ds[index])){const next=ds.slice();next[index]=bit(v);visit(next,cs);}
  }
  visit(domains,constraints);return{solutions,nodes,exhausted};
}
function sumSolve(domains,constraints,{crossings=[],accept=()=>true,limit=2,nodeLimit=300000}={}){
  const solutions=[];let nodes=0,exhausted=false;
  function visit(ds){if(solutions.length>=limit||exhausted)return;if(++nodes>nodeLimit){exhausted=true;return;}ds=ds.map(x=>x.slice());let change=true;
    while(change){change=false;
      for(const [a,b]of crossings)for(const[x,y]of[[a,b],[b,a]])if(ds[x].every(v=>v>0)){if(!ds[y].includes(0))return;if(ds[y].length>1){ds[y]=[0];change=true;}}
      for(const c of constraints){const lo=sum(c.cells.map(i=>Math.min(...ds[i]))),hi=sum(c.cells.map(i=>Math.max(...ds[i])));if(lo>c.max||hi<c.min)return;
        for(const i of c.cells){const lowOther=lo-Math.min(...ds[i]),highOther=hi-Math.max(...ds[i]);const next=ds[i].filter(v=>v+lowOther<=c.max&&v+highOther>=c.min);if(!next.length)return;if(next.length!==ds[i].length){ds[i]=next;change=true;}}
      }
    }
    let index=-1;for(let i=0;i<ds.length;i++)if(ds[i].length>1&&(index<0||ds[i].length<ds[index].length))index=i;
    if(index<0){const solution=ds.map(x=>x[0]);if(accept(solution))solutions.push(solution);return;}
    for(const v of ds[index]){const next=ds.slice();next[index]=[v];visit(next);}
  }
  visit(domains);return{solutions,nodes,exhausted};
}
function visible(line){let max=0,count=0;for(const x of line)if(x>max){max=x;count++;}return count;}
function latin(p,kind){const n=p.size,perms=permutations(n),groups=[];
  for(let axis=0;axis<2;axis++)for(let u=0;u<n;u++){
    const cells=Array.from({length:n},(_,v)=>axis?v*n+u:u*n+v);
    const edges=(p.inequalities||[]).filter(e=>cells.includes(e.a)&&cells.includes(e.b));
    const tuples=perms.filter(t=>cells.every((i,j)=>!p.givens[i]||p.givens[i]===t[j])&&edges.every(e=>e.op==='<'?t[cells.indexOf(e.a)]<t[cells.indexOf(e.b)]:t[cells.indexOf(e.a)]>t[cells.indexOf(e.b)])&&
      (kind!=='sky'||((!p.clues[axis?'top':'left'][u]||visible(t)===p.clues[axis?'top':'left'][u])&&(!p.clues[axis?'bottom':'right'][u]||visible([...t].reverse())===p.clues[axis?'bottom':'right'][u]))));
    groups.push({cells,tuples});
  }
  return tuplesSolve(n*n,p.givens.map(x=>x?bit(x):((1<<(n+1))-2)),groups);
}
function kakuro(record){const rows=record.layout,w=rows[0].length,h=rows.length,flat=rows.join(''),white=[];
  for(let i=0;i<flat.length;i++)if(flat[i]!=='#')white.push(i);
  const index=new Map(white.map((x,i)=>[x,i])),groups=[],runs=[];
  for(const start of white)for(const[dx,dy]of[[1,0],[0,1]]){
    const sx=start%w,sy=Math.floor(start/w);if(rows[sy-dy]?.[sx-dx]&&rows[sy-dy][sx-dx]!=='#')continue;
    const cells=[];for(let x=sx,y=sy;x<w&&y<h&&rows[y][x]!=='#';x+=dx,y+=dy)cells.push(y*w+x);
    const target=sum(cells.map(i=>Number(flat[i]))),tuples=[];
    function make(a,left){if(a.length===cells.length){if(!left)tuples.push(a);return;}const remaining=cells.length-a.length-1;
      for(let d=1;d<=9;d++){if(a.includes(d))continue;const rest=left-d,available=Array.from({length:9},(_,i)=>i+1).filter(x=>x!==d&&!a.includes(x));if(rest<sum(available.slice(0,remaining))||rest>sum(available.slice(-remaining||available.length)))continue;make([...a,d],rest);}
    }
    make([],target);groups.push({cells:cells.map(i=>index.get(i)),tuples});runs.push({cells,target});
  }
  const result=tuplesSolve(white.length,white.map(()=>1022),groups);result.solutions=result.solutions.map(s=>Array.from({length:w*h},(_,i)=>index.has(i)?s[index.get(i)]:0));return{...result,runs};
}
function bridges(p){const points=p.islands,edges=[];
  for(let a=0;a<points.length;a++)for(const[dx,dy]of[[1,0],[0,1]]){let b=-1,distance=Infinity;for(let j=0;j<points.length;j++){
    const x=points[j][0]-points[a][0],y=points[j][1]-points[a][1];if((dx?y===0&&x>0:x===0&&y>0)&&x+y<distance){distance=x+y;b=j;}}
    if(b>=0)edges.push([a,b]);
  }
  const crossing=[];for(let i=0;i<edges.length;i++)for(let j=i+1;j<edges.length;j++){
    let[a,b]=edges[i].map(k=>points[k]),[c,d]=edges[j].map(k=>points[k]);if(a[1]!==b[1]){[a,b,c,d]=[c,d,a,b];}
    if(a[1]===b[1]&&c[0]===d[0]&&c[0]>Math.min(a[0],b[0])&&c[0]<Math.max(a[0],b[0])&&a[1]>Math.min(c[1],d[1])&&a[1]<Math.max(c[1],d[1]))crossing.push([i,j]);
  }
  const connected=s=>{const seen=new Set([0]);let change=true;while(change){change=false;edges.forEach(([a,b],i)=>{if(s[i]&&(seen.has(a)||seen.has(b))){if(!seen.has(a)||!seen.has(b))change=true;seen.add(a);seen.add(b);}});}return seen.size===points.length;};
  const constraints=points.map((p,i)=>({cells:edges.flatMap(([a,b],j)=>a===i||b===i?[j]:[]),min:p[2],max:p[2]}));
  return{...sumSolve(edges.map(()=>[0,1,2]),constraints,{crossings:crossing,accept:connected}),edges,crossing};
}
function akari(p){const rows=p.rows,h=rows.length,w=rows[0].length,whites=[];for(let i=0;i<w*h;i++)if(rows[Math.floor(i/w)][i%w]==='.')whites.push(i);
  const map=new Map(whites.map((x,i)=>[x,i])),groups=[],segments=[];
  for(const i of whites){const x=i%w,y=Math.floor(i/w);for(const[dx,dy]of[[1,0],[0,1]]){if(rows[y-dy]?.[x-dx]==='.')continue;const cells=[];for(let a=x,b=y;rows[b]?.[a]==='.';a+=dx,b+=dy)cells.push(map.get(b*w+a));segments.push(cells);groups.push({cells,min:0,max:1});}}
  for(let i=0;i<whites.length;i++)groups.push({cells:[...new Set(segments.filter(s=>s.includes(i)).flat())],min:1,max:whites.length});
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(/[0-4]/.test(rows[y][x])){const target=Number(rows[y][x]);groups.push({cells:[[x+1,y],[x-1,y],[x,y+1],[x,y-1]].filter(([a,b])=>rows[b]?.[a]==='.').map(([a,b])=>map.get(b*w+a)),min:target,max:target});}
  const r=sumSolve(whites.map(()=>[0,1]),groups);r.solutions=r.solutions.map(s=>whites.filter((x,i)=>s[i]));return r;
}
function adjacent(a,b,n){return Math.abs(Math.floor(a/n)-Math.floor(b/n))+Math.abs(a%n-b%n)===1;}
function touches(a,b,n){return Math.abs(Math.floor(a/n)-Math.floor(b/n))<=1&&Math.abs(a%n-b%n)<=1;}
function maxMatching(trees,tents,n){let masks=new Set([0]);for(const tent of tents){const next=new Set(masks);for(const mask of masks)trees.forEach((tree,i)=>{if(!(mask&(1<<i))&&adjacent(tree,tent,n))next.add(mask|(1<<i));});masks=next;}return Math.max(...[...masks].map(pop));}
function tents(p){const n=p.size,solutions=[],keys=new Set(),selected=[],rows=Array(n).fill(0),cols=Array(n).fill(0);let nodes=0,exhausted=false;
  const possible=p.trees.map(tree=>Array.from({length:n*n},(_,i)=>i).filter(i=>!p.trees.includes(i)&&adjacent(tree,i,n)));
  function visit(remaining){if(solutions.length>=2||exhausted)return;if(++nodes>300000){exhausted=true;return;}if(!remaining.length){if(rows.some((x,i)=>x!==p.rows[i])||cols.some((x,i)=>x!==p.cols[i]))return;const solution=[...selected].sort((a,b)=>a-b),key=solution.join(',');if(!keys.has(key)){keys.add(key);solutions.push(solution);}return;}
    let best=null,id=-1;for(const k of remaining){const choices=possible[k].filter(i=>rows[Math.floor(i/n)]<p.rows[Math.floor(i/n)]&&cols[i%n]<p.cols[i%n]&&!selected.some(j=>touches(i,j,n)));if(!choices.length)return;if(best===null||choices.length<best.length){best=choices;id=k;}}
    for(const i of best){selected.push(i);rows[Math.floor(i/n)]++;cols[i%n]++;visit(remaining.filter(k=>k!==id));cols[i%n]--;rows[Math.floor(i/n)]--;selected.pop();}
  }
  visit(p.trees.map((_,i)=>i));return{solutions,nodes,exhausted};
}
function domino(p){const used=new Set(),filled=new Set(),chosen=[],solutions=[];let nodes=0,exhausted=false;
  function visit(){if(solutions.length>=2||exhausted)return;if(++nodes>3000000){exhausted=true;return;}let a=0;while(a<p.grid.length&&filled.has(a))a++;if(a===p.grid.length){solutions.push(chosen.map(x=>x.slice()));return;}
    for(const b of[a+1,a+p.cols]){if(b>=p.grid.length||filled.has(b)||!adjacent(a,b,p.cols))continue;const key=[p.grid[a],p.grid[b]].sort((a,b)=>a-b).join('/');if(used.has(key))continue;used.add(key);filled.add(a);filled.add(b);chosen.push([a,b]);visit();chosen.pop();filled.delete(a);filled.delete(b);used.delete(key);}
  }
  visit();return{solutions,nodes,exhausted};
}
function rollingPose(s,d){let x=s.x,y=s.y,w=s.o==='X'?2:1,l=s.o==='Y'?2:1,h=s.o==='U'?2:1;
  if(d==='left'||d==='right'){x+=d==='right'?w:-h;[w,h]=[h,w];}else{y+=d==='down'?l:-h;[l,h]=[h,l];}
  return{x,y,o:w===2?'X':l===2?'Y':'U'};
}
const footprint=s=>s.o==='U'?[[s.x,s.y]]:s.o==='X'?[[s.x,s.y],[s.x+1,s.y]]:[[s.x,s.y],[s.x,s.y+1]];
function rollStep(p,s,d){const a={...s,...rollingPose(s,d)};const tiles=footprint(a).map(([x,y])=>p.rows[y]?.[x]||'.');const supported=mask=>tiles.every(t=>t!=='.'&&t!==' '&&(t!=='a'||(mask&1))&&(t!=='b'||(mask&2)));
  if(!supported(s.mask)||a.o==='U'&&tiles[0]==='~')return null;
  const press=q=>(p.switches||[]).flatMap((v,i)=>(!v.hard||q.o==='U')&&footprint(q).some(([x,y])=>x===v.x&&y===v.y)?[i]:[]);
  const old=press(s);a.mask=s.mask;for(const i of press(a))if(!old.includes(i))a.mask^=p.switches[i].mask;
  if(!supported(a.mask))return null;return a;
}
function rolling(p){const start={x:p.start[0],y:p.start[1],o:'U',mask:p.initialMask||0},q=[{s:start,path:[]}],key=s=>[s.x,s.y,s.o,s.mask].join(','),seen=new Set([key(start)]);
  for(let k=0;k<q.length&&k<100000;k++){const{s,path}=q[k];if(s.o==='U'&&s.x===p.goal[0]&&s.y===p.goal[1])return{solution:path,nodes:q.length,exhausted:false};for(const d of['up','right','down','left']){const next=rollStep(p,s,d);if(!next||seen.has(key(next)))continue;seen.add(key(next));q.push({s:next,path:[...path,d]});}}
  return{solution:null,nodes:q.length,exhausted:q.length>=100000};
}
function trafficMove(p,s,a){if(s[0]===6)return null;const id=p.vehicles.findIndex(v=>v.id===a.id);if(id<0)return null;const v=p.vehicles[id];if(!Number.isInteger(a.dx)||!Number.isInteger(a.dy)||v.axis==='h'&&a.dy||v.axis==='v'&&a.dx)return null;
  const delta=v.axis==='h'?a.dx:a.dy;if(!delta)return null;const goal=s[id]+delta;if(goal<0||goal>6-v.length&&!(id===0&&goal===6))return null;
  const occupied=new Set();p.vehicles.forEach((car,i)=>{if(i===id)return;for(let z=0;z<car.length;z++)occupied.add(car.axis==='h'?car.lane*6+s[i]+z:(s[i]+z)*6+car.lane);});
  for(let position=s[id]+Math.sign(delta);position!==goal+Math.sign(delta);position+=Math.sign(delta))for(let z=0;z<v.length;z++){const at=position+z;if(at>=6){if(id===0&&goal===6)continue;return null;}const cell=v.axis==='h'?v.lane*6+at:at*6+v.lane;if(occupied.has(cell))return null;}
  const next=s.slice();next[id]=goal;return next;
}
function traffic(p){const start=p.vehicles.map(v=>v.position),q=[{s:start,path:[]}],seen=new Set([start.join(',')]);for(let k=0;k<q.length&&k<150000;k++){const{s,path}=q[k];if(s[0]===6)return{solution:path,nodes:q.length,exhausted:false};for(const v of p.vehicles)for(let d=-6;d<=6;d++){if(!d)continue;const a={id:v.id,dx:v.axis==='h'?d:0,dy:v.axis==='v'?d:0},next=trafficMove(p,s,a);if(!next)continue;const key=next.join(',');if(seen.has(key))continue;seen.add(key);q.push({s:next,path:[...path,a]});}}
  return{solution:null,nodes:q.length,exhausted:q.length>=150000};}
function pipe(size,cells,source){const ports=[[0,-1,1,4],[1,0,2,8],[0,1,4,1],[-1,0,8,2]],graph=cells.map(()=>[]);let leaks=0;
  for(let i=0;i<cells.length;i++)for(const[dx,dy,b,op]of ports){if(!(cells[i]&b))continue;const x=i%size+dx,y=Math.floor(i/size)+dy;if(x<0||y<0||x>=size||y>=size||!(cells[y*size+x]&op))leaks++;else graph[i].push(y*size+x);}
  const seen=new Set([source]),queue=[source];for(const i of queue)for(const j of graph[i])if(!seen.has(j)){seen.add(j);queue.push(j);}return{leaks,connected:seen.size,solved:!leaks&&seen.size===cells.length};}
function slide2048(board,direction){const next=Array(16).fill(0);let score=0;for(let lane=0;lane<4;lane++){const indices=[];for(let j=0;j<4;j++){const x=direction==='left'?j:direction==='right'?3-j:lane,y=direction==='up'?j:direction==='down'?3-j:lane;indices.push(y*4+x);}const out=[];for(const i of indices){const n=board[i];if(!n)continue;const top=out.at(-1);if(top&&top.n===n&&!top.used){top.n+=n;top.used=true;score+=top.n;}else out.push({n,used:false});}out.forEach((v,i)=>next[indices[i]]=v.n);}return{board:next,score};}
module.exports={latin,kakuro,bridges,akari,tents,maxMatching,domino,rollingPose,rollStep,rolling,trafficMove,traffic,pipe,slide2048,visible};
