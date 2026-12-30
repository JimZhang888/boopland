(() => {
  'use strict';
  const {radius,rad} = Movers;
  const dist = (p,q) => Math.hypot(p.x-q.x,p.y-q.y);
  const delta = (a,b) => Math.atan2(Math.sin(b-a),Math.cos(b-a));
  const axis = (a,b) => delta(2*a,2*b)/2;
  function hasStairs(room,p) {
    if(!room.stairs)return false;
    const upstairs=room.path.findIndex(q=>q.via==='lift')<room.path.findIndex(q=>q.via==='turn');
    return !room.upper || !!p.lifted===upstairs;
  }
  function obstacles(room,p) {
    const walls=room.upper&&p.lifted ? room.upper : room.walls;
    return hasStairs(room,p) && !p.turned ? [...walls,room.stairs.slice(2)] : walls;
  }
  function blocked(room,walls,p,pad=0) {
    const c=Math.cos(p.a), s=Math.sin(p.a), u=Math.abs(c), v=Math.abs(s);
    const {w,h,d} = room, r=radius+pad;
    const ex=u*w+v*h+pad, ey=v*w+u*h+pad;
    const bx=Math.max(ex,u*d+r), by=Math.max(ey,v*d+r);
    if (p.x<8+bx || p.x>392-bx || p.y<8+by || p.y>492-by) return true;
    for (const [l,t,right,b] of walls) {
      const hw=(right-l)/2, hh=(b-t)/2;
      const x=p.x-l-hw,y=p.y-t-hh;
      if (Math.abs(x)>bx+hw || Math.abs(y)>by+hh) continue;
      // Four separating axes of a rotated load versus an axis-aligned wall.
      if (Math.abs(x)<=hw+ex && Math.abs(y)<=hh+ey &&
          Math.abs(x*c+y*s)<=w+u*hw+v*hh+pad &&
          Math.abs(y*c-x*s)<=h+u*hh+v*hw+pad) return true;
      for (const k of [-d,d]) {
        const dx=Math.max(0,Math.abs(x+k*c)-hw),dy=Math.max(0,Math.abs(y+k*s)-hh);
        if(dx*dx+dy*dy<=r*r) return true;
      }
    }
    return false;
  }
  // A padded midpoint covers every point of each moving shape for the entire
  // interval. Subdivide near contact to avoid inflating the hitbox at corners.
  function clear(room,walls,p,dx,dy,da,depth=0) {
    const reach=Math.hypot(dx,dy)+Math.abs(da)*(room.d+radius);
    const mid={x:p.x+dx/2,y:p.y+dy/2,a:p.a+da/2};
    if(!blocked(room,walls,mid,reach/2+1e-7)) return true;
    if(depth>=12 || reach<.025 || blocked(room,walls,mid)) return false;
    return clear(room,walls,p,dx/2,dy/2,da/2,depth+1) &&
      clear(room,walls,mid,dx/2,dy/2,da/2,depth+1);
  }
  function move(room,p,dx,dy,da) {
    const walls=obstacles(room,p);
    const n=Math.ceil((Math.hypot(dx,dy)+Math.abs(da)*(room.d+radius))/1.4);
    if (!n || !Number.isFinite(n)) return false;
    dx/=n; dy/=n; da/=n;
    let hit=false;
    function step(x,y,a) {
      if(!clear(room,walls,p,x,y,a)) return false;
      p.x+=x; p.y+=y; p.a+=a;
      return true;
    }
    for(let i=0;i<n;i++) {
      if(step(dx,dy,da)) continue;
      hit=true;
      if (!dx || !dy || da) break;
      if(!step(dx,0,0) && !step(0,dy,0)) break;
    }
    return hit;
  }
  function foot(room,p,side){
    return {x:p.x+side*room.d*Math.cos(p.a),y:p.y+side*room.d*Math.sin(p.a)};
  }
  // One helper plants its feet. The other travels twice as far as the centre.
  function pivot(room,p,side,da){
    if(Math.abs(side)!==1||!Number.isFinite(da)||!da)return false;
    const walls=obstacles(room,p),pin=foot(room,p,side);
    const n=Math.ceil(Math.abs(da)*room.d*2);
    for(let i=1;i<=n;i++){
      const a=p.a+da/n,tip=foot(room,{...p,a},side);
      const dx=pin.x-tip.x,dy=pin.y-tip.y;
      if(!clear(room,walls,p,dx,dy,da/n))return true;
      p.x+=dx;p.y+=dy;p.a=a;
    }
    return false;
  }
  function dock(room,p) {
    const {stairs:t,lift:l,goal:g}=room;
    let q,via;
    if(hasStairs(room,p) && !p.turned && Math.hypot(p.x-t[0],p.y-t[1])<22) {
      q={x:t[0],y:t[1],a:p.a}; via='turn';
    } else if(l && !p.lifted && Math.hypot(p.x-l[0],p.y-l[1])<21) {
      q={x:l[0],y:l[1],a:p.a+axis(p.a,l[4]*rad)}; via='lift';
    } else if(dist(p,g)<20) {
      if ((t&&!p.turned)||(l&&!p.lifted)) return 'locked';
      q={...g,a:p.a+axis(p.a,g.a)}; via='win';
    } else return '';
    if(Math.abs(q.a-p.a)>12*rad) return 'align';
    const walls=obstacles(room,p);
    if(!clear(room,walls,p,q.x-p.x,q.y-p.y,q.a-p.a)) return '';
    if(via==='turn') {
      if(!clear(room,walls,q,0,0,Math.PI/2)) return 'blocked';
      q.a+=Math.PI/2; q.turned=true;
    }
    if(via==='lift') {
      q.x=l[2];q.y=l[3];q.lifted=true;
      if(blocked(room,obstacles(room,{...p,...q}),q)) return 'locked';
    }
    Object.assign(p,q);
    return via;
  }
  function icy(room,p) {
    return room.ice.some(([l,t,r,b])=>p.x>=l&&p.x<=r&&p.y>=t&&p.y<=b);
  }
  Object.assign(Movers,{foot,pivot,hasStairs,dist,delta,axis,obstacles,blocked,clear,move,dock,icy});
})();
