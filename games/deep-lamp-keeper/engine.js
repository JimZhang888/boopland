/* Original deterministic rules, shared by the game and the rule tests. No DOM. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.LampEngine=api;})(typeof window==='object'?window:globalThis,function(){
'use strict';
const W=11, BASE=5, VERSION=3;
const SCENES=[{depth:14,waves:3,interval:58,name:'scene0'},{depth:18,waves:4,interval:55,name:'scene1'},{depth:22,waves:5,interval:52,name:'scene2'}];
const dirs={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
function rng(seed){let n=seed>>>0;return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};}
function makeMap(scene,seed){const cfg=SCENES[scene],r=rng(seed),map=[];for(let y=0;y<=cfg.depth;y++)for(let x=0;x<W;x++){let t=y===0?0:(r()<.30?2:1);if(y>cfg.depth*.45&&t===2&&r()<.28)t=3;if(x===BASE)t=y<2?0:1;map.push(t);}
// A central soft seam and reachable side veins guarantee a useful opening.
for(let y=1;y<cfg.depth;y++){if(y<=7){map[y*W+4]=2;map[y*W+6]=2;}if(y%4===0)map[y*W+BASE]=2;}
const rx=scene===1?2:8,ry=cfg.depth-2;map[ry*W+rx]=4;map[ry*W+rx-1]=0;map[(ry-1)*W+rx]=3;return {map,relic:{x:rx,y:ry}};}
function create(scene=0,seed=Date.now()){scene=Math.max(0,Math.min(2,scene|0));const world=makeMap(scene,seed);return {version:VERSION,scene,seed:seed>>>0,map:world.map,track:world.map.map(()=>false),relic:world.relic,x:BASE,y:0,face:'down',cargo:0,carrying:false,delivered:false,bank:4,hp:100,phase:'calm',wave:0,timer:SCENES[scene].interval,raidTime:0,queue:[],enemies:[],angle:-Math.PI/2,shootCD:0,moveCD:0,dig:null,returning:false,route:[],upgrades:{drill:0,pack:0,lens:0,branch:''},mode:'playing',paused:false,elapsed:0,mined:0,kills:0,shots:0,nextId:0,events:[],beam:null,pulse:0};}
const capacity=s=>7+s.upgrades.pack*4;
const weight=s=>s.cargo+(s.carrying?3:0);
const delay=(s,i=s.y*W+s.x)=>(.18+.035*weight(s))/(1+s.upgrades.pack*.10)*(s.track[i] ? .5 : 1);
function hardness(s,x,y){return x===BASE?1:1+Math.floor((y-1)/(SCENES[s.scene].depth/3));}
function emit(s,key,data={}){s.events.push({key,...data});if(s.events.length>16)s.events.shift();}
function surface(s){return s.y===0;}
function unload(s){if(s.cargo){s.bank+=s.cargo;emit(s,'deposited',{n:s.cargo});s.cargo=0;}if(s.carrying){s.carrying=false;s.delivered=true;emit(s,'relicHome');}checkWin(s);}
function checkWin(s){if(s.hp>0&&s.delivered&&s.wave>=SCENES[s.scene].waves&&s.phase==='calm'){s.mode='won';s.returning=false;emit(s,'win');}}
function inside(s,x,y){return x>=0&&x<W&&y>=0&&y<=SCENES[s.scene].depth&&(y!==0||x===BASE);}
function go(s,dir,dt){const d=dirs[dir];if(!d)return;s.face=dir;const x=s.x+d[0],y=s.y+d[1];if(!inside(s,x,y)){s.dig=null;return;}const idx=y*W+x,t=s.map[idx];if(t){const gain=t===3?2:t===2?1:t===4?3:0;if(weight(s)+gain>capacity(s)){s.dig=null;if(s.moveCD<=0){emit(s,'full');s.moveCD=.7;}return;}
if(!s.dig||s.dig.idx!==idx)s.dig={idx,progress:0};s.dig.progress+=dt*(1+s.upgrades.drill*.8);if(s.dig.progress>=.65*hardness(s,x,y)){s.map[idx]=0;s.dig=null;s.cargo+=t===3?2:t===2?1:0;if(t===4){s.carrying=true;emit(s,'relicFound');}if(t===2||t===3)s.mined+=t===3?2:1;s.x=x;s.y=y;s.moveCD=delay(s);}return;}
s.dig=null;if(s.moveCD>0)return;s.x=x;s.y=y;s.moveCD=delay(s);if(y===0){s.returning=false;s.route=[];unload(s);}}
// Each excavated square has a traversal cost. A longer route on rails
// can beat an unassisted shortcut, especially with a full pack.
function pathTo(s,target){
  const from=s.y*W+s.x, q=[from], cost=new Map([[from,0]]), prev=new Map();
  while(q.length){
    q.sort((a,b)=>cost.get(a)-cost.get(b));
    const n=q.shift();
    if(n===target) break;
    for(const [dx,dy] of Object.values(dirs)){
      const x=n%W+dx,y=Math.floor(n/W)+dy,i=y*W+x;
      if(!inside(s,x,y)||s.map[i]!==0) continue;
      const time=cost.get(n)+(s.track[i]?1:2);
      if(time>=(cost.get(i)??Infinity))continue;
      if(!cost.has(i))q.push(i);
      cost.set(i,time);prev.set(i,n);
    }
  }
  if(!prev.has(target))return [];
  const path=[];
  for(let i=target;i!==from;i=prev.get(i))path.push(i);
  return path.reverse();
}
function pathHome(s){return pathTo(s,BASE);}
function commute(s){
  const route=pathHome(s);
  const build=[s.y*W+s.x,...route.slice(0,-1)].filter(i=>!s.track[i]);
  const seconds=route.length ? route.slice(0,-1).reduce((n,i)=>n+delay(s,i)+1/60,s.moveCD+1/60) : 0;
  const canBuild=!!route.length && build.length>=3 && s.phase==='calm' && s.bank>=3 && s.mode==='playing';
  return {route,build,seconds,canBuild};
}
function layTrack(s){
  if(s.paused)return false;
  const {build,canBuild}=commute(s);
  if(!canBuild)return false;
  s.bank-=3;
  s.track=s.track.slice();
  for(const i of build)s.track[i]=true;
  s.moveCD=Math.min(s.moveCD,delay(s));
  if(s.returning&&s.route.length)s.route=pathTo(s,s.route.at(-1));
  emit(s,'built',{n:build.length});
  return true;
}
function walkTo(s,x,y){
  if(s.mode!=='playing'||!inside(s,x,y))return false;
  const target=y*W+x;
  s.route=s.map[target]===0?pathTo(s,target):[];
  s.returning=s.route.length>0;
  s.dig=null;
  return s.returning;
}
function returnHome(s){if(s.mode!=='playing'||surface(s))return false;walkTo(s,BASE,0);if(s.returning)emit(s,'returning');return s.returning;}
function startWave(s){if(s.mode!=='playing'||s.phase!=='calm')return false;s.phase='raid';s.wave++;s.timer=0;s.raidTime=0;s.queue=[];const count=5+s.wave*2+s.scene;for(let i=0;i<count;i++)s.queue.push({at:i*1.7,type:(i+s.wave+s.scene)%3,side:(i+s.wave)%2});emit(s,'incoming');return true;}
function spawn(s,item){const type=item.type,hp=[2,5,3][type]+Math.floor((s.wave-1)/3);s.enemies.push({id:s.nextId++,type,x:item.side?1020:-20,y:[65,158,102][type],hp,max:hp,side:item.side,attackCD:1.8});}
function aim(s,angle){if(Number.isFinite(angle))s.angle=Math.max(-Math.PI+.035,Math.min(-.035,angle));}
function fire(s){if(s.mode!=='playing'||!surface(s)||s.shootCD>0)return false;const branch=s.upgrades.branch;s.shootCD=.48-s.upgrades.lens*.07;s.shots++;s.beam={angle:s.angle,left:.13};const ux=Math.cos(s.angle),uy=Math.sin(s.angle),width=branch==='scatter'?60:22;let hits=s.enemies.filter(e=>{const dx=e.x-500,dy=e.y-174;return dx*ux+dy*uy>0&&Math.abs(dx*uy-dy*ux)<width;}).sort((a,b)=>Math.abs(a.x-500)-Math.abs(b.x-500));if(branch!=='lance'&&branch!=='scatter')hits=hits.slice(0,1);for(const e of hits)e.hp-=2+s.upgrades.lens+(branch==='lance'?1:0);removeDead(s);return true;}
function removeDead(s){const old=s.enemies.length;s.enemies=s.enemies.filter(e=>e.hp>0);s.kills+=old-s.enemies.length;}
function pulse(s){if(s.mode!=='playing'||!surface(s)||s.phase!=='raid'||s.bank<3)return false;s.bank-=3;s.pulse=1;for(const e of s.enemies)e.hp-=4;removeDead(s);emit(s,'pulseUsed');return true;}
function tick(s,dt,input={}){if(s.mode!=='playing'||s.paused)return;dt=Math.min(.1,Math.max(0,dt));s.elapsed+=dt;s.moveCD=Math.max(0,s.moveCD-dt);s.shootCD=Math.max(0,s.shootCD-dt);s.pulse=Math.max(0,s.pulse-dt);if(s.beam){s.beam.left-=dt;if(s.beam.left<=0)s.beam=null;}
if(s.returning&&(input.dir||input.fire)){s.returning=false;s.route=[];}
if(input.dir){if(surface(s)&&(input.dir==='left'||input.dir==='right'))aim(s,s.angle+(input.dir==='left'?-1:1)*dt*1.9);else go(s,input.dir,dt);}else if(s.returning&&s.route.length){const n=s.route[0],x=n%W,y=Math.floor(n/W);go(s,x>s.x?'right':x<s.x?'left':y>s.y?'down':'up',dt);if(s.x===x&&s.y===y){s.route.shift();s.returning=s.route.length>0;}}else if(input.fire&&!surface(s))go(s,s.face,dt);else s.dig=null;
if(input.fire&&surface(s))fire(s);
if(s.phase==='calm'){s.timer=Math.max(0,s.timer-dt);if(s.timer===0)startWave(s);}else{s.raidTime+=dt;while(s.queue.length&&s.queue[0].at<=s.raidTime)spawn(s,s.queue.shift());for(const e of s.enemies){const stop=e.type===2?215:65;if(Math.abs(e.x-500)>stop)e.x+=(e.side?-1:1)*[29,20,22][e.type]*dt*(1+s.scene*.08);else{e.attackCD-=dt;if(e.attackCD<=0){s.hp=Math.max(0,s.hp-[3,5,3][e.type]);e.attackCD=[1.5,2.2,1.7][e.type];}}}if(!s.enemies.length&&!s.queue.length){s.phase='calm';s.timer=SCENES[s.scene].interval;s.bank+=3;s.hp=Math.min(100,s.hp+5);emit(s,'waveClear',{n:s.wave});checkWin(s);}}
if(s.hp<=0){s.mode='lost';s.returning=false;emit(s,'lost');}}
function price(s,key){return {drill:5+s.upgrades.drill*5,pack:5+s.upgrades.pack*5,lens:6+s.upgrades.lens*6,lance:10,scatter:10,repair:3}[key];}
function buy(s,key){if(s.mode!=='playing'||!surface(s)||s.phase!=='calm')return false;const cost=price(s,key);if(!cost||s.bank<cost)return false;if(['drill','pack','lens'].includes(key)){if(s.upgrades[key]>=2)return false;s.upgrades[key]++;}else if(key==='lance'||key==='scatter'){if(s.upgrades.branch)return false;s.upgrades.branch=key;}else if(key==='repair'){if(s.hp>=100)return false;s.hp=Math.min(100,s.hp+24);}else return false;s.bank-=cost;return true;}
function snapshot(s){const copy=JSON.parse(JSON.stringify(s));copy.events=[];copy.beam=null;copy.dig=null;copy.route=[];copy.returning=false;copy.paused=true;return copy;}
const finite=(x,min,max)=>typeof x==='number'&&Number.isFinite(x)&&x>=min&&x<=max;
const integer=(x,min,max)=>Number.isInteger(x)&&finite(x,min,max);
function restore(raw){try{const s=typeof raw==='string'?JSON.parse(raw):JSON.parse(JSON.stringify(raw));if(!s||s.version!==VERSION||!integer(s.scene,0,2))return null;const depth=SCENES[s.scene].depth;if(!Array.isArray(s.map)||s.map.length!==(depth+1)*W||s.map.some(n=>!integer(n,0,4)))return null;if(!integer(s.x,0,10)||!integer(s.y,0,depth)||!inside(s,s.x,s.y)||s.map[s.y*W+s.x]!==0)return null;
if(s.track===undefined)s.track=s.map.map(()=>false);
if(!Array.isArray(s.track)||s.track.length!==s.map.length||s.track.some((v,i)=>typeof v!=='boolean'||v&&(i<W||s.map[i]!==0)))return null;
if(!s.upgrades||!['drill','pack','lens'].every(k=>integer(s.upgrades[k],0,2))||!['','lance','scatter'].includes(s.upgrades.branch))return null;
if(!['carrying','delivered'].every(k=>typeof s[k]==='boolean')||!integer(s.cargo,0,capacity(s))||weight(s)>capacity(s)||!finite(s.hp,0,100)||!integer(s.bank,0,100000)||!['calm','raid'].includes(s.phase)||!['playing','won','lost'].includes(s.mode))return null;
if(!['timer','raidTime','elapsed','shootCD','moveCD','pulse'].every(k=>finite(s[k],0,10000000))||!['wave','mined','kills','shots','nextId','seed'].every(k=>integer(s[k],0,4294967295))||s.wave>10000||!finite(s.angle,-Math.PI,0)||!dirs[s.face])return null;
if(!s.relic||!integer(s.relic.x,0,10)||!integer(s.relic.y,1,depth))return null;
if(!Array.isArray(s.queue)||s.queue.length>1000||s.queue.some(q=>!q||!finite(q.at,0,10000)||!integer(q.type,0,2)||!integer(q.side,0,1)))return null;
if(!Array.isArray(s.enemies)||s.enemies.length>1000||s.enemies.some(e=>!e||!integer(e.id,0,4294967295)||!integer(e.type,0,2)||!integer(e.side,0,1)||!finite(e.x,-30,1030)||!finite(e.y,0,180)||!finite(e.hp,.01,10000)||!finite(e.max,.01,10000)||!finite(e.attackCD,-.1,10)))return null;
const relicCount=s.map.filter(t=>t===4).length;if(relicCount+(s.carrying?1:0)+(s.delivered?1:0)!==1||!pathHome(s).length&&!surface(s))return null;
return snapshot(s);}catch{return null;}}
return {W,BASE,VERSION,SCENES,dirs,create,makeMap,capacity,weight,delay,hardness,surface,inside,tick,walkTo,commute,layTrack,returnHome,pathHome,startWave,aim,fire,pulse,buy,price,snapshot,restore};
});

