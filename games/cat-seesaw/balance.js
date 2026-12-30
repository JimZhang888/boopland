/* Fixed-step mechanics. x is distance along the plank from its midpoint.
   The cats brace on contact. A new arrival wedges neighbours aside, then
   all bodies on the plank are subject to the same incline and impulses. */
const Balance = (() => {
  'use strict';
  const dt = 1/120, rad = Math.PI/180, half = 270;
  const clamp = (x,a,b) => Math.max(a,Math.min(b,x));
  // Paw space, weight in tenths of kg, signed centre, centre height, grip in degrees.
  const cats = [
    [82,26,-4,38,17], [86,24,-9,27,16], [66,15,2,32,17],
    [109,36,13,24,14], [68,21,-3,50,15], [78,25,6,34,16],
    [100,32,-12,25,14], [89,38,5,42,16], [102,46,5,43,17]
  ].map(([w,m,offset,h,grip]) => ({w,m:m/10,offset,h,grip}));
  // Pivot, spring stiffness, initial riders [type, x], queue, traction modifier.
  const levels = [
    [0,2050,[[1,-125]],[0,2,4],2],
    [-40,2010,[[3,50]],[2,4,0,1],1],
    [44,2000,[[2,175],[1,-75]],[8,4,5],1],
    [0,1870,[[4,0]],[6,3,2,7],0],
    [-62,1870,[[7,-155]],[5,3,1,2,4],0],
    [52,1820,[[5,-48],[0,183]],[3,6,8],-1],
    [0,1710,[[8,52]],[8,6,0,3],-1],
    [35,1680,[[4,170],[5,-58]],[2,0,2,7,4],0],
    [-55,1640,[[6,16]],[8,1,2,5,4],-1],
    [66,1610,[[2,206],[3,4]],[1,7,0,4],-2],
    [-26,1540,[[4,-173],[2,150]],[7,6,2,8],-2],
    [15,1480,[[0,90]],[6,2,3,7,4],-3]
  ];
  function endless(seed,round) {
    let n = seed ^ Math.imul(round,0x9e3779b9);
    function rand(k) {
      n = (Math.imul(n,1664525)+1013904223) >>> 0;
      return Math.floor(n*k/4294967296);
    }
    const d = Math.min(10,round);
    const pivot = round ? (rand(2)?1:-1)*(rand(3)*8+3*d) : 0;
    const start = round ? rand(9) : 1;
    const pos = round ? pivot + (rand(2)?1:-1)*(45+rand(19)) : -125;
    const q = round ? [] : [0,2];
    let space = 524 - cats[start].w - q.reduce((s,i)=>s+cats[i].w,0);
    while (q.length < (round<2?3:round<4?4:5)) {
      const pool = cats.map((_,i)=>i).filter(i=>cats[i].w<=space);
      if (!pool.length) break;
      const id = pool[rand(pool.length)];
      q.push(id);
      space -= cats[id].w;
    }
    const cfg=[pivot,2100-54*d,[[start,pos]],q,2-Math.floor(d/2)];
    // Check a complete route at creation time. A tight layout may require
    // planning ahead. Re-centre, then shorten the queue if this search fails.
    while (!playable(cfg)) {
      if (cfg[0]!==0) {
        cfg[0]=0;
        cfg[2]=[[start,pos-pivot]];
      } else if(q.length>1) q.pop();
      else return levels[0];
    }
    return cfg;
  }
  const body = (id,x,dir=1) => ({id,x,dir,v:0,...cats[id]});
  const center = b => b.x+b.dir*b.offset;
  const limit = s => Math.min(...s.row.map(b=>b.grip))+s.grip;
  function rest(s,row=s.row) {
    let moment=0;
    for (const b of row) moment += b.m*(center(b)-s.pivot);
    return clamp(moment/s.k,-26*rad,26*rad);
  }
  function create([pivot,k,riders,q,grip]) {
    const s = {pivot,k,q:q.slice(),swap:null,grip,row:riders.map(args=>body(...args)).sort((a,b)=>a.x-b.x),
      moves:[],a:0,omega:0,phase:'aim',time:0,peak:0,combo:0,points:0};
    s.a=rest(s);
    return s;
  }
  // Contact follows the order on the rail. Existing cats are only moved
  // as far as required to clear the arriving cat's shoulders.
  function swap(s,slot){
    const n=s.moves.length;
    if(s.phase!=='aim'||![1,2].includes(slot)||n+slot>=s.q.length||
      s.swap&&(s.swap[0]!==n||s.swap[1]!==slot))return false;
    [s.q[n],s.q[n+slot]]=[s.q[n+slot],s.q[n]];
    s.swap=s.swap?null:[n,slot];
    return true;
  }
  function plan(s,id,x,dir) {
    const b = body(id,clamp(x,-half+cats[id].w*.25,half-cats[id].w*.25),dir);
    const row = s.row.map(r=>({...r}));
    let i=0;
    while (i<row.length && row[i].x < b.x) i++;
    row.splice(i,0,b);
    for (const step of [-1,1]) {
      for (let j=i+step;row[j];j+=step) {
        const r=row[j], prev=row[j-step];
        const edge=prev.x+step*(r.w+prev.w)*.5;
        if ((r.x-edge)*step < 0) r.x=edge;
      }
    }
    const a=rest(s,row);
    const risk=row.some(r=>Math.abs(center(r)+r.h*Math.tan(a))>half ||
      Math.abs(a) > rad*(r.grip+s.grip-.7));
    return {row,i,b,a,risk};
  }
  function drop(s,x,dir) {
    if (s.phase!=='aim' || !Number.isFinite(x) || ![1,-1].includes(dir)) return;
    const p=plan(s,s.q[s.moves.length],x,dir);
    p.x0=p.b.x;
    s.contact=p;
    s.starts=s.row.map(b=>b.x);
    s.phase='drop';
    s.time=0;
    return true;
  }
  function lose(s,b) {
    s.phase='lost';
    s.fallen=b;
    s.time=0;
  }
  function tick(s) {
    if (s.phase==='drop') {
      s.time++;
      const p=s.contact;
      const f=clamp((s.time-22)/23,0,1);
      const mix=f*f*(3-2*f);
      for (let j=0;j<s.row.length;j++) {
        const dest=p.row[j+(j>=p.i?1:0)].x;
        const r=s.row[j];
        r.x=s.starts[j]+(dest-s.starts[j])*mix;
        if (Math.abs(center(r)+r.h*Math.tan(s.a))>half) return lose(s,r);
      }
      if (s.time<45) return;
      s.row=p.row;
      s.omega=clamp((center(p.b)-s.pivot)*p.b.m*.00165,-1,1);
      s.time=0;
      s.phase='rock';
    }
    if (s.phase!=='rock') return;
    s.time++;
    const row=s.row;
    // Torsion spring and damping, with inertia depending on load distribution.
    let inertia=1;
    for (const b of row) inertia+=b.m*((center(b)-s.pivot)/940)**2;
    const rate=12/Math.sqrt(inertia);
    s.omega+=dt*((rest(s)-s.a)*rate*rate-1.38*rate*s.omega);
    s.a=clamp(s.a+s.omega*dt,-28*rad,28*rad);
    const slope=Math.abs(s.a)/rad;
    for (const b of row) {
      let mu=b.grip+s.grip;
      // Touching cats share the weakest grip in their cluster.
      for (const dir of [-1,1]) {
        for (let i=row.indexOf(b)+dir;row[i];i+=dir) {
          const other=row[i],prev=row[i-dir];
          if (Math.abs(prev.x-other.x)>(prev.w+other.w)*.5+.04) break;
          mu=Math.min(mu,other.grip+s.grip);
        }
      }
      if (slope>mu || b.v!==0) {
        const acc=2100*(Math.sin(s.a)-Math.sign(b.v||s.a)*Math.sin((mu-3)*rad));
        const v=clamp((b.v+dt*acc)*.996,-320,320);
        // A slipping paw breaks static friction.
        b.v=slope>mu ? Math.sign(s.a)*Math.max(28,Math.abs(v)) :
          v*b.v<=0 || Math.abs(v)<2 ? 0 : v;
        b.x+=b.v*dt;
      }
    }
    // Perfectly inelastic contacts. Resolve clusters in both directions.
    for (let pass=0;pass<12;pass++) {
      let hit=false;
      for (let j=1;j<row.length;j++) {
        const i=pass%2 ? row.length-j : j;
        const l=row[i-1],r=row[i],gap=(l.w+r.w)*.5-(r.x-l.x);
        if (gap<=.0001) continue;
        hit=true;
        l.x-=gap*r.m/(l.m+r.m);
        r.x+=gap*l.m/(l.m+r.m);
        if (l.v>r.v) l.v=r.v=(l.m*l.v+r.m*r.v)/(l.m+r.m);
      }
      if (!hit) break;
    }
    for (const b of row) {
      if (Math.abs(center(b)+b.h*Math.tan(s.a))>half) return lose(s,b);
    }
    const target=rest(s);
    if (s.time>=68 && Math.abs(target-s.a)<.0016 && Math.abs(s.omega)<.022 &&
        Math.abs(target)<=limit(s)*rad && row.every(b=>!b.v)) {
      s.a=target;
      s.omega=0;
      for (const b of row) {
        if (Math.abs(center(b)+b.h*Math.tan(s.a))>half) return lose(s,b);
      }
      const b=s.contact.b;
      s.moves.push([s.contact.row[s.contact.i].id,s.contact.x0,b.dir]);
      s.peak=Math.max(s.peak,Math.abs(target)/rad);
      s.combo=Math.abs(target)<=3*rad ? s.combo+1 : 0;
      s.gain=10+5*Math.min(3,s.combo)+(Math.abs(b.x)>=205?5:0);
      s.points+=s.gain;
      s.time=0;
      s.phase=s.moves.length===s.q.length?'won':'aim';
    }
  }
  function preview(s,x,dir) {
    const sim={...s,row:s.row.map(b=>({...b})),moves:s.moves.slice()};
    drop(sim,x,dir);
    const p=sim.contact;
    const guide={...p,b:{...p.b},row:p.row.map(b=>({...b}))};
    while (sim.phase==='rock'||sim.phase==='drop') tick(sim);
    guide.risk=sim.phase==='lost';
    if (!guide.risk) guide.a=sim.a;
    return guide;
  }
  function playable(cfg) {
    const s=create(cfg);
    for (const id of s.q) {
      let pick, cost=Infinity;
      for (let x=-230;x<=230;x+=10) for (const dir of [-1,1]) {
        const p=plan(s,id,x,dir);
        if(p.risk)continue;
        const score=Math.abs(p.a)+Math.abs(x)*.00002;
        if(score<cost){cost=score;pick=p}
      }
      if(!pick)return false;
      drop(s,pick.b.x,pick.b.dir);
      while (s.phase==='drop'||s.phase==='rock')tick(s);
      if(s.phase==='lost')return false;
    }
    return s.phase==='won';
  }
  const stars=s=>s.phase!=='won'?0:Math.abs(s.a)>6*rad?1:
    (Math.abs(s.a)<=2*rad && s.peak<=10) ? 3:2;
  return {swap,dt,rad,half,cats,levels,clamp,create,endless,center,limit,rest,plan,drop,tick,preview,stars};
})();
if (typeof module!=='undefined') module.exports=Balance;
