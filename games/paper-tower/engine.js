/* Distances are in grid squares (2 m). The y axis points up.
   A design is an immutable list of [x1,y1,x2,y2,material] segments. */
(function(root) {
  'use strict';
  const types = [
    { rate:4, weight:.032, stiffness:790, push:6.9, pull:8.6 },
    { rate:9, weight:.087, stiffness:2200, push:24, pull:27 },
    { rate:2, weight:.012, stiffness:480, push:0, pull:8.2 }
  ];
  const width = 5, dt = 1/600, gravity = 18, limit = 180;
  const len = e => Math.hypot(e[2]-e[0],e[3]-e[1]);
  const cost = edges => Math.round(edges.reduce((v,e)=>v + len(e)*2*types[e[4]].rate,0));
  const key = (x,y) => x+','+y;
  const at = (e,x,y) => (x-e[0])*(e[3]-e[1])===(y-e[1])*(e[2]-e[0]) &&
    (x-e[0])*(x-e[2])<=0 && (y-e[1])*(y-e[3])<=0;
  function split(e, points) {
    const [x,y,X,Y,m] = e;
    const list = [...points.values()].filter(p=>at(e,...p));
    list.sort((a,b)=>(X-x)*(a[0]-b[0])+(Y-y)*(a[1]-b[1]));
    return list.slice(1).map((p,i)=>[...list[i],...p,m]);
  }
  const id = ([x,y,X,Y]) => x<X || (x===X && y<Y) ? [x,y,X,Y].join() : [X,Y,x,y].join();
  function valid(e,L) {
    return Array.isArray(e) && e.length===5 && e.every(Number.isInteger) &&
      e[4]>=0 && e[4]<types.length && len(e)>0 &&
      [0,2].every(i=>Math.abs(e[i])<=width && e[i+1]>=0 && e[i+1]<=L.max &&
        (e[i+1] || L.anchors.includes(e[i]))) && (e[1]>0 || e[3]>0);
  }
  function nodes(edges,L) {
    const pts=new Map();
    for(const x of L.anchors) pts.set(key(x,0),[x,0]);
    for(const e of edges) for(const i of [0,2]) pts.set(key(e[i],e[i+1]),[e[i],e[i+1]]);
    return pts;
  }
  // Split at explicit joints only. Redrawing a segment changes its material.
  function add(edges,e,L) {
    if(!valid(e,L)) return {error:'anchor'};
    const pts=nodes([...edges,e],L), result=new Map();
    for(const old of edges) {
      const parts = at(old,e[0],e[1]) || at(old,e[2],e[3]) ? split(old,pts) : [old];
      for(const part of parts) result.set(id(part),part);
    }
    const stroke=split(e,pts);
    let changed=result.size!==edges.length;
    for(const part of stroke) {
      const k=id(part);
      if(result.get(k)?.[4]!==e[4]) {result.set(k,part);changed=true;}
    }
    if(!changed) return {error:'same'};
    const next=[...result.values()];
    if(next.length>limit) return {error:'full'};
    if(cost(next)>L.budget) return {error:'over'};
    return {edges:next,delta:cost(next)-cost(edges)};
  }
  // The highest continuous rigid rail supports the test tray. Resolve ties
  // by span, distance from the centre and then left-to-right order.
  function deck(edges) {
    const rows=edges.filter(e=>e[4]!==2 && e[1]===e[3])
      .map(([x,y,X])=>({l:Math.min(x,X),r:Math.max(x,X),y}))
      .sort((a,b)=>b.y-a.y || a.l-b.l);
    if(!rows.length) return null;
    const runs=[];
    for(const row of rows) {
      if(row.y!==rows[0].y) break;
      if(runs.length && runs.at(-1).r===row.l) runs.at(-1).r=row.r;
      else runs.push(row);
    }
    return runs.sort((a,b)=>(b.r-b.l)-(a.r-a.l) || Math.abs(a.l+a.r)-Math.abs(b.l+b.r))[0];
  }
  // A proof run has four steps and an optional overload run in the same state.
  function nextWeight(L,held) {
    if(held<L.load) return Math.min(L.load,held+L.load/4);
    return Math.min(120,held+Math.max(L.load/4,Math.floor(held/12)*2));
  }
  function stars(L,h,w) {
    return !L.free && h>=L.h && w>=L.load ? 1+Number(h>=L.h+2)+Number(w>=L.load*1.5) : 0;
  }
  function make(edges,L) {
    const rail=deck(edges);
    if(!rail) return null;
    const map=new Map(), joints=[];
    function point(x,y) {
      const k=key(x,y);
      if(!map.has(k)) {
        const p={x,y,X:x,Y:y,vx:0,vy:0,weight:0,fx:0,fy:0,pin:y===0};
        map.set(k,p); joints.push(p);
      }
      return map.get(k);
    }
    const bars=edges.map((e,i)=>{
      const a=point(e[0],e[1]),b=point(e[2],e[3]),m=types[e[4]],d=len(e);
      a.weight+=m.weight*d*.5;
      b.weight+=m.weight*d*.5;
      return {a,b,i,m,d,k:m.stiffness/d,compression:m.push*Math.min(1.18,4/(d*d)),
        stress:0,fatigue:0,broken:false,force:0};
    });
    const left=point(rail.l,rail.y),right=point(rail.r,rail.y);
    for(const p of joints) p.mass=.17+p.weight+(p===left||p===right ? .36 : 0);
    return {rail,left,right,joints,bars,L,tick:0,age:0,held:0,load:0,goal:nextWeight(L,0),
      stop:null,failed:null,peak:0,critical:null,wind:0,h:rail.y*2};
  }
  function fail(s,reason,bar) {
    if(s.failed) return;
    s.failed={reason,bar,tick:s.tick};
  }
  function push(s) {
    if(s.stop==='pass') { s.stop=null; s.goal=nextWeight(s.L,s.held); s.age=0; }
  }
  // Damped axial springs. The fixed timestep keeps material failure and
  // milestone times independent of screen refresh rate or playback speed.
  function step(s) {
    if(s.stop) return;
    const {left,right,L}=s;
    s.tick++;s.age++;
    const t=s.tick*dt, u=s.age*dt;
    const ramp=Math.min(1,u/.48);
    if(!s.failed) s.load=s.held+(s.goal-s.held)*ramp*ramp*(3-2*ramp);
    const wind=s.wind=L.wind*.33*(.68+.32*Math.sin(4.5*t));
    for(const p of s.joints) {
      p.fx=wind*p.weight*(.45+p.Y*.14);
      p.fy=-p.weight;
    }
    // A small lateral disturbance during placement exposes unbraced frames.
    const shove=(.024+wind*.16)*s.load+.024;
    left.fx+=shove*.5; right.fx+=shove*.5;
    left.fy-=s.load*(.5-L.offset); right.fy-=s.load*(.5+L.offset);
    let peak=0;
    for(const b of s.bars) {
      if(b.broken) continue;
      const {a,b:q}=b, dx=q.x-a.x,dy=q.y-a.y,d=Math.sqrt(dx*dx+dy*dy)||1e-6;
      const x=dx/d,y=dy/d;
      const speed=(q.vx-a.vx)*x+(q.vy-a.vy)*y;
      let force=b.k*(d-b.d)+speed*1.1;
      if(!b.compression) force=d>b.d?Math.max(0,force):0;
      b.force=force;
      const ratio=Math.abs(force)/(force>=0 ? b.m.pull : b.compression);
      b.stress+=(ratio-b.stress)*.035;
      if(b.stress>peak) {peak=b.stress;s.critical=b;}
      b.fatigue=Math.max(0,b.fatigue+dt*(b.stress>1 ? 1+(b.stress-1)*8 : -2));
      if(b.fatigue>.085 || (b.compression && d<.63*b.d)) {
        b.broken=true; fail(s,force>0?'pull':'buckle',b);continue;
      }
      a.fx+=force*x; a.fy+=force*y; q.fx-=force*x; q.fy-=force*y;
    }
    s.peak=peak;
    for(const p of s.joints) {
      if(p.pin) continue;
      const accel=dt*gravity/p.mass;
      p.vx=(p.vx+p.fx*accel)*.994;
      p.vy=(p.vy+p.fy*accel)*.994;
      p.x+=dt*p.vx;p.y+=dt*p.vy;
      if(p.y<0) {p.y=0;p.vy*=-.1;p.vx*=.94;}
    }
    if(Math.abs(left.y-right.y)>(s.rail.r-s.rail.l)*.13) fail(s,'tilt');
    if(Math.abs(left.x+right.x-left.X-right.X)>1.22) fail(s,'sway');
    if(Math.min(left.y,right.y)<s.rail.y-.48) fail(s,'drop');
    if(s.failed) {
      if((s.tick-s.failed.tick)*dt>=.85) s.stop='end';
    } else if(s.age>=720) {
      if(s.peak>1) {fail(s,s.critical.force>0?'pull':'buckle',s.critical);return;}
      s.held=s.goal;
      s.age=0;
      if(s.held>=120) s.stop='end';
      else if(s.held===L.load && !L.free) s.stop='pass';
      else s.goal=nextWeight(L,s.held);
    }
  }
  // Template trusses also provide optional, editable construction guides.
  function frame(base,tiers,material=0) {
    const edges=[];
    let x=base,y=0;
    for(const [i,[w,h,metal=material,brace=0,shift=0]] of tiers.entries()) {
      const Y=h+y, last=tiers[i-1]?.[4]||0;
      const a=last-x,b=last+x,c=shift-w,d=shift+w;
      edges.push([a,y,c,Y,metal],[b,y,d,Y,metal],[c,Y,d,Y,metal]);
      if(!y) edges.push([0,0,c,Y,metal],[0,0,d,Y,metal]);
      else if(brace===2) edges.push([a,y,d,Y,2],[b,y,c,Y,2]);
      else edges.push(i%2 ? [a,y,d,Y,brace] : [b,y,c,Y,brace]);
      x=w;y=Y;
    }
    return edges;
  }
  const levels=[];
  function level(h,load,budget,wind,offset,base,tiers,starter,reinforce=[],free=false) {
    const guide=frame(base,tiers),anchors=[...new Set([-4,-base,0,base,4])];
    for(const i of reinforce) guide[i][4]=1;
    levels.push({h,load,budget,wind,offset,anchors,guide,start:guide.slice(0,starter),
      max:20,free});
  }
  level(12,4,330,0,0,3,[[2,2],[1,2],[1,2]],12);
  level(14,4,370,0,0,3,[[2,2],[1,2],[1,2],[1,1]],9);
  level(12,8,420,0,0,2,[[1,2],[1,2],[1,2]],5);
  level(16,4,385,.52,0,3,[[2,2],[1,2],[1,2,0,2],[1,2,0,2]],5);
  level(14,8,465,0,.23,3,[[1,2],[1,2],[1,2],[1,1]],5,[1,4,6]);
  level(16,12,675,0,0,2,[[1,2,1],[1,2,1],[1,2,1],[1,2,1]],5);
  level(18,8,640,-.62,0,3,[[1,2,1],[1,2],[1,2],[1,2],[1,1]],5);
  level(20,8,705,.4,-.18,3,[[1,2,1],[1,2,1],[1,2],[1,2],[1,2]],5);
  level(18,16,950,-.32,.18,2,[[1,2,1],[1,2,1],[1,2,1],[1,2,1],[1,1,1]],0);
  level(22,12,950,.65,0,3,[[1,2,1],[1,2,1],[1,2,1],[1,2,1],[1,2,1],[1,1,1]],0);
  level(24,16,1150,-.5,-.15,2,[[1,2,1],[1,2,1],[1,2,1],[1,2,1],[1,2,1],[1,2,1]],0);
  level(28,20,1250,-.55,.08,3,[[1,2,1],[1,2,1],[1,2,1],[1,2,1],[1,2,1],[1,2,1],[1,2,1]],0);
  level(0,4,Infinity,0,0,3,[[2,2],[1,2],[1,2]],0,[],true);

  // Both examples go through the ordinary simulator. The wider one
  // distributes the two loads over five columns through a tapered crown.
  function example(wide) {
    const edges=[];
    let base=wide?[-4,-3,0,3,4]:[-3,0,3];
    for(let y=0;y<20;y+=2){
      const Y=y+2, crown=wide&&Y===20;
      const row=wide?(crown?[-2,2]:[-3,-2,0,2,3]):[-1,1];
      row.forEach((x,i)=>{
        if(i)edges.push([row[i-1],Y,x,Y,crown?1:0]);
        if(crown){
          for(const foot of i?base.slice(2):base.slice(0,3))edges.push([foot,y,x,Y,1]);
        }else if(wide){
          for(const j of [i,i-1,i+1]) if(j>=0&&j<base.length)edges.push([base[j],y,x,Y,1]);
        }else{
          edges.push([y?x:x*3,y,x,Y,1],[y?-x:0,y,x,Y,y?0:1]);
        }
      });
      base=row;
    }
    return edges;
  }
  const api={types,levels,width,limit,dt,valid,nodes,add,id,cost,deck,make,step,push,stars,example};
  if(typeof module!=='undefined') module.exports=api;
  else root.Tower=api;
})(globalThis);
