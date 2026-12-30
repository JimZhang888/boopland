'use strict';
// All distances use a 720 unit square, centred on the table.
const Ring = (() => {
  const dt = 1 / 120, radius = 39, chargeTime = .54;
  const {hypot, cos, sin, min, max, PI, abs} = Math;
  const clamp = (v, low=0, high=1) => min(high,max(low,v));
  const timer = (v) => max(0,v-dt);
  const idle = () => ({x:0,y:0,release:false});
  const offsets = [[0,0],[11,-6],[-20,18],[24,31],[-8,-32],[-5,0],[0,0]];
  const reach = [311,277,236,192,146,88,25];

  function terrain(game) {
    const t = game.time, i = min(5,Math.floor(t / 6)), phase = t-i*6;
    const blend = clamp((phase-5)/1), j=i+1;
    const center = k => game.map === 0 ? [0,0] : offsets[k];
    const [nx,ny] = center(j), [x,y] = center(i);
    game.floor = {
      x:x+(nx-x)*blend,y:y+(ny-y)*blend,r:reach[i]+(reach[j]-reach[i])*blend,
      nx,ny,nr:reach[j],warning:phase>3.2 && phase<6, remaining:6-phase
    };
    const pads = game.pads;
    pads.length=0;
    if (!game.map) return;
    const {r} = game.floor;
    // Lift mechanisms off the table before the final squeeze.
    const fade = clamp((r-130)/50);
    if (!fade) return;
    for (let k=0;k<2;k++) {
      const sign=k?-1:1;
      const a=game.map===4 ? t*.78 + .45 : PI/4;
      const d=min(127,r-66)*sign;
      pads.push({x:cos(a)*d,y:sin(a)*d,a:a+(k?PI:0),r:[0,32,42,79,30][game.map]*fade});
    }
  }

  function create(map,skill=.55) {
    const cars=[[0,198],[-195,-12],[0,-195],[195,-12]].map(([x,y],id)=>({
      x,y,id,vx:0,vy:0,ax:0,ay:0,charge:0,guard:0,coast:0,dash:0,cool:0,stun:0,slip:false,
      pad:0,hit:0,last:null,credit:0,place:0,kos:0,bumps:0,side:0,outTime:0,
      think:.08*id,target:null,order:idle(),plan:.95+Math.random()*.8,turn:Math.random()<.5?-1:1
    }));
    const game={time:0,map,skill,cars,pads:[],alive:4,events:[],done:false};
    terrain(game);
    return game;
  }

  function think(game,c) {
    const {skill,cars,floor:f} = game;
    c.think-=dt;
    c.plan-=dt;
    if (c.think>0) return c.order;
    c.think=(.21-.12*skill)*(.8+Math.random()*.5);
    const dx=f.x-c.x, dy=f.y-c.y, d=hypot(dx,dy);
    const dog=c.id===1,bear=c.id===2;
    if (!c.target || c.target.place || c.plan<0) {
      let best=Infinity;
      for(const q of cars) if(q!==c&&!q.place){
        const score=hypot(q.x-c.x,q.y-c.y)*(1+Math.random()*.43) -
          (dog?.44:.12)*hypot(q.x-f.x,q.y-f.y);
        if(score<best) {c.target=q; best=score;}
      }
      c.plan=.95+Math.random()*1.25;
      c.turn=Math.random()<.5?-1:1;
    }
    const q=c.target;
    let x=q.x-c.x,y=q.y-c.y;
    const l=hypot(x,y)||1;
    const edge=f.r-d, inward=x*dx+y*dy;
    const speed=(dog?.84:bear?.67:.8)+.16*skill;
    let gas=speed,release=false;
    const drift=-(c.vx*dx+c.vy*dy)/max(d,1);
    const danger=edge<22+skill*24+max(0,drift)*.16;
    if (danger && d>30 && (inward<l*d*.45 || l>120)) {
      x=dx; y=dy; gas=1;
    } else if (bear && l>153 && d>42) {
      x=dx; y=dy;
    } else {
      // Puppy chases, bear counters, rabbit leads its target and flanks.
      const lead=(dog?.04:bear?.085:.23)*(.4+.7*skill);
      const arc=(!dog&&!bear&&l>140?c.turn*.53:0)+(Math.random()-.5)*(.64-.46*skill);
      x+=q.vx*lead-(q.y-c.y)*arc;
      y+=q.vy*lead+(q.x-c.x)*arc;
      if(bear&&l>170&&d<=42) gas=.27;
      if(c.charge>=1&&l<125+55*skill+(dog?22:0)&&(inward>0||edge>90||dog))
        release=Math.random()<(.18+skill*.52);
    }
    const len=hypot(x,y)||1;
    return c.order={x:x/len*gas,y:y/len*gas,release};
  }

  function drive(g,c,input) {
    const {x,y,release} = input, strength=min(1,hypot(x,y));
    for (const key of ['cool','stun','dash','pad','hit','credit','guard','coast']) c[key]=timer(c[key]);
    if (!c.credit)c.last=null;
    c.slip=g.map===3 && g.pads.some(p=>hypot(p.x-c.x,p.y-c.y)<p.r);
    if(input.guard&&c.charge>=.5&&!c.cool&&!c.stun&&!c.dash){
      c.charge=0;c.guard=.255;c.cool=.98;
    }
    if(c.stun>0) {
      c.vx*=.989;c.vy*=.989;
    } else if(c.guard>0){
      const brake=c.slip?.978:.883;
      c.vx*=brake;c.vy*=brake;
    } else if(c.dash>0) {
      c.vx*=.993;c.vy*=.993;
    } else {
      if(strength>.08&&!(input.stick&&strength<.45&&c.charge>=.5)) {c.ax=x/strength;c.ay=y/strength;}
      if(release && strength>=.45 && c.charge>=1) {
        c.dash=.155;c.cool=1.08;c.charge=0;
        c.vx=c.vx*.27+c.ax*502;
        c.vy=c.vy*.27+c.ay*502;
        g.events.push({type:'dash',id:c.id,x:c.x,y:c.y});
      } else {
        // Keep a short window for a thumb to return through the dead zone.
        if(!release&&strength>=.45&&!c.cool){
          c.charge=min(1,c.charge+dt/chargeTime);c.coast=.13;
        }else if(!input.stick||release||!c.coast)c.charge=0;
        const k=dt*(c.slip?1.75:strength?5.35:7.5);
        c.vx+=(x*224-c.vx)*k;
        c.vy+=(y*224-c.vy)*k;
      }
    }
    c.x+=c.vx*dt; c.y+=c.vy*dt;
    for(const p of g.pads) {
      const x=c.x-p.x,y=c.y-p.y,l=hypot(x,y)||.001;
      if(g.map===2 && l<p.r && !c.pad){
        c.pad=.65;c.guard=0;
        c.vx=-cos(p.a)*396; c.vy=-sin(p.a)*396;
        c.dash=.146;
        g.events.push({type:'dash',id:c.id,x:c.x,y:c.y});
      }
      if((g.map===1||g.map===4) && l<radius+p.r) {
        const nx=x/l,ny=y/l, depth=radius+p.r-l;
        c.x+=nx*depth;c.y+=ny*depth;
        const v=c.vx*nx+c.vy*ny;
        if(v<0||!c.pad){
          const kick=max(225,-v*.86)-v;
          c.vx+=nx*kick;c.vy+=ny*kick;
          c.pad=.22;c.stun=.13;c.hit=.18;c.dash=0;c.charge=0;c.guard=0;
          g.events.push({type:'spring',id:c.id,x:c.x-nx*radius,y:c.y-ny*radius});
        }
      }
    }
  }

  function collision(g,a,b) {
    const x=b.x-a.x,y=b.y-a.y,l=hypot(x,y);
    if(l>=radius*2 || l<.0001)return;
    const nx=x/l,ny=y/l,push=(radius*2-l)*.5;
    a.x-=nx*push;a.y-=ny*push;b.x+=nx*push;b.y+=ny*push;
    const av=a.vx*nx+a.vy*ny,bv=-b.vx*nx-b.vy*ny, closing=av+bv;
    if(closing<=0)return;
    // A glancing drive into a moving flank transfers more momentum.
    const flank=(c,v)=>hypot(c.vx,c.vy)>92 && abs(v)<hypot(c.vx,c.vy)*.54;
    const sa=av>100&&flank(b,bv),sb=bv>100&&flank(a,av);
    const force=(c,v,side)=>max(0,v)*(1+(c.dash?.64:0)+(side?.46:0));
    // Only a hit inside the painted forward arc can be countered.
    const blockA=a.guard>0&&a.ax*nx+a.ay*ny>.60&&bv>78;
    const blockB=b.guard>0&&b.ax*nx+b.ay*ny<-.60&&av>78;
    const counter=Number(blockA)-Number(blockB);
    const advantage=counter||clamp((force(a,av,sa)-force(b,bv,sb))/390,-1,1);
    const hard=closing>78;
    const j=hard ? min(690,closing*.88+79):closing*.61;
    const ia=j*(blockA?.34:1-advantage*.24),ib=j*(blockB?.34:1+advantage*.24);
    a.vx-=nx*ia;a.vy-=ny*ia;b.vx+=nx*ib;b.vy+=ny*ib;
    if(!hard)return;
    for(const [car,other,adv,side] of [[a,b,advantage,sa],[b,a,-advantage,sb]]) {
      car.hit=.2;car.bumps++;car.guard=0;
      if(side)car.side++;
      car.stun=.12+min(.09,closing*.00015)-adv*.106;
      car.charge*=.58;car.dash=0;
      if(adv<.58){car.last=other.id;car.credit=1.42;}
    }
    g.events.push({type:sa||sb?'side':'bump',x:(a.x+b.x)*.5,y:(a.y+b.y)*.5,
      counter:blockA?a.id:blockB?b.id:null,id:sa?a.id:sb?b.id:null,player:!a.id||!b.id,power:closing});
  }

  function step(g,control=idle()) {
    if(g.done)return;
    g.time+=dt;
    terrain(g);
    for(const c of g.cars)if(!c.place)drive(g,c,c.id?think(g,c):control);
    const live=g.cars.filter(c=>!c.place);
    for(let i=0;i<live.length;i++)for(let j=0;j<i;j++)collision(g,live[i],live[j]);
    const f=g.floor;
    const over=c=>hypot(c.x-f.x,c.y-f.y)-f.r;
    const fallen=live.filter(c=>over(c)>0).sort((a,b)=>over(b)-over(a));
    for(const c of fallen){
      if(g.alive===1)break;
      c.place=g.alive--; c.outTime=g.time;
      if(c.last!==null)g.cars[c.last].kos++;
      g.events.push({type:'out',id:c.id,by:c.last,x:c.x,y:c.y});
    }
    if(g.alive===1) {
      g.done=true;
      live.find(c=>!c.place).place=1;
    }
  }
  return {create,step,idle,dt,radius,clamp};
})();

