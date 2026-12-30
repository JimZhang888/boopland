/* Distances in metres. x is cross-stream, y is downrange. */
const Skim = (() => {
  'use strict';
  const clamp = (x,min,max) => Math.max(min,Math.min(max,x));
  const stones = [
    {id:'tide', unlock:0, speed:1, retain:.824, lift:1, steer:1},
    {id:'jade', unlock:4, speed:.91, retain:.857, lift:.91, steer:1.22},
    {id:'sun', unlock:10, speed:1.18, retain:.788, lift:1.19, steer:.68}
  ];
  // A path is measured in fractions of a full swipe. Signed bow is
  // the greatest normal excursion relative to its start-to-end chord.
  function gesture(points) {
    const {x,y}=points.at(-1), length=Math.hypot(x,y);
    let bow=0, left=null, right=null;
    for(const p of points){
      const d=(p.x*y-p.y*x)/(length||1);
      if(Math.abs(d)>Math.abs(bow)) bow=d;
      const f=(p.x*x+p.y*y)/(length*length||1);
      if(f<.08||f>.92)continue;
      if(d<-.085&&(!left||d<left.d))left={f,d};
      if(d>.085&&(!right||d>right.d))right={f,d};
    }
    // A deliberate S has two lobes on opposite sides, spaced along the throw.
    const spin=d=>Math.sign(d)*clamp((Math.abs(d)-.025)/.21,0,1);
    const change={};
    if(length>=.52&&left&&right&&Math.abs(left.f-right.f)>.22){
      const [a,b]=left.f<right.f?[left,right]:[right,left];
      bow=a.d;
      const crossing=a.f+(b.f-a.f)*a.d/(a.d-b.d);
      change.flip=clamp(Math.round(crossing*length*6),2,5);
      change.counter=spin(b.d);
    }
    return {power:clamp(length,0,1), angle:clamp(Math.atan2(x,y)*180/Math.PI*.53,-20,20),
      spin:spin(bow), ...change, valid:y>=.115};
  }
  function simulate({power,angle,spin,flip,counter},stone,flow) {
    const s=stones[stone], pts=[];
    let v=(2+11*power)*s.speed, turn=angle*Math.PI/180, z=.38, up=1.91,
        x=0,y=0,time=0, whirl=spin, drift=0;
    for(let i=0;i<24;i++){
      const dt=(up+Math.sqrt(up*up+19.62*z))/9.81;
      time+=dt;
      x+=dt*(v*Math.sin(turn)+drift);
      y+=dt*v*Math.cos(turn);
      const next=v*(s.retain+.058*Math.abs(whirl))*(i+1===flip?.95:1);
      const sink=next<3.08 || i===23;
      pts.push({x,y,time,dt,v,up,z,sink});
      if(sink) break;
      // Tangential impulse on contact, lift decays as speed is lost.
      drift=.52*drift+flow*(y>13 && Math.abs(flow)>1.2 ? -.88 : 1)*.68;
      if(i+1===flip){
        pts[i].flip=true;
        // The opposite edge bites into the water and spends some speed.
        whirl=counter*.91;
        turn+=whirl*.11*s.steer;
      }
      v=next;
      turn+=whirl*.034*s.steer;
      whirl*=.943;
      up=s.lift*(1.12+.114*next);
      z=0;
    }
    return pts;
  }
  function sample(pts,t) {
    const i=pts.findIndex(p=>p.time>t);
    if(i===-1) return {...pts.at(-1),z:0,index:pts.length};
    const p=pts[i], a=pts[i-1]||{time:0,x:0,y:0}, u=t-a.time;
    return {x:a.x+(p.x-a.x)*u/p.dt,y:a.y+(p.y-a.y)*u/p.dt,
      z:Math.max(0,p.z+p.up*u-4.905*u*u),index:i};
  }
  function judge(pts,level){
    const n=pts.length-1, range=pts[n].y;
    const marks=level.targets.map(g=>{
      let d=Infinity, index=-1;
      pts.forEach((p,i)=>{
        const dist=Math.hypot(p.x-g.x,p.y-g.y);
        if((!g.end||p.sink)&&dist<d){d=dist;index=i}
      });
      return {d,index,hit:d<=g.r+1e-9};
    });
    const win=n>=level.n && range>=level.m && marks.every(m=>m.hit);
    const gold=win&&(marks.length?marks.every((m,i)=>m.d<=level.targets[i].r*.5):
      n>=level.n+(level.n?2:0)&&range>=level.m+(level.m?4:0));
    return {n,range,marks,win,gold};
  }
  const levels=[];
  function add(n,m,flow=0,targets=[]){
    levels.push({site:Math.floor(levels.length/8),n,m,flow,targets});
  }
  // Targets are fixed, [cross-stream, downrange, radius, sink only].
  function rings(flow,coords,n=0,m=0){
    add(n,m,flow,coords.map(([x,y,r,end=false])=>({x,y,r,end})));
  }
  add(2,0);
  add(0,14);
  rings(0,[[3,12,2.6]]);
  add(5,16);
  rings(0,[[-3.7,17,2.4]]);
  rings(0,[[0,12,2.6,true]]);
  rings(0,[[1.6,9,2.1],[3.5,19,2.4]]);
  add(8,0);
  rings(.76,[[-2.3,16,2.25]]);
  rings(-.9,[[3.4,19,2.1]],5);
  add(0,27,.84);
  rings(-.94,[[-5,18,2.4,true]]);
  rings(1.06,[[.2,10,2.1],[3,21,2]]);
  rings(-1.1,[[-2.5,19,1.8]],7);
  rings(.98,[[-2.8,15,2,true]]);
  rings(-1.08,[[2,11,1.85],[1.5,24,1.95]],6);
  rings(1.55,[[5,22,2.1]]);
  rings(-1.64,[[-1,16,1.9,true]]);
  rings(1.8,[[-1,11,1.9],[.5,21,1.8]],6);
  add(9,23,-1.9);
  rings(-1.8,[[1.45,12.5,1.8],[1.1,24.6,1.85]]);
  rings(1.85,[[3,10,1.8],[6,21,1.9,true]]);
  rings(-1.6,[[-4,24,1.75]],8);
  rings(1.9,[[-.5,11,1.85],[.4,18.6,1.8],[-1.4,28.6,1.85]],9);
  const free=[0,.9,-1.65].map((flow,site)=>({site,flow,n:0,m:0,targets:[],free:true}));
  return {stones,levels,free,gesture,simulate,judge,sample,clamp};
})();
if(typeof module!=='undefined') module.exports=Skim;
