/* Hinged blocks on a triangular pegboard. Coordinates in units of one peg pitch.
 * x counts half-pitches, y counts rows. Angles in radians, time in 10 ms ticks. */
const Cascade = (() => {
  'use strict';
  const step = [[2,0],[1,1],[-1,1],[-2,0],[-1,-1],[1,-1]];
  const row = Math.sqrt(3)/2, flat = Math.PI/2;
  const dir = d => (d+6)%6;
  const next = ({x,y},d) => ({x:x+step[d][0], y:y+step[d][1]});
  const same = (a,b) => a.x===b.x && a.y===b.y;
  const dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const offset=(p,u,v)=>[p[0]+u[0]*v,p[1]+u[1]*v,p[2]+u[2]*v];
  const axis = step.map(([x,y])=>[x/2,y*row,0]);
  function box(body,a=0) {
    const {d,p,w,t,h}=body, f=axis[d], s=Math.sin(a), c=Math.cos(a);
    const u=[-f[1],f[0],0], v=[f[0]*c,f[1]*c,-s], z=[f[0]*s,f[1]*s,c];
    const center=offset(offset(offset(p,f,t/2),v,-t/2),z,h/2);
    return {center,axes:[u,v,z],ext:[w/2,t/2,h/2]};
  }
  // Separating axes of both cuboids, including every non-degenerate edge pair.
  function overlap(a,b) {
    const delta=a.center.map((v,i)=>v-b.center[i]);
    const radius=(o,n)=>o.ext[0]*Math.abs(dot(o.axes[0],n))+o.ext[1]*Math.abs(dot(o.axes[1],n))+o.ext[2]*Math.abs(dot(o.axes[2],n));
    const gap=n=>Math.abs(dot(delta,n))>=radius(a,n)+radius(b,n)-1e-9;
    for(let i=0;i<3;i++) if(gap(a.axes[i])||gap(b.axes[i]))return false;
    for(const u of a.axes)for(const v of b.axes){
      const n=cross(u,v);
      if(dot(n,n)>1e-12&&gap(n))return false;
    }
    return true;
  }
  function parts(tiles) {
    const bodies=[];
    tiles.forEach((tile,id)=>{
      const {x,y,d,k}=tile,p=[x/2,y*row,0];
      function add(p,d,w,t,h){
        const b={p,d,w,t,h,tile,id,i:bodies.length};
        b.bounds=box(b);
        bodies.push(b);
      }
      if(k==='bell')add(p,0,.48,.48,.56);
      else if(k==='fork'){
        // A pair of spring-loaded paddles share a latch but have separate hinges.
        const side=axis[d];
        for(const sign of [-1,1])add(offset(p,[-side[1],side[0],0],sign*.19),dir(d+sign),.35,.14,1.08);
      }else add(p,d,.57,.19,1.18);
    });
    return bodies;
  }
  function simulate(tiles) {
    const bodies=parts(tiles),active=[],frames=[],events=[],hit=new Set(),stops=[];
    const stamp=()=>frames.push(bodies.map(b=>b.a));
    for(const b of bodies){
      b.a=0;
      b.near=bodies.filter(o=>o!==b&&Math.hypot(o.p[0]-b.p[0],o.p[1]-b.p[1])<2.9);
    }
    function release(id,time,source){
      hit.add(id);
      events.push({time,id,source});
      if(tiles[id].k!=='bell')active.push(...bodies.filter(b=>b.id===id));
    }
    release(tiles.findIndex(t=>t.k==='start'),0,-1);
    stamp();
    for(let time=1;time<=tiles.length*55+50;time++){
      let change=false;
      // Advance the leaders first. Followers may move only into vacated space.
      for(let i=active.length-1;i>=0;i--){
        const b=active[i];
        if(b.a>=flat)continue;
        let angle=Math.min(flat,b.a+.032+.046*Math.sin(b.a)),contact=null;
        let candidate=box(b,angle);
        for(const o of b.near){
          if(!overlap(candidate,o.bounds))continue;
          let lo=b.a,hi=angle;
          for(let j=0;j<13;j++){
            const mid=(lo+hi)/2;
            if(overlap(box(b,mid),o.bounds))hi=mid;else lo=mid;
          }
          contact=o;
          angle=lo;
          candidate=box(b,lo);
        }
        if(contact){
          const o=contact;
          b.block=o.i;
          if(!hit.has(o.id) && (o.tile.k==='bell'||dot(axis[b.d],axis[o.tile.d])>(o.tile.k==='fork'?.99:.49))){
            release(o.id,time,b.i);
            change=true;
          }
        }else b.block=undefined;
        if(angle>b.a+1e-8)change=true;
        b.a=angle;
        b.bounds=candidate;
      }
      stamp();
      if(!change)break;
    }
    for(const b of active){
      const block=bodies[b.block];
      if(block&&!hit.has(block.id))stops.push({i:b.i,reason:'reverse',at:block.tile});
      else if(!block && !events.some(e=>e.source===b.i))stops.push({i:b.i,reason:'gap',at:next(b.tile,b.d)});
    }
    const goals=tiles.filter(t=>t.k==='bell').length;
    const count=events.filter(e=>tiles[e.id].k==='bell').length;
    return {bodies,frames,stops,events,count,goals,won:count>0&&count===goals};
  }
  // Interpolate skipped pegs in a flick. Returning to a peg trims the stroke.
  function trace(path,q,grid,tiles){
    if(!q)return path;
    const old=path.findIndex(p=>same(p,q));
    if(old>=0)return path.slice(0,old+1);
    const out=path.slice(),dist=p=>((p.x-q.x)/2)**2+.75*(p.y-q.y)**2;
    while(out.length<grid.length){
      const p=out.at(-1);
      if(p.k)return out;
      const target=step.map((_,d)=>next(p,d)).sort((a,b)=>dist(a)-dist(b))[0];
      if(dist(target)>=dist(p)||!grid.some(t=>same(t,target)))return path;
      const found=out.findIndex(t=>same(t,target));
      if(found>=0){out.length=found+1;continue}
      const occupied=tiles.find(t=>same(t,target));
      out.push(occupied||target);
      if(occupied||same(target,q))break;
    }
    return out;
  }
  function chain(path){
    return path.filter(p=>!p.k).map(({x,y},i)=>{
      const a=path[i+1]?path[i]:path[i-1],b=path[i+1]||path[i];
      const d=a?step.findIndex(([dx,dy])=>b.x-a.x===dx&&b.y-a.y===dy):0;
      return {x,y,k:'tile',d};
    });
  }
  return {trace,chain,simulate,box,offset,overlap,dot,cross,parts,step,row,axis,dir,next,same};
})();
if(typeof module!=='undefined')module.exports=Cascade;