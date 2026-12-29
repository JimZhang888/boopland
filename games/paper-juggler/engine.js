// Flight times are in seconds. Side 0 is always screen left.
class JugglingAct {
  static rimY = .673;
  static bottomY = .775;
  static peaks = [.485, .37, .42];
  // An act ends at its catch budget. Rehearsal can loop any of these scores.
  static acts = [
    { props:['ball'], tempo:1.52, limit:6, goals:{} },
    { props:['ball'], tempo:1.22, limit:8, goals:{high:3} },
    { props:['ring'], tempo:1.32, limit:9, goals:{switches:3} },
    { props:['scarf','ball'], tempo:1.42, limit:12, goals:{perfect:4} },
    { props:['ball','ball'], tempo:1.35, limit:12, goals:{pairs:4}, duet:true },
    { props:['ball','scarf'], tempo:1.18, limit:16, goals:{weave:4} },
    { props:['ring','ball','scarf'], tempo:1.26, limit:20, goals:{switches:3,perfect:6} },
    { props:['ball','scarf','ring'], tempo:1.04, limit:24, goals:{weave:5,perfect:10} }
  ];

  constructor(mode='classic', index=0, step=false) {
    this.mode=mode;
    this.index=index;
    this.practice=mode==='practice';
    this.sheet=(mode==='challenge'||this.practice) ? JugglingAct.acts[index] : null;
    this.step=this.practice && step;
    this.time=this.catches=this.drops=this.longest=this.streak=this.score=0;
    this.tricks={perfect:0, pairs:0, high:0, switches:0, weave:0};
    this.ended=this.won=false;
    if(mode==='encore'){
      this.sets=this.beat=0;
      this.order=['high','weave','perfect'];
    }
    this.pair=null;
    this.balls=[];
    const props=this.sheet?.props || ['ball'];
    props.forEach((type,id)=>{
      const from=type==='ring'?0:1-id%2;
      // Stagger mixed entries. A duet explicitly opens in unison.
      this.balls.push(this.newBall(id,from,this.sheet?.duet?0:id*.48,type));
    });
  }

  get request() { return this.order?.[this.beat]; }

  advanceOrder(flags) {
    if(!this.order || !flags[this.request])return;
    if(++this.beat<this.order.length)return;
    this.beat=0;
    this.sets++;
    // Finish a phrase before changing it, even when another prop joins.
    const opening=[['high','weave','perfect'],['perfect','high','weave']];
    const trio=[['switches','weave','perfect'],['high','perfect','weave'],
      ['switches','perfect','switches'],['weave','high','perfect']];
    const phrases=this.balls.length<3?opening:trio;
    this.order=phrases[this.sets%phrases.length];
  }

  get tempo() {
    if(this.sheet) return this.sheet.tempo;
    if(this.catches<4) return 1.55;
    if(this.catches<12) return 1.40;
    return Math.max(1.02,1.32-.018*Math.floor((this.catches-12)/3));
  }

  get stars() {
    return !this.won ? 0 : 1+Number(this.drops===0)+Number(this.tricks.perfect>=Math.ceil(this.catches*.6));
  }

  newBall(id,from,delay=0,type='ball',high=false) {
    const target=type==='ring' && !high ? from : 1-from;
    const slow=this.sheet && this.index<3;
    const window=slow || (!this.sheet && this.catches<4) ? .43 : type==='scarf'?.39:.32;
    let duration=this.tempo*(type==='scarf'?1.32:type==='ring'&&!high?.85:1)+(high?.41:0);
    // Only a new flight may move. Existing landing windows stay where they were
    // advertised. Sort by time so moving past one reservation also clears the next.
    const booked=this.balls.filter(b=>b.id!==id && b.phase==='flight' && b.target===target)
      .map(b=>({at:b.duration-b.age, window:b.window})).sort((a,b)=>a.at-b.at);
    for(const slot of booked) {
      if(duration+delay+window+.23<=slot.at) break;
      duration=Math.max(duration,slot.at+slot.window+.23-delay);
    }
    return {id,from,target,type,high,window,duration,age:-delay,phase:'flight',fall:0,startY:.735};
  }

  static inZone(b) {
    return b.phase==='flight' && b.age>=b.duration && b.age<b.duration+b.window;
  }

