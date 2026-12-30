/* Distances on a planet are angles, in radians. The ball always moves in the
   local tangent plane. The camera, texture and physics use the same frame. */
const Orbit = (() => {
  'use strict';
  const {sin,cos,acos,sqrt,exp,atan2,hypot,min,max,PI} = Math;
  const TAU = 2*PI, clamp=(a,b,c)=>max(b,min(c,a));
  const mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
  const add=(a,b,s=1)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s];
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const length=a=>sqrt(dot(a,a)), unit=a=>mul(a,1/(length(a)||1));
  const project=(a,n)=>add(a,n,-dot(a,n));
  const tangent=(a,b)=>unit(project(b,a));
  const distance=(a,b)=>acos(clamp(dot(a,b),-1,1));
  const arc=(a,v,r)=>add(mul(a,cos(r)),v,sin(r));
  const point=(x,y=0)=>[sin(x)*cos(y),sin(y),cos(x)*cos(y)];
  function rotate(v,axis,r) {
    return add(add(mul(v,cos(r)),cross(axis,v),sin(r)),axis,dot(axis,v)*(1-cos(r)));
  }
  function transfer(v,a,b) {
    const axis=cross(a,b);
    if(length(axis)<1e-6) return project(v,b);
    return rotate(v,unit(axis),distance(a,b));
  }
  function frame(z,up=[0,1,0]) {
    const x=unit(cross(Math.abs(dot(up,z))>.99999?[0,0,1]:up,z));
    return [x,cross(z,x),z];
  }
  const pose=angle=>[[cos(angle),-sin(angle),0],[sin(angle),cos(angle),0],[0,0,1]];
  const seed=n=>()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296};
  const DT=1/120, BALL=.071, CUP=.106, MAX_SPEED=2.48;
  // Half-length, theme, tilt, fairway bends, material patches, obstacles.
  // Ellipses are defined in a tangent frame and mapped back to the sphere.
  const plans=[
    [1,'sand',[.60,0,.54,.045,
      [['sand',.12,-.61,.403,.235,.13],['water',-.63,.69,.41,.26,-.32],['sand',1.04,.59,.25,.14,-.5]]]],
    [2,'sand',[.83,1,.32,-.06,
      [['sand',-.10,.11,.36,.34,.1],['sand',.86,-.62,.52,.28,.28],['water',-.96,.7,.52,.33]],
      [[.39,.47,.105]]]],
    [2,'water',[.91,2,.64,.31,
      [['water',-.01,-.26,.32,.57,.1],['sand',.67,.61,.44,.25,-.21],['water',-1.12,.78,.36,.34]],
      [[-.42,-.67,.12],[.58,-.69,.105]]]],
    [1,'ice',[1.02,3,.45,-.12,
      [['ice',-.14,.09,.76,.36,-.18],['water',.26,.75,.5,.34,.34],['water',-.74,-.68,.34,.28]],
      [[-.22,-.45,.118],[.55,.48,.09]]]],
    [2,'hill',[.95,0,.30,-.24,
      [['sand',.62,.54,.45,.26,.7],['water',-.38,-.77,.48,.32]],
      [[-.53,.45,.12],[.37,-.45,.12]],[[.02,.12,.45,.185]]]],
    [2,'bounce',[1,4,.63,.26,
      [['water',.14,-.55,.60,.28,-.25],['sand',-.75,.59,.37,.20]],
      [[0,0,.158,1],[-.3,.66,.148,1],[.48,.68,.108],[.86,-.48,.11]]]],
    [1,'gate',[1.14,2,.34,-.13,
      [['water',0,0,.33,1.24,.02],['sand',.9,.73,.41,.3]],
      [[.77,-.5,.137],[-.87,.55,.12]],[],[-.53,-.07,.58,-.065]]],
    [2,'ice',[1.23,3,.52,.14,
      [['ice',-.69,.18,.39,.41],['ice',.64,-.09,.46,.5],['water',.4,.75,.53,.31],['sand',-.38,-.72,.47,.31]],
      [[.29,-.28,.11],[-.18,.58,.13,1]],[[.04,.08,.34,.146]]]],
    [2,'gate',[1.19,4,.50,.20,
      [['water',0,0,.4,1.14,-.21],['sand',-.83,-.56,.55,.30]],
      [[.79,.12,.111,1],[-.42,-.37,.10],[.66,-.67,.10]],[],[-.63,.35,.62,-.31]]],
    [2,'jump',[.78,1,.52,.08,
      [['sand',-.11,-.39,.32,.41],['water',-.31,.73,.52,.23]],[[.35,.41,.105]]],
      [.81,3,.44,-.11,[['ice',-.14,.05,.51,.41],['water',-.45,-.75,.49,.28]],[[.14,.6,.125]]]],
    [3,'jump',[.99,2,.41,-.1,
      [['water',.05,.09,.33,.95,.02],['sand',-.82,.65,.43,.23]],[[.52,.47,.105]],[],[-.56,.16,.55,.19]],
      [.96,4,.61,-.26,[['water',0,.22,.35,.50],['sand',.81,-.62,.37,.26]],
      [[-.44,-.69,.138,1],[.56,.61,.117]]]],
    [4,'jump',[1.12,0,.49,.2,
      [['water',.39,-.44,.48,.35,.51],['sand',-.61,-.57,.41,.25]],[[.46,.59,.13,1],[-.61,.61,.12]],[[0,.01,.42,.17]]],
      [1.25,3,.33,-.29,[['ice',-.66,-.16,.5,.38,-.34],['water',.08,.23,.34,.60,.14],['sand',.86,.66,.4,.21]],
      [[-.56,.51,.12],[.52,-.63,.121,1],[.80,.08,.105]]]]
  ];
  function patch([type,x,y,w,h,rot=0],index) {
    const p=point(x,y),basis=frame(p),u=rotate(basis[0],p,rot),v=cross(p,u);
    const factor=a=>1+.077*sin(a*3+index)+.047*cos(a*2+index)+.031*cos(5*a+1);
    return {type,p,w,h,limit:cos(max(w,h)*1.17),
      at(a,r=1) {
        const t=add(mul(u,w*cos(a)),v,h*sin(a));
        return arc(p,unit(t),length(t)*factor(a)*r);
      },
      contains(q) {
        const z=dot(p,q);
        if(z<this.limit) return false;
        const a=dot(u,q)/w,b=dot(v,q)/h;
        return hypot(a,b)*(z>.99999?1:acos(z)/sqrt(1-z*z))<factor(atan2(b,a));
      }
    };
  }
  function planet(index,side=0) {
    const [d,theme,tilt,bend,areas,rocks=[],humps=[],portals]=plans[index][2+side];
    const start=point(-d),end=point(d),launch=!side&&plans[index].length>3;
    const patches=areas.map(patch),hills=humps.map(([x,y,r,h])=>({p:point(x,y),r,h}));
    const gates=portals?[point(...portals.slice(0,2)),point(...portals.slice(2))]:[];
    const objects=rocks.map(([x,y,r,b])=>({p:point(x,y),r,kind:b?'pad':'rock'}));
    const random=seed(1234+index*3377+side);
    const center=x=>(bend+.065*sin(x/d*TAU))*(1+cos(PI*clamp(x/d,-1,1)))/2;
    const width=x=>.418+(.055*sin(5*x)+.034*cos(8*x+theme))*(.5+.5*cos(PI*clamp(x/d,-1,1)));
    function fair(x,y) {
      const ex=max(0,Math.abs(x)-d);
      return ex*ex+(y-center(x))**2 < width(x)**2;
    }
    function material(q) {
      const area=patches.find(a=>a.contains(q));
      if(area)return area.type;
      return fair(atan2(q[0],q[2]),Math.asin(clamp(q[1],-1,1)))?'grass':'rough';
    }
    function height(p) {
      let h=0;
      for(const m of hills)h+=m.h*exp((dot(p,m.p)-1)*3/(m.r*m.r));
      return h;
    }
    function tree(x,y,r) {
      const p=point(x,y);
      if(fair(x,y)||patches.some(m=>m.contains(p))||[start,end,...gates].some(q=>dot(q,p)>cos(.39))||
        objects.some(o=>dot(o.p,p)>cos(o.r+r+.052)))return;
      objects.push({kind:'tree',p,r,variant:random()});
    }
    if(index===0){
      [[-1.19,.38,.155],[-1.51,.21,.105],[.01,1.18,.154],[.98,1.13,.10],
       [.82,-.62,.157],[1.29,-.46,.09],[-.78,-.90,.124]].forEach(t=>tree(...t));
    }else {
      for(let i=0;i<11;i++)tree((random()-.5)*3.2,(i%2?-1:1)*(.48+random()*.81),.092+.071*random());
    }
    for(let i=0;i<(index?9:0);i++) tree((random()>.5?-1:1)*(1.85+random()*1.26),random()*2.35-1.17,.099+random()*.055);
    if(!index) [[-2.3,-.17,.15],[2.44,.36,.14],[2.71,-.61,.12],[-2.57,.69,.13],[-3,.26,.10]].forEach(t=>tree(...t));
    return {d,theme,tilt,bend,patches,hills,gates,objects,launch,start,end,center,width,fair,material,height,random};
  }
  // Fixed time step, tangent acceleration from the radial height gradient.
  // Retaining the samples also makes the preview identical at any frame rate.
  const friction={grass:1.42,rough:2.22,ice:.355,sand:5.35,water:9};
  function shoot(world,from,dir,power,curve=0) {
    // Side spin acts around the local normal, even on the far side.
    let spin=Math.sign(curve)*power;
    let p=from,v=mul(unit(project(dir,p)),MAX_SPEED*power),s=0,cool=0,lip=0,why='stop';
    let gated=world.gates.some(g=>dot(g,p)>cos(.143));
    const path=[{p,s}];
    for(let i=1;i<=780;i++) {
      const surface=world.material(p);
      for(const m of world.hills) {
        const slope=exp((dot(p,m.p)-1)*3/(m.r*m.r))*m.h*3/(m.r*m.r);
        v=add(v,project(m.p,p),-slope*DT*3.6);
      }
      const speed=min(3.1,length(v)-friction[surface]*DT);
      if(speed<.008)break;
      if(spin){
        if(surface==='sand')spin=0;
        else{
          v=rotate(v,p,spin*speed*DT*.78);
          spin*=exp(-DT*(surface==='ice'?.64:surface==='rough'?3.5:1.5));
        }
      }
      const a=speed*DT,dir=unit(v),last=p;
      p=arc(last,dir,a); s+=a;
      if(i%12===0)p=unit(p);
      v=mul(add(mul(dir,cos(a)),last,-sin(a)),speed);
      let event='',warp=null;
      for(const o of world.objects) {
        const radius=o.r*(o.kind==='tree'?.65:1)+BALL*.7;
        if(dot(o.p,p)<cos(radius))continue;
        const n=mul(tangent(p,o.p),-1);
        if(dot(v,n)<0) {
          const pad=o.kind==='pad';
          spin*=pad?-.6:-.24;
          v=add(v,n,-2*dot(v,n));
          v=mul(v,pad?min(2.78,speed*1.07+.66)/speed:.69);
          if(cool<=0){event=pad?'bounce':'hit'; cool=8}
        }
        const corrected=arc(o.p,tangent(o.p,p),radius+.0004);
        v=transfer(v,p,corrected);p=corrected;
      }
      if(world.gates.length) {
        const enter=world.gates.findIndex(g=>dot(g,p)>cos(.138));
        if(!gated&&enter>=0) {
          warp=p;p=world.gates[1-enter];v=mul(transfer(v,warp,p),.89);
          event='warp';gated=true;
        }
        if(enter<0)gated=false;
      }
      if(world.material(p)==='water')why='water';
      if(dot(p,world.end)>cos(world.launch?.154:CUP)&&lip<=0) {
        if(world.launch)why='launch';
        else if(speed<1.24)why='win';
        else {event='fast';lip=36;v=mul(v,.83)}
      }
      path.push({p,s,event,warp});
      if(why!=='stop')break;
      cool--;lip--;
    }
    return {path,why,final:p};
  }
  return {TAU,DT,BALL,CUP,plans,planet,shoot,seed,clamp,add,mul,dot,cross,unit,length,project,
    tangent,arc,point,distance,frame,pose,rotate,transfer};
})();
