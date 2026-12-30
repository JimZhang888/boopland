// Coordinates are in paper space. A portrait view simply turns the paper.
(() => {
  'use strict';
  const W=720, H=480, edge=46, limit=80, rad=Math.PI/180;
  const ranges={fly:47,star:33,hog:52,snail:49,crab:47,rain:47};
  const clamp = a=>Math.max(-limit,Math.min(limit,a));
  function prepare([start,items,lanterns,angle,tip]) {
    const objects=items.map(([kind,x,y,dir],i)=>({kind,x,y,dir,i,r:ranges[kind]}));
    const lamps=lanterns.map(([x,y],i)=>({x,y,i}));
    const sources=objects.filter(o=>o.kind==='hog'||o.kind==='snail');
    // The threads on the board are the actual lines of light. Only a
    // hedgehog can be set off remotely. Snails need the bear's visit.
    for(const s of sources) {
      s.links=[];
      for(const p of [...lamps,...sources]) {
        if(s===p || p.kind==='snail') continue;
        const dx=p.x-s.x,dy=p.y-s.y;
        if(s.kind==='hog'?dx===0||dy===0:Math.abs(dx)===Math.abs(dy))
          s.links.push({from:s,to:p,length:Math.hypot(dx,dy)});
      }
    }
    return {start:{x:start[0],y:start[1]},objects,sources,lamps,angle,tip};
  }
  // Continuous ray vs expanded circle. No integration step or frame
  // duration enters either the result or the aiming guide.
  function trace(level,degree) {
    let {x,y}=level.start;
    let u=Math.cos(degree*rad),v=Math.sin(degree*rad),dist=0;
    const steps=[],seen=new Set(),stored=[],events=[];
    let glow=false,star=false,walls=0,target=null,reason='miss';
    function line(d,event,o) {
      const a={x,y,from:dist,u,v,glow,event,o};
      x+=u*d; y+=v*d; dist+=d;
      steps.push({...a,end:dist,X:x,Y:y});
      if(event) events.push({x,y,dist,event,o});
    }
    for(let n=0;n<40;n++){
      const tx=Math.abs(u)<1e-9?Infinity:((u<0?edge:W-edge)-x)/u;
      const ty=Math.abs(v)<1e-9?Infinity:((v<0?edge:H-edge)-y)/v;
      let d=Math.min(tx,ty,1410-dist),hit=null;
      for(const o of level.objects){
        if(seen.has(o)) continue;
        const dx=o.x-x,dy=o.y-y, proj=dx*u+dy*v;
        const q=o.r*o.r-(dx*v-dy*u)**2;
        if(q<0 || proj+Math.sqrt(q)<1e-6) continue;
        const enter=Math.max(0,proj-Math.sqrt(q));
        if(enter<d) {d=enter; hit=o;}
      }
      if(!hit){
        if(dist+d>=1410-1e-6 || walls>=3){line(d,'stop'); break;}
        line(d,'wall'); walls++;
        if(tx<=ty+1e-6) u=-u;
        if(ty<=tx+1e-6) v=-v;
        continue;
      }
      const k=hit.kind;
      const action=k==='snail'&&!glow?'empty':k;
      line(d,action,hit);
      if(k==='hog'){target=hit;break;}
      if(k==='rain') {
        if(glow) reason='washed';
        glow=false;
      }
      if(k==='fly') glow=true;
      if(k==='star') star=true;
      if(k==='snail'&&glow) stored.push(hit);
      if(k==='crab'){
        // A crab catches, centres, then throws along the painted arrow.
        u=(hit.x-x)/hit.r; v=(hit.y-y)/hit.r;
        line(hit.r,'turn',hit);
        u=Math.cos(hit.dir*rad); v=Math.sin(hit.dir*rad);
      }
      seen.add(hit);
    }
    const beams=[],bursts=[],arrivals=new Map(),times=new Map();
    if(target && glow) {
      times.set(target,0);
      for(const s of stored) times.set(s,0.16);
      const done=new Set();
      while(done.size<times.size){
        const [source,at]=[...times].filter(([s])=>!done.has(s)).sort((a,b)=>a[1]-b[1])[0];
        done.add(source); bursts.push({source,at});
        for(const l of source.links) {
          if(done.has(l.to)) continue;
          const end=at+0.095+l.length/740;
          beams.push({...l,at,end});
          const map=l.to.kind?times:arrivals;
          if(!map.has(l.to)||map.get(l.to)>end) map.set(l.to,end);
        }
      }
    }
    const win=arrivals.size===level.lamps.length;
    if(win) reason='win';
    else if(target && glow) reason='reserve';
    else if(!glow && reason!=='washed') reason=target?'early':'dark';
    else if(glow) reason='miss';
    return {degree,steps,events,dist,glow,star,walls,target,stored,beams,bursts,arrivals,win,reason,
      duration:Math.max(0,...arrivals.values(),...beams.map(b=>b.end))};
  }
  // Two bits per crab. Turning a crab must not alter a stored shot or map.
  function geared(data,turns=0) {
    const level=prepare(data);
    level.crabs=level.objects.filter(o=>o.kind==='crab');
    level.crabs.forEach((o,i)=>{
      o.knob=i+1;
      o.dir+=90*((turns>>(2*i))&3);
    });
    return level;
  }
  function quarter(turns,i) {
    const shift=2*i, mask=3<<shift;
    return (turns & ~mask) | ((turns+(1<<shift)) & mask);
  }
  const api={W,H,edge,rad,limit,clamp,trace,prepare,geared,quarter};
  if(typeof module!=='undefined') module.exports=api;
  else window.GlowPhysics=api;
})();