'use strict';

const PinballField = (() => {
  // One set of coordinates drives both the rails in the illustration and their collisions.
  const outer = [[129,461],[58,423],[38,407],[28,388],[25,362],[25,114],[29,85],[40,62],[59,42],[84,29],[116,22],[155,20],[294,20],[331,23],[358,30],[379,42],[397,60],[409,82],[415,106],[416,130],[416,504]];
  const divider = [[272,461],[343,423],[363,407],[373,388],[377,366],[377,141]];
  const sling = [[64,330],[72,335],[126,403],[129,410],[120,409],[82,388],[73,375],[62,339],[64,330]];
  const mirror = points => points.map(([x,y]) => [401-x,y]);
  const lamps = [116,168,220,272].map((x,i) => ({x, y:103, letter:'LUNA'[i]}));
  const bells = [{x:127,y:173,r:23,color:'#b8c7b6'}, {x:269,y:173,r:23,color:'#d6aca0'}, {x:198,y:241,r:25,color:'#e4c184'}];
  const tracks = [outer, divider, sling, mirror(sling)];
  const rails = tracks.flatMap(points => points.slice(1).map(([x,y],i) => [points[i][0],points[i][1],x,y,2.8]));
  // Blend the thinner wire into the hinge. No pocket at the change in radius.
  rails.push([94,447.5,129,461,7.4],[307,447.5,272,461,7.4]);
  for (const x of [90,142,194,246,298]) rails.push([x,98,x,109,2.6]);
  return {outer, divider, sling, tracks, rails, bells, lamps, pivots:[129,272], pivotY:461, length:61, batRadius:7.4, radius:6.6, maxSpeed:1250, fixedStep:1/240};
})();

// The moon cabinet is the original layout. Each edition has its own three stamps.
const PinballModes = [
  {id:'moon', bells:PinballField.bells, goals:['bells','bank','luna'], limits:[3,1,4]},
  {id:'tide', bells:[{x:196,y:164,r:23},{x:281,y:224,r:23},{x:116,y:226,r:25}],
    gates:[[60,275],[341,275]], goals:['warp','cascade','lanes'], limits:[2,1,2]},
  {id:'swarm', bells:[{x:106,y:183,r:23},{x:294,y:183,r:23},{x:201,y:207,r:25}],
    goals:['chorus','duet','chain'], limits:[3,2,6]},
  {id:'catchL', side:0, goals:['catchL'], limits:[1]},
  {id:'catchR', side:1, goals:['catchR'], limits:[1]},
  {id:'aim', goals:['aim'], limits:[1]}
];
const countBits = mask => mask.toString(2).split('1').length-1;

class PaperPinball {
  constructor(mode=0) { this.reset(mode); }

  reset(mode=this.mode) {
    this.mode=mode;
    this.layout=PinballModes[mode];
    this.bells=this.layout.bells || PinballField.bells;
    this.training=mode>=3;
    this.rounds=this.training ? 1 : 3;
    this.progress=this.layout.goals.map(()=>0);
    this.score=this.hits=this.time=this.bestCombo=this.saves=this.rescues=0;
    this.bellMask=this.laneMask=this.gateMask=0;
    this.number=1;
    this.held=[false,false];
    this.stroke=[0,0];
    this.strikes=[0,0];
    this.angles=[0.43,Math.PI-0.43];
    this.effects=[];
    this.serve();
  }

  makeBall(id=0) {
    return {id,x:397,y:446,vx:0,vy:0,inChute:true,onLamp:0,lastLane:[-2,-2],lastStroke:[-1,-1],
      lastBell:[-2,-2,-2],lastWarp:-5,anchorX:397,anchorY:446,since:this.time,route:this.time};
  }

  serve() {
    this.phase='ready';
    this.ball=this.makeBall();
    if (this.layout.side!==undefined) {
      Object.assign(this.ball,{x:this.layout.side?354:47,y:332,inChute:false});
    }
    this.balls=[this.ball];
    this.pending=[];
    this.charge=0;
    this.charging=false;
    this.nudged=false;
    this.gatesOpen=true;
    this.lights=this.doubleTime=this.combo=this.duet=0;
    this.chainUntil=this.practiceShot=0;
    this.lastBell=[-2,-2,-2];
    this.effects.length=0;
  }

  get inChute() { return this.balls.some(b=>b.inChute); }
  get complete() { return this.progress.every((n,i)=>n>=this.layout.limits[i]); }

  // A quick tap still completes the upstroke. Holding the flipper cradles the marble.
  flip(i,down) {
    if (down && !this.held[i]) {
      this.strikes[i]++;
      this.stroke[i]=.07;
      if (this.phase==='playing' && !this.doubleTime) {
        this.lights=i ? ((this.lights<<1)&15)|(this.lights>>3) : (this.lights>>1)|((this.lights&1)<<3);
      }
    }
    this.held[i]=down;
  }

