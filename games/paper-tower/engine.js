/* Distances are in grid squares (2 m). The y axis points up.
   A design is an immutable list of [x1,y1,x2,y2,material] segments. */
(function(root) {
  'use strict';
  const types = [
    // Game sections. Axial strength, shear strength and bending capacity
    // are independent. Keep the first three IDs stable for saved plans.
    { name:'wood', rate:4, weight:.032, stiffness:790, push:6.9, pull:8.6, shear:6.8, flex:55, bend:11 },
    { name:'steel', rate:9, weight:.087, stiffness:2200, push:24, pull:27, shear:70, flex:180, bend:75 },
    { name:'cable', rate:2, weight:.012, stiffness:480, push:0, pull:8.2, shear:0, flex:0, bend:0 },
    { name:'concrete', rate:6, weight:.155, stiffness:1700, push:42, pull:3.2, shear:5.2, flex:125, bend:5.6 }
  ];
  const width = 5, dt = 1/600, gravity = 18, limit = 360;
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
  // Rebuild the beams incident on one free joint as a single edit. A new
  // intersection at an existing joint splits a span, never deletes a member.
  function relocate(edges,from,to,L) {
    const before=nodes(edges,L);
    if(!from?.[1]||!before.has(key(...from))||!to?.[1])return {error:'anchor'};
    if(before.has(key(...to)))return {error:'occupied'};
    const shifted=edges.map(e=>{
      const a=e.slice();
      for(const i of [0,2])if(e[i]===from[0]&&e[i+1]===from[1]){
        a[i]=to[0];a[i+1]=to[1];
      }
      return a;
    });
    if(!shifted.every(e=>valid(e,L)))return {error:'anchor'};
    const pts=nodes(shifted,L);
    const next=shifted.flatMap((e,i)=>at(e,...to)||at(edges[i],...from)?split(e,pts):[e]);
    if(new Set(next.map(id)).size!==next.length)return {error:'occupied'};
    if(next.length>limit)return {error:'full'};
    if(cost(next)>L.budget)return {error:'over'};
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
  // Challenges use four proof steps and optional overload steps.
  const challengeLimit=120;
  function nextWeight(L,held) {
    if(held<L.load) return Math.min(L.load,held+L.load/4);
    return Math.min(challengeLimit,held+Math.max(L.load/4,Math.floor(held/12)*2));
  }
  // Free build starts at 1 t/s and accelerates by 0.5 t/s each second.
  // Evaluating the curve at a fixed tick also makes the result independent of playback speed.
  const freeLoad=seconds=>seconds*(1+seconds/4);
  const holdSeconds=.5;
  function stars(L,h,w) {
    return !L.free && h>=L.h && w>=L.load ? 1+Number(h>=L.h+2)+Number(w>=L.load*1.5) : 0;
  }
  // The shoe has the same width and position in the drawing and simulation.
  // Trim its footprint symmetrically on short spans so eccentricity is preserved.
  function footprint(rail,offset=0) {
    const center=(rail.l+rail.r)/2+(rail.r-rail.l)*offset;
    const half=Math.min(.62,center-rail.l,rail.r-center);
    return {center,lo:center-half,hi:center+half};
  }

  function contactPoint(x,spans) {
    const beam=spans.find(e=>x>=e.a.X && x<=e.b.X);
    const {a,b,d}=beam;
    const fraction=(x-a.X)/d;
    return {a,b,beam,fraction,X:x,Y:a.Y,x,y:a.Y,vx:0,vy:0};
  }
  function updatePoint(p) {
    const {a,b,beam,fraction:f}=p;
    p.x=a.x+(b.x-a.x)*f;
    // Deflection relative to the chord from integrating M(x)/EI twice.
    const sag=beam.broken?0:beamSag(beam,f);
    p.y=a.y+(b.y-a.y)*f+sag;
    p.vx=a.vx+(b.vx-a.vx)*f;
    p.vy=a.vy+(b.vy-a.vy)*f+(sag-(p.sag||0))/dt;
    p.sag=sag;
  }
  function deflection(b,x){
    const u=b.patch;
    const patch=u?b.pressure*(Math.max(0,x-u.start)**4-Math.max(0,x-u.end)**4):0;
    return (12*b.ma*x*x+4*b.va*x**3-b.q*x**4-patch)/(24*b.m.flex);
  }
  const beamSag=(b,f)=>deflection(b,b.d*f)-f*deflection(b,b.d);

  function buildDeck(rail,bars,L) {
    const beams=bars.filter(b=>b.a.Y===b.b.Y && b.compression)
      .sort((a,b)=>a.a.Y-b.a.Y || a.a.X-b.a.X);
    const spans=beams.filter(b=>b.a.Y===rail.y && b.a.X>=rail.l && b.b.X<=rail.r);
    const shoe=footprint(rail,L.offset);
    const w=shoe.hi-shoe.lo, joints=[];
    for(let i=1;i<beams.length;i++){
      const prev=beams[i-1],b=beams[i];
      if(prev.b===b.a)joints.push({prev,b,lo:prev.d/prev.m.flex,hi:b.d/b.m.flex});
    }
    for(const b of spans) {
      // Integrate uniform pressure over this overlap only. The reactions
      // conserve both total force and its moment, even on unequal spans.
      const x0=Math.max(b.a.X,shoe.lo),x1=Math.min(b.b.X,shoe.hi);
      if(x1<=x0)continue;
      const share=(x1-x0)/w;
      const right=share*((x0+x1)/2-b.a.X)/b.d;
      b.a.share+=share-right;
      b.b.share+=right;
      const start=x0-b.a.X,end=x1-b.a.X;
      // Simply supported end slopes per unit load, integrated over the patch.
      const u=start/b.d,v=end/b.d,k=b.d**3/(6*w*b.m.flex);
      const f=t=>t*t-t**3+t**4/4,g=t=>t*t/2-t**4/4;
      b.patch={start,end,left:share-right,width:w,share,alpha:k*(f(v)-f(u)),beta:k*(g(v)-g(u))};
    }
    const left=contactPoint(shoe.lo,spans),right=contactPoint(shoe.hi,spans);
    return {spans,beams,joints,shoe,left,right};
  }

  // Trace paths from the shoe, stopping at the foundations. Loose scraps
  // cannot brace a storey or end a challenge by breaking somewhere else.
  function connected(contacts,bars){
    const seen=new Set(contacts);
    for(const p of seen)if(!p.pin)for(const b of p.links){
      if(!b.broken)seen.add(b.a===p?b.b:b.a);
    }
    for(const b of bars)b.active=(!b.a.pin&&seen.has(b.a))||(!b.b.pin&&seen.has(b.b));
    return seen;
  }
  function seedPlay(rail,bars,attached){
    // An exactly vertical pin-jointed mechanism can balance indefinitely
    // in exact arithmetic. Give only unbraced floors tiny initial play,
    // in the slack direction for one-way ties. Never add a steady shove.
    for(let y=0;y<rail.y;y++){
      let left=false,right=false,post=false;
      for(const {a,b,compression,active} of bars){
        if(!active||(a.Y>y)===(b.Y>y))continue;
        if(a.X===b.X){post=true;continue;}
        if(compression||a.Y>b.Y)left=true;
        if(compression||a.Y<b.Y)right=true;
      }
      if(post&&!(left&&right)){
        const direction=left?1:right?-1:y%2?1:-1;
        for(const p of attached)if(p.Y>y)p.vx=direction*.012;
        break;
      }
    }
  }
  function make(edges,L) {
    const rail=deck(edges);
    if(!rail) return null;
    const map=new Map(), joints=[];
    function point(x,y) {
      const k=key(x,y);
      if(!map.has(k)) {
        const p={x,y,X:x,Y:y,vx:0,vy:0,weight:0,share:0,fx:0,fy:0,pin:y===0,links:[]};
        map.set(k,p); joints.push(p);
      }
      return map.get(k);
    }
    const bars=edges.map((e,i)=>{
      let a=point(e[0],e[1]),b=point(e[2],e[3]);
      // Canonical direction, including when a line was drawn right to left.
      if(a.X>b.X || (a.X===b.X && a.Y>b.Y))[a,b]=[b,a];
      const m=types[e[4]],d=len(e);
      a.weight+=m.weight*d*.5;
      b.weight+=m.weight*d*.5;
      const bar={a,b,i,m,d,k:m.stiffness/d,compression:m.push*Math.min(1.18,4/(d*d)),
        stress:0,fatigue:0,broken:false,force:0,moment:0,shear:0,ma:0,mb:0,patch:null};
      a.links.push(bar);b.links.push(bar);
      return bar;
    });
    const plate=buildDeck(rail,bars,L);
    const contacts=joints.filter(p=>p.share>0).sort((a,b)=>a.X-b.X);
    const attached=connected(contacts,bars);
    if(!L.wind)seedPlay(rail,bars,attached);
    for(const p of joints)p.mass=.17+p.weight+.72*p.share;
    return {rail,plate,contacts,left:plate.left,right:plate.right,joints,bars,L,
      tick:0,age:0,held:0,load:0,goal:L.free?null:nextWeight(L,0),
      stop:null,failed:null,firstBreak:null,steadyTicks:0,peak:0,critical:null,wind:0,h:rail.y*2};
  }
  function fail(s,reason,bar) {
    if(s.failed) return;
    s.failed={reason,bar,tick:s.tick,load:s.load};
  }
  function push(s) {
    if(s.stop==='pass') { s.stop=null; s.goal=nextWeight(s.L,s.held); s.age=0; }
  }

  function applyLoads(s) {
    const t=s.tick*dt, u=s.age*dt, L=s.L;
    const ramp=Math.min(1,u/.48);
    if(!s.failed)s.load=L.free?freeLoad(t):s.held+(s.goal-s.held)*ramp*ramp*(3-2*ramp);
    const wind=s.wind=L.wind*.26*(.68+.32*Math.sin(4.5*t));
    for(const p of s.joints){
      p.fx=wind*p.weight*(.45+p.Y*.14);
      p.fy=-p.weight;
    }
    for(const p of s.contacts){
      const load=p.share*s.load;
      p.fx+=wind*.16*load;
      p.fy-=load;
    }
  }

  // Pin-connected truss members, with continuous horizontal beams. Solve
  // the three-moment equations for each run in linear time. A fracture
  // resets the recurrence so separated beams no longer transmit moments.
  function bendDeck(s) {
    const {beams,joints}=s.plate;
    for(const b of beams){
      b.ma=b.mb=0;
      if(b.broken)continue;
      const dx=b.b.x-b.a.x,dy=b.b.y-b.a.y;
      const inv=1/Math.max(dx*dx+dy*dy,.01);
      b.nx=-dy*inv;b.ny=dx*inv;
      b.angle=Math.atan2(dy,dx);
      b.spin=b.nx*(b.b.vx-b.a.vx)+b.ny*(b.b.vy-b.a.vy);
      const normal=Math.sqrt(inv);
      b.q=b.m.weight*(dx+dy*s.wind*(.45+b.a.Y*.14))*normal;
      b.normalLoad=b.patch?s.load*(dx+dy*s.wind*.16)*normal:0;
      const slope=b.q*b.d**3/(24*b.m.flex);
      b.alpha=slope+(b.patch?b.normalLoad*b.patch.alpha:0);
      b.beta=slope+(b.patch?b.normalLoad*b.patch.beta:0);
    }
    let last=null;
    for(const j of joints){
      const {prev:a,b,lo,hi}=j;
      if(a.broken||b.broken){last=null;continue;}
      let turn=b.angle-a.angle;
      if(turn>Math.PI)turn-=2*Math.PI;
      if(turn< -Math.PI)turn+=2*Math.PI;
      const rhs=6*(turn+.0015*(b.spin-a.spin)-a.beta-b.alpha);
      const u=last?.b===a?lo:0;
      const diag=2*(lo+hi)-(u?u*last.upper:0);
      j.upper=hi/diag;
      j.value=(rhs-(u?u*last.value:0))/diag;
      last=j;
    }
    for(let i=joints.length-1;i>=0;i--){
      const {prev:a,b,value,upper}=joints[i];
      if(a.broken||b.broken)continue;
      const m=a.mb=b.ma=value-upper*b.mb;
      a.a.fx-=m*a.nx; a.a.fy-=m*a.ny;
      a.b.fx+=m*(a.nx+b.nx); a.b.fy+=m*(a.ny+b.ny);
      b.b.fx-=m*b.nx; b.b.fy-=m*b.ny;
    }
    for(const b of beams){
      if(b.broken)continue;
      const {d,ma,mb,q,normalLoad:P,patch}=b;
      // End shears include self-weight, the loaded area and the gradient
      // of end moments. Check moment extrema where the shear changes sign.
      const va=b.va=(mb-ma)/d+q*d/2+(patch?patch.left*P:0);
      const vb=va-q*d-(patch?P*patch.share:0);
      b.shear=Math.max(Math.abs(va),Math.abs(vb));
      b.moment=Math.max(Math.abs(ma),Math.abs(mb));
      b.pressure=patch?P/patch.width:0;
      if(va*vb>0)continue;
      let x=q?va/q:0, m;
      if(patch&&P){
        const {start,end}=patch;
        if(!q||x>start)x=(va+b.pressure*start)/(q+b.pressure);
        if(x>end)x=q?(va-P*patch.share)/q:end;
        const a=Math.max(0,x-start),z=Math.max(0,x-end);
        m=ma+va*x-q*x*x/2-b.pressure*(a*a-z*z)/2;
      }else m=ma+va*x-q*x*x/2;
      b.moment=Math.max(b.moment,Math.abs(m));
    }
  }

  function solveMembers(s) {
    let peak=0,fractures=null;
    for(const b of s.bars){
      if(b.broken)continue;
      const {a,b:q}=b, dx=q.x-a.x,dy=q.y-a.y,d=Math.sqrt(dx*dx+dy*dy)||1e-6;
      const x=dx/d,y=dy/d;
      const speed=(q.vx-a.vx)*x+(q.vy-a.vy)*y;
      let force=b.k*(d-b.d)+speed*1.1;
      if(!b.compression)force=d>b.d?Math.max(0,force):0;
      b.force=force;
      if(b.compression&&a.Y!==q.Y){
        // A pin-ended inclined bar also sees transverse self-weight and wind.
        const wind=s.wind*(.45+.07*(a.Y+q.Y));
        const load=Math.abs(x+wind*y)*b.m.weight*b.d;
        b.shear=load/2;
        b.moment=load*b.d/8;
      }
      const axial=Math.abs(force)/(force>=0?b.m.pull:b.compression);
      const bending=b.moment?b.moment/b.m.bend:0;
      const shear=b.shear?b.shear/b.m.shear:0;
      // Peak shear and peak bending need not occur at the same section.
      const normal=Math.sqrt(axial*axial+bending*bending);
      const ratio=Math.max(normal,shear);
      b.mode=shear>normal?'shear':bending>axial?'bend':force>0?'pull':'buckle';
      b.stress+=(ratio-b.stress)*.035;
      if(b.active&&b.stress>peak){peak=b.stress;s.critical=b;}
      b.fatigue=Math.max(0,b.fatigue+dt*(b.stress>1?1+(b.stress-1)*8:-2));
      if(b.fatigue>.085 || (b.compression && d<.63*b.d)){
        (fractures??=[]).push(b);
      }
      a.fx+=force*x;a.fy+=force*y;q.fx-=force*x;q.fy-=force*y;
    }
    s.peak=peak;
    // Commit damage together. An equal-time pair must not be reported
    // as a single left/right failure based on the player's drawing order.
    if(fractures){
      for(const b of fractures)b.broken=true;
      const affected=fractures.filter(b=>b.active);
      if(affected.length&&!s.firstBreak&&!s.failed){
        const bar=affected.reduce((a,b)=>a.stress>=b.stress?a:b);
        s.firstBreak={bar,bars:affected,reason:bar.mode,tick:s.tick,load:s.load};
        if(!s.L.free)fail(s,bar.mode,bar);
      }
      if(affected.length)connected(s.contacts,s.bars);
    }
  }

  function integrate(s) {
    for(const p of s.joints){
      if(p.pin)continue;
      const accel=dt*gravity/p.mass;
      p.vx=(p.vx+p.fx*accel)*.994;
      p.vy=(p.vy+p.fy*accel)*.994;
      p.x+=dt*p.vx;p.y+=dt*p.vy;
      if(p.y<0){p.y=0;p.vy*=-.1;p.vx*=.94;}
    }
    updatePoint(s.left);updatePoint(s.right);
  }

  function assess(s) {
    const {left,right,L}=s;
    const span=right.x-left.x,drop=s.rail.y-Math.min(left.y,right.y);
    const bar=s.firstBreak?.bar;
    if(s.plate.spans.some(b=>b.patch&&b.broken))fail(s,'deckBreak',bar);
    if(span<=0 || Math.abs(left.y-right.y)>(L.free ? .30 : .13)*span)fail(s,'tilt',bar);
    if(!L.free && Math.abs(left.x+right.x-left.X-right.X)>1.22)fail(s,'sway',bar);
    if(drop>(L.free ? .65 : .48))fail(s,'drop',bar);
    if(s.failed){
      if((s.tick-s.failed.tick)*dt>=.85)s.stop='end';
    }else if(L.free){
      const steady=Math.max(Math.abs(left.vy),Math.abs(right.vy),Math.abs(left.vx),Math.abs(right.vx))<.45;
      s.steadyTicks=steady?s.steadyTicks+1:0;
      if(s.steadyTicks*dt>=holdSeconds)s.held=Math.floor(10*freeLoad(s.tick*dt-holdSeconds))/10;
    }else if(s.age>=720){
      if(s.peak>1){fail(s,s.critical.mode,s.critical);return;}
      s.held=s.goal;
      s.age=0;
      if(s.held>=challengeLimit)s.stop='end';
      else if(s.held===L.load)s.stop='pass';
      else s.goal=nextWeight(L,s.held);
    }
  }

  function step(s){
    if(s.stop)return;
    s.tick++;s.age++;
    applyLoads(s);
    bendDeck(s);
    solveMembers(s);
    integrate(s);
    assess(s);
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
  // distributes the load over five columns through a tapered crown.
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
  // Three identical posts for comparing load paths and materials.
  function postExample(material=3,beam=1){
    return [[-3,0,-3,2,material],[0,0,0,2,material],[3,0,3,2,material],
      [-3,2,0,2,beam],[0,2,3,2,beam],[0,0,3,2,0],[0,0,-3,2,0]];
  }
  // A broad, low steel truss for comparing local damage with loss of the tray.
  function loadExample(){
    const edges=[],row=[-4,-3,-2,-1,0,1,2,3,4];
    let feet=levels.at(-1).anchors;
    for(let y=1;y<=3;y++){
      const top=y===3?[-1,1]:row;
      top.forEach((x,i)=>{
        if(i)edges.push([top[i-1],y,x,y,1]);
        for(const foot of feet)if(Math.abs(foot-x)<=2)edges.push([foot,y-1,x,y,1]);
      });
      feet=top;
    }
    return edges;
  }
  const api={types,levels,width,limit,challengeLimit,dt,valid,nodes,add,relocate,id,cost,deck,footprint,beamSag,make,step,push,stars,example,loadExample,postExample};
  if(typeof module!=='undefined') module.exports=api;
  else root.Tower=api;
})(globalThis);
