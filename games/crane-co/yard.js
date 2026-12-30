/* Lengths in toy blocks. X/Z are the tabletop, positive Y is up. */
'use strict';
const CraneYard = (() => {
  // A line contains a cargo type, pickup(s), pad and optional horizontal rail.
  // A negative speed means that the rail runs in the opposite direction.
  const jobs = [
    [14, [0, [[-1.65,1.9]], [3.55,.35]]],
    [24, [1, [[-.8,-1.95]], [4.2,1.95]], [0, [[-1.86,2]], [3.4,-2]]],
    [22, [0, [[-1.65,-1.8],[-1.2,2]], [3.7,.5]]],
    [18, [0, [[-1.65,1.75]], [2.62,-1.25], 2.23,.89]],
    [25, [0, [[-1.75,-1.65]], [2.87,1.88],1.92,1.14], [1, [[-1.5,1.95]], [3.7,-1.73]]],
    [23, [2, [[-1.58,1.88],[1.24,-2.2]], [4.14,1.18]]],
    [26, [2, [[-.98,-1.8]], [3,1.9],1.86,-.99], [1, [[-1.8,1.92]], [3.86,-1.93]]],
    [31, [0, [[-1.75,2.05],[1.14,2.13],[-1.5,-1.88]], [3.78,-.82]]],
    [32, [0, [[-1.72,2.18]], [1.38,-2.2]], [2, [[4.38,2.35]], [-1.61,-2.18]], [1, [[1.22,1.85]], [4.4,-1.72]]],
    [29, [1, [[-1.44,-2.07],[-1.71,1.97]], [2.65,.03],2.17,1.05]],
    [26, [2, [[-1.76,1.94]], [2.69,-1.89],2.13,1.21], [0, [[-1.4,-1.83]], [2.8,2.02],2.08,-1.02]],
    [38, [1, [[-1.56,2.02],[1.44,-2.05]], [4.45,1.9]], [0, [[1.44,2.02],[-1.56,-2.05]], [4.45,-2.05]]],
    [33, [2, [[-1.75,1.9],[-1.55,-1.95],[1.08,2.25]], [3.92,-.8]]],
    [35, [2, [[-1.59,-1.98]], [3,-1.98],1.79,-1.31], [0, [[-1.72,2.12],[1.06,2.09]], [4.26,2.08]]],
    [37, [0, [[-1.7,-2],[1.2,2.25]], [2.93,-2],1.75,1.14], [1, [[-1.7,2]], [4.32,1.9]]],
    [48, [2, [[-1.81,.37],[1.91,2.09]], [2.75,-1.97],2.07,1.23], [0, [[-1.66,-2.26],[4.89,2.21]], [-1.66,2.69]]]
  ];
  const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
  const height=1.16, top=4.34;
  const railX=(pad,time)=>pad.x0 + pad.span * Math.sin(pad.speed*time);
  const limit=(p)=>({x:clamp(p.x,-2.15,5.1),z:clamp(p.z,-2.91,2.91)});
  const matches=(type,magnet)=>(type===2)===magnet;

  class Yard {
    constructor(index,notify=()=>{}) {
      this.index=index;
      this.notify=notify;
      const [par,...rows]=jobs[index];
      this.par=par;
      this.items=[];
      this.pads=rows.map(([type,boxes,[x,z],span=0,speed=0])=>{
        for (const [a,b] of boxes) this.items.push({type,x:a,z:b,id:this.items.length,done:false});
        return {type,x,x0:x,z,span,speed,base:span?.49:.19,count:0,total:boxes.length};
      });
      this.hasMagnet=this.pads.some(p=>p.type===2);
      this.hasRail=this.pads.some(p=>p.span);
      this.tool=false;
      this.elapsed=0;
      this.started=false;
      this.clock=0;
      this.done=0;
      this.misses=0;
      this.phase='free';
      this.target={x:1.14,z:-.57};
      this.tip={...this.target};
      this.hook={...this.tip};
      this.vel={x:0,z:0};
      this.swing={x:0,z:0};
      this.y=2.64;
      this.angle=0;
      this.claw=0;
      this.load=null;
      this.request=null;
      this.signal=-Infinity;
      this.time=0;
      this.idle=0;
      this.burst=null;
    }
    get currentPad(){return this.load&&this.pads.find(p=>p.type===this.load.type)}
    get finished(){return this.phase==='won'||this.phase==='lost'}
    get stars(){return 1+(this.misses===0)+(this.elapsed<=this.par)}
    get bottom(){return this.y-(this.load?height:0)}
    get speed(){return Math.hypot(this.swing.x,this.swing.z)}
    get tolerance(){return this.load?[.75,.49,.34][this.currentPad.count]:(this.tool?.94:.62)}
    get waiting(){return this.phase==='free'&&!this.request}
    get clearance(){
      // Keep the jaws clear of parcels when traversing at a low height.
      let floor=0;
      const h=this.load?height:0;
      for(const box of this.items) if(!box.done&&box!==this.load&&distance(box,this.hook)<1.76)floor=height;
      for(const p of this.pads) if(distance(p,this.hook)<1.95)floor=Math.max(floor,p.base+p.count*height);
      return Math.min(top,floor+h+.22);
    }
    start(){this.started=true;this.idle=0}
    aim(p) {
      if(this.phase!=='free')return;
      this.start();
      this.request=null;
      this.signal=-Infinity;
      this.target=limit(p);
    }
    change(){
      if(!this.hasMagnet||this.phase!=='free'||this.load)return;
      this.start();
      this.request=null;
      this.tool=!this.tool;
      this.notify('switch');
    }
    closest(point) {
      let obj=null, d=Infinity;
      for(const b of this.load?this.pads:this.items) {
        if(b.done)continue;
        const r=distance(b,point);
        if(r<d){obj=b;d=r}
      }
      return {obj,d};
    }
    surface(p){return p.base+p.count*height}
    // Duration and predicted position of the cart when the load reaches its bed.
    duration(p){return Math.max(.17,(this.bottom-this.surface(p))/5.7)}
    guide() {
      const {obj,d}=this.closest(this.hook);
      if(!obj)return {msg:'done'};
      const still=this.speed<1.25 && distance(this.tip,this.hook)<.26;
      if(!this.load) {
        if(d<.73&&!matches(obj.type,this.tool))return {msg:this.tool?'needClaw':'needMagnet'};
        if(d<=this.tolerance && still && distance(this.target,obj)<=this.tolerance)return {msg:'take',ok:true,obj};
        if(this.closest(this.target).d<.61)return {msg:'wait'};
        if(this.items.every(i=>i.done||!matches(i.type,this.tool)))return {msg:this.tool?'needClaw':'needMagnet'};
        return {msg:'aimBox'};
      }
      const pad=this.currentPad;
      const near=distance(pad,this.hook);
      const future=railX(pad,this.clock+this.duration(pad));
      const error=distance(this.hook,{x:future,z:pad.z});
      if(d<.96 && pad!==obj)return {msg:'wrong'};
      if(error<=this.tolerance*(pad.span?.9:1) && still && (pad.span?distance(this.tip,this.target)<.16:distance(this.target,pad)<=this.tolerance))return {msg:'land',ok:true,obj:pad};
      if(distance(this.target,this.tip)>.15)return {msg:'wait'};
      if(pad.span && near<2.3)return {msg:'timeIt'};
      if(!pad.span && distance(this.target,pad)<this.tolerance)return {msg:'wait'};
      return {msg:pad.span?'cart':pad.count?'stack':'aimPad'};
    }
    // Brake the trolley now. The cable keeps its velocity as the winch unwinds.
    // Preview and descent evaluate the same damped pendulum, even on moving rails.
    swingPoint(plan,t){
      const {damp,w,origin,v}=plan,out={};
      for(const axis of ['x','z']){
        const offset=origin[axis]-this.tip[axis];
        out[axis]=this.tip[axis]+Math.exp(-damp*t)*(offset*Math.cos(w*t)+
          (v[axis]+damp*offset)/w*Math.sin(w*t));
      }
      return out;
    }
    swingPlan(){
      if(!this.waiting||!this.load)return null;
      const pad=this.currentPad,duration=this.duration(pad);
      if(this.bottom<this.surface(pad))return null;
      const damp=this.load.type===1?2.35:2.85;
      const w=Math.sqrt(118/(6.5-(this.y+this.surface(pad)+height)/2)-damp*damp);
      const plan={origin:{...this.hook},v:{...this.swing},damp,w,duration};
      const end=this.swingPoint(plan,duration);
      const receiver={x:railX(pad,this.clock+duration),z:pad.z};
      const error=distance(end,receiver);
      return {...plan,end,receiver,near:error<1.85,ok:error<this.tolerance-.025};
    }
    swingDrop(){
      const plan=this.swingPlan();
      if(!plan?.near){
        if(plan)this.notify('warn',this.currentPad.span?'cart':'aimPad');
        return false;
      }
      this.start();
      this.target={...this.tip};
      this.lower(this.currentPad);
      this.assist=false;
      this.swinging=plan;
      return true;
    }
    action() {
      if(this.phase!=='free'||this.request)return;
      this.start();
      const g=this.guide(), {obj,d}=this.closest(this.target);
      if(!this.load) {
        if(d>this.tolerance){this.notify('warn','aimBox');return}
        if(!matches(obj.type,this.tool)){this.notify('warn',this.tool?'needClaw':'needMagnet');return}
        // A request is bound to one explicit box. Steering cancels it.
        this.request=obj;
      }else{
        const p=this.currentPad;
        if(obj!==p&&d<1.05){this.notify('warn','wrong');return}
        if(distance(this.target,p)>2.4 && !g.ok){this.notify('warn',g.msg==='wait'?'aimPad':g.msg);return}
        if(p.span) {
          if(distance(this.tip,this.target)>.24 || distance(this.hook,this.tip)>.44 || this.speed>2){
            this.notify('warn','wait');return;
          }
          this.lower(p);
        }else{
          this.request=p;
        }
      }
    }
    lower(obj) {
      this.swinging=null;
      this.phase='lower';
      this.request=null;
      this.focus=obj;
      this.from=this.y;
      this.to=this.load?this.surface(obj)+height:height;
      this.durationNow=this.load?this.duration(obj):Math.max(.18,(this.from-this.to)/6.5);
      // Account for the delay between seeing green and releasing a touch.
      this.assist=this.load && obj.span && this.clock-this.signal<=.19;
      this.signal=-Infinity;
      this.time=0;
      this.notify('whirr');
    }
    arrive() {
      this.swinging=null;
      const obj=this.focus;
      if(this.load){
        if(distance(this.hook,obj)>this.tolerance) {
          this.misses++;
          this.phase='bump';
          this.time=0;
          this.notify('miss');
          return;
        }
        this.hook={x:obj.x,z:obj.z};
        this.load.done=true;
        this.load=null;
        obj.count++;
        this.done++;
        this.burst={x:obj.x,y:this.surface(obj),z:obj.z,at:this.clock};
        this.notify('place');
      }else{
        this.load=obj;
        this.notify('click');
      }
      this.time=0;
      this.phase='lock';
    }
    step(dt,moveX=0,moveZ=0,hoist=0) {
      if(this.finished)return;
      this.clock+=dt;
      if(this.started && this.done<this.items.length)this.elapsed+=dt;
      this.idle+=dt;
      for(const pad of this.pads)pad.x=railX(pad,this.clock);
      if (this.burst && this.clock-this.burst.at>.72)this.burst=null;
      const last=this.y;
      if(this.phase==='free'){
        if(moveX||moveZ)this.aim({x:this.target.x+moveX*dt*4.1,z:this.target.z+moveZ*dt*4.1});
        if(hoist){this.start();this.y=clamp(this.y+dt*hoist*3.2,0,top)}
        const moving=distance(this.tip,this.target)>.06;
        if(moving)this.y=Math.min(top,this.y+dt*5.4);
        // Critically damped trolley and underdamped cable. A heavy drum settles slowly.
        const load=this.load;
        const gravity=118/(6.5-this.y);
        const damp=load?.type===1?4.7:load?5.7:7.6;
        const span=Math.max(.001,distance(this.target,this.tip));
        for(const k of ['x','z']){
          const diff=this.target[k]-this.tip[k];
          const v=diff*Math.min(11,6.1/span);
          this.vel[k]+=(v-this.vel[k])*(1-Math.exp(-dt*19));
          this.tip[k]+=this.vel[k]*dt;
          this.swing[k]+=(gravity*(this.tip[k]-this.hook[k])-damp*this.swing[k])*dt;
          this.hook[k]+=this.swing[k]*dt;
        }
        const stretch=distance(this.tip,this.hook);
        if(stretch>.91)for(const k of ['x','z'])this.hook[k]=this.tip[k]+(this.hook[k]-this.tip[k])*.91/stretch;
        this.y=Math.max(this.y,this.clearance);
        if(this.load && this.currentPad.span && this.guide().ok)this.signal=this.clock;
        if(this.request && !moving && this.speed<.57 && distance(this.hook,this.target)<.06){
          if(this.load)this.hook={...this.target};
          this.lower(this.request);
        }
      }else{
        this.time+=dt;
        const p=Math.min(1,this.time/this.durationNow);
        if(this.phase==='lower'){
          this.y=this.from+(this.to-this.from)*p;
          if(this.swinging)this.hook=this.swingPoint(this.swinging,p*this.durationNow);
          if(this.assist){
            const expected=railX(this.focus,this.clock+this.durationNow-this.time);
            this.hook.x+=(expected-this.hook.x)*Math.min(1,dt*10);
            this.hook.z+=(this.focus.z-this.hook.z)*Math.min(1,dt*10);
          }
          if(!this.load&&!this.tool){
            this.hook.x+=(this.focus.x-this.hook.x)*Math.min(1,dt*18);
            this.hook.z+=(this.focus.z-this.hook.z)*Math.min(1,dt*18);
          }
          if(p>=1)this.arrive();
        }else if(this.phase==='lock'){
          const t=Math.min(1,this.time/.17);
          this.claw=this.load?t:1-t;
          if(!this.load||!this.tool)this.hook={x:this.focus.x,z:this.focus.z};
          if(t>=1){this.phase='rise';this.time=0}
        }else if(this.phase==='bump'){
          if(this.time>.21){this.phase='rise';this.time=0}
        }else if(this.phase==='rise'){
          this.y=Math.min(top,this.y+dt*6.7);
          for(const k of ['x','z'])this.hook[k]+=(this.tip[k]-this.hook[k])*dt*8;
          if(this.y>=top){
            this.phase=this.misses>=3?'lost':this.done===this.items.length?'won':'free';
            this.swing={x:0,z:0};
            this.vel={x:0,z:0};
            this.notify(this.finished?this.phase:'save');
          }
        }
      }
      this.angle+=(this.y-last)/.245;
    }
    snapshot(){
      return {index:this.index,ids:this.items.filter(i=>i.done).map(i=>i.id),held:this.load?.id??-1,
        misses:this.misses,elapsed:this.elapsed,tool:this.tool,target:this.target,started:this.started};
    }
    restore(s) {
      if(!s||s.index!==this.index||!Array.isArray(s.ids)||s.ids.length>=this.items.length||
        !Number.isInteger(s.misses)||s.misses<0||s.misses>=3||!Number.isFinite(s.elapsed)||s.elapsed<0||
        !Number.isFinite(s.target?.x)||!Number.isFinite(s.target.z)||!Number.isInteger(s.held)||
        s.held < -1||s.held>=this.items.length||s.ids.includes(s.held)||
        s.ids.some(i=>!Number.isInteger(i)||!this.items[i])||new Set(s.ids).size!==s.ids.length)return;
      for(const id of s.ids){
        this.items[id].done=true;
        this.pads.find(p=>p.type===this.items[id].type).count++;
        this.done++;
      }
      this.tool=!!s.tool&&this.hasMagnet;
      this.load=this.items[s.held]||null;
      if(this.load){this.claw=1;this.tool=this.load.type===2}
      this.elapsed=s.elapsed;
      this.started=!!s.started;
      this.misses=s.misses;
      this.target=limit(s.target);
      this.y=this.started?top:this.y;
      this.hook={...this.target};
      this.tip={...this.target};
    }
  }
  return {Yard,jobs,height,top,distance,railX,clamp,limit,matches};
})();
