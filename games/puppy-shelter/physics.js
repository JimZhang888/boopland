/* All coordinates are paper units. Simulation and hint strokes share this solver. */
'use strict';
const Shelter = (() => {
  const dt = 1 / 120, G = 750, R = 6, duration = 4, W = 540, H = 500;
  const clamp = (x,a,b) => Math.max(a,Math.min(b,x));
  const distance = (a,b) => Math.hypot(b.x-a.x,b.y-a.y);
  function nearest(p,a,b) {
    const dx=b.x-a.x, dy=b.y-a.y;
    const k=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);
    const x=a.x+k*dx, y=a.y+k*dy;
    return {x,y,d2:(p.x-x)**2+(p.y-y)**2};
  }
  function nearLine(p,pts) {
    let best={d2:Infinity};
    for(let i=1;i<pts.length;i++) {
      const q=nearest(p,pts[i-1],pts[i]);
      if(q.d2<best.d2) best=q;
    }
    return best;
  }
  const length=pts=>pts.reduce((n,p,i)=>i?n+distance(pts[i-1],p):0,0);
  function makeLevel({dogs,wood=[],bees=[],rocks=[],water=[],pins=[],cap,goal,tip,path}) {
    return {
      dogs:dogs.map(([x,y])=>({x,y})),
      zones:dogs.flatMap(([x,y])=>[{x,y:y-63,r:36},{x,y:y-28,r:27}]),
      beams:wood.map(([x,y,u,v=y])=>({a:{x,y:y+14},b:{x:u,y:v+14},r:14})),
      hives:bees.map(([x,y,n=5])=>({x,y,n})),
      jets:water.map(([x,y,vx,vy=0])=>({x,y,vx,vy})),
      stones:rocks.map(([x,y,vx=0,r=29,delay=0])=>({x,y,vx,r,delay})),
      pins:pins.map(([x,y])=>({x,y})),cap,goal,tip,
      path:path.map(([x,y])=>({x,y}))
    };
  }
  function blocked(p,l) {
    if(l.zones.some(z=>distance(p,z)<z.r+R)) return 'dog';
    if(l.beams.some(b=>nearest(p,b.a,b.b).d2<(b.r+R-.1)**2)) return 'wood';
    if(l.stones.some(z=>distance(p,z)<z.r+R) ||
       l.hives.some(z=>distance(p,z)<35) || l.jets.some(z=>distance(p,z)<20)) return 'source';
    return '';
  }
  // The stroke has uniform linear density. One rivet changes the axis of
  // rotation (parallel axis theorem), two separate rivets remove all DOFs.
  function attached(l,pts) {
    return l.pins.filter(pin=>nearLine(pin,pts).d2<=18*18);
  }
  function rigid(l,pts) {
    let sx=0,sy=0,sum=0,inertia=0;
    const samples=[pts[0]];
    for(let i=1;i<pts.length;i++) {
      const a=pts[i-1],b=pts[i],d=distance(a,b),n=Math.ceil(d/7);
      sum+=d; sx+=d*(a.x+b.x)/2; sy+=d*(a.y+b.y)/2;
      for(let k=1;k<=n;k++) samples.push({x:a.x+(b.x-a.x)*k/n,y:a.y+(b.y-a.y)*k/n});
    }
    const pins=attached(l,pts),cx=sx/sum,cy=sy/sum;
    const {x,y}=pins[0]||{x:cx,y:cy};
    for(let i=1;i<pts.length;i++) {
      const a=pts[i-1],b=pts[i],d=distance(a,b);
      inertia+=d*(((a.x+b.x)/2-x)**2+((a.y+b.y)/2-y)**2+d*d/12+R*R/2);
    }
    const mass=clamp(sum/180,.65,3), inv=pins.length?0:1/mass, ii=pins.length>1?0:sum/(mass*inertia);
    const local=samples.map(p=>({x:p.x-x,y:p.y-y}));
    const b={x,y,pins,ii,inv,mass,vx:0,vy:0,w:0,angle:0,arm:cx-x,rise:cy-y,local,
      points:local.map(p=>({...p}))};
    transform(b);
    return b;
  }
  function transform(b) {
    const s=Math.sin(b.angle),c=Math.cos(b.angle);
    b.local.forEach((p,i)=>{
      b.points[i].x=b.x+c*p.x-s*p.y;
      b.points[i].y=b.y+s*p.x+c*p.y;
    });
  }
  // Normal points from the stroke toward the other object. Resolve both
  // linear and angular velocities at contact, then limit sliding friction.
  function contact(b,p,nx,ny,depth,other=null,bounce=0) {
    const rx=p.x-b.x,ry=p.y-b.y, lever=rx*ny-ry*nx;
    const inv=other?other.inv:0, k=inv+b.inv+lever*lever*b.ii;
    if(k<1e-9) return;
    const vx=(other?.vx||0)-b.vx+b.w*ry, vy=(other?.vy||0)-b.vy-b.w*rx;
    const j=Math.max(0,-(vx*nx+vy*ny)*(1+bounce)/k);
    const arm=rx*nx+ry*ny, friction=other?.kind==='water'?.015:other?.kind==='rock'?.065:.85;
    const f=clamp((vx*ny-vy*nx)/(inv+b.inv+arm*arm*b.ii||1),-j*friction,j*friction);
    const ix=j*nx-f*ny,iy=j*ny+f*nx;
    b.vx-=ix*b.inv; b.vy-=iy*b.inv; b.w-=(j*lever+f*arm)*b.ii;
    const push=Math.max(0,depth-.04)*(other?.96:.6)/k;
    b.x-=nx*push*b.inv; b.y-=ny*push*b.inv; b.angle-=lever*push*b.ii;
    if(other) {
      other.vx+=ix*inv; other.vy+=iy*inv;
      other.x+=nx*push*inv; other.y+=ny*push*inv;
    }
  }
  function fall(b,l) {
    if(!b.ii) return;
    if(b.inv) b.vy+=G*dt;
    else b.w+=G*b.mass*b.ii*(Math.cos(b.angle)*b.arm-Math.sin(b.angle)*b.rise)*dt;
    b.angle+=clamp(b.w,-6,6)*dt;
    b.w*=.993; b.x+=b.vx*dt; b.y+=b.vy*dt;
    transform(b);
    for(let pass=0;pass<4;pass++) {
      let hit=false;
      for(const beam of l.beams) {
        // Deepest point per half avoids multiplying impulses on long flat contacts.
        let left=null,right=null;
        for(const p of b.points) {
          const q=nearest(p,beam.a,beam.b);
          if(q.d2>=(beam.r+R)**2) continue;
          if(p.x<b.x) {if(!left||q.d2<left.d2) left={p,...q};}
          else if(!right||q.d2<right.d2) right={p,...q};
        }
        for(const q of [left,right]) if(q) {
          const d=Math.sqrt(q.d2)||.01;
          contact(b,q.p,(q.x-q.p.x)/d,(q.y-q.p.y)/d,beam.r+R-d);
          hit=true;
        }
      }
      if(!hit) break;
      transform(b);
    }
  }
  function world(level,pts) {
    const body=rigid(level,pts);
    const objects=level.stones.map(s=>({...s,vy:0,angle:0,inv:1/(.52*(s.r/29)**2),kind:'rock'}));
    return {level,body,objects,step:0,marks:[],result:null};
  }
  function emit(w) {
    const {step,level,objects}=w;
    level.hives.forEach(h=>{
      const id=(step-12)/38;
      if(Number.isInteger(id)&&id>=0&&id<h.n)
        objects.push({x:h.x,y:h.y,vx:0,vy:50,r:12,id,inv:70,kind:'bee',cool:0});
    });
    if(step%5===0 && step<398) level.jets.forEach(h=>{
      objects.push({x:h.x,y:h.y,vx:h.vx+8*Math.sin(step*7),vy:h.vy+12*Math.sin(step*.59),
        r:7,inv:160,kind:'water',life:220});
    });
  }
  // A shared, coarse distance field lets scouts find open ends and crawl
  // around ledges. In sealed areas they buzz directly against the barrier.
  const cols=47,rows=44, cell=12, idx=(x,y)=>clamp(Math.round(x/cell)+1,0,cols-1)+cols*clamp(Math.round(y/cell)+1,0,rows-1);
  function field(w) {
    const {level,body}=w, costs=new Int16Array(rows*cols),queue=[];
    function wall(a,b,r) {
      const x0=Math.max(0,Math.floor((Math.min(a.x,b.x)-r)/cell)+1),
        x1=Math.min(cols-1,Math.ceil((Math.max(a.x,b.x)+r)/cell)+1),
        y0=Math.max(0,Math.floor((Math.min(a.y,b.y)-r)/cell)+1),
        y1=Math.min(rows-1,Math.ceil((Math.max(a.y,b.y)+r)/cell)+1);
      for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++)
        if(nearest({x:(x-1)*cell,y:(y-1)*cell},a,b).d2<r*r) costs[x+y*cols]=-1;
    }
    for(const b of level.beams) wall(b.a,b.b,b.r+11);
    body.points.forEach((p,i,pts)=>{if(i)wall(pts[i-1],p,R+11);});
    for(const dog of level.dogs) {
      const i=idx(dog.x,dog.y-50); costs[i]=1; queue.push(i);
    }
    for(let n=0;n<queue.length;n++) {
      const i=queue[n];
      for(const j of [i-1,i+1,i+cols,i-cols,i-1-cols,i+1-cols,i-1+cols,i+1+cols]) {
        if(costs[j]===0&&Math.abs(j%cols-i%cols)<=1) {costs[j]=costs[i]+1;queue.push(j);}
      }
    }
    w.field=costs;
  }
  function steer(w,o) {
    if(o.cool-->0) return;
    let i=idx(o.x,o.y),x,y;
    for(let n=0;n<4;n++) {
      let best=Infinity, next=i;
      for(const j of [i-1,i+1,i+cols,i-cols,i-1-cols,i+1-cols,i-1+cols,i+1+cols]) {
        const cost=w.field[j];
        if(cost>0&&Math.abs(j%cols-i%cols)<=1&&cost<best) {best=cost;next=j;}
      }
      if(next===i || (w.field[i]>0&&best>=w.field[i])) break;
      i=next; x=(i%cols-1)*cell; y=(Math.floor(i/cols)-1)*cell;
    }
    if(x===undefined) {
      const dog=w.level.dogs.reduce((a,b)=>distance(a,o)<distance(b,o)?a:b);
      x=dog.x; y=dog.y-55;
    }
    const angle=Math.atan2(y-o.y,x-o.x)+Math.sin(w.step*.064+o.id*6.8)*.32;
    o.vx+=(Math.cos(angle)*213-o.vx)*.125;
    o.vy+=(Math.sin(angle)*213-o.vy)*.125;
  }
  function impact(w,o,nx,ny) {
    if(o.kind==='bee') {
      o.cool=10; o.vx=nx*155+ny*90*(o.id%2?1:-1);o.vy=ny*155-nx*90*(o.id%2?1:-1);
    }
    if(w.step-(o.last??-100)>16 && w.marks.length<15) {
      w.marks.push({x:o.x-o.r*nx,y:o.y-o.r*ny,kind:o.kind,t:w.step});
    }
    o.last=w.step;
  }
  function move(w,o) {
    const {body,level}=w;
    if(o.kind==='bee') steer(w,o);
    else o.vy+=G*dt;
    o.x+=o.vx*dt; o.y+=o.vy*dt;
    if(o.kind==='rock') o.angle+=o.vx*dt/o.r;
    for(const b of level.beams) {
      const q=nearest(o,b.a,b.b),d=Math.sqrt(q.d2)||.01;
      if(d>=o.r+b.r) continue;
      const nx=(o.x-q.x)/d,ny=(o.y-q.y)/d;
      o.x=q.x+nx*(o.r+b.r);o.y=q.y+ny*(o.r+b.r);
      const vn=Math.min(0,nx*o.vx+ny*o.vy);
      o.vx-=nx*vn*1.15;o.vy-=ny*vn*1.15;
      if(o.kind==='water') o.life=Math.min(o.life,35);
      if(vn<-75) impact(w,o,nx,ny);
    }
    const q=nearLine(o,body.points),d=Math.sqrt(q.d2)||.01;
    if(d<o.r+R) {
      const nx=(o.x-q.x)/d,ny=(o.y-q.y)/d;
      const vn=nx*o.vx+ny*o.vy;
      contact(body,q,nx,ny,o.r+R-d,o,o.kind==='rock'?.19:.1);
      if(vn<-65||o.kind==='bee') impact(w,o,nx,ny);
      if(o.kind==='water') o.life=Math.min(o.life,58);
    }
    for(const z of level.zones)
      if(distance(o,z)<o.r+z.r-1) return {kind:o.kind,x:o.x,y:o.y};
  }
  function tick(w) {
    if(w.result) return;
    const {body,level}=w;
    emit(w);fall(body,level);
    if(level.hives.length&&w.step%24===0) field(w);
    for(const z of level.zones) {
      const p=nearLine(z,body.points);
      if(p.d2<(z.r+R-1)**2) {w.result={kind:'crush',x:p.x,y:p.y};return;}
    }
    for(const o of w.objects) {
      if(o.delay>w.step) continue;
      const hit=move(w,o);
      if(hit) {w.result=hit;return;}
      if(o.kind==='water') o.life--;
    }
    const rocks=w.objects.filter(o=>o.kind==='rock'&&o.delay<=w.step);
    for(let i=1;i<rocks.length;i++) for(const a of rocks.slice(0,i)) {
      const b=rocks[i], d=distance(a,b)||.01;
      if(d>=a.r+b.r) continue;
      const nx=(b.x-a.x)/d,ny=(b.y-a.y)/d,j=Math.max(0,(a.vx-b.vx)*nx+(a.vy-b.vy)*ny)*1.24/(a.inv+b.inv);
      const push=(a.r+b.r-d)/2;
      a.x-=nx*push;a.y-=ny*push;b.x+=nx*push;b.y+=ny*push;
      a.vx-=nx*j*a.inv;a.vy-=ny*j*a.inv;b.vx+=nx*j*b.inv;b.vy+=ny*j*b.inv;
    }
    w.objects=w.objects.filter(o=>o.y<H+65&&o.x>-80&&o.x<W+80&&o.life!==0);
    w.marks=w.marks.filter(m=>w.step-m.t<20);
    if(++w.step===duration*120) w.result={kind:'safe'};
  }
  return {W,H,R,dt,duration,clamp,distance,nearest,nearLine,length,makeLevel,blocked,attached,world,tick};
})();
