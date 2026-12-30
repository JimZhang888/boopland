/* World units refer to the wheel contact point. Positive y goes down. */
const Track = (() => {
  'use strict';
  const X = 104, GOAL = 608, FLAG = 658, DT = 1/240, G = 565, STEP = 2;
  const clamp = (x,a,b) => Math.min(b, Math.max(a,x));
  const mix = (a,b,t) => a+(b-a)*t;
  const slope = (a,b) => (b[1]-a[1])/(b[0]-a[0]);

  // Resample by distance along x so a slow finger and a sparse mouse path
  // make the same rail. Backtracking trims the raw stroke before this pass.
  function rail(L, raw) {
    const p = [[X,L.start]];
    for (const [x,y] of raw) {
      if (x>p.at(-1)[0] && x<=GOAL && Number.isFinite(y))
        p.push([x,clamp(y,60,464)]);
    }
    if (p.at(-1)[0]>=GOAL-32 && Math.abs(p.at(-1)[1]-L.end)<40) {
      while (p.at(-1)[0]>GOAL-26) p.pop();
      p.push([GOAL,L.end]);
    }
    let i=1, length=0;
    const samples = [L.start];
    for(let x=X+STEP; x<=p.at(-1)[0]; x+=STEP){
      while(x>p[i][0]) i++;
      samples.push(p[i-1][1]+(x-p[i-1][0])*slope(p[i-1],p[i]));
    }
    // A small bell filter rounds pencil corners, with fixed end points.
    const last=samples.length-1, heights=[];
    const links=[];
    for(let j=0;j<=last;j++) {
      let sum=0, w=0;
      const radius=Math.min(17,j,last-j);
      for(let k=-radius;k<=radius;k++){
        const weight=1+radius-Math.abs(k);
        sum+=samples[j+k]*weight;
        w+=weight;
      }
      const x=X+j*STEP, d=GOAL-x;
      let y=sum/w;
      if(p.at(-1)[0]===GOAL && p.at(-1)[1]===L.end && d<38){
        y=L.end+(y-L.end)*(2-d/38)*d/38;
      }
      const gap=(L.gaps||[]).some(([a,b])=>x>a && x<=b);
      const cost=j&&!gap? Math.hypot(STEP,y-heights[j-1]) : 0;
      if(length+cost>L.ink) break;
      heights.push(y);
      length+=cost;
      links.push(j>0&&!gap);
    }
    const tip=X+(heights.length-1)*STEP;
    function at(x){
      if(x<X) return {y:L.start,m:0,kind:'start'};
      if(x>=GOAL) return {y:L.end,m:0,kind:'goal'};
      const j=Math.floor((x-X)/STEP);
      if(!links[j+1]) return null;
      const m=(heights[j+1]-heights[j])/STEP;
      return {y:heights[j]+m*(x-X-j*STEP),m,kind:'line'};
    }
    return {at,heights,links,tip,length,empty:heights.length<samples.length};
  }

  // Sculpt a local hill on the original pencil stroke. Interpolate
  // before bending so one straight segment and dense input act alike.
  // The normal smoothing, eraser gaps and ink cutoff still apply later.
  function bend(L,raw,center,offset,radius=110){
    if(!raw.length||!offset||!Number.isFinite(offset)||!(radius>0))return raw;
    const end=raw.at(-1),anchor=end[0]>=GOAL-32&&Math.abs(end[1]-L.end)<40;
    const support=new Set(raw.map(p=>p[0]));
    for(let x=X+STEP;x<end[0];x+=STEP)if(Math.abs(x-center)<=radius+STEP)support.add(x);
    // Older saves may contain subpixel samples. Keep under the save cap.
    if(support.size>520){
      support.clear();
      for(let x=X+1;x<end[0];x++)support.add(x);
      support.add(end[0]);
    }
    const points=[[X,L.start],...raw];
    let i=1;
    return [...support].sort((a,b)=>a-b).map(x=>{
      while(points[i][0]<x)i++;
      const [a,b]=points[i-1];
      const y=points[i][0]===x?points[i][1]:b+(x-a)*slope(points[i-1],points[i]);
      const distance=Math.abs(x-center);
      const taper=Math.min(1,(x-X)/42,anchor?(end[0]-x)/42:1);
      const weight=distance>=radius?0:(1+Math.cos(Math.PI*distance/radius))*.5;
      return [x,clamp(y+offset*weight*taper,60,464)];
    });
  }

  function near(a,b,[x,y],r) {
    const dx=b.x-a.x,dy=b.y-a.y;
    const t=clamp(((x-a.x)*dx+(y-a.y+29)*dy)/(dx*dx+dy*dy||1),0,1);
    return Math.hypot(x-a.x-dx*t,y-a.y+29-dy*t)<=r;
  }
  // Three additional swept discs follow the driver's head and both ends
  // of the chassis. The scarf and the loose end of the yarn are decorative.
  function touchesYarn(a,b,ball){
    if(ball[0]+ball[2]+88<a.x||ball[0]-ball[2]-88>b.x)return false;
    if(near(a,b,ball,ball[2]+27))return true;
    const part=(s,x,y)=>({
      x:s.x+x*Math.cos(s.angle)-y*Math.sin(s.angle),
      y:s.y+29+x*Math.sin(s.angle)+y*Math.cos(s.angle)
    });
    const hits=(x,y,r)=>near(part(a,x,y),part(b,x,y),ball,ball[2]+r);
    return hits(0,-53,27)||hits(26,-18,17)||hits(-26,-18,17)
  }
  function ride(L,R) {
    let s={x:55,y:L.start,vx:164,vy:0,angle:0,spin:0,mask:0,boost:false,on:true,land:0};
    const frames=[s], events=[];
    const event=(key,n=0)=>events.push({key,n,frame:frames.length,x:s.x,y:s.y});
    let reason='stall';
    for(let f=1;f<=2400;f++) {
      const a=s;
      s={...a,land:Math.max(0,a.land-DT*6)};
      const speed=Math.hypot(s.vx,s.vy);
      let ground=R.at(s.x);
      if(s.on){
        const m=ground.m;
        const forward=Math.sqrt(1+m*m);
        const v=speed+DT*(G*m/forward-10-speed*.014);
        if(v<6) break;
        s.vx=v/forward;
        s.vy=s.vx*m;
      }
      s.x+=s.vx*DT;
      s.y+=s.vy*DT+G*DT*DT*.5;
      s.vy+=G*DT;
      // Sweep every seam, even when a step straddles a gap or a platform.
      // Paper is a one-sided rail. The landing block has a solid front face.
      let railSpeed=Math.hypot(s.vx,s.vy-G*DT);
      const cuts=[];
      const edge=X+STEP*(Math.floor((a.x-X)/STEP)+1);
      for(let x=edge;x<s.x;x+=STEP) cuts.push(x);
      cuts.push(s.x);
      let left=a.x, stopped=false;
      for(const right of cuts){
        const r=R.at((left+right)*.5);
        const mid=(left+right)*.5;
        const y0=r?r.y-r.m*(mid-left):0, y1=r?r.y+r.m*(right-mid):0;
        const fall0=mix(a.y,s.y,(left-a.x)/(s.x-a.x));
        const fall1=mix(a.y,s.y,(right-a.x)/(s.x-a.x));
        if(left>=GOAL && a.x<=GOAL && fall0>L.end+3){
          s.x=GOAL; s.y=fall0; reason='low'; stopped=true; break;
        }
        if(s.on && (!r || (left>=GOAL && fall0<y0-1) ||
            (r.m-ground.m)*s.vx*s.vx > G*STEP*1.06)){
          s.on=false;
        }
        if(!s.on && r && fall0<=y0+(left===GOAL?3:1e-6) && fall1>=y1){
          const impact=(s.vy-s.vx*r.m)/Math.hypot(1,r.m);
          if(impact>=0){
            // A mid-step touchdown may enter another segment this same tick.
            s.on=true; ground=r;
            const tangent=(s.vx+s.vy*r.m)/Math.hypot(1,r.m);
            if(tangent<6){reason='stall'; stopped=true; break}
            const v=Math.min(Math.hypot(s.vx,s.vy),Math.hypot(tangent,impact*.38));
            railSpeed=v; s.vx=v/Math.hypot(1,r.m); s.vy=r.m*s.vx;
            if(impact>40){s.land=clamp(impact/340,.15,1);event('land')}
          }
        }
        if(s.on){
          s.y=y1;
          if(a.on && ground.kind==='line' && Math.abs(Math.atan(r.m)-Math.atan(ground.m))>1.25){
            reason='stall';stopped=true;break;
          }
          // Keep tangential speed around smooth bends, independent of frame rate.
          s.vx=railSpeed/Math.hypot(1,r.m);
          s.vy=s.vx*r.m;
        }
        left=right;
      }
      if(stopped){frames.push(s);break}
      const under=R.at(s.x);
      if(s.on && !under) s.on=false;
      if(a.on&&!s.on) event('jump');
      s.angle=mix(a.angle,clamp(Math.atan2(s.vy,s.vx),-1,1),s.on?.16:.05);
      s.spin+=speed*DT/12;
      frames.push(s);
      if((L.balls||[]).some(b=>touchesYarn(a,s,b))){reason='yarn';event('hit');break}
      for(let i=0;i<L.stars.length;i++){
        if(!(s.mask&(1<<i)) && near(a,s,L.stars[i],39)){
          s.mask|=1<<i; event('star',i);
        }
      }
      if(L.wind&&!s.boost&&near(a,s,L.wind,45)){
        s.boost=true;
        const k=Math.hypot(s.vx,s.vy);
        const factor=Math.hypot(k,343)/k;
        s.vx*=factor; s.vy*=factor; event('wind');
      }
      if(s.x>=FLAG && s.on && s.x<=704){
        reason=s.mask===7?'win':'miss'; break;
      }
      if(s.x>704){reason='high';break}
      if(s.y>513){reason=R.empty?'dry':'drop';break}
    }
    return {reason,frames,events};
  }
  return {X,GOAL,FLAG,DT,STEP,clamp,rail,bend,ride,near,touchesYarn};
})();
if(typeof module!=='undefined') module.exports=Track;
