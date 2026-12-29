/* The bank and paper strip are the same polyline, in paper coordinates. */
const RiverRules = (() => {
  'use strict';
  const rows = {1:[3],2:[2,4],3:[1.45,3,4.55],4:[1.1,2.35,3.65,4.9]};
  function geometry(x) {
    const water=[[3,0],...rows[x.length-1].map((y,i)=>[x[i],y]),[3,6]];
    const road=water.map(([a,b])=>x.at(-1)===1?[6-b,a]:[b,6-a]);
    if(x.at(-1)) road.reverse();
    return {water,road};
  }
  // Project a landmark onto either strip. The same result drives hit testing,
  // the distance-to-miss drawing and the moment of contact in the crossing.
  function project(p,line){
    let best=Infinity,point,step=0,length=0;
    for(let i=1;i<line.length;i++){
      const [x,y]=line[i-1],u=line[i][0]-x,v=line[i][1]-y;
      const size=Math.hypot(u,v);
      if(!size)continue;
      const t=Math.min(1,Math.max(0,((p[0]-x)*u+(p[1]-y)*v)/(u*u+v*v)));
      const px=x+t*u,py=y+t*v,d=(p[0]-px)**2+(p[1]-py)**2;
      if(d<best){best=d;point=[px,py];step=length+t*size}
      length+=size;
    }
    return {point,distance:Math.sqrt(best),fraction:length?step/length:0};
  }
  const distance=(p,line)=>project(p,line).distance;
  function check(level,position){
    const {water,road}=geometry(position);
    const blocked=level.h.map(p=>Math.min(distance(p,water),distance(p,road))<.62);
    const buoys=level.b.map(p=>distance(p,water)<.31);
    const bells=level.g.map(p=>distance(p,road)<.31);
    const ok=!blocked.some(Boolean)&&buoys.every(Boolean)&&bells.every(Boolean);
    return {ok,blocked,buoys,bells,water,road};
  }
  function all(n,flip){
    const out=[];
    function build(v){
      if(v.length<n){for(let x=1;x<=5;x++)build(v.concat(x));return}
      out.push(v.concat(0));if(flip)out.push(v.concat(1));
    }
    build([]);return out;
  }
  const moves=(a,b)=>a.filter((v,i)=>v!==b[i]).length;
  // In the linked book a fold carries only its immediate downstream neighbour.
  // Wrap the neighbour through the five columns. The selected fold still stops
  // at the paper edge, so touching a column always means that exact column.
  function slide(s,i,x,linked){
    const next=s.slice();
    if(linked&&i<s.length-2)next[i+1]=1+(s[i+1]-1+x-s[i]+5)%5;
    next[i]=x;
    return next;
  }
  // The topmost changed fold can only be corrected by moving that fold.
  // All translations commute modulo five, so combining its moves into one
  // before handling the next fold gives a shortest route, including the flip.
  function linkedMoves(a,b){
    let n=0,carry=0;
    for(let i=0;i<a.length-1;i++){
      carry=(b[i]-a[i]-carry)%5;
      if(carry)n++;
    }
    return n+Number(a.at(-1)!==b.at(-1));
  }
  return {rows,geometry,check,all,distance,project,moves,slide,linkedMoves};
})();
if(typeof module!=='undefined')module.exports=RiverRules;
