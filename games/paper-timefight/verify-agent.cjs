// Verification driver. Decisions inspect state; gameplay uses public keyboard / pointer input.
// This is automated testing, not a human-player difficulty or fun benchmark.
const {Engine,segmentCircle}=require('./engine.js'),levels=require('./levels.js');
const copy=x=>JSON.parse(JSON.stringify(x)),distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function fromSnapshot(s,index){const e=new Engine(levels[index],index);for(const k of ['p','enemies','bullets','items','effects'])e[k]=copy(s[k]);e.status=s.status;e.tickCount=Math.round(s.time*120);e.log=[];e.frames=[];e.record=()=>{};return e;}
function inflight(e,target){return e.bullets.some(b=>b.team==='friend'&&Number.isFinite(segmentCircle(b.x,b.y,b.vx*1.5,b.vy*1.5,target,22))&&e.clearLine(b,target));}
function waypoint(e,target,item=false){
 const p=e.p;if(item?distance(p,target)<44:e.clearLine(p,target))return p;
 const step=24,cols=30,rows=20,id=(x,y)=>y*cols+x;
 const sx=Math.round(p.x/step),sy=Math.round(p.y/step),queue=[[sx,sy]],seen=new Set([id(sx,sy)]),parent=new Map();let end=null;
 for(let q=0;q<queue.length;q++){
  const [x,y]=queue[q],pt={x:x*step,y:y*step};
  if(item?distance(pt,target)<38:e.clearLine(pt,target)){end=[x,y];break;}
  for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,k=id(nx,ny);if(nx<1||ny<1||nx>=cols-1||ny>=rows-1||seen.has(k)||!e.canStand(nx*step,ny*step,15))continue;seen.add(k);parent.set(k,[x,y]);queue.push([nx,ny]);}
 }
 if(!end)return target;const route=[end];while(true){const prev=parent.get(id(...end));if(!prev||prev[0]===sx&&prev[1]===sy)break;end=prev;route.unshift(end);}const next=route[Math.min(2,route.length-1)];return {x:next[0]*step,y:next[1]*step};
}
function decision(s,index,variant=0){
 const e=fromSnapshot(s,index),p=e.p,live=e.enemies.filter(z=>z.alive);
 let target=live.filter(z=>!inflight(e,z)&&e.clearLine(p,z)).sort((a,b)=>distance(p,a)-distance(p,b))[0]||live.find(z=>!inflight(e,z))||live[0];
 const needItem=!p.held||p.held==='pencil'&&p.ammo===0&&(!target||!e.clearLine(p,target));
 let item=needItem?e.items.filter(z=>(z.ammo??3)>0).sort((a,b)=>distance(p,a)-distance(p,b))[0]:null;
 const goal=item||target;const path=goal?waypoint(e,goal,!!item):p;
 let tx=target?.x??p.x+100,ty=target?.y??p.y;
 if(target?.phase==='dash'){const t=Math.min(target.timer,distance(p,target)/460);tx+=Math.cos(target.angle)*275*t;ty+=Math.sin(target.angle)*275*t;}
 const angle=Math.atan2(ty-p.y,tx-p.x);
 let options=[null];if(e.nearestItem()&&(needItem||p.held==='pencil'&&p.ammo===0))options.push('grab');
 if(target&&e.clearLine(p,target)&&!inflight(e,target)&&p.cool<=0&&p.held){if(p.held==='pencil'&&p.ammo>0)options.push('fire');else options.push('throw');}
 const danger=e.bullets.some(b=>b.team==='enemy'&&distance(b,p)<140)||live.some(z=>z.type==='snip'&&distance(z,p)<150&&z.phase==='dash');
 if(p.guardCool<=0&&danger)options.push('guard');
 const dirs=[[0,0],[1,0],[0,1],[-1,0],[0,-1],[.7071067811865475,.7071067811865475],[-.7071067811865475,.7071067811865475],[.7071067811865475,-.7071067811865475],[-.7071067811865475,-.7071067811865475]];
 let best=null;
 for(const action of options)for(const [mx,my]of dirs){
  const v=fromSnapshot(s,index);v.p.angle=angle;if(action&&v.act(action)!=='ok')continue;
  const oldLive=live.length;let score=action==='fire'?12:action==='throw'?10:action==='grab'?18:action==='guard'?3:0;
  for(let i=0;i<42;i++)v.tick(mx,my,false);
  if(v.status==='dead')score-=10000;
  score+=(oldLive-v.enemies.filter(z=>z.alive).length)*100;
  score+=v.reflected*40;
  if(goal&&distance(path,p)>6)score+=((v.p.x-p.x)*(path.x-p.x)+(v.p.y-p.y)*(path.y-p.y))/distance(path,p)*.26;
  else if(target){const d=distance(v.p,target);if(d<160)score-=(160-d)*.14;score-=Math.abs(d-280)*.006;}
  for(const b of v.bullets)if(b.team==='enemy'){const d=distance(b,v.p);if(d<90)score-=(90-d)*.14;}
  for(const z of v.enemies)if(z.alive&&z.type==='snip'&&distance(z,v.p)<100)score-=(100-distance(z,v.p))*.15;
  if(mx===0&&my===0)score+=.3;score+=Math.sin(index*31+variant*13+mx*3+my*7)*.08;
  if(!best||score>best.score)best={mx,my,action,aim:{x:tx,y:ty},score};
 }
 return best;
}
module.exports={decision,fromSnapshot};
if(require.main===module){const report=[];for(let i=0;i<levels.length;i++){const e=new Engine(levels[i],i);for(let n=0;n<500&&e.status==='play';n++){const d=decision(e.snapshot(),i);e.p.angle=Math.atan2(d.aim.y-e.p.y,d.aim.x-e.p.x);if(d.action)e.act(d.action);for(let t=0;t<24;t++)e.tick(d.mx,d.my);}report.push({level:i+1,status:e.status,time:e.time,shots:e.shots,throws:e.throws,reflects:e.reflected});}console.log(JSON.stringify(report,null,2));}
