/* Fixed 240 Hz simulation. Even the fastest opposing motions close by less
   than 11 units per step (puck diameter 30). No screen coordinates here. */
const Hockey = (() => {
  'use strict';
  const {W,H,X,Y,R,layouts}=Rinks;
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(v,hi));
  const profiles=[
    // Max puck speed, reaction interval, paw speed, error, anticipation
    [695,.32,204,47,.14], [920,.18,330,27,.56], [1110,.106,445,18,.85], [1150,.115,485,15,.94]
  ];
  const length=Math.hypot;
  const body=(x,y)=>({x,y,vx:0,vy:0});
  const PR=15, BAT=33, STEP=1/240;
  function roundCorner(b,r) {
    const x=clamp(b.x,X+R,W-X-R),y=clamp(b.y,Y+R,H-Y-R);
    const dx=b.x-x,dy=b.y-y,d=length(dx,dy);
    if(d<=R-r)return;
    b.x=x+dx*(R-r)/d;b.y=y+dy*(R-r)/d;
    return [-dx/d,-dy/d];
  }
  function move(b,dest,speed,top,layout){
    const ox=b.x,oy=b.y;
    const dx=dest.x-ox,dy=dest.y-oy;
    const t=Math.min(top?1:.22,speed*STEP/(length(dx,dy)||1));
    b.x+=dx*t;
    b.y=top?Math.min(340-BAT,oy+dy*t):Math.max(340+BAT,oy+dy*t);
    roundCorner(b,BAT);
    for(const x of layout.pins){
      const dx=b.x-x,dy=b.y-340,d=length(dx,dy);
      if(d<BAT+20){b.x=x+dx*(BAT+20)/d;b.y=340+dy*(BAT+20)/d}
    }
    b.vx=(b.x-ox)/STEP;b.vy=(b.y-oy)/STEP;
  }
  const mirror=x=>{
    const span=W-2*(X+PR);
    return X+PR+span-Math.abs(((x-X-PR)%(span*2)+2*span)%(span*2)-span);
  };
  class Match {
    constructor(level,field,practice,emit){
      this.level=level; this.layout=layouts[field]; this.practice=practice; this.emit=emit;
      [this.max,this.delay,this.speed,this.error,this.read]=profiles[level];
      this.goals=[0,0];this.best=this.saves=this.shots=this.banks=0;
      this.serve();
    }
    serve(){
      this.started=false;this.scored=false;
      const i=this.goals[0]+this.goals[1];
      const sx=this.practice?[210,170,250,125,295][this.goals[0]]:210;
      this.me=body(sx,545);this.aim=body(sx,545);
      this.p=body(sx,439);this.spin=0;this.slices=0;
      const offset=this.level===0? (i===0?104:68+Math.random()*10):this.level===1?54:24;
      this.bot=body(210+offset*(i%2?-1:1),120);
      this.focus=body(this.bot.x,120);
      this.think=this.delay;this.last=-1;this.stall=this.combo=this.bounces=this.time=0;
      this.jet=false;this.pinTime=-1;this.touchTime=[-1,-1];
    }
    // AI receives only the puck and its own position at each observation.
    decide(){
      const b=this.bot,p=this.p;
      const err=(Math.random()*2-1)*this.error;
      const timeToGuard=clamp((115-p.y)/(p.vy||1),0,.6);
      let x=mirror(p.x+p.vx*timeToGuard*this.read),y=116;
      if(p.y>345){
        x=210+clamp((x-210)*.55,-75,75);
        if(!this.level)x=210+(b.x-210)*.74;
      }else if(p.y<b.y-20&&p.vy<30){
        // Skate around the puck before clearing it out of the corner.
        x=p.x+(p.x>210?-64:64); y=73;
      }else if(p.vy< -240&&p.y>220){
        y=108; x=clamp(x,122,298);
      }else if(p.y<=345){
        const lead=clamp(length(p.x-b.x,p.y-b.y)/this.speed,.02,.24)*this.read;
        const target=210+(Math.random()-.5)*112;
        x=mirror(p.x+p.vx*lead)+clamp((p.x-target)*.125,-18,18);
        y=Math.min(307,p.y+p.vy*lead+26);
        if(p.y<94&&b.y<100)x=p.x;
      }
      this.focus={x:clamp(x+err,53,367),y:clamp(y+err*.26,71,307)};
      this.think+=this.delay*(.88+.24*Math.random());
    }
    limit(max){
      const p=this.p,q=max/length(p.vx,p.vy);
      if(q<1){p.vx*=q;p.vy*=q}
    }
    impact(nx,ny,kind,b=body(0,0),side=-1){
      const p=this.p;
      const closing=(b.vx-p.vx)*nx+(b.vy-p.vy)*ny;
      if(closing<=0)return;
      const bat=side>=0;
      const impulse=closing*(bat?1.88:kind==='pin'?2.12:1.965);
      const sweep=bat?-b.vx*ny+b.vy*nx:0,brush=sweep*.16;
      const save=side===0&&p.vy>195&&p.y>495&&Math.abs(p.x+(642-p.y)*p.vx/p.vy-210)<this.layout.goal;
      p.vx+=nx*impulse-ny*brush;p.vy+=ny*impulse+nx*brush;
      this.limit(this.max);
      // Count a touch once even if the player keeps pressure on the puck.
      // Audio debouncing must never hide a save or a change of possession.
      if(bat){
        const old=this.touchTime[side];this.touchTime[side]=this.time;
        if(this.last===side&&this.time-old<.075)return;
        // A fast sideways brush cuts the puck. A square block cancels spin.
        // Measure it only on a new contact, not while pinning the puck.
        this.spin=Math.sign(sweep)*clamp((Math.abs(sweep)-130)/285,0,1.8);
        if(side===0&&Math.abs(this.spin)>.12)this.slices++;
        if(this.last!==side||this.practice){
          this.combo++;this.best=Math.max(this.best,this.combo);
        }
        if(side===0){this.shots++;if(save)this.saves++}
        this.last=side;this.bounces=0;
      }else{
        this.bounces++;
        if(closing<32||this.time-this.pinTime<.026)return;
        this.pinTime=this.time;
        // On a bank the opposite edge catches the ice.
        this.spin*=(kind==='pin'?-.92:-.62);
      }
      this.emit(save?'save':kind,p.x-PR*nx,p.y-PR*ny,side,closing);
    }
    obstacle(x,y,r,kind){
      const p=this.p,dx=p.x-x,dy=p.y-y,d=length(dx,dy);
      if(d>=r+PR)return;
      const a=dx/(d||1),b=d?dy/d:1;
      p.x=x+(r+PR)*a;p.y=y+(r+PR)*b;
      this.impact(a,b,kind);
    }
    boundary(){
      const p=this.p,g=this.layout.goal;
      if(Math.abs(p.x-210)<g+21&&Math.abs(p.y-340)>278){
        const sy=p.y<340?Y:H-Y;
        for(const s of [-1,1])this.obstacle(210+s*g,sy,5,'post');
        if(Math.abs(p.x-210)<g)return;
      }
      const n=roundCorner(p,PR);
      if(n)this.impact(n[0],n[1],'rail');
    }
    paddle(b,side){
      const p=this.p,dx=p.x-b.x,dy=p.y-b.y,d=length(dx,dy);
      if(d>=BAT+PR)return;
      const nx=dx/(d||1),ny=d?dy/d:side?1:-1;
      p.x=b.x+nx*(BAT+PR);p.y=b.y+ny*(BAT+PR);
      this.impact(nx,ny,'bat',b,side);
      this.boundary();
      for(const x of this.layout.pins)this.obstacle(x,340,20,'pin');
      const gap=BAT+PR-length(p.x-b.x,p.y-b.y);
      if(gap>.04){
        // A trapped puck pushes the paw back. Let the puck slide out along
        // the local tangent instead of teleporting it through the board.
        b.x-=gap*nx;b.y-=gap*ny;
        const dir=(-ny*p.vx+nx*p.vy)||((b.x<210?1:-1)*(side?1:-1));
        if(Math.abs(dir)<145){
          p.vx=-ny*Math.sign(dir)*156;p.vy=nx*Math.sign(dir)*156;
        }
      }
    }
    step(){
      if(!this.started||this.scored)return;
      this.time+=STEP;
      const proximity=length(this.p.x-this.me.x,this.p.y-this.me.y);
      // Keep the follow-through just below puck speed at contact. A single
      // fast swipe then creates one impulse, even at the slowest setting.
      move(this.me,this.aim,proximity<63?this.max*.94:1440,false,this.layout);
      if(!this.practice){
        this.think-=STEP;if(this.think<=0)this.decide();
        move(this.bot,this.focus,this.speed,true,this.layout);
      }
      const p=this.p;
      if(Math.abs(this.spin)>.015){
        const turn=this.spin*STEP,cos=Math.cos(turn),sin=Math.sin(turn);
        const u=p.vx*cos-p.vy*sin;
        p.vy=p.vx*sin+p.vy*cos;p.vx=u;
        this.spin*=Math.exp(-2.15*STEP);
      }else this.spin=0;
      p.x+=p.vx*STEP;p.y+=p.vy*STEP;
      p.vx*=.99968;p.vy*=.99968;
      this.boundary();
      for(const x of this.layout.pins)this.obstacle(x,340,20,'pin');
      this.paddle(this.me,0);
      if(!this.practice)this.paddle(this.bot,1);
      const jet=this.layout.jets.some(x=>Math.abs(p.x-x)<26&&Math.abs(p.y-340)<44);
      if(jet&&!this.jet){
        p.vx*=1.3;p.vy=p.vy*1.32+Math.sign(p.vy||1)*115;
        this.limit(this.max*1.17);this.emit('jet',p.x,p.y);
      }
      this.jet=jet;
      if(p.y<Y-PR*.58||p.y>H-Y+PR*.58){
        const side=p.y<340?0:1;
        this.scored=true;
        this.goals[side]++;
        const bank=!side&&this.last===0&&this.bounces>0;
        if(bank)this.banks++;
        this.emit(bank?'bank':'goal',p.x,p.y,side);return;
      }
      // Return a slow or nearly horizontal free puck to play after a lull.
      if(this.last!==-1){
        this.stall=Math.abs(p.vy)<55?this.stall+STEP:0;
        if(this.stall>1.45){
          p.vy=p.y>340?-145:145;p.vx+=(210-p.x)*.37;
          this.limit(this.max);this.stall=0;this.emit('drop',p.x,p.y);
        }
      }
    }
  }
  return {Match,STEP,clamp};
})();