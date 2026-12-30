'use strict';
// Board units; the same sampled curves drive preview, play and reachability checks.
const Orchard = (() => {
  const W=480,H=568,BASE=487,N=120;
  const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
  const types=[
    {arc:69,speed:1.6,r:14,bonus:1},
    {arc:114,speed:1.88,r:17,bonus:1},
    {arc:26,speed:1.22,r:11,bonus:1.5}
  ];
  function rng(seed) {
    let state = seed>>>0;
    return ()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
  }
  function distance(p,a,b) {
    const dx=b.x-a.x,dy=b.y-a.y;
    const f=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);
    return Math.hypot(p.x-a.x-f*dx,p.y-a.y-f*dy);
  }
  function point(x,y){return {x,y}}
  function start(x=240){return point(x,BASE)}
  function outbound(shot,logs) {
    const from=shot.from??240, out=[start(from)], gear=types[shot.type];
    const d=shot.bend*gear.arc*Math.min(1,(BASE-shot.y)/190);
    let old=out[0],xx=1,xy=0,yx=0,yy=1;
    for(let i=1;i<=N;i++) {
      const t=i/N, last=out[i-1], straight=point(from+(shot.x-from)*t-d*Math.sin(Math.PI*t),BASE-(BASE-shot.y)*Math.sin(t*Math.PI/2));
      const sx=straight.x-old.x,sy=straight.y-old.y;
      old=straight;
      let dx=xx*sx+xy*sy,dy=yx*sx+yy*sy;
      let p=point(last.x+dx,last.y+dy);
      function reflect(nx,ny) {
        const a=nx*xx+ny*yx,b=nx*xy+ny*yy;
        xx-=2*nx*a; yx-=2*ny*a; xy-=2*nx*b; yy-=2*ny*b;
        const dot=dx*nx+dy*ny; dx-=2*dot*nx; dy-=2*dot*ny;
      }
      for(const log of logs){
        const ex=last.x-log.x,ey=last.y-log.y, len=Math.hypot(ex,ey);
        if(distance(log,last,p)<=log.r+gear.r && dx*ex+dy*ey<0){
          // Find exact entry on the swept segment before reflecting the unused travel.
          const a=dx*dx+dy*dy,b=ex*dx+ey*dy,c=len*len-(log.r+gear.r)**2;
          const u=clamp((-b-Math.sqrt(Math.max(0,b*b-a*c)))/a,0,1);
          const q=point(last.x+dx*u,last.y+dy*u),rx=q.x-log.x,ry=q.y-log.y,norm=Math.hypot(rx,ry);
          reflect(rx/norm,ry/norm);
          p={x:q.x+dx*(1-u),y:q.y+dy*(1-u),bounce:true};
        }
      }
      if(p.x<20||p.x>460){reflect(1,0);p.x=p.x<20?40-p.x:920-p.x}
      if(p.y<20||p.y>BASE){reflect(0,1);p.y=p.y<20?40-p.y:2*BASE-p.y}
      out.push(p);
    }
    return out;
  }
  function back(shot,tip,i,fox=240) {
    const t=i/N, k=Math.min(1,(BASE-tip.y)/190);
    let x=tip.x+(fox-tip.x)*t+types[shot.type].arc*shot.bend*Math.sin(Math.PI*t)*k;
    if(x<20||x>460)x=x<20?40-x:920-x;
    return point(x,BASE-(BASE-tip.y)*Math.cos(t*Math.PI/2));
  }
  function recall(f){
    if(!f||f.i>=N)return false;
    // Start the normal return at this exact sample. Do not sweep the skipped arc.
    f.tip=f.p;
    f.i=N;f.elapsed=types[f.shot.type].speed/2;f.target=null;
    return true;
  }
  function path(shot,logs,fox=shot.catch??240) {
    const out=outbound(shot,logs),tip=out[N];
    for(let i=1;i<=N;i++) out.push(back(shot,tip,i,fox));
    return out;
  }
  function make(level,seed=0) {
    const r=rng(level*99377+seed*3907+45),chapter=Math.floor((level-1)/8);
    const par=level<=3?1:level<=13?2:level<=31?3:4;
    const logs=[],bees=[],fruit=[],guide=[],traces=[];
    function free(p,radius) {
      return [...logs,...bees,...fruit].every(o=>Math.hypot(p.x-o.x,p.y-o.y)>o.r+radius+13);
    }
    const pick=(a,b)=>a+(b-a)*r();
    if(level>=5) {
      logs.push({...point(pick(142,338),pick(222,333)),r:28});
      if(level>=22) logs.push({...point(level%2?78:402,pick(140,248)),r:26});
      if(level>=39) logs.push({...point(level%2?383:97,pick(332,365)),r:23});
    }
    for(let k=0;k<par;k++) {
      let choice,trace,dots=[];
      // Seed each layout from playable gestures. Prefer one genuine bank or lateral catch.
      for(let attempt=0;attempt<48;attempt++) {
        const x=level===1?244:pick(54,426), y=level===1?103:pick(53,level===2?115:209);
        const bend=level===1?1:r()>.5?-1:1;
        const type=chapter<1?0:Math.floor(pick(0,Math.min(3,chapter+1)));
        const shot={x,y,bend,type,catch:level<4?240:Math.round(pick(56,424))};
        const points=path(shot,logs);
        if (k===0&&logs.length&&level%2&&attempt<18&&(!points.some(p=>p.bounce)||points[N].y>330))continue;
        const sample=level===1?[39,78,120,162,201]:[120,pick(154,188),pick(28,61),pick(80,111),pick(195,215),pick(61,84),pick(125,154)];
        const group=[];
        const cap=level===1?5:3+Number((level+k)%3===0)+Number(chapter>2&&k===0);
        for(let j of sample){
          const p=points[Math.floor(j)];
          if(p.y<49||p.y>417||p.x<38||p.x>442||!free(p,21)||group.some(o=>Math.hypot(o.x-p.x,o.y-p.y)<62))continue;
          group.push({x:p.x,y:p.y,r:19,kind:level===1?[0,1,0,2,1][group.length]:Math.floor(pick(0,3)),route:k});
          if(group.length>=cap)break;
        }
        if(group.length>dots.length){choice=shot;trace=points;dots=group}
        if(dots.length>=cap)break;
      }
      if(dots.length){fruit.push(...dots); traces.push(trace);guide.push(choice)}
    }
    const nBees=level<9?0:1+Math.floor((level-9)/10);
    for(let i=0;i<350&&bees.length<nBees;i++) {
      const p={x:pick(50,430),y:pick(62,391),r:21};
      if(!free(p,p.r))continue;
      if(traces.every(line=>line.every(q=>Math.hypot(q.x-p.x,q.y-p.y)>47)))bees.push(p);
    }
    return {logs,bees,fruit,guide,par:guide.length,budget:guide.length+(level<16?2:1)};
  }
  function sweep(board,a,b,shot,hit) {
    const radius=types[shot.type].r, events=[];
    function check(p,hive){
      if(!p.taken&&distance(p,a,b)<=p.r+radius) {
        const dx=b.x-a.x,dy=b.y-a.y,ex=a.x-p.x,ey=a.y-p.y;
        const l=dx*dx+dy*dy||1,w=dx*ex+dy*ey;
        const u=Math.max(0,(-w-Math.sqrt(Math.max(0,w*w-l*(ex*ex+ey*ey-(p.r+radius)**2))))/l);
        events.push({p,hive,u});
      }
    }
    board.fruit.forEach(p=>check(p,false));
    board.bees.forEach(p=>check(p,true));
    for(const e of events.sort((x,y)=>x.u-y.u)){
      if(e.hive)return e.p;
      e.p.taken=true; hit(e.p);
    }
    return null;
  }
  return {W,H,BASE,N,clamp,distance,types,make,path,back,outbound,sweep,recall};
})();
if(typeof module!=='undefined')module.exports=Orchard;
