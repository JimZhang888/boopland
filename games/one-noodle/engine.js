'use strict';
// Coordinates are measured from the point where the noodle leaves the broth.
// x goes right, h goes up. Time is counted in 1/120 s steps.
const Noodle = (() => {
  const top = 315, hz = 120, limit = 148;
  const clamp = (x, a, b) => Math.max(a, Math.min(x,b));
  const slide = (x, y, s) => x + clamp(y-x,-s,s);
  const food = (kind,x,h,r,drift=0,speed=0) => ({kind,x,h,r,drift,speed});
  const egg = (...args) => food(0,...args);
  const cake = (...args) => food(1,...args);
  const cap = (...args) => food(2,...args);
  const pork = (...args) => food(3,...args);
  const flower = (...args) => food(4,...args);
  const shrimp = (...args) => food(5,...args);
  // A cross strand on the left forces a right turn and vice versa.
  const cross = (side,x,h,drift=0,speed=0) => ({kind:6,x,h,r:13,side,drift,speed});
  const L = (...args) => cross(-1,...args), R = (...args) => cross(1,...args);
  // Gold pace in seconds, broth drag, obstacles, positions of slipknots.
  const bowls = [
    [10,1,[egg(-94,100,44),cake(88,161,33),flower(107,83,24)]],
    [10,1,[egg(-12,120,46),cap(-95,171,31),cake(94,67,31)]],
    [10,1,[pork(27,85,43),shrimp(-37,189,39),flower(117,83,22)]],
    [10,.98,[L(29,109),egg(-48,198,36),cake(-107,47,27)]],
    [10,.98,[cap(-78,66,31),R(-36,133),flower(56,196,29)]],
    [11,.97,[R(-35,70),L(42,183),cake(93,125,26),flower(-107,124,22)]],
    [11,.95,[egg(-61,117,43),cake(83,171,37)],[145]],
    [11,.95,[cake(14,78,34),R(-47,172),shrimp(-114,104,32)],[118]],
    [12,.92,[L(38,72),cap(-16,153,36),pork(61,201,32)],[95,215]],
    [10,.96,[egg(0,102,41,52,1.65),cake(43,195,33),flower(-94,176,23)]],
    [11,.94,[shrimp(49,73,35),cap(-37,162,34,49,1.9),cake(77,149,25)]],
    [11,.93,[L(15,90,43,1.8),R(-16,190,46,2.1),flower(-90,148,24)]],
    [11,.91,[egg(32,89,41),cake(-70,84,34),pork(-21,194,41,42,1.65)],[151]],
    [12,.90,[R(-39,56),L(35,138),R(-24,218),flower(109,94,24)],[176]],
    [12,.90,[cap(-15,74,30,60,2.2),L(36,150,30,2.7),shrimp(23,211,31)],[100,241]],
    [13,.88,[L(30,56,42,2),egg(31,135,40),cake(-76,140,33),R(-29,224,35,2.4)],[98]],
    [13,.86,[pork(13,61,36),R(-39,131,42,2),L(26,207,43,2.3),flower(-107,83,27)],[100,176]],
    [14,.84,[R(-39,55,42,2.1),L(31,131,43,2.45),R(-28,215,40,2.6),cake(-109,98,23),flower(111,172,22)],[91,172,249]]
  ].map(([par,flow,items,knots=[]]) => ({par,flow,items,knots}));
  function create(level,practice=false) {
    const b=bowls[level];
    return {level,practice,ticks:0,status:'ready',x:0,h:0,draw:0,tx:0,th:0,held:false,
      tension:0,stress:0,snags:0,hit:-1,lock:0,loose:0,knot:0,speed:0,clean:true,
      items:b.items.map(it=>({...it,cx:it.x,pass:0})),
      nodes:Array.from({length:54},()=>({x:0,v:0}))};
  }
  function aim(s,x,h) {
    if(!Number.isFinite(x+h)||!['ready','play'].includes(s.status))return;
    s.status='play'; s.held=true;
    s.tx=clamp(x,-limit,limit);
    s.th=clamp(h,-30,top+110);
  }
  function drop(s){s.held=false; s.tx=s.x; s.th=s.h}
  function radius(o,h) {
    const dy=Math.abs(h-o.h);
    if(dy>o.r)return -1;
    return o.kind===6 ? 0 : Math.sqrt(o.r*o.r-dy*dy);
  }
  // Once past the equator of a solid, the rope must stay on that side of it.
  function edge(o,h) {
    const r=radius(o,h);
    return r<0 ? null : o.cx+o.pass*r;
  }
  function rope(s) {
    const a=s.nodes, n=Math.max(2,Math.ceil(s.h/6)), dh=s.h/n;
    a[0].x=0; a[n].x=s.x;
    for(let i=1;i<n;i++){
      const p=a[i], d=a[i-1].x+a[i+1].x-2*p.x;
      p.v=clamp(.84*p.v+.35*d,-6,6);
      p.x=clamp(p.x+p.v,-160,160);
    }
    // Project a damped lateral wave onto the allowed interval at each height.
    for(let k=0;k<3;k++) for(let i=n-1;i>0;i--){
      const p=a[i], h=dh*i;
      p.x+=(a[i-1].x+a[i+1].x-2*p.x)*.4;
      for(const o of s.items) {
        const r=radius(o,h);
        if(r<0)continue;
        const side=o.pass||-o.side||Math.sign(s.x-o.cx)||1;
        if((p.x-o.cx)*side<r){p.x=o.cx+side*r;p.v=0}
      }
    }
    for(let i=n;i<a.length;i++){a[i].x=s.x;a[i].v=0}
  }
  function step(s){
    if(s.status!=='play')return;
    const b=bowls[s.level], dt=1/hz;
    s.ticks++;
    for(const o of s.items) if(!o.pass&&o.drift) {
      const fade=clamp((o.h-o.r-s.draw)/30,0,1);
      o.cx=slide(o.cx,o.x+o.drift*Math.sin(o.speed*s.ticks*dt),fade*o.speed*o.drift*dt);
    }
    // The hand leads the chopstick tips on a spring. Friction in the soup
    // limits extraction. Move down or let go to unload the spring.
    const dx=clamp((s.tx-s.x)*.19,-4,4);
    let x=s.x+(s.held?dx:0);
    const lift=s.held ? Math.max(0,s.th-s.draw) : 0;
    const parSpeed=94*b.flow;
    const rate=Math.min(parSpeed,lift*3.2);
    // A short downward motion still just unloads tension. Push past the slack
    // to feed the strand back through the soup and choose another passage.
    const returning=s.held&&!s.lock&&s.draw>0&&s.draw-s.th>=21;
    let next=returning?Math.max(0,s.draw-65*b.flow*dt):Math.min(top,s.draw+(s.lock?0:rate*dt));
    if(returning)while(s.knot>0&&next<b.knots[s.knot-1])s.knot--;
    s.hit=-1;
    for(let i=0;i<s.items.length;i++){
      const o=s.items[i];
      if(returning){
        // Stay on the current side until the tips are clear of the food.
        const r=radius(o,next);
        const side=o.pass||-o.side||Math.sign(s.x-o.cx)||1;
        if(r>=0&&(x-o.cx)*side<r)x=o.cx+side*r;
        if(next<o.h)o.pass=0;
        continue;
      }
      if(o.pass){
        const wall=edge(o,next);
        if(wall!==null&&(x-wall)*o.pass<0)x=wall;
        continue;
      }
      if(next<o.h-o.r)continue;
      const sign=-o.side||Math.sign(s.x-o.cx)||1;
      const r=radius(o,s.draw);
      if(r>=0&&(x-o.cx)*sign<r)x=o.cx+r*sign;
      if((x-o.cx)*sign<radius(o,next)){
        s.hit=i; next=s.draw;
        if(o.kind===6&&s.held&&lift>7&&!s.lock){s.lock=1;s.snags++}
      }else if(next>=o.h)o.pass=sign;
    }
    const turn=Math.abs(x-s.x);
    s.x=clamp(x,-limit,limit);
    // A loose loop goes through cleanly at low tension. A fast pull cinches it.
    if(!returning&&!s.lock&&next>=b.knots[s.knot]){
      if(s.tension>.36){s.lock=2;next=s.draw;s.snags++}
      else s.knot++;
    }
    const jam=s.lock||s.hit>=0;
    s.speed=(next-s.draw)*hz;
    s.draw=next;
    const resistance=lift/(85*b.flow)+Math.min(.26,turn*.065);
    const load=s.held?Math.min(2,resistance+(jam?Math.min(.78,lift*.023):0)):0;
    s.tension+=(load-s.tension)*(load>s.tension?.12:.19);
    if(s.tension>.84||s.lock)s.clean=false;
    if(s.lock){
      s.loose+=lift<4?dt:-2*dt;
      s.loose=clamp(s.loose,0,.32);
      if(s.loose>=.32){
        if(s.lock===2)s.knot++;
        else if(s.hit>=0) {
          // Back off far enough to guide around the loose cross strand.
          s.draw=Math.max(0,s.draw-5);
        }
        s.lock=0;s.loose=0;s.hit=-1;
      }
    }
    const relax=Math.min(s.draw, s.held?clamp(s.draw-s.th,0,19):12);
    s.h=slide(s.h,s.draw-relax,(s.held?160:80)*dt);
    // Red-zone grace allows a last-second release. Practice has a slip clutch.
    s.stress=clamp(s.stress+dt*(s.tension>=1?1+2*(s.tension-1):-3),0,.43);
    if(s.practice)s.stress=Math.min(.35,s.stress);
    rope(s);
    if(top-s.draw<.1&&s.th>=top)s.draw=top;
    if(s.stress>=.43)s.status='lost';
    else if(s.draw>=top)s.status='won';
  }
  function guide(s){
    let nearest=null;
    for(const o of s.items) {
      if(o.pass||o.h-o.r-s.draw>92)continue;
      if(o.side?(s.x-o.cx)*o.side<=-12:Math.abs(s.x-o.cx)>=o.r+7)continue;
      if(!nearest||o.h-o.r<nearest.h-nearest.r)nearest=o;
    }
    return nearest;
  }
  function stars(s){return s.status==='won'&&!s.practice ? 1+Number(s.clean)+Number(s.ticks<=hz*bowls[s.level].par):0}
  return {bowls,top,hz,create,aim,drop,step,stars,clamp,guide};
})();
if(typeof module!=='undefined')module.exports=Noodle;



