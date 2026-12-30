/* Simulation is in portrait paper coordinates. Rendering and controls rotate together. */
(() => {
  'use strict';
  const W=420, H=540, dt=1/120, clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
  const gear=[
    {length:89, reach:136, radius:20, spring:85, threshold:300},
    {length:65, reach:102, radius:18, spring:127, threshold:255},
    {length:116,reach:172, radius:23, spring:62, threshold:330}
  ];
  // Seconds, sweep target, then successive formations on a 7 x 9 lattice.
  // P pursuer, G guard, D dash, A armoured guard, K charging king.
  const stages=[
    [24,2,'P11 P51 P37'],
    [26,2,'G11 G57 P50 P17 P62'],
    [24,3,'P11 P21 P31 G46 G56 P07'],
    [26,3,'G12 G52 P30 P17 P37 P57','P04 P64 G31'],
    [26,2,'D07 D61 G17 G51 P30 P38'],
    [25,3,'D03 P11 P20 G55 G56 D48','G15 P17 P27 D60 P51'],
    [28,3,'A31 P11 P51 P17 P57','P01 P03 D64 A37'],
    [28,3,'P07 P17 P27 D51 D62','G02 G16 A45 A55 P31 P41'],
    [32,3,'P02 P06 D11 D17 G61 G67','K31 P11 P51 G26 G46'],
    [29,3,'D04 D64 P10 P50 G36 A38','D30 D38 P17 P57 A11 A51'],
    [30,4,'P00 P10 P20 P30 G37 G47 G57','A13 G16 D20 P46 P55 D68'],
    [32,3,'G01 G11 D21 A56 P57 P58','P06 P16 A31 D61','D08 D60 P51 P41 A37'],
    [30,3,'A12 A52 A16 A56 P30 P38','D03 P06 D65 P62 P31 P37 A48'],
    [34,4,'P02 P03 P05 P06 D11 D17','D30 D38 G51 G61 G62 G63','K04 P60 P68 A41 A47'],
    [32,4,'D00 D60 D08 D68 G31 G37','P03 P02 P11 P20 A56 A57 P65','D48 A31 D04 P06 P17 P28'],
    [34,4,'A21 P31 A41 P17 P27 P37 P47 P57','D61 D07 P12 P16 P52 P56','K38 D11 D51 A03 A63'],
    [34,4,'G02 G12 P20 D60 D08 P48 G56 G66','D17 D51 A03 A65 P21 P31 P41','P62 P63 P64 P65 A17 A11 D06 D00'],
    [38,4,'P11 P21 P31 P41 P51 K37 G17 G57','A12 A16 A52 A56 D30 D38 P04 P64','K04 K64 P10 P20 P48 P58 D60 D08']
  ];
  const endless=stages.length;
  function rand(s) {
    s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;
    return s.seed/4294967296;
  }
  function wave(s,first=false){
    let line;
    if(s.id===endless){
      const start=Math.min(13,Math.floor(s.round*.8));
      const deck=stages[start+Math.floor(rand(s)*Math.min(5,18-start))];
      line=deck[2+Math.floor(rand(s)*(deck.length-2))];
      s.total+=line.split(' ').length;
    }else line=stages[s.id][2+s.round];
    const flipX=s.id!==0&&rand(s)<.5, flipY=s.id!==0&&rand(s)<.5;
    s.mobs=line.split(' ').map((code,i)=>{
      const k=code[0], hp=k==='K'?3:k==='A'?2:1;
      const x=48+(flipX?6-code[1]:+code[1])*54, y=54+(flipY?8-code[2]:+code[2])*54;
      const angle=rand(s)*6.28;
      return {x:x+Math.cos(angle)*4,y:y+Math.sin(angle)*4,k,hp,r:k==='K'?24:18,
        phase:angle, mode:0, clock:.92+rand(s)*1.1+i*.06,
        vx:0,vy:0, wait:0, separate:true};
    });
    s.spawn=first?0:1;
  }
  function create(id=0,tool=0,seed=Date.now()){
    const inf=id===endless, cfg=stages[id];
    const s={id,tool,seed:seed>>>0, t:0, result:'', round:0, time:inf?18:cfg[0],
      total:inf?0:cfg.slice(2).join(' ').split(' ').length,
      target:inf?3:cfg[1], score:0, lives:3, kills:0, top:0, inv:0, combo:0,
      last:-10, cold:1, from:0, history:[], step:0, walk:0,
      rabbit:{x:210,y:270,vx:0,vy:0}, ball:{x:210-gear[tool].length,y:270,vx:0,vy:0,hot:false,spin:0}};
    wave(s,true);
    return s;
  }

  // Earliest contact along the relative motion segment, including initial overlap.
  function sweep(x,y,dx,dy,r){
    const c=x*x+y*y-r*r;
    if(c<=0) return 0;
    const a=dx*dx+dy*dy,b=x*dx+y*dy;
    if(b>=0||a===0||b*b<a*c) return Infinity;
    const f=c/(-b+Math.sqrt(b*b-a*c));
    return f<=1?f:Infinity;
  }
  function moveHare(s,aim){
    const h=s.rabbit, dx=aim?aim.x-h.x:0,dy=aim?aim.y-h.y:0;
    const m=Math.min(22,478/(Math.hypot(dx,dy)||1));
    const damp=aim ? 0.19:.145;
    h.vx+=(dx*m-h.vx)*damp; h.vy+=(dy*m-h.vy)*damp;
    h.x=clamp(h.x+h.vx*dt,28,W-28); h.y=clamp(h.y+h.vy*dt,28,H-28);
    s.walk+=Math.hypot(h.vx,h.vy)*dt;
    // A stroke needs real travel. Rapid reversals inside a thumb-sized spot
    // cannot pump the spring. Keep one sample every 1/30 s over half a second.
    if(s.step%4===0){
      s.history.push([h.x,h.y]);
      if(s.history.length>16) s.history.shift();
    }
  }
  function canReel(s){
    const {rabbit:a,ball:b}=s;
    return !s.result&&!s.spawn&&s.cold<.29&&(b.reelAt==null||s.t-b.reelAt>=.88)&&
      Math.hypot(a.x-b.x,a.y-b.y)>gear[s.tool].length*.65;
  }
  // Redirect the head, retaining the transverse component of the swing.
  // The normal speed cap, travel requirement and contact sweep still apply.
  function reel(s){
    if(!canReel(s))return false;
    const {rabbit:a,ball:b}=s,dx=a.x-b.x,dy=a.y-b.y,d=Math.hypot(dx,dy);
    const along=(b.vx*dx+b.vy*dy)/d;
    const change=Math.max(0,Math.min(760,465+1.75*d)-along);
    b.vx+=change*dx/d;b.vy+=change*dy/d;
    b.reelAt=s.t;
    return true;
  }
  function moveBall(s){
    const a=s.rabbit,b=s.ball,g=gear[s.tool];
    let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.01;
    const nx=dx/d,ny=dy/d;
    // Slack chain on the inside of the turn, elastic tension as it extends.
    const stretch=d-g.length, radial=b.vx*nx+b.vy*ny;
    const pull=stretch>0 ? stretch*g.spring+Math.max(0,radial)*2.4
      : Math.min(0,d-42)*50;
    b.vx=(b.vx-pull*nx*dt)*.984; b.vy=(b.vy-pull*ny*dt)*.984;
    // A slack head that stops against a wall should settle beside the hare.
    // Rotate the restoring force inward instead of snapping its position.
    if(d<47&&Math.hypot(a.vx,a.vy)<40&&Math.hypot(b.vx,b.vy)<100){
      const sx=a.x<W/2?1:-1, sy=a.y<H/2?1:-1;
      const blocked=b.x<g.radius+6||b.x>W-g.radius-6||b.y<g.radius+6||b.y>H-g.radius-6;
      if(blocked||d<.02){
        b.vx+=sx*(18+Math.abs(ny)*4);b.vy+=sy*(18+Math.abs(nx)*4);
      }else{
        b.vx+=nx*6;b.vy+=ny*6;
      }
    }
    if(stretch>10 && (a.vx*nx+a.vy*ny)<0){
      b.vx+=a.vx*.014; b.vy+=a.vy*.014;
    }
    const speed=Math.hypot(b.vx,b.vy);
    let cap=920;
    if(speed>=g.threshold&&!s.history.some(([x,y])=>(a.x-x)**2+(a.y-y)**2>=54**2)) cap=g.threshold-5;
    if(speed>cap){b.vx*=cap/speed;b.vy*=cap/speed}
    const r=g.radius+3;
    let x=b.x+b.vx*dt,y=b.y+b.vy*dt;
    if(x<r||x>W-r)b.vx*=-.58;
    if(y<r||y>H-r)b.vy*=-.58;
    x=clamp(x,r,W-r); y=clamp(y,r,H-r);
    dx=x-a.x;dy=y-a.y;d=Math.hypot(dx,dy);
    if(d>g.reach){
      const ux=dx/d,uy=dy/d;
      x=a.x+ux*g.reach; y=a.y+uy*g.reach;
      const impulse=Math.max(0,(b.vx-a.vx)*ux+(b.vy-a.vy)*uy);
      b.vx-=ux*impulse*1.18; b.vy-=uy*impulse*1.18;
    }
    const actual=Math.hypot(x-b.x,y-b.y)/dt;
    b.hot=actual>=g.threshold&&cap>=g.threshold;
    b.spin+=actual*dt*.018;
    b.x=x;b.y=y;
    s.cold=b.hot?0:s.cold+dt;
    if(s.t-s.last>.78||s.cold>.16||s.t-s.from>1.55)s.combo=0;
  }
  function advanceMob(s,e,lv){
    if(e.k==='G'||e.k==='A')return;
    const h=s.rabbit;
    let dx=h.x-e.x,dy=h.y-e.y,d=Math.hypot(dx,dy)||1;
    let vx=dx/d,vy=dy/d;
    const king=e.k==='K', dash=e.k==='D'||king;
    let pace= (e.k==='P'? (s.id===0?20:32) :king?38:23)+lv*2.25;
    if(dash){
      e.clock-=dt;
      if(e.mode===0&&e.clock<=0){
        e.mode=1;e.clock=king ? 0.8:.69;
        e.ux=vx; e.uy=vy;
        const r=e.r+10;
        const edgeX=vx===0?Infinity:((vx>0?W-r:r)-e.x)/vx;
        const edgeY=vy===0?Infinity:((vy>0?H-r:r)-e.y)/vy;
        e.range=Math.min(edgeX,edgeY,(king ? 0.64:.58)*((king?350:314)+lv*3));
      }
      if(e.mode===1){
        pace=0;
        if(e.clock<=0){e.mode=2;e.clock=e.range/((king?350:314)+lv*3)}
      }else if(e.mode===2){
        vx=e.ux;vy=e.uy; pace=(king?350:314)+lv*3;
        if(e.clock<=0){pace=0;e.mode=0;e.clock=1.46+rand(s)*.75}
      }
    }else{
      // Light flanking lets a tight pack fan out as the player changes course.
      const bias=Math.sin(e.phase+s.t*2)*.34*Math.min(1,d/115);
      vx-=dy/d*bias; vy+=dx/d*bias;
    }
    for(const o of s.mobs)if(o!==e&&o.hp>0&&e.mode!==2){
      const x=e.x-o.x,y=e.y-o.y,L=Math.hypot(x,y)||1;
      const f=Math.max(0,e.r+o.r+5-L)*.105/L;
      vx+=x*f;vy+=y*f;
    }
    const r=e.r+10;
    e.x=clamp(e.x+(vx*pace+e.vx)*dt,r,W-r);
    e.y=clamp(e.y+(vy*pace+e.vy)*dt,r,H-r);
    e.vx*=.957;e.vy*=.957;
  }
  const noop=()=>{};
  function step(s,aim,emit=noop){
    if(s.result)return;
    const a=s.rabbit,b=s.ball,g=gear[s.tool],ax=a.x,ay=a.y,bx=b.x,by=b.y;
    const inf=s.id===endless, lv=inf?Math.min(24,s.round*1.6+2):s.id;
    moveHare(s,aim); moveBall(s); s.step++;s.t+=dt;
    s.inv=s.inv<=dt+1e-9?0:s.inv-dt;
    if(s.spawn>0){s.spawn=s.spawn<=dt+1e-9?0:s.spawn-dt;return}
    s.time=Math.max(0,s.time-dt);
    const events=[];
    for(const e of s.mobs){
      const x=e.x,y=e.y;
      advanceMob(s,e,lv);
      const dx=x-e.x,dy=y-e.y, reach=e.r+g.radius;
      e.wait=e.wait<=dt+1e-9?0:e.wait-dt;
      if(b.hot&&!e.wait&&e.separate){
        const time=sweep(bx-x,by-y,b.x-bx+dx,b.y-by+dy,reach);
        if(time<=1)events.push({time,e,hit:true});
      }
      // Separation only arms the next segment, never the outbound crossing.
      if(Math.hypot(e.x-b.x,e.y-b.y)>reach+4)e.separate=true;
      if(!s.inv){
        const time=sweep(ax-x,ay-y,a.x-ax+dx,a.y-ay+dy,e.r+(s.id===0?9:12));
        if(time<=1)events.push({time,e,hit:false});
      }
    }
    for(const event of events.sort((a,b)=>a.time-b.time||b.hit-a.hit)){
      const {hit,e}=event;
      if(!e.hp)continue;
      if(hit){
        e.hp--; e.wait=.32; e.separate=false;
        if(e.hp){
          e.mode=0; e.clock=1.25;
          if(e.k==='K'){e.vx=b.vx*.52;e.vy=b.vy*.52}
          emit('crack',e);
        }else{
          if(!s.combo)s.from=s.t;
          s.combo++;s.kills++;s.last=s.t;
          s.top=Math.max(s.top,s.combo);
          s.score+=100*s.combo;
          emit('hit',e);
        }
      }else if(!s.inv){
        s.lives--;s.inv=1.5;s.combo=0;
        const d=Math.hypot(e.x-a.x,e.y-a.y)||1;
        if(e.k!=='A'&&e.k!=='G'){
          e.vx=(e.x-a.x)/d*360;e.vy=(e.y-a.y)/d*360;e.mode=0;e.clock=1.5;
        }
        emit('hurt',e);
        if(!s.lives){s.result='hurt';break}
      }
    }
    s.mobs=s.mobs.filter(e=>e.hp);
    if(!s.result&&!s.mobs.length){
      if(!inf&&s.round===stages[s.id].length-3)s.result='win';
      else{
        s.round++;
        if(inf){
          s.time=Math.min(25,s.time+Math.max(5,10-.38*s.round));
          if(s.round%3===0)s.lives=Math.min(3,s.lives+1);
        }
        s.combo=0;
        wave(s);emit('wave',a);
      }
    }
    if(!s.result&&s.time<1e-7)s.result='time';
    if(s.result)emit(s.result==='win'?'win':'lost',a);
  }
  function stars(s){return s.result==='win'?1+(s.top>=s.target?1+(s.lives===3):0):0}
  window.HareField={W,H,dt,gear,stages,endless,clamp,sweep,create,step,stars,canReel,reel};
})();
