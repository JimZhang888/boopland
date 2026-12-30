(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.MarbleRush=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const W=540,H=660,FLOOR=612,DANGER=564,SIZE=58,GAP=68,LEFT=37,STEP=1/180,R=5.1;
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const copy=v=>JSON.parse(JSON.stringify(v));
  const modes=['classic','goals','race','daily'];
  // P = pearl, * = blast, - and | = relay, O = spring, @ = linked gate.
  const levels=[
    [3,18,'..2P2..','..3*3..','...2...'],
    [3,20,'.P...P.','.3*.*3.','..2+2..','...4...'],
    [3,18,'...P...','...4...','.P.-.P.','..3.3..','...+...'],
    [3,20,'P..3..P','4..+..4','|.2*2.|','..3.3..','...-...'],
    [3,18,'..P.P..','.24.42.','...+...','...O...','.2...2.'],
    [3,20,'.P.5.P.','.*.4.*.','.33-33.','..O.O..','.+...+.'],
    [4,12,'P..P..P','3..|..3','|.O.O.|','2..+..2','...O...','.2...2.'],
    [3,17,'...P...','...@...','..777..','...+...','.@...P.'],
    [4,13,'P.2.2.P','3.@.4.3','|..O..|','.44-44.','..+.@..','...P...'],
    [4,13,'..P.P..','..*.*..','2O6.6O2','|..@..|','P.3.3.P','...@...'],
    [4,14,'P..P..P','5.4|4.5','|@.O.@|','5.4-4.5','..O.O..','P..+..P'],
    [4,14,'P..P..P','6.@|..6','*.585.*','4O.-.O4','|..@..|','P.3+3.P']
  ];
  function dateKey(d=new Date()){
    return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  }
  const seedFor=key=>Array.from(key).reduce((n,c)=>Math.imul(n^c.charCodeAt(0),16777619)>>>0,2166136261);
  const point=(b,kind,extra={})=>{if(b.path)b.path.push({x:b.x,y:b.y,kind,...extra});};
  // Earliest contact along a straight sweep. The four rounded corners use the
  // same quadratic as a spring. The normal points away from the solid.
  function sweep(b,dx,dy,game){
    let first=1.0000001,hit;
    function offer(t,nx,ny,kind,item){
      if(t>=-1e-7&&t<first && dx*nx+dy*ny< -1e-8){
        first=Math.max(0,t);hit={t:first,nx,ny,kind,item};
      }
    }
    if(dx<0)offer((20-b.x)/dx,1,0,'wall');
    if(dx>0)offer((520-b.x)/dx,-1,0,'wall');
    if(dy<0)offer((42-b.y)/dy,0,1,'wall');
    if(dy>0)offer((FLOOR-b.y)/dy,0,-1,'floor');
    function disk(cx,cy,r,kind,item){
      const u=b.x-cx,v=b.y-cy,d=u*dx+v*dy;
      if(d>=0)return;
      const a=dx*dx+dy*dy,disc=d*d-a*(u*u+v*v-r*r);
      if(disc<=0)return;
      const t=(-d-Math.sqrt(disc))/a;
      offer(t,(u+dx*t)/r,(v+dy*t)/r,kind,item);
    }
    for(const m of game.machines){
      if(m.kind==='gate'&&b.warped)continue;
      if(m.kind==='gate'&&b.out===m.id){
        if(Math.hypot(m.x-b.x,m.y-b.y)<23)continue;
        b.out=null;
      }
      disk(m.x,m.y,m.kind==='gate'?18:22+b.r,m.kind,m);
    }
    for(const tile of game.tiles){
      if(!tile.hp)continue;
      const {x,y,w,h}=tile,r=b.r,u=b.x,v=b.y;
      if(Math.max(u,u+dx)<x-r||Math.min(u,u+dx)>x+w+r||Math.max(v,v+dy)<y-r||Math.min(v,v+dy)>y+h+r)continue;
      if(game.fury&&b.hits.has(tile.id))continue;
      if(dx){
        const t=((dx<0?x+w+r:x-r)-u)/dx,p=v+dy*t;
        if(p>=y&&p<=y+h)offer(t,dx<0?1:-1,0,'tile',tile);
      }
      if(dy){
        const t=((dy<0?y+h+r:y-r)-v)/dy,p=u+dx*t;
        if(p>=x&&p<=x+w)offer(t,0,dy<0?1:-1,'tile',tile);
      }
      disk(x,y,r,'tile',tile);disk(x+w,y,r,'tile',tile);
      disk(x,y+h,r,'tile',tile);disk(x+w,y+h,r,'tile',tile);
    }
    return hit;
  }
  class Game {
    constructor(onEvent=()=>{},random){this.onEvent=onEvent;this.external=random;this.reset();}
    emit(type,data={}){this.onEvent(type,data);}
    random(){
      if(this.external)return this.external();
      this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0;
      return this.seed/4294967296;
    }
    reset(mode='classic',level=0,day=dateKey()){
      this.trace=null;this.lead=null;this.fan=false;this.mode=mode;this.level=level;this.day=day;
      this.seed=mode==='classic'?(Math.random()*4294967296)>>>0:seedFor(mode==='daily'?day:mode+level);
      this.state='intro';this.previous='aim';this.wave=1;this.score=0;this.energy=45;this.count=30;
      this.combo=0;this.bestCombo=0;this.armed=false;this.fury=false;this.angle=-Math.PI/2+.18;
      this.origin=270;this.nextOrigin=null;this.balls=[];this.tiles=[];this.pickups=[];this.machines=[];
      this.id=0;this.time=0;this.shotTime=0;this.queued=0;this.returned=0;this.fireClock=0;
      this.settleClock=0;this.speed=1;this.bank=0;this.goal=0;this.limit=0;this.pearls=0;
      this.last=null;this.current=null;this.tick=0;this.reason='';this.chain=0;this.peak=0;
      if(mode==='goals'){
        const [turns,balls,...rows]=levels[level];
        this.limit=turns;this.count=balls;this.angle=-Math.PI/2;
        rows.forEach((s,r)=>Array.from(s,(ch,c)=>{
          if(ch==='.')return;
          const x=LEFT+c*GAP,y=70+r*GAP;
          if(ch==='O'||ch==='@')this.machine(c,r,ch==='O'?'spring':'gate');
          else if(ch==='+')this.pickups.push({id:++this.id,x:x+29,y:y+29});
          else{
            const type=({P:'pearl','*':'bomb','-':'row','|':'col'})[ch]||'normal';
            if(type==='pearl')this.goal++;
            this.brick(x,y,Number(ch)||(type==='pearl'?[5,8,10,12,15,16,18,16,20,22,24,26][level]:4),type,(c+r+level)%4);
          }
        }));
      }else{
        if(mode==='race'||mode==='daily'){
          this.limit=mode==='race'?8:6;this.goal=mode==='race'?7500:5500;
          const flip=mode==='daily'&&this.random()<.5;
          this.machine(flip?5:1,5,'gate');this.machine(flip?1:5,4,'gate');
          this.machine(mode==='daily'?2+Math.floor(this.random()*3):3,4,'spring');
        }
        for(let row=0;row<3;row++)this.addRow(row,true);
      }
    }
    machine(c,r,kind){this.machines.push({id:++this.id,x:LEFT+c*GAP+29,y:99+r*GAP,kind});}
    brick(x,y,hp,type,color){this.tiles.push({id:++this.id,x,y,w:SIZE,h:SIZE,hp,max:hp,type,color,hit:0});}
    start(){if(this.state==='intro'){this.state='aim';this.emit('state');}}
    addRow(row=0,initial=false){
      const empty=Math.floor(this.random()*7),bombCol=initial?[1,4,3][row]:Math.floor(this.random()*7);
      const relay=(bombCol+3)%7,y=70+row*GAP;
      for(let c=0;c<7;c++){
        const x=LEFT+c*GAP;
        if(c===empty){this.pickups.push({id:++this.id,x:x+29,y:y+29});continue;}
        if(!initial&&c!==bombCol&&this.random()<.13)continue;
        const type=c===bombCol?'bomb':c===relay&&(this.mode!=='classic'||this.wave%3===0)?((row+this.wave)%2?'row':'col'):'normal';
        const hp=initial?5+row*2+Math.floor(this.random()*5):Math.round(7+this.wave*2.1+this.random()*this.wave*1.3);
        this.brick(x,y,type!=='normal'?Math.ceil(hp*.55):hp,type,(c+row+this.wave)%4);
      }
      const ts=this.tiles.filter(t=>t.y===y&&t.hp>0);
      if(!ts.some(t=>t.type==='bomb')&&ts.length){
        const t=ts[Math.floor(ts.length/2)];t.type='bomb';t.hp=t.max=Math.ceil(t.hp*.55);
      }
    }
    aim(x,y){if(this.state==='aim')this.angle=clamp(Math.atan2(Math.min(-1,y-FLOOR),x-this.origin),-Math.PI+.14,-.14);}
    turn(delta){if(this.state==='aim')this.angle=clamp(this.angle+delta,-Math.PI+.14,-.14);}
    toggleFan(){
      if(this.state!=='aim')return false;
      this.fan=!this.fan;this.emit('change');return true;
    }
    aimFor(index){
      if(!this.fan || index%3===0)return this.angle;
      return clamp(this.angle+(index%3===1?-1:1)*Math.PI/20,-Math.PI+.14,-.14);
    }
    edges(){
      if(!this.fan)return [];
      return [1,2].map(index=>{
        const angle=this.aimFor(index),dx=Math.cos(angle)*900,dy=Math.sin(angle)*900;
        const b={x:this.origin,y:FLOOR-1,r:R,hits:new Map()};
        const h=sweep(b,dx,dy,this);
        return {x:b.x+dx*h.t,y:b.y+dy*h.t};
      });
    }
    toggleFury(){if(this.state!=='aim'||this.energy<100)return false;this.armed=!this.armed;this.emit('change');return true;}
    fire(){
      if(this.state!=='aim')return false;
      this.current={before:this.snapshot(),ticks:0,recalled:false};
      this.tick=0;this.bank=0;this.chain=0;this.trace=null;this.lead=null;this.state='volley';this.fury=this.armed&&this.energy>=100;
      this.armed=false;if(this.fury)this.energy=0;
      this.combo=0;this.shotTime=0;this.queued=this.count;this.returned=0;this.nextOrigin=null;this.fireClock=0;
      this.emit('fire',{fury:this.fury});this.emit('state');return true;
    }
    pause(){
      if(this.state==='paused')this.state=this.previous;
      else if(['aim','volley','settle'].includes(this.state)){this.previous=this.state;this.state='paused';}
      else return;
      this.emit('state');
    }
    recall(){
      if(this.state!=='volley'||this.shotTime<2)return false;
      this.current.recalled=true;
      this.emit('recall',{balls:this.balls,target:this.nextOrigin??this.origin});
      this.returned+=this.queued+this.balls.length;this.queued=0;this.balls=[];this.finishShot();return true;
    }
    finishShot(){
      if(this.state!=='volley')return;
      this.last=this.current;this.current=null;this.origin=clamp(this.nextOrigin??this.origin,22,W-22);
      this.fury=false;this.state='settle';this.settleClock=.5;this.emit('state');
    }
    end(reason){this.reason=reason;this.state='over';this.emit('over');this.emit('state');}
    nextWave(){
      this.tiles=this.tiles.filter(t=>t.hp>0);
      for(const t of this.tiles)t.hit=0;
      if(this.mode==='goals'&&this.pearls===this.goal)return this.end('won');
      if(this.limit&&this.wave>=this.limit)return this.end(this.mode==='goals'?'spent':this.score>=this.goal?'won':'short');
      this.wave++;this.count=Math.min(120,this.count+2);
      if(this.mode!=='goals'){
        // Scoring tables have fixed sockets. A tile falling into one is crushed
        // by the mechanism, never hidden behind it.
        const socket=(x,y)=>this.machines.some(m=>m.x===x&&m.y===y);
        for(const t of this.tiles)t.y+=GAP;
        this.tiles=this.tiles.filter(t=>!socket(t.x+29,t.y+29));
        this.pickups=this.pickups.filter(p=>p.y+GAP<DANGER&&!socket(p.x,p.y+GAP));
        for(const p of this.pickups)p.y+=GAP;
        if(this.tiles.some(t=>t.y+t.h>=DANGER))return this.end('line');
        this.addRow();
      }
      this.state='aim';this.emit('wave');this.emit('state');
    }
    damage(tile,amount,depth=0){
      if(tile.hp<=0)return;
      this.score+=Math.min(amount,tile.hp)*2;
      tile.hp=Math.max(0,tile.hp-amount);tile.hit=.1;
      this.emit('hit',{x:tile.x+29,y:tile.y+29,color:tile.color});
      if(tile.hp>0)return;
      this.combo++;this.bestCombo=Math.max(this.combo,this.bestCombo);
      this.chain=Math.max(this.chain,depth+1);this.peak=Math.max(this.peak,this.chain);
      const points=40+Math.min(this.combo,30)*10+depth*25;
      this.score+=points;this.energy=Math.min(100,this.energy+4);
      if(tile.type==='pearl')this.pearls++;
      this.emit('break',{tile:{...tile},points,combo:this.combo,depth});
      const {type}=tile;
      if(['bomb','row','col'].includes(type)){
        this.emit('bomb',{x:tile.x+29,y:tile.y+29,type});
        const near=(x,y)=>type==='row'?y===tile.y:type==='col'?x===tile.x:Math.hypot(x-tile.x,y-tile.y)<112;
        for(const n of this.tiles)if(n.hp>0&&near(n.x,n.y))this.damage(n,n.type==='pearl'?Math.min(12+this.wave*2,10):12+this.wave*2,depth+1);
        for(let i=this.pickups.length-1;i>=0;i--)if(near(this.pickups[i].x-29,this.pickups[i].y-29))this.collect(i);
      }
    }
    collect(index){
      const p=this.pickups[index];if(!p)return;
      this.count=Math.min(120,this.count+5);this.energy=Math.min(100,this.energy+5);
      this.pickups.splice(index,1);this.emit('pickup',{x:p.x,y:p.y});
    }
    update(dt){
      if(!['volley','settle'].includes(this.state))return;
      this.bank+=clamp(dt,0,.1)*this.speed;
      while(this.bank>=STEP-1e-10){
        this.bank-=STEP;
        if(this.state==='volley')this.step(STEP);
        else if(this.state==='settle'){
          this.settleClock-=STEP;
          if(this.settleClock<=1e-8)this.nextWave();
        }else{this.bank=0;break;}
      }
    }
    move(b,dt){
      b.px=b.x;b.py=b.y;b.age+=dt;
      if(this.fury)for(const [id,t] of b.hits){
        if(!t.hp||b.x<t.x-b.r||b.x>t.x+t.w+b.r||b.y<t.y-b.r||b.y>t.y+t.h+b.r)b.hits.delete(id);
      }
      for(let j=0;dt>1e-9&&j<6;j++){
        const dx=b.vx*dt,dy=b.vy*dt,h=sweep(b,dx,dy,this);
        b.x+=dx*(h?.t??1);b.y+=dy*(h?.t??1);
        for(let p=this.pickups.length-1;p>=0;p--)if(Math.hypot(b.x-this.pickups[p].x,b.y-this.pickups[p].y)<19)this.collect(p);
        if(!h)break;
        const {kind,item,nx,ny}=h;
        point(b,kind,{id:item?.id,tick:this.tick});
        if(kind==='floor')return true;
        dt*=1-h.t;
        if(kind==='gate'){
          const out=this.machines.find(m=>m.kind==='gate'&&m!==item);
          b.x=out.x;b.y=out.y;b.out=out.id;b.warped=true;
          point(b,'exit');this.emit('gate',{item,out});continue;
        }
        if(kind==='tile'){
          this.damage(item,(this.fury?3:1)*(b.boost?2:1));b.boost=false;
          if(this.fury){b.hits.set(item.id,item);continue;}
        }else if(kind==='spring'){
          b.boost=true;this.emit('spring',item);
        }else this.emit('wall',{x:b.x,y:b.y});
        b.warped=false;
        const dot=b.vx*nx+b.vy*ny;
        b.vx-=2*dot*nx;b.vy-=2*dot*ny;
        if(kind!=='wall'&&Math.abs(b.vy)<105){
          b.vy=b.vy<0?-105:105;b.vx=Math.sign(b.vx)*Math.sqrt(670**2-105**2);
        }
      }
      if(b.age>13){b.vy=Math.max(260,b.vy);b.vx*=.99;}
      return b.age>=20;
    }
    step(dt=STEP){
      this.time+=dt;this.tick++;this.shotTime=this.tick*STEP;this.fireClock-=dt;
      if(this.current)this.current.ticks=this.tick;
      while(this.queued>0&&this.fireClock<=0){
        // Bonus pickups count toward the next wave, never this volley's cadence.
        const angle=this.aimFor(this.current.before.count-this.queued);
        const b={x:this.origin,y:FLOOR-1,px:this.origin,py:FLOOR-1,vx:Math.cos(angle)*670,vy:Math.sin(angle)*670,r:R,age:0,hits:new Map()};
        if(this.tick===1){b.path=[];this.trace=b.path;this.lead=b;point(b,'start');}
        this.balls.push(b);this.queued--;this.fireClock+=.026;
      }
      for(const t of this.tiles)t.hit=Math.max(0,t.hit-dt);
      for(let i=this.balls.length-1;i>=0;i--){
        const b=this.balls[i];
        if(this.move(b,dt)){
          if(this.nextOrigin===null)this.nextOrigin=clamp(b.x,22,W-22);
          this.returned++;this.balls.splice(i,1);
        }
      }
      if(!this.tiles.some(t=>t.hp>0)){
        this.score+=500;this.emit('clear');this.queued=0;this.balls=[];this.finishShot();
      }else if(!this.queued&&!this.balls.length)this.finishShot();
    }
    trajectory(){
      const ghost=Game.from(this.snapshot());ghost.fire();
      while(ghost.state==='volley'&&ghost.tick<450){
        ghost.step();
        if(ghost.trace.length>=8||!ghost.balls.includes(ghost.lead))break;
        const ix=ghost.trace.findIndex(p=>p.kind==='tile');
        if(ix>=0&&!ghost.fury&&ghost.trace.length>ix+1)break;
      }
      const result=ghost.trace.slice(),tail=result.at(-1);
      if(tail.kind!=='floor'&&Math.hypot(tail.x-ghost.lead.x,tail.y-ghost.lead.y)>8)
        result.push({x:ghost.lead.x,y:ghost.lead.y,kind:'tail'});
      return result;
    }
    snapshot(){
      const {mode,level,day,seed,wave,count,score,energy,armed,angle,origin,combo,bestCombo,chain,peak,pearls,tiles,pickups,machines,id}=this;
      return copy({mode,level,day,seed,wave,count,score,energy,armed,...(this.fan?{fan:true}:{}),angle,origin,combo,bestCombo,chain,peak,pearls,tiles,pickups,machines,id});
    }
    static from(s){
      const g=new Game();g.reset(s.mode,s.level,s.day);
      Object.assign(g,copy(s));g.state='aim';return g;
    }
    static replay(record,ticks=record.ticks){
      const g=Game.from(record.before);g.fire();
      for(let i=0;i<ticks&&g.state==='volley';i++)g.step();
      if(ticks===record.ticks&&record.recalled)g.recall();
      return g;
    }
    checkpoint(){
      const state=this.state==='paused'?this.previous:this.state;
      const run=state==='aim'?{before:this.snapshot(),last:this.last}:{flight:this.current||this.last};
      return {version:1,...run};
    }
    static restore(data){
      if(data?.version!==1)return null;
      const validRecord=r=>r&&valid(r.before)&&Number.isInteger(r.ticks)&&r.ticks>=0&&r.ticks<=4300&&
        typeof r.recalled==='boolean'&&(!r.recalled||r.ticks>=360);
      if(validRecord(data.flight)){
        const g=Game.replay(data.flight);
        if(g.tick!==data.flight.ticks)return null;
        return g;
      }
      if(!valid(data.before))return null;
      const g=Game.from(data.before);
      if(validRecord(data.last)&&data.last.before.mode===g.mode&&data.last.before.level===g.level)g.last=data.last;
      return g;
    }
  }
  function valid(s){
    const int=(x,n=1e9)=>Number.isInteger(x)&&x>=0&&x<=n;
    if(!s||!modes.includes(s.mode)||!int(s.level,levels.length-1)||typeof s.day!=='string'||!/^\d{4}-\d\d-\d\d$/.test(s.day)||
      !int(s.seed,4294967295)||!int(s.wave,100000)||!s.wave||!int(s.count,120)||!s.count||
      !int(s.energy,100)||typeof s.armed!=='boolean'||s.armed&&s.energy!==100||
      !Number.isFinite(s.angle)||s.angle< -Math.PI+.14||s.angle>-.14||!Number.isFinite(s.origin)||s.origin<22||s.origin>518||
      !['score','id','combo','bestCombo','chain','peak','pearls'].every(k=>int(s[k]))||
      !Array.isArray(s.tiles)||!s.tiles.length||s.tiles.length>49||!Array.isArray(s.pickups)||s.pickups.length>49||
      !Array.isArray(s.machines)||s.machines.length>8)return false;
    const ref=new Game();ref.reset(s.mode,s.level,s.day);
    if('fan' in s && s.fan!==true)return false;
    ref.fan=s.fan===true;
    if(Object.keys(s).sort().join()!==Object.keys(ref.snapshot()).sort().join()||
      JSON.stringify(s.machines)!==JSON.stringify(ref.machines)||ref.limit&&s.wave>ref.limit)return false;
    const cells=new Set(),ids=new Set();
    function free(x,y,id){
      if(!int(x-37,408)||!int(y-70,408)||(x-37)%68||(y-70)%68||!int(id,s.id)||cells.has(x+','+y)||ids.has(id))return false;
      cells.add(x+','+y);ids.add(id);return true;
    }
    for(const t of s.tiles)if(!t||!Number.isFinite(t.x)||!Number.isFinite(t.y)||!free(t.x,t.y,t.id)||!int(t.max,400000)||!int(t.hp,t.max)||!t.hp||!int(t.color,3)||
      t.w!==58||t.h!==58||!Number.isFinite(t.hit)||!['normal','pearl','bomb','row','col'].includes(t.type))return false;
    for(const p of [...s.pickups,...s.machines])if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y)||!free(p.x-29,p.y-29,p.id))return false;
    return s.pearls+s.tiles.filter(t=>t.type==='pearl').length===ref.goal*(s.mode==='goals'?1:0);
  }
  return {Game,W,H,FLOOR,DANGER,STEP,levels,modes,dateKey,clamp};
});
