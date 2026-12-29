/* Twin Portal Journey — original fixed-step, cardinal-plane portal physics. */
(function(root){'use strict';
const DT=1/120,G=820,R=48;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const dot=(x,y,n)=>x*n.x+y*n.y;
const extent=(b,n)=>Math.abs(n.x)*b.w/2+Math.abs(n.y)*b.h/2;
const overlap=(a,b)=>Math.abs(a.x-b.x)<(a.w+b.w)/2-.01&&Math.abs(a.y-b.y)<(a.h+b.h)/2-.01;
const rect=(x,y,w,h)=>({x:x+w/2,y:y+h/2,w,h});
function body(x,y,box=false){return{x,y,w:box?28:26,h:box?28:34,vx:0,vy:0,ground:false,lock:null,box,held:false};}
class World{
 constructor(level){this.level=level;this.player=body(...level.start);this.boxes=(level.boxes||[]).map(p=>body(...p,true));this.portals=[null,null];this.input={left:false,right:false};this.tick=0;this.time=0;this.placements=0;this.transfers=0;this.deaths=0;this.won=false;this.face=1;this.coyote=0;this.jumpBuffer=0;this.held=-1;this.plates=[];this.gateOpen=false;this.events=[];this.trace=[];}
 emit(type,data={}){this.events.push({type,...data,tick:this.tick});if(this.events.length>100)this.events.shift();}
 surfaces(){return this.level.surfaces;}
 candidate(x,y){let best=null;for(let i=0;i<this.surfaces().length;i++){const s=this.surfaces()[i],t={x:-s.n.y,y:s.n.x};const u=dot(x-s.x,y-s.y,t);const d=Math.abs(dot(x-s.x,y-s.y,s.n));const edge=Math.max(0,Math.abs(u)-s.len/2);const distance=Math.hypot(d,edge);if(!best||distance<best.distance)best={i,s,u,t,distance};}if(!best||best.distance>32)return{ok:false,reason:'surface'};const{s,t,u,i}=best;if(s.len<2*R+4)return{ok:false,reason:'space'};const v=clamp(u,-s.len/2+R,s.len/2-R);const p={x:s.x+t.x*v,y:s.y+t.y*v,n:{...s.n},surface:i,solid:s.solid};const test={x:p.x+p.n.x*19,y:p.y+p.n.y*19,w:p.n.x?36:92,h:p.n.y?36:92};if(this.solids().some((r,j)=>j!==p.solid&&overlap(test,r)))return{ok:false,reason:'space'};return{ok:true,p};}
 place(index,x,y){const c=this.candidate(x,y);if(c.ok&&Math.hypot(c.p.x-this.player.x,c.p.y-this.player.y)>460){this.emit('invalid',{reason:'far'});return{ok:false,reason:'far'};}if(!c.ok){this.emit('invalid',{reason:c.reason});return c;}const other=this.portals[1-index];if(other&&Math.hypot(other.x-c.p.x,other.y-c.p.y)<2*R+5&&other.solid===c.p.solid&&dot(other.n.x,other.n.y,c.p.n)>.5){this.emit('invalid',{reason:'overlap'});return{ok:false,reason:'overlap'};}
 // Never remove a doorway while a body straddles its plane.
 const old=this.portals[index];if(old&&[this.player,...this.boxes].some(b=>!b.held&&Math.abs(dot(b.x-old.x,b.y-old.y,old.n))<extent(b,old.n)-.5&&Math.abs(dot(b.x-old.x,b.y-old.y,{x:-old.n.y,y:old.n.x}))<R+extent(b,{x:-old.n.y,y:old.n.x}))){this.emit('invalid',{reason:'busy'});return{ok:false,reason:'busy'};}
 this.portals[index]=c.p;this.placements++;this.emit('placed',{index});return c;}
 jump(){this.jumpBuffer=.12;}
 grab(){if(this.held>=0){const b=this.boxes[this.held];const choices=[{x:this.player.x+this.face*34,y:this.player.y},{x:this.player.x,y:this.player.y-38}];const pos=choices.find(p=>!this.solids().some(r=>overlap({...b,...p},r)));if(!pos){this.emit('invalid',{reason:'drop'});return false;}Object.assign(b,pos,{held:false,vx:this.player.vx,vy:Math.min(0,this.player.vy)});this.held=-1;this.emit('drop');return true;}let index=this.boxes.findIndex(b=>Math.hypot(b.x-this.player.x,b.y-this.player.y)<65);if(index<0){this.emit('invalid',{reason:'near'});return false;}this.held=index;this.boxes[index].held=true;this.emit('grab');return true;}
 toss(power){
  if(this.held<0||!Number.isFinite(power)||power<0||power>1||this.won)return false;
  const box=this.boxes[this.held];
  if(!this.grab())return false; // Identical clearance checks to a short drop.
  box.vx+=this.face*(95+205*power);
  box.vy-=140+110*power;
  box.lock=null;box.ground=false;
  return true;
 }
 flight(power){
  if(this.held<0)return [];
  // Sample a separate world so the trail includes door exits, friction and collisions.
  const ghost=new World(this.level);
  if(!ghost.restore(this.snapshot()))return [];
  ghost.gateOpen=this.gateOpen;ghost.input={...this.input};
  ghost.coyote=this.coyote;ghost.jumpBuffer=this.jumpBuffer;
  const b=ghost.boxes[this.held],path=[];
  if(!ghost.toss(power))return [];
  for(let i=0;i<=200;i++){
   const rest=b.ground&&Math.abs(b.vx)<2;
   if(i%5===0||rest||ghost.won)path.push({x:b.x,y:b.y,rest});
   if(rest||ghost.won)break;
   ghost.step();
   if(ghost.events.at(-1)?.type==='boxReset')break;
  }
  return path;
 }
 solids(){return this.gateOpen||!this.level.gate?this.level.solids:[...this.level.solids,this.level.gate];}
 openAt(b,p){if(!this.portals[0]||!this.portals[1])return false;const t={x:-p.n.y,y:p.n.x};return Math.abs(dot(b.x-p.x,b.y-p.y,t))+extent(b,t)<=R+.1;}
 skip(b,r,index){return this.portals.some((p,i)=>p&&p.solid===index&&this.openAt(b,p)&&dot(b.x-p.x,b.y-p.y,p.n)>-extent(b,p.n)-4&&(b.lock===i||this.exitClear(b,this.portals[1-i])));}
 exitClear(b,p){if(!p)return false;const target={...b,x:p.x+p.n.x*(extent(b,p.n)+1),y:p.y+p.n.y*(extent(b,p.n)+1)};return !this.solids().some((r,i)=>i!==p.solid&&overlap(target,r))&&!this.boxes.some(c=>c!==b&&!c.held&&overlap(target,c));}
 transfer(b,ox,oy){for(let i=0;i<2;i++){const p=this.portals[i],q=this.portals[1-i];if(!p||!q||b.lock===i||!this.openAt(b,p)||!this.exitClear(b,q))continue;const d0=dot(ox-p.x,oy-p.y,p.n),d1=dot(b.x-p.x,b.y-p.y,p.n);if(d0>=0&&d1<0&&dot(b.vx,b.vy,p.n)<0){const t={x:-p.n.y,y:p.n.x},u={x:-q.n.y,y:q.n.x};const offset=dot(b.x-p.x,b.y-p.y,t),vn=dot(b.vx,b.vy,p.n),vt=dot(b.vx,b.vy,t);const overshoot=-d1;b.x=q.x-u.x*offset+q.n.x*overshoot;b.y=q.y-u.y*offset+q.n.y*overshoot;b.vx=-q.n.x*vn-u.x*vt;b.vy=-q.n.y*vn-u.y*vt;b.lock=1-i;b.ground=false;this.transfers++;this.emit('transfer',{box:b.box,speed:Math.hypot(b.vx,b.vy),from:i,to:1-i});return true;}}return false;}
 move(b,dt){const count=Math.max(1,Math.ceil(Math.max(Math.abs(b.vx),Math.abs(b.vy))*dt/3));const sub=dt/count;b.ground=false;for(let j=0;j<count;j++){const ox=b.x,oy=b.y;b.x+=b.vx*sub;b.y+=b.vy*sub;const warped=this.transfer(b,ox,oy);if(b.lock!==null){const q=this.portals[b.lock];if(!q||!this.openAt(b,q)||dot(b.x-q.x,b.y-q.y,q.n)>=extent(b,q.n)-.4)b.lock=null;}
 for(let k=0;k<this.solids().length;k++){const r=this.solids()[k];if(!overlap(b,r)||this.skip(b,r,k))continue;const px=(b.w+r.w)/2-Math.abs(b.x-r.x),py=(b.h+r.h)/2-Math.abs(b.y-r.y);if(px<py){const sign=b.x<r.x?-1:1;b.x=r.x+sign*(r.w+b.w)/2;b.vx=0;}else{const sign=b.y<r.y?-1:1;b.y=r.y+sign*(r.h+b.h)/2;if(sign<0)b.ground=true;b.vy=0;}}
 if(!b.box)for(const c of this.boxes){if(c.held||!overlap(b,c))continue;const px=(b.w+c.w)/2-Math.abs(b.x-c.x),py=(b.h+c.h)/2-Math.abs(b.y-c.y);if(py<px&&b.vy>=0&&b.y<c.y){b.y=c.y-(b.h+c.h)/2;b.vy=0;b.ground=true;}else{const sign=b.x<c.x?-1:1;c.vx=b.vx*.8;b.x=c.x+sign*(b.w+c.w)/2;b.vx*=.8;}}
 if(warped)break;}}
 step(){if(this.won)return;this.tick++;this.time+=DT;const p=this.player;this.coyote=p.ground?.09:Math.max(0,this.coyote-DT);this.jumpBuffer=Math.max(0,this.jumpBuffer-DT);if(this.jumpBuffer&&this.coyote){p.vy=-350;p.ground=false;this.coyote=0;this.jumpBuffer=0;this.emit('jump');}
 const dir=Number(this.input.right)-Number(this.input.left);if(dir){this.face=dir;const accel=p.ground?1900:240;const target=dir*180;if(p.ground||p.vx*dir<180)p.vx+=clamp(target-p.vx,-accel*DT,accel*DT);}else if(p.ground)p.vx*=.77;
 p.vy+=G*DT;this.move(p,DT);for(let i=0;i<this.boxes.length;i++){const b=this.boxes[i];if(b.held){b.x=p.x+this.face*25;b.y=p.y-15;b.vx=p.vx;b.vy=p.vy;}else{if(b.ground)b.vx*=.92;b.vy+=G*DT;this.move(b,DT);if(b.y>590){const initial=this.level.boxes[i];Object.assign(b,body(...initial,true));this.emit('boxReset');}}}
 this.plates=(this.level.plates||[]).map(a=>this.boxes.some(b=>!b.held&&Math.abs(b.x-a.x)<(a.w+b.w)/2&&Math.abs(b.y+b.h/2-a.y)<8)||Math.abs(p.x-a.x)<(a.w+p.w)/2&&Math.abs(p.y+p.h/2-a.y)<8);this.gateOpen=this.plates.length?this.plates.every(Boolean):true;
 if(p.y>565||(this.level.hazards||[]).some(h=>overlap(p,h))){this.deaths++;const keep={placements:this.placements,time:this.time,deaths:this.deaths};Object.assign(p,body(...this.level.start));if(this.held>=0){const b=this.boxes[this.held];Object.assign(b,body(...this.level.boxes[this.held],true));this.held=-1;}this.emit('fall');Object.assign(this,keep);}
 if(overlap(p,this.level.goal)&&this.gateOpen&&p.lock===null){this.won=true;this.emit('win');}if(this.tick%5===0){this.trace.push({x:p.x,y:p.y});if(this.trace.length>36)this.trace.shift();}}
 snapshot(){return{version:1,player:{...this.player},boxes:this.boxes.map(b=>({...b})),portals:JSON.parse(JSON.stringify(this.portals)),tick:this.tick,time:this.time,placements:this.placements,transfers:this.transfers,deaths:this.deaths,held:this.held,face:this.face};}
 restore(s){if(!s||s.version!==1||!s.player||!Array.isArray(s.boxes)||s.boxes.length!==this.boxes.length||!Array.isArray(s.portals)||s.portals.length!==2)return false;const valid=b=>b&&['x','y','vx','vy'].every(k=>Number.isFinite(b[k]))&&b.x>-60&&b.x<960&&b.y>-100&&b.y<570&&Math.abs(b.vx)<4000&&Math.abs(b.vy)<4000;if(!valid(s.player)||!s.boxes.every(valid))return false;for(const p of s.portals)if(p&&(!Number.isInteger(p.surface)||!this.surfaces()[p.surface]||!Number.isFinite(p.x)||!Number.isFinite(p.y)))return false;for(const key of ['tick','time','placements','transfers','deaths'])if(!Number.isFinite(s[key])||s[key]<0)return false;if(!Number.isInteger(s.held)||s.held< -1||s.held>=this.boxes.length)return false;
 if(![-1,1].includes(s.face)||![s.player,...s.boxes].every(b=>(b.lock===null||b.lock===0||b.lock===1)&&typeof b.ground==='boolean'&&typeof b.held==='boolean'))return false;
 if(s.boxes.some((b,i)=>b.held!==(s.held===i)))return false;
 for(const p of s.portals)if(p){const sf=this.surfaces()[p.surface],ta={x:-sf.n.y,y:sf.n.x};if(Math.abs(dot(p.x-sf.x,p.y-sf.y,sf.n))>.01||Math.abs(dot(p.x-sf.x,p.y-sf.y,ta))>sf.len/2-R+.01)return false;}
 Object.assign(this.player,s.player,{w:26,h:34,box:false});s.boxes.forEach((b,i)=>Object.assign(this.boxes[i],b,{w:28,h:28,box:true}));this.portals=s.portals.map(p=>p?{...p,n:{...this.surfaces()[p.surface].n},solid:this.surfaces()[p.surface].solid}:null);for(const key of ['tick','time','placements','transfers','deaths','held','face'])this[key]=s[key];return true;}
}
const api={World,DT,G,R,rect,body,overlap,extent};if(typeof module!=='undefined')module.exports=api;root.TwinEngine=api;
})(typeof window!=='undefined'?window:globalThis);





