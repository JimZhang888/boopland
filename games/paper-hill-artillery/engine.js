/* Paper Hill Artillery — deterministic 60 Hz rules. No DOM, timers or I/O. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.PaperHill=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const W=960,H=520,WATER=488,DT=1/60,VERSION=1;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const WEAPONS=[
 {id:'pod',radius:35,damage:43,kick:93,gravity:145,wind:9,speed:1,ammo:-1},
 {id:'nut',radius:53,damage:56,kick:110,gravity:185,wind:6,speed:.86,ammo:4,fuse:2.7},
 {id:'drill',radius:30,damage:31,kick:55,gravity:100,wind:3,speed:1.1,ammo:3,depth:76},
 {id:'gust',radius:65,damage:13,kick:215,gravity:130,wind:12,speed:1,ammo:3},
 {id:'kite',radius:0,damage:0,kick:0,gravity:220,wind:0,speed:.65,ammo:2}
];
// Shape, squad size, wind ceiling, ammunition and tactical intent are authored.
const MISSIONS=[
 {shape:0,team:1,enemy:1,wind:1,seed:1041,ai:0,enemyHP:80,par:5},
 {shape:1,team:1,enemy:1,wind:3,seed:2047,ai:0,enemyHP:90,par:6},
 {shape:2,team:2,enemy:2,wind:2,seed:3083,ai:0,par:10},
 {shape:3,team:2,enemy:2,wind:3,seed:4099,ai:1,par:10},
 {shape:4,team:2,enemy:2,wind:4,seed:5113,ai:1,par:10},
 {shape:5,team:2,enemy:2,wind:3,seed:6163,ai:1,par:11},
 {shape:6,team:2,enemy:2,wind:4,seed:7103,ai:1,par:11},
 {shape:7,team:2,enemy:2,wind:2,seed:8111,ai:1,par:12},
 {shape:8,team:2,enemy:3,wind:3,seed:9127,ai:1,par:14},
 {shape:9,team:3,enemy:3,wind:4,seed:10133,ai:1,par:14},
 {shape:10,team:2,enemy:3,wind:5,seed:11149,ai:2,par:15},
 {shape:11,team:3,enemy:3,wind:4,seed:12157,ai:2,par:16}
];
function random(s){let x=s.rng|0;x^=x<<13;x^=x>>>17;x^=x<<5;s.rng=x>>>0;return s.rng/4294967296;}
function solid(s,x,y){x=Math.floor(x);y=Math.floor(y);return x>=0&&x<W&&y>=0&&y<H&&s.terrain[y*W+x]===1;}
function erase(s,x,y,r){let changed=0;for(let yy=Math.max(0,Math.floor(y-r));yy<=Math.min(H-1,Math.ceil(y+r));yy++)for(let xx=Math.max(0,Math.floor(x-r));xx<=Math.min(W-1,Math.ceil(x+r));xx++)if((xx-x)**2+(yy-y)**2<=r*r&&s.terrain[yy*W+xx]){s.terrain[yy*W+xx]=0;changed++;}if(changed)s.revision++;return changed;}
function terrain(shape,seed){const a=new Uint8Array(W*H);for(let x=0;x<W;x++){
 let top=351-43*Math.sin(x/126)-26*Math.sin(x/61+shape*.7);
 if(shape===0)top=362-26*Math.sin(x/154);
 if(shape===1)top=367-28*Math.sin(x/108)-112*Math.exp(-(((x-475)/90)**2));
 if(shape===2)top=350-80*Math.exp(-(((x-270)/90)**2))-70*Math.exp(-(((x-690)/80)**2));
 if(shape===3)top=390-150*Math.exp(-(((x-480)/75)**2))-35*Math.sin(x/95);
 if(shape===4)top=335-40*Math.sin(x/170);
 if(shape===5)top=380-130*Math.exp(-(((x-670)/140)**2))-40*Math.sin(x/90);
 if(shape===6)top=325-60*Math.sin(x/83);
 if(shape===7)top=365-105*Math.exp(-(((x-300)/75)**2))-110*Math.exp(-(((x-655)/85)**2));
 if(shape===8)top=360-55*Math.sin(x/64);
 if(shape===9)top=320-65*Math.sin(x/93);
 if(shape===10)top=360-110*Math.exp(-(((x-700)/110)**2))-25*Math.sin(x/40);
 if(shape===11)top=350-85*Math.sin(x/120)-20*Math.sin(x/33);
 const island=([4,6,8,9,11].includes(shape)&&((x>425&&x<490)||(shape===9&&x>660&&x<700)))||x<25||x>935;
 if(!island)for(let y=Math.round(top);y<H;y++)a[y*W+x]=1;
 // A thin, destructible paper bridge; detached terrain remains suspended paper.
 if(shape===4&&x>=410&&x<=510)for(let y=355;y<365;y++)a[y*W+x]=1;
 }
 return a;
}
function surface(s,x){for(let y=20;y<WATER;y++)if(solid(s,x,y))return y;return WATER+20;}
function create(options={}){
 const mission=clamp(Math.trunc(options.mission||0),0,11),m=MISSIONS[mission],mode=['campaign','quick','range','duel'].includes(options.mode)?options.mode:'campaign';
 const seed=(options.seed>>>0)||m.seed,shape=options.shape==null?m.shape:clamp(options.shape|0,0,11);
 const s={version:VERSION,mode,mission,shape,seed,rng:seed,terrain:terrain(shape,seed),revision:1,tick:0,turn:1,team:0,active:0,next:[0,0],phase:'aim',wind:0,windMax:mode==='range'?0:m.wind,move:84,weapon:0,angle:45,power:62,projectile:null,settle:0,result:null,units:[],ammo:[[ -1,4,3,3,2],[-1,4,3,3,2]],events:[],lastShot:null,stats:{shots:0,hits:0,damage:0,falls:0,turns:0},ai:clamp(options.ai==null?m.ai:options.ai|0,0,2),aiWait:0,tide:0};
 const duel=mode==='duel',pairs=mode==='quick'||duel;
 const count=pairs?2:m.team,enemy=mode==='range'?3:pairs?2:m.enemy;
 if(duel){
   // Mirror the left bank including any break in the bridge, so both
   // players start with the same cover and the same route to the centre.
   for(let y=0;y<H;y++)for(let x=0;x<W/2;x++)s.terrain[y*W+W-1-x]=s.terrain[y*W+x];
   s.first=options.first===1?1:0;
   s.team=s.first;s.active=s.team*count;s.angle=s.team?135:45;
 }
 const xs=[[145,250,340],[805,710,600]];
 for(let team=0;team<2;team++)for(let i=0;i<(team?enemy:count);i++){
  const x=mode==='range'&&team?[510,670,820][i]:duel&&team?W-1-xs[0][i]:xs[team][i],y=surface(s,x)-13;
  s.units.push({id:s.units.length,team,x,y,vx:0,vy:0,hp:team&&mode==='campaign'?(m.enemyHP||100):100,maxHP:team&&mode==='campaign'?(m.enemyHP||100):100,ground:true,fallFrom:y,dead:false});
 }
 s.history=[null,null];s.wind=Math.round((random(s)*2-1)*s.windMax);return s;
}
function current(s){return s.units[s.active];}
function emit(s,type,data={}){s.events.push({type,tick:s.tick,...data});if(s.events.length>32)s.events.shift();}
function grounded(s,u){return solid(s,u.x-4,u.y+13)||solid(s,u.x+4,u.y+13)||solid(s,u.x,u.y+13);}
function bodyBlocked(s,x,y){return solid(s,x-6,y-7)||solid(s,x+6,y-7)||solid(s,x-6,y+7)||solid(s,x+6,y+7)||solid(s,x,y);}
function canAct(s){return s.phase==='aim'&&!s.result&&current(s)?.hp>0&&current(s).ground;}
function aim(s,angle,power,weapon=s.weapon){if(!canAct(s)||!Number.isFinite(angle)||!Number.isFinite(power)||!Number.isInteger(weapon)||weapon<0||weapon>=WEAPONS.length)return false;s.angle=clamp(angle,5,175);s.power=clamp(power,15,100);s.weapon=weapon;return true;}
function select(s,id){if(!canAct(s)||s.move!==84)return false;const u=s.units[id];if(!u||u.team!==s.team||u.hp<=0)return false;s.active=id;s.angle=s.team?135:45;return true;}
function move(s,dir,distance=4){if(!canAct(s)||![-1,1].includes(dir)||s.move<=0)return 0;let n=0,u=current(s);for(let i=0;i<Math.min(distance,8,s.move);i++){
 let nx=u.x+dir;if(nx<12||nx>W-12)break;let ny=u.y,lift=0;while(bodyBlocked(s,nx,ny)&&lift<7){ny--;lift++;}if(bodyBlocked(s,nx,ny))break;
 u.x=nx;u.y=ny;s.move--;n++;u.ground=grounded(s,u);if(!u.ground){u.fallFrom=u.y;s.phase='move';break;}
 }return n;}
function hop(s,dir=1){if(!canAct(s)||s.move<24)return false;const u=current(s);s.move-=24;u.vx=(dir<0?-1:1)*76;u.vy=-125;u.ground=false;u.fallFrom=u.y;s.phase='move';return true;}
function makeProjectile(s,angle=s.angle,power=s.power,weapon=s.weapon){const u=current(s),w=WEAPONS[weapon],a=angle*Math.PI/180,v=(120+power*3)*w.speed;return {x:u.x+Math.cos(a)*19,y:u.y-Math.sin(a)*19,vx:Math.cos(a)*v,vy:-Math.sin(a)*v,age:0,weapon,owner:u.id,team:u.team,depth:0,bounces:0,rest:false,trail:[]};}
function fire(s){if(!canAct(s)||s.ammo[s.team][s.weapon]===0)return false;const u=current(s),w=WEAPONS[s.weapon];if(s.ammo[s.team][s.weapon]>0)s.ammo[s.team][s.weapon]--;s.stats.shots+=s.team===0?1:0;
 s.lastShot={angle:s.angle,power:s.power,weapon:s.weapon,wind:s.wind,x:u.x,y:u.y};s.history[s.team]={...s.lastShot};s.phase='flight';s.settle=0;
 if(w.id==='kite'){const a=s.angle*Math.PI/180,v=(120+s.power*3)*w.speed;u.vx=Math.cos(a)*v;u.vy=-Math.sin(a)*v;u.ground=false;u.fallFrom=u.y;s.phase='settle';emit(s,'launch',{id:u.id});}
 else{s.projectile=makeProjectile(s);emit(s,'fire',{id:u.id,weapon:s.weapon});}return true;}
function trace(s,p,nx,ny){const steps=Math.max(1,Math.ceil(Math.hypot(nx-p.x,ny-p.y)));for(let i=1;i<=steps;i++){const x=p.x+(nx-p.x)*i/steps,y=p.y+(ny-p.y)*i/steps;
  for(const u of s.units)if(u.hp>0&&!(u.id===p.owner&&p.age<.16)&&Math.hypot(x-u.x,y-u.y)<11)return {x,y,unit:u.id};
  if(solid(s,x,y))return {x,y,terrain:true};
 }return null;}
function blastEffect(u,x,y,w){const d=Math.hypot(u.x-x,u.y-y);if(d>w.radius+10)return null;const f=clamp(1-Math.max(0,d-10)/w.radius,0,1);if(f<=0)return null;return {damage:Math.round(w.damage*f),vx:(d<.1?0:(u.x-x)/d)*w.kick*f,vy:Math.min(-28,(d<.1?-1:(u.y-y)/d)*w.kick*f)-25*f,f};}
function explode(s,x,y,weapon,team){const w=WEAPONS[weapon];if(s.history[team])s.history[team].impact={x,y};erase(s,x,y,w.radius);let hit=false;for(const u of s.units)if(u.hp>0){const e=blastEffect(u,x,y,w);if(!e)continue;u.hp=Math.max(0,u.hp-e.damage);u.vx+=e.vx;u.vy+=e.vy;u.ground=false;u.fallFrom=u.y;
 if(team===0&&u.team===1){s.stats.damage+=e.damage;hit=true;}emit(s,'damage',{id:u.id,amount:e.damage,x:u.x,y:u.y});}
 if(hit)s.stats.hits++;emit(s,'blast',{x,y,r:w.radius,weapon});s.projectile=null;s.phase='settle';s.settle=0;
}
function projectileStep(s,p,mutate=true){const w=WEAPONS[p.weapon];p.age+=DT;if(!p.rest){p.vx+=s.wind*w.wind*DT;p.vy+=w.gravity*DT;const distance=Math.hypot(p.vx*DT,p.vy*DT);if(w.id==='drill'&&p.depth>0){p.depth+=distance;if(p.depth>=w.depth)return {x:p.x,y:p.y,weapon:p.weapon};}const nx=p.x+p.vx*DT,ny=p.y+p.vy*DT,hit=trace(s,p,nx,ny);
 if(hit){if(w.id==='drill'&&hit.terrain&&p.depth<w.depth){if(p.depth===0)p.depth=Math.max(1,distance);if(mutate)erase(s,hit.x,hit.y,9);p.x=nx;p.y=ny;}
 else if(w.id==='nut'&&hit.terrain){const dx=(solid(s,hit.x+3,hit.y)?1:0)-(solid(s,hit.x-3,hit.y)?1:0),dy=(solid(s,hit.x,hit.y+3)?1:0)-(solid(s,hit.x,hit.y-3)?1:0);if(Math.abs(dx)>Math.abs(dy)){p.vx*=-.53;p.vy*=.72;}else{p.vy*=-.53;p.vx*=.72;}p.bounces++;if(p.bounces>9||Math.hypot(p.vx,p.vy)<20)p.rest=true;}
 else return {x:hit.x,y:hit.y,weapon:p.weapon,hit};
 }else{p.x=nx;p.y=ny;}}
 if(w.fuse&&p.age>=w.fuse)return {x:p.x,y:p.y,weapon:p.weapon};
 if(p.y>WATER-s.tide||p.x<0||p.x>W||p.age>9)return {x:p.x,y:Math.min(p.y,WATER-s.tide),weapon:p.weapon,water:true};
 return null;}
function kill(s,u,reason){if(u.dead)return;u.hp=0;u.dead=true;u.vx=u.vy=0;emit(s,'lost',{id:u.id,reason,x:u.x,y:u.y});if(reason==='water'&&u.team===1)s.stats.falls++;}
function unitStep(s,u){if(u.hp<=0){kill(s,u,'damage');return;}if(u.y+7>=WATER-s.tide){kill(s,u,'water');return;}
 if(u.ground&&grounded(s,u)&&Math.abs(u.vx)<.5&&Math.abs(u.vy)<.5)return;
 u.ground=false;u.vy+=220*DT;const steps=Math.max(1,Math.ceil(Math.max(Math.abs(u.vx),Math.abs(u.vy))*DT/2));
 for(let i=0;i<steps;i++){
  const nx=clamp(u.x+u.vx*DT/steps,8,W-8);if(bodyBlocked(s,nx,u.y)){u.vx*=-.15;}else u.x=nx;
  const ny=u.y+u.vy*DT/steps;if(u.vy>=0&&(solid(s,u.x-4,ny+12)||solid(s,u.x+4,ny+12)||solid(s,u.x,ny+12))){
   // Land at the last non-colliding point, then seat feet on the actual mask.
   while(!grounded(s,u)&&u.y<WATER)u.y+=.25;
   if(u.vy>160){const damage=Math.min(38,Math.round((u.vy-160)*.23));u.hp=Math.max(0,u.hp-damage);if(damage)emit(s,'damage',{id:u.id,amount:damage,x:u.x,y:u.y});}
   u.vy=0;u.vx*=.72;u.ground=true;if(Math.abs(u.vx)<2)u.vx=0;
  }else if(u.vy<0&&bodyBlocked(s,u.x,ny)){u.vy=15;}else u.y=ny;
 }
 if(u.y+7>=WATER-s.tide)kill(s,u,'water');else if(u.hp<=0)kill(s,u,'damage');
}
function resultCheck(s){const a=s.units.some(u=>u.team===0&&u.hp>0),b=s.units.some(u=>u.team===1&&u.hp>0);if(!a||!b){s.result=!a&&!b?'draw':a?'win':'loss';s.phase='over';emit(s,'result',{result:s.result});return true;}return false;}
function nextTurn(s){if(resultCheck(s))return;if(s.mode!=='range')s.team=1-s.team;else s.team=0;s.turn++;if(s.team===0)s.stats.turns++;const teamUnits=s.units.filter(u=>u.team===s.team&&u.hp>0);s.next[s.team]=(s.next[s.team]+1)%teamUnits.length;s.active=teamUnits[s.next[s.team]].id;
 s.move=84;s.angle=s.history[s.team]?.angle??(s.team?135:45);s.weapon=0;s.power=s.history[s.team]?.power??62;s.wind=s.mode==='duel'&&s.turn%2===0?(-s.wind||0):Math.round((random(s)*2-1)*s.windMax);s.phase='aim';s.aiWait=0;
 if(s.mode==='range')s.ammo[0]=[-1,99,99,99,99];
 if(s.turn>=41){s.tide=Math.min(250,s.tide+5);emit(s,'tide',{value:s.tide});}
 emit(s,'turn',{team:s.team,active:s.active});
}
function pass(s){if(!canAct(s))return false;s.phase='settle';s.settle=0;return true;}
function step(s){if(s.result)return;s.tick++;if(s.phase==='flight'&&s.projectile){const p=s.projectile,e=projectileStep(s,p,true);if(s.tick%3===0){p.trail.push([p.x,p.y]);if(p.trail.length>28)p.trail.shift();}if(e){if(e.water){emit(s,'splash',{x:e.x,y:e.y});s.projectile=null;s.phase='settle';}else explode(s,e.x,e.y,e.weapon,p.team);}}
 for(const u of s.units)unitStep(s,u);
 const stable=s.units.every(u=>u.hp<=0||(u.ground&&Math.abs(u.vx)<.5&&Math.abs(u.vy)<.5));
 if(s.phase==='move'&&stable){if(!resultCheck(s))s.phase=current(s).hp>0?'aim':'settle';}
 if(s.phase==='aim'&&!stable)s.phase='move';
 if(s.phase==='aim'&&stable){if(resultCheck(s))return;if(current(s).hp<=0){s.phase='settle';s.settle=0;}}
 if(s.phase==='settle'){s.settle=stable?s.settle+1:0;if(s.settle>=28)nextTurn(s);}
}
function preview(s,angle=s.angle,power=s.power,weapon=s.weapon,full=false){if(weapon===4)return {points:[],impact:null};const p=makeProjectile(s,angle,power,weapon),points=[[p.x,p.y]];let impact=null;
 // Drill previews stop on soil; they must never carve during prediction.
 const limit=full?540:62;for(let i=0;i<limit;i++){if(weapon===2){const w=WEAPONS[weapon];p.age+=DT;p.vx+=s.wind*w.wind*DT;p.vy+=w.gravity*DT;const nx=p.x+p.vx*DT,ny=p.y+p.vy*DT,h=trace(s,p,nx,ny);if(h){impact=h;points.push([h.x,h.y]);break;}p.x=nx;p.y=ny;if(p.y>WATER-s.tide||p.x<0||p.x>W)break;}else{const end=projectileStep(s,p,false);if(end){impact=end;points.push([end.x,end.y]);break;}}
 if(i%5===0)points.push([p.x,p.y]);}
 return {points,impact};}
function plan(s,level=s.ai){const u=current(s);let best={score:-1e9,angle:s.team?135:45,power:65,weapon:0};const angles=level===0?12:level===1?8:5,powers=level===0?12:level===1?8:5;
 for(const weapon of (level===0?[0]:[0,1,2,3])){if(s.ammo[s.team][weapon]===0)continue;for(let angle=10;angle<=170;angle+=angles)for(let power=22;power<=100;power+=powers){const hit=preview(s,angle,power,weapon,true).impact;if(!hit||hit.water)continue;let score=0;const w=WEAPONS[weapon];for(const target of s.units)if(target.hp>0){const e=blastEffect(target,hit.x,hit.y,w);if(e){let v=Math.min(target.hp,e.damage);if(target.y>400&&weapon===3)v+=e.f*40;if(target.team===s.team)score-=v*1.8;else score+=v;}}
 if(weapon!==0)score-=weapon===2?3:5;score-=power*.002;if(score>best.score)best={score,angle,power,weapon};}}
 // Gentle scouts estimate rather than solve perfectly. The small, seeded error
 // affects the launched angle/power only; the projectile is never corrected.
 if(level===0){best.angle=clamp(best.angle+((s.seed+s.turn*13)%5)-2,5,175);best.power=clamp(best.power+((s.seed+s.turn*17)%9)-4,15,100);}return best;
}
function applyPlan(s,p){return aim(s,p.angle,p.power,p.weapon)&&fire(s);}
// Called once per AI turn. Movement budget itself is the durable guard against
// repeating this optional relocation after reload; no hidden AI state is needed.
function prepareAI(s){if(s.mode==='duel'||s.team!==1||s.phase!=='aim'||s.move!==84)return 0;if(s.ai>0&&s.turn%3===0){const u=current(s);return move(s,u.x>480?-1:1,8);}return 0;}
function encodeMask(a){let bit=0,n=0,r=[];for(const b of a){if(b===bit)n++;else{r.push(n);n=1;bit=b;}}r.push(n);return r;}
function serialize(s){const copy={...s,terrain:encodeMask(s.terrain),events:[]};return JSON.stringify(copy);}
function restore(raw){try{const v=typeof raw==='string'?JSON.parse(raw):JSON.parse(JSON.stringify(raw));const finite=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b,integer=(n,a,b)=>Number.isInteger(n)&&finite(n,a,b);
 if(!v||v.version!==VERSION||!['campaign','quick','range','duel'].includes(v.mode)||!integer(v.mission,0,11)||!integer(v.shape,0,11)||!integer(v.seed,1,4294967295)||!integer(v.rng,0,4294967295)||!integer(v.tick,0,1e9)||!integer(v.turn,1,1e7)||!integer(v.team,0,1)||!integer(v.active,0,5)||!['aim','move','flight','settle','over'].includes(v.phase)||!finite(v.move,0,84)||!finite(v.angle,5,175)||!finite(v.power,15,100)||!integer(v.weapon,0,4)||!integer(v.wind,-5,5)||!integer(v.windMax,0,5)||!integer(v.ai,0,2)||!finite(v.tide,0,250)||!integer(v.settle,0,1000)||!integer(v.revision,0,1e8)||!['win','loss','draw',null].includes(v.result))return null;
 if((v.phase==='over')!==!!v.result||!Array.isArray(v.units)||v.units.length<2||v.units.length>6||v.active>=v.units.length)return null;
 for(let i=0;i<v.units.length;i++){const u=v.units[i];if(u.id!==i||!integer(u.team,0,1)||!finite(u.x,0,W)||!finite(u.y,-1000,H+100)||!finite(u.vx,-1000,1000)||!finite(u.vy,-1000,1000)||!finite(u.hp,0,100)||!finite(u.maxHP,1,100)||typeof u.ground!=='boolean'||typeof u.dead!=='boolean'||!finite(u.fallFrom,-1000,H))return null;}
 if(v.mode==='duel'&&(!integer(v.first,0,1)||v.team!==(v.first+v.turn-1)%2||v.units.length!==4||v.units.some((u,i)=>u.team!==Math.floor(i/2))))return null;
 if(v.units[v.active].team!==v.team||!Array.isArray(v.next)||v.next.length!==2||v.next.some(n=>!integer(n,0,5)))return null;
 if(!Array.isArray(v.ammo)||v.ammo.length!==2||v.ammo.some(a=>!Array.isArray(a)||a.length!==5||a[0]!==-1||a.slice(1).some(n=>!integer(n,0,99))))return null;
 if(!v.stats||Object.keys(v.stats).length!==5||['shots','hits','damage','falls','turns'].some(k=>!integer(v.stats[k],0,1e9)))return null;
 if(!Array.isArray(v.terrain)||v.terrain.length>W*H||v.terrain.some(n=>!integer(n,0,W*H))||v.terrain.reduce((a,b)=>a+b,0)!==W*H)return null;
 const mask=new Uint8Array(W*H);let pos=0,bit=0;for(const n of v.terrain){if(bit)mask.fill(1,pos,pos+n);pos+=n;bit=1-bit;}v.terrain=mask;v.events=[];
 const p=v.projectile;if((v.phase==='flight')!==!!p)return null;if(p&&(!finite(p.x,-100,W+100)||!finite(p.y,-2000,H+100)||!finite(p.vx,-1000,1000)||!finite(p.vy,-1000,1000)||!finite(p.age,0,10)||!integer(p.weapon,0,3)||!integer(p.owner,0,v.units.length-1)||!integer(p.team,0,1)||!finite(p.depth,0,200)||!integer(p.bounces,0,100)||typeof p.rest!=='boolean'||!Array.isArray(p.trail)||p.trail.length>28||p.trail.some(a=>!Array.isArray(a)||a.length!==2||a.some(n=>!finite(n,-2000,2000)))))return null;
 if(v.phase==='aim'&&(v.units[v.active].hp<=0||!v.units[v.active].ground))return null;
 if(!v.history)v.history=[null,null];if(!Array.isArray(v.history)||v.history.length!==2)return null;for(const h of v.history)if(h&&(!finite(h.angle,5,175)||!finite(h.power,15,100)||!integer(h.weapon,0,4)||!finite(h.x,0,W)||!finite(h.y,-1000,H)||!finite(h.wind,-5,5)||(h.impact&&(!finite(h.impact.x,-100,W+100)||!finite(h.impact.y,-2000,H+100)))))return null;
 return v;
 }catch{return null;}}
return {W,H,WATER,DT,VERSION,WEAPONS,MISSIONS,create,current,solid,surface,erase,aim,select,move,hop,fire,pass,step,plan,prepareAI,applyPlan,preview,explode,blastEffect,trace,resultCheck,serialize,restore,random,canAct,encodeMask};
});


