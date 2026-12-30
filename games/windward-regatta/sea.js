/* All positions are in chart units. Angles are clockwise from north.
   The wind bearing is the direction it comes FROM. */
const Sea = (() => {
  'use strict';
  const rad = Math.PI/180, dt = 1/60;
  const clamp = (x,lo,hi)=>Math.max(lo,Math.min(x,hi));
  const wrap = a=>((a+540)%360)-180;
  // Each route specifies its own gates, wind at each leg, and rock, gust and current sites.
  // Site triplets are x, distance measured in legs, and radius or eastward current.
  const designs = [
    [[200,292,135,208],[112,113,101,102],64,200,[],[[235,.58,53],[170,2.63,54]],[]],
    [[111,265,211,119,239],[-111,-85,-103,-90,-124],59,219,[[184,1.62,21],[243,3.32,24]],[[145,.6,51],[180,4.5,66]],[]],
    [[216,125,277,100,215],[131,113,94,86,123],55,222,[[194,2.65,24],[192,3.35,23]],[[176,1.4,49],[108,3.7,46]],[[133,.5,22],[256,2.43,-24],[147,4.54,30]]],
    [[274,115,249,102,252],[0,4,0,-6,0],60,220,[],[[280,.5,46],[190,2.56,49],[114,3.69,51]],[]],
    [[133,242,301,153,244,121],[84,56,67,97,50,109],53,218,[[223,.55,23],[172,1.33,25],[212,3.65,30],[126,4.44,28],[283,5.38,34]],[[285,2.61,55],[218,4.72,42]],[[190,3.5,26],[205,5.53,-31]]],
    [[120,267,147,297,220,128],[145,140,112,153,125,143],49,228,[[185,2.59,22],[203,3.48,27],[258,4.52,30]],[[220,1.6,63],[170,2.51,53],[162,5.52,49]],[[105,.59,36],[182,1.43,34],[292,2.22,-36],[277,4.55,-36],[186,5.39,35]]],
    [[238,101,270,165,274,138],[24,-24,24,-24,26,-20],57,235,[[154,.62,26],[110,2.36,20],[239,4.43,23],[193,5.64,23]],[[142,1.56,56],[261,3.3,49],[165,5.48,47]],[[210,2.55,-25],[172,4.58,29]]],
    [[282,172,94,266,296,152,205],[-89,73,-53,82,-46,51,108],48,218,[[289,1.43,33],[179,2.45,29],[175,3.53,34],[245,4.47,25],[213,5.56,25],[139,6.5,23]],[[263,.58,54],[98,2.45,43],[260,5.32,42]],[[213,1.62,-24],[187,3.58,-32],[210,6.45,25]]],
    [[127,242,116,253,100,267,172],[-8,5,-7,0,-3,8,10],54,226,[[170,1.37,26],[188,2.57,25],[165,4.66,26],[242,6.34,24]],[[127,.6,52],[239,1.71,43],[184,3.55,57],[120,5.43,50]],[[227,2.37,24],[206,4.44,-30],[248,6.32,32]]],
    [[292,162,259,95,213,293,118,219],[-102,-64,18,79,55,-56,-36,109],46,230,[[197,.55,26],[201,1.68,26],[258,2.56,23],[152,3.74,32],[184,4.59,30],[305,5.51,24],[266,6.53,28],[193,7.47,21]],[[309,1.32,46],[133,4.55,46],[232,5.52,58],[156,7.64,49]],[[280,.7,-29],[126,1.7,34],[130,3.6,28],[289,5.72,-35],[164,6.73,-31]]],
    [[91,203,298,162,285,184,96,247],[41,17,-39,-22,-12,39,-65,12],47,251,[[185,.53,23],[135,1.49,33],[207,2.55,32],[231,3.55,34],[175,4.38,34],[274,5.37,28],[91,6.43,26],[175,7.55,36]],[[263,2.55,42],[168,3.55,48],[216,5.76,48],[231,7.64,51]],[[125,.48,-29],[145,1.68,27],[251,3.46,27],[210,4.64,-33],[168,6.43,-32]]],
    [[208,119,280,157,295,98,235,123,205],[157,63,14,-9,-76,-141,-22,32,0],46,242,[[148,.5,25],[160,1.6,24],[225,2.52,29],[255,3.54,30],[125,4.45,32],[212,5.58,31],[176,6.64,28],[152,7.6,32],[248,8.42,25]],[[217,.48,61],[117,2.32,55],[235,4.61,52],[201,6.3,42],[151,8.63,52]],[[268,2.42,-36],[118,3.58,33],[232,4.46,42],[121,6.32,-39],[224,7.37,34],[132,8.54,29]]]
  ];
  const courses = designs.map(([xs,wind,w,d,rocks,gusts,streams],i)=>{
    const sites = a=>a.map(([x,y,r])=>({x,y:y*d,r}));
    return {id:i,d,wind,rocks:sites(rocks),gusts:sites(gusts),streams:sites(streams),
      gates:xs.map((x,j)=>({x,y:(j+1)*d,w,final:j===xs.length-1}))};
  });
  function air(c,y){
    // Wind changes gradually across a gate line.
    const j = Math.max(0,Math.floor((y+c.d*.16)/c.d));
    const from = c.wind[Math.max(0,j-1)], to=c.wind[Math.min(j,c.wind.length-1)];
    return from+wrap(to-from)*clamp((y/c.d-j+.16)/.32,0,1);
  }
  function flow(c,x,y){
    let current=0, boost=1;
    for (const s of c.streams) {
      const r=Math.hypot((x-s.x)/87,(y-s.y)/59);
      current+=s.r*clamp((1-r)*3,0,1);
    }
    for (const g of c.gusts) {
      const r=Math.hypot((x-g.x)/g.r,(y-g.y)/(1.65*g.r));
      boost=Math.max(boost,1+.59*clamp((1-r)*3,0,1));
    }
    return {wind:air(c,y),current,boost};
  }
  function polar(a) {
    // In irons speed collapses. A small residual steerage speed prevents deadlocks.
    a=Math.abs(wrap(a));
    if (a<16) return .095+.065*a/16;
    if (a<43) return .16+.74*(a-16)/27;
    if (a<100) return .9+.13*(a-43)/57;
    return 1.03-.24*(a-100)/80;
  }
  function create(x=200){
    return {x,y:0,h:0,target:0,v:0,n:0,frames:0,time:0,done:false,miss:false,hits:0,misses:0,
      sail:0,splits:[],trail:[[x,0,0]],stun:0,flash:0,trim:20,fast:0};
  }
  function step(c,b){
    if (b.done) return;
    const gate=c.gates[b.n], {wind,boost,current}=flow(c,b.x,b.y);
    b.frames++;b.time=b.frames*dt;
    b.flash=Math.max(0,b.flash-dt);
    b.stun=Math.max(0,b.stun-dt);
    if(b.avoid && b.y<b.avoid.y)b.target=b.avoid.side*21;else b.avoid=null;
    const rate=b.sail===1?96:b.sail===-1?232:169;
    const turn=clamp(b.target-b.h,-rate*dt,rate*dt);
    b.h+=turn;
    const diff=wrap(wind-b.h);
    b.trim+=(Math.sign(diff)*clamp(Math.abs(diff)*.45,5,75)-b.trim)*.1;
    // The spinnaker fills on a broad reach and collapses as the bow turns upwind.
    const power=b.sail===1?.52+.74*clamp((Math.abs(diff)-64)/46,0,1):b.sail===-1?.65:1;
    const v=polar(diff)*boost*79*(b.stun>0?.24:1)*power;
    b.v+=(v-b.v)*(v>b.v?.049:.077);
    b.v*=1-Math.abs(turn)*.0007;
    if(boost>1.1) b.fast+=dt;
    const last=b.y;
    if (b.miss){
      // Guide back along the line, never credit a gate outside its actual opening.
      if (b.turnBack>0) {
        // Losing the gate means luffing and backing off before the return leg.
        b.turnBack--; b.y=gate.y-1-10*Math.sin(Math.PI*b.turnBack/57);
        b.v*=.88;
        b.h+=(Math.sign(gate.x-b.x)*68-b.h)*.1;
      } else {
        b.x+=clamp(gate.x-b.x,-56*dt,56*dt);
        b.y=gate.y-1;
        b.h=Math.sign(gate.x-b.x)*68;
        if (Math.abs(gate.x-b.x)<gate.w-8) {
          b.miss=false;b.h=0;b.target=0;b.v=32;
        }
      }
    } else {
      b.x+=(Math.sin(b.h*rad)*b.v+current+(b.avoid?b.avoid.side*40:0))*dt;
      b.y+=Math.max(b.avoid?29:0,Math.cos(b.h*rad)*b.v)*dt;
      if(b.x<12||b.x>388) {
        b.x=clamp(b.x,12,388);
        b.target=b.x===12?35:-35;
      }
      for(const rock of c.rocks){
        const dx=b.x-rock.x,dy=b.y-rock.y,r=rock.r+8,dist=Math.hypot(dx,dy);
        if(dist>=r) continue;
        if(!b.stun){b.hits++;b.stun=.8;b.v*=.25}
        const side=dx>=0?1:-1;
        b.x=rock.x+side*Math.sqrt(Math.max(0,r*r-dy*dy))+.25*side;
        b.h=side*54;b.target=side*31; b.avoid={y:rock.y+rock.r+9,side};
      }
      if(last<gate.y&&b.y>=gate.y){
        const excess=b.y-gate.y;
        const x=b.x-(Math.sin(b.h*rad)*b.v+current)*dt*excess/(b.y-last);
        if(Math.abs(x-gate.x)<=gate.w){
          b.splits.push(b.time);b.n++;b.flash=.72;b.done=b.n===c.gates.length;
        }else{b.miss=true;b.turnBack=57;b.misses++;b.y=gate.y-1}
      }
    }
    if(b.frames%6===0 || b.done)b.trail.push([+b.x.toFixed(2),+b.y.toFixed(2),+b.h.toFixed(2)]);
  }
  // Reuse the very same dynamics to display the current helm's predicted crossing.
  function preview(c,b){
    const scout={...b,trail:[],splits:[]},points=[];
    for(let i=0;i<235&&!scout.miss&&scout.n===b.n&&!scout.done;i++){
      step(c,scout);
      if(i%9===0)points.push([scout.x,scout.y]);
      if(scout.hits>b.hits)break;
    }
    return {points,x:scout.x,y:scout.y,ok:scout.n>b.n,danger:scout.miss||scout.hits>b.hits};
  }
  function pilot(c,b,style) {
    const g=c.gates[b.n], dy=g.y-b.y, {wind,current}=flow(c,b.x,b.y);
    let dx=g.x-b.x;
    const sign=style===1?1:-1;
    if(style) dx+=sign*(style===1?30:39)*Math.sin(b.n*2.1+style);
    let aim=Math.atan2(dx,Math.max(18,dy))/rad-current*.49;
    for(const rock of c.rocks){
      const d=rock.y-b.y;
      if (d>102||d<0||d>dy)continue;
      const x=rock.x-b.x;
      if(Math.abs(x-Math.tan(aim*rad)*d)<rock.r+18)
        aim=Math.atan2(x-Math.sign(x||1)*(rock.r+20),d)/rad;
    }
    const margin=style===1?32:style===2?27:43;
    if(Math.abs(wrap(aim-wind))<margin){
      let side=Math.sign(aim-wind)||sign;
      if(Math.abs(aim-wind)<21&&dy>85)side=Math.sign(b.target-wind)||side;
      if(b.x<64)side=1;
      if(b.x>336)side=-1;
      aim=wind+side*margin;
    }
    b.target=clamp(aim,-71,71);
  }
  function trial(c,style){
    const b=create(style===1?163:style===2?237:200);
    for(let i=0;!b.done&&i<18000;i++){
      if(i%[5,22,36][style]===0)pilot(c,b,style);
      step(c,b);
    }
    return b;
  }
  function sample(r,t){
    const k=Math.min(t*10,r.trail.length-1), i=Math.floor(k), a=r.trail[i], b=r.trail[i+1]||a;
    return a.map((n,j)=>n+(b[j]-n)*(k-i));
  }
  function validTrack(run,passed){
    return Array.isArray(run.trail)&&run.trail.length>0&&
      run.trail.every(p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite))&&
      Array.isArray(run.splits)&&run.splits.length===passed&&
      run.splits.every(t=>Number.isFinite(t)&&t>0&&t<=run.time);
  }
  function canResume(course,b){
    if(!b||b.done||!Number.isInteger(b.n)||!course.gates[b.n]||
      !Number.isSafeInteger(b.frames)||b.frames<0||!Number.isFinite(b.time)||b.time<0)return false;
    if(![b.x,b.y,b.h,b.v,b.target,b.hits,b.misses,b.stun,b.flash,b.trim,b.fast].every(Number.isFinite))return false;
    if(b.x<0||b.x>400||b.y<0||b.y>=course.gates[b.n].y||Math.abs(b.target)>74)return false;
    if(b.avoid&&(!Number.isFinite(b.avoid.y)||![-1,1].includes(b.avoid.side)))return false;
    if(b.sail!==undefined&&![-1,0,1].includes(b.sail))return false;
    if(b.miss&&!Number.isInteger(b.turnBack))return false;
    return validTrack(b,b.n);
  }
  function logbook(data){
    const db=data&&typeof data==='object'&&!Array.isArray(data)?data:{};
    const rows=Array.isArray(db.times)?db.times:[];
    db.times=courses.map(c=>{
      const r=rows[c.id];
      if(!Number.isFinite(r?.time)||r.time<=0||![1,2,3].includes(r.rank))return null;
      // An unreadable replay need not cost the player a best time or medal.
      return validTrack(r,c.gates.length)?r:{time:r.time,rank:r.rank};
    });
    if(!Array.isArray(db.cup)||db.cup.length>courses.length||db.cup.some(v=>![1,2,3].includes(v)))db.cup=[];
    if(!Number.isInteger(db.trophy)||db.trophy<0||db.trophy>courses.length*3)db.trophy=0;
    db.show=db.show!==false;
    return db;
  }
  return {logbook,canResume,courses,air,flow,polar,wrap,step,sample,create,preview,trial,pilot,clamp,rad,dt};
})();
if(typeof module!=="undefined")module.exports=Sea;

