'use strict';
const L=require('./lake.js'),assert=require('node:assert/strict');
let sum=0, events=0;const unique=new Set(), chapters=[];
function run(l,p){
 let s=L.start(l),mask=0;
 for(const d of p){assert(!L.won(l,s));const next=L.step(l,s,+d);assert(next);s=next;mask|=next.events}
 assert(L.won(l,s));return mask;
}
for(let k=1;k<=100;k++){
 const l=L.campaign(k),c=Math.floor((k-1)/20);
 assert(L.valid(l));unique.add(JSON.stringify(l));
 const solution=L.search(l);assert(solution);
 const mask=run(l,solution);events|=mask;
 if(k>20){
  const essential=[0,1,2,16,8][c],alt=L.search(l,L.start(l),false,essential);
  assert(mask&essential);assert(alt===null||alt.length>solution.length);
 }
 if(k===100)assert.equal(mask,31);
 sum+=solution.length;(chapters[c]??=[]).push(solution.length);
}
assert.equal(unique.size,100);assert.equal(events,31);
const days=new Set();
for(let i=0;i<365;i++){
 const d=new Date(Date.UTC(2026,0,1+i)),key=20260000+(d.getUTCMonth()+1)*100+d.getUTCDate();
 const l=L.daily(key);assert(L.valid(l));const p=L.search(l);assert(p);run(l,p);
 days.add(JSON.stringify(l));
}
assert.equal(days.size,365);
assert.deepEqual(L.daily(20261219),L.daily(20261219));
assert.equal(L.step(L.blank(),{a:0,b:18,open:false,flip:false},0),null);
assert.deepEqual([0,1,2,3].map(d=>L.reflect(d,false)),[2,1,0,3]);
assert.deepEqual([0,1,2,3].map(d=>L.reflect(d,true)),[0,3,2,1]);
const field=(a,b)=>({...L.blank(),start:[0,0],tiles:[a,b].map(t=>t.padEnd(24,'.'))});
let map=field('.S','.G'),s=L.step(map,L.start(map),1);
assert.equal(s.b,0);assert(s.open);assert.equal(L.step(map,s,1).b,1);
map=field('.II#','.P..P');s=L.step(map,L.start(map),1);assert.equal(s.a,2);assert.equal(s.b,4);
map=field('.M','.M');s=L.step(map,L.start(map),1);assert(s.flip);assert.equal(L.step(map,s,1).b,0);
map=field('.#....#','');assert.equal(L.search(map),null);
assert(!L.valid(field('.P','')));
console.log({campaign:unique.size,sum,chapters:chapters.map(a=>[Math.min(...a),Math.max(...a)]),daily:days.size});

