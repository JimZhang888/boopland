/* Offline authoring. Exhaust complete reversible components, then exact multi-source BFS. */
const fs=require('node:fs'),path=require('node:path'),E=require('../engine.js');
const out=path.resolve(__dirname,'..');
let seed=0x67a2d90;const rand=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296;};
const shuffle=a=>a.map(x=>[rand(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
function pack(w,h,pieces,exit){const cells=new Array(w*h).fill(false),s=[];function rec(i){if(i===pieces.length)return true;const [pw,ph]=pieces[i];const positions=i===0?[(h-2)*w+exit]:shuffle(Array.from({length:w*h},(_,j)=>j));for(const v of positions){const x=v%w,y=Math.floor(v/w);if(x+pw>w||y+ph>h)continue;let a=[];for(let b=0;b<ph;b++)for(let c=0;c<pw;c++)a.push(v+b*w+c);if(a.some(k=>cells[k]))continue;a.forEach(k=>cells[k]=true);s.push(v);if(rec(i+1))return true;s.pop();a.forEach(k=>cells[k]=false);}return false;}return rec(0)?s:null;}
function component(l,max=105000){const g=E.groups(l),states=[l.start],map=new Map([[E.key(l,l.start,g),0]]),adj=[];for(let j=0;j<states.length;j++){let edges=[];for(const m of E.moves(l,states[j])){const s=states[j].slice();s[m.i]=m.to;const k=E.key(l,s,g);let n=map.get(k);if(n===undefined){n=states.length;map.set(k,n);states.push(s);if(states.length>max)return null;}edges.push(n);}adj.push(edges);}const dist=new Int16Array(states.length).fill(-1),queue=[];states.forEach((s,i)=>{if(E.atGate(l,s)){dist[i]=1;queue.push(i);}});for(let j=0;j<queue.length;j++){const v=queue[j];for(const u of adj[v])if(dist[u]<0){dist[u]=dist[v]+1;queue.push(u);}}return {states,dist,count:states.length};}
function signature(l,s){const raw=(flip)=>`${l.w},${l.h},${flip?l.w-2-l.exit:l.exit}:`+l.pieces.map((p,i)=>[i===0?'P':p.join('x'),(flip?l.w-p[0]-s[i]%l.w:s[i]%l.w),Math.floor(s[i]/l.w)].join(',')).sort().join(';');return [raw(false),raw(true)].sort()[0];}
// Dense shape families: flower pots (1x1), planters (1x2 / 2x1), long benches (3x1), wide beds (2x2).
const specs=[
 [3,4,[[1,1],[1,2]],0,2,5], [3,4,[[1,1],[1,1],[1,2]],0,3,6], [4,4,[[2,1],[1,2],[1,1],[1,1],[1,1],[1,1]],1,4,8],
 [4,4,[[1,2],[1,2],[2,1],[1,1],[1,1],[1,1]],1,7,12], [4,4,[[2,1],[2,1],[2,1],[1,1],[1,1],[1,1]],0,9,14], [4,4,[[1,2],[1,2],[1,2],[1,1],[1,1],[1,1]],1,10,16],
 [4,5,[[1,2],[1,2],[2,1],[2,1],[2,1],[1,1],[1,1],[1,1],[1,1]],0,13,21], [4,5,[[1,2],[1,2],[1,2],[1,2],[2,1],[1,1],[1,1],[1,1],[1,1]],1,16,24], [4,5,[[2,1],[2,1],[2,1],[2,1],[2,1],[1,1],[1,1],[1,1],[1,1]],0,18,27],
 [4,5,[[1,2],[1,2],[1,2],[1,2],[2,1],[1,1],[1,1],[1,1],[1,1]],1,23,35], [4,5,[[1,2],[1,2],[2,1],[2,1],[2,1],[1,1],[1,1],[1,1],[1,1]],1,26,38], [4,5,[[1,3],[1,2],[2,1],[2,1],[1,1],[1,1],[1,1],[1,1],[1,1]],1,29,42],
 [4,5,[[1,3],[1,2],[1,2],[2,1],[1,1],[1,1],[1,1],[1,1],[1,1]],0,34,48], [4,5,[[3,1],[2,1],[2,1],[1,2],[1,1],[1,1],[1,1],[1,1],[1,1]],1,36,54], [4,6,[[1,3],[1,3],[1,2],[1,2],[2,1],[2,1],[1,1],[1,1],[1,1],[1,1]],1,38,58],
 [4,5,[[1,2],[1,2],[1,2],[1,2],[2,1],[1,1],[1,1],[1,1],[1,1]],0,44,68], [4,6,[[2,2],[1,2],[1,2],[1,2],[2,1],[2,1],[1,1],[1,1],[1,1],[1,1]],1,50,80], [4,5,[[1,2],[1,2],[1,2],[1,2],[2,1],[1,1],[1,1],[1,1],[1,1]],1,66,100]
];
const levels=[],seen=new Set(),report=[];
for(let f=0;f<specs.length;f++){
 const [w,h,shapes,exit,min,max]=specs[f],pieces=[[2,2],...shapes];let c,l,attempt=0;
 while(attempt++<15){const start=pack(w,h,pieces,exit);if(!start)continue;l={w,h,pieces,exit,start};c=component(l);if(c&&Math.max(...c.dist)>=min)break;c=null;}
 if(!c)throw Error(`No component for family ${f}`);
 let candidates=c.states.map((s,i)=>({s,d:c.dist[i]})).filter(a=>a.d>=min&&a.d<=max);
 const selected=[];
 for(let j=0;j<4;j++){
  const target=min+(max-min)*j/3;
  const scored=candidates.filter(a=>!seen.has(signature(l,a.s))).map(a=>{const sep=selected.length?Math.min(...selected.map(b=>a.s.reduce((n,v,i)=>n+(v===b.s[i]?0:1),0))):pieces.length;return {...a,score:Math.abs(a.d-target)*3-sep+rand()};}).sort((a,b)=>a.score-b.score);
  const a=scored[0];if(!a)throw Error('Not enough distinct candidates');selected.push(a);seen.add(signature(l,a.s));
  levels.push({...l,start:a.s,optimal:a.d,family:f+1});
 }
 report.push({family:f+1,w,h,shapes,exit,component:c.count,diameter:Math.max(...c.dist),selected:selected.map(a=>a.d)});
 console.log(JSON.stringify(report.at(-1)));
}
// Six books, with a gentle ascending curve inside each twelve-page book.
for(let b=0;b<6;b++){const slice=levels.splice(b*12,12).sort((a,b)=>a.optimal-b.optimal);levels.splice(b*12,0,...slice);}
levels.forEach((l,i)=>{l.id=i+1;l.book=Math.floor(i/12);const r=E.solve(l,l.start);if(r.status!=='solved'||r.path.length!==l.optimal)throw Error(`Distance mismatch ${i}`);l.solution=r.path;});
fs.writeFileSync(path.join(out,'levels.js'),`/* Deterministic authored layouts; source and verification in tools/ and tests/. */\n(function(r){const levels=${JSON.stringify(levels)};if(typeof module==='object')module.exports=levels;else r.GardenLevels=levels;})(globalThis);\n`);
fs.mkdirSync(path.join(out,'qa'),{recursive:true});fs.writeFileSync(path.join(out,'qa','generation.json'),JSON.stringify({seed:'0x67a2d90',levels:levels.length,families:report},null,2));

