'use strict';
const fs=require('node:fs'),path=require('node:path'),E=require('../engine.js');
let seed=0x6b10070;const random=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return(seed>>>0)/4294967296;},pick=a=>a[Math.floor(random()*a.length)];
const out=path.join(__dirname,'..');
function hamilton(n){
 let p=Array.from({length:n*n},(_,i)=>{const y=i/n|0,x=i%n;return y*n+(y%2?n-1-x:x);});
 for(let j=0;j<n*n*30;j++){
  if(random()<.5)p.reverse();const a=p[0],neighbors=p.slice(2).filter(b=>E.near(a,b,n));if(!neighbors.length)continue;
  const k=p.indexOf(pick(neighbors));p=p.slice(0,k).reverse().concat(p.slice(k));
 }
 return p;
}
function signature(l){
 const tr=(v,t)=>{let x=v%l.n,y=v/l.n|0;if(t>=4)x=l.n-1-x;for(let i=0;i<t%4;i++)[x,y]=[l.n-1-y,x];return y*l.n+x;};
 return Array.from({length:8},(_,t)=>l.n+':'+l.pairs.map(p=>p.map(v=>tr(v,t)).sort((a,b)=>a-b).join(',')).sort().join(';')+'/'+l.blocked.map(v=>tr(v,t)).sort((a,b)=>a-b).join(',')).sort()[0];
}
function candidate(n,k,rocks){
 const p=hamilton(n),lengths=Array(k).fill(3);let left=n*n-k*3-rocks;
 while(left-->0)lengths[Math.floor(random()*k)]++;
 let pos=0;const solution=[],blocked=[];const gap=Math.floor(random()*(k-1))+1;
 for(let i=0;i<k;i++){if(i===gap){blocked.push(...p.slice(pos,pos+rocks));pos+=rocks;}solution.push(p.slice(pos,pos+lengths[i]));pos+=lengths[i];}
 const pairs=solution.map(a=>[a[0],a.at(-1)]);const distances=pairs.map(([a,b])=>Math.abs(a%n-b%n)+Math.abs((a/n|0)-(b/n|0)));
 if(distances.some(x=>x<2))return null;
 const turns=solution.reduce((v,p)=>v+p.slice(2).filter((a,i)=>a-p[i+1]!==p[i+1]-p[i]).length,0);
 if(turns<Math.floor(n*n*.26))return null;
 return {n,pairs,blocked,solution,turns,detour:n*n-rocks-k-distances.reduce((a,b)=>a+b,0)};
}
const all=[],seen=new Set(),stats=[];
// Each book explores a spatial idea. Last two mix open boards and small stone banks.
const books=[{n:4,k:3},{n:5,k:4},{n:6,k:5},{n:6,k:5,rocks:true},{n:7,k:6,rocks:true},{n:8,k:7,rocks:true}];
for(let book=0;book<6;book++){
 const cfg=books[book],pool=[];let attempts=0;
 while(pool.length<36&&attempts++<16000){
  const rocks=cfg.rocks&&attempts%3!==0?1+attempts%3:0,c=candidate(cfg.n,cfg.k+(attempts%5===0&&book>1?1:0),rocks);if(!c)continue;
  const key=signature(c);if(seen.has(key))continue;
  const solved=E.solve(c,undefined,{limit:book<3?8000:18000,maxSolutions:2});
  if(solved.status!=='solved'||(book>0&&book<5&&(!solved.exhausted||solved.solutions!==1)))continue;
  // Use the independently found solution, never the generating Hamiltonian walk.
  c.solution=solved.paths;c.nodes=solved.nodes;c.book=book;c.difficulty=solved.nodes+c.detour*1.5+c.turns*.3;
  seen.add(key);pool.push(c);
 }
 if(pool.length<12)throw Error('Insufficient quality pool '+book+' / '+pool.length);
 pool.sort((a,b)=>a.difficulty-b.difficulty);
 const chosen=Array.from({length:12},(_,i)=>pool[Math.floor(i*(pool.length-1)/11)]);
 chosen.forEach(c=>{c.id=all.length;all.push(c);});stats.push({book:book+1,attempts,pool:pool.length,n:cfg.n,nodes:chosen.map(c=>c.nodes),turns:chosen.map(c=>c.turns),detours:chosen.map(c=>c.detour)});console.log(JSON.stringify(stats.at(-1)));
}
fs.writeFileSync(path.join(out,'levels.js'),'/* Fixed, independently solved garden plans. See tools/generate.cjs. */\n(function(r){const levels='+JSON.stringify(all.map(({n,pairs,blocked,book,id})=>({id,book,n,pairs,blocked})))+';if(typeof module!=="undefined")module.exports=levels;else r.BlossomLevels=levels;})(typeof window!=="undefined"?window:globalThis);\n');
fs.mkdirSync(path.join(out,'qa'),{recursive:true});fs.writeFileSync(path.join(out,'qa','solutions.json'),JSON.stringify(all.map(c=>c.solution)));fs.writeFileSync(path.join(out,'qa','generation.json'),JSON.stringify({seed:'0x6b10070',algorithm:'backbite candidates; endpoint-only edge-constraint search; dihedral/color canonical rejection',books:stats},null,2));