  static at(b,t) {
    const scale=4*t*(1-t), dir=1-b.from*2;
    const peak=b.high?.59:b.type==='scarf'?.45:b.type==='ring'?.395:JugglingAct.peaks[b.id];
    let x=b.from+dir*t, y=b.startY+(JugglingAct.rimY-b.startY)*t-peak*scale;
    if(b.target===b.from) {
      x=b.from+dir*scale*(.145+.115*Math.cos(Math.PI*t));
    } else if(b.type==='scarf') {
      // Fabric catches air, drifting sideways in two folds before settling.
      x+=dir*.072*Math.sin(4*Math.PI*t)*scale;
      y-=.072*scale*Math.sin(2*Math.PI*(t-.42));
    }
    return {x,y};
  }

  static position(b) {
    if(b.phase==='dropped') return {x:b.target+(b.target?1:-1)*.06*b.fall,
      y:JugglingAct.bottomY+.55*b.fall+.9*b.fall**2};
    if(b.phase==='held') return {x:b.target,y:.733};
    if(b.age<b.duration) return JugglingAct.at(b,Math.max(0,b.age/b.duration));
    const fraction=Math.min(1,(b.age-b.duration)/b.window);
    return {x:b.target,y:JugglingAct.rimY+(JugglingAct.bottomY-JugglingAct.rimY)*fraction};
  }

  // Claim once, on pointer-down. An upward motion can still choose the throw
  // until release, without losing a late catch or locking out the other hand.
  grab(side) {
    if(this.ended) return null;
    const ball=this.balls.find(b=>b.phase==='flight' && b.target===side &&
      b.age>=b.duration-.13 && b.age<b.duration+b.window);
    if(!ball) return null;
    ball.phase='held';
    ball.contact=this.time;
    ball.perfect=Math.abs((ball.age-ball.duration)/ball.window-.5)<=.285;
    return ball;
  }

  catch(side,high=false) {
    return this.release(this.grab(side),high);
  }

  release(b,high=false) {
    if(!b || this.ended || b.phase!=='held') return null;
    const side=b.target;
    const paired=this.pair && this.pair.side!==side && Math.abs(b.contact-this.pair.time)<=.30;
    this.pair=paired?null:{time:b.contact,side};
    const flags={perfect:b.perfect,high,pairs:!!paired,weave:b.high&&!high,switches:high&&b.type==='ring'};
    for(const key in flags) if(flags[key]) this.tricks[key]++;
    this.catches++;
    this.longest=Math.max(this.longest,++this.streak);
    const bonus=(flags.perfect?2:0)+(flags.pairs?5:0)+(flags.weave?4:0)+(flags.switches?2:0);
    const gain=this.streak+(this.mode==='classic'?0:bonus);
    this.score+=gain;
    this.last={side,gain,flags};
    this.advanceOrder(flags);
    Object.assign(b,this.newBall(b.id,side,0,b.type,high));
    if(this.sheet?.duet && paired && !high) {
      const other=this.balls.find(p=>p!==b);
      if(other.phase==='flight' && !other.high && other.target!==b.target) {
        // A pair of standard throws shares the next downbeat.
        other.duration=b.duration+other.age;
      }
    }
    if(!this.sheet) {
      if(this.catches===4) this.balls.push(this.newBall(1,1-side,0,this.mode==='classic'?'ball':'scarf'));
      if(this.catches===12) this.balls.push(this.newBall(2,1-side,.53,this.mode==='classic'?'ball':'ring'));
    } else if(!this.practice && this.catches===this.sheet.limit) {
      this.ended=true;
      this.won=Object.entries(this.sheet.goals).every(([k,n])=>this.tricks[k]>=n);
    }
    return b.id;
  }

  advance(dt) {
    if(this.ended || !Number.isFinite(dt) || dt<=0) return;
    if(this.step) {
      for(const b of this.balls) if(b.phase==='flight')
        dt=Math.min(dt,Math.max(0,b.duration+b.window/2-b.age));
    }
    this.time+=dt;
    // Resolve simultaneous misses chronologically, including on slow frames.
    const due=this.balls.slice().sort((a,b)=>a.duration+a.window-a.age-(b.duration+b.window-b.age));
    for(const b of due) {
      if(b.phase==='held') continue;
      if(b.phase==='flight') {
        b.age+=dt;
        const overdue=b.age-b.duration-b.window;
        if(overdue<0) continue;
        this.streak=0;
        if(this.order)this.beat=0;
        this.pair=null;
        this.drops++;
        b.phase='dropped';
        b.fall=overdue;
        if(!this.practice && this.drops===3) { this.ended=true; return; }
      } else b.fall+=dt;
    }
    for(const b of due) if(b.phase==='dropped' && b.fall>=.76) {
      Object.assign(b,this.newBall(b.id,b.target,.76-b.fall,b.type));
    }
  }
}
if(typeof module!=='undefined' && module.exports) module.exports=JugglingAct;
