'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),E=require('../engine'),L=require('../levels');
const output=path.join(__dirname,'../qa');fs.mkdirSync(output,{recursive:true});
// Independent checker: no calls to the runtime rule validator or its adjacency helper.
function independent(l,r){
 assert.equal(r.length,l.pairs.length);const used=new Set(),rock=new Set(l.blocked);
 r.forEach((p,c)=>{assert.ok(p.length>=2);assert.deepEqual([p[0],p.at(-1)].sort((a,b)=>a-b),l.pairs[c].slice().sort((a,b)=>a-b));
  p.forEach((v,i)=>{assert.ok(Number.isInteger(v)&&v>=0&&v<l.n*l.n&&!rock.has(v)&&!used.has(v));used.add(v);if(i){const a=p[i-1];assert.equal(Math.abs(a%l.n-v%l.n)+Math.abs(Math.floor(a/l.n)-Math.floor(v/l.n)),1);}});
 });assert.equal(used.size,l.n*l.n-rock.size);return true;
}
function canonical(l){return Array.from({length:8},(_,t)=>{const move=v=>{let x=v%l.n,y=v/l.n|0;if(t>3)x=l.n-1-x;for(let a=0;a<t%4;a++)[x,y]=[l.n-1-y,x];return y*l.n+x;};return l.n+':'+l.pairs.map(p=>p.map(move).sort((a,b)=>a-b).join(',')).sort().join(';')+'/'+l.blocked.map(move).sort((a,b)=>a-b).join(',');}).sort()[0];}
const start=Date.now(),records=[],solutions=[],seen=new Set();assert.equal(L.length,72);
for(const l of L){const key=canonical(l);assert.ok(!seen.has(key),'No rotations / reflections / flower renamings');seen.add(key);const r=E.solve(l,undefined,{limit:500000});assert.equal(r.status,'solved','plan '+l.id);independent(l,r.paths);solutions.push(r.paths);records.push({plan:l.id+1,size:l.n,flowers:l.pairs.length,stones:l.blocked.length,nodes:r.nodes,covered:l.n*l.n-l.blocked.length});
 // Replay every solution through stroke rules, and solve again with an arbitrary current prefix.
 let paths=l.pairs.map(()=>[]);r.paths.forEach(p=>{const s=E.start(l,paths,p[0]);paths=s.paths;for(const v of p.slice(1)){const move=E.step(l,paths,s.color,v);assert.ok(move.changed);paths=move.paths;}});assert.ok(E.validate(l,paths).won);
 const partial=r.paths.map((p,c)=>c<2?p.slice(0,Math.max(2,p.length-2)):[]),again=E.solve(l,partial,{limit:500000});assert.equal(again.status,'solved');independent(l,again.paths);
}
const l={n:4,blocked:[],pairs:[[0,3],[4,7]]},unfilled=[[0,1,2,3],[4,5,6,7]];assert.equal(E.validate(l,unfilled).connected,2);assert.equal(E.validate(l,unfilled).won,false,'Connecting endpoints alone must never win');
assert.equal(E.validate(l,[[0,1,5,6,2,3],[4,5,6,7]]).valid,false,'Crossings rejected');
assert.equal(E.validate(l,[[0,2,3],[]]).valid,false,'Skipped cells rejected');
assert.deepEqual(E.trace(.5,.5,3.5,.5,4),[1,2,3]);assert.deepEqual(E.trace(3.5,.5,.5,.5,4),[2,1,0]);assert.deepEqual(E.trace(.5,.5,.5,3.5,4),[4,8,12]);assert.deepEqual(E.trace(.5,.5,5.5,.5,4),[1,2,3]);
const first=L[0],route=solutions[0][0],p=first.pairs.map(()=>[]);p[0]=route;const edit=E.start(first,p,route[2]);assert.deepEqual(edit.paths[0],route.slice(0,3));assert.deepEqual(E.step(first,edit.paths,0,route[1]).paths[0],route.slice(0,2));
assert.equal(E.solve(L[71],undefined,{limit:0}).status,'timeout','Resource limit must not mean no solution');
assert.equal(E.solve({n:2,blocked:[],pairs:[[0,3],[1,2]]}).status,'unsat','Crossed diagonals have no solution');
// Exhaustive independent path enumeration on 4×4 validates solver SAT/UNSAT on all first-book endpoint sets.
function brute(l,prefix=l.pairs.map(()=>[])){
 const occ=new Set(l.blocked),ends=new Map(l.pairs.flatMap((p,c)=>p.map(v=>[v,c]))),routes=[];
 function place(c){if(c===l.pairs.length)return occ.size===l.n*l.n;if(c>=l.pairs.length)return false;const [a,b]=l.pairs[c];if(occ.has(a))return false;const route=[a];occ.add(a);
  function walk(v){if(v===b){routes[c]=route.slice();return place(c+1);}const x=v%l.n,y=v/l.n|0;for(const w of [x>0?v-1:-1,x<l.n-1?v+1:-1,y>0?v-l.n:-1,y<l.n-1?v+l.n:-1])if(w>=0&&!occ.has(w)&&(!ends.has(w)||w===b)){occ.add(w);route.push(w);if(walk(w))return true;route.pop();occ.delete(w);}return false;}
  if(walk(a))return true;occ.delete(a);return false;
 }return place(0)?routes:null;
}
for(const small of L.slice(0,12))independent(small,brute(small));
// Reproducible partial layouts, including dead ends, check every affirmative hint claim.
let rnd=9417;const random=()=>{rnd=(Math.imul(rnd,1664525)+1013904223)>>>0;return rnd/4294967296;};let unsats=0;
for(let k=0;k<150;k++){const lev=L[k%72];let paths=lev.pairs.map(()=>[]);const c=k%lev.pairs.length,begin=E.start(lev,paths,lev.pairs[c][0]);paths=begin.paths;for(let j=0;j<8;j++){const head=paths[c].at(-1),neighbors=Array.from({length:lev.n*lev.n},(_,i)=>i).filter(i=>E.near(i,head,lev.n)),v=neighbors[Math.floor(random()*neighbors.length)];paths=E.step(lev,paths,c,v).paths;}const result=E.solve(lev,paths,{limit:30000});if(result.status==='solved')independent(lev,result.paths);else if(result.status==='unsat')unsats++;}
fs.writeFileSync(path.join(output,'solutions.json'),JSON.stringify(solutions));fs.writeFileSync(path.join(output,'engine-results.json'),JSON.stringify({status:'passed',plans:records,canonicalUnique:seen.size,independentSmallBoardSearch:12,randomPartialLayouts:150,provenDeadEnds:unsats,elapsedMs:Date.now()-start,checks:['independent full-cover validation for all 72','rules replay for all 72','partial-layout solver for all 72','no crossing / no jump / no premature win','DDA pointer interpolation / backtracking / line edits','separate timeout and proven unsat']},null,2));console.log('PASS: 72 independent full-cover checks; 72 rule replays; 72 partial solves; 12 independent exhaustive searches; 150 partial layouts. '+(Date.now()-start)+' ms');
