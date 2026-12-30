// The two rings alternate on every stitch. 47 being prime, a lap always
// visits every nail once, including for strides greater than half a quadrant.
const Loom = (() => {
  'use strict';
  const N=47, TAU=2*Math.PI;
  const shapes=['round','square','bloom','heart','twin'];
  const colors=['lagoon','persimmon','honey','berry','iris','denim','leaf'];
  const thread=(step=8,color=0,width=1)=>({step,color,width});
  const blank=()=>({shape:0,layers:[thread()],active:0});
  const start=()=>({shape:0,layers:[thread(18),thread(13,1)],active:1});
  function point(shape,i,inside=false) {
    const a=i*TAU/N, s=Math.sin(a), c=Math.cos(a);
    let x=412*s, y=-412*c;
    if(shape===1) {
      // Follow a rounded square at roughly constant speed.
      const side=Math.floor((i*4/N+.5)%4), u=((i*4/N+.5)%1)*2-1;
      const t=395*u*(1-.081*u**6), h=395*(1-.026*u**2-.055*u**8);
      x=[t,h,-t,-h][side];
      y=[-h,t,h,-t][side];
    } else if(shape===2) {
      const r=352+61*Math.cos(6*a);
      x=r*s; y=-r*c;
    } else if(shape===3) {
      // Two cubic curves on each side keep the pins apart at the cleft.
      const j=i>N/2?N-i:i;
      const t=j<11?j/11:(j-11)/(N/2-11), v=1-t;
      const cubic=(p,q,r,z)=>v*v*v*p+3*v*v*t*q+3*v*t*t*r+t*t*t*z;
      x=(j<11?cubic(0,153,395,385):cubic(385,377,119,0))*(i>N/2?-1:1);
      y=j<11?cubic(-211,-438,-295,-60):cubic(-60,128,265,399);
    } else if(shape===4 && inside) {
      x=232*s-73; y=-232*c+54;
    }
    return [500+x,490+y];
  }
  const boards=shapes.map((_,shape)=>Array.from({length:shape===4?N*2:N},(_,i)=>point(shape,i%N,i>=N)));
  function route(shape,step,knots=[]) {
    const pins=boards[shape];
    // Begin with the hand-picked pins. Fill in untouched pins at the
    // selected stride. On the second lap of Orbit the rings exchange roles.
    const order=new Set([0,...knots]);
    for(let i=1;i<N;i++)order.add(i*step%N);
    const ids=[...order];
    return Array.from({length:pins.length+1},(_,i)=>pins[ids[i%N]+(shape===4 && i%2?N:0)]);
  }
  // Rows are designed as a sequence of small studies. Each pair is a stride
  // and palette index, bottom to top. Later studies hide most of the tracing.
  const patterns=[
    [0,8,0], [0,20,1], [0,14,3], [0,17,5], [0,11,6], [0,22,4],
    [0,18,0,13,1], [0,16,3,9,2], [0,20,5,15,0], [0,12,4,19,3], [0,21,6,10,2], [0,17,1,22,5],
    [1,12,5], [1,19,3], [1,16,0,9,2], [1,20,1,12,4], [1,14,6,18,0], [1,22,4,16,2],
    [2,15,3], [2,19,0], [2,10,5,17,4], [2,13,6,21,1], [2,16,3,8,2], [2,20,5,14,0],
    [3,12,1], [3,20,4], [3,15,3,9,1], [3,18,5,13,3], [3,21,0,10,2], [3,17,4,22,3],
    [4,7,0], [4,19,1], [4,10,5,17,2], [4,20,4,12,3], [4,9,6,14,0], [4,16,5,22,1],
    [0,20,0,15,1,9,2], [0,11,4,17,5,22,3], [1,21,3,15,1,10,6], [1,12,5,18,0,22,2],
    [2,9,1,15,3,20,4], [2,21,0,17,6,11,2], [3,22,3,17,4,9,5], [3,12,2,16,1,21,3],
    [4,8,5,13,0,21,2], [4,19,3,14,4,6,1], [2,8,6,12,0,16,5,21,4], [0,22,4,18,3,14,1,8,2]
  ].map(([shape,...pairs],level)=>{
    const layers=[];
    for(let i=0;i<pairs.length;i+=2) layers.push(thread(pairs[i],pairs[i+1],shape===4||level>=36?0:1));
    return {shape,layers};
  });
  function draft(level,index=0) {
    const ref=patterns[level].layers[index];
    return thread(index===0&&level<2? [17,8][level] : (ref.step<=14?20:9),level<2?ref.color:(ref.color+3+index)%7,ref.width);
  }
  const match=(a,b)=>a.step===b.step&&a.color===b.color;
  const validThread=a=>a && ['step','color','width'].every(k=>Number.isInteger(a[k])) && a.step>=1&&a.step<=23&&a.color>=0&&a.color<colors.length&&a.width>=0&&a.width<3;
  const validKnots=k=>k===undefined||(
    Array.isArray(k)&&k.length<N&&new Set(k).size===k.length&&
    Array.from(k).every(i=>Number.isInteger(i)&&i>0&&i<N)
  );
  const validPiece=a=>!!(a && Number.isInteger(a.shape)&&shapes[a.shape]&&Array.isArray(a.layers)&&a.layers.length>0&&a.layers.length<=4&&a.layers.every(l=>validThread(l)&&validKnots(l.knots))&&Number.isInteger(a.active)&&a.layers[a.active]);
  function study(level){
    return {level,index:0,clean:true,working:draft(level)};
  }
  function validStudy(s){
    if(!s||!Number.isInteger(s.level)||!patterns[s.level]||typeof s.clean!=='boolean'||!Number.isInteger(s.index))return false;
    const layers=patterns[s.level].layers;
    return s.index>=0&&s.index<=layers.length&&validThread(s.working)&&!s.working.knots&&s.working.width===layers[Math.min(s.index,layers.length-1)].width;
  }
  function piece(s,preview=false){
    const {shape,layers}=patterns[s.level], done=s.index===layers.length;
    return {shape,layers:(preview||done?layers:layers.slice(0,s.index).concat(s.working)).map(a=>({...a})),active:done?layers.length-1:s.index};
  }
  return {N,TAU,shapes,colors,thread,blank,start,boards,route,patterns,draft,match,validPiece,study,validStudy,piece};
})();
