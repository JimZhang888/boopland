(() => {
  'use strict';
  const STEP = 1 / 120;
  const PENALTY = 3;
  const clamp = (v, a, b) => Math.max(a, Math.min(v, b));
  function course(id, speed, finish, gateData, driftData) {
    return {
      id, speed, finish,
      gates: gateData.map(([y, x, width]) => ({ y, x, width })),
      drifts: driftData.map(([y, x, radius]) => ({ y, x, radius }))
    };
  }
  const courses = [
    course('meadow', 63, 870,
      [[115,-48,96],[244,64,91],[381,-62,89],[511,55,87],[648,-57,84],[778,29,83]],
      [[184,-99,16],[323,88,20],[456,3,14],[590,96,19],[711,-88,17]]),
    course('pines', 68, 1015,
      [[115,43,76],[222,-49,73],[332,57,70],[440,-43,70],[546,56,68],[648,-48,69],[755,48,67],[865,-52,66],[957,10,66]],
      [[164,89,17],[279,-94,18],[389,4,14],[494,-91,17],[598,101,17],[700,-12,14],[809,91,18],[920,-93,16]]),
    course('pass', 71, 1150,
      [[110,-46,88],[237,62,81],[361,3,79],[483,-61,76],[609,60,72],[727,-45,68],[834,50,62],[931,-25,57],[1020,43,50],[1103,-12,46]],
      [[185,-100,20],[306,78,21],[421,19,15],[549,-94,21],[671,89,18],[778,-91,20],[878,7,14],[975,-60,15],[1060,62,12]])
  ];
  // The map is authored in downhill metres. Each trio defines one tour.
  // Gold gates are optional alternate openings at the same crossing.
  function add(id, speed, finish, gates, banks, ice = [], forks = []) {
    const c = course(id, speed, finish, gates, banks);
    c.ice = ice.map(([y,x,w,h]) => ({y,x,w,h}));
    for(const [i,x,width] of forks)c.gates[i].fork = {x,width,y:c.gates[i].y};
    courses.push(c);
  }
  add('birch',65,1040,
    [[114,49,87],[218,75,80],[338,-28,83],[481,-74,82],[590,-37,74],[713,66,80],[827,45,74],[948,-42,70]],
    [[170,-18,20],[273,83,16],[398,-4,18],[534,-99,20],[678,-40,16],[779,97,19],[898,40,18]]);
  add('lake',67,1110,
    [[118,-59,85],[255,32,76],[364,64,71],[510,-50,78],[604,-65,67],[735,39,74],[863,-44,68],[943,-37,63],[1040,38,65]],
    [[179,38,21],[305,-19,20],[423,75,18],[587,34,15],[811,69,21],[910,-94,16],[992,40,13]],
    [[170,-21,62,87],[482,-41,58,112],[834,-36,62,95]]);
  add('falls',69,1195,
    [[110,40,72],[236,-59,72],[351,51,64],[481,77,60],[594,-36,66],[717,54,66],[815,-28,67],[921,-55,65],[1024,27,62],[1126,64,60]],
    [[170,72,16],[300,19,14],[417,-45,16],[531,62,20],[684,-70,17],[771,90,17],[881,28,18],[980,-69,18],[1070,-10,15]],
    [],[[1,41,30],[5,-58,30],[8,-68,29]]);
  add('basin',71,1270,
    [[112,-27,74],[205,43,62],[352,-71,71],[470,-51,67],[601,57,69],[688,79,61],[817,-25,68],[926,54,66],[1031,-31,64],[1105,-63,60],[1210,10,65]],
    [[150,-72,15],[251,41,17],[403,13,21],[555,-39,19],[635,-11,16],[744,84,16],[851,69,15],[978,3,16],[1150,-75,16]],
    [[180,25,56,92],[297,-39,54,161],[563,42,55,145],[1002,-48,52,121]]);
  add('teeth',73,1328,
    [[108,46,68],[196,-22,60],[301,63,59],[423,-60,60],[508,10,61],[604,-62,56],[724,55,56],[818,-8,55],[905,62,57],[1030,-67,62],[1127,-13,54],[1206,44,56],[1283,-9,52]],
    [[151,62,16],[234,-41,15],[351,7,14],[469,-73,16],[570,33,19],[675,-52,13],[769,65,15],[867,-47,18],[976,-21,12],[1077,29,17],[1153,-42,13],[1246,71,12]]);
  add('bridge',74,1410,
    [[125,-66,61],[254,54,65],[343,27,55],[467,-76,60],[584,35,60],[670,71,54],[781,-22,54],[864,-62,50],[988,47,55],[1087,-26,54],[1160,-54,51],[1285,65,56],[1360,14,49]],
    [[175,-64,20],[306,-36,15],[387,53,16],[533,15,14],[726,57,17],[943,-50,16],[1049,-53,18],[1198,47,17],[1329,71,15]],
    [[376,-31,51,94],[756,-46,48,125],[1163,-32,54,90]],[[1,-44,26],[4,-52,28],[8,-43,26],[11,-33,26]]);
  add('glacier',76,1450,
    [[122,64,64],[225,-12,55],[334,-74,59],[455,42,59],[541,64,52],[657,-38,60],[775,68,57],[854,9,55],[953,-65,57],[1078,58,55],[1164,5,51],[1240,-48,52],[1330,21,49],[1406,53,46]],
    [[179,-44,19],[288,-79,16],[386,-5,16],[481,-52,18],[596,68,19],[714,-61,17],[814,-15,15],[915,-83,15],[1007,32,14],[1116,75,16],[1267,48,16],[1370,-31,15]],
    [[92,41,54,104],[246,-42,67,123],[444,33,50,139],[685,6,50,101],[836,-14,48,116],[1098,14,57,147],[1284,36,51,106]]);
  add('lantern',77,1540,
    [[110,-42,57],[208,39,55],[313,-56,52],[411,21,54],[499,72,52],[618,-43,56],[697,-72,51],[825,48,56],[918,-25,50],[1020,62,54],[1106,-4,49],[1180,-56,48],[1296,48,54],[1380,-13,47],[1485,57,46]],
    [[151,-51,16],[255,69,18],[364,4,13],[453,85,16],[541,-45,16],[660,22,17],[767,-36,15],[889,41,16],[972,-47,15],[1073,-14,14],[1147,26,13],[1244,-56,18],[1340,8,12],[1428,64,14]],
    [],[[2,37,24],[4,-31,24],[7,-63,24],[9,-55,25],[12,-43,24],[14,-46,24]]);
  add('crown',79,1670,
    [[111,45,56],[213,-36,53],[302,32,53],[414,-68,55],[505,-6,48],[601,68,52],[728,-57,55],[806,-17,48],[902,56,49],[1018,-53,53],[1096,5,48],[1183,58,48],[1306,-61,51],[1384,-5,48],[1469,53,45],[1557,-13,44],[1631,-56,42]],
    [[149,61,15],[252,-47,15],[354,16,14],[471,-79,16],[569,26,14],[654,62,17],[765,28,17],[856,-66,16],[974,-20,12],[1057,38,15],[1150,-39,15],[1260,23,16],[1342,-84,14],[1439,72,15],[1509,12,12],[1596,35,13]],
    [[196,-15,49,107],[396,-48,53,71],[754,-29,52,134],[1070,17,52,104],[1381,18,46,98]],
    [[3,46,25],[5,-38,24],[8,-50,23],[11,-33,24],[14,-28,22]]);

  const tours = [[0,3,4],[1,5,6],[2,7,8],[9,10,11]].map(ids=>ids.map(i=>courses[i]));
  const order = tours.flat();
  function prepare(c,level) {
    c.level=level;
    c.ice??=[];
    c.cuts=[0,...[1,2].map(k=>{
      const i=Math.round(c.gates.length*k/3);
      if(c.gates[i].fork)return c.gates[i-1].y+20;
      return Math.round((c.gates[i-1].y+c.gates[i].y)/2);
    }),c.finish];
    return c;
  }
  order.forEach((c,i)=>prepare(c,Math.floor(i/3)));
  const pars=[1650,1830,1860,1810,2010,2030,1930,2180,2310,2260,2220,2250];
  const par=c=>c.parts?Math.round(c.finish/c.speed*119):pars[order.indexOf(c)];

  // 4 choices and 2 orientations for each of three legs. Every junction
  // includes a run-out and approach even if the two gates face opposite sides.
  function daily(seed) {
    let code=((seed%512)+512)%512;
    const c=course('daily-'+code,72,0,[],[]);
    c.ice=[];c.parts=[];c.cuts=[0];c.level=2;
    for(let k=0;k<3;k++){
      const src=order[k*4+code%4], sign=(code&4)?-1:1;
      code>>=3;
      const group=src.gates.filter(g=>g.y>=src.cuts[k]&&g.y<src.cuts[k+1]);
      const offset=c.finish+120-group[0].y;
      c.parts.push({id:src.id,sign});
      for(const g of group){
        const gate={x:g.x*sign,y:g.y+offset,width:g.width};
        if(g.fork)gate.fork={x:g.fork.x*sign,y:gate.y,width:g.fork.width};
        c.gates.push(gate);
      }
      for(const key of ['drifts','ice'])for(const o of src[key]){
        if(o.y>=group[0].y-30&&o.y<=group.at(-1).y+20)
          c[key].push({...o,x:o.x*sign,y:o.y+offset});
      }
      c.finish=c.gates.at(-1).y+60;c.cuts.push(c.finish);
    }
    return c;
  }
  function edges(c, y) {
    const taper = c.id === 'pass' ? clamp((y - 580) / 530, 0, 1) : 0;
    const centre = 9*Math.sin(y/138)+4*Math.sin(y/63+.45);
    let half=151-taper*74+5*Math.sin(y/91+.8);
    if(c.id==='bridge'||c.id==='crown')half-=15+7*Math.cos(y/109);
    return [centre-half,centre+half];
  }
  function createRun(c,sector=-1) {
    const y=sector<0?0:c.cuts[sector], finish=sector<0?c.finish:c.cuts[sector+1];
    const next=c.gates.findIndex(g=>g.y>y);
    // Enter a drill midway through the turn. Starting from the previous
    // pole at the split would give only half a turn on a switchback.
    let x=next?(c.gates[next-1].x+c.gates[next].x)/2:0;
    const entry=c.gates[next];
    if(next&&entry.fork){
      const dir=Math.sign(entry.fork.x-entry.x);
      // Equalise the distance to each near pole, including the narrow option.
      x=(entry.x+entry.fork.x)/2+dir*(entry.width-entry.fork.width)/4;
    }
    if(next)for(const d of c.drifts){
      if(Math.abs(y-d.y)<d.radius*.65+4&&Math.abs(x-d.x)<d.radius+4)
        x=d.x+(c.gates[next].x<d.x?-1:1)*(d.radius+4);
    }
    return {
      course:c,sector,finish,x,y,angle:0,elapsed:0,next,first:next,
      end:c.gates.filter(g=>g.y<finish).length,passed:0,penalty:0,
      results:Array(next).fill(null),lines:[],splits:[],hit:new Set(),slow:0,boost:0,
      air:0,lift:0,recover:0,clear:new Set(),
      ice:false,brake:false,velocity:c.speed,finished:false,trail:[{x,y,angle:0,time:0}],
      feedback:null,serial:0
    };
  }
  function notice(s,kind) {
    s.feedback={kind,until:s.elapsed+.93,id:++s.serial};
  }
  function checkGates(s, from, to) {
    if(to.y<=from.y)return;
    while(s.next<s.end){
      const g=s.course.gates[s.next];
      if(from.y>=g.y||to.y<g.y)break;
      const f=(g.y-from.y)/(to.y-from.y),x=from.x+(to.x-from.x)*f;
      const gold=g.fork&&Math.abs(x-g.fork.x)<=g.fork.width/2;
      const inside=!!gold||Math.abs(x-g.x)<=g.width/2;
      s.results.push(inside);
      s.lines.push({x,gold:!!gold,index:s.next});
      s.next++;
      if(inside)s.passed++;
      else s.penalty+=PENALTY;
      if(gold)s.boost=2.1;
      notice(s,gold?'goldHit':inside?'clean':'miss');
    }
  }
  function onIce(c,x,y){
    return c.ice.some(o=>Math.abs(y-o.y-o.h/2)<=o.h/2&&Math.abs(x-o.x)<=o.w/2);
  }
  // A jump trades the next turn for a straight line over a snowdrift.
  // Gates are still checked at their actual crossings, even in the air.
  const FLIGHT=.76, RECOVER=1.84;
  function jump(s) {
    if (s.finished || s.recover>0 || s.slow>0) return false;
    s.air=FLIGHT;
    s.recover=RECOVER;
    s.ice=s.brake=false;
    return true;
  }
  function step(s,steering,dt=STEP,brake=false) {
    if(s.finished)return;
    const c=s.course,from={x:s.x,y:s.y};
    if (s.air>0) brake=false;
    s.brake=brake;
    s.ice=!s.air&&onIce(c,s.x,s.y);
    const target=clamp(steering,-1,1)*.99;
    const response=brake?10:s.ice?3.45:target*s.angle<0?7.7:target===0?6.75:5.6;
    if (!s.air) s.angle+=(target-s.angle)*(1-Math.exp(-dt*response));
    const speed=c.speed*(1-.51*clamp(s.slow/.81,0,1))*(brake?.60:1+(s.ice?.21:0)+(s.boost>0?.29:0));
    s.velocity=speed*Math.cos(s.angle);
    const used=Math.min(dt,(s.finish-s.y)/s.velocity);
    s.y=Math.min(s.finish,s.y+s.velocity*used);
    const [left,right]=edges(c,s.y);
    s.x=clamp(s.x+Math.sin(s.angle)*speed*used,left+5,right-5);
    s.elapsed+=used;
    s.slow=Math.max(0,s.slow-used);
    s.boost=Math.max(0,s.boost-used);
    checkGates(s,from,s);
    s.recover=Math.max(0,s.recover-used);
    if (s.air>0) {
      s.air=Math.max(0,s.air-used);
      const t=s.air/FLIGHT;
      s.lift=4*t*(1-t);
    }
    for(let i=0;i<c.drifts.length;i++){
      const drift=c.drifts[i];
      if(s.hit.has(i)||Math.abs(s.y-drift.y)>drift.radius*.65+2)continue;
      const dx=(s.x-drift.x)/(drift.radius+2),dy=(s.y-drift.y)/(drift.radius*.65+2);
      if(dx*dx+dy*dy<=1){
        if (s.lift>.31) {
          if (!s.clear.has(i)) s.clear.add(i);
          continue;
        }
        s.clear.delete(i);
        s.hit.add(i);s.slow=1.25;notice(s,'bump');
      }
    }
    if(s.y>=s.finish-1e-8){s.finished=true;s.y=s.finish;}
    const cut=c.cuts[s.sector<0?s.splits.length+1:s.sector+1];
    if(s.y>=cut){
      const cs=Math.round((s.elapsed-(s.y-cut)/s.velocity+s.penalty)*100);
      s.splits.push({cs,passed:s.passed,miss:s.next-s.first-s.passed,hits:s.hit.size});
    }
    if(s.finished||s.y-s.trail.at(-1).y>=2.7)
      s.trail.push({x:s.x,y:s.y,angle:s.angle,time:s.elapsed,...(s.lift?{lift:s.lift}:{})});
  }
  function interpolate(trail,time) {
    if(!trail?.length)return null;
    let lo=0,hi=trail.length-1;
    if(time<=0)return trail[0];
    if(time>=trail[hi].time)return trail[hi];
    while(hi-lo>1){
      const m=(lo+hi)>>1;
      if(trail[m].time<time)lo=m;else hi=m;
    }
    const a=trail[lo],b=trail[hi],f=(time-a.time)/(b.time-a.time);
    const mix=k=>a[k]+f*(b[k]-a[k]);
    const lift=(a.lift||0)*(1-f)+(b.lift||0)*f;
    return {x:mix('x'),y:mix('y'),angle:mix('angle'),time,...(lift?{lift}:{})};
  }
  const api={STEP,PENALTY,jump,RECOVER,courses,tours,order,daily,edges,createRun,checkGates,step,interpolate,par};
  if(typeof module==='object'&&module.exports)module.exports=api;
  else window.Slalom=api;
})();
