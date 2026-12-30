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
  // Remove one exposure, retaining the original order of the others.
  function retake(round,index){
    if (round.won || !Number.isInteger(index) || index<0 || index>=round.shots.length) return null;
    return {...round,time:round.shots[index],paused:true,undos:round.undos+1,
      shots:round.shots.filter((_,i)=>i!==index)};
  }
  function snap(level,time,shot){
    return fishAt(level,time).map(p=>({...p,shot}));
  }
  const distance=(a,b)=>b.x-a.x-(a.w+b.w)/2;
  const reaches=(level,a,b)=>b.x>a.x && distance(a,b)<=level.gap+1e-7 && Math.abs(b.y-a.y)<=level.step+1e-7;
  // A star belongs to a landing point, not to a fish or an exposure.
  // Each route pair shares a fish school. Only the star windows change.
  // [course, film, [school seed, first coordinates, second coordinates], ...]
  const decks=[
    [6,2,[3100,[365,159],[187,271]],[3102,[203,276],[201,158]]],
    [7,2,[4100,[300,147],[550,298]],[4101,[293,213],[546,207]]],
    [8,2,[5100,[548,221],[417,258]],[5101,[541,166],[540,214]]],
    [9,2,[6176,[363,187],[371,286]],[6186,[187,204],[205,148]]],
    [10,2,[7100,[539,239],[304,215]],[7102,[176,158],[424,187]]],
    [11,2,[8120,[421,200],[295,248]],[8123,[541,160],[550,214]]],
    [12,2,[9101,[202,258,517,258],[360,175,527,156]],[9102,[204,197,362,245],[203,240,362,202]]],
    [13,2,[10100,[357,234,524,219],[198,234,532,273]],[10102,[193,175,534,238],[206,238,354,216]]],
    [14,2,[11107,[400,223,540,204],[173,189,400,223]],[11139,[174,196,400,193],[320,193,548,235]]],
    [15,3,[12100,[218,214,539,230],[422,171,547,148]],[12103,[300,181,425,229],[221,220,548,188]]],
    [16,3,[13104,[184,275,426,264],[294,234,545,193]],[13108,[180,244,542,211],[293,226,542,182]]],
    [17,3,[14106,[158,195,259,200],[361,200,545,186]],[14107,[166,193,262,197],[270,224,558,229]]],
    [18,3,[15100,[295,156,467,218],[166,203,541,195]],[15101,[428,198,547,281],[166,156,305,169]]],
    [19,3,[16100,[262,193,363,235],[465,267,563,275]],[16101,[163,251,365,194],[246,226,555,240]]],
    [20,3,[17103,[420,226,548,252],[174,236,475,231]],[17106,[299,257,427,277],[300,289,541,297]]],
    [21,3,[18101,[167,161,273,152],[259,211,561,184]],[18102,[463,195,562,209],[167,246,359,194]]],
    [24,3,[19100,[177,185,295,195],[404,275,544,251]],[19101,[398,204,553,235],[409,226,542,190]]],
    [25,3,[20101,[166,245,335,218],[460,178,562,159]],[20102,[347,240,561,220],[166,265,560,190]]]
  ];
  function challenge(index,variant){
    const [source,film,...pairs]=decks[index];
    const [seed,...routes]=pairs[Math.floor(variant/2)];
    const l=build(source,seed);
    const coords=routes[variant%2];
    l.film=film;l.mission=index;l.variant=variant;
    l.targets=[];
    for(let i=0;i<coords.length;i+=2){
      l.targets.push({x:coords[i],y:coords[i+1],rx:l.stride*.28,ry:index<6?26:index<12?23:21});
    }
    return l
  }
  const hits=(f,g)=>!!g&&!f.bank&&Math.abs(f.x-g.x)<=g.rx+1e-7&&Math.abs(f.y-g.y)<=g.ry+1e-7;
  // Star windows have disjoint x ranges. Since walks only move right,
  // an arrival with more collected stars dominates every other arrival
  // at the same point. Discard branches that passed a required window.
  function landing(goals,k,p){
    if(!goals||k===goals.length)return k;
    if(p.x>goals[k].x+goals[k].rx+1e-7)return -1;
    return k+Number(hits(p,goals[k]))
  }
  // Directed acyclic graph, prioritizing star collection, then shortest walk.
  function route(level,prints){
    const nodes=[level.from,...prints.slice().sort((a,b)=>a.x-b.x),level.to];
    const paths=[[level.from]],seen=new Set([level.from]);
    const count=[0],goals=level.targets;
    let end=0;
    for(let j=1;j<nodes.length;j++){
      let best,rank=-1;
      for(let i=0;i<j;i++){
        if(!paths[i]||!reaches(level,nodes[i],nodes[j]))continue;
        const k=landing(goals,count[i],nodes[j]);
        if(k>=0&&(k>rank||(k===rank&&paths[i].length<best.length))){
          best=paths[i];rank=k
        }
      }
      if(best){
        paths[j]=best.concat(nodes[j]);count[j]=rank;
        seen.add(nodes[j]);
        if(rank>=count[end])end=j;
      }
    }
    const last=nodes[end],win=last===level.to;
    const goal=goals?.[count[end]];
    let block=null,reason='',excess=0;
    if(goal&&!prints.some(f=>hits(f,goal))){
      reason='miss';block=goal
    }else if(!win){
      let cost=Infinity;
      for(let j=end+1;j<nodes.length;j++){
        const b=nodes[j], d=distance(last,b);
        if(landing(goals,count[end],b)<0)continue;
        const score=Math.max(0,d-level.gap)*4+Math.abs(last.y-b.y);
        if(score<cost){
          cost=score;block=b;
          reason=d>level.gap+1e-7?'far':b.y<last.y?'high':'low';
          excess=reason==='far'?d/level.gap:Math.abs(last.y-b.y)/level.step;
        }
      }
    }
    if(!win&&(!block||excess<=1&&reason!=='miss')){
      block=goal;reason='detour'
    }
    return {win,seen,path:paths[end],last,block,reason,excess,collected:count[end]};
  }
  // A small frame search powers optional guides. It never gates a shot.
  function canCross(level,points){
    const active=[level.from],rank=[0],goals=level.targets;
    for(const b of points.slice().sort((a,b)=>a.x-b.x)){
      let best=-1;
      for(let i=active.length-1;i>=0;i--){
        if(reaches(level,active[i],b)){
          best=Math.max(best,landing(goals,rank[i],b));
          if(!goals||best===goals.length)break
        }
      }
      if(best<0)continue;
      if((!goals||best===goals.length)&&reaches(level,b,level.to))return true;
      active.push(b);rank.push(best)
    }
    return false;
  }
  // Offline samples were tested with independent timing errors on each shot.
  // The table is for optional guides only. Star phases use 1/144 of a cycle.
  const starFrames=[
    [[27,135],[42,138],[69,84],[3,54]],
    [[0,126],[18,72],[54,99],[30,99]],
    [[87,120],[39,114],[15,75],[33,75]],
    [[24,45],[6,96],[66,120],[36,66]],
    [[9,75],[3,12],[60,102],[6,21]],
    [[60,99],[90,135],[33,57],[57,102]],
    [[57,132],[18,84],[63,96],[33,102]],
    [[87,120],[48,117],[48,96],[48,123]],
    [[51,141],[51,132],[15,81],[6,87]],
    [[12,44,84],[8,76,128],[12,68,136],[28,64,136]],
    [[36,108,128],[40,112,132],[40,96,112],[80,92,112]],
    [[32,64,92],[20,104,136],[4,80,100],[12,72,140]],
    [[60,92,136],[16,76,84],[36,56,116],[16,48,120]],
    [[20,44,116],[40,96,108],[32,48,128],[92,124,140]],
    [[16,84,92],[16,56,96],[16,68,88],[16,32,64]],
    [[4,56,116],[56,100,128],[0,48,124],[40,88,116]],
    [[36,80,140],[16,92,112],[8,56,72],[32,76,128]],
    [[20,44,68],[0,64,112],[24,72,116],[40,84,140]]
  ];
  const saferPhases={
    "9-20":[0.49301,0.609518],
    "11-7":[0.611593,0.884684],
    "11-12":[0.127778,0.416667],
    "12-1":[0.454531,0.947356],
    "16-6":[0.399739,0.714247],
    "21-14":[0.067999,0.766874],
    "22-56":[0.441625,0.650046],
    "23-94":[0.032004,0.501497],
    "23-128":[0.092384,0.57201],
    "25-6":[0.014394,0.170782,0.82727],
    "26-1":[0.44962,0.782313,0.912712],
    "26-6":[0.076075,0.364308,0.573279],
    "28-25":[0.450933,0.619374,0.773792],
    "29-19":[0.139738,0.547006,0.916777],
    "30-22":[0.119784,0.441205,0.77066],
    "32-78":[0.088532,0.342813,0.495108],
    "33-36":[0.248927,0.449691,0.665325],
    "33-95":[0.127775,0.379782,0.795909],
    "34-3":[0.320444,0.610567,0.954626],
    "35-300":[0.057947,0.354694,0.644266],
    "35-573":[0.053097,0.292941,0.603066]
  };
  function steady(level,prints,times,i=0){
    if(i===times.length)return canCross(level,prints);
    return [0,-.08,.08].every(offset=>
      steady(level,prints.concat(snap(level,times[i]+offset/level.period,i)),times,i+1))
  }
  function suggestion(level,prints,count,resolution=72){
    // After an imprecise first shot, keep the suggested continuation only
    // if it remains viable on the paper that was actually captured.
    const preset=level.targets?starFrames[level.mission]?.[level.variant]?.map(k=>k/144):
      saferPhases[level.index+'-'+level.seed];
    if(preset&&count>0&&count<=preset.length){
      for(let mask=1;mask<(1<<preset.length);mask++){
        const plan=preset.filter((_,i)=>mask&(1<<i));
        if(plan.length===count&&steady(level,prints,plan))return plan
      }
    }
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
        if(level.targets)for(const g of level.targets){
          const slack=walk.reduce((v,b)=>Math.max(v,1-Math.max(Math.abs(g.x-b.x)/g.rx,Math.abs(g.y-b.y)/g.ry)),0);
          margin=Math.min(margin,slack)
        }
        const choice=[...indices,i];
        if(prints.length&&steady(level,prints,choice.map(f=>f/resolution)))margin+=1;
        if(margin>quality){quality=margin;best=choice}
      }
    }
    for(let k=1;k<=count&&!best;k++)trySet(prints,[],k);
    return best?.map(i=>i/resolution);
  }
  globalThis.ShutterRiver={decks,challenge,hits,courses,variants,build,fishAt,snap,retake,route,canCross,suggestion,reaches,distance,L,R,WATER,frac};
})();
