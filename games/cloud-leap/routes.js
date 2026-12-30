// Postal routes. Distances are measured along the line between flower centres.
// A fork always lies on a single ray from Xia's actual feet, even after a rim hit.
(function(root) {
  'use strict';
  const P = typeof module !== 'undefined' ? require('./physics.js') : root.CloudLeapPhysics;
  // Signed gap (right/left), wind along the route (* changes), cloud at destination,
  // optional sheltered shortcut. The two letters in each district share a destination.
  const routes = [
    [[230,0],[-280,34],[-340,0,'',176],[244,-30],[300,28]],
    [[266,-28],[334,42,'spring',171],[-302,-38],[346,35,'',186],[-190,-34],[-248,38]],
    [[196,0,'spring'],[340,26],[-212,-36,'rain'],[-323,-30,'',169],[232,36],[286,-33]],
    [[317,37,'rain'],[-212,-32,'spring'],[347,-42,'rain',180],[268,'*','spring'],[-332,40,'',168],[-207,-39]],
    [[225,'*','rain'],[-338,'*','spring',180],[-296,-40],[204,'*'],[330,34,'rain',172],[-244,'*'],[-318,42]],
    [[325,-40,'spring',170],[211,'*','rain'],[-340,'*','spring',180],[229,44,'rain'],[-302,-42],[-338,'*','rain',175],[257,'*','spring'],[342,-40]]
  ];
  const origin = () => ({x:0,y:0,rx:74,ry:32,seed:0,kind:0,index:0,cloud:''});
  const quota = id => [2,3,3,4,4,5][id];
  const stamps = id => routes[id].filter(step=>step[3]).length;
  function leg(id, index, here, start) {
    const [gap,breeze,cloud='',near] = routes[id][index];
    const rise = Math.abs(gap)<215 ? 70 : 84+(id*17+index*13)%29;
    const dx = Math.sign(gap)*Math.sqrt(gap*gap-rise*rise);
    const finish = index===routes[id].length-1;
    const target = {x:here.x+dx,y:here.y-rise,rx:near?46:68-id*3,ry:near?21:30-id,
      kind:here.index+1,seed:id*7+index,index:here.index+1,cloud,finish,stamp:!!near};
    let shelter = null;
    if (near) {
      const ratio = (near / Math.abs(gap));
      shelter = {...target,x:start.x+(target.x-start.x)*ratio,y:start.y+(target.y-start.y)*ratio,
        rx:57,ry:26,cloud:'shelter',stamp:false};
    }
    return {target,shelter,wind:here.cloud==='shelter'?0:breeze};
  }
  const windAt = (wind,ms) => wind==='*' ? 48*Math.cos(ms*Math.PI/1800) : wind;
  const lift = cloud => cloud==='spring'?36:cloud==='rain'?-36:0;
  // Endpoints stay fixed. Even stacked effects have strictly positive derivative.
  function adjusted(p,wind,cloud) {
    return p + 4*p*(1-p)*(wind+lift(cloud))/420;
  }
  // One midair tap reduces only the remaining forward velocity.
  const progress = (time,brake) => brake==null ? time : time-.32*Math.max(0,time-brake);
  const fraction = (time,brake) => progress(time,brake)/progress(1,brake);
  function resolve(start,here,leg,p,wind,brake) {
    const full=P.landingPoint(start,leg.target,adjusted(p,wind,here.cloud));
    const k=progress(1,brake);
    const end=brake==null?full:{x:start.x+(full.x-start.x)*k,y:start.y+(full.y-start.y)*k};
    const dest=leg.shelter && P.classifyLanding(end,leg.shelter)!=='miss' ? leg.shelter : leg.target;
    const result=P.classifyLanding(end,dest);
    const back=result==='miss' && P.classifyLanding(end,here)!=='miss';
    return brake==null?{end,dest,result,back}:{end,dest,result,back,brake,full};
  }
  const points = (perfect,combo,stamp) => (perfect?2+Math.min(combo,3):1)+(stamp?3:0);
  function startRun(id,tour) {
    return {tour,ids:[id],moves:[],here:origin(),player:{x:0,y:0},step:0,score:0,combo:0,flowers:0,marks:0};
  }
  function next(run,id) {
    run.ids.push(id);run.step=0;run.flowers=0;run.marks=0;
    run.player={x:0,y:0};run.here=origin();
  }
  const routeId = run => run.ids.at(-1);
  const finished = run => run.step===routes[routeId(run)].length;
  function advance(run,shot) {
    run.moves.push(shot.brake==null?[shot.p,shot.wind]:[shot.p,shot.wind,shot.brake]);
    run.player=shot.end;
    if (shot.back) {run.combo=0;return 0;}
    const perfect=shot.result==='perfect';
    const award=points(perfect,run.combo,shot.dest.stamp);
    run.combo=perfect?run.combo+1:0;
    run.flowers+=Number(perfect);
    run.marks+=Number(shot.dest.stamp);
    run.here=shot.dest;run.step++;run.score+=award;
    return award;
  }
  function pack(run) {return {ids:run.ids.slice(),moves:run.moves.slice()};}
  // Restore by re-simulating inputs. Stored positions, flags and scores are never trusted.
  function restore(data,tour) {
    if(!data || !Array.isArray(data.ids) || !Array.isArray(data.moves) ||
        !data.ids.length || data.ids.length>(tour?3:1) || data.moves.length>256 ||
        !data.ids.every((v,i)=>Number.isInteger(v)&&!!routes[v]&&(!tour||Math.floor(v/2)===i))) return null;
    const run=startRun(data.ids[0],tour),history=[];
    for(const move of data.moves) {
      if(finished(run)){
        if(run.ids.length===data.ids.length)return null;
        next(run,data.ids[run.ids.length]);
      }
      if(!Array.isArray(move)||![2,3].includes(move.length))return null;
      if(move.length===3&&(!Number.isFinite(move[2])||move[2]<0||move[2]>=1))return null;
      const [p,wind,brake]=move, course=leg(routeId(run),run.step,run.here,run.player);
      if(!Number.isFinite(p)||p<0||p>1||!Number.isFinite(wind)||
         (course.wind==='*'?Math.abs(wind)>48:wind!==course.wind))return null;
      const shot={...resolve(run.player,run.here,course,p,wind,brake),start:run.player,here:run.here,course,p,wind};
      if(!shot.back&&shot.result==='miss')return null;
      history.push(shot);
      advance(run,shot);
    }
    if(finished(run)&&run.ids.length<data.ids.length)next(run,data.ids[run.ids.length]);
    if(run.ids.length!==data.ids.length || (finished(run)&&(!tour||run.ids.length===3)))return null;
    return {run,history:history.slice(-32)};
  }
  const api={routes,quota,stamps,leg,windAt,lift,adjusted,resolve,fraction,points,startRun,next,routeId,finished,advance,pack,restore};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.CloudPost=api;
})(typeof window!=='undefined'?window:globalThis);