  get canNudge() {
    return !this.training && !this.nudged && this.phase==='playing' &&
      this.balls.some(b=>!b.inChute && b.y<485);
  }

  nudge() {
    if (!this.canNudge) return false;
    this.nudged=true;
    const side=Number(this.held[1])-Number(this.held[0]);
    for (const b of this.balls) {
      if (b.inChute || b.y>=485) continue;
      b.vx+=145*side;
      b.vy-=side?205:250;
      this.limitSpeed(b);
      this.effects.push({kind:'nudge',time:this.time,x:b.x,y:b.y,side});
    }
    return true;
  }

  pressSpring() {
    if (this.phase==='ready' && !this.charging) this.charging=true;
  }

  releaseSpring(cancel=false) {
    if (!this.charging) return;
    this.charging=false;
    if (!cancel && this.phase==='ready') {
      this.phase='playing';
      this.ball.since=this.ball.route=this.time;
      // A detent on the training plunger broadens a direct path through U.
      const guide=this.mode===5 && this.charge>=.45 && this.charge<=.6;
      if (guide) this.ball.y=446+22*111/216;
      this.ball.vy=this.layout.side===undefined ? -(825+320*(guide?111/216:this.charge)) : 230;
      if (this.mode===2) this.pending=[this.time+.61,this.time+1.22];
    } else if (this.layout.side===undefined) this.ball.y=446;
    this.charge=0;
  }

  advance(i,amount) {
    this.progress[i]=Math.max(this.progress[i],Math.min(this.layout.limits[i],amount));
  }

  scoreAt(points,x,y,kind,index) {
    const gain=points*(this.doubleTime>0?2:1);
    this.score+=gain;
    this.effects.push({kind,index,x,y,gain,time:this.time});
    if (kind==='bank') return;
    const target=kind+index;
    if (target!==this.lastTarget || this.time>=this.chainUntil) {
      this.combo=this.time<this.chainUntil ? Math.min(12,this.combo+1) : 1;
      this.bestCombo=Math.max(this.bestCombo,this.combo);
      this.lastTarget=target;
      this.chainUntil=this.time+3;

    }
    if (kind==='bell') {
      this.bellMask|=1<<index;
      if (this.mode===0) this.advance(0,countBits(this.bellMask));
      if (this.mode===1 && this.time-this.ball.lastWarp<2) this.advance(1,1);
      if (this.mode===2 && this.balls.length>1) this.advance(0,this.progress[0]+1);
    }
    if (kind==='lane' && this.mode===1) {
      this.laneMask|=1<<index;
      this.advance(2,countBits(this.laneMask));
    }
    if (kind==='lamp') {
      if (this.mode===0) this.advance(2,countBits(this.lights));
      if (this.mode===5 && index===1) this.advance(0,1);
    }
  }

  returnShot(i) {
    this.saves++;
    this.gatesOpen=true;
    if (this.mode===2 && this.balls.length>1) {
      this.duet|=1<<i;
      this.advance(1,countBits(this.duet));
    }
    if (this.layout.side===i) this.practiceShot=1;
    if (this.combo>=3) {
      if (this.mode===2) this.advance(2,this.combo);
      this.scoreAt(50*this.combo,this.ball.x,this.ball.y,'bank',i);
      this.chainUntil=this.combo=0;
      if (this.mode===0) this.advance(1,1);
    }
  }

  drain() {
    if (this.number<this.rounds) {
      this.number++;
      this.serve();
    } else {
      this.phase='over';
      this.doubleTime=0;
      this.held.fill(false);
    }
  }

  moveBats(dt) {
    for (let i=0;i<2;i++) {
      const up=this.held[i] || this.stroke[i]>0;
      this.stroke[i]=Math.max(0,this.stroke[i]-dt);
      const leftAngle=up ? -.55 : .43;
      const target=i===0 ? leftAngle : Math.PI-leftAngle;
      const delta=Math.min(Math.abs(target-this.angles[i]),(up?14:7.2)*dt);
      this.angles[i]+=Math.sign(target-this.angles[i])*delta;
    }
  }

