/* All distances, including the automatic closing chord, are in tide-pool units.
   Portrait view rotates the coordinates, never the length budget. */
(() => {
  'use strict';
  const W = 620, H = 480, TAU = Math.PI * 2;
  const {cos, sin, hypot, max, min, abs} = Math;
  const formations = {
    bay: [[-86,-45],[18,-59],[-47,50],[67,34],[187,-141],[-180,130]],
    split: [[-115,2],[4,-4],[-64,-84],[68,-81],[-68,86],[67,82],[174,77]],
    pairs: [[-111,-67],[-35,-49],[84,-89],[140,-30],[-26,48],[-86,94],[136,120],[197,78]],
    crescent: [[-100,-94],[-132,1],[-92,95],[0,116],[66,55],[40,-94],[146,-90]],
    stream: [[-152,42],[-77,-17],[6,-78],[50,36],[-37,86],[139,-27],[159,92],[-183,-99]],
    wheel: [[-40,-105],[-122,-50],[-110,42],[-33,107],[62,100],[123,20],[100,-70],[12,-10]],
    braid: [[-136,-79],[-127,54],[-39,-20],[38,-86],[51,52],[133,-11],[135,114],[-42,110]],
    flare: [[-8,-124],[107,-83],[130,36],[39,96],[-51,110],[-127,25],[-95,-64],[4,-3],[205,106]]
  };

  // The first school teaches one cast. The next three groups introduce
  // current, weighted catches and the more valuable nocturnal fish.
  const levels = [
    // fish required, line, crabs, formations, roster (points), drift
    [4,910,1,'bay','',.55],
    [5,895,1,'split','',.72],
    [5,862,2,'pairs','',.8],
    [5,912,2,'crescent','',.72],
    [4,765,2,'split stream','',.86],
    [7,885,2,'stream','12121121',.9],
    [8,859,2,'pairs','21122121',.92],
    [8,849,2,'braid','12121211',1],
    [8,810,3,'wheel','21122111',.85],
    [7,794,2,'stream pairs','21211121',1],
    [10,860,2,'flare','132111312',.88],
    [10,815,3,'braid','12131132',1],
    [11,845,2,'pairs','31212131',1.07],
    [10,808,3,'crescent','2311132',1],
    [9,792,3,'wheel flare','121311321',.98],
    [6,814,3,'braid','',1.1],
    [10,822,3,'stream crescent','32121131',1.12],
    [11,775,3,'flare wheel','132132111',1.14],
    [5,764,3,'pairs split braid','',1.1],
    [11,774,3,'braid flare wheel','312131221',1.18]
  ].map(([goal,line,crabs,stages,roster,speed],id) => ({
    id, goal, line, crabs, stages: stages.split(' '), roster, speed
  }));

  function daily(day) {
    const names = ['pairs','stream','wheel','braid','flare'];
    let seed = Number(day) % 65521;
    seed = (seed * 16807) % 65521;
    return {id:levels.length, goal:5, line:842, crabs:2, stages:[names[seed%names.length]],
      roster:'', speed:1, seed};
  }
  const baitCost=90;
  function positions(level, wave, seed, time, bait) {
    const name = level.stages[wave], shape = formations[name];
    const shift = seed + wave * 43 + level.id * 5;
    const t = time * level.speed + (level.id === 0 ? 0 : (shift % 73) * .127);
    const mirror = shift & 1 ? -1 : 1, flip = shift & 2 ? -1 : 1;
    const pulse = sin(t*.97);
    const scale = level.id === 0 ? 1.04 + .1*pulse : 1.06 + .21*pulse;
    const turn = name === 'wheel' ? t*.49 : name === 'flare' ? -.33*t : .16*sin(t);
    const cx = 310 + (level.id === 0 ? -36 : 60*sin(t*.76));
    const cy = 240 + (name==='stream' ? 62 : 41)*cos(t*.85);
    const school = shape.map(([a,b],i) => {
      const pair = name === 'pairs';
      const group = pair ? i >> 1 : i;
      const kind = Number(level.roster[i] || 1);
      let x = a * scale, y = b * scale;
      if (name === 'braid' || name === 'split') {
        x += (i%2 ? 1 : -1) * (name==='braid' ? 100 : 60) * cos(t*1.18);
        y += 25*sin(t*1.5 + i);
      } else if (name === 'stream') {
        x += 70*sin(t*1.23 + b*.018);
        y += 39*cos(t*1.4 + a*.018);
      } else if (pair) {
        x += 47*sin(t*1.4 + group*2.3);
        y += 37*cos(t*1.37 + group*2.3);
      } else if (name === 'flare') {
        x *= 1 + .26*sin(1.7*t+i%2);
        y *= 1 + .26*sin(1.7*t+i%2);
      }
      const beat = t*(kind===3 ? 2.7 : 1.73)+group*1.8;
      x += (kind===3 ? 26 : 15)*cos(beat);
      y += 14*sin(beat+.3);
      return {x:cx + (x*cos(turn)-y*sin(turn))*mirror,
        y:cy + (y*cos(turn)+x*sin(turn))*flip,
        kind, small:pair && i%2===1, id:i};
    });
    for (let i=0; i<level.crabs; ++i) {
      let x, y;
      if (i===0) {
        if (level.id===0) {
          x = 165+28*cos(t); y = 36+45*sin(t);
        } else if (name==='crescent') {
          x = -16+22*cos(t*1.45) + 164*max(0,cos(t*1.04)); y = 17*sin(t*1.7);
        } else {
          x = (level.id===1 ? 172 : 118)*cos(t*1.12);
          y = 51*sin(t*1.87) + (level.id===1 ? 40 : 0);
        }
      } else if (i===1) {
        x = -154+76*sin(t*.83); y = -123*cos(t*1.09);
      } else {
        x = 93+92*sin(t*1.5); y = -100+93*cos(t*1.3);
      }
      school.push({kind:0, id:shape.length+i, x:cx+mirror*x, y:cy+flip*y});
    }
    // The first few seconds draw fish in. Crabs pick up the scent later.
    // Movement depends only on simulation time so a restored cast lines up.
    if(bait){
      for(const a of school){
        const dt=time-bait.at-(a.kind?0:2.4);
        if(dt<=0)continue;
        const d=distance(a,bait);
        const pull=min(1,dt/1.15)*(a.kind?.65:.76)*min(1,max(0,(350-d)/170));
        a.x+=(bait.x-a.x)*pull;a.y+=(bait.y-a.y)*pull;
      }
    }
    // Resolve overlaps from analytical positions every frame. No accumulating
    // velocity, hidden-tab drift, or two centres hidden under a single sprite.
    for (let pass=0; pass<8; ++pass) {
      for (let i=0; i<school.length; ++i) {
        const a=school[i];
        for (let j=0; j<i; ++j) {
          const b=school[j], dx=a.x-b.x, dy=a.y-b.y;
          const gap=78-(a.small?10:0)-(b.small?10:0);
          if (dx*dx+dy*dy>=gap*gap) continue;
          const dist=hypot(dx,dy) || .00001;
          const f=(gap-dist)*.5/dist;
          a.x+=dx*f; b.x-=dx*f;
          a.y+=dy*f; b.y-=dy*f;
        }
      }
      for (const a of school) {
        a.x=max(49,min(W-49,a.x)); a.y=max(49,min(H-49,a.y));
      }
    }
    return school;
  }

  const distance = (a,b) => hypot(a.x-b.x,a.y-b.y);
  const cross = (a,b,c) => (b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
  const epsilon = 1e-6;
  function onEdge(a,b,p) {
    return abs(cross(a,b,p)) < epsilon &&
      p.x >= min(a.x,b.x)-epsilon && p.x <= max(a.x,b.x)+epsilon &&
      p.y >= min(a.y,b.y)-epsilon && p.y <= max(a.y,b.y)+epsilon;
  }
  function inside(poly,p) {
    let hit=false;
    for (let i=0,j=poly.length-1; i<poly.length; j=i++) {
      const a=poly[j], b=poly[i];
      if (onEdge(a,b,p)) return true;
      if ((a.y>p.y)!==(b.y>p.y) && p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x) hit=!hit;
    }
    return hit;
  }
  function crossing(poly) {
    const n=poly.length;
    for (let i=0; i<n; ++i) {
      const a=poly[i], b=poly[(i+1)%n], prev=poly[(i+n-1)%n];
      if (onEdge(prev,a,b) || onEdge(a,b,prev)) return a;
      for (let j=i+2; j<n; ++j) {
        if (i===0 && j===n-1) continue;
        const c=poly[j], d=poly[(j+1)%n];
        if (max(a.x,b.x)<min(c.x,d.x) || max(c.x,d.x)<min(a.x,b.x) ||
            max(a.y,b.y)<min(c.y,d.y) || max(c.y,d.y)<min(a.y,b.y)) continue;
        const u=cross(a,b,c), v=cross(a,b,d);
        if (u*v<=0 && cross(c,d,a)*cross(c,d,b)<=0) {
          const f=u===v ? 0 : u/(u-v);
          return {x:c.x+(d.x-c.x)*f, y:c.y+(d.y-c.y)*f};
        }
      }
    }
    return null;
  }
  function net(points,limit,out=false,bait=null) {
    const poly=points.slice();
    while (poly.length>=4 && distance(poly[0],poly[poly.length-1])<14) poly.pop();
    let perimeter=bait?baitCost:0, area=0;
    for (let i=0; i<poly.length; ++i) {
      const a=poly[i], b=poly[(i+1)%poly.length];
      perimeter+=distance(a,b);
      area+=a.x*b.y-a.y*b.x;
    }
    const length=Math.ceil(perimeter-1e-7);
    const knot=length<=limit && poly.length>=4 ? crossing(poly) : null;
    const issue = out ? 'outside' : length>limit ? 'long' : knot ? 'cross' :
      poly.length<3 || length<85 || abs(area)<850 ? 'tiny' : '';
    return {poly,length,knot,issue};
  }
  function inspect(level,shape,school) {
    const caught=[], crabs=[];
    let total=0;
    if (!shape.issue) for (const a of school) {
      if (!inside(shape.poly,a)) continue;
      if (a.kind===0) crabs.push(a.id);
      else {
        caught.push(a.id);
        total+=level.roster ? a.kind : 1;
      }
    }
    const issue=shape.issue || (crabs.length ? 'danger' : total<level.goal ? 'short' : '');
    return {...shape,caught,crabs,total,issue,score:issue ? 0 : total*100+Math.floor((level.line-shape.length)/5)};
  }
  const api={W,H,TAU,baitCost,levels,daily,positions,inside,distance,net,inspect};
  if (typeof module!=='undefined') module.exports=api;
  else window.Shoal=api;
})();