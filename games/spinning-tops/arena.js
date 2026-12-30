// Bowl coordinates, 1 unit = the radius of the playing area. Fixed-step dynamics.
(function(root,make){
 const api=make();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.SpinArena=api;
})(globalThis,function(){
 'use strict';
 const dt=1/120, tau=Math.PI*2;
 const length=Math.hypot, clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 // Rim-weighted wooden, compact iron, quick bamboo, balanced ceramic tops.
 const tops=[
   {mass:1,r:.114,wear:4.1,push:1.05,grip:.96,inertia:1},
   {mass:1.38,r:.124,wear:4.85,push:.94,grip:.84,inertia:1.14},
   {mass:.8,r:.102,wear:4.25,push:1.29,grip:1.10,inertia:.85},
   {mass:1.1,r:.117,wear:3.55,push:.91,grip:.91,inertia:1.03}
 ];
 // Each surface has sloping potential, friction and a restitution coefficient.
 const bowls=[
   {slope:3.45,drag:.5,bounce:.73,shape:0},
   {slope:2.48,drag:.38,bounce:.8,shape:1},
   {slope:4.1,drag:.57,bounce:.59,shape:2},
   {slope:2.9,drag:.49,bounce:.76,shape:3}
 ];
 function incline(id,x,y){
   const b=bowls[id];
   let ax=-b.slope*x,ay=-b.slope*y;
   if(id===1)ax+=.96;
   if(id===2){ax+=1.18*x;ay-=2.15*y}
   if(id===3){const f=4.85*(.23-x*x-y*y);ax=f*x;ay=f*y}
   return {ax,ay};
 }
 function make(type,x,y,a,power,dir){
   const spec=tops[type],s=clamp(power,.12,1);
   return {type,x,y,vx:Math.cos(a)*1.96*s*spec.push,vy:Math.sin(a)*1.96*s*spec.push,
     dir:dir>0?1:-1,angle:a,spin:66+34*s,tilt:0,ready:0,hits:0,wall:0,balance:0};
 }
 function start(cfg={}){
   const {level=0,type=0,angle=-Math.PI/2,power=.84,dir=1,seed=0}=cfg;
   const bowl=cfg.bowl??level%4,enemy=cfg.enemy??[0,2,1,3,2,0,3,1][level%8];
   const q=Math.sin((seed+1)*713+level*7.91);
   const a=make(type,0,.58,angle,power,dir);
   a.balance=clamp(cfg.balance||0,-1,1);
   const b=make(enemy,.16*q,-.58,Math.PI/2+.4*q,.62+level*.05,-1);
   return {bowl,level,seed,a,b,tick:0,winner:null,reason:'',impact:null,
     nextAI:level>=3?.06+(1+Math.sin(seed*9))*.17:.8+q*.24,aiTurn:0,contact:false};
 }
 function boost(g,i,x,y){
   const p=i?g.b:g.a,time=g.tick*dt;
   if(g.winner!==null||p.ready>time+1e-9||p.spin<=6||!Number.isFinite(x+y))return false;
   const l=length(x,y);
   if(l<.01)return false;
   const amount=tops[p.type].push*1.06*(1+p.balance*.21);
   p.vx+=x/l*amount;p.vy+=y/l*amount;
   p.counter=false;p.ready=time+1.4;p.spin-=.85;p.tilt*=.4;
   return true;
 }
 // Plant the point, trading forward movement for a brief glancing deflection.
 // The same spring powers both moves. A mistimed parry leaves a long opening.
 function parry(g,i=0){
   const p=i?g.b:g.a,time=g.tick*dt;
   if(g.winner!==null||p.ready>time+1e-9||p.spin<=6)return false;
   p.vx*=.45;p.vy*=.45;p.tilt*=.45;p.spin-=.85;
   p.counter=true;p.ready=time+1.4;
   return true;
 }
 function stance(p,time){
   const left=p.ready-time;
   return p.counter?(left>1.1+1e-9?'parry':''):(left>.98?'dash':'');
 }
 function move(g,p){
   const s=tops[p.type],b=bowls[g.bowl],d=incline(g.bowl,p.x,p.y);
   const speed=length(p.vx,p.vy);
   const precession=p.dir*s.grip*(p.spin*.006+p.tilt*.34);
   const drag=b.drag*s.grip+p.tilt*.38;
   const ax=d.ax-drag*p.vx-precession*p.vy;
   const ay=d.ay-drag*p.vy+precession*p.vx;
   p.vx+=ax*dt;p.vy+=ay*dt;
   p.x+=p.vx*dt;p.y+=p.vy*dt;
   p.angle=(p.angle+p.dir*(3+p.spin*.31)*dt)%tau;
   p.tilt=Math.max(0,p.tilt-dt*(.18+p.spin*.002));
   p.spin-=dt*(s.wear+.27*speed*speed+1.9*p.tilt);
 }
 function wall(g,p){
   const spec=tops[p.type],dist=length(p.x,p.y);
   if(dist<=1-spec.r)return;
   const nx=p.x/dist,ny=p.y/dist;
   p.x=nx*(1-spec.r);p.y=ny*(1-spec.r);
   const v=p.vx*nx+p.vy*ny;
   if(v<=0)return;
   const k=(1+bowls[g.bowl].bounce)*v;
   p.vx-=nx*k;p.vy-=ny*k;
   if(v>.13){
     p.tilt=Math.min(1.5,p.tilt+v*.28*(1+p.balance*.42));
     p.spin-=v*3.3/spec.inertia;p.wall++;
     g.impact={type:'rim',x:nx,y:ny,tick:g.tick,strength:v};
   }
 }
 function collide(g){
   const {a,b}=g,A=tops[a.type],B=tops[b.type];
   const h=length(b.x-a.x,b.y-a.y);
   if(h>=A.r+B.r){if(h>A.r+B.r+.012)g.contact=false;return}
   const nx=h?(b.x-a.x)/h:1,ny=h?(b.y-a.y)/h:0,inv=1/A.mass+1/B.mass;
   const push=(A.r+B.r-h)/inv;
   a.x-=nx*push/A.mass;a.y-=ny*push/A.mass;b.x+=nx*push/B.mass;b.y+=ny*push/B.mass;
   const dvx=b.vx-a.vx,dvy=b.vy-a.vy;
   const approach=-(nx*dvx+ny*dvy);
   if(approach<=0)return;
   const impulse=1.83*approach/inv;
   const slip=-ny*dvx+nx*dvy-(a.dir*a.spin*A.r+b.dir*b.spin*B.r)*.16;
   const time=(g.tick-1)*dt;
   const guardA=stance(a,time)==='parry',guardB=stance(b,time)==='parry';
   const twist=(guardA?a.dir:0)-(guardB?b.dir:0);
   const limit=twist?.45:.3;
   const lateral=clamp(-slip/(3.5*inv)+twist*.32*impulse,-limit*impulse,limit*impulse);
   const fx=nx*impulse-ny*lateral,fy=ny*impulse+nx*lateral;
   a.vx-=fx/A.mass;a.vy-=fy/A.mass;b.vx+=fx/B.mass;b.vy+=fy/B.mass;
   if(!g.contact&&approach>.1){
     const va=a.spin,vb=b.spin;
     const strikeA=Math.max(0,a.vx*nx+a.vy*ny+impulse/A.mass);
     const strikeB=Math.max(0,-(b.vx*nx+b.vy*ny)+impulse/B.mass);
     const apply=(p,s,f,relative)=>{
       // For the first 0.42 seconds of a dash, the top is upright and braced.
       const attack=stance(p===a?b:a,time)==='dash';
       const defence=stance(p,time);
       const hit=(.7+impulse*2.7+f*2.8+Math.abs(lateral)*1.45)/s.inertia*
         (defence==='parry'?.24:defence==='dash'?.49:1)*(attack?1.44:1);
       p.spin-=hit*(1+.35*p.tilt+clamp(relative*.004,-.18,.18));
       p.tilt=Math.min(1.45,p.tilt+hit*.035*(1+p.balance*.42));p.hits++;
     };
     apply(a,A,strikeB,vb-va);apply(b,B,strikeA,va-vb);
     g.impact={type:'clash',x:a.x+nx*A.r,y:a.y+ny*A.r,strength:approach,tick:g.tick};
     g.contact=true;
   }
 }
 function step(g){
   if(g.winner!==null)return;
   const t=dt*g.tick++;
   const {a,b}=g;
   if(t>=g.nextAI){
     const slip=Math.sin(g.aiTurn++*7.17+g.level+g.seed)*(1.1-g.level*.13);
     const x=a.x-b.x+a.vx*.2,y=a.y-b.y+a.vy*.2;
     const close=length(x,y)<.76;
     if(g.level>=5&&!close&&length(b.x,b.y)<.75)g.nextAI=t+.14;
     else{
       if(g.level>=3&&!close&&length(b.x,b.y)>.69)boost(g,1,-b.x,-b.y);
       else boost(g,1,x-y*slip,y+x*slip);
       g.nextAI=t+2.85-g.level*.185;
     }
   }
   move(g,a);move(g,b);wall(g,a);wall(g,b);
   // Iterate the position constraints at the rim without charging for resting contact.
   for(let k=0;k<5;k++){collide(g);wall(g,a);wall(g,b)}
   for(const p of [a,b])p.spin=Math.max(0,p.spin);
   if(!a.spin||!b.spin||g.tick>=30/dt){
     g.winner=a.spin===b.spin?2:a.spin>b.spin?0:1;
     g.reason=!a.spin||!b.spin?'stop':'time';
   }
 }
 return {tops,bowls,dt,start,incline,boost,parry,stance,step};
});
