/* Each tuple describes a reach measured from the last grip, in rope units.
   f fixed, v sliding up and down, h sliding across, s sinking foothold,
   r short rope, b optional bell, p partner squeeze, w wheel. */
const Swing = (() => {
  'use strict';
  const courses = [
    'f0 f-22 f28 f-14',
    'f48 f-70 f55 f-80 f-22',
    'v12 f-20 v-28 v32 v0',
    's8 f-24 s-46 v24 s32 f-16',
    'r0 f24 r-35 f-26 r35',
    'v0 r48 h-18 r-50 s0 r-20',
    'b0 b-28 f60 b42 b-40 f0',
    'h-28 w8 v-10 w-26 h14 w0',
    'p0 f-26 p32 r-22 p-32 p16',
    's0 b-22 w0 r48 v18 p0 h-48',
    'v36 s-28 r-6 w-40 b0 p28 s36 p-18',
    'b28 p-40 h0 s-26 r38 w0 b-50 v30 p0',
    'f-20 b16 v0 r25 s-18 p0 h-14 b28 w-24 p-16'
  ].map(line => line.split(' ').map(item => ({kind:item[0],dy:+item.slice(1)})));
  const LONG=206, SHORT=128, LIMIT=25, trial=courses.length-1;
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  const lerp=(a,b,u)=>a+(b-a)*u;
  const smooth=u=>u*u*(3-2*u);
  const fresh=(n,duo)=>({
    n,duo,step:0,elapsed:0,bells:0,perfect:0,faults:0,streak:0,best:0,
    x:0,y:0,from:-1.15,startLen:LONG,kick:0
  });
  function valid(s,n,duo) {
    if (!s || n===trial || Object.keys(fresh(n,duo)).some(k=>k!=='duo' && !Number.isFinite(s[k]))) return false;
    if (s.n!==n || s.duo!==duo || !Number.isInteger(s.step) || s.step<0 || s.step>=courses[n].length) return false;
    return ['bells','perfect','faults','streak','best'].every(k=>Number.isInteger(s[k])&&s[k]>=0&&s[k]<1e6)
      && Math.abs(s.x)<4000 && Math.abs(s.y)<2500 && s.from>=-2.5 && s.from<-.6 &&
      s.startLen>60 && s.startLen<280 && s.kick>=0 && s.kick<=2 && s.elapsed>=0 && s.elapsed<1e6 && s.bells<=s.step && s.perfect<=s.step && s.streak<=s.best && s.best<=s.step;
  }
  class Round{
    constructor(n,duo,checkpoint){
      this.s=valid(checkpoint,n,duo)?{...checkpoint}:fresh(n,duo);
      this.course=courses[n];
      this.speed=n===0 ? .81 : n<4 ? .91 : n===trial ? 1.12 : n>8 ? 1.065 : 1;
      this.radius=n===0?52:n<=4?46:41;
      this.end='';
      this.prepare();
    }
    get remaining(){return LIMIT+4*this.s.bells-this.s.elapsed}
    get slack(){return this.ring.kind==='b'||this.ring.kind==='r'}
    get canBrace(){return !this.end&&!this.slack&&this.ring.kind!=='p'&&(this.s.n!==0||this.s.step>0)}
    get bracing(){return this.canBrace&&this.held&&this.reserve>0}
    get sync(){return this.ring.kind==='p' && this.s.duo}
    get anchor(){return this.s.step%2}
    prepare(){
      const s=this.s;
      this.ring=this.course[s.step];
      this.previous=this.course[s.step-1];
      this.t=0;this.passes=0;this.pull=0;this.held=false;
      this.reserve=.62;this.tension=0;
      this.pressTime=-10;this.buffer=-1;this.cool=0;this.grace=-1;
      this.amp=-s.from;this.phase=-Math.PI/2;
      this.vel=s.kick;
      this.a=s.from;this.len=s.startLen;
      this.update();
    }
    aim(dy,kind,t){
      // The wheel and slides keep moving after a miss. Their periods are
      // intentionally distinct from the time taken for a full swing.
      const len=kind==='r'?SHORT:LONG;
      let x=Math.sqrt(len*len-dy*dy), y=dy;
      const side=this.s.step%2?1:-1;
      if(kind==='v')y+=(this.previous?.kind==="s"?-side:side)*81*Math.sin(2.7*t+.29);
      if(kind==='h')x+=side*57*Math.sin(3.68*t+1.38);
      if(kind==='w'){ x+=34*Math.cos(3.6*t+.39);y+=side*34*Math.sin(3.6*t+.39); }
      return {x:this.s.x+x,y:this.s.y+y,kind};
    }
    update(){
      const {s,t,ring}=this;
      const sink=this.previous?.kind==='s'?60*(1-Math.cos(3.55*t))/2:0;
      this.pivot={x:s.x,y:s.y+sink};
      this.free={x:s.x+this.len*Math.sin(this.a),y:this.pivot.y+this.len*Math.cos(this.a)};
      this.targets=[this.aim(ring.dy,ring.kind,t)];
      if(ring.kind==='b')this.targets.push({...this.aim(ring.dy*.55,'r',t),kind:'bell'});
      for(const p of this.targets){
        p.d=Math.hypot(this.free.x-p.x,this.free.y-p.y);
        p.centered=p.d<=this.radius*(p.kind==='w' ? .61 : .5);
        p.close=p.d<=(p.kind==='p'&&!s.duo?27:this.radius) && (p.kind!=='bell'||this.pull>.68) && (p.kind!=='b'||this.pull<.32);
        if(p.close){this.grace=t+.082;this.lastClose={...p}}
      }
      this.near=this.targets.find(p=>p.close);
      this.paired=t-this.pressTime<.43;
    }
    hold(value){
      this.held=value;
      if(value)this.pressTime=this.t;
      this.update();
    }
    press(){
      if(this.end || this.t<this.cool || this.buffer>=0)return;
      this.buffer=this.t+(this.sync ? .19 : .13);
      return this.check();
    }
    check(){
      if(this.buffer<0)return;
      const p=this.near || (this.t<=this.grace && this.lastClose);
      if(p && (!this.sync||this.paired))return this.catch(p);
      if(this.t>=this.buffer){
        this.buffer=-1;this.cool=this.t+.24;this.s.faults++;this.s.streak=0;
        let reason=this.sync&&p?'together':this.ring.kind==='r'&&this.pull<.52?'shorten':
            this.a<0 || this.vel>0?'early':'late';
        return {type:'miss',reason};
      }
    }
    catch(p){
      const {s,pivot}=this;
      const perfect=p.centered;
      const bell=p.kind==='bell';
      s.perfect+=+perfect;s.bells+=+bell;s.step++;
      if(!this.passes)s.streak++;
      else s.streak=1;
      s.best=Math.max(s.streak,s.best);
      s.from=Math.atan2(pivot.x-p.x,pivot.y-p.y);
      s.startLen=Math.hypot(pivot.x-p.x,pivot.y-p.y);
      // Convert a fraction of the incoming angular velocity to the push-off.
      s.kick=clamp(.37+Math.abs(this.vel)*.38+(perfect ? .28 : 0),.37,1.65);
      s.x=p.x;s.y=p.y;
      const event={type:'grip',p,perfect,bell,streak:s.streak};
      if(s.step===this.course.length)this.end='win';
      else this.prepare();
      return event;
    }
    tick(dt){
      if(this.end)return;
      const s=this.s;
      s.elapsed+=dt;
      if(s.n===trial && this.remaining<=0){this.end='timeout';return {type:'timeout'}}
      this.t+=dt;
      const reel=this.slack&&this.held;
      this.pull=clamp(this.pull+dt*(reel?3.85:-3.25),0,1);
      this.len=lerp(s.startLen,lerp(LONG,SHORT,smooth(this.pull)),smooth(Math.min(1,this.t/.49)));
      // Driven pendulum. Integrate angle via a phase coordinate to avoid
      // numerical stalls at reversal. At the bottom the bears pump the swing.
      const c=Math.cos(this.phase), amp=this.amp;
      const g=7.25*LONG/this.len;
      const speed=Math.abs(c)<.002 ? Math.sqrt(g*Math.sin(amp)/amp) :
         Math.sqrt(Math.max(0,2*g*(Math.cos(this.a)-Math.cos(amp))))/(amp*Math.abs(c));
      const push=this.phase<0 ? s.kick*Math.exp(-this.t*4) : 0;
      // Borrow motion from this part of the swing. Release pays back the
      // same time, while targets and the relay clock keep moving normally.
      let pace=1;
      if(this.bracing&&dt>0){
        const held=Math.min(dt,this.reserve);
        this.reserve-=held;this.tension+=held*.54;
        pace-=held*.54/dt;
      }else if(this.tension>0&&dt>0){
        const boost=Math.min(dt*.62,this.tension);
        this.tension-=boost;pace+=boost/dt;
      }
      const rate=(speed+push)*this.speed*pace;
      const old=this.phase;
      this.phase+=dt*rate;
      if(old<0&&this.phase>=0){
        this.amp=Math.max(1.54,Math.atan2(1,(this.ring.dy-(this.previous?.kind==="s"?38:0))/(this.ring.kind==='r'?SHORT:LONG)))+.055+s.kick*.035;
      }
      if(old<Math.PI&&this.phase>=Math.PI){
        this.phase-=Math.PI*2;
        this.amp=1.39;this.passes++;s.streak=0;
        this.reserve=.62;this.tension=0;if(this.canBrace)this.held=false;
      }
      this.a=this.amp*Math.sin(this.phase);
      this.vel=this.amp*Math.cos(this.phase)*rate;
      this.update();
      return this.check();
    }
  }
  return {Round,courses,LONG,SHORT,LIMIT,trial,clamp};
})();


