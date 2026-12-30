'use strict';
// Radius is sampled from lip to foot. The control points describe changes of slope.
const Clay = (() => {
  const N=80, min=15, max=144, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const designs=[
    [140, 131,128,123,117,109,99,85,67,48],
    [183, 90,84,78,72,66,60,54,48,43],
    [177, 74,88,102,111,114,111,101,86,70],
    [110, 140,132,121,109,95,82,71,65,65],
    [220, 55,46,46,56,75,88,90,83,71],
    [148, 102,94,85,78,76,82,93,102,105],
    [235, 30,30,31,39,67,85,89,76,50],
    [170, 125,104,84,68,57,54,60,73,78],
    [195, 45,44,74,107,119,115,100,77,74],
    [132, 96,95,106,117,124,122,108,80,78],
    [248, 79,63,49,41,42,47,57,71,88],
    [190, 52,38,34,56,94,114,117,98,62],
    [228, 31,28,29,29,59,85,87,87,84],
    [152, 130,122,122,110,68,43,40,51,70],
    [246, 39,28,36,68,90,83,66,52,56],
    [193, 81,78,111,115,91,68,78,99,88],
    [210, 63,51,43,43,56,92,112,83,42],
    [240, 95,57,38,32,33,38,55,84,77],
    [164, 59,58,70,111,135,115,76,49,55],
    [254, 53,40,38,71,84,62,39,40,60],
    [215, 73,55,94,103,69,100,109,79,60],
    [226, 35,57,59,34,57,92,100,82,50],
    [248, 43,30,69,68,42,72,87,58,69],
    [238, 93,54,43,84,52,99,113,75,55]
  ];
  // Monotone cubic interpolation keeps sharp shoulders smooth without overshoot.
  function curve(points){
    const slope=points.map((v,i)=>{
      if(!i)return points[1]-v;
      if(i===points.length-1)return v-points[i-1];
      const a=v-points[i-1], b=points[i+1]-v;
      return a*b>0?2*a*b/(a+b):0;
    });
    return Array.from({length:N+1},(_,i)=>{
      const x=i/N*(points.length-1), j=Math.min(points.length-2,Math.floor(x)), f=x-j;
      return points[j]+(points[j+1]-points[j])*f*f*(3-2*f)+
        f*(1-f)*((1-f)*slope[j]-f*slope[j+1]);
    });
  }
  const orders=designs.map(([h,...p],id)=>({h,id,r:curve(p)}));
  function fresh(id,h=194){
    if(id>=0)h=orders[id].h;
    return {id,h,r:curve([80,81,82,80,77]),color:0,motif:1,band:.5,lines:[]};
  }
  function match(p){
    if(p.id<0)return null;
    let sum=0,total=0,peak=0;
    const d=orders[p.id], level=p.id/23;
    for(let i=0;i<=N;i++){
      const w=i===0||i===N?4:1;
      const e=Math.max(0,Math.abs(p.r[i]-d.r[i])-(2.8-1.6*level));
      sum+=w*e*e;total+=w;peak=Math.max(peak,e);
    }
    const error=.84*Math.sqrt(sum/total)+.16*peak;
    return Math.max(0,Math.round(100-(1.65+.58*level)*error));
  }
  const stars=s=>+(s>=75)+(s>=88)+(s>=96);
  // Resample pointer motion so fast strokes don't leave gaps. Restore the
  // trailing side of the brush to its traced radius on a continuous stroke.
  function sculpt(p,start,end,fine,stroke={}){
    const steps=Math.max(1,Math.ceil(Math.hypot(end.i-start.i,(end.x-start.x)/3)));
    for(let j=1;j<=steps;j++){
      const i=start.i+(end.i-start.i)*j/steps, x=clamp(start.x+(end.x-start.x)*j/steps,min,max);
      const reach=(fine?26:54)*N/p.h;
      const centre=Math.round(i);
      const delta=x-p.r[centre];
      if(stroke.low===undefined)stroke.low=stroke.high=centre;
      const low=stroke.low, high=stroke.high;
      stroke.low=Math.min(low,centre);stroke.high=Math.max(high,centre);
      for(let k=Math.max(0,Math.floor(i-reach));k<=Math.min(N,i+reach);k++){
        const v=(k-i)/reach;
        const trace=k>=low&&k<=high;
        const lock=trace ? Math.min(1,Math.abs(centre-k)/1.5)*trace : 0;
        p.r[k]=clamp(p.r[k]+delta*Math.pow(Math.max(0,1-v*v),2)*(1-lock),min,max);
      }
      // Blend high-frequency ridges where the finger meets the surface.
      const copy=p.r.slice();
      // A fine pass should preserve sharp shoulders it has already traced.
      for(let k=Math.max(1,centre-7);k<=Math.min(N-1,centre+7);k++){
        const blend=fine && k>=low && k<=high ? .024 : .24;
        p.r[k]+=(copy[k-1]+copy[k+1]-2*copy[k])*blend;
      }
    }
  }
  // A straight rib sets two radii at once. Feather its shoulders into the
  // unworked clay; the profile outside these two short joins stays intact.
  function rib(r,start,end,fine){
    const next=r.slice();
    if(![start.x,start.i,end.x,end.i].every(Number.isFinite))return next;
    const [a,b]=start.i<=end.i?[start,end]:[end,start];
    const lo=clamp(Math.round(a.i),0,N),hi=clamp(Math.round(b.i),0,N);
    if(hi-lo<2)return next;
    const left=clamp(a.x,min,max),right=clamp(b.x,min,max),blend=fine?3:7;
    for(let k=Math.max(0,lo-blend+1);k<=Math.min(N,hi+blend-1);k++){
      const x=left+(right-left)*clamp((k-lo)/(hi-lo),0,1);
      const d=clamp(Math.max(lo-k,k-hi)/blend,0,1);
      next[k]=clamp(x+(r[k]-x)*d*d*(3-2*d),min,max);
    }
    return next;
  }
  return {clamp,N,min,max,orders,fresh,match,stars,sculpt,rib,curve};
})();