  static closest(x,y,ax,ay,bx,by) {
    const dx=bx-ax, dy=by-ay;
    const t = Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy || 1)));
    return {x:ax+t*dx, y:ay+t*dy};
  }

  bounce(nx,ny,surfaceX,surfaceY,restitution) {
    const b=this.ball;
    const approach=(b.vx-surfaceX)*nx+(b.vy-surfaceY)*ny;
    if (approach >= 0) return;
    b.vx -= (1+restitution)*approach*nx;
    b.vy -= (1+restitution)*approach*ny;
    this.limitSpeed();
  }

  limitSpeed(b=this.ball) {
    const speed=Math.hypot(b.vx,b.vy);
    if (speed > PinballField.maxSpeed) {
      b.vx *= PinballField.maxSpeed/speed;
      b.vy *= PinballField.maxSpeed/speed;
    }
  }

  // Sweep the ball against a rotating capsule, including the rounded tip.
  // Ball speed plus maximum tip speed bounds the rate at which the gap can close.
  batContact(i, startAngle, endAngle, dt) {
    const f=PinballField, b=this.ball, ax=f.pivots[i], ay=f.pivotY;
    const range=f.length+f.batRadius+f.radius+f.maxSpeed*dt+1;
    if (Math.abs(b.x-ax)>range || Math.abs(b.y-ay)>range) return null;
    const omega=(endAngle-startAngle)/dt;
    const bound=Math.hypot(b.vx,b.vy)+Math.abs(omega)*f.length;
    let t=0;
    for (let j=0;j<22;j++) {
      const angle=startAngle+omega*t, x=b.x+b.vx*t, y=b.y+b.vy*t;
      const near=PaperPinball.closest(x,y,ax,ay,ax+f.length*Math.cos(angle),ay+f.length*Math.sin(angle));
      const dx=x-near.x, dy=y-near.y, dist=Math.hypot(dx,dy);
      const gap=dist-f.batRadius-f.radius;
      if (gap <= 0.025) {
        const nx=dist ? dx/dist : 0, ny=dist ? dy/dist : -1;
        return {i, t, nx, ny, push:Math.max(0,0.04-gap), sx:-omega*(near.y-ay), sy:omega*(near.x-ax)};
      }
      if (!bound) break;
      t += gap/bound;
      if (t>dt) break;
    }
    return null;
  }

  railContact([ax,ay,bx,by,r]) {
    const b=this.ball, limit=PinballField.radius+r;
    if (b.x<Math.min(ax,bx)-limit || b.x>Math.max(ax,bx)+limit || b.y<Math.min(ay,by)-limit || b.y>Math.max(ay,by)+limit) return;
    const p=PaperPinball.closest(b.x,b.y,ax,ay,bx,by);
    const dx=b.x-p.x,dy=b.y-p.y,d=Math.hypot(dx,dy);
    if (d>=limit || d===0) return;
    const nx=dx/d, ny=dy/d;
    b.x+=nx*(limit-d+0.015); b.y+=ny*(limit-d+0.015);
    this.bounce(nx,ny,0,0,0.68);
  }

  contacts(previousY) {
    const b=this.ball, f=PinballField;
    for (const rail of f.rails) this.railContact(rail);
    // A wire gate closes only after the ball passes out of the spring lane.
    if (b.inChute && b.y<128) b.inChute=false;
    if (!b.inChute) this.railContact([377,141,416,130,2.1]);
    this.bells.forEach((bell,i) => {
      const dx=b.x-bell.x, dy=b.y-bell.y, d=Math.hypot(dx,dy), limit=bell.r+f.radius;
      if (d>=limit) return;
      const nx=d ? dx/d : 0, ny=d ? dy/d : -1;
      b.x=bell.x+nx*(limit+0.04); b.y=bell.y+ny*(limit+0.04);
      this.bounce(nx,ny,0,0,0.8);
      if (this.time-b.lastBell[i] > 0.10) {
        const kick=Math.max(0,460-(b.vx*nx+b.vy*ny));
        b.vx+=nx*kick; b.vy+=ny*kick;
        this.lastBell[i]=b.lastBell[i]=this.time;
        this.hits++;
        this.scoreAt(100,bell.x,bell.y,'bell',i);
      }
    });
    if (this.layout.gates && this.gatesOpen && this.time-b.lastWarp>.8) {
      this.layout.gates.forEach(([x,y],i)=>{
        if (this.time-b.lastWarp<=.8 || Math.hypot(b.x-x,b.y-y)>19) return;
        this.gatesOpen=false;
        b.lastWarp=this.time;
        this.gateMask|=1<<i;
        this.advance(0,countBits(this.gateMask));
        this.scoreAt(75,x,y,'warp',i);
        [b.x,b.y]=this.layout.gates[1-i];
        b.vx=i?365:-365;
        b.vy=-520;
      });
    }
    let inside=0;
    f.lamps.forEach(({x,y},i) => {
      if (Math.hypot(b.x-x,b.y-y)>18) return;
      const bit=1<<i;
      inside|=bit;
      if (b.onLamp&bit || this.lights&bit || this.doubleTime>0) return;
      this.lights|=bit;
      this.scoreAt(50,x,y,'lamp',i);
      if (this.lights===15) this.doubleTime=15;
    });
    b.onLamp=inside;
    if (previousY<391 && b.y>=391) {
      const lane=b.x<72 ? 0 : b.x>329 && b.x<377 ? 1 : -1;
      if (lane>=0 && this.time-b.lastLane[lane]>0.5) {
        b.lastLane[lane]=this.time;
        this.scoreAt(25,b.x,b.y,'lane',lane);
      }
    }
  }


  moveBall(b,oldAngles,dt) {
    this.ball=b;
    const previousY=b.y;
    b.vy+=630*dt;
    this.limitSpeed();
    let first=null;
    for (let i=0;i<2;i++) {
      const hit=this.batContact(i,oldAngles[i],this.angles[i],dt);
      if (hit && (!first || hit.t<first.t)) first=hit;
    }
    if (first) {
      b.x+=b.vx*first.t+first.nx*first.push;
      b.y+=b.vy*first.t+first.ny*first.push;
      this.bounce(first.nx,first.ny,first.sx,first.sy,first.sy===0 && b.vy<380 ? .47 : .76);
      // A rising bat can touch the same ball on several adjacent substeps.
      if (first.sy<-65 && first.ny<-.3 && b.vy<-180 && b.lastStroke[first.i]!==this.strikes[first.i]) {
        b.lastStroke[first.i]=this.strikes[first.i];
        this.returnShot(first.i);
      }
    }
    const remaining=dt-(first?.t || 0);
    b.x+=b.vx*remaining; b.y+=b.vy*remaining;
    this.contacts(previousY);

    // Detect a resting seam or a closed orbit even if the marble is still moving.
    // A held flipper is a legitimate cradle. Release it to restart the timer.
    if (b.y>410 && (b.x<200?this.held[0]:this.held[1])) {
      b.since=b.route=this.time;
    }
    if (Math.hypot(b.x-b.anchorX,b.y-b.anchorY)>26) {
      b.anchorX=b.x; b.anchorY=b.y; b.since=this.time;
    }
    if (b.y>395 && b.y<465 && b.vy<0 && b.x>120 && b.x<280) b.route=this.time;
    if (this.time-b.since>2.2 || this.time-b.route>18 || b.x<20 || b.x>418 || b.y<16) {
      this.rescues++;
      b.inChute=false;
      b.x=(this.rescues%2)?47:354; b.y=325;
      b.vx=0; b.vy=165; b.since=b.route=this.time;
      this.effects.push({kind:'rescue',time:this.time,x:b.x,y:b.y,gain:0});
    }
    this.limitSpeed();
  }

  collidePair(a,b) {
    const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
    if (d>=2*PinballField.radius) return;
    const nx=d?dx/d:1,ny=d?dy/d:0;
    const shift=(2*PinballField.radius-d)/2+.01;
    a.x-=nx*shift; a.y-=ny*shift; b.x+=nx*shift; b.y+=ny*shift;
    const impulse=.94*Math.max(0,(a.vx-b.vx)*nx+(a.vy-b.vy)*ny);
    a.vx-=nx*impulse; a.vy-=ny*impulse; b.vx+=nx*impulse; b.vy+=ny*impulse;
  }

  step(dt=PinballField.fixedStep) {
    if (this.phase==='over') return;
    this.time+=dt;
    const oldAngles=[...this.angles];
    this.moveBats(dt);
    while (this.effects.length && this.time-this.effects[0].time>.64) this.effects.shift();
    if (this.phase==='ready') {
      if (this.charging && this.layout.side===undefined) this.charge=Math.min(1,this.charge+dt/.9);
      if (this.layout.side===undefined) this.ball.y=446+22*this.charge;
      return;
    }
    if (this.doubleTime>0) {
      this.doubleTime=Math.max(0,this.doubleTime-dt);
      if (!this.doubleTime) this.lights=0;
    }
    if (this.time>=this.chainUntil) this.combo=0;
    if (this.pending.length && this.time>=this.pending[0]) {
      this.pending.shift();
      const extra=this.makeBall(2-this.pending.length);
      extra.vy=extra.id===1?-1100:-925;
      this.balls.push(extra);
    }
    for (const b of this.balls) this.moveBall(b,oldAngles,dt);
    for (let i=0;i<this.balls.length;i++) {
      for (let j=0;j<i;j++) this.collidePair(this.balls[i],this.balls[j]);
    }
    if (this.practiceShot && this.ball.y<310) this.advance(0,1);
    if (this.training && this.complete) {
      this.phase='over';
      this.held.fill(false);
      return;
    }
    this.balls=this.balls.filter(b=>b.y<=531);
    if (this.balls.length) this.ball=this.balls[0];
    else if (!this.pending.length) this.drain();
  }
}
