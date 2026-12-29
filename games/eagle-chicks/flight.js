/* All distances are in paper coordinates. The renderer only rotates the
   coordinate system on resize. Fixed ticks keep touch and keyboard identical. */
(() => {
  'use strict';
  const { sin, cos, min, max, hypot, PI, abs } = Math;
  const clamp = (x,a,b) => min(b,max(a,x));
  const mix = (a,b,t) => a+(b-a)*t;
  const lerp = (a,b,t) => ({x:mix(a.x,b.x,t),y:mix(a.y,b.y,t)});
  const dist = (a,b) => hypot(a.x-b.x,a.y-b.y);
  const add = (a,r,t) => ({x:a.x+cos(t)*r,y:a.y+sin(t)*r});
  const dir = (a,b) => Math.atan2(b.y-a.y,b.x-a.x);
  const smooth = t => t*t*(3-2*t);
  const project = (a,b,p) => {
    const t = ((p.x-a.x)*(b.x-a.x)+(p.y-a.y)*(b.y-a.y))/max(1,dist(a,b)**2);
    const point = lerp(a,b,clamp(t,0,1));
    return {point,t,d:dist(point,p)};
  };
  // Time of first contact between two moving discs within one tick.
  function hit(a,b,p,q,r) {
    const x=a.x-p.x,y=a.y-p.y,u=b.x-q.x-x,v=b.y-q.y-y;
    const c=x*x+y*y-r*r, l=u*u+v*v, k=x*u+y*v;
    if(c<=0) return 0;
    if(k>=0 || k*k<l*c) return Infinity;
    const t=c/(-k+Math.sqrt(k*k-l*c));
    return t<=1?t:Infinity;
  }

  // Flock size, red warning in seconds, feint pattern, side step, chase speed.
  const levels = [
    [4,2.65,'000',0,56], [5,2.28,'000',0,63], [6,1.99,'000',0,71],
    [4,1.96,'010',0,78], [6,1.84,'101',0,86], [7,1.75,'011',0,94],
    [5,1.58,'001',55,99], [7,1.49,'110',78,106], [8,1.40,'101',92,112],
    [6,1.27,'?1?',114,118], [8,1.18,'1?1',138,126], [8,1.08,'???',156,134]
  ];
  const STEP=1/120, BLOCK=56, CATCH=36, SPEED=302, GOAL=3;
  const modes=['hen','eagle','drill','endless'];
  class Flight {
    constructor(mode='hen',index=0,wide=false,seed=Math.random()*4294967295,drill=0) {
      this.mode=mode;
      this.index=index;
      this.drill=drill;
      this.seed=seed>>>0 || 1;
      this.w=wide?574:480;
      this.h=wide?480:574;
      this.score=this.shots=this.time=this.phaseTime=this.walk=0;
      this.result='';
      this.perfect=0;
      this.phase='ready';
      this.duration=0;
      this.clean=false;
      this.setup();
    }
    get hunting(){return this.mode==='eagle'}
    get tail(){return this.chicks[this.chicks.length-1]}
    get stage(){return this.mode==='endless'?min(11,Math.floor(this.score/2)+2):this.index}
    get tune(){return this.mode==='drill'?[this.drill?6:4,3.2,this.drill?'111':'000',0,0]:levels[this.stage]}
    get finished(){return this.phase==='won'||this.phase==='lost'}
    get progress(){return clamp(this.phaseTime/this.duration||0,0,1)}
    get aiming(){return ['ready','aim','bait'].includes(this.phase)}
    get control(){return this.aiming||(!this.hunting && (this.phase!=='run'&&this.phase!=='after'&&!this.finished))}
    get end(){return this.aiming?(this.hunting?this.sight:this.tail):this.lock}
    get aligned(){
      if(this.phase==='feint'||this.hunting||!this.control)return false;
      const end=this.end;
      const guard=hit(this.eagle,end,this.hen,this.hen,BLOCK);
      const touch=hit(this.eagle,end,end,end,CATCH);
      return guard<=1 && guard<=touch;
    }
    rand(){this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0; return this.seed/4294967296}
    bound(p,r=48){return {x:clamp(p.x,r,this.w-r),y:clamp(p.y,r,this.h-r)}}
    at(x,y){return {x:x*this.w,y:y*this.h}}
    setPhase(name,duration=0){this.phase=name;this.duration=duration;this.phaseTime=0}
    setup(){
      const n=this.tune[0];
      this.count=n;
      this.gap=n>=7?43:50;
      this.center=this.at(.5,.52);
      this.radius=147;
      this.angle=.17;
      this.turn=-1;
      this.trail=[];
      this.chicks=[];
      this.walk=0;
      for(let i=440;i>=0;i-=2){
        const a=this.angle+i/this.radius;
        this.trace(add(this.center,this.radius,a));
      }
      this.follow();
      this.eagle=this.at(.215,.22);
      this.sight={...this.tail};
      this.lock={...this.tail};
      this.origin={...this.eagle};
      this.target={...this.hen};
      this.base={...this.eagle};
      this.side=0;
      this.plan();
    }
    // Store arc length, not elapsed time. A stop cannot collapse a queue, and
    // a chick samples the same corner as its predecessor, even on a hairpin.
    trace(p){
      const list=this.trail, last=list[list.length-1];
      const delta=last?dist(p,last):0;
      if(last&&delta<.0001)return;
      this.walk+=delta;
      const prev=list[list.length-2];
      if(prev && dist(prev,p)<4 && delta+dist(prev,last)-dist(prev,p)<.00001)list.pop();
      list.push({x:p.x,y:p.y,s:this.walk});
      this.hen={x:p.x,y:p.y};
      while(list.length>2 && list[1].s<min(this.walk-520,(this.tailS??this.walk)-25))list.shift();
    }
    sample(back){
      const list=this.trail, s=this.walk-back;
      let l=0,r=list.length-1;
      while(l+1<r){
        const i=(l+r)>>1;
        if(list[i].s<=s)l=i;else r=i;
      }
      return lerp(list[l],list[r],clamp((s-list[l].s)/(list[r].s-list[l].s),0,1));
    }
    follow(dt){
      const limit=this.walk-64-(this.count-1)*this.gap;
      // The tail crouches at the solid line. Close gaps from front to back
      // during the regroup, never cutting across the old trail.
      // During a counter-run the hen can sprint, but the eagle player
      // can still predict the tail's speed from the approach.
      let rate=0;
      if(this.hunting)rate=this.phase==='dive'?this.chaseSpeed:337;
      else if(this.aiming||this.phase==='feint'){
        // Long continuous drags can stretch the flock, especially during
        // slow drills. Let the tail sprint before a second loop builds up.
        rate=72+clamp((limit-this.tailS-575)*1.85,0,248);
      }else if(this.phase==='after'||this.phase==='run')rate=650;
      this.tailS=dt===undefined?limit:min(limit,this.tailS+dt*rate);
      const gap=(this.walk-this.tailS-64)/max(1,this.count-1);
      for(let i=0;i<this.count;i++)this.chicks[i]=this.sample(64+i*gap);
    }
    // One burst per actual dive. A feint does not replenish it.
    dash(){
      if(this.hunting||this.phase==='ready'||!this.control||this.spent)return false;
      this.spent=true;
      this.burst=.52;
      return true;
    }
    get pace(){
      return SPEED*(this.burst>.32?1.92:this.burst>0?.48:1);
    }
    plan(){
      this.spent=false;
      this.burst=0;
      const [,warning,fakes,side]=this.tune;
      const f=fakes[this.shots%3];
      this.fake=f==='1'||(f==='?'&&this.rand()<.62);
      this.warning=warning*(this.shots===0?1: .93+.13*this.rand());
      this.side=side*(this.rand()<.5?1:-1);
      this.base={...this.eagle};
    }
    start(){
      if(this.phase!=='ready')return;
      this.warn();
    }
    warn(){
      // Choose the bank before signalling. Avoid lining up a dive with a
      // motionless guard. Never choose a side in response to a late dodge.
      if(!this.hunting&&this.side){
        const a=dir(this.base,this.tail)+PI/2;
        const clearance=d=>project(this.bound(add(this.base,d,a),63),this.tail,this.hen).d;
        if(clearance(this.side)<BLOCK+24&&clearance(-this.side)>clearance(this.side))this.side*=-1;
      }
      if(this.hunting)this.setPhase('aim');
      else this.setPhase(this.fake?'bait':'aim',this.fake?this.warning*.68:this.warning);
    }
    aimAt(p){
      if(this.hunting)this.sight=this.bound(p,0);
      else this.target=this.bound(p);
    }
    shoot(){
      if(!this.hunting||this.phase!=='aim')return;
      this.origin={...this.eagle};
      this.lock=add(this.eagle,900,dir(this.eagle,this.sight));
      this.setPhase('dive',900/521);
      this.intercept=project(this.eagle,this.lock,this.hen).point;
    }
    flee(){
      const a=this.hen,center=this.at(.5,.5);
      // Pick a long, open bend across the page, away from the collision.
      let best=-Infinity,b,c;
      for(let i=0;i<12;i++){
        const p=this.bound(add(center,300,i*PI/6),72);
        const value=dist(a,p)+70*this.rand()-dist(center,lerp(a,p,.5))*.65;
        if(value>best){best=value;b=p}
      }
      const bend=(this.rand()<.5?-1:1)*(.65+this.rand()*.45);
      c=this.bound(add(lerp(a,b,.5),135*bend,dir(a,b)+PI/2),60);
      this.runPath=[a,c,b];
      this.runFrom={...this.eagle};
      // Predict the actual back of the curved queue, not its starting place.
      let remain=64+(this.count-1)*this.gap,q=b;
      for(let i=39;i>=0&&remain>0;i--){
        const u=i/40,v=lerp(lerp(a,c,u),lerp(c,b,u),u),step=dist(q,v);
        q=lerp(q,v,min(1,remain/step));remain-=step;
      }
      if(remain>0)q=this.sample(remain);
      this.perch=this.perchFor(q,b,false);
    }
    perchFor(tail,hen,otherSide){
      let high=-Infinity,next;
      const center=this.at(.5,.5);
      for(let i=0;i<20;i++){
        const p=this.bound(add(center,300,i*PI/10),66);
        const d=dist(p,tail);
        const ideal=this.hunting?285:otherSide?338:327;
        const value=-(abs(d-ideal)*.86)+min(155,project(p,tail,hen).d)+
          min(230,dist(this.eagle,p))*(otherSide?.9:.29)+this.rand()*63;
        if(value>high&&d>(this.hunting?192:otherSide?288:273)){high=value;next=p}
      }
      return next||this.bound(add(center,310,dir(tail,center)),65);
    }
    attack(){
      if(this.phase==='bait'){
        this.origin={...this.eagle};
        this.lock={...this.tail};
        this.perch=this.perchFor(this.tail,this.hen,true);
        this.setPhase('feint',.91);
      }else{
        this.origin={...this.eagle};
        this.lock={...this.tail};
        this.setPhase('lock',this.mode==='drill'?.68:.43-this.stage*.017);
      }
    }
    resolve(kind){
      this.result=kind;
      this.shots++;
      this.clean=false;
      const good=this.hunting?kind==='catch':kind==='block';
      if(good){
        this.score++;
        // A clean score rewards intercepting early or aiming through the centre.
        this.clean=this.hunting?project(this.origin,this.lock,this.tail).d<=15:dist(this.eagle,this.tail)>112;
        if(this.clean)this.perfect++;
      }
      this.impact={...this.eagle};
      this.setPhase('after',1.36);
    }
    regroup(){
      if(this.mode!=='drill'){
        if(this.score===GOAL && this.mode!=='endless')return this.setPhase('won');
        if(this.hunting?this.shots>=5:this.result==='catch')return this.setPhase('lost');
      }
      if(this.mode==='endless'&&this.score%3===0&&this.count<8){
        this.count++;this.gap=this.count>=7?43:50;this.follow();
      }
      if(!this.hunting)this.flee();
      else {
        this.runFrom={...this.eagle};
        this.perch=this.perchFor(this.tail,this.hen,false);
      }
      this.setPhase('run',this.hunting?1.15:1.67);
    }
    get chaseSpeed(){return this.tune[4]*(1+min(5,this.shots)*.035)}
    ai(dt){
      const speed=this.chaseSpeed;
      if(this.phase==='dive'&&this.phaseTime>.38-.021*this.stage){
        this.move(this.intercept,dt*(110+this.stage*12));
      }else{
        this.angle+=this.turn*dt*speed/this.radius;
        const p=add(this.center,this.radius,this.angle);
        this.move(p,dt*(speed+70));
      }
      this.follow(dt);
    }
    move(target,step){
      const d=dist(target,this.hen);
      if(d>.0001)this.trace(lerp(this.hen,target,min(1,step/d)));
    }
    tick(dt=STEP){
      if(this.finished||this.phase==='ready')return;
      this.phaseTime+=dt;
      this.time+=dt;
      const t=this.progress, prev=this.hen, last=this.tail;
      if(this.phase==='after'){
        if(this.result!=='miss'){
          this.eagle=lerp(this.impact,this.origin,.46*smooth(min(1,t*1.6)));
        }
        if(!this.hunting)this.follow(dt);
        if(t>=1)this.regroup();
        return;
      }
      if(this.hunting)this.ai(dt);
      if(this.phase==='run'){
        if(!this.hunting){
          const [a,c,b]=this.runPath;
          const u=.42*t+.58*smooth(t);
          this.trace(lerp(lerp(a,c,u),lerp(c,b,u),u));
          this.follow(dt);
        }
        this.eagle=lerp(this.runFrom,this.perch,smooth(t));
        if(t>=1){
          this.target={...this.hen};
          this.sight={...this.tail};
          this.plan();
          this.warn();
        }
        return;
      }
      if(!this.hunting){
        this.move(this.target,this.pace*dt);
        this.burst=max(0,this.burst-dt);
        // Keep the locked chick planted. The front of the line still
        // walks every bend while the hen rushes across to intercept.
        this.follow(min(dt,dist(this.hen,prev)/196));
      }
      if(this.aiming){
        if(this.hunting)return;
        if(this.side){
          const a=dir(this.base,this.tail)+PI/2;
          // The fastest opponents bank late. The dashed route always
          // follows their actual position and stops changing at lock.
          const bank=this.stage<8?smooth(t):smooth(max(0,(t-.24)/.76));
          this.eagle=this.bound(add(this.base,this.side*bank,a),63);
        }
        // Never lock a dive on top of its target. If the trailing chick
        // has run under the perch, visibly back out and telegraph again.
        if(t>=1){
          if(dist(this.eagle,this.tail)<137){
            this.origin={...this.eagle};
            this.lock={...this.tail};
            this.perch=this.perchFor(this.tail,this.hen,true);
            this.setPhase('feint',.78);
          }else this.attack();
        }
      }else if(this.phase==='feint'){
        const lunge=lerp(this.origin,this.lock,.32);
        this.eagle=t<.29?lerp(this.origin,lunge,smooth(t/.29)):lerp(lunge,this.perch,smooth((t-.29)/.71));
        if(t>=1){
          this.fake=false;
          this.base={...this.eagle};
          this.side*=this.stage<8?-.72:-.96;
          this.warn();
        }
      }else if(this.phase==='lock'){
        if(t>=1)this.setPhase('dive',this.mode==='drill'?.96:.70-this.stage*.024);
      }else if(this.phase==='dive'){
        const a=this.eagle, b=lerp(this.origin,this.lock,this.hunting?t:t*(.72+.28*t));
        const guard=hit(a,b,prev,this.hen,BLOCK);
        const chick=hit(a,b,last,this.tail,CATCH);
        this.eagle=lerp(a,b,min(1,guard,chick));
        if(guard<=1&&guard<=chick)this.resolve('block');
        else if(chick<=1)this.resolve('catch');
        else if(t>=1||this.eagle.x<18||this.eagle.x>this.w-18||this.eagle.y<18||this.eagle.y>this.h-18)this.resolve('miss');
      }
    }
  }
  globalThis.Chase={Flight,levels,modes,STEP,BLOCK,CATCH,SPEED,GOAL,clamp,dist,lerp,project,dir,add,hit};
})();