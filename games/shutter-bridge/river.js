// The simulation uses paper coordinates. Every exposure, preview and walk
// uses the same surfaces. Times are measured in complete river cycles.
(() => {
  'use strict';
  const TAU = 2*Math.PI, L = 112, R = 608, WATER = 380;
  const frac = x => x - Math.floor(x);
  // Station spans, film, landing heights, maximum rise or drop, motion family.
  const courses = [
    ['111',1,238,238,72,0], ['111',1,252,194,65,0], ['1111',1,220,254,62,0],
    ['111',1,255,230,56,1], ['1111',1,196,260,54,1], ['1111',1,216,205,48,1],
    ['111',2,242,222,64,2], ['1111',2,235,267,57,2], ['1111',2,250,181,53,2],
    ['111',2,188,272,48,3], ['1111',2,191,214,49,3], ['1111',2,273,190,46,3],
    ['12',2,226,216,65,4], ['21',2,200,272,61,4], ['121',2,263,249,56,4],
    ['22',2,235,194,57,4], ['211',2,266,208,51,4], ['122',2,235,208,50,4],
    ['112',2,194,240,56,5], ['2111',2,267,198,54,5], ['22',2,205,265,52,5],
    ['1211',2,221,192,51,5], ['212',2,272,205,48,5], ['1122',2,186,251,46,5],
    ['31',3,242,235,60,6], ['131',3,252,199,57,6], ['13',3,203,268,52,6],
    ['32',3,224,186,55,6], ['113',3,275,196,49,6], ['212',3,187,261,46,6],
    ['23',3,262,237,54,7], ['311',3,196,266,48,7], ['132',3,241,171,48,7],
    ['222',3,268,200,44,7], ['213',3,182,245,45,7], ['33',3,253,180,42,7]
  ];
  // Vetted phase and jump combinations per course.
  const variants=[
    [5,23,27,34,53,75],
    [3,5,7,10,14,18],
    [1,3,4,5,6,7],
    [2,6,8,9,12,15],
    [3,4,5,9,22,32],
    [14,19,20,23,32,36],
    [47,57,61,63,67,71],
    [1,2,3,4,5,7],
    [3,6,7,12,15,16],
    [5,9,10,16,20,26],
    [13,19,40,44,99,103],
    [4,15,7,8,10,12],
    [1,7,8,9,10,12],
    [1,3,5,7,9,10],
    [5,8,9,18,21,34],
    [1,10,31,32,33,35],
    [1,4,5,6,7,8],
    [12,15,42,86,88,96],
    [1,2,3,5,7,9],
    [1,3,4,5,7,24],
    [3,11,19,25,41,48],
    [1,2,7,11,12,14],
    [19,37,56,65,68,89],
    [13,69,94,118,128,137],
    [3,4,7,8,9,10],
    [1,2,3,4,5,6],
    [1,2,6,8,9,12],
    [7,34,43,56,58,59],
    [10,14,18,24,25,26],
    [5,17,41,19,22,23],
    [8,10,18,22,24,28],
    [4,5,7,8,17,18],
    [30,45,78,86,100,101],
    [26,36,48,49,67,95],
    [3,14,27,35,39,40],
    [23,114,184,300,391,573]
  ];
  function build(index,seed) {
    const [spans,film,left,right,step,kind]=courses[index];
    let n=seed*113+index*193;
    function random(){n=(Math.imul(1664525,n)+1013904223)>>>0;return n/4294967296}
    const between=(a,b)=>a+(b-a)*random();
    const size=[...spans].reduce((v,s)=>v+Number(s),0);
    const stride=(R-L)/size;
    const width=stride*.84, gap=stride*(kind<4 ? .32 : .38);
    const period=[6.2,6.6,6.8,9.2,9.4,10.6,11.4,12][kind];
    let start=0;
    const school=[...spans].map((s,i)=>{
      const span=Number(s);
      const x=L+(start+span*.5)*stride;
      start+=span;
      let drift=(span-1)*.5+(span>1 ? .015 : between(.028,.072));
      let apex=between(108,kind<3?190:198);
      let phase=random(), offset=random(), beats=1, alt=0;
      if(kind===0){
        apex=(i%2?122:182)+between(-12,12);
        phase=i%2?between(-.055,.055):between(-.075,.075);
      }else if(kind===1){
        phase=between(-.225,.225);
      }else if(kind===3){
        beats=i%2===0?2:1;
      }else if(kind>=4){
        beats=kind<6?2:span===3?3:2;
        if(kind>=5){
          if(span===1)beats=random()<.5?1:2;
          alt=between(20,64);
          if(kind===7&&span===2)beats=random()<.5?3:2;
        }
      }
      const swing=kind===4?1.9:kind>=6&&span===3?1:1.36;
      return {x,drift:stride*drift,span,apex,phase,offset,beats,alt,swing,id:i};
    });
    return {index,kind,seed,film,left,right,step,gap,width,period,school,stride,
      from:{x:L,y:left,w:0,bank:true},to:{x:R,y:right,w:0,bank:true}};
  }
  function fishAt(level,time){
    return level.school.map(f=>{
      const t=time*f.beats+f.phase;
      const q=frac(t+.5)*2-1;
      const u=Math.abs(q);
      // Ballistic flight with a rounded turn beneath the surface.
      const fall=u<=.84?u*u:.84**2+1.68*(u-.84)*(1-(u-.84)/.32);
      const top=f.apex+f.alt*(1-Math.cos(TAU*(Math.floor(t+.5)/f.beats)))/2;
      const angle=TAU*(time+f.offset);
      const dx=Math.tanh(Math.sin(angle)*f.swing)/Math.tanh(f.swing);
      return {x:f.x+dx*f.drift,y:top+(WATER-top)*(fall/.84),w:level.width,
        id:f.id,dir:f.span>1?Math.sign(Math.cos(angle)):f.id%2?-1:1,vy:q};
    });
  }
  function snap(level,time,shot){
    return fishAt(level,time).map(p=>({...p,shot}));
  }
  const distance=(a,b)=>b.x-a.x-(a.w+b.w)/2;
  const reaches=(level,a,b)=>b.x>a.x && distance(a,b)<=level.gap+1e-7 && Math.abs(b.y-a.y)<=level.step+1e-7;
  // Directed acyclic graph, retaining the shortest walk to each reachable print.
  function route(level,prints){
    const nodes=[level.from,...prints.slice().sort((a,b)=>a.x-b.x),level.to];
    const paths=[[level.from]],seen=new Set([level.from]);
    let end=0;
    for(let j=1;j<nodes.length;j++){
      let best;
      for(let i=0;i<j;i++){
        if(!paths[i]||!reaches(level,nodes[i],nodes[j])) continue;
        if(!best||paths[i].length<best.length) best=paths[i];
      }
      if(best){
        paths[j]=best.concat(nodes[j]);
        seen.add(nodes[j]);
        end=j;
      }
    }
    const last=nodes[end],win=last===level.to;
    let block=null,reason='';
    if(!win){
      let cost=Infinity;
      for(let j=end+1;j<nodes.length;j++){
        const b=nodes[j], d=distance(last,b);
        const score=Math.max(0,d-level.gap)*4+Math.abs(last.y-b.y);
        if(score<cost){
          cost=score;block=b;
          reason=d>level.gap?'far':b.y<last.y?'high':'low';
        }
      }
    }
    return {win,seen,path:paths[end],last,block,reason};
  }
  // A small frame search powers optional guides. It never gates a shot.
  function canCross(level,points){
    const active=[level.from];
    for(const b of points.slice().sort((a,b)=>a.x-b.x)){
      for(let i=active.length-1;i>=0;i--){
        if(reaches(level,active[i],b)){
          if(reaches(level,b,level.to))return true;
          active.push(b);
          break;
        }
      }
    }
    return false;
  }
  function suggestion(level,prints,count,resolution=72){
    const frames=Array.from({length:resolution},(_,i)=>snap(level,i/resolution,0));
    // Prefer broad windows, giving a useful target even when fish are moving fast.
    let best=null,quality=-1;
    function trySet(base,indices,left){
      for(let i=(indices.at(-1)??-1)+1;i<=resolution-left;i++){
        const next=base.concat(frames[i]);
        if(left>1){trySet(next,[...indices,i],left-1);continue}
        if(!canCross(level,next))continue;
        const walk=route(level,next).path;
        let margin=1;
        for(let j=1;j<walk.length;j++){
          const a=walk[j-1],b=walk[j];
          margin=Math.min(margin,1-Math.abs(b.y-a.y)/level.step,1-distance(a,b)/level.gap);
        }
        if(margin>quality){quality=margin;best=[...indices,i]}
      }
    }
    for(let k=1;k<=count&&!best;k++)trySet(prints,[],k);
    return best?.map(i=>i/resolution);
  }
  globalThis.ShutterRiver={courses,variants,build,fishAt,snap,route,canCross,suggestion,reaches,distance,L,R,WATER,frac};
})();
