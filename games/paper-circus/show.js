/* Stage coordinates and timings are independent of screen size and frame rate.
   Keep the original nine save IDs. Trapeze acts occupy IDs 9, 10 and 11. */
class Show {
  static order=[0,1,2,9,3,4,5,10,6,7,8,11];
  static scores=[
    ['ooodoo','llhllh',[200,268,180,290,235,318],[240,263,222,194,277,246]],
    ['odtodtdo','lhllhhlh',[262,182,320,200,246,170,288,338],[189,255,289,227,188,270,206,299]],
    ['otdtdootdo','lhhllhlhll',[302,174,268,330,160,211,315,248,184,324],[298,170,262,205,310,238,180,286,216,275]]
  ];
  static encoreLevel(round){
    return Show.order[Math.min(2,Math.floor((round-1)/4))*4+(round-1)%4];
  }
  // Shuffle a balanced hand so a random show never repeats one move six times.
  randomAct(){
    if(this.kind>=2){
      const near=this.kind===2?163:178, far=this.kind===2?319:304;
      const first=Math.random()<.5?0:1;
      return Array.from({length:6},(_,i)=>Math.round((i+first)%2?far-Math.random()*52:near+Math.random()*52));
    }
    const pool=Array.from(this.kind?'lllhhh':'ooddtt'),moves=[];
    while(pool.length){
      const last=moves.at(-1),skip=moves.length>1&&last===moves.at(-2);
      const options=pool.filter(move=>!skip||move!==last);
      const move=options[Math.floor(Math.random()*options.length)]||pool[0];
      moves.push(move);
      pool.splice(pool.indexOf(move),1);
    }
    return moves;
  }
  constructor(level,signal,encore=0){
    this.level=level;
    this.kind=Show.order.indexOf(level)%4;
    this.round=Math.floor(Show.order.indexOf(level)/4);
    this.signal=signal;
    this.speed=encore?Math.min(360,275+encore*6):[244,281,318][this.round];
    const pattern=encore?this.randomAct():Show.scores[this.round][this.kind];
    this.count=pattern.length;
    this.index=0;
    this.lives=3;
    this.points=this.combo=this.longest=this.perfect=this.flips=0;
    this.age=this.at=0;
    this.targets=Array.from(pattern,(type,i)=>{
      if(this.kind>=2)this.at+=type;
      else{
        const gap=encore?Math.max(1.08,1.44-.028*encore)+Math.random()*.45:
          [1.72,1.43,1.27][this.round]+[0,.21,-.13,.12,-.16,.28][(i+this.round)%6];
        this.at+=i===0?2.55:pattern[i-1]==='t'?Math.max(1.57,gap):gap;
      }
      return {type,at:this.at};
    });
    this.reset();
  }
  get goal(){return Math.ceil(this.count*.7)}
  get stars(){return +(this.index===this.count)+ +(this.lives===3)+ +(this.perfect>=this.goal)}
  get next(){return this.targets[this.index]}
  reset(){
    this.firstVisible=this.index;
    this.jumpTime=-10;
    this.buffer=0;
    this.duckTime=this.hold=null;
    this.air=this.y=0;
    this.held=this.long=this.flying=false;
    this.flipTime=null;
    this.trim=null;
    this.status='play';
    if(this.kind===2)delete this.next.landed;
    this.time=this.kind>=2?0:this.next.at-(this.index||this.lives!==3?1.87:2.55);
    this.x=this.index?this.ballX(this.index-1):0;
    this.swingStart=0;
  }
  get duck(){return this.duckTime!==null&&!this.air}
  ballX(i){
    if(i<0)return 0;
    const b=this.targets[i];
    if(b.landed!==undefined)return b.landed;
    return b.at+(this.kind===2&&this.round&&i%2===1?Math.sin(this.age*2.6+i)*this.round*12:0);
  }
  get aim(){
    const wave=(this.age-this.hold)*(1.06+.12*this.round)%2;
    return 95+303*(1-Math.abs(wave-1));
  }
  // The outgoing swing gives the jump its reach. Preview and release sample the same arc.
  get swing(){
    const phase=(this.time-this.swingStart)*(1.68+.27*this.round)-Math.PI;
    const angle=.32*Math.sin(phase),x=225*Math.sin(angle),y=225*(1-Math.cos(angle));
    return {x,y,forward:Math.cos(phase)>0,reach:224+1.8*x+26*Math.cos(phase)};
  }
  get flight(){return Math.min(1,(this.time-this.jumpTime)/.86)}
  get canFlip(){return this.flying&&this.flipTime===null&&this.flight>=.25&&this.flight<=.61}
  trapeze(){
    if(this.flying){
      if(this.flipTime===null&&this.flight>.12){
        this.flipTime=this.canFlip?this.time:-1;
        this.signal(this.flipTime<0?'wobble':'flip');
      }
      return;
    }
    const swing=this.swing;
    if(!swing.forward){this.signal('returning');return}
    this.launch=swing;
    this.from=this.x;
    this.jumpTime=this.time;
    this.flying=true;
    this.flipTime=null;
    this.signal('jump');
  }
  // A single air step alters horizontal velocity, never the current position.
  // Early corrections travel farther because the remaining airtime is longer.
  get arcTime(){return Math.min(1,(this.time-this.jumpTime)/.76)}
  ballPosition(f){
    return this.from+this.span*f+(this.trim?this.trim.force*Math.max(0,f-this.trim.at):0);
  }
  adjust(low){
    if(this.kind!==2||!this.flying||this.trim||this.arcTime>.86||this.status!=='play')return false;
    this.trim={at:this.arcTime,force:low?-72:72};
    return true;
  }
  press(low=false){
    if(this.status!=='play')return;
    if(this.kind===3)this.trapeze();
    else if(this.kind===2){
      if(this.flying)this.adjust(low);
      else if(!low&&this.hold===null)this.hold=this.age;
    }else if(low&&this.kind===1){
      if(this.duckTime===null)this.duckTime=this.time;
    }else if(!low){
      this.held=true;
      if(!this.air)this.jump();
      else if(this.time-this.jumpTime>(this.long?1.07:.73))this.buffer=.15;
    }
  }
  jump(){
    this.jumpTime=this.time;this.air=.001;this.buffer=0;this.long=false;
    this.signal('jump');
  }
  release(low=false){
    if(low)this.duckTime=null;
    else this.held=false;
    if(!low&&this.kind===2&&this.hold!==null&&this.status==='play'){
      this.next.landed=this.ballX(this.index);
      this.trim=null;
      this.span=this.aim;this.from=this.x;this.flying=true;
      this.jumpTime=this.time;this.hold=null;
      this.signal('jump');
    }
  }
  judge(pass,perfect,reason){
    if(!pass){
      this.lives--;this.combo=0;
      this.status=this.lives?'miss':'over';
      this.signal(this.status,reason);
      return;
    }
    if(perfect){this.combo++;this.perfect++}else this.combo=0;
    this.longest=Math.max(this.longest,this.combo);
    const trick=this.kind===3&&this.flipTime>0;
    if(trick)this.flips++;
    const reward=(perfect?200+25*Math.min(8,this.combo-1):100)+(trick?75:0);
    this.points+=reward;
    this.index++;
    this.signal(perfect?'perfect':'good',reward);
    if(this.index===this.count){this.status='win';this.signal('win')}
  }
  advanceJump(){
    const elapsed=this.time-this.jumpTime;
    // Holding through takeoff stretches the apex over both linked hoops.
    if(this.held&&this.next?.type==='t'&&elapsed>=.2&&elapsed<.24)this.long=true;
    const f=(elapsed-(this.long?Math.max(0,Math.min(.36,elapsed-.43)):0))/.86;
    this.air=f>=0&&f<=1?4*f*(1-f):0;
    this.y=this.air*126;
    return f;
  }
  bow(dt){
    this.age+=dt;
    if(this.kind<2){
      this.time+=dt;
      this.advanceJump();
    }
  }
  step(dt){
    if(this.status!=='play')return;
    this.time+=dt;this.age+=dt;
    if(this.kind===3){
      if(!this.flying)return;
      const f=this.flight;
      this.x=this.from+this.launch.reach*f;
      this.air=4*f*(1-f);this.y=this.air*103+this.launch.y*(1-f);
      if(f<1)return;
      this.flying=false;
      const error=this.x-this.next.at;
      this.error=error;
      if(Math.abs(error)<=42)this.x=this.next.at;
      this.swingStart=this.time;
      this.judge(Math.abs(error)<=42,Math.abs(error)<=18&&this.flipTime!==-1,error<0?'short':'far');
      return;
    }
    if(this.kind===2){
      if(!this.flying)return;
      const f=this.arcTime;
      this.x=this.ballPosition(f);
      this.air=4*f*(1-f);this.y=this.air*118;
      if(f<1)return;
      this.flying=false;
      const target=this.ballX(this.index),error=this.x-target;
      this.error=error;
      if(Math.abs(error)<=39)this.x=target;
      this.judge(Math.abs(error)<=39,Math.abs(error)<=13,error<0?'short':'far');
      return;
    }
    const f=this.advanceJump();
    if(this.buffer>0){this.buffer-=dt;if(!this.air)this.jump()}
    const {at,type}=this.next;
    if(this.time<at)return;
    if(type==='h'){
      const lead=this.time-this.duckTime;
      this.judge(this.duck,lead>=.22&&lead<=.65,'lower');
    }else if(type==='t'){
      const lead=at-this.jumpTime;
      if(lead<.17||lead>.69)this.judge(false,false,lead> .69&&lead<1.5?'early':'late');
      else if(this.time>=at+.36)this.judge(this.long,Math.abs(lead-.43)<=.122,'longer');
    }else{
      const need=type==='o'?81:type==='l'?59:48;
      this.judge(this.y>=need,Math.abs(f-.5)<.142,f>.5&&f<1.6?'early':'late');
    }
  }
}
