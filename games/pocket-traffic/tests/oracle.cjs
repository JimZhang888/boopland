// Independent reference: swept AABB geometry, not the engine's occupied-cell rays.
function rectangle(v,p){return {x:v.axis==='h'?p:v.lane,y:v.axis==='v'?p:v.lane,w:v.axis==='h'?v.length:1,h:v.axis==='v'?v.length:1};}
function intersects(a,b){return a.x<b.x+b.w&&b.x<a.x+a.w&&a.y<b.y+b.h&&b.y<a.y+a.h;}
function referenceMove(level,state,a){
  if(!a||state[0]===6)return null;
  const index=level.vehicles.findIndex(v=>v.id===a.id);
  if(index<0||!Number.isInteger(a.dx)||!Number.isInteger(a.dy))return null;
  const v=level.vehicles[index];
  if(v.axis==='h'?a.dy!==0:a.dx!==0)return null;
  const delta=a.dx+a.dy, to=state[index]+delta;
  if(!delta)return null;
  if(!(index===0&&to===6)&&(to<0||to+v.length>6))return null;
  for(let p=state[index]+Math.sign(delta);Math.sign(delta)*(to-p)>=0;p+=Math.sign(delta)){
    const moving=rectangle(v,p);
    for(let j=0;j<level.vehicles.length;j++){
      if(j!==index&&intersects(moving,rectangle(level.vehicles[j],state[j])))return null;
    }
  }
  const next=state.slice();next[index]=to;return next;
}
function actions(level,state){
  const list=[];
  level.vehicles.forEach((v,i)=>{
    for(let to=0;to<=6;to++){
      if(to>6-v.length&&!(i===0&&to===6))continue;
      const delta=to-state[i],action={id:v.id,dx:v.axis==='h'?delta:0,dy:v.axis==='v'?delta:0};
      const next=referenceMove(level,state,action);if(next)list.push({state:next,action});
    }
  });return list;
}
function distance(level,start=level.vehicles.map(v=>v.position)){
  const queue=[{state:start,depth:0}],seen=new Set([start.join(',')]);
  for(let cursor=0;cursor<queue.length;cursor++){
    const node=queue[cursor];
    if(node.state[0]===6)return {distance:node.depth,visited:seen.size};
    for(const next of actions(level,node.state)){
      const key=next.state.join(',');if(seen.has(key))continue;
      if(next.state[0]===6)return {distance:node.depth+1,visited:seen.size+1};
      seen.add(key);queue.push({state:next.state,depth:node.depth+1});
    }
  }
  return {distance:Infinity,visited:seen.size};
}
module.exports={referenceMove,actions,distance};
