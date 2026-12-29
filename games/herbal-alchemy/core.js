(function(root){
'use strict';
const HERBS=[
 {id:0,v:[4,0],bend:.7,cost:3,color:'#b5c9a8'},
 {id:1,v:[0,-4],bend:-.65,cost:4,color:'#bbc8d9'},
 {id:2,v:[-4,0],bend:.85,cost:3,color:'#c9bbd0'},
 {id:3,v:[0,4],bend:-.65,cost:3,color:'#d8c69e'},
 {id:4,v:[5,-5],bend:1.3,cost:6,color:'#d6b5ae'},
 {id:5,v:[-5,5],bend:-1.15,cost:5,color:'#a9c8c2'}
];
const NODES=[[4,0],[0,-4],[-4,0],[0,4],[4,-4],[-4,-4],[4,4],[-4,4],[8,0],[0,-8],[-8,0],[0,8]].map((p,id)=>({id,x:p[0],y:p[1],value:16+Math.floor(id/4)*9}));
const HAZARDS=[{x:2.3,y:-2.2,r:.62},{x:-2.1,y:2.3,r:.65},{x:6,y:-1.55,r:.7},{x:-1.6,y:-6,r:.7},{x:-6,y:1.6,r:.7},{x:1.65,y:6,r:.7}];
const DAYS=[[0,1,2],[3,0,1],[4,5,6],[7,4,5],[8,9,0],[10,11,3],[4,7,8],[9,10,11]];
const clone=x=>JSON.parse(JSON.stringify(x));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const blank=()=>({x:0,y:0,queue:[],trail:[{x:0,y:0}],log:[],used:[0,0,0,0,0,0],cost:0,failed:false});
function fresh(){return {version:1,day:1,coins:30,stock:[5,5,5,5,2,2],found:[],seen:[],recipes:{},bottles:[],served:0,done:[],foraged:false,earnings:0,totalMade:0,won:false,tutorial:false,batch:blank()};}
function price(day,id){return HERBS[id].cost-((day-1)%6===id?1:0);}
function orders(s){return (DAYS[(s.day-1)%8]).map((id,i)=>({id,slot:i,grade:s.day>=5?2:1,reward:NODES[id].value+12+(s.day>=5?6:0)}));}
function path(id,grind,start={x:0,y:0}){const h=HERBS[id],len=Math.hypot(...h.v),p=[];for(let i=1;i<=20;i++){const t=i/20,b=Math.sin(t*Math.PI*(id<4?2:1))*h.bend*grind;p.push({x:start.x+(h.v[0]*t-h.v[1]/len*b)*grind,y:start.y+(h.v[1]*t+h.v[0]/len*b)*grind});}return p;}
function reveal(s,p){NODES.forEach(n=>{if(distance(n,p)<2.2&&!s.seen.includes(n.id))s.seen.push(n.id);});}
function unsafe(p){return Math.abs(p.x)>9.5||Math.abs(p.y)>9.5||HAZARDS.some(h=>distance(h,p)<h.r);}
function travel(s,p){const b=s.batch;b.x=p.x;b.y=p.y;b.trail.push({x:p.x,y:p.y});if(b.trail.length>1200)b.trail.shift();reveal(s,p);if(unsafe(p)){b.failed=true;b.queue=[];return false;}return true;}
function result(s){if(s.batch.failed)return null;const n=NODES.find(n=>distance(n,s.batch)<=.66);if(!n)return null;const d=distance(n,s.batch);return {id:n.id,grade:d<.17?3:d<.39?2:1,distance:d};}
function act(s,a,record=true){
 const b=s.batch;if(b.failed)return {ok:false,key:'failedFirst'};if(b.log.length>=160)return {ok:false,key:'tooLong'};
 if(a.type==='herb'){
  if(!Number.isInteger(a.id)||!HERBS[a.id]||![.25,.5,.75,1].includes(a.g))return {ok:false,key:'invalid'};
  if(s.stock[a.id]<1)return {ok:false,key:'noHerb'};
  if(b.queue.length>180)return {ok:false,key:'queueFull'};
  s.stock[a.id]--;b.used[a.id]++;b.cost+=price(s.day,a.id);
  const from=b.queue.length?b.queue[b.queue.length-1]:b;
  b.queue.push(...path(a.id,a.g,from));
 }else if(a.type==='stir'){
  if(![1,5,200].includes(a.n)||!b.queue.length)return {ok:false,key:'emptyPath'};
  for(let i=0;i<a.n&&b.queue.length;i++)if(!travel(s,b.queue.shift()))break;
 }else if(a.type==='water'){
  if(Math.hypot(b.x,b.y)<.05)return {ok:false,key:'atCenter'};
  const dx=-b.x*.1,dy=-b.y*.1,ox=b.x,oy=b.y;
  for(let i=1;i<=10;i++)if(!travel(s,{x:ox+dx*i/10,y:oy+dy*i/10}))break;
  if(!b.failed)b.queue=b.queue.map(p=>({x:p.x+dx,y:p.y+dy}));
 }else return {ok:false,key:'invalid'};
 if(record)b.log.push(clone(a));
 return {ok:true,key:b.failed?'spoiled':a.type==='herb'?'added':a.type==='water'?'watered':'stirred'};
}
function brew(s){const hit=result(s);if(!hit)return {ok:false,key:s.batch.failed?'failedFirst':'noEffect'};if(!s.batch.used.some(Boolean))return {ok:false,key:'noEffect'};
 const b=s.batch,old=s.recipes[hit.id],rec={grade:hit.grade,cost:b.cost,log:clone(b.log),used:clone(b.used)};
 const discovered=!s.found.includes(hit.id);if(discovered)s.found.push(hit.id);
 if(!old||hit.grade>old.grade||hit.grade===old.grade&&b.cost<old.cost)s.recipes[hit.id]=rec;
 s.bottles.push({id:hit.id,grade:hit.grade});s.totalMade++;s.batch=blank();checkWin(s);return {ok:true,key:discovered?'discovered':'bottled',...hit};}
function discard(s){const b=s.batch;b.used.forEach((n,i)=>s.stock[i]+=Math.floor(n/2));s.batch=blank();return {ok:true,key:'composted'};}
// Simulate with the ordinary actions so a branch can be saved and replayed verbatim.
function plan(s,count,id){
 const recipe=id!==undefined;
 const route=recipe?s.recipes[id]?.log:s.batch.queue;
 if(!Number.isInteger(count)||!route||count<1||count>route.length)return {ok:false,key:'invalid'};
 if(recipe&&s.batch.log.length)return {ok:false,key:'finishBatch'};
 const copy=clone(s);
 const actions=[];
 if(recipe)actions.push(...route.slice(0,count));
 else if(count===route.length)actions.push({type:'stir',n:200});
 else for(let n=count;n>0;){const step=n>=5?5:1;actions.push({type:'stir',n:step});n-=step;}
 for(const a of actions){
   const r=act(copy,a);
   if(!r.ok)return r;
   if(copy.batch.failed)return {ok:false,key:'fogAhead',batch:copy.batch};
 }
 return {ok:true,key:recipe?'adapted':'stirred',batch:copy.batch,hit:result(copy),stock:copy.stock,seen:copy.seen};
}
function applyPlan(s,count,id){
 const r=plan(s,count,id);if(!r.ok)return {ok:false,key:r.key};
 s.batch=r.batch;s.stock=r.stock;s.seen=r.seen;
 return {ok:true,key:r.key};
}
function replay(s,id){const r=s.recipes[id];if(!r)return {ok:false,key:'invalid'};if(s.batch.log.length)return {ok:false,key:'finishBatch'};if(r.used.some((n,i)=>s.stock[i]<n))return {ok:false,key:'noHerb'};const copy=clone(s);for(const a of r.log){const out=act(copy,a);if(!out.ok||copy.batch.failed)return {ok:false,key:'invalid'};}const out=brew(copy);if(!out.ok)return out;Object.assign(s,copy);return out;}
function sell(s,index){const b=s.bottles[index];if(!b)return {ok:false,key:'invalid'};const amount=NODES[b.id].value+b.grade*3;s.coins+=amount;s.earnings+=amount;s.bottles.splice(index,1);return {ok:true,key:'sold',amount};}
function fulfill(s,slot){const o=orders(s)[slot];if(!o||s.done.includes(slot))return {ok:false,key:'invalid'};const index=s.bottles.findIndex(b=>b.id===o.id&&b.grade>=o.grade);if(index<0)return {ok:false,key:'needBottle'};s.bottles.splice(index,1);s.coins+=o.reward;s.earnings+=o.reward;s.served++;s.done.push(slot);checkWin(s);return {ok:true,key:'delivered',amount:o.reward};}
function checkWin(s){if(s.day>=8&&s.found.length===12&&s.served>=18)s.won=true;}
function forage(s){if(s.foraged)return {ok:false,key:'alreadyGathered'};s.stock=s.stock.map((n,i)=>n+(i<4?2:1));s.foraged=true;return {ok:true,key:'gathered'};}
function nextDay(s){if(s.batch.log.length)discard(s);s.day++;s.stock=s.stock.map((n,i)=>n+(i<4?1:0));s.coins+=5;s.foraged=false;s.done=[];s.earnings=0;checkWin(s);return {ok:true,key:'morning'};}
function buy(s,id){if(!HERBS[id])return {ok:false,key:'invalid'};const cost=price(s.day,id);if(s.coins<cost)return {ok:false,key:'noMoney'};s.coins-=cost;s.stock[id]++;return {ok:true,key:'bought'};}
function validate(raw){
 try{
  const x=JSON.parse(raw),int=(v,max=10000000)=>Number.isInteger(v)&&v>=0&&v<=max;
  if(!x||x.version!==1||!int(x.day,100000)||x.day<1||!int(x.coins)||!Array.isArray(x.stock)||x.stock.length!==6||x.stock.some(n=>!int(n,100000)))return null;
  const ids=(a,max)=>Array.isArray(a)&&a.length<=max&&new Set(a).size===a.length&&a.every(n=>int(n,max-1));
  if(!ids(x.found,12)||!ids(x.seen,12)||!ids(x.done,3)||!int(x.served)||!int(x.totalMade)||!int(x.earnings)||typeof x.foraged!=='boolean'||typeof x.won!=='boolean'||typeof x.tutorial!=='boolean')return null;
  if(!Array.isArray(x.bottles)||x.bottles.length>10000||x.bottles.some(b=>!b||!int(b.id,11)||!int(b.grade,3)||b.grade<1))return null;
  if(!x.recipes||typeof x.recipes!=='object'||Array.isArray(x.recipes)||Object.keys(x.recipes).length!==x.found.length)return null;
  const replayLog=(log)=>{if(!Array.isArray(log)||log.length>160)return null;const sim=fresh();sim.stock=Array(6).fill(200);sim.day=x.day;for(const a of log){if(!a||!act(sim,a).ok)return null;}return sim;};
  for(const id of x.found){const r=x.recipes[id];if(!r||!int(r.grade,3)||r.grade<1||!int(r.cost)||!Array.isArray(r.used)||r.used.length!==6)return null;const sim=replayLog(r.log),hit=sim&&result(sim);if(!hit||hit.id!==id||hit.grade!==r.grade||JSON.stringify(r.used)!==JSON.stringify(sim.batch.used))return null;}
  if(!x.batch)return null;const sim=replayLog(x.batch.log);if(!sim||!int(x.batch.cost))return null;
  const clean=clone(x);clean.batch=sim.batch;clean.batch.cost=x.batch.cost;clean.won=false;checkWin(clean);return clean;
 }catch{return null;}
}
const api={HERBS,NODES,HAZARDS,DAYS,clone,fresh,blank,path,unsafe,price,orders,result,act,brew,discard,plan,applyPlan,replay,sell,fulfill,forage,nextDay,buy,validate};
if(typeof module==='object'&&module.exports)module.exports=api;else root.AlchemyCore=api;
})(typeof window==='object'?window:globalThis);
