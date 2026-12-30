/* Model units are tabletop coordinates (540 x 440). Rendering projects y only. */
const TableTrick = (() => {
  'use strict';
  const clamp = (a, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, a));
  const len = Math.hypot;
  const dt = 1 / 120, gain=1.23;
  // Footprint, mass, friction acceleration on linen, rocking threshold.
  const types = {
    plate: [86, 3, 1230, Infinity],
    mug: [46, 1.2, 1650, 27],
    juice: [35, .82, 1590, 18],
    cake: [76, 2.8, 1490, 11.5],
    wine: [31, .65, 1670, 10],
    cat: [86, 5, 1050, 6.5],
    jam: [36, 1.4, 3550, 32]
  };
  const levels = [
    [['plate',-76,24], ['mug',76,-75], ['juice',137,109]],
    [['cake',-42,36], ['mug',125,66], ['juice',-167,-68]],
    [['wine',-176,-70], ['wine',-98,102], ['plate',10,-38], ['wine',132,78], ['wine',184,-86]],
    [['plate',-88,25], ['mug',118,70], ['mug',60,-86]],
    [['cat',-70,16], ['mug',110,83], ['juice',149,-72]],
    [['jam',201,24], ['mug',-116,-36], ['plate',9,75]],
    [['juice',-187,101], ['cake',-32,-46], ['cake',140,110], ['wine',-174,-86]],
    [['wine',-149,-106], ['wine',-80,-100], ['wine',21,-52], ['wine',110,-12], ['wine',169,87], ['mug',-104,109]],
    [['cake',-86,85], ['wine',98,-45], ['mug',142,120], ['juice',-156,-90]],
    [['cat',32,44], ['wine',-141,91], ['juice',164,-77], ['mug',-75,-88]],
    [['jam',-54,138], ['wine',137,103], ['mug',-163,42], ['cake',29,-46]],
    [['cake',-96,55], ['cat',95,-57], ['wine',155,133], ['jam',-209,-102]]
  ];
  const layers = [1,1,1,2,1,1,1,1,3,2,1,2];
  function create(id) {
    return {id, left:layers[id], pulls:0, x:0, y:0, a:0, vx:0, vy:0, w:0, clear:false, fade:0,
      path:0, lever:0, sx:1, sy:1, shear:0, peak:0, shake:0, time:0, rest:0, hits:0,
      dishes:levels[id].map(([k,x,y]) => ({
        k,x,y, vx:0,vy:0, tx:0,ty:0, ux:0,uy:0, drift:0, peak:0, hit:0, tipped:false, fall:0,
        spin:0, dx:0,dy:0, tip:0,
        ...(k==='cake' ? {mx:0,my:0,mvx:0,mvy:0,hx:0,hy:0,hvx:0,hvy:0,split:1} : {})
      }))};
  }
  function signedDistance(x,y,hx,hy,r) {
    const u=Math.abs(x)-hx+r, v=Math.abs(y)-hy+r;
    return len(Math.max(0,u),Math.max(0,v))+Math.min(0,Math.max(u,v))-r;
  }
  function local(s,x,y) {
    const c=Math.cos(s.a), b=Math.sin(s.a);
    x-=s.x; y-=s.y;
    const u=x*c+y*b, v=y*c-x*b, det=s.sx*s.sy-s.shear*s.shear;
    return [(s.sy*u-s.shear*v)/det, (s.sx*v-s.shear*u)/det];
  }
  function edge(s,x,y) {
    const [u,v]=local(s,x,y);
    return signedDistance(u,v,278,228,58);
  }
  function grab(s,x,y) {
    const [u,v]=local(s,x,y);
    return !s.clear && signedDistance(u,v-23,283,254,50)<12;
  }
  function start(s,x,y,partner) {
    // Equal parallel pulls act at their midpoint. Only the grip spacing
    // across the pull keeps the linen taut. Pulling along it still gathers.
    const paired=partner&&grab(s,partner.x,partner.y)&&len(partner.x-x,partner.y-y)>32;
    s.pairX=paired?partner.x-x:0;
    s.pairY=paired?partner.y-y:0;
    s.span=0;
    s.gx=x+s.pairX/2-s.x; s.gy=y+s.pairY/2-s.y;
    s.hand=true; s.hx=x; s.hy=y;
    s.path=0; s.lever=0; s.shake=0; s.peak=0; s.rest=0;
    s.pulls++;
  }
  // Separating axes of the two rounded rectangles. A very small corner
  // contact can remain when the cloth has stopped. Test the corners too.
  function separated(s) {
    const c=Math.cos(s.a), b=Math.sin(s.a);
    const ac=Math.abs(c), ab=Math.abs(b);
    if (Math.abs(s.x)>324+220*ac+170*ab || Math.abs(s.y)>274+220*ab+170*ac ||
        Math.abs(c*s.x+b*s.y)>340+208*ac+158*ab || Math.abs(c*s.y-b*s.x)>290+158*ac+208*ab) return true;
    for (const i of [-1,1]) for (const j of [-1,1]) {
      if (edge(s,i*208,j*158)<55 ||
        signedDistance(s.x+i*220*c-j*170*b,s.y+i*220*b+j*170*c,270,220,62)<51) return false;
    }
    return true;
  }
  function release(s) {
    s.hand=false;
    const gain=clamp((s.path-24)/117)*1.25;
    const f=Math.min(gain,5100/Math.max(1,len(s.vx,s.vy)));
    s.vx*=f; s.vy*=f; s.w*=f;
  }
  function kick(p,x,y) {
    p.ux-=x; p.uy-=y;
    if(p.k==='cake') {p.mvx-=x; p.mvy-=y}
  }
  // The upper tier rides on the middle tier. Pastry and icing damp relative
  // movement, but a sharp reversal can send the top past its support first.
  function stack(p) {
    const ax=(-235*p.mx-17*p.mvx)*dt, ay=(-235*p.my-17*p.mvy)*dt;
    p.mvx+=ax; p.mvy+=ay; p.mx+=p.mvx*dt; p.my+=p.mvy*dt;
    p.hvx-=ax+(141*p.hx+10*p.hvx)*dt;
    p.hvy-=ay+(141*p.hy+10*p.hvy)*dt;
    p.hx+=p.hvx*dt; p.hy+=p.hvy*dt;
    const bottom=len(p.mx,p.my), top=len(p.hx,p.hy);
    if(!p.tipped && (bottom>11 || top>12.8)) {
      p.tipped=true;
      p.split=bottom/11>top/12.8?1:2;
      p.dx=p.split===1?p.mx/bottom:p.hx/top;
      p.dy=p.split===1?p.my/bottom:p.hy/top;
    }
    return Math.max(bottom,top)>.55 || Math.max(len(p.mvx,p.mvy),len(p.hvx,p.hvy))>8;
  }
  function collide(s,p,q) {
    if (p.fall || q.fall) return;
    const x=q.x-p.x,y=q.y-p.y,d=len(x,y)||.0001;
    const [r,m]=types[p.k], [r2,m2]=types[q.k];
    if (d>=r+r2) return;
    const nx=x/d, ny=y/d, depth=r+r2-d;
    const push=m2/(m+m2), ip=depth*push, iq=depth-ip;
    p.x-=nx*ip; p.y-=ny*ip; q.x+=nx*iq; q.y+=ny*iq;
    const rel=(p.vx-q.vx)*nx+(p.vy-q.vy)*ny;
    if(rel<=0) return;
    const a=rel*1.36*push, b=rel*1.36-a;
    p.vx-=a*nx; p.vy-=a*ny; q.vx+=b*nx; q.vy+=b*ny;
    kick(p,-a*2*nx,-a*2*ny); kick(q,b*2*nx,b*2*ny);
    if(rel>72) {
      p.hit=q.hit=.26; s.hits++;
      p.spin-=ny*.09; q.spin+=nx*.09;
      for(const item of [p,q]) if(item.k==='cat') item.tipped=true;
    }
  }
  function step(s,dx,dy) {
    const held=dx!==undefined;
    const oldX=s.sx, oldY=s.sy, oldShear=s.shear;
    s.time+=dt;
    if(!s.clear) {
      if(held) {
        const dist=len(dx,dy), scale=Math.min(1,dt*5300/(dist||1));
        const vx=dx/dt*scale, vy=dy/dt*scale;
        const j=len(vx-s.vx,vy-s.vy);
        s.shake=clamp(s.shake*.83+j/5100);
        const cross=(s.gx*dy-s.gy*dx)/((dist||1)*270);
        s.lever+= (clamp(cross,-1,1)-s.lever)*.38;
        if(dist)s.span=clamp(Math.abs(s.pairX*dy-s.pairY*dx)/(dist*380));
        s.w=s.lever*len(vx,vy)*.00215;
        s.hx+=dx/gain; s.hy+=dy/gain;
        s.vx=vx; s.vy=vy; s.path+=dist;
      } else {
        const drag=Math.max(0,1-3020*dt/(len(s.vx,s.vy)||1));
        s.vx*=drag; s.vy*=drag; s.w*=drag*.945;
        s.shake*=.84;
      }
      // The weave gathers across the pull. The same deformation matrix
      // drives local coverage, fabric velocity at a foot and rendering.
      const speed=len(s.vx,s.vy);
      const angle=Math.atan2(s.vy,s.vx)-s.a;
      const sin=Math.sin(angle),cos=Math.cos(angle);
      const fold=.155*clamp(speed/2250)*clamp(s.path/135)*(1-.8*(s.span||0));
      s.sx+=(1-fold*sin*sin-s.sx)*.19;
      s.sy+=(1-fold*cos*cos-s.sy)*.19;
      s.shear+=(fold*sin*cos-s.shear)*.19;
      s.peak=Math.max(s.peak,speed);
      s.x+=s.vx*dt; s.y+=s.vy*dt; s.a+=s.w*dt;
      if(separated(s)) {s.clear=true; s.vx=s.vy=s.w=0}
    } else s.fade+=dt;

    let moving=false;
    for (const p of s.dishes) {
      p.hit=Math.max(0,p.hit-dt);
      if(p.fall) {
        if(p.fall>.53) continue;
        p.fall+=dt;
        p.x+=p.vx*dt; p.y+=p.vy*dt;
        if(p.fall<.53) moving=true;
        continue;
      }
      const [r,,mu]=types[p.k];
      // Integrate contact over the foot rather than switching the friction
      // direction abruptly as the centre passes the hem.
      const extent=r*(p.k==='wine'?.61:.84);
      const f=s.clear?0:clamp(.5-edge(s,p.x,p.y)/(2*extent));
      const [u,v]=local(s,p.x,p.y);
      const du=((s.sx-oldX)*u+(s.shear-oldShear)*v)/dt;
      const dv=((s.sy-oldY)*v+(s.shear-oldShear)*u)/dt;
      const c=Math.cos(s.a),b=Math.sin(s.a);
      const fx=s.vx-(p.y-s.y)*s.w+c*du-b*dv;
      const fy=s.vy+(p.x-s.x)*s.w+c*dv+b*du;
      const raised=1+Math.abs(s.lever)*.67+s.shake*.2;
      const speed=len(fx-p.vx,fy-p.vy)||1;
      const drag=Math.min(1,mu*raised*f*dt/speed);
      const ax=(fx-p.vx)*drag, ay=(fy-p.vy)*drag;
      p.vx+=ax; p.vy+=ay;
      const brake=Math.min(1,(1-f)*(s.left>1?1340:1910)*dt/(len(p.vx,p.vy)||1));
      kick(p,ax-p.vx*brake,ay-p.vy*brake);
      p.vx*=1-brake; p.vy*=1-brake;
      p.x+=p.vx*dt; p.y+=p.vy*dt;
      p.spin+=s.w*f*dt*.4;
    }
    for(let i=0;i<s.dishes.length;i++)
      for(let j=i+1;j<s.dishes.length;j++) collide(s,s.dishes[i],s.dishes[j]);
    s.dishes.forEach((p,i)=>{
      if(p.fall) return;
      const [r,,,limit]=types[p.k];
      const [,x,y]=levels[s.id][i];
      p.drift=Math.max(p.drift,len(p.x-x,p.y-y));
      const rim=signedDistance(p.x,p.y,270,220,62);
      if(rim>0) { p.fall=dt; p.vx*=.54; p.vy*=.54; moving=true; return }
      // Integration of a damped rocking mode. Once over the balance point
      // the direction is latched, and the cake separates along that axis.
      const soft=p.k==='cake';
      if(soft && stack(p)) moving=true;
      const k=soft?151:206, damp=soft?9:12;
      p.ux-=(p.tx*k+p.ux*damp)*dt;
      p.uy-=(p.ty*k+p.uy*damp)*dt;
      p.tx+=p.ux*dt; p.ty+=p.uy*dt;
      const tilt=len(p.tx,p.ty);
      p.peak=Math.max(p.peak,tilt);
      if(!p.tipped && (tilt>limit || (p.k==='cat' && p.drift>36) ||
         (p.k==='wine' && rim>-r*.16))) {
        p.tipped=true; p.dx=p.tx/(tilt||1); p.dy=p.ty/(tilt||1);
      }
      if(p.tipped) p.tip=Math.min(1,p.tip+dt*3.8);
      if(len(p.vx,p.vy)>1 || tilt>.38 || len(p.ux,p.uy)>6 || p.hit || (p.tipped && p.tip<1)) moving=true;
    });
    if(moving || s.vx || s.vy || (s.clear && s.fade<.23)) s.rest=0;
    else s.rest+=dt;
    return s.rest>.075;
  }
  function settle(s) {
    s.sx=s.sy=1; s.shear=0;
    for(const p of s.dishes) {
      p.tx=p.ty=p.ux=p.uy=p.vx=p.vy=0;
      if(p.k==='cake') p.mx=p.my=p.mvx=p.mvy=p.hx=p.hy=p.hvx=p.hvy=0;
    }
    if(s.clear && s.left>1) {
      s.left--; s.clear=false;
      s.x=s.y=s.a=s.fade=0;
    }
  }
  function result(s) {
    const target=s.dishes.find(p=>p.k==='jam');
    const kept=s.dishes.filter(p=>p.k!=='jam');
    const lost=kept.filter(p=>p.fall || p.tipped);
    const slip=Math.max(...kept.map(p=>p.drift));
    const ok=!lost.length && (!target || !!target.fall);
    const smooth=Math.max(...kept.map(p=>p.peak/types[p.k][3]));
    const penalty=Math.max(0,slip-5)*.69+Math.max(0,smooth-.5)*23+
      (s.pulls-layers[s.id])*6+s.hits*5;
    const score=ok?clamp(100-Math.round(penalty),50,100):
      Math.round(45*(kept.length-lost.length+(target?.fall?1:0))/s.dishes.length);
    return {ok,score, stars:ok?score>=92?3:score>=73?2:1:0,slip:Math.round(slip),safe:kept.length-lost.length,total:kept.length,
      reason:lost.length?(lost.some(p=>p.fall)?'dropped':lost.some(p=>p.k==='cat')?'awake':
        lost.some(p=>p.k==='cake')?'split':'spill'):!ok?'jarLeft':score>=92?'bravo':'clear'};
  }
  return {dt,gain,levels,layers,types,create,grab,local,edge,start,step,release,settle,result,clamp};
})();
if(typeof module!=='undefined') module.exports=TableTrick;
