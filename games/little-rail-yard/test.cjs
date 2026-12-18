'use strict';
// Run from this directory with node test.cjs. No packages are required.
const assert=require('node:assert/strict');
const R=require('./engine.js'),levels=require('./levels.js');
const bag=s=>[...s.join('')].sort().join('');
const random=R.random(9046);
let moves=0, edges=0, states=0;

// Separate breadth-first enumeration using arrays and a splice at the
// coupling point, independent of the production transitions and solver.
function distance(l) {
  const q=[['',...l.start]], seen=new Set([q[0].join('|')]);
  let n=0,head=0;
  while(head<q.length) {
    const end=q.length;
    for(; head<end; head++) {
      const s=q[head];
      states++;
      if(s[0]==='' && l.goal.every((g,i)=>g===''||g===s[i+1]))return n;
      for(let i=0;i<l.start.length;i++) {
        const joined=Array.from(s[0]+s[i+1]);
        for(let cut=0;cut<=Math.min(l.limit,joined.length);cut++) {
          if(joined.length-cut>l.caps[i]||cut===s[0].length)continue;
          const left=joined.slice(), right=left.splice(cut);
          if(right.includes(l.ban?.[i]))continue;
          const child=s.slice();child[0]=left.join('');child[i+1]=right.join('');
          const key=child.join('|');
          if(!seen.has(key)){q.push(child);seen.add(key)}
        }
      }
    }
    n++;
  }
  return Infinity;
}
function check(l,walks) {
  const initial=R.initial(l), inventory=bag(initial);
  assert.ok(inventory.length>=1);
  assert(!R.done(l,initial));
  const solve=R.solve(l);
  assert.equal(solve.length,l.par);
  assert.equal(distance(l),l.par);
  const legal=(s,i,n)=>{
    const next=R.move(l,s,i,n);
    assert(next);
    assert.equal(bag(next),inventory);
    assert.deepEqual(R.move(l,next,i,-n),s);
    assert(next[0].length<=l.limit);
    for(const [j,rail] of next.slice(1).entries()){
      assert(rail.length<=l.caps[j]);
      if(l.ban?.[j])assert(!rail.includes(l.ban[j]));
    }
    edges++;
    return next;
  };
  let s=initial;
  for(const [i,n] of solve){s=legal(s,i,n);moves++}
  assert(R.done(l,s));
  for(let step=0;step<walks;step++){
    const all=[];
    l.start.forEach((_,i)=>{
      const options=R.choices(l,s,i);
      for(let k=-4;k<=4;k++)assert.equal(!!R.move(l,s,i,k),options.includes(k));
      options.forEach(k=>all.push(legal(s,i,k)));
    });
    s=all[random(all.length)];
  }
  for(const [i,n] of R.solve(l,s))s=legal(s,i,n);
  assert(R.done(l,s));
}
assert.equal(levels.length,72);
assert.equal(new Set(levels.map(l=>l.start.join('|')+'>'+l.goal.join('|'))).size,72);
for(const l of levels)check(l,100);
for(let i=0;i<42;i++){
  const date=Number(new Date(Date.UTC(2026,11,1+i)).toISOString().slice(0,10).replaceAll('-',''));
  const daily=R.daily(date);
  assert.deepEqual(daily,R.daily(date));check(daily,25);
}
const l=levels[0];
for(const [i,n] of [[-1,1],[.1,1],[3,1],[0,0],[0,.5],[0,2],[1,-1],[0,NaN]])assert(!R.move(l,R.initial(l),i,n));
assert(!R.move({...l,ban:['','a','']},['a','','',''],1,-1));
assert.equal(R.solve({...l,goal:['b','','']}),null);
assert.deepEqual(R.solve(l,['a','','','']),[[2,-1]]);
console.log({fixed:levels.length,daily:42,moves,edges,states});
console.log(levels.map(l=>l.par).join(','));
