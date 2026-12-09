/* Original deterministic world rules. No DOM, network or external dependencies. */
(function(root){'use strict';
const W=900,H=660,SAVE_VERSION=3;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y), clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ZONES=[
 {id:0,spawn:{x:440,y:540},obstacles:[{x:90,y:95,w:210,h:90},{x:610,y:95,w:200,h:90},{x:380,y:285,w:130,h:55}],spots:[{id:'fruitstall',x:200,y:220,r:55},{id:'flowerstall',x:700,y:220,r:55},{id:'basket',x:740,y:410,r:46},{id:'bellpost',x:350,y:430,r:36},{id:'picnic',x:170,y:470,r:57}],npcs:[{id:'otto',x:220,y:280,home:{x:220,y:280},color:'#c49372',look:1.4},{id:'mina',x:680,y:300,home:{x:680,y:300},color:'#97ae98',look:1.7}]},
 {id:1,spawn:{x:440,y:550},obstacles:[{x:360,y:140,w:180,h:115},{x:100,y:350,w:160,h:38},{x:645,y:390,w:150,h:48}],spots:[{id:'pond',x:450,y:295,r:50},{id:'scarecrow',x:160,y:180,r:45},{id:'teatable',x:710,y:255,r:50},{id:'sprinkler',x:460,y:440,r:46},{id:'bench',x:710,y:450,r:60}],npcs:[{id:'fern',x:260,y:280,home:{x:260,y:280},color:'#91a174',look:0.9},{id:'ivo',x:690,y:305,home:{x:690,y:305},color:'#b99b9c',look:2.3}]},
 {id:2,spawn:{x:440,y:550},obstacles:[{x:95,y:120,w:180,h:80},{x:620,y:110,w:185,h:100},{x:400,y:290,w:90,h:65}],spots:[{id:'wash',x:190,y:245,r:48},{id:'fountain',x:445,y:390,r:44},{id:'line',x:710,y:255,r:50},{id:'door',x:720,y:445,r:48},{id:'square',x:220,y:470,r:65}],npcs:[{id:'lulu',x:260,y:300,home:{x:260,y:300},color:'#93a6b4',look:1.5},{id:'pip',x:680,y:360,home:{x:680,y:360},color:'#c0ac75',look:2.5}]}
];
const ITEM_DEFS=[
 ['slipper',0,295,300,'otto'],['fruitSign',0,165,220,null],['flowerSign',0,665,220,null],['apple',0,255,220,'otto'],['bread',0,180,280,'otto'],['cabbage',0,320,390,'otto'],['bell',0,350,430,null],['flower',0,735,220,'mina'],
 ['hat',1,280,290,'fern'],['can',1,220,320,'fern'],['teapot',1,725,300,'ivo'],['crate',1,500,500,null],['umbrella',1,660,320,'ivo'],['gardenSlipper',1,305,335,'fern'],
 ['sock',2,320,250,'lulu'],['soap',2,230,300,'lulu'],['ribbon',2,670,250,'lulu'],['parcel',2,660,420,'pip'],['mailSign',2,720,445,null],['washSign',2,160,245,null]
];
function fresh(){return {version:SAVE_VERSION,zone:0,player:{x:440,y:540,angle:-1.57,held:null,path:[],target:null,safe:0},items:ITEM_DEFS.map(([id,zone,x,y,owner])=>({id,zone,x,y,owner,carrier:null,hidden:false,spot:null,wet:false,home:{zone,x,y}})),npcs:ZONES.flatMap(z=>z.npcs.map(n=>({...JSON.parse(JSON.stringify(n)),zone:z.id,mode:'idle',timer:1.5,held:null,path:[],target:null,notice:0,bubble:null,bubbleTime:0,interests:0}))),done:Array(18).fill(false),hints:Array(18).fill(0),flags:{},time:0,catches:0,started:false,finished:false};}
class World{
 constructor(saved){this.s=fresh();this.events=[];this.rings=[];this.footprints=[];this.noiseCooldown=0;this.taskDelay=0;if(saved)this.restore(saved);}
 item(id){return this.s.items.find(i=>i.id===id)} npc(id){return this.s.npcs.find(n=>n.id===id)} spot(id,zone=this.s.zone){return ZONES[zone].spots.find(p=>p.id===id)}
 emit(type,data={}){this.events.push({type,...data});if(this.events.length>100)this.events.shift()}
 validPoint(x,y,z,r=15){return x>=r+12&&x<=W-r-12&&y>=r+30&&y<=H-r-12&&!ZONES[z].obstacles.some(o=>x>o.x-r&&x<o.x+o.w+r&&y>o.y-r&&y<o.y+o.h+r)}
 los(a,b,z){const d=dist(a,b),steps=Math.ceil(d/10);for(let k=1;k<steps;k++){let f=k/steps;if(!this.validPoint(a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f,z,0))return false}return true}
 sees(n,o,range=165){if(dist(n,o)>range||!this.los(n,o,n.zone))return false;let a=Math.atan2(o.y-n.y,o.x-n.x)-n.look;a=Math.atan2(Math.sin(a),Math.cos(a));return Math.abs(a)<1.18||dist(n,o)<48}
 path(a,b,z){const cs=20,cols=45,rows=33;let gx=clamp(Math.round(b.x/cs),2,42),gy=clamp(Math.round(b.y/cs),3,31);if(!this.validPoint(gx*cs,gy*cs,z)){let found=null;for(let r=1;r<9&&!found;r++)for(let dx=-r;dx<=r&&!found;dx++)for(let dy=-r;dy<=r;dy++)if(this.validPoint((gx+dx)*cs,(gy+dy)*cs,z)){found={x:gx+dx,y:gy+dy};break}if(!found)return [];gx=found.x;gy=found.y}
 let sx=Math.round(a.x/cs),sy=Math.round(a.y/cs),near=null;for(let dx=-2;dx<=2;dx++)for(let dy=-2;dy<=2;dy++){const q={x:(sx+dx)*cs,y:(sy+dy)*cs};if(this.validPoint(q.x,q.y,z)&&this.losMargin(a,q,z)&&(!near||dist(a,q)<near.d))near={x:sx+dx,y:sy+dy,d:dist(a,q)}}if(!near)return [];sx=near.x;sy=near.y;const key=(x,y)=>y*cols+x,start=key(sx,sy),goal=key(gx,gy),open=[start],prev=new Map([[start,null]]);let idx=0;
 while(idx<open.length&&idx<1600){let p=open[idx++];if(p===goal)break;let x=p%cols,y=Math.floor(p/cols);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){let xx=x+dx,yy=y+dy,k=key(xx,yy);if(xx<1||xx>=cols-1||yy<2||yy>=rows-1||prev.has(k)||!this.validPoint(xx*cs,yy*cs,z))continue;prev.set(k,p);open.push(k)}}
 if(!prev.has(goal))return [];let route=[],k=goal;while(k!==start){route.push({x:(k%cols)*cs,y:Math.floor(k/cols)*cs});k=prev.get(k)}route.reverse();route.unshift({x:sx*cs,y:sy*cs});if(this.validPoint(b.x,b.y,z))route.push({x:b.x,y:b.y});let simplified=[];let from=a;while(route.length){let take=route.length-1;while(take>0&&!this.losMargin(from,route[take],z))take--;let point=route[take];simplified.push(point);from=point;route=route.slice(take+1)}return simplified;
 }
 losMargin(a,b,z){if(!this.validPoint(b.x,b.y,z))return false;return !ZONES[z].obstacles.some(o=>{let lo=0,hi=1;for(const [v,d,min,max]of [[a.x,b.x-a.x,o.x-15,o.x+o.w+15],[a.y,b.y-a.y,o.y-15,o.y+o.h+15]]){if(Math.abs(d)<1e-9){if(v<=min||v>=max)return false}else{let l=(min-v)/d,h=(max-v)/d;if(l>h)[l,h]=[h,l];lo=Math.max(lo,l);hi=Math.min(hi,h);if(lo>=hi)return false}}return hi>1e-8&&lo<1-1e-8})}

 walk(e,path,speed,dt,z){if(!path.length)return false;let remain=speed*dt;while(remain>0&&path.length){let q=path[0],d=dist(e,q);let angle=Math.atan2(q.y-e.y,q.x-e.x);if(d<.5){path.shift();continue}e.angle=angle;if('look'in e)e.look=angle;let move=Math.min(d,remain),x=e.x+Math.cos(angle)*move,y=e.y+Math.sin(angle)*move;if(this.validPoint(x,y,z)){e.x=x;e.y=y}else{path.length=0;return false}remain-=move;if(move>=d-.1)path.shift()}return true}
 go(x,y,itemId=null){const p=this.s.player;p.path=this.path(p,{x,y},this.s.zone);p.target=itemId;}
 manual(dx,dy,dt){const p=this.s.player;p.path=[];p.target=null;let mag=Math.hypot(dx,dy);if(mag<.1)return;const speed=p.held==='crate'?95:165;dx/=Math.max(1,mag);dy/=Math.max(1,mag);const x=p.x+dx*speed*dt,y=p.y+dy*speed*dt;if(this.validPoint(x,p.y,this.s.zone))p.x=x;if(this.validPoint(p.x,y,this.s.zone))p.y=y;p.angle=Math.atan2(dy,dx)}
 nearest(){return this.s.items.filter(i=>i.zone===this.s.zone&&!i.carrier&&dist(i,this.s.player)<62).sort((a,b)=>dist(a,this.s.player)-dist(b,this.s.player))[0]}
 action(){let p=this.s.player;if(p.held)return this.drop();let i=this.nearest();if(i)this.pick(i.id);else{const spot=ZONES[this.s.zone].spots.find(s=>dist(s,p)<65);if(spot?.id==='bellpost'||spot?.id==='square')this.noise();else this.emit('empty')}}
 pick(id){const p=this.s.player,i=this.item(id);if(!i||p.held||i.carrier||i.zone!==this.s.zone||dist(i,p)>64)return false;i.carrier='player';i.hidden=false;i.spot=null;p.held=id;p.target=null;this.emit('pick',{id});return true}
 drop(){const p=this.s.player,i=this.item(p.held);if(!i)return false;let q={x:p.x+Math.cos(p.angle)*30,y:p.y+Math.sin(p.angle)*30};if(!this.validPoint(q.x,q.y,this.s.zone,8))q={x:p.x,y:p.y};i.x=q.x;i.y=q.y;i.zone=this.s.zone;i.carrier=null;i.displacedAt=this.s.time;p.held=null;const spot=ZONES[this.s.zone].spots.filter(s=>dist(s,i)<s.r+15).sort((a,b)=>dist(a,i)-dist(b,i))[0];i.spot=spot?.id||null;i.hidden=spot?.id==='basket';if(spot){i.x=spot.x+(this.s.items.filter(j=>j!==i&&j.spot===spot.id&&j.zone===i.zone).length%3-1)*27;i.y=spot.y+4;if(i.id==='hat'&&spot.id==='scarecrow'){i.x=160;i.y=125}if(i.id==='hat'&&spot.id==='line'){i.x=710;i.y=239}}if(i.spot==='pond')i.wet=true;this.emit('drop',{id:i.id,spot:i.spot});this.check();return true}
 noise(){if(this.noiseCooldown>0)return false;const p=this.s.player,bell=this.item('bell'),loud=(p.held==='bell'||(bell.zone===this.s.zone&&dist(bell,p)<68));const range=loud?340:220;this.noiseCooldown=1.1;this.rings.push({x:p.x,y:p.y,range,t:0,loud});this.emit('noise',{loud});for(const n of this.s.npcs){if(n.zone!==this.s.zone||dist(n,p)>range||n.mode==='chase'||n.mode==='return')continue;n.mode='investigate';n.timer=5;n.target={x:p.x,y:p.y};n.path=this.path(n,n.target,n.zone);this.bubble(n,'listen');}if(this.s.zone===2&&dist(p,this.spot('square'))<90&&this.inSpot('bell','square')&&this.inSpot('flower','square')&&this.inSpot('ribbon','square')){this.s.flags.finale=true;this.finish(17);for(const n of this.s.npcs){this.releaseNPC(n);if(n.zone!==2){n.visitFrom=n.zone;n.zone=2;n.x=850;n.y=540;n.held&&this.releaseNPC(n)}n.mode='party';n.path=this.path(n,{x:220+Math.cos(this.s.npcs.indexOf(n)*Math.PI/3)*90,y:470+Math.sin(this.s.npcs.indexOf(n)*Math.PI/3)*65},2);n.timer=30;this.bubble(n,'party')}this.emit('finale')}
 return true}
 bubble(n,key){if(n.bubble===key&&n.bubbleTime>0)return;n.bubble=key;n.bubbleTime=2.5;}
 releaseNPC(n){if(n.held){let i=this.item(n.held);i.carrier=null;i.x=n.x;i.y=n.y;i.zone=n.zone;n.held=null}}
 finish(k){if(this.s.done[k])return;this.s.done[k]=true;this.emit('task',{id:k});if(this.s.done.every(Boolean)){this.s.finished=true;this.emit('complete')}}
 inSpot(id,spot){let i=this.item(id);return !i.carrier&&i.spot===spot}
 check(){const s=this.s;
 if(this.inSpot('slipper','basket'))this.finish(0);
 if(this.inSpot('fruitSign','flowerstall')&&this.inSpot('flowerSign','fruitstall'))this.finish(1);
 if(s.flags.appleDelivery)this.finish(2);
 if(dist(this.npc('otto'),this.npc('otto').home)>195&&this.npc('otto').zone===0)this.finish(3);
 if(this.inSpot('cabbage','bellpost')){this.finish(4);if(!s.flags.cabbageBell){s.flags.cabbageBell=true;this.rings.push({x:350,y:430,range:270,t:0,loud:true});for(let n of s.npcs.filter(n=>n.zone===0)){n.mode='investigate';n.target={x:350,y:430};n.path=this.path(n,n.target,0);n.timer=5;this.bubble(n,'listen')}}}
 if(this.inSpot('bread','picnic')&&this.inSpot('apple','picnic'))this.finish(5);
 if(this.inSpot('hat','scarecrow'))this.finish(6);
 if(this.item('gardenSlipper').wet)this.finish(7);
 if(s.flags.wetReturn)this.finish(8);
 if(s.flags.canTea)this.finish(9);
 if(this.inSpot('crate','sprinkler')){s.flags.sprinkler=true;this.finish(10)}else s.flags.sprinkler=false;
 if(s.flags.sprinkler&&s.npcs.filter(n=>n.zone===1).some(n=>dist(n,this.spot('sprinkler',1))<130)){this.finish(11);s.flags.umbrellaOpen=true}
 if(this.inSpot('sock','wash')){s.flags.pinkWash=true;this.finish(12)}
 if(this.inSpot('soap','fountain')){s.flags.bubbles=true;this.finish(13)}
 if(this.inSpot('flowerSign','door')&&s.flags.parcelFlowers)this.finish(14);
 if(this.inSpot('hat','line'))this.finish(15);
 if(this.inSpot('parcel','wash')&&s.flags.parcelWashed)this.finish(16);
 }
 tick(dt,input={x:0,y:0}){dt=clamp(dt,0,.05);let s=this.s,p=s.player;s.time+=dt;this.noiseCooldown=Math.max(0,this.noiseCooldown-dt);p.safe=Math.max(0,p.safe-dt);if(input.x||input.y)this.manual(input.x,input.y,dt);else this.walk(p,p.path,p.held==='crate'?95:165,dt,s.zone);
 if(p.target){let i=this.item(p.target);if(i&&dist(p,i)<53){this.pick(i.id);p.path=[]}else if(!p.path.length)p.target=null}
 for(const i of s.items){if(i.carrier==='player'){i.x=p.x+Math.cos(p.angle)*(i.id==='crate'?-25:18);i.y=p.y+Math.sin(p.angle)*(i.id==='crate'?-25:18);i.zone=s.zone}else if(i.carrier){let n=this.npc(i.carrier);if(n){i.x=n.x+12;i.y=n.y+4;i.zone=n.zone}}}
 for(const n of s.npcs){n.bubbleTime=Math.max(0,n.bubbleTime-dt);if(n.zone!==s.zone)continue;n.timer-=dt;const carried=this.item(p.held),stolen=carried&&carried.owner===n.id;
 if(n.mode!=='party'&&stolen&&p.safe===0&&this.sees(n,p,175)){n.notice=Math.min(1,n.notice+dt*1.5);if(n.notice>.9){if(n.held)this.releaseNPC(n);n.mode='chase';n.target={x:p.x,y:p.y};this.bubble(n,'chase')}}else n.notice=Math.max(0,n.notice-dt*.7);
 if(n.mode==='chase'){
  if(!stolen||p.safe>0){n.mode='search';n.timer=3;n.path=[];this.bubble(n,'search')}
  else{n.timer-=dt;if(n.timer<=0||!n.path.length){n.path=this.path(n,p,n.zone);n.timer=.35}this.walk(n,n.path,143,dt,n.zone);if(dist(n,p)<29){this.drop();n.notice=0;p.safe=4;s.catches++;p.path=[];p.target=null;let dest=ZONES[s.zone].spawn;p.x=dest.x;p.y=dest.y;n.mode='search';n.timer=1.5;this.emit('caught');this.bubble(n,'caught')}else if(dist(n,p)>265){n.mode='search';n.timer=4;n.path=[];this.bubble(n,'search')}}
  continue;
 }
 if(n.mode==='return'){
  this.walk(n,n.path,86,dt,n.zone);if(!n.path.length){let i=this.item(n.held);if(i){i.carrier=null;i.x=i.home.x;i.y=i.home.y;i.zone=n.zone;i.spot=null;if(i.wet){this.bubble(n,'wet');if(i.id==='gardenSlipper')s.flags.wetReturn=true}else this.bubble(n,'found');n.held=null}n.mode='idle';n.timer=2}continue;
 }
 if(n.mode==='deliver'){
  this.walk(n,n.path,84,dt,n.zone);if(!n.path.length){let i=this.item(n.held);if(i){i.carrier=null;i.x=740;i.y=410;i.spot='basket';i.hidden=true;n.held=null;s.flags.appleDelivery=true;this.bubble(n,'apple')}n.mode='idle';n.timer=3}continue;
 }
 if(n.mode==='party'){this.walk(n,n.path,100,dt,n.zone);if(n.timer<0){if(n.visitFrom!==undefined){n.zone=n.visitFrom;delete n.visitFrom;n.x=n.home.x;n.y=n.home.y}n.mode='idle';n.timer=2}continue}
 if(n.mode==='inspect'){
  this.walk(n,n.path,87,dt,n.zone);const i=this.item(n.target?.id);if(!i||i.carrier||i.hidden){n.mode='search';n.timer=2;continue}if(dist(n,i)<30){if(i.owner===n.id){i.carrier=n.id;i.spot=null;n.held=i.id;n.mode='return';n.path=this.path(n,i.home,n.zone)}else this.react(n,i); }continue;
 }
 if(n.mode==='investigate'||n.mode==='search'){this.walk(n,n.path,98,dt,n.zone);if(!n.path.length)n.look+=dt*.8;if(n.timer<=0){n.mode='idle';n.timer=1.5;n.path=this.path(n,n.home,n.zone)} }
 else {this.walk(n,n.path,65,dt,n.zone);if(n.timer<=0){n.timer=4;n.look+=1.1;const missing=s.items.find(i=>i.owner===n.id&&i.spot!=='picnic'&&(i.carrier||i.zone!==n.zone||dist(i,i.home)>70));if(missing&&dist(n,n.home)<100&&!n.missingChecked){n.missingChecked=true;n.mode='search';n.timer=5;n.path=this.path(n,{x:n.home.x+90,y:n.home.y+70},n.zone);this.bubble(n,'search')}else if(dist(n,n.home)>70)n.path=this.path(n,n.home,n.zone);else n.missingChecked=false}}
 if(n.mode==='idle'||n.mode==='search'||(n.mode==='investigate'&&!n.path.length)){
 const candidates=s.items.filter(i=>i.zone===n.zone&&!i.carrier&&!i.hidden&&((i.owner===n.id&&i.spot!=='picnic'&&s.time-(i.displacedAt??-10)>2.5&&!(i.id==='apple'&&i.spot==='flowerstall'&&this.inSpot('fruitSign','flowerstall'))&&dist(i,i.home)>55)||(this.interested(n,i)))&&this.sees(n,i,220));candidates.sort((a,b)=>dist(n,a)-dist(n,b));if(candidates[0]){n.target={id:candidates[0].id};n.mode='inspect';n.path=this.path(n,candidates[0],n.zone);this.bubble(n,'search')}
 }
 }
 for(let ring of this.rings)ring.t+=dt;this.rings=this.rings.filter(r=>r.t<1);this.taskDelay-=dt;if(this.taskDelay<=0){this.check();this.taskDelay=.2}
 }
 interested(n,i){return (n.id==='mina'&&i.id==='apple'&&i.spot==='flowerstall')||(n.id==='ivo'&&i.id==='can'&&i.spot==='teatable'&&!this.s.flags.canTea)||(n.id==='pip'&&i.id==='flowerSign'&&i.spot==='door'&&!this.s.flags.parcelFlowers)||(n.id==='lulu'&&i.id==='parcel'&&i.spot==='wash'&&!this.s.flags.parcelWashed)}
 react(n,i){let s=this.s;if(n.id==='mina'&&i.id==='apple'){i.carrier=n.id;i.spot=null;n.held=i.id;n.mode='deliver';n.path=this.path(n,{x:740,y:410},n.zone);this.bubble(n,'apple');return}
 if(n.id==='ivo'&&i.id==='can'){s.flags.canTea=true;this.bubble(n,'tea')}
 if(n.id==='pip'&&i.id==='flowerSign'){s.flags.parcelFlowers=true;this.bubble(n,'flowers')}
 if(n.id==='lulu'&&i.id==='parcel'){s.flags.parcelWashed=true;i.wet=true;this.bubble(n,'parcel')}
 n.mode='idle';n.timer=4;
 }
 travel(z){if(!Number.isInteger(z)||z<0||z>2||z===this.s.zone)return;this.s.zone=z;const p=this.s.player;Object.assign(p,ZONES[z].spawn,{path:[],target:null,safe:2});if(p.held)this.item(p.held).zone=z;this.emit('travel',{zone:z})}
 resetZone(){let z=this.s.zone;for(const n of this.s.npcs)this.releaseNPC(n);for(const i of this.s.items){if(i.home.zone===z||i.zone===z){if(this.s.player.held===i.id)this.s.player.held=null;Object.assign(i,{zone:i.home.zone,x:i.home.x,y:i.home.y,carrier:null,hidden:false,spot:null})}}for(let n of this.s.npcs){if(n.visitFrom!==undefined){n.zone=n.visitFrom;delete n.visitFrom;n.x=n.home.x;n.y=n.home.y}n.held=null;n.mode='idle';n.path=[];n.target=null;n.notice=0;n.timer=2;if(n.zone===z){n.x=n.home.x;n.y=n.home.y}}Object.assign(this.s.player,ZONES[z].spawn,{path:[],target:null,safe:3});this.s.flags.sprinkler=false;this.emit('reset')}
 serialize(){return JSON.stringify(this.s)}
 restore(raw){try{const a=typeof raw==='string'?JSON.parse(raw):raw;if(!a||a.version!==SAVE_VERSION||!Array.isArray(a.items)||a.items.length!==ITEM_DEFS.length||!Array.isArray(a.npcs)||a.npcs.length!==6||!Array.isArray(a.done)||a.done.length!==18||!a.player||!Number.isInteger(a.zone)||a.zone<0||a.zone>2)throw Error('schema');let base=fresh();const validXY=o=>o&&Number.isFinite(o.x)&&Number.isFinite(o.y)&&o.x>=0&&o.x<=W&&o.y>=0&&o.y<=H;
 if(!Number.isFinite(a.time)||a.time<0||!Number.isInteger(a.catches)||a.catches<0||typeof a.started!=='boolean'||typeof a.finished!=='boolean'||!a.done.every(v=>typeof v==='boolean')||!Number.isFinite(a.player.angle)||!Number.isFinite(a.player.safe)||!validXY(a.player)||!this.validPoint(a.player.x,a.player.y,a.zone)||!a.items.every((i,k)=>i.id===base.items[k].id&&validXY(i)&&Number.isInteger(i.zone)&&i.zone>=0&&i.zone<=2&&(!i.carrier||i.carrier==='player'||base.npcs.some(n=>n.id===i.carrier)))||!a.npcs.every((n,k)=>n.id===base.npcs[k].id&&validXY(n)&&Number.isInteger(n.zone)&&n.zone>=0&&n.zone<3&&Number.isFinite(n.look)&&Number.isFinite(n.timer)&&Number.isFinite(n.notice)&&['idle','search','chase','inspect','return','deliver','investigate','party'].includes(n.mode)&&Array.isArray(n.path)&&n.path.every(validXY)))throw Error('objects');
 const carriers=a.items.filter(i=>i.carrier);if(new Set(carriers.map(i=>i.carrier)).size!==carriers.length||carriers.some(i=>i.carrier==='player'?a.player.held!==i.id:a.npcs.find(n=>n.id===i.carrier)?.held!==i.id))throw Error('ownership');
 if(a.npcs.some(n=>n.held&&!a.items.some(i=>i.id===n.held&&i.carrier===n.id)))throw Error('npc-held');
 if(a.player.held&&!a.items.some(i=>i.id===a.player.held&&i.carrier==='player'))throw Error('held');
 this.s={...base,...a,done:a.done.map(Boolean),hints:base.hints.map((_,k)=>clamp(Number(a.hints?.[k])||0,0,2)),flags:a.flags&&typeof a.flags==='object'?a.flags:{}};this.s.player.path=[];this.s.player.target=null;for(const [k,i] of this.s.items.entries()){i.home=base.items[k].home;i.owner=base.items[k].owner}for(const [k,n] of this.s.npcs.entries()){n.home=base.npcs[k].home;if(!Array.isArray(n.path))n.path=[]}return true;
 }catch(error){this.s=fresh();this.emit('corrupt',{reason:error.message});return false}}
}
root.RaccoonEngine={World,ZONES,ITEM_DEFS,W,H,dist};if(typeof module!=='undefined')module.exports=root.RaccoonEngine;
})(typeof window!=='undefined'?window:globalThis);
