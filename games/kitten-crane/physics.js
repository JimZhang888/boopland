/* Fixed 120 Hz simulation. World units are independent of viewport, DPR and input type. */
const Crane = (() => {
  'use strict';
  const dt = 1/120, floor = 478, home = 140, reach = 71, bin = 89, lip = 148;
  const clamp = (x,l,h) => Math.max(l, Math.min(h,x));
  const {sin,cos,abs,min,max,sign} = Math;
  // Radius, balance offset, inertia. Star editions have a heavier stitched badge.
  const types = [[46,0,1],[44,5,.95],[47,0,1.09],[49,-4,1.18],[48,0,1.02],
                 [46,9,1],[44,-3,.95],[50,-7,1.26],[44,5,.93]];
  // Bottom row first, then the two gaps on top. The moving platform only has three seats.
  const layouts = [
    [[3,2,4,5,0,1],[9,6,5,8,2,3],[4,7,10,2,8,6],[0,1,5,11,4,7]],
    [[6,1,8,3,4],[12,7,0,8,1],[2,13,6,5,7],[1,4,14,0,3]],
    [[7,3,5,4,6,8],[2,15,0,7,4,3],[16,6,1,3,5,8],[7,2,17,4,0,1]]
  ];
  // Each order is a sequence. Extra catches still count for the album.
  const orders = [
    [[0,1],[2,3,9],[6,10,7,4],[7,11,4,1,5,0]],
    [[4,8],[8,12,0],[7,5,13,6],[0,3,4,14,1]],
    [[8,3],[4,15,7],[5,16,1,3],[1,0,17,7,4,2]]
  ];
  const limits = [5,6,7,8];
  const pairBudget=8;
  function pairTray(rack) {
    const ids=layouts[0][rack].slice();
    for(let i=ids.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [ids[i],ids[j]]=[ids[j],ids[i]];
    }
    return ids;
  }
  // Either member may lead. Only after it enters the chute is its
  // partner required. Putting a blocker back on the pile is always legal.
  const partner=(pairs,id)=>pairs[pairs.indexOf(id)^1];
  const waiting=s=>s.pairs&&s.won.length%2?partner(s.pairs,s.won.at(-1)):null;
  const eligible=(s,id)=>waiting(s)==null||waiting(s)===id;
  function make(machine = 0, order = -1, rack = 0, pairs=null) {
    if(order >= 0) rack = order;
    const ids = layouts[machine][rack], belt = machine === 1;
    const toys = ids.map((id,i) => {
      const [r,b,m] = types[id%9], high = i>=ids.length-2;
      const x = (belt ? [261,358,455,310,409] : [205,305,407,514,255,461])[i];
      return {id,r,b:b+(id>=9?5:0),mass:m+(id>=9?.12:0),x,
        y:floor-r-(high?84:0),vx:0,vy:0,a:0};
    });
    if(machine!==0||order!==-1||!Array.isArray(pairs)||pairs.length!==ids.length||!ids.every(n=>pairs.includes(n)))pairs=null;
    const s = {machine,order,rack,pairs,toys,won:[],step:0,moves:0,time:0,phase:'aim',t:0,
      x:toys[ids.length-2].x,goal:0,v:0,sway:0,sv:0,y:home,shut:0,grip:0,
      hold:null,fall:null,off:0,error:0,tip:'aim',result:'',belt:0};
    for(let i=0;i<140;i++) settle(s,0);
    s.x = s.goal = toys[ids.length-2].x + toys[ids.length-2].b;
    return s;
  }
  function settle(s,shift) {
    const toys = s.toys;
    if(s.resting && !shift) return;
    for(const p of toys) {
      p.x0=p.x; p.y0=p.y;
      p.vy+=1370*dt;
      p.y+=p.vy*dt;
      p.x+=p.vx*dt+shift;
    }
    // Position-based contacts. Friction lets soft toys bridge gaps between neighbours.
    for(let n=0;n<6;n++) {
      for(let i=0;i<toys.length;i++) {
        const a=toys[i];
        for(let j=i+1;j<toys.length;j++) {
          const b=toys[j],dx=b.x-a.x,dy=b.y-a.y;
          const d=Math.hypot(dx,dy)||.01,gap=a.r+b.r-3-d;
          if(gap<=0) continue;
          const w=gap/d/(a.mass+b.mass);
          a.x-=dx*w*b.mass; a.y-=dy*w*b.mass;
          b.x+=dx*w*a.mass; b.y+=dy*w*a.mass;
        }
        a.y=clamp(a.y,home+reach+10,floor-a.r);
        a.x=clamp(a.x,lip+a.r+1,570-a.r);
      }
    }
    for(const p of toys) {
      const ground=p.y>=floor-p.r-.4;
      // Resolving overlap against a corner can move a body farther than its
      // incoming speed permits. Absorb that correction in the plush stuffing.
      p.vx=clamp((p.x-p.x0-shift)/dt,-300,300)*(ground?.78:.975);
      p.vy=clamp((p.y-p.y0)/dt,-155,720)*.995;
      if(ground && p.vy>0) p.vy=0;
      p.a+=(clamp(p.vx/580,-.48,.48)-p.a)*.09;
    }
    const still=toys.every(p=>abs(p.vy)<1 && abs(p.vx)<5 && abs(p.a)<.015);
    s.stillTicks=still?(s.stillTicks||0)+1:0;
    s.resting=s.stillTicks>=4;
  }
  function wind(s) { return s.machine===2 ? sin(s.time*2.55)*1040 : 0; }
  function head(s) { return clamp(s.x+s.sway,78,526); }
  function move(s,x) {
    if(s.phase==='aim'||s.phase==='carry') {
      s.goal=clamp(x,80,523);
      if(s.phase==='aim') s.tip='aim';
    }
  }
  function phase(s,name) { s.phase=name; s.t=0; }
  function travel(s) {
    const load=s.hold?.mass||0;
    const cap=load?305:520;
    const dv=clamp(clamp((s.goal-s.x)*12,-cap,cap)-s.v,-dt*2150,dt*2150);
    s.v+=dv;
    s.x=clamp(s.x+s.v*dt,80,523);
    if((s.x===80 && s.v<0)||(s.x===523 && s.v>0)) s.v=0;
    // Damped driven pendulum. A sudden stop sends the load forward.
    const spring=62-load*12;
    s.sv+=dt*(wind(s)-spring*s.sway-(7-load)*s.sv)-dv*(.66+load*.16);
    s.sway=clamp(s.sway+s.sv*dt,-55,55);
    if(abs(s.sway)>=55) s.sv*=.65;
    s.sway=head(s)-s.x;
  }
  const pivot = p => p.x+p.b;
  function first(s,x=head(s),y=Infinity) {
    let hit=null;
    for(const p of s.toys) {
      if(abs(p.x-x)>p.r*.91 || y<p.y || hit && p.y>hit.y) continue;
      hit=p;
    }
    return hit;
  }
  function dropX(s) {
    // Mark the actual landing point, including a short horizontal coast.
    return s.hold ? clamp(s.hold.x+.16*(s.v+s.sv)*.56,72,530) : head(s);
  }
  function release(s,slipped=false) {
    const p=s.hold;
    p.vx=(s.v+s.sv)*.56;
    p.vy=36;
    s.fall=p; s.hold=null;
    s.dest=clamp(p.x+p.vx*.16,72,530);
    if(s.dest>lip-12)s.dest=clamp(s.dest,lip+p.r+1,570-p.r);
    s.tip=slipped?'slip':'outside';
    if(s.dest<=lip-12) s.tip='goal';
    phase(s,'fall');
  }
  function action(s) {
    if(s.phase==='carry') { release(s); return; }
    if(s.phase!=='aim') return;
    s.moves++;
    s.goal=clamp(s.x+s.v*abs(s.v)/4300,80,523);
    s.tip='lower';
    phase(s,'down');
  }
  function pinch(s,p) {
    const x=head(s);
    const error=p?(pivot(p)-x)/p.r:1;
    // A glancing contact with either open finger nudges the surrounding pile.
    for(const a of s.toys) {
      const d=a.x-x;
      if(a===p && abs(error)<.68) continue;
      if(abs(a.y-s.y-reach)<a.r*1.35 && abs(d)<a.r+63) {
        a.vx+=sign(d)*max(70,270-abs(d)*1.95)/a.mass; a.vy-=60;
      }
    }
    if(p && abs(error)<.68) {
      s.hold=p;
      s.toys.splice(s.toys.indexOf(p),1);
      s.off=p.x-x;
      s.error=abs(error);
      s.grip=clamp(1.06-s.error*1.23-(p.mass-1)*.34-abs(s.sv)*.0009,.08,1);
      s.tip='lift';
    } else s.tip=p?'edge':'miss';
    s.resting=false;
    phase(s,'pinch');
  }
  function payload(s) {
    const p=s.hold;
    if(!p) return;
    const close=s.shut;
    const drift=max(0,.37-s.grip);
    p.a+=(clamp((s.off+p.b)*.014+s.sway*.006,-.46,.46)-p.a)*.14;
    p.x=head(s)+s.off*(1-.68*close)+sign(s.off)*drift*33;
    p.y=s.y+reach+drift*65;
    if(s.phase==='pinch') return;
    const stress=abs(s.sway)/34+abs(s.sv)/380;
    const loss=max(0,s.error-.35)*1.72 + max(0,stress-.48)*(.59+s.error)*p.mass;
    const rest=stress<.28 && s.error<.34?.22:0;
    s.grip=clamp(s.grip+(rest-loss)*dt,0,1);
    if(!s.grip) release(s,true);
  }
  function finish(s) {
    phase(s,'aim');
    const task=orders[s.machine][s.order];
    if(s.pairs){
      if(s.tip==='wrong')s.result='lost';
      else if(!s.toys.length)s.result='clear';
      else if(s.moves>=pairBudget)s.result='lost';
    }else if(task) {
      if(s.step===task.length) s.result='win';
      else if(s.moves>=limits[s.order] || task.slice(s.step).some(id=>!s.toys.some(p=>p.id===id))) s.result='lost';
    } else if(!s.toys.length) s.result='clear';
    if(s.result) phase(s,'end');
  }
  function tick(s) {
    if(s.result) return;
    s.t+=dt; s.time+=dt;
    const belt=s.machine===1?44*sin(s.time*1.62):0;
    settle(s,belt-s.belt);
    s.belt=belt;
    travel(s);
    switch(s.phase) {
      case 'down': {
        s.y+=505*dt;
        const hit=first(s,head(s),s.y+reach);
        const aboveChute=head(s)<lip;
        if(hit || s.y+reach>=floor-(aboveChute?127:40)) {
          if(hit) s.y=hit.y-reach;
          pinch(s,hit);
        }
        break;
      }
      case 'pinch':
        s.shut=min(1,s.t*5);
        payload(s);
        if(s.t>.235) phase(s,'up');
        break;
      case 'up':
        s.y=max(home,s.y-440*dt);
        payload(s);
        if(s.y===home && s.phase==='up') {
          if(s.hold) {phase(s,'carry'); s.tip='carry';}
          else {s.shut=0; finish(s);}
        }
        break;
      case 'carry': payload(s); break;
      case 'fall': {
        const p=s.fall;
        s.shut=max(0,s.shut-6*dt); s.y=max(home,s.y-440*dt);
        p.vy+=1650*dt;
        p.x+=(s.dest-p.x)*dt*12; p.y+=p.vy*dt; p.a+=p.vx*.000038;
        if(s.dest<=lip-12) {
          if(p.y>floor-128) p.x+=(bin-p.x)*.17;
          if(p.y>=floor+4) {
            const task=orders[s.machine][s.order];
            s.tip=eligible(s,p.id)?'caught':'wrong';
            s.won.push(p.id);
            if(task && task[s.step]===p.id) s.step++;
            else if(task) s.tip=task.includes(p.id)?'wrong':'other';
            s.fall=null;
            phase(s,'reward');
          }
        } else {
          // A miss bounces off the lip back into the bin of toys.
          if(p.x<lip+p.r) p.x+=(lip+p.r+3-p.x)*.16;
          if(p.y>floor-p.r-5 || s.toys.some(a=>Math.hypot(p.x-a.x,p.y-a.y)<a.r+p.r-3)) {
            p.y=clamp(p.y,home+reach+10,floor-p.r);
            p.x=clamp(p.x,lip+p.r+1,570-p.r);
            p.vy*=-.22; p.vx*=.36;
            s.toys.push(p); s.resting=false; s.fall=null;
            phase(s,'bounce');
          }
        }
        break;
      }
      case 'bounce':
        s.y=max(home,s.y-440*dt); s.shut=max(0,s.shut-6*dt);
        if(s.t>.27 && s.y===home) finish(s);
        break;
      case 'reward':
        if(s.t>.53) finish(s);
        break;
    }
  }
  return {dt,home,reach,floor,bin,lip,layouts,orders,limits,pairTray,pairBudget,waiting,partner,eligible,make,move,action,tick,head,pivot,first,dropX,wind,clamp};
})();
