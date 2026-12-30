'use strict';
// World coordinates use 480 units across. Every force and time limit uses simulation seconds.
const Scoop = (() => {
  const pools = [[0,1,2,3,4,8],[5,0,6,2,1,9],[7,3,5,4,6,10],[1,6,7,2,0,11]];
  // Targets, paper supply, seconds after first dip.
  const orders = [
    [[0,1],3,45], [[2,4,3],3,46], [[7,6,8],3,42],
    [[5,1,9],3,39], [[4,3,10,0],3,45], [[6,8,2,11],3,40],
    [[9,5,10,4],2,39], [[3,7,11,0,8],2,44], [[8,10,9,11,6,2],2,48]
  ];
  const clamp=(x,l,h)=>Math.max(l,Math.min(x,h));
  const distance=(a,b)=>Math.hypot(b.x-a.x,b.y-a.y);
  const dt=1/120, radius=58;
  const speeds=[43,48,62,39,72,66,56,41,87,74,96,81];
  const sizes=[97,103,92,105,95,109,101,96,108,115,99,112];
  function make(level=-1,pool=0,h=540) {
    const rule=orders[level], tier=rule?Math.floor(level/3):0;
    let ids=rule ? [...rule[0]] : pools[pool].slice();
    for(let i=0;ids.length<6;i++){
      const id=(level*3+i*5+3)%8;
      if(!ids.includes(id))ids.push(id);
    }
    const fish=ids.map((id,i)=>{
      const slot=(5*i+(rule?level+1:0))%6;
      return {id,x:117+246*(slot%2)+(slot===2?46:slot===3?-32:0),y:clamp(h*(.19+.31*Math.floor(slot/2)),75,h-72),
        dx:slot%2?-1:1,vy:0,vx:0,phase:id*2.73+i,kick:false,swim:0};
    });
    return {level,pool,tier,h,fish,targets:rule?rule[0]:ids,spare:rule?rule[1]:Infinity,time:rule?rule[2]:Infinity,
      bait:null, portions:2, aiming:false, wet:0,wear:0,t:0,start:false,net:null,haul:[],effect:null,result:'',notice:'',until:0,flow:0};
  }
  function resize(g,h) {
    g.net=null; g.effect=null;
    for(const f of g.fish) f.y=clamp(f.y*h/g.h,75,h-72);
    if(g.bait)g.bait.y=clamp(g.bait.y*h/g.h,78,h-74);
    g.h=h;
  }
  function note(g,s){g.notice=s;g.until=g.t+2.2}
  // Only the nearest fish takes the crumb. Placement matters when the shoal bunches up.
  function cast(g,x,y){
    if(!g.portions||g.net||g.effect||g.result||!g.fish.length||!Number.isFinite(x+y))return false;
    const b={x:clamp(x,78,402),y:clamp(y,78,g.h-74),left:3.4};
    b.id=g.fish.reduce((a,f)=>distance(a,b)<=distance(f,b)?a:f).id;
    g.portions--;g.start=true;g.aiming=false;g.bait=b;g.notice='';
    return true;
  }
  function dip(g,x,y) {
    if(g.net||g.result||g.effect||!Number.isFinite(x+y))return;
    g.start=true;g.notice='';
    g.net={x,y,tilt:x<240?-.67:.67,tx:x,ty:y,vx:0,vy:0,speed:0,fish:null,progress:0,reverse:false,ready:false};
  }
  function move(g,x,y){
    if(g.net&&Number.isFinite(x+y)){g.net.tx=clamp(x,26,454);g.net.ty=clamp(y,26,g.h-26)}
  }
  function breakNet(g,why){
    const n=g.net;
    g.effect={...n,age:0,kind:'tear'};
    g.net=null;g.spare--;g.wet=g.wear=0;
    note(g,why);
    if(!g.spare)g.result='lost';
  }
  function lift(g){
    const n=g.net;
    if(!n)return;
    const f=n.fish;
    if(n.speed>310 || Math.hypot(n.tx-n.x,n.ty-n.y)>48)return breakNet(g,'rush');
    if(f && f.kick)return breakNet(g,'kick');
    if(!n.ready){
      note(g,!f?'empty':n.reverse?'reverse':n.speed>190?'slow':'early');
      g.net=null;return;
    }
    const weight=f.id>=8?16:10;
    if(g.wet+weight>=100)return breakNet(g,'heavy');
    g.wear+=f.id>=8?11:7;
    g.wet+=weight;
    g.net=null;g.effect={...n,age:0,kind:'catch'};
    if(g.level>=0 && g.targets[g.haul.length]!==f.id){note(g,'wrong');g.effect.kind='miss';return}
    if(g.bait?.id===f.id)g.bait=null;
    g.haul.push(f.id);
    g.fish.splice(g.fish.indexOf(f),1);
    note(g,'caught');
    if(g.haul.length===g.targets.length)g.result='won';
  }
  function swim(g,f,food){
    const t=g.t,p=f.phase,rare=f.id>=8;
    const lure=g.bait?.id===f.id?g.bait:null;
    const period=(rare?3.5:5.5)-g.tier*.4;
    const beat=(t+(p*.47)%period)%period;
    f.kick=!food && !lure && beat>period-(rare?.66:.49);
    f.warn=!food && !lure && !f.kick && beat>period-(rare?1.12:.95);
    const burst=f.kick?1.76:f.warn?.53:1;
    const sp=speeds[f.id]*(1+g.tier*.13)*burst*(.93+.16*Math.sin(p+t*2));
    let vx=f.dx*sp+g.flow,vy=(Math.sin(t*1.56+p)*.62+Math.sin(t*.68+p)*.37)*sp;
    if(lure){
      const speed=Math.min(3.8,148/Math.max(1,distance(f,lure)));
      vx=(lure.x-f.x)*speed;vy=(lure.y-f.y)*speed;
      if(Math.abs(vx)>6)f.dx=Math.sign(vx);
    }else if(food?.active){
      const d=Math.max(1,distance(f,food));
      vx=(food.x-f.x)*145/d;vy=(food.y-f.y)*145/d;
      if(Math.abs(vx)>4) f.dx=Math.sign(vx);
      if(d<24)food.active=false;
    } else if(food) {vx*=.65;vy*=.7}
    // A gentle separation force keeps schools readable while crossing.
    for(const o of g.fish){
      if(o===f)continue;
      const d=distance(o,f);
      if(d<87){
        const push=(87-d)/Math.max(d,1);
        vy+=(f.y-o.y)*push*2.9;
        vx+=(f.x-o.x)*push*.47;
      }
    }
    vy+=Math.max(0,82-f.y)*3-Math.max(0,f.y-g.h+82)*3;
    f.vx+=(vx-f.vx)*dt*10; f.vy+=(vy-f.vy)*dt*8;
    f.x=clamp(f.x+dt*f.vx,69,411);
    f.y=clamp(f.y+dt*f.vy,75,g.h-72);
    if(f.x<=70)f.dx=1;
    if(f.x>=410)f.dx=-1;
    f.swim+=dt*(4+Math.hypot(f.vx,f.vy)*.039);
  }
  function step(g){
    if(g.effect && (g.effect.age+=dt)>.74)g.effect=null;
    if(g.result)return;
    g.t+=dt;
    if(g.start && (g.time-=dt)<=0){g.time=0;g.net=null;g.result='timeout';g.notice='timeout';return}
    g.flow=32*g.tier*Math.sin(g.t*1.32);
    if(g.bait && (g.bait.left-=dt)<=0)g.bait=null;
    for(const f of g.fish)swim(g,f);
    const n=g.net;
    if(!n){g.wet=Math.max(g.wear,g.wet-9*dt);return}
    const dx=n.tx-n.x,dy=n.ty-n.y;
    const gain=Math.min(25,830/Math.max(1,Math.hypot(dx,dy)));
    n.vx=dx*gain;n.vy=dy*gain;n.x+=n.vx*dt;n.y+=n.vy*dt;
    n.speed=Math.hypot(n.vx,n.vy);
    let f=n.fish;
    if(f&&distance(n,f)>33&&g.fish.some(o=>o!==f&&distance(o,n)<15))f=null;
    if(!f||distance(n,f)>44){
      n.progress=0;
      let best=40;
      f=null;
      for(const o of g.fish){
        const d=distance(n,o);
        if(d<best){f=o;best=d}
      }
      n.fish=f;
    }
    n.reverse=f && n.speed>46 && (n.vx*f.vx+n.vy*f.vy)<-.38*n.speed*Math.hypot(f.vx,f.vy);
    const drag=Math.max(0,n.speed-180);
    const rate=14+drag*.22+drag*drag*.00047+(n.reverse?39:0)+(f?.kick?23:0);
    g.wet+=rate*dt;
    if(g.wet>=100){breakNet(g,drag>70?'rush':n.reverse?'against':f?.kick?'kick':'soak');return}
    const aligned=f&&!n.reverse&&n.speed<205&&distance(n,f)<38;
    const matching=aligned&&Math.hypot(f.vx-n.vx,f.vy-n.vy)<(f.id>=8?73:92);
    if(f){
      const seconds=(f.id>=8?.69:.44)+g.tier*.055;
      n.progress=clamp(n.progress+dt*(matching&&!f.kick?1/seconds:f.kick?-.25:aligned?-.13:-1.65),0,1);
    }
    n.ready=n.progress>=1 && aligned && !f.kick;
  }
  function message(g){
    const n=g.net;
    if(g.aiming)return 'cast';
    if(!n&&g.bait&&!g.notice)return 'lure';
    if(!n)return g.notice&&g.until>g.t?g.notice:g.level>=0?'order':'guide';
    if(n.speed>=205)return 'slow';
    if(n.fish?.kick)return 'struggle';
    if(n.reverse)return 'reverse';
    if(n.fish&&g.wet+(n.fish.id>=8?16:10)>=100)return 'danger';
    if(n.fish&&g.level>=0&&n.fish.id!==g.targets[g.haul.length])return 'wrong';
    if(n.ready)return 'release';
    return n.fish?'follow':'aim';
  }
  return {orders,pools,dt,radius,sizes,clamp,distance,make,resize,swim,cast,dip,move,step,lift,message};
})();
if(typeof module!=='undefined')module.exports=Scoop;

