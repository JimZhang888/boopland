// Offline authoring tool. Terrain is explicitly composed below, never random rocks.
// Coordinates are row-major; walls form islands, ledges, gates, bays and doglegs.
const fs=require('node:fs'),path=require('node:path'),E=require('./engine.js');
const terrains=[
// I: Rim, turn, return. Five-cell gardens with deliberately open sightlines.
[6,7,12],[6,8,16],[7,12,17],[6,7,18],[8,11,12],[6,13,16],[7,8,16,17],[0,6,11,18],[7,8,12,16],[6,7,13,18],[7,11,18],[6,8,17,22],
// II: Ledges and staggered gates. Six-cell gardens, no new rules.
[7,8,16,22],[8,14,19,20],[7,13,16,27],[9,13,14,25],[8,9,19,26],[7,10,15,21,26],[8,13,22,25,28],[7,14,15,22,28],[9,10,13,20,25],[7,8,16,19,27],[8,14,21,25,28],[7,10,20,27,28],
// III: Snow rests create interior turns.
[7,8,16,25],[9,13,19,28],[8,14,22,27],[7,10,21,26],[8,9,19,20],[7,13,16,28],[9,14,20,25,26],[7,8,22,27,28],[10,13,15,21,25],[8,14,19,22,26],[7,9,16,20,28],[8,10,13,21,25,27],
// IV: Interlocking courtyards. Seven cells; revisit useful rests.
[8,9,17,24,36],[10,15,22,26,37],[9,16,18,31,38],[8,12,23,24,36],[10,11,16,29,37],[8,17,22,26,31,38],[9,15,19,25,30,36],[11,16,23,29,37,38],[8,9,19,24,31,40],[10,15,22,25,33,36],[9,12,16,23,30,38],[8,11,18,24,29,32,40],
// V: Two caves connect distant lanes; no snow until the next booklet.
[8,9,18,25,36],[10,16,22,30,38],[9,15,23,26,37],[8,12,17,29,36],[10,11,22,24,38],[8,16,19,25,31,37],[9,17,23,29,36,40],[11,15,22,26,30,38],[8,9,18,24,32,37],[10,12,16,23,29,40],[9,15,19,25,31,38],[8,11,17,24,30,33,36],
// VI: Rest, cross, loop home. Combined route planning.
[8,10,17,24,37],[9,16,22,26,38],[11,15,23,30,36],[8,12,18,25,38],[9,10,22,29,37],[8,16,19,24,32,36],[10,17,23,26,30,38],[9,15,18,25,31,40],[8,11,16,24,29,37],[10,12,17,22,30,36],[9,15,19,23,32,38],[8,11,16,25,29,33,37]
];
function choose(arr,r){return arr[Math.floor(r()*arr.length)];}
function shuffled(a,r){return a.map(v=>[r(),v]).sort((a,b)=>a[0]-b[0]).map(v=>v[1]);}
function positionGraph(l){const b=E.prepare({...l,seeds:[]}),reach=new Set([l.home]),queue=[l.home],pass=new Set();for(let i=0;i<queue.length;i++)for(const a of b.rays[queue[i]]){if(a.loop)continue;a.path.forEach(v=>pass.add(v.p));if(!reach.has(a.p)){reach.add(a.p);queue.push(a.p);}}const returns=new Set([l.home]);let change=true;while(change){change=false;for(const p of reach)if(!returns.has(p)&&b.rays[p].some(a=>!a.loop&&returns.has(a.p))){returns.add(p);change=true;}}return{reach,pass,safe:returns.size===reach.size};}
function candidate(i,variant=0){
 const chapter=Math.floor(i/12),n=chapter===0?5:chapter<3?6:7,r=E.rng(12577+i*9011+variant*100003),walls=terrains[i];
 const open=Array.from({length:n*n},(_,v)=>v).filter(v=>!walls.includes(v)),inner=open.filter(v=>v%n>0&&v%n<n-1&&v>=n&&v<n*(n-1));
 const target=(chapter===0?4+Math.floor(i%12*.55):chapter===1?8+Math.floor(i%12*.65):chapter===2?8+Math.floor(i%12*.65):chapter===3?12+Math.floor(i%12*.7):chapter===4?9+Math.floor(i%12*.75):15+Math.floor(i%12*.65));
 const count=chapter===0?(i<4?2:3):chapter===1?4:chapter===2?4:chapter===3?5:chapter===4?4:6;
 let best=null;
 for(let attempt=0;attempt<16000;attempt++){
   const home=choose(open,r),available=inner.filter(v=>v!==home),snow=chapter===2||chapter===3||chapter===5?shuffled(available,r).slice(0,chapter===2?1:2):[];
   const portals=chapter>=4?shuffled(open.filter(v=>v!==home&&!snow.includes(v)),r).slice(0,2):[];
   if(portals.length&&Math.abs(portals[0]%n-portals[1]%n)+Math.abs(Math.floor(portals[0]/n)-Math.floor(portals[1]/n))<4)continue;
   const base={n,walls,snow,portals,home,seeds:[]},g=positionGraph(base);if((i<6&&!g.safe)||g.reach.size<8)continue;
   const seeds=shuffled([...g.pass].filter(v=>v!==home&&!portals.includes(v)&&!snow.includes(v)),r).slice(0,count);if(seeds.length!==count)continue;
   const l={...base,seeds},b=E.prepare(l),sol=E.search(b);if(sol.status!=='solved'||sol.route.length<4)continue;
   let s={p:home,mask:0},snows=0,jumps=0,visits=new Set([home]);
   for(const d of sol.route){const t=E.slide(b,s,d);if(snow.includes(t.p))snows++;jumps+=t.path.filter(v=>v.jump).length;visits.add(t.p);s=t;}
   if(snow.length&&!snows||portals.length&&!jumps||visits.size<Math.min(6,sol.route.length-1))continue;
   if(snow.length){const without=E.search(E.prepare({...l,snow:[]}));if(without.status==='solved'&&without.route.length<=sol.route.length)continue;}
   if(portals.length){const without=E.search(E.prepare({...l,portals:[]}));if(without.status==='solved'&&without.route.length<=sol.route.length)continue;}
   const out={...l,chapter,par:sol.route.length,design:i+1,technique:chapter,route:sol.route,metrics:{stops:visits.size,snowLandings:snows,caveCrossings:jumps}};
   if(sol.route.length>=target&&sol.route.length<=target+2)return out;
   if(!best||Math.abs(out.par-target)<Math.abs(best.par-target))best=out;
 }
 if(best)return best;
 throw Error('No authored candidate '+i+' variation '+variant);
}
const levels=[];
for(let i=0;i<72;i++){
 try{
 let l=i===0?{n:5,walls:terrains[0],snow:[],portals:[],home:20,seeds:[0,4],chapter:0,par:4,design:1,technique:0,route:[0,1,2,3],metrics:{stops:4,snowLandings:0,caveCrossings:0}}:candidate(i);
 levels.push(l);console.log(i+1,l.par,l.seeds.length);
 }catch(e){console.log(e.message);}
}
if(levels.length!==72)process.exit(1);
levels.sort((a,b)=>a.chapter-b.chapter||a.par-b.par);
const daily=[];for(let v=1;v<=84;v++){const i=12+((v*17)%60);const l=candidate(i,v);daily.push(l);}
const js='(function(root){const data='+JSON.stringify({levels,daily})+';if(typeof module==="object"&&module.exports)module.exports=data;else root.SnowlightLevels=data;})(typeof window==="object"?window:globalThis);\n';
fs.writeFileSync(path.join(__dirname,'levels.js'),js);
console.log('Authored',levels.length,'campaign gardens and',daily.length,'daily route variants.');
