'use strict';
// Units are body-relative. Clock rates change with the platform, not the viewport.
const Dive = (() => {
  const clamp = (v, min=0, max=1) => Math.min(max,Math.max(min,v));
  const pool = {
    3: [1.85, 245, 180], 5: [2.12, 296, 235], 7.5: [2.48, 340, 300],
    10: [2.86, 388, 365], 15: [3.38, 427, 470]
  };
  // Fraction of airtime and required shape (0 straight, 1 tucked).
  const course = [
    [3,.5,34], [3,1,30], [5,1.5,28], [5,1,26,[[.33,0]]],
    [7.5,2,24,[[.53,1]]], [7.5,1.5,23,[[.43,0]],-1],
    [10,2.5,22], [7.5,1,21,[[.23,1],[.5,0]],-1],
    [10,2,20,[[.3,1],[.52,0],[.67,1]]],
    [15,3,19,[[.48,0]],-1], [15,2.5,17,[[.26,0],[.47,1],[.7,0]]],
    [15,3.5,15,[[.24,1],[.5,0],[.73,1]],-1]
  ];
  function plan(mode,index,height,reverse) {
    const [h,n,limit,marks=[],dir=1] = mode==='course' ? course[index] :
      [mode==='cup' ? [5,10,15][index] : height, 0, 32, [], reverse?-1:1];
    const [T,max,drop]=pool[h];
    return {mode,index,h,T,max,drop,limit,marks,dir,goal:n*360,base:26,range:Math.ceil(max*T/180)*180};
  }
  const start=()=>({t:0,a:0,b:0,v:26,held:false,checks:[]});
  // Analytical integration of the tuck response. Opening takes time, so the
  // extra angle after release is proportional to the current angular speed.
  function evolve(p,s,dt,down) {
    const d=typeof down==='number'?clamp(down):down?1:0;
    const k=d>s.b?.084:.115;
    const b=d+(s.b-d)*Math.exp(-dt/k);
    const a=s.a+p.base*dt+(p.max-p.base)*(d*dt+k*(s.b-b));
    return {t:s.t+dt,b,a,v:p.base+(p.max-p.base)*b,held:d>0,pressure:d,checks:s.checks};
  }
  function predict(p,s) {
    return evolve(p,s,Math.max(0,p.T-s.t),false).a;
  }
  function aim(p,a) {return p.goal||Math.max(180,180*Math.round(a/180))}
  function point(p,t) {
    const u=t/p.T;
    return (p.drop+215)*u*u-215*u;
  }
  // Segment endpoints are shared by drawing and first-contact detection.
  function pose(b,idle=0,twitch=0) {
    const sin=Math.sin, cos=Math.cos, k=b*.89;
    const hip=[-b*16,3+9*b];
    const shoulder=[hip[0]+sin(k*.64)*31,hip[1]-cos(k*.64)*31];
    const head=[shoulder[0]+sin(k*.89)*15+2,shoulder[1]-cos(k*.89)*15];
    function side(i) {
      const kneeA=b*2.09+idle*(.48+i*.14)+.06*i+twitch*i;
      const shinA=-b*.82-idle*(.49-i*.11)+.06*i+twitch*i*.7;
      const knee=[hip[0]+sin(kneeA)*25,hip[1]+cos(kneeA)*25];
      const foot=[knee[0]+sin(shinA)*24,knee[1]+cos(shinA)*24];
      const toe=[foot[0]+(3+idle*7)-b*5,foot[1]+6-idle*5];
      const reach=[shoulder[0]+i*3-1,shoulder[1]-49];
      const hand=[reach[0]*(1-b)+(knee[0]+2)*b+idle*(-33-i*7)+twitch*i*28,
        reach[1]*(1-b)+(knee[1]+10)*b+idle*(59+i*11)+twitch*30];
      const elbow=[(shoulder[0]+hand[0])*.5-4*b-idle*4-i*(13-11*b),
        (shoulder[1]+hand[1])*.5+12*b+idle*4];
      return {knee,foot,toe,elbow,hand};
    }
    return {hip,shoulder,head,near:side(1),far:side(-1)};
  }
  function edge(s) {
    const j=pose(s.b), a=s.a*Math.PI/180;
    const y=([x,y])=>x*Math.sin(a)+y*Math.cos(a);
    return Math.max(y(j.head)+17,y(j.hip)+8,...[j.near,j.far].flatMap(o=>
      [y(o.toe)+3,y(o.knee)+3,y(o.hand)+3,y(o.elbow)+3]));
  }
  function step(p,s,dt,down) {
    if (s.hit) return s;
    let r=evolve(p,s,dt,down);
    const mark=p.marks[s.checks.length];
    if(mark&&r.t>=mark[0]*p.T){
      const b=evolve(p,s,mark[0]*p.T-s.t,down).b;
      r.checks=[...s.checks,mark[1]?b>=.65:b<=.35];
    }
    if (r.t>=p.T-.04) {
      const wet=q=>point(p,q.t)-p.drop+edge(q)>=80;
      if(wet(r)){
        let lo=0, hi=dt;
        for(let i=0;i<10;i++){
          const m=(lo+hi)/2;
          if(wet(evolve(p,s,m,down))) hi=m; else lo=m;
        }
        r=evolve(p,s,hi,down);
        r.hit=true;
      }
    }
    return r;
  }
  function judge(p,s,used=[]) {
    const target=aim(p,s.a), diff=s.a-target, err=Math.abs(diff);
    const angle=Math.abs(s.a-180*Math.round(s.a/180));
    const splash=clamp(.86*Math.sin(angle*Math.PI/180)+.79*s.b);
    const missed=s.checks.includes(false), repeat=used.includes(target);
    const pass=err<=p.limit&&s.b<=.22&&!missed&&!repeat;
    const why=s.b>.22?'folded':err>p.limit?(diff<0?'short':'over'):missed?'markFail':repeat?'repeat':err>5?(diff<0?'later':'earlier'):'needle';
    const spin=pass?40:0;
    const line=Math.round(400*clamp(1-angle/65))/10;
    const water=Math.round(200*(1-splash))/10;
    const factor=p.goal?1:1+Math.max(0,target/180-1)*.16;
    const score=pass?Math.round((spin+line+water)*factor*10)/10:0;
    return {target,diff,angle,splash,pass,why,score,factor,spin,line,water,
      medal:pass?1+(err<=12)+(err<=4&&s.b<.06):0};
  }
  return {clamp,pool,course,plan,start,pose,step,point,judge,predict,aim,edge};
})();
