(function(root){
'use strict';
const DT=1/120,W=720,H=480;
const clone=x=>JSON.parse(JSON.stringify(x));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function segmentCircle(x,y,dx,dy,c,r){
 const ox=x-c.x,oy=y-c.y,a=dx*dx+dy*dy,c0=ox*ox+oy*oy-r*r;
 if(c0<=0)return 0;if(a<1e-12)return Infinity;
 const b=ox*dx+oy*dy,d=b*b-a*c0;if(d<0)return Infinity;
 const t=(-b-Math.sqrt(d))/a;return t>=0&&t<=1?t:Infinity;
}
function segmentBox(x,y,dx,dy,b,pad=0){
 let lo=0,hi=1,nx=0,ny=0;
 for(const [v,d,min,max,ax,ay] of [[x,dx,b.x-pad,b.x+b.w+pad,1,0],[y,dy,b.y-pad,b.y+b.h+pad,0,1]]){
  if(Math.abs(d)<1e-10){if(v<min||v>max)return null;continue;}
  let a=(min-v)/d,z=(max-v)/d,n=-1;if(a>z){[a,z]=[z,a];n=1;}
  if(a>=lo){lo=a;nx=ax*n;ny=ay*n;}hi=Math.min(hi,z);if(lo>hi)return null;
 }
 return lo>=0&&lo<=1?{t:lo,nx,ny}:null;
}
class Engine{
 constructor(level,index=0){this.level=level;this.index=index;this.reset();}
 reset(){
  this.p={x:this.level.p[0],y:this.level.p[1],angle:-.6,r:12,held:'pencil',ammo:this.level.counter?1:3,cool:0,guard:0,guardCool:0};
  this.enemies=this.level.enemies.map((e,i)=>({...e,id:i,r:17,alive:true,phase:'rest',timer:.5+e.delay,angle:0,dash:0}));
  this.items=clone(this.level.items);this.bullets=[];this.effects=[];this.tickCount=0;this.budget=0;this.acc=0;
  this.status='play';this.reason='';this.shots=0;this.reflected=0;this.throws=0;this.nearMiss=0;this.log=[];this.frames=[];this.record();
 }
 get time(){return this.tickCount*DT;}
 clearLine(a,b){const dx=b.x-a.x,dy=b.y-a.y;return !this.level.walls.some(w=>segmentBox(a.x,a.y,dx,dy,w));}
 canStand(x,y,r){return x>=24+r&&x<=W-24-r&&y>=24+r&&y<=H-24-r&&!this.level.walls.some(b=>x+r>b.x&&x-r<b.x+b.w&&y+r>b.y&&y-r<b.y+b.h);}
 move(o,dx,dy){const x=o.x,y=o.y;if(this.canStand(o.x+dx,o.y,o.r))o.x+=dx;if(this.canStand(o.x,o.y+dy,o.r))o.y+=dy;return Math.hypot(o.x-x,o.y-y)>1e-7;}
 nearestItem(){return this.items.filter(o=>dist(this.p,o)<=48&&this.clearLine(this.p,o)).sort((a,b)=>dist(this.p,a)-dist(this.p,b))[0];}
 projectile(x,y,a,speed,team,kind='ink'){this.bullets.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,team,kind,r:kind==='throw'?7:4,bounces:0,life:7});}
 parry(){
  this.reflected++;
  if(this.level.counter && this.p.held==='pencil')this.p.ammo=Math.min(3,this.p.ammo+1);
 }
 // Empty hands let the player fold the path of a thrown object once.
 turnable(){
  if(this.p.held||this.p.cool>0)return null;
  for(let i=this.bullets.length-1;i>=0;i--){
   const b=this.bullets[i];
   if(b.team==='friend'&&b.kind==='throw'&&!b.bent)return b;
  }
  return null;
 }
 act(action,direction){
  if(this.status!=='play')return 'inactive';
  const p=this.p,a=p.angle;
  if(action==='fire'){
   if(!p.held)return 'empty';if(p.held==='eraser')return this.act('throw');if(p.ammo<=0)return 'noInk';if(p.cool>0)return 'cool';
   p.ammo--;p.cool=.3;this.budget=Math.max(this.budget,24);this.shots++;
   this.projectile(p.x,p.y,a,460,'friend');
   this.effects.push({x:p.x+Math.cos(a)*18,y:p.y+Math.sin(a)*18,t:.12,kind:'flash'});
  }else if(action==='throw'){
   if(!p.held)return 'empty';if(p.cool>0)return 'cool';
   this.projectile(p.x,p.y,a,390,'friend','throw');p.held=null;p.ammo=0;p.cool=.22;this.budget=Math.max(this.budget,30);this.throws++;
  }else if(action==='bend'){
   const b=this.turnable();
   if(!b||!Number.isFinite(direction))return 'empty';
   b.vx=390*Math.cos(direction);b.vy=390*Math.sin(direction);b.bent=true;
   this.budget=Math.max(this.budget,24);
   this.effects.push({x:b.x,y:b.y,t:.3,kind:'reflect'});
  }else if(action==='grab'){
   const item=this.nearestItem();if(!item)return 'nothing';
   this.items.splice(this.items.indexOf(item),1);if(p.held)this.items.push({x:p.x,y:p.y,kind:p.held,ammo:p.ammo});
   p.held=item.kind;p.ammo=item.ammo??3;this.budget=Math.max(this.budget,12);
  }else if(action==='guard'){
   if(p.guardCool>0)return 'cool';p.guard=.26;p.guardCool=.55;this.budget=Math.max(this.budget,30);
  }else return 'inactive';
  this.log.push(action==='bend'?['a',action,p.angle,direction]:['a',action,p.angle]);return 'ok';
 }
 kill(e){if(!e.alive)return;e.alive=false;this.effects.push({x:e.x,y:e.y,t:.42,kind:'burst'});this.items.push({x:e.x,y:e.y,kind:'pencil',ammo:3});}
 fail(reason,x,y){if(this.status!=='play')return;this.status='dead';this.reason=reason;this.effects.push({x,y,t:1,kind:'hit'});}
 tick(mx=0,my=0,log=true){
  if(this.status!=='play')return;
  const p=this.p;
  if(log){const prev=this.log[this.log.length-1];if(prev&&prev[0]==='s'&&prev[2]===mx&&prev[3]===my&&prev[4]===p.angle)prev[1]++;else this.log.push(['s',1,mx,my,p.angle]);}
  this.tickCount++;this.budget=Math.max(0,this.budget-1);
  p.cool=Math.max(0,p.cool-DT);p.guardCool=Math.max(0,p.guardCool-DT);p.guard=Math.max(0,p.guard-DT);
  this.move(p,mx*155*DT,my*155*DT);
  for(const e of this.enemies){
   if(!e.alive)continue;e.timer-=DT;
   if(e.phase==='dash'){
    if(!this.move(e,Math.cos(e.angle)*275*DT,Math.sin(e.angle)*275*DT))e.timer=0;
    if(dist(p,e)<p.r+e.r){if(p.guard>0){this.kill(e);this.parry();}else this.fail('scissorHit',e.x,e.y);}
    if(e.timer<=0){e.phase='rest';e.timer=1.1;}
   }else if(e.phase==='aim'){
    if(e.timer<=0){
     if(e.type==='snip'){e.phase='dash';e.timer=.75;}
     else {const spread=e.type==='fan'?[-.21,0,.21]:[0];for(const delta of spread)this.projectile(e.x+Math.cos(e.angle)*20,e.y+Math.sin(e.angle)*20,e.angle+delta,e.type==='fan'?165:205,'enemy');e.phase='rest';e.timer=e.type==='fan'?1.6:1.35;}
    }
   }else if(e.timer<=0){
    if(this.clearLine(e,p)){e.phase='aim';e.angle=Math.atan2(p.y-e.y,p.x-e.x);e.timer=e.type==='snip'?.8:.7;}
    else e.timer=.12;
   }
  }
  for(const b of this.bullets){
   b.life-=DT;if(b.life<=0)continue;let remain=DT;
   for(let iter=0;iter<4&&remain>1e-7&&b.life>0;iter++){
    const dx=b.vx*remain,dy=b.vy*remain;let hit=null,best=1;
    const blocks=[...this.level.walls,{x:-100,y:-100,w:124,h:H+200,kind:'edge'},{x:W-24,y:-100,w:124,h:H+200,kind:'edge'},{x:0,y:-100,w:W,h:124,kind:'edge'},{x:0,y:H-24,w:W,h:124,kind:'edge'}];
    for(const wall of blocks){const h=segmentBox(b.x,b.y,dx,dy,wall,b.r);if(h&&h.t<=best){best=h.t;hit={wall,...h};}}
    if(b.team==='friend'){
     for(const e of this.enemies){if(!e.alive)continue;const t=segmentCircle(b.x,b.y,dx,dy,e,e.r+b.r);if(t<best){best=t;hit={enemy:e};}}
    }else{
     // A folded fan has a generous circular catch zone; aim determines the outgoing direction.
     if(p.guard>0){const t=segmentCircle(b.x,b.y,dx,dy,p,44+b.r);if(t<best){best=t;hit={guard:true};}}
     const t=segmentCircle(b.x,b.y,dx,dy,p,p.r+b.r);if(t<best){best=t;hit={player:true};}
    }
    b.x+=dx*best;b.y+=dy*best;remain*=1-best;
    if(!hit)break;
    if(hit.guard){b.team='friend';b.vx=Math.cos(p.angle)*460;b.vy=Math.sin(p.angle)*460;b.x+=Math.cos(p.angle)*2;b.y+=Math.sin(p.angle)*2;this.parry();this.effects.push({x:b.x,y:b.y,t:.3,kind:'reflect'});}
    else if(hit.wall?.kind==='mirror'&&b.bounces<3){b.bounces++;if(hit.nx)b.vx=-b.vx;if(hit.ny)b.vy=-b.vy;b.x+=hit.nx*.1;b.y+=hit.ny*.1;this.effects.push({x:b.x,y:b.y,t:.2,kind:'reflect'});}
    else{b.life=0;if(hit.enemy)this.kill(hit.enemy);if(hit.player)this.fail('inkHit',b.x,b.y);if(hit.wall)this.effects.push({x:b.x,y:b.y,t:.18,kind:'dust'});}
   }
  }
  this.bullets=this.bullets.filter(b=>b.life>0);
  this.effects=this.effects.filter(e=>(e.t-=DT)>0);
  if(this.status==='play'&&this.enemies.every(e=>!e.alive))this.status='won';
  if(this.tickCount%2===0||this.status!=='play')this.record();
 }
 advance(real,input={}){
  if(this.status!=='play')return;
  if(Number.isFinite(input.angle))this.p.angle=input.angle;
  let mx=clamp(input.mx||0,-1,1),my=clamp(input.my||0,-1,1);const len=Math.hypot(mx,my);if(len>1){mx/=len;my/=len;}
  this.acc+=Math.min(.1,Math.max(0,real));
  while(this.acc+1e-10>=DT){
   this.acc-=DT;
   const canMove=Math.hypot(mx,my)>.001;
   if(canMove||input.wait||this.budget>0)this.tick(mx,my);
   if(this.status!=='play'){this.acc=0;break;}
  }
 }
 snapshot(){return {p:{...this.p},enemies:clone(this.enemies),bullets:clone(this.bullets),items:clone(this.items),effects:clone(this.effects),time:this.time,status:this.status};}
 record(){this.frames.push(this.snapshot());}
 export(){return {v:1,index:this.index,log:clone(this.log)};}
 static restore(levels,data){
  if(!data||data.v!==1||!Number.isInteger(data.index)||!levels[data.index]||!Array.isArray(data.log)||data.log.length>30000)throw Error('Invalid save');
  const e=new Engine(levels[data.index],data.index);let ticks=0;
  for(const c of data.log){
   if(!Array.isArray(c))throw Error('Invalid command');
   if(c[0]==='a'){if(!Number.isFinite(c[2])||!['fire','throw','grab','guard','bend'].includes(c[1]))throw Error('Invalid action');e.p.angle=c[2];if(e.act(c[1],c[3])!=='ok')throw Error('Illegal action');}
   else if(c[0]==='s'){
    if(!Number.isInteger(c[1])||c[1]<1||c[1]>36000||![c[2],c[3],c[4]].every(Number.isFinite)||Math.hypot(c[2],c[3])>1.0001)throw Error('Invalid step');
    ticks+=c[1];if(ticks>36000)throw Error('Save too long');e.p.angle=c[4];for(let i=0;i<c[1];i++)e.tick(c[2],c[3]);
   }else throw Error('Invalid command');
  }
  return e;
 }
}
root.PaperFight={Engine,DT,W,H,segmentCircle,segmentBox};
if(typeof module!=='undefined')module.exports=root.PaperFight;
})(typeof window!=='undefined'?window:globalThis);
