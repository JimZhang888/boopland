// Independent rules and graph search. No calls to the production engine.
function step(l,position,collected,direction){
 const vector=[{x:0,y:-1},{x:1,y:0},{x:0,y:1},{x:-1,y:0}][direction];
 let x=position%l.n,y=(position-x)/l.n,mask=collected;
 const walked=[],departures=new Set();
 while(true){
  const key=x+','+y;if(departures.has(key))return {p:position,mask:collected,path:[],loop:true,changed:false};departures.add(key);
  const nx=x+vector.x,ny=y+vector.y,at=nx+ny*l.n;
  if(nx<0||ny<0||nx===l.n||ny===l.n||l.walls.indexOf(at)>=0)break;
  x=nx;y=ny;walked.push({p:at,jump:false});const seed=l.seeds.indexOf(at);if(seed>=0)mask|=2**seed;
  if(at===l.home||l.snow.indexOf(at)>=0)break;
  if(l.portals.indexOf(at)>=0){const dest=l.portals.find(v=>v!==at);x=dest%l.n;y=Math.floor(dest/l.n);walked.push({p:dest,jump:true});const s=l.seeds.indexOf(dest);if(s>=0)mask|=2**s;}
 }
 const p=x+y*l.n;return {p,mask,path:walked,loop:false,changed:p!==position||mask!==collected};
}
function graph(l){
 const key=(p,m)=>p+':'+m,first=key(l.home,0),goal=key(l.home,2**l.seeds.length-1),nodes=new Map([[first,{p:l.home,mask:0}]]),parents=new Map(),edges=new Map(),reverse=new Map(),queue=[first];
 for(let head=0;head<queue.length;head++){
  const k=queue[head],s=nodes.get(k),actions=[];if(k===goal){edges.set(k,actions);continue;}
  for(let d=0;d<4;d++){const t=step(l,s.p,s.mask,d);if(!t.changed)continue;const nk=key(t.p,t.mask);actions.push({d,to:nk});if(!reverse.has(nk))reverse.set(nk,[]);reverse.get(nk).push(k);if(!nodes.has(nk)){nodes.set(nk,{p:t.p,mask:t.mask});parents.set(nk,{prev:k,d});queue.push(nk);}}
  edges.set(k,actions);
 }
 const distances=new Map();if(nodes.has(goal)){distances.set(goal,0);const q=[goal];for(let i=0;i<q.length;i++)for(const prev of reverse.get(q[i])||[])if(!distances.has(prev)){distances.set(prev,distances.get(q[i])+1);q.push(prev);}}
 const route=[];if(nodes.has(goal)){let k=goal;while(k!==first){const p=parents.get(k);route.unshift(p.d);k=p.prev;}}
 return {nodes,distances,edges,route:nodes.has(goal)?route:null,first,goal};
}
module.exports={step,graph};
