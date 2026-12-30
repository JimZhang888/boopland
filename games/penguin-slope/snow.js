/* World coordinates in metres: x across the hill, s downhill, y up. */
(function(root) {
  'use strict';
  const dt = 1/180, gravity = 15, finish = 19, slope = .24;
  const clamp = (v,a,b) => Math.min(b, Math.max(a,v));
  const smooth = v => v*v*(3-2*v);

  // Each brush is a compact C1 height function. The ramp has a convex
  // approach and a tight rolled lip. Outside the patch the base is unchanged.
  function hill(course, edits) {
    const forms = (course.forms || []).concat(edits.filter(m=>m[0]<3));
    const pools = (course.pools || []).concat(edits.filter(m=>m[0]===4).map(([,x,s])=>[x,s,1.45,.85]));
    const fish = course.fish.concat(edits.filter(m=>m[0]===3).map(([,x,s])=>[x,s]));
    const rocks = course.rocks || [];
    const winds = course.free?edits.filter(m=>m[0]===6||m[0]===7):[];
    let end = course.end;
    for (const [type,x] of edits) if (type===5) end = x;
    function field(x,s) {
      const edge = Math.max(0,Math.abs(x)-4.25);
      let extra = .24*edge*edge;
      for (const m of forms) {
        const a = x-m[1], b = s-m[2], k = m[0];
        if (k===2) {
          if (b<=-2.45 || b>=.92 || Math.abs(a)>=2.45) continue;
          const cross = 1-smooth(clamp((Math.abs(a)-.48)/1.97,0,1));
          const profile = b<-.10 ? ((b+2.45)/2.35)**2 : b<.10 ?
            1+.085*(1-((b-.10)/.20)**2) : 1.085*(1-smooth((b-.10)/.82));
          extra += .98*profile*cross;
        } else {
          const q = (a/(m[4]||2.65))**2 + (b/(m[5]||3.5))**2;
          if (q<1) extra += (m[3]??(k===1?-.94:1.28))*(1-q)**3;
        }
      }
      return -s*slope+extra;
    }
    function water(x,s) {
      return pools.some(([u,v,w,h]) => ((x-u)/w)**2 + ((s-v)/h)**2 < 1);
    }
    return {field,fish,pools,rocks,end,water,course,winds};
  }

  // R = contact reaction / mass. Differentiate y = field(x,s) twice.
  // Curvature can reduce R to zero at a crest. In flight only gravity and
  // air drag act until the next downward intersection with the surface.
  function simulate(world) {
    const {field,course,end,fish,rocks,water,winds=[]} = world;
    let x = course.start || 0, s = 0, y = field(x,s);
    let vx = course.push || 0, vs = 3.55, vy = -vs*slope;
    let maxAir=0, caught=0, result='stuck', grounded=true, air=0;
    const points=[],events=[],times=fish.map(()=>Infinity);
    function record(t) {
      points.push({x,s,y,vx,vs,vy,t,air,caught});
    }
    record(0);
    for (let i=1; i<=1800; i++) {
      const t=i*dt;
      // Local crosswinds overlap and also steer a jump. At ground contact
      // project the force onto the same surface tangent as snow friction.
      let gust=0;
      for(const [kind,u,v] of winds){
        const r=((x-u)/1.75)**2+((s-v)/1.35)**2;
        if(r<1)gust+=(kind===6?8:-8)*(1-r)**2;
      }
      let ax=gust-.035*vx, as=-.035*vs, ay=-gravity;
      if (grounded) {
        const e=.008;
        const dx=(field(x+e,s)-field(x-e,s))/(2*e);
        const ds=(field(x,s+e)-field(x,s-e))/(2*e);
        const bend=(field(x+vx*dt,s+vs*dt)+field(x-vx*dt,s-vs*dt)-2*y)/(dt*dt);
        const dragX=gust-.56*vx, dragS=-.19*vs;
        const normal=(gravity+bend+dx*dragX+ds*dragS)/(1+dx*dx+ds*ds);
        vy = dx*vx+ds*vs;
        if (normal>0) {
          ax=dragX-dx*normal;
          as=dragS-ds*normal;
          ay=normal-gravity;
        } else {
          grounded=false;
          events.push({type:'fly',t,x,s,y});
        }
      }
      x+=(vx+.5*ax*dt)*dt;
      s+=(vs+.5*as*dt)*dt;
      y+=(vy+.5*ay*dt)*dt;
      vx+=ax*dt; vs+=as*dt; vy+=ay*dt;
      const ground=field(x,s);
      const wet=water(x,s);
      if (!grounded && y<=ground && !wet) {
        const dx=(field(x+.01,s)-field(x-.01,s))*50;
        const ds=(field(x,s+.01)-field(x,s-.01))*50;
        const speed=Math.max(0,dx*vx+ds*vs-vy)/(1+dx*dx+ds*ds);
        vx-=speed*dx; vs-=speed*ds; vy+=speed;
        grounded=true;
        if(speed>1) events.push({type:'land',t,x,s,y:ground,speed});
      }
      if (grounded) y=ground;
      air=Math.max(0,y-ground);
      maxAir=Math.max(maxAir,air);
      for(let j=0;j<fish.length;j++) {
        const [u,v,z=0]=fish[j];
        if (times[j]===Infinity && (x-u)**2+(s-v)**2<.94**2 && Math.abs(air-z)<1.06) {
          times[j]=t; caught++;
          events.push({type:'fish',t,x:u,s:v,y:field(u,v)+z,index:j});
        }
      }
      if (wet && air<.035) result='splash';
      else if (Math.abs(x)>5.65 || s<-1.1) result='edge';
      else if (rocks.some(([u,v,r])=>(x-u)**2+(s-v)**2<(r+.26)**2 && air<1.4*r)) result='bump';
      else if (s>=finish) {
        result=Math.abs(x-end)>(course.width||1.35)?'miss':caught<fish.length?'hungry':'win';
      } else if (i<1800 && (s>=0 || vs>0)) {
        if(i%2===0) record(t);
        continue;
      }
      record(t);
      break;
    }
    const last=points[points.length-1];
    return {points,events,times,result,last,duration:last.t,maxAir};
  }
  const api={hill,simulate,dt,finish,slope,clamp};
  if(typeof module!=='undefined') module.exports=api;
  else root.Snow=api;
})(globalThis);