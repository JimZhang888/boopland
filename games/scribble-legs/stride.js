// Distances in paper pixels. Screen coordinates, y points down.
(function (root) {
  'use strict';
  const HZ = 120, M = 48, TAU = 2 * Math.PI, FINISH = 80 * M, LIMIT = 45 * HZ;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const presets = [
    Array.from({length: 49}, (_, i) => [35 * Math.sin(TAU*i/48), 35 * Math.cos(TAU*i/48)]),
    [[0, -57], [51, 29], [-51, 29], [0, -57]],
    [[0, 0], [0, 78]],
    [[0, 0], [-6, 42], [-6, 59], [-3, 65], [5, 68], [20, 68], [28, 64], [32, 56], [32, 47]]
  ];
  function bounds(p) {
    let l = Infinity, r = -Infinity, t = Infinity, b = -Infinity;
    for (const [x,y] of p) {
      l = Math.min(l,x); r = Math.max(r,x); t = Math.min(t,y); b = Math.max(b,y);
    }
    return {x:(l+r)/2, y:(t+b)/2, w:r-l, h:b-t};
  }
  // Equal arc-length sampling bounds collision work, including knots, loops and retraced lines.
  function sample(p, step, limit) {
    let length = 0;
    const ends = p.map((a,i) => length += i ? dist(p[i-1],a) : 0);
    if (!length) return [p[0]];
    const n = clamp(Math.ceil(length / step), 1, limit), out = [p[0]];
    for (let i=1, j=1; i<n; i++) {
      const s = length*i/n;
      while (ends[j] < s) j++;
      const f = (s-ends[j-1])/(ends[j]-ends[j-1]);
      out.push(p[j].map((v,k) => v*f + p[j-1][k]*(1-f)));
    }
    out.push(p[p.length-1]);
    return out;
  }
  function stroke(raw) {
    let p = raw.filter(a => Array.isArray(a) && a.length===2 && a.every(v => Number.isFinite(v) && Math.abs(v)<1e6));
    if (!p.length) p = [[0,0]];
    const box = bounds(p), span = Math.hypot(box.w, box.h);
    if (span<5) p = [[0,0],[0,16]];
    const loop = span>=5 && dist(p[0],p[p.length-1]) < span*.2;
    let [cx,cy] = p[0];
    if (loop) {
      const ring = sample(p.concat([p[0]]), 2, 120);
      cx = cy = 0;
      for (const [x,y] of ring) {cx += x/ring.length; cy += y/ring.length;}
    }
    let reach = 0;
    for(const [x,y] of p) reach = Math.max(reach,Math.hypot(x-cx,y-cy));
    const scale = clamp(reach,15,80) / reach;
    p = p.map(([x,y]) => [(x-cx)*scale,(y-cy)*scale]);
    if (loop) p.push(p[0]);
    if (p.length > 121) {
      const trace=sample(p,1,120);
      // Repeated out-and-back strokes can alias every sample onto the same dot.
      p=trace.some(v=>Math.hypot(...v)>4.1) ? trace : sample(p,1,119);
    }
    const ink={loop,p:p.map(a=>a.map(v=>Math.round(v*10)/10))};
    return build(validInk(ink)?ink:{loop:false,p:[[0,0],[0,16]]});
  }
  function validPath(p) {
    return Array.isArray(p) && p.length>=2 && p.length<=121 &&
      p.every(a => Array.isArray(a) && a.length===2 && a.every(Number.isFinite) && Math.hypot(...a)<81) &&
      p.some(a => Math.hypot(...a)>4);
  }
  function validInk(d) {
    return d && typeof d.loop==='boolean' && validPath(d.p) &&
      (d.mate===undefined || (!d.loop && validPath(d.mate)));
  }
  // A second open stroke replaces just the near leg. The other keeps its
  // original geometry and runs half a turn behind on the same axle.
  function pair(first,second) {
    if(!first || !second || first.data.loop || second.data.loop) return null;
    return build({loop:false,p:second.data.p,mate:first.data.p});
  }
  function build(data) {
    if(data.mate){
      const near=build({loop:false,p:data.p}), far=build({loop:false,p:data.mate});
      const rear=far.cloud.slice(far.cloud.length/2);
      const cloud=near.cloud.slice(0,near.cloud.length/2).concat(rear);
      return {data,cloud,radius:Math.max(near.radius,far.radius),
        angle:near.radius>=far.radius?near.angle:far.angle+Math.PI,drag:(near.drag+far.drag)/2};
    }
    const points = sample(data.p, 3, 180);
    let radius = 0, angle = 0, perimeter = 0;
    for (let i=0;i<points.length;i++) {
      const [x,y] = points[i], d = Math.hypot(x,y);
      if (i) perimeter += dist(points[i],points[i-1]);
      if (d>radius) {radius=d; angle=Math.atan2(x,y);}
    }
    // A loose end is pinned at the first touch, with an opposing leg on the far side.
    // Closed paths turn as a single wheel about their centre of mass.
    if(!radius) return build({loop:false,p:[[0,0],[0,16]]});
    const cloud = data.loop ? points : points.concat(points.map(([x,y])=>[-x,-y]));
    return {data, cloud, angle, radius, drag:Math.min(.46, Math.max(0,perimeter/(radius*TAU)-1)*.26)};
  }
  const legs=presets.map(stroke);
  // Repeatable courses make changes of stroke comparable. Heights are absolute.
  const road=[];
  let end=0;
  function land(type, width, height=0) {
    road.push({type,a:end,b:end+width,h:height}); end+=width;
  }
  land('grass',420); land('step',98,-25); land('step',118,-48); land('grass',230);
  land('mud',342); land('grass',222); land('gap',117); land('grass',296);
  land('ice',375); land('step',120,-38); land('grass',245);
  land('tunnel',270); land('grass',255); land('step',108,-78); land('step',116,-103);
  land('ice',220); land('grass',360);
  land('gap',145); land('grass',230); land('mud',326); land('step',136,-48); land('grass',270);
  land('tunnel',330); land('ice',376); land('gap',154); land('grass',230);
  land('step',130,-65); land('step',130,-98); land('grass',250); land('mud',300); land('grass',220);
  const length=end, ROOF = 95, CLEAR = ROOF-53;
  function at(x) {
    const cycle=Math.floor(x/length), local=x-cycle*length;
    let l=0, r=road.length-1;
    while(l<r) {
      const m=(l+r)>>1;
      if(road[m].b<=local) l=m+1;
      else r=m;
    }
    const t=road[l];
    return {a:t.a+cycle*length,b:t.b+cycle*length,h:t.h,type:t.type};
  }
  function sections(a,b) {
    const out = [];
    for(let x=a; x<=b;) {
      const part=at(x);
      out.push(part); x=part.b;
    }
    return out;
  }
  function star(i) {
    const j=i%3, group=Math.floor(i/3);
    const x=121+group*436+j*78, s=at(x);
    const high=group%3===1 && s.type!=='tunnel';
    return {x, y:s.h-(s.type==='tunnel'?45:(high?98:62)+(j===1?20:0))};
  }
  function start() {
    return {x:0,y:-7,v:0,vy:0,angle:0,leg:null,t:0,stars:0,nextStar:0,boost:0,
      safe:0,falls:0,stuck:0,contact:null,lastX:0,stop:'',event:''};
  }
  function equip(s,leg) {
    s.angle = leg.angle;
    s.leg=leg;
    s.stuck=0; s.stop='';
    const floor=at(s.x);
    if(floor.type!=='gap' && s.y>=floor.h-leg.radius-3) {
      s.y=floor.h-leg.radius-3;
      s.vy=Math.min(0,s.vy);
    }
    if(floor.type==='tunnel') s.y=Math.max(-CLEAR,s.y);
    s.contact=null;
  }
  function step(s) {
    s.event='';
    const leg=s.leg;
    if(!leg) return;
    s.t++;
    s.land=Math.max(0,(s.land||0)-1);
    if(s.boost>0) s.boost--;
    const here=at(s.x), around=sections(s.x-82,s.x+82);
    const mud=here.type==='mud', ice=here.type==='ice', roof=here.type==='tunnel';
    const squeeze=roof && leg.radius>CLEAR;
    // Rotate each sampled point. At the support point the horizontal velocity
    // relative to the axle is -omega * depth. A rising toe also lifts the body.
    let omega=(5.75 - leg.radius*.015)*(s.boost?1.32:1)*(1-leg.drag);
    if(mud) omega*=.72;
    if(squeeze) omega*=.35;
    s.angle=(s.angle+omega/HZ)%TAU;
    const c=Math.cos(s.angle), z=Math.sin(s.angle);
    const compression=roof ? Math.min(1,(CLEAR-3)/leg.radius) : 1;
    let bottom=Infinity, depth=0, front=0, wide=0;
    for(const [u,v] of leg.cloud) {
      const dx=u*c-v*z, dy=(u*z+v*c)*compression;
      if(dy<-leg.radius*.65) continue;
      let t=around[0];
      for(let k=1;k<around.length && s.x+dx>=t.b;k++) t=around[k];
      if(t.type==='gap') continue;
      // A point below a vertical riser cannot get a purchase through the wall.
      const y=t.h-dy-3;
      if(y<s.y-9 && (t.h<here.h || (here.type==='gap' && t.a>s.x))) continue;
      if(y<bottom) {bottom=y;depth=dy;front=dx;}
    }
    if(here.type!=='gap') bottom=Math.min(bottom,here.h-7);
    if(mud) {
      for(const [u,v] of leg.cloud) if(u*z+v*c>=depth-7) wide++;
      bottom+=Math.max(1,12-Math.min(wide,15)*.68);
    }
    if(roof) bottom=Math.max(bottom,-CLEAR);
    s.vy=Math.min(530,s.vy+1510/HZ);
    s.y+=s.vy/HZ;
    s.contact=null;
    if(s.y>=bottom-.6) {
      if(s.vy>173) s.land=9;
      const lift=clamp(omega*front,-160,220);
      s.y=bottom; s.vy=-Math.max(0,lift*.86);
      s.contact={x:s.x+front,y:s.y+depth+3};
      const purchase=mud ? clamp((depth+wide*2)/70,.24,1) : 1;
      const drive=omega*Math.max(6,depth)*purchase;
      s.v+=(drive-s.v)*(ice ? .014 : mud ? .19 : .14);
    } else s.v*=.999;
    if(roof && s.y<-CLEAR) {s.y=-CLEAR;s.vy=Math.max(0,s.vy);}
    let x=s.x+s.v/HZ;
    s.stop='';
    // Stop the belly at a wall until a rotating toe lands on top.
    for(const b of around) {
      if(b.a<=s.x || b.a>x+21 || b.type==='gap') continue;
      const low=b.type==='tunnel' && (leg.radius>CLEAR-3 || s.y<-CLEAR-2);
      if(low || s.y>b.h-4) {
        x=Math.max(s.x,b.a-21); s.v=0;
        s.stop=low?'tunnel':here.type==='gap'?'gap':'step';
      }
    }
    s.x=x;
    if(here.type!=='gap' && here.b-x>100 && x-here.a>25 && s.y<=0) s.safe=x;
    if(s.y>75) {
      // Carry horizontal momentum back to the run-up, especially on ice.
      s.x=s.safe; s.y=at(s.x).h-leg.radius-3; s.vy=0;
      s.stuck=0;s.lastX=s.x; s.boost=0;s.falls++;s.event='fall';s.contact=null;
    }
    if(s.x>s.lastX+6) {s.lastX=s.x; s.stuck=0;} else s.stuck++;
    const prize=star(s.nextStar);
    if(Math.abs(s.x-prize.x)<30 && Math.abs(s.y-20-prize.y)<37) {
      s.stars++; s.nextStar++; s.event='star';
      if(s.stars%3===0) {s.boost=Math.round(1.35*HZ); s.event='boost';}
    } else if (s.x>prize.x+30) s.nextStar++;
  }
  const api={HZ,M,FINISH,LIMIT,ROOF,CLEAR,TAU,clamp,at,star,sections,bounds,stroke,sample,legs,build,pair,validInk,start,equip,step};
  if(typeof module==='object') module.exports=api; else root.Stride=api;
})(globalThis);

