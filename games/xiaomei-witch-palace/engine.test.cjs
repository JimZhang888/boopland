'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const E=require('./engine.js'),catalog=require('./translations.js');
// Deliberately separate transitions and goal checks: the oracle never calls E.move/E.solved.
function neighbors(p,s){const result=[];const add=(state,a)=>result.push([state,a]);
  if(p.type==='water'){for(let i=0;i<s.length;i++)for(let j=0;j<s.length;j++)if(i!==j&&s[i]&&s[j]<p.caps[j]){const n=s.slice(),q=Math.min(s[i],p.caps[j]-s[j]);n[i]-=q;n[j]+=q;add(n,[i,j]);}}
  else if(p.type==='balance'){for(let i=0;i<s.length;i++)for(let j=i+1;j<s.length;j++){const n=s.slice();[n[i],n[j]]=[n[j],n[i]];add(n,[i,j]);}}
  else for(let i=0;i<(p.type==='order'?s.length-1:s.length);i++){if(p.fixed?.includes(i))continue;const n=s.slice();
    if(p.type==='lights')for(const d of [0,-3,3,-1,1]){const j=i+d;if(j<0||j>8||Math.abs(i%3-j%3)+Math.abs((i/3|0)-(j/3|0))>1)continue;n[j]=1-n[j];}
    if(p.type==='runes'){n[i]=(n[i]+1)%4;n[(i+1)%4]=(n[(i+1)%4]+1)%4;}
    if(p.type==='order')[n[i],n[i+1]]=[n[i+1],n[i]];
    if(p.type==='path')n[i]=[1,2,4,8].reduce((mask,b,k)=>mask|((s[i]&b)?[2,4,8,1][k]:0),0);
    add(n,i);
  }return result;
}
function goal(p,s){
  if(p.type==='balance')return s.reduce((n,v,i)=>n+v*p.arms[i]*(i<3?1:-1),0)===0;
  if(p.type==='path'){if(!(s[0]&8))return false;const q=[0],seen=new Set(q);for(const i of q){if(i===5&&(s[i]&2))return true;for(const [j,b,c]of [[i-3,1,4],[i+1,2,8],[i+3,4,1],[i-1,8,2]]){if(j<0||j>5||Math.abs(i%3-j%3)+Math.abs((i/3|0)-(j/3|0))!==1||!(s[i]&b)||!(s[j]&c)||seen.has(j))continue;seen.add(j);q.push(j);}}return false;}
  return JSON.stringify(s)===JSON.stringify(p.target);
}
function oracle(p,start){const q=[[start,0]],seen=new Set([start.join(',')]);for(const [s,d]of q){if(goal(p,s))return d;for(const [n]of neighbors(p,s)){const k=n.join(',');if(!seen.has(k)){seen.add(k);q.push([n,d+1]);}}}return null;}
const all=[...E.levels.flatMap(l=>l.puzzles),...E.trials.map(l=>l.puzzle)];
test('24 story rooms, 18 trials, 47 distinct solvable mechanisms across six families',()=>{
  assert.equal(E.levels.length,24);assert.equal(E.trials.length,18);assert.equal(all.length,47);assert.equal(new Set(all.map(JSON.stringify)).size,47);
  for(const p of all){const route=E.solve(p);assert.ok(route?.length>=2);assert.equal(route.length,oracle(p,p.initial));let s=p.initial.slice();for(const a of route){const independent=neighbors(p,s).find(([,b])=>JSON.stringify(a)===JSON.stringify(b));assert.ok(independent);s=E.move(p,s,a);assert.deepEqual(s,independent[0]);}assert.ok(goal(p,s));}
});
test('hints solve altered positions, water conserves volume, path pins stay fixed',()=>{
  for(const p of all){let s=p.initial.slice();for(let n=0;n<3;n++){const candidates=E.actions(p,s);s=E.move(p,s,candidates[(n*13+7)%candidates.length]);}const route=E.solve(p,s);assert.ok(route);assert.equal(route.length,oracle(p,s));for(const a of route){s=E.move(p,s,a);if(p.type==='water'){assert.equal(s.reduce((a,b)=>a+b),p.initial.reduce((a,b)=>a+b));assert.ok(s.every((v,i)=>v>=0&&v<=p.caps[i]));}p.fixed?.forEach(i=>assert.equal(s[i],p.initial[i]));}assert.ok(goal(p,s));}
});
test('full story round-trip, locked rooms and malformed saves',()=>{
  let b=E.fresh();assert.equal(E.unlocked(b),0);
  for(const l of E.levels){const r=b.rooms[l.id];r.pieces=(1<<l.pieces)-1;r.combined=true;r.installed=true;r.phases=l.puzzles.map(p=>({history:E.solve(p),hinted:false}));b.room=l.id;assert.ok(E.complete(l,r));b=E.restore(JSON.stringify(b));assert.ok(E.complete(l,b.rooms[l.id]));assert.equal(E.unlocked(b),Math.min(23,l.id+1));}
  b.ending='garden';assert.equal(E.restore(JSON.stringify(b)).ending,'garden');
  const fake=E.fresh();fake.room=23;fake.ending='home';fake.rooms[23].installed=true;assert.equal(E.restore(fake).room,0);assert.equal(E.restore(fake).ending,null);
  assert.deepEqual(E.restore('{bad json'),E.fresh());assert.deepEqual(E.restore({version:2}),E.fresh());
  fake.rooms[0]={pieces:999,combined:true,installed:true,phases:[{history:[888,null,[1,2]],hinted:true}]};const repaired=E.restore(fake);assert.equal(repaired.rooms[0].pieces,1);assert.equal(repaired.rooms[0].phases[0].history.length,0);
});
test('partial puzzles preserve history, undo and current-state hints after reload',()=>{
  let b=E.fresh(),r=b.rooms[0],p=E.levels[0].puzzles[0];r.pieces=1;r.combined=r.installed=true;r.phases=[{history:E.solve(p).slice(0,2),hinted:true}];b=E.restore(JSON.stringify(b));assert.equal(b.rooms[0].phases[0].history.length,2);assert.ok(b.rooms[0].phases[0].hinted);b.rooms[0].phases[0].history.pop();assert.equal(E.solve(p,E.current(p,b.rooms[0].phases[0])).length,2);
});
test('trial stars reward minimum routes and penalize hints; records survive story restart data',()=>{
  for(const l of E.trials){const a={history:E.solve(l.puzzle),hinted:false};assert.equal(E.stars(l.puzzle,a),3);assert.equal(E.stars(l.puzzle,{...a,hinted:true}),2);assert.equal(E.stars(l.puzzle,E.freshPuzzle()),0);const b=E.fresh();b.trials[l.id]={attempt:a,best:3};assert.equal(E.restore(JSON.stringify(b)).trials[l.id].best,3);}
});
test('all eight catalogues contain the same nonempty keys and interpolation tokens',()=>{
  assert.equal(Object.keys(catalog).length,8);const keys=Object.keys(catalog.en).sort();for(const [lang,d]of Object.entries(catalog)){assert.deepEqual(Object.keys(d).sort(),keys);for(const k of keys){assert.ok(d[k],lang+' '+k);assert.deepEqual((d[k].match(/\{\w+\}/g)||[]).sort(),(catalog.en[k].match(/\{\w+\}/g)||[]).sort());}}
});
test('entry uses only present local resources and an independent save namespace',()=>{
  const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');for(const [,ref]of html.matchAll(/(?:src|href)="([^"#]+)"/g)){if(!ref.includes('://'))assert.ok(fs.existsSync(path.resolve(__dirname,ref.split(/[?#]/)[0])),ref);}assert.match(fs.readFileSync(path.join(__dirname,'game.js'),'utf8'),/boopland-xiaomei-witch-palace-v1/);assert.ok(!html.includes('../clockwork-town'));
});
