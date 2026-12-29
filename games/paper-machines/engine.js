/* Paper Machines — original game model. Matter.js is vendored under MIT. */
(function(root){'use strict';
const M=typeof Matter!=='undefined'?Matter:require('./vendor/matter.min.js');
const {Bodies,Body,Composite,Constraint,Engine,Vertices}=M;
const kinds=['beam','motor','wheel','ballast','spring','rope'];
const linkTypes=['spring','rope'];
const copy=o=>JSON.parse(JSON.stringify(o));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const levelData=[
 {budget:32,goal:1200,points:[[0,470],[610,470],[640,458],[680,470],[1500,470]]},
 {budget:36,goal:1350,points:[[0,470],[600,470],[630,451],[720,451],[750,470],[850,470],[890,442],[950,442],[990,470],[1600,470]]},
 {budget:40,goal:1250,cargo:true,points:[[0,470],[1550,470]]},
 {budget:42,goal:1350,points:[[0,470],[520,470],[980,365],[1600,365]]},
 {budget:42,goal:1280,points:[[0,470],[680,470],null,[775,470],[1550,470]]},
 {budget:42,goal:1340,points:[[0,470],[1600,470]],blocks:[[760,450],[760,410],[802,450]]},
 {budget:35,goal:1320,points:[[0,470],[1600,470]],roof:[680,1060,401]},
 {budget:48,goal:1390,cargo:true,points:[[0,470],[530,470],[880,420],[1000,420],[1250,470],[1650,470]]},
 {budget:48,goal:1400,points:[[0,470],[540,470],[655,446],null,[945,446],[1060,470],[1650,470]],bridge:[800,455,290]},
 {budget:50,goal:1440,points:[[0,470],[490,470],[720,410],null,[865,470],[1700,470]]},
 {budget:50,goal:1460,points:[[0,470],[540,470],[580,446],[620,446],[660,470],[730,470],[775,432],[825,432],[870,470],[970,470],[1010,452],[1060,452],[1110,470],[1740,470]]},
 {budget:52,goal:1500,cargo:true,points:[[0,470],[540,470],[800,420],[940,420],[1190,470],[1800,470]],blocks:[[1260,450],[1302,450]]},
 {budget:100,goal:1900,sandbox:true,points:[[0,470],[650,470],[800,425],[950,470],[1100,470],null,[1200,470],[2200,470]],blocks:[[1520,450],[1520,410],[1562,450]]},
 // Independent component trials follow the original twelve courses and the sandbox.
 {budget:25,goal:1180,lab:'rope',bay:[960,1142],points:[[0,470],[480,470],[640,450],[730,450],[890,470],[1570,470]]},
 {budget:28,goal:1230,lab:'spring',gates:[[625,306,26],[915,315,26]],points:[[0,470],[510,470],[625,445],[720,470],[845,470],[915,452],[1020,470],[1560,470]]},
 {budget:19,goal:1240,lab:'ballast',plate:[674,796],points:[[0,470],[515,470],[615,470],[845,470],[950,445],[1070,470],[1600,470]]}
];
function cab(){return{id:1,type:'cab',x:220,y:384,a:0,len:120};}
function example(type='rover'){
 const p=[cab(),{id:2,type:'motor',x:160,y:404,a:0,r:32},{id:3,type:'motor',x:280,y:404,a:0,r:32}];
 if(type==='carrier')p.push({id:4,type:'beam',x:160,y:334,a:Math.PI/2,len:60},{id:5,type:'beam',x:280,y:334,a:Math.PI/2,len:60});
 if(type==='long'){
  p.splice(1);p.push({id:2,type:'beam',x:100,y:404,a:0,len:120},{id:3,type:'beam',x:340,y:404,a:0,len:120},
   {id:4,type:'beam',x:130,y:384,a:Math.atan2(-40,180),len:Math.hypot(180,40)},
   {id:5,type:'beam',x:310,y:384,a:Math.atan2(40,180),len:Math.hypot(180,40)},
   {id:6,type:'motor',x:40,y:404,a:0,r:40},{id:7,type:'motor',x:400,y:404,a:0,r:40},
   {id:8,type:'wheel',x:160,y:404,a:0,r:40},{id:9,type:'wheel',x:280,y:404,a:0,r:40});
 }
 return p;
}
function sockets(p){
 let points=p.type==='cab'?[[-60,20],[60,20],[-60,-20],[0,-20],[60,-20],[0,20]]:p.type==='beam'?[[-p.len/2,0],[p.len/2,0],[0,0]]:[[0,0]];
 const c=Math.cos(p.a||0),s=Math.sin(p.a||0);
 return points.map(([x,y])=>({x:p.x+x*c-y*s,y:p.y+x*s+y*c}));
}
function cost(p){return p.type==='cab'?0:p.type==='beam'?Math.ceil(p.len/80)+1:p.type==='motor'?6:p.type==='wheel'?3:p.type==='ballast'?3:p.type==='spring'?4:2;}
function anchors(parts){return parts.filter(p=>!linkTypes.includes(p.type)).flatMap(p=>sockets(p).map((v,i)=>({...v,id:p.id,index:i})));}
function connections(parts){
 let a=anchors(parts),out=[];
 for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++)if(a[i].id!==a[j].id&&dist(a[i],a[j])<4)out.push({a:a[i],b:a[j]});
 return out;
}
function graph(parts){const conn=connections(parts),seen=new Set([1]);let pairs=conn.map(c=>[c.a.id,c.b.id]);
 for(const p of parts.filter(p=>linkTypes.includes(p.type)))pairs.push([p.aid,p.bid]);
 for(let i=0;i<parts.length;i++)for(const [a,b]of pairs)if(seen.has(a)||seen.has(b)){seen.add(a);seen.add(b);}
 return {conn,seen,loose:parts.filter(p=>!linkTypes.includes(p.type)&&!seen.has(p.id)).length};
}
function validParts(raw){
 if(!Array.isArray(raw)||raw.length<1||raw.length>70)return null;let ids=new Set();
 for(const p of raw){if(!p||!Number.isInteger(p.id)||ids.has(p.id)||!['cab',...kinds].includes(p.type))return null;ids.add(p.id);
 if(linkTypes.includes(p.type)){if(!Number.isInteger(p.aid)||!Number.isInteger(p.bid)||!p.pa||!p.pb||![p.pa.x,p.pa.y,p.pb.x,p.pb.y].every(Number.isFinite))return null;}
 else if(![p.x,p.y,p.a||0].every(Number.isFinite)||p.x<20||p.x>520||p.y<120||p.y>445||Math.abs(p.a||0)>1000)return null;
 if(p.type==='beam'&&(!Number.isFinite(p.len)||p.len<20||p.len>300))return null;
 if(['motor','wheel'].includes(p.type)&&![24,32,40].includes(p.r))return null;
 }
 if(raw.filter(p=>p.type==='cab').length!==1||raw.find(p=>p.type==='cab').id!==1)return null;
 for(const p of raw.filter(p=>linkTypes.includes(p.type)))if(p.aid===p.bid||!ids.has(p.aid)||!ids.has(p.bid)||!raw.some(b=>b.id===p.aid&&!linkTypes.includes(b.type))||!raw.some(b=>b.id===p.bid&&!linkTypes.includes(b.type)))return null;
 return copy(raw);
}
// Validate a real load path. An ornamental cable between two already joined
// pieces cannot tow a wheel or support a suspended mass.
function instrument(parts,lab){
 if(!lab)return null;
 const frame=graph(parts.filter(p=>!linkTypes.includes(p.type)));
 for(const p of parts){
  if(lab==='ballast'){
   if(p.type==='ballast'&&frame.seen.has(p.id))return p;
   continue;
  }
  if(p.type!==(lab==='rope'?'wheel':'ballast'))continue;
  if(frame.conn.some(c=>c.a.id===p.id||c.b.id===p.id))continue;
  const links=parts.filter(l=>l.aid===p.id||l.bid===p.id);
  if(!links.length||links.some(l=>l.type!==lab))continue;
  const anchors=new Set();
  for(const l of links){
   const id=l.aid===p.id?l.bid:l.aid,point=l.aid===p.id?l.pb:l.pa;
   if(frame.seen.has(id))anchors.add(id+':'+point.x+':'+point.y);
  }
  if(anchors.size>=(lab==='rope'?1:2))return p;
 }
 return null;
}
class Simulation{
 constructor(parts,index){
 this.parts=copy(parts);this.level=levelData[index];this.engine=Engine.create({positionIterations:10,velocityIterations:8,constraintIterations:6});this.engine.gravity.y=1;
 this.bodies=new Map();this.terrain=[];this.joints=[];this.links=[];this.blocks=[];this.t=0;this.broken=0;this.status='run';this.goalHold=0;this.drive=0;this.power=.7;this.brake=false;this.invalid=false;
 const add=b=>{Composite.add(this.engine.world,b);return b;};
 const group=Body.nextGroup(true);
 for(const p of parts.filter(p=>!linkTypes.includes(p.type))){
 let opts={angle:p.a||0,friction:.7,frictionStatic:1.2,restitution:0,frictionAir:.005,collisionFilter:{group},label:p.type,slop:.03},b;
 if(p.type==='cab'){b=Bodies.rectangle(p.x,p.y,120,36,{...opts,chamfer:{radius:5}});Body.setMass(b,3.8);}
 if(p.type==='beam'){b=Bodies.rectangle(p.x,p.y,p.len+10,14,{...opts,chamfer:{radius:3}});Body.setMass(b,p.len*.012);}
 if(p.type==='ballast'){b=Bodies.rectangle(p.x,p.y,34,34,{...opts,chamfer:{radius:3}});Body.setMass(b,7);}
 if(['motor','wheel'].includes(p.type)){b=Bodies.circle(p.x,p.y,p.r,{...opts,friction:1.1,frictionStatic:2,frictionAir:.001});Body.setMass(b,p.r*.04);}
 b.gameId=p.id;b.design=p;this.bodies.set(p.id,add(b));
 }
 this.cab=this.bodies.get(1);
 if(this.level.lab){
  const part=instrument(parts,this.level.lab);
  this.sensor={id:part?.id,passed:0,hold:0,ready:false};
 }
 const local=(b,p)=>({x:p.x-b.position.x,y:p.y-b.position.y});
 for(const c of connections(parts)){
 const a=this.bodies.get(c.a.id),b=this.bodies.get(c.b.id),pt={x:(c.a.x+c.b.x)/2,y:(c.a.y+c.b.y)/2};
 const joint=Constraint.create({bodyA:a,bodyB:b,pointA:local(a,pt),pointB:local(b,pt),length:0,stiffness:.92,damping:.12});joint.strain=0;this.joints.push(joint);add(joint);
 // A ballast clamps to its mounting socket; all other joints rotate freely.
 if(a.label==='ballast'||b.label==='ballast'){const pt2={x:pt.x+12,y:pt.y};const j=Constraint.create({bodyA:a,bodyB:b,pointA:local(a,pt2),pointB:local(b,pt2),length:0,stiffness:.9});this.joints.push(j);add(j);}
 }
 for(const p of parts.filter(p=>linkTypes.includes(p.type))){const a=this.bodies.get(p.aid),b=this.bodies.get(p.bid);if(!a||!b)continue;const j=Constraint.create({bodyA:a,bodyB:b,pointA:copy(p.pa),pointB:copy(p.pb),length:dist({x:a.position.x+p.pa.x,y:a.position.y+p.pa.y},{x:b.position.x+p.pb.x,y:b.position.y+p.pb.y}),stiffness:p.type==='spring'?.045:.7,damping:p.type==='spring'?.12:.03});j.kind=p.type;j.rest=j.length;this.links.push(j);add(j);}
 let prev=null;
 for(const v of this.level.points){if(!v){prev=null;continue;}if(prev){const [x1,y1]=prev,[x2,y2]=v;const vs=[{x:x1,y:y1},{x:x2,y:y2},{x:x2,y:y2+350},{x:x1,y:y1+350}];const cen=Vertices.centre(vs);const b=Bodies.fromVertices(cen.x,cen.y,[vs],{isStatic:true,friction:1,frictionStatic:2,label:'ground'},false);this.terrain.push(add(b));}prev=v;}
 add(Bodies.rectangle(-25,350,50,1000,{isStatic:true}));
 if(this.level.roof){const [x1,x2,y]=this.level.roof;const b=Bodies.rectangle((x1+x2)/2,y-40,x2-x1,80,{isStatic:true,label:'roof'});this.terrain.push(add(b));}
 if(this.level.bridge){const[x,y,w]=this.level.bridge,b=add(Bodies.rectangle(x,y,w,18,{density:.003,friction:1,label:'bridge'}));this.bridge=b;this.terrain.push(b);add(Constraint.create({bodyA:b,pointA:{x:0,y:0},pointB:{x,y},length:0,stiffness:1}));}
 for(const [x,y]of this.level.blocks||[]){const b=add(Bodies.rectangle(x,y,38,38,{friction:.3,density:.0008,chamfer:{radius:2},label:'crate'}));this.blocks.push(b);}
 if(this.level.cargo){this.cargo=add(Bodies.rectangle(220,339,32,32,{density:.003,friction:.7,frictionStatic:1,frictionAir:.003,chamfer:{radius:2},label:'cargo'}));}
 }
 // Sample the actual part in world space at the same 120 Hz as the engine.
 trial(dt){
  const sensor=this.sensor,part=this.bodies.get(sensor.id);
  if(!part||this.broken){this.status='assembly'+levelData.indexOf(this.level);return;}
  const {x,y}=part.position,{bay,gates,plate}=this.level;
  if(bay){
   sensor.ready=x>=bay[0]&&x<=bay[1]&&y<470&&part.speed<2;
  }else if(gates){
   const gate=gates[sensor.passed];
   if(gate&&x>=gate[0]){
    if(Math.abs(y-gate[1])>gate[2]){this.status=y<gate[1]?'tooHigh':'tooLow';return;}
    sensor.passed++;
   }
   sensor.ready=sensor.passed===gates.length;
  }else if(!sensor.ready){
   const stopped=x>=plate[0]&&x<=plate[1]&&this.brake&&part.speed<1&&this.cab.speed<1;
   sensor.hold=stopped?sensor.hold+dt/1000:0;
   if(sensor.hold>=.6)sensor.ready=true;
  }
 }
 step(dt=1000/120){
 if(this.status!=='run')return;const ratio=dt/(1000/60);
 for(const b of this.bodies.values())if(b.label==='motor'){
 const target=this.brake?0:this.drive*this.power*.19;const torque=clamp((target-b.angularVelocity)*.52,-.085,.085);
 if(this.drive||this.brake)b.torque+=torque;
 // Equal and opposite torque acts on the first attached frame.
 const joint=this.joints.find(j=>!j.broken&&(j.bodyA===b||j.bodyB===b));if(joint&&(this.drive||this.brake)){const mount=joint.bodyA===b?joint.bodyB:joint.bodyA;mount.torque-=torque;}
 }
 for(const l of this.links)if(l.kind==='rope'){const d=Constraint.currentLength(l);l.stiffness=d>l.rest?.75:0;}
 // A damped torsion spring in the ruler hinge returns the empty bridge to level.
 // This removes start-delay sensitivity while the vehicle still tilts it by weight.
 if(this.bridge)this.bridge.torque-=this.bridge.angle*5+this.bridge.angularVelocity*60;
 Engine.update(this.engine,dt);this.t+=dt/1000;
 for(const j of this.joints){if(j.broken)continue;const d=Constraint.currentLength(j);j.strain=(j.strain||0)+(d>17?ratio:-ratio*2);j.strain=Math.max(0,j.strain);if(j.strain>8){j.broken=true;this.broken++;Composite.remove(this.engine.world,j);}}
 for(const b of Composite.allBodies(this.engine.world)){
 if(!Number.isFinite(b.position.x)||!Number.isFinite(b.position.y)||b.speed>65||Math.abs(b.angularVelocity)>3){this.invalid=true;this.status='unstable';return;}
 }
 if(this.cab.position.y>760||this.cab.position.x>2400||this.cab.position.x<-50){this.status='fallen';return;}
 if(this.cargo&&this.cargo.position.y>730){this.status='cargoLost';return;}
 if(this.sensor){this.trial(dt);if(this.status!=='run')return;}
 if(!this.level.sandbox){const c=this.cab.position;let done=c.x>=this.level.goal&&c.x<this.level.goal+250&&c.y<550&&Math.abs(Math.atan2(Math.sin(this.cab.angle),Math.cos(this.cab.angle)))<1.2&&this.cab.speed<3;
 if(this.sensor)done=done&&this.sensor.ready;
 if(this.cargo)done=done&&this.cargo.position.x>this.level.goal-35&&this.cargo.position.x<this.level.goal+250&&this.cargo.position.y<530;
 this.goalHold=done?this.goalHold+dt/1000:0;if(this.goalHold>.6)this.status='win';}
 }
 snapshot(){return{...(this.sensor?{sensor:copy(this.sensor)}:{}),t:this.t,status:this.status,x:this.cab.position.x,y:this.cab.position.y,angle:this.cab.angle,broken:this.broken,cargo:this.cargo?copy(this.cargo.position):null,bodies:[...this.bodies.values()].map(b=>({id:b.gameId,x:b.position.x,y:b.position.y,a:b.angle,v:b.speed}))};}
}
const missions=[
 ['solo'],['cost',9],['time',8],['solo'],['time',8],['cost',18],
 ['solo'],['cost',9],['time',8],['clean'],['cost',9],['time',21]
];
function medal(level,parts,run){
 if(run.status!=='win'||!missions[level])return false;
 const [kind,target]=missions[level];
 if(kind==='time')return run.t<=target;
 if(kind==='cost')return parts.reduce((sum,p)=>sum+cost(p),0)<=target;
 if(kind==='clean')return run.broken===0;
 return parts.filter(p=>p.type==='motor').length===1;
}
const api={instrument,missions,medal,kinds,linkTypes,levels:levelData,cab,example,sockets,cost,anchors,connections,graph,validParts,Simulation,copy,dist,clamp};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.PaperMachine=api;
})(typeof window!=='undefined'?window:globalThis);
