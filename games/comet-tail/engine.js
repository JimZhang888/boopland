(() => {
  'use strict';
  const W=560, H=400, R=11, STEP=1/120, RUN=281, PICK=28, HIT=21, NEAR=34, SAFE=.56;
  const EPS=1e-7, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function random(s) {
    s.seed = (Math.imul(s.seed,1664525)+1013904223)>>>0;
    return s.seed / 4294967296;
  }
  const point=p=>({x:p.x,y:p.y});
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  function railDist(p,[x,y,u,v]) {
    const dx=u-x, dy=v-y, k=clamp(((p.x-x)*dx+(p.y-y)*dy)/(dx*dx+dy*dy),0,1);
    return Math.hypot(p.x-x-k*dx,p.y-y-k*dy);
  }
  // Earliest contact along a segment, including a starting overlap.
  function contact(x,y,dx,dy,r,t) {
    const c=x*x+y*y-r*r;
    if(c<=EPS) return 0;
    const b=x*dx+y*dy, a=dx*dx+dy*dy, d=b*b-a*c;
    if(b>=0 || d<0 || a===0) return Infinity;
    const hit=c/(-b+Math.sqrt(d));
    return hit<=t+EPS ? Math.min(hit,t) : Infinity;
  }
  function more(s) {
    while(s.stars.length<3) {
      const clear=p=>dist(s.bunny,p)>=95 && !s.stars.some(q=>dist(q,p)<94) &&
        !s.rails.some(l=>railDist(p,l)<42) && !s.cups.some(c=>dist(c,p)<61);
      let p;
      for(let tries=0;tries<90;tries++) {
        const candidate={x:60+random(s)*440,y:61+random(s)*278};
        if(tries<60 && dist(candidate,s.stars.at(-1)||s.bunny)<190)continue;
        if(clear(candidate)){p=candidate;break}
      }
      // A run of unlucky samples must not put a spawn inside a mirror.
      if(!p){
        for(let y=52;y<=348&&!p;y+=16)for(let x=52;x<=508;x+=16){
          if(clear({x,y})){p={x,y};break}
        }
      }
      s.stars.push(p);
    }
  }
  function start(index,seed) {
    const route=window.CometRoutes[index];
    const s={
      index, initial:seed>>>0, seed:seed>>>0, t:0, count:0, near:0, caught:0, balls:[],
      bunny:point(route?.home||{x:86,y:305}), stars:route?route.stars.map(point):[],
      rails:route?route.rails:[], cups:route?route.cups.map(point):[],
      speed:route?.speed||143, dead:0, won:false, assisted:false, track:[]
    };
    if(!route){
      s.rails=[[[202,128,282,221],[354,241,431,318]],[[116,276,224,195],[323,139,411,78]],[[235,267,348,149]],[[186,86,114,168],[392,173,471,263]]][Math.floor(random(s)*4)];
      s.cups=[{x:458,y:101},{x:281,y:318}];
      more(s);
    }
    return s;
  }
  // Earliest wall, mirror capsule (including round ends) or open pocket.
  function impact(s,b,t) {
    let time=t, hit=false, nx=0, ny=0, cup=null;
    const test=(u,x,y,c=null)=>{
      if(u< -EPS || u>time+EPS || (!c && b.dx*x+b.dy*y>=-EPS))return;
      u=clamp(u,0,time);
      if(hit && !c && !cup && Math.abs(u-time)<EPS) {
        if(Math.abs(nx*x+ny*y)<EPS) { // exact corner
          const speed=Math.hypot(b.dx,b.dy);
          nx=-b.dx/speed; ny=-b.dy/speed;
        }
        return;
      }
      time=u; nx=x; ny=y; hit=true; cup=c;
    };
    if(b.dx>0)test((W-R-b.x)/b.dx,-1,0);
    if(b.dx<0)test((R-b.x)/b.dx,1,0);
    if(b.dy>0)test((H-R-b.y)/b.dy,0,-1);
    if(b.dy<0)test((R-b.y)/b.dy,0,1);
    for(const [x,y,u,v] of s.rails) {
      const radius=R+5, length=Math.hypot(u-x,v-y), ax=(u-x)/length, ay=(v-y)/length;
      const d=(b.y-y)*ax-(b.x-x)*ay, vn=b.dy*ax-b.dx*ay;
      if(Math.abs(vn)>EPS){
        const sign=vn<0?1:-1, at=(sign*radius-d)/vn;
        const along=(b.x-x+b.dx*at)*ax+(b.y-y+b.dy*at)*ay;
        if(along>=0 && along<=length)test(at,-sign*ay,sign*ax);
      }
      for(let i=0;i<2;i++){
        const rx=b.x-(i?u:x), ry=b.y-(i?v:y);
        const at=contact(rx,ry,b.dx,b.dy,radius,time);
        if(at!==Infinity){
          const a=rx+b.dx*at, h=ry+b.dy*at, len=Math.hypot(a,h)||1;
          test(at,a/len,h/len);
        }
      }
    }
    for(const c of s.cups) if(!c.used)test(contact(b.x-c.x,b.y-c.y,b.dx,b.dy,18,time),0,0,c);
    return {time,hit,nx,ny,cup};
  }
  function reflect(b,{nx,ny}) {
    const dot=2*(nx*b.dx+ny*b.dy);
    b.dx-=dot*nx; b.dy-=dot*ny;
  }
  function project(s,body,seconds) {
    const b={...body}, points=[point(b)];
    for(let i=0;i<5 && seconds>EPS;i++){
      const ev=impact(s,b,seconds);
      b.x+=b.dx*ev.time; b.y+=b.dy*ev.time;
      points.push(point(b));
      seconds-=ev.time;
      if(!ev.hit || ev.cup)break;
      reflect(b,ev);
    }
    return points;
  }
  const REACH=114;
  function incoming(s){
    if(!s.charged || s.dead || s.won)return null;
    let closest=REACH,body=null;
    for(const b of s.balls){
      const d=dist(s.bunny,b);
      if(!b.live||d>closest||d<=HIT)continue;
      if((s.bunny.x-b.x)*b.dx+(s.bunny.y-b.y)*b.dy<=0)continue;
      closest=d;body=b;
    }
    return body;
  }
  // Deflect only the nearest inbound star. Reflect its heading about
  // the tangent to the rabbit's ring so the player's position matters.
  function deflect(s){
    const b=incoming(s);
    if(!b)return false;
    const d=dist(s.bunny,b);
    reflect(b,{nx:(b.x-s.bunny.x)/d,ny:(b.y-s.bunny.y)/d});
    b.path.push({...point(b),t:s.t});
    if(b.path.length>14)b.path.shift();
    s.charged=false;s.parry={...point(b),t:s.t};
    return true;
  }
  function launch(s,dx,dy,emit) {
    s.charged=true;
    const p=s.stars.shift();
    s.count++;
    const b={...p,id:s.count,dx:dx*s.speed/RUN,dy:dy*s.speed/RUN,born:s.t,live:false,
      grazed:false,source:point(p),launchX:dx/RUN,launchY:dy/RUN,path:[{...p,t:s.t}]};
    s.balls.push(b);
    emit('get',b);
    if(s.index<0){
      s.speed=Math.min(209,143+s.count*4);
      more(s);
    } else if(!s.stars.length)s.won=true;
  }
  // Advance all bodies to the same event time. An impact can change the
  // next event for every other body, e.g. two comets approaching one pocket.
  function move(s,dx,dy,dt,emit) {
    const p=s.bunny;
    for(let k=0;k<48 && dt>EPS && !s.dead && !s.won;k++){
      const gold=s.stars[0];
      let time=dt, event='', subject, bounce;
      if(dx||dy){
        const get=contact(p.x-gold.x,p.y-gold.y,dx,dy,PICK,time);
        if(get<=time){time=get;event='get'}
      }
      for(const b of s.balls){
        if(!b.live && s.t-b.born>=SAFE-EPS && dist(b,p)>NEAR+2) b.live=true;
        const wall=impact(s,b,time);
        if(wall.hit){
          time=wall.time; event='wall'; subject=b; bounce=wall;
        }
        if(b.live){
          const hit=contact(b.x-p.x,b.y-p.y,b.dx-dx,b.dy-dy,HIT,time);
          if(hit<=time){time=hit; event='hit'; subject=b}
        }
      }
      for(const b of s.balls){
        if(b.live && !b.grazed && contact(b.x-p.x,b.y-p.y,b.dx-dx,b.dy-dy,NEAR,time)<=time) {
          s.near++; b.grazed=true; emit('near',b);
        }
        b.x+=time*b.dx; b.y+=time*b.dy;
      }
      p.x+=time*dx; p.y+=time*dy; s.t+=time; dt-=time;
      if(event==='get')launch(s,dx,dy,emit);
      if(event==='hit')s.dead=subject.id;
      if(event==='wall'){
        if(bounce.cup) {
          bounce.cup.used=true;
          s.caught++;
          s.balls.splice(s.balls.indexOf(subject),1);
          emit('catch',bounce.cup);
        } else {
          reflect(subject,bounce);
          subject.path.push({...point(subject),t:s.t});
          if(subject.path.length>14)subject.path.shift();
          emit('bounce',subject);
        }
      }
    }
  }
  function step(s,target,emit=()=>{}) {
    if(s.dead||s.won)return;
    const p=s.bunny;
    const a=target?clamp(target.x,16,W-16)-p.x:0,b=target?clamp(target.y,16,H-16)-p.y:0;
    const d=Math.hypot(a,b);
    const dt=Math.min(STEP,d/RUN);
    if(d>EPS)move(s,RUN*a/d,RUN*b/d,dt,emit);
    if(dt<STEP)move(s,0,0,STEP-dt,emit);
    if(!s.track.length || s.t-s.track.at(-1).t>=.032){
      s.track.push({...point(p),t:s.t});
      if(s.track.length>64)s.track.shift();
    }
  }
  window.CometEngine={W,H,R,REACH,incoming,deflect,STEP,RUN,HIT,PICK,SAFE,clamp,dist,railDist,contact,step,start,impact,project};
})();
