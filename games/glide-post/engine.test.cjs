'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),E=require('./engine'),L=require('./levels'),W=require('./locales');
// Independent reference: grid coordinates and string states, without the engine's
// ray table, integer state encoding, transition function or queue implementation.
function oracleMove(l,p,i,d){const q=p.slice(),dx=[0,1,0,-1][d],dy=[-1,0,1,0][d];let x=q[i]%l.n,y=Math.floor(q[i]/l.n);for(;;){const a=x+dx,b=y+dy,v=b*l.n+a;if(a<0||b<0||a>=l.n||b>=l.n||l.walls.includes(v)||p.some((v2,j)=>j!==i&&v2===v))break;x=a;y=b;}q[i]=y*l.n+x;return q;}
function oracle(l){const start=l.start.join(','),goal=l.goals.join(','),seen=new Set([start]),q=[[l.start,0]];for(let h=0;h<q.length;h++){const [p,d]=q[h];if(p.join(',')===goal)return d;for(let i=0;i<p.length;i++)for(let dir=0;dir<4;dir++){const next=oracleMove(l,p,i,dir),key=next.join(',');if(!seen.has(key)){seen.add(key);q.push([next,d+1]);}}}return null;}
const result={levels:[],dailySeeds:[],checks:[]};
assert.equal(L.length,48);assert.equal(new Set(L.map(l=>JSON.stringify([l.n,l.walls,l.start,l.goals]))).size,48);
for(let index=0;index<L.length;index++){
 const l=L[index];assert.ok(E.valid(l,l.start));assert.ok(E.valid(l,l.goals));assert.equal(E.solved(l,l.start),false);
 const solution=E.search(l).route;assert.equal(solution.length,l.par);assert.equal(oracle(l),l.par);
 let p=l.start.slice(),friendStops=0;const used=new Set();
 for(const {who,dir} of solution){used.add(who);const next=E.move(l,p,who,dir);assert.deepEqual(next,oracleMove(l,p,who,dir));assert.notDeepEqual(next,p);const [dx,dy]=E.DIRS[dir],x=next[who]%l.n+dx,y=Math.floor(next[who]/l.n)+dy;if(x>=0&&y>=0&&x<l.n&&y<l.n&&p.some((v,j)=>j!==who&&v===y*l.n+x))friendStops++;p=next;}
 assert.ok(E.solved(l,p));assert.equal(used.size,l.start.length);
 result.levels.push({level:index+1,par:l.par,friendStops,states:E.search(l).visited});
}
assert.ok(result.levels.slice(2).filter(l=>l.friendStops>0).length>=30);
for(let seed=20261201;seed<20261261;seed++){
 const l=E.generate(seed,6,2,9,12);assert.deepEqual(l,E.generate(seed,6,2,9,12));assert.equal(E.search(l).route.length,l.par);if(seed<20261206)assert.equal(oracle(l),l.par);result.dailySeeds.push({seed,par:l.par});
}
for(let seed=1;seed<=30;seed++){const l=E.generate(seed*9137,6,3,11,16);assert.equal(E.search(l).route.length,l.par);}
// Reachable off-route positions: exact hints either solve the actual arrangement
// or explicitly return null; they never silently assume the initial layout.
let offRoute=0,dead=0;for(const l of [L[2],L[20],L[30],L[47]]){let p=l.start.slice();const rand=E.generate;for(let j=0;j<25;j++){p=oracleMove(l,p,j%p.length,(j*7+Math.floor(j/4))%4);const s=E.search(l,p).route;if(s===null){dead++;continue;}for(const m of s)p=oracleMove(l,p,m.who,m.dir);assert.deepEqual(p,l.goals);offRoute++;p=l.start.slice();}}
const l=L[2],s=E.fresh('c:2',l),m=E.search(l).route[0];s.history.push([...s.positions]);s.positions=E.move(l,s.positions,m.who,m.dir);s.moves++;assert.ok(E.validateState(s,l));
for(const corrupt of [{...s,positions:[-1,0]},{...s,positions:[s.positions[0],s.positions[0]]},{...s,moves:-1},{...s,selected:99},{...s,hints:NaN},{...s,history:[[999,0]]},{...s,moves:0},{...s,positions:l.goals}])assert.equal(E.validateState(corrupt,l),false);
assert.equal(E.stars(8,0,8),3);assert.equal(E.stars(12,0,8),2);assert.equal(E.stars(13,0,8),1);assert.equal(E.stars(8,1,8),1);
const keys=Object.keys(W.en).sort();for(const [lang,dict] of Object.entries(W)){assert.deepEqual(Object.keys(dict).sort(),keys);for(const k of keys){assert.ok(dict[k].length>0);assert.deepEqual((dict[k].match(/\{\w+\}/g)||[]).sort(),(W.en[k].match(/\{\w+\}/g)||[]).sort(),lang+' '+k);}}
result.checks=['48 unique solvable levels with independently verified exact shortest paths','All couriers participate; '+result.levels.slice(2).filter(l=>l.friendStops>0).length+' levels use another courier as a stop','60 daily seeds and 30 three-courier routes','Off-route hints: '+offRoute+' solved, '+dead+' dead ends detected','Illegal and damaged save states rejected; star boundaries; 14 dictionaries and placeholder parity'];
fs.mkdirSync(path.join(__dirname,'qa'),{recursive:true});fs.writeFileSync(path.join(__dirname,'qa/engine-results.json'),JSON.stringify(result,null,2));console.log(result.checks.join('\n'));
