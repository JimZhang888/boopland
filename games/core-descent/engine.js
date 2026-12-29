/* Logical coordinates and deterministic routes. No DOM dependencies. */
(() => {
  'use strict';
  const W = 480, H = 640, GAP = 82, START = 220, MAX_FLOORS = 999;
  const TIME_LIMIT = 32, SPRINT = 30;
  const modes = ['journey','sprint','endless'];
  const clamp = (n,a,b) => Math.max(a,Math.min(b,n));
  const centre = b => b.x+b.w/2;
  const spacing = row => row<=100 ? 1 : row<=200 ? 2 : row<=300 ? 3 : 4;
  const groundTypes = ['normal','spring','belt','crumble','rail','prism','ember','wind','cache','shaft','spike'];
  const between = (value,a,b) => Number.isFinite(value) && value>=a && value<=b;
  const integer = (value,a,b) => Number.isInteger(value) && between(value,a,b);

  class Descent {
    constructor(random=Math.random) {
      this.random=random;
      this.reset();
      this.mode='ready';
    }
    reset(course='journey', seed) {
      this.course=course;
      this.seed=course==='sprint' ? 74239 : seed ?? Math.floor(this.random()*4294967296);
      this.rng=this.seed;
      this.mode='playing';
      this.time=0; this.camera=0; this.floor=0; this.hp=6; this.crystals=0;
      this.events=[]; this.reason=''; this.nextRow=1; this.lastX=240;
      this.lastGeneratedRow=0; this.index=0; this.landedRow=0;
      this.charges=2; this.shield=false; this.samples=0; this.shortcuts=0;
      this.chain=0; this.longest=0; this.ride=null; this.dashes=0;
      this.player={x:240,y:START-15,vy:0,vx:0,half:12,height:30,invincible:0,standing:0,
        facing:-1,boost:0,dashDir:0,used:false,stomp:false};
      this.platforms=[{id:0,row:0,index:0,x:177,y:START,w:126,type:'normal',visited:true,timer:null}];
      this.generate();
    }
    get goal(){return this.course==='sprint' ? SPRINT : this.course==='endless' ? Infinity : MAX_FLOORS;}
    get ground(){return this.platforms.find(b=>b.id===this.player.standing&&!b.broken);}
    zone(row=this.floor){
      if(this.course==='sprint')return Math.min(4,Math.floor(row/6));
      if(this.course==='endless')return (Math.floor(row/48)+this.seed%5)%5;
      return Math.min(4,Math.floor(row/200));
    }
    stride(row){
      if(this.course==='endless')return 1+Math.floor((row-1)%192/48);
      return spacing(row);
    }
    roll(){this.rng=(Math.imul(this.rng,1664525)+1013904223)>>>0;return this.rng/4294967296;}
    terrain(row,k){
      const zone=this.zone(row);
      if(row<5 && this.course!=='endless')return 'normal';
      // Clear approaches and exits make both sides of a fork playable.
      if(k===2||k===6)return 'normal';
      if(this.course==='sprint'){
        return ({5:'crumble',7:'rail',8:'belt',9:'rail',12:'prism',13:'spring',15:'prism',
          16:'prism',17:'belt',20:'ember',21:'ember',23:'crumble',24:'wind',25:'wind',28:'wind',29:'rail'})[row]||'normal';
      }
      const roll=this.roll();
      if(zone && (k===1||roll<.24))return ['normal','rail','prism','ember','wind'][zone];
      if(this.course==='endless'&&row>=48&&k===5)return ['rail','prism','ember','wind'][this.seed%4];
      return roll<.25?'crumble':roll<.41?'spring':roll<.63?'belt':'normal';
    }
    generate(until=0) {
      while(this.nextRow<=this.goal && (START+this.nextRow*GAP<this.camera+H+420 || this.index<until)){
        const row=this.nextRow++, stride=row-this.lastGeneratedRow;
        if(stride<this.stride(row) && row!==this.goal)continue;
        const index=++this.index,k=index%8, y=START+row*GAP;
        const gem=Math.floor(row/5)>Math.floor(this.lastGeneratedRow/5);
        const finish=row===this.goal;
        const fork=k===3 && row+this.stride(row+1)*3<=this.goal;
        const dir=this.lastX>305?-1:this.lastX<175?1:this.roll()<.5?-1:1;
        let cx=clamp(this.lastX+dir*(86+this.roll()*36)*Math.sqrt(stride),96,384);
        if(index===1)cx=117;
        if([2,4,6].includes(k)||finish)cx=240;
        if(k===5)cx=dir===1?363:117;
        if(k===1&&Math.abs(cx-240)<72)cx=this.lastX<=240?332:148;
        // A 4 → 1 transition in endless can start at either outside wall.
        // Cap the short crossing so a player can still clear it without a dash.
        if(this.course==='endless'&&k===1){
          const reach=145*Math.sqrt(stride);
          cx=clamp(cx,this.lastX-reach,this.lastX+reach);
        }
        if(fork)cx=this.roll()<.5?116:364;
        const type=finish?'normal':fork?'shaft':this.terrain(row,k);
        const w=finish?210:fork?105:type==='rail'?108:124-Math.min(row,80)*.18+this.roll()*17;
        const board={id:row*2,row,index,x:cx-w/2,y,w,type,dir:this.roll()<.5?-1:1,visited:false,timer:null,gem};
        if(type==='rail')board.base=clamp(board.x,53,W-53-w);
        this.platforms.push(board);
        if(fork){
          this.platforms.push({...board,id:row*2+1,x:W-cx-55,w:110,type:'cache',gem:false,branch:true});
        }else if(row>6&&!finish&&this.roll()<.48){
          const sx=cx<W/2?W-115:30;
          if(sx+80<board.x-44||sx>board.x+w+44)
            this.platforms.push({id:row*2+1,row,index,x:sx,y:y+8,w:80,type:'spike',visited:false,timer:null});
        }
        this.lastX=cx; this.lastGeneratedRow=row;
      }
    }
    emit(type,x=this.player.x,y=this.player.y,extra={}){
      this.events.push({type,x,y,...extra});
    }
    hurt(reason){
      const p=this.player;
      if(p.invincible>0||this.mode!=='playing')return;
      p.invincible=1.15; p.stomp=false; this.chain=0;
      if(this.shield){this.shield=false;this.emit('block');return;}
      this.hp=Math.max(0,this.hp-2); this.emit('hurt');
      if(!this.hp)this.finish('over',reason);
    }
    finish(mode,reason=''){
      if(this.mode!=='playing')return;
      this.mode=mode; this.reason=reason; this.emit(mode);
    }
    dash(direction=0){
      const p=this.player, b=this.ground;
      if(this.mode!=='playing'||this.ride||p.boost>0||p.used||!this.charges)return false;
      this.charges--; this.dashes++; p.used=true;
      if(b?.type==='shaft'){
        this.generate(b.index+3);
        const dest=this.platforms.find(t=>t.index===b.index+3);
        this.ride={id:dest.id,x:p.x,y:p.y,camera:this.camera,t:0};
        p.standing=null; this.shortcuts++; this.emit('ride');
      }else{
        p.stomp=true;
        p.dashDir=Math.sign(direction)||p.facing;
        p.facing=p.dashDir; p.boost=.16; p.vy=Math.min(0,p.vy); this.emit('dash');
      }
      return true;
    }
    land(b){
      const p=this.player;
      this.landedRow=b.row;
      p.y=b.y-p.height/2; p.vy=0; p.standing=b.id; p.boost=0;
      // Only the first landing after a dash can press down a spike bed.
      // It becomes a foothold, not a healing or precision platform.
      if(b.type==='spike'&&!b.pressed){
        if(p.stomp){b.pressed=true;this.emit('stomp',p.x,b.y);}
        else this.hurt('spikes');
      }
      p.stomp=false;
      if(!b.visited){
        b.visited=true; p.used=false;
        if(b.type==='normal'&&this.hp<6){this.hp++;this.emit('heal');}
        const precision=Math.abs(p.x-centre(b))<=24;
        if(precision&&b.type!=='spike'){
          this.longest=Math.max(this.longest,++this.chain);
          if(this.chain%3===0||b.type==='prism'){
            this.charges=Math.min(3,this.charges+1); this.emit('perfect');
          }
        }else this.chain=0;
        if(b.type==='cache'||(b.type==='prism'&&precision)){
          this.shield=true;
          if(b.type==='cache'){
            this.samples|=1<<this.zone(b.row);
            this.charges=Math.min(3,this.charges+1);
          }
          this.emit(b.type);
        }
        this.emit('land',p.x,b.y,{board:b});
      }
      if(b.type==='crumble'&&b.timer===null)b.timer=.55;
      if(b.type==='ember'&&b.timer===null)b.timer=1.05;
      if(b.type==='spring'){p.vy=-335;p.standing=null;this.emit('spring',p.x,b.y);}
      if(b.gem){b.gem=false;this.crystals++;this.charges=Math.min(3,this.charges+1);this.emit('gem');}
      if(b.row===this.goal)this.finish('won');
    }
    update(dt,direction=0){
      if(this.mode!=='playing')return;
      let remaining=clamp(dt,0,.1);
      while(remaining>1e-9 && this.mode==='playing'){
        const step=Math.min(remaining,1/120);
        this.step(step,clamp(direction,-1,1));remaining-=step;
      }
    }
    wind(){
      const p=this.player;
      return this.platforms.find(b=>b.type==='wind' && b.y>p.y+15 && b.y<=p.y+15+130);
    }
    step(dt,direction){
      const p=this.player;
      this.time+=dt;
      if(this.course==='sprint'&&this.time>=TIME_LIMIT){this.finish('over','timeout');return;}
      p.invincible=Math.max(0,p.invincible-dt);
      for(const b of this.platforms){
        if(b.type==='rail'){
          const x=b.base+22*Math.sin(this.time*1.9+b.id);
          if(p.standing===b.id)p.x+=x-b.x;
          b.x=x;
        }
        if(b.timer!==null && b.timer>0){
          b.timer=Math.max(0,b.timer-dt);
          if(!b.timer&&b.type==='crumble'){b.broken=true;this.emit('break',centre(b),b.y);}
        }
      }
      if(this.ride){
        const r=this.ride, end=this.platforms.find(b=>b.id===r.id);
        r.t=Math.min(1,r.t+dt/.62);
        const f=r.t*r.t*(3-2*r.t);
        p.x=r.x+(centre(end)-r.x)*f;
        p.y=r.y+(end.y-15-r.y)*f;
        this.camera=r.camera+(end.y-285-r.camera)*f;
        if(f>=1){this.ride=null;this.land(end);}
      }else{
        const stride=this.stride(this.floor+1);
        const skipped=this.floor-this.landedRow<stride?stride-1:0;
        const follow=clamp((p.y-this.camera-H*.56+skipped*GAP/2)*4,0,166+skipped*75);
        this.camera+=(35+Math.min(this.floor,100)*.43+follow)*dt;
        let ground=this.ground;
        p.vx=p.boost>0?p.dashDir*535:direction*235;
        if(p.vx)p.facing=Math.sign(p.vx);
        const drift=ground?.type==='belt'?ground.dir*92:!ground&&p.vy>0?(this.wind()?.dir||0)*66:0;
        p.x=clamp(p.x+(p.vx+drift)*dt,27,W-27);
        if(ground&&(p.x+p.half<ground.x||p.x-p.half>ground.x+ground.w))ground=null;
        if(ground){
          p.y=ground.y-15;
          if(ground.type==='spike'&&!ground.pressed)this.hurt('spikes');
          if(ground.type==='ember'&&ground.timer===0)this.hurt('heat');
        }else{
          p.standing=null;
          const oldFeet=p.y+15;
          p.vy=Math.min(490,p.vy+1050*dt);p.y+=p.vy*dt;
          if(p.vy>=0){
            const hit=this.platforms.find(b=>!b.broken&&oldFeet<=b.y+.05&&p.y+15>=b.y&&p.x+12>b.x&&p.x-12<b.x+b.w);
            if(hit)this.land(hit);
          }
        }
        p.boost=Math.max(0,p.boost-dt);
      }
      const nextFloor=clamp(Math.floor((p.y+15-START)/GAP),0,this.goal);
      if(nextFloor>this.floor){
        const old=this.floor;this.floor=nextFloor;
        if(Math.floor(old/20)<Math.floor(this.floor/20)&&this.floor<this.goal)this.emit('milestone',p.x,p.y,{floor:this.floor});
      }
      if(p.y-15<this.camera+25){this.hurt('ceiling');p.y=this.camera+40;p.vy=135;p.standing=null;}
      if(p.y-15>this.camera+H)this.finish('over','fall');
      while(this.platforms[0]?.y<this.camera-100)this.platforms.shift();
      this.generate();
    }

    // Store only the active strip. No growing route history in endless games.
    snapshot(){
      const {random,events,mode,reason,...state}=this;
      const json=JSON.stringify(state);
      return {version:2,json,check:checksum(json)};
    }
    restore(save){
      if(save?.version!==2||typeof save.json!=='string'||save.json.length>32768||checksum(save.json)!==save.check)return false;
      let s;
      try{s=JSON.parse(save.json);}catch{return false;}
      if(!valid(s))return false;
      this.reset(s.course,s.seed);
      for(const key of Object.keys(this)){
        if(Object.hasOwn(s,key)&&!['random','events','mode','reason'].includes(key))this[key]=s[key];
      }
      this.mode='paused';
      return true;
    }
  }
  function checksum(json){
    let h=2166136261;
    for(let i=0;i<json.length;i++)h=Math.imul(h^json.charCodeAt(i),16777619);
    return h>>>0;
  }
  function valid(s){
    if(!modes.includes(s?.course)||!integer(s.seed,0,4294967295)||!integer(s.rng,0,4294967295))return false;
    const limit=s.course==='sprint'?SPRINT:s.course==='journey'?MAX_FLOORS:1e9;
    if(!integer(s.floor,0,limit)||!integer(s.landedRow,0,s.floor)||!integer(s.hp,1,6)||
      !integer(s.charges,0,3)||!integer(s.samples,0,31)||!between(s.time,0,s.course==='sprint'?TIME_LIMIT:1e10)||
      !between(s.camera,0,START+s.floor*GAP+100)||!between(s.lastX,90,390)||typeof s.shield!=='boolean'||
      !integer(s.nextRow,s.floor+1,Math.min(s.floor+24,limit+1))||
      !integer(s.lastGeneratedRow,s.nextRow-4,s.nextRow-1)||
      !['chain','longest','crystals','shortcuts','dashes','index'].every(k=>integer(s[k],0,limit+24)))return false;
    const p=s.player, boards=s.platforms;
    if(!p||!between(p.x,27,453)||!between(p.y,s.camera+39,s.camera+H+15)||!between(p.vy,-336,490)||
      !between(p.vx,-535,535)||!between(p.boost,0,.16)||!between(p.invincible,0,1.15)||
      p.height!==30||p.half!==12||![1,-1].includes(p.facing)||typeof p.used!=='boolean'||
      (p.stomp!==undefined && (typeof p.stomp!=='boolean'||(p.stomp&&!p.used)))||
      ![-1,0,1].includes(p.dashDir)||!Array.isArray(boards)||boards.length<1||boards.length>40)return false;
    if(!boards.every(b=>b&&groundTypes.includes(b.type)&&integer(b.row,0,limit)&&
      (b.pressed===undefined || (b.pressed===true && b.type==='spike' && b.visited===true))&&
      (b.id===b.row*2||b.id===b.row*2+1)&&integer(b.index,0,s.index)&&
      between(b.w,80,210)&&between(b.x,25,W-b.w-25)&&b.y===START+b.row*GAP+(b.type==='spike'?8:0)&&
      (b.timer===null||between(b.timer,0,1.05))&&(b.type!=='rail'||between(b.base,53,330))&&
      (b.row===0||b.type==='spike'||[1,-1].includes(b.dir))))return false;
    if(p.standing!==null&&!boards.some(b=>!b.broken&&b.id===p.standing&&b.y===p.y+15))return false;
    const r=s.ride;
    return boards.at(-1).row===s.lastGeneratedRow && (r===null||Boolean(r&&between(r.t,0,1)&&
      between(r.x,27,453)&&between(r.y,0,p.y)&&between(r.camera,0,s.camera)&&boards.some(b=>b.id===r.id)));
  }
  const api={Descent,W,H,GAP,START,MAX_FLOORS,TIME_LIMIT,SPRINT,modes};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else window.CoreDescent=api;
})();
