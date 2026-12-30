'use strict';
const Rush = (() => {
  const N=432, FPS=60, LIMIT=25*FPS, MID=N/2, EDGE=9, SPEED=153;
  const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
  function orbit(x,y,r){
    return [[x,y,r],[N-y,x,r],[N-x,N-y,r],[y,N-x,r]];
  }
  const maps=[
    [],
    orbit(126,126,32),
    [[MID,MID,62], ...orbit(75,180,17)],
    [...orbit(139,90,26), ...orbit(216,146,23)],
    [...orbit(83,152,42),...orbit(158,171,15)],
    [...orbit(116,116,38),...orbit(216,54,27),[MID,MID,34]]
  ];
  const medals=[5,3,2,1];
  const courses=[[0,1,2],[3,4,5]];
  const rank=(a,i)=>1+a.filter(v=>v>a[i]).length;
  const points=a=>a.map((_,i)=>medals[rank(a,i)-1]);
  const boostSpots=maps.map(walls=>{
    const ok=([x,y])=>walls.every(([a,b,r])=>Math.hypot(x-a,y-b)>r+23);
    return [[216,99],[120,120],[77,216],[148,156],[87,155],[145,53],[150,100],[118,201],[101,57],[53,188],[156,216],[160,134],[67,127],[58,74]].filter(ok);
  });
  function start(map,level,solo,seed){
    const walls=maps[map], pixels=new Uint8Array(N*N);
    let total=N*N;
    for(const [a,b,r] of walls){
      for(let y=b-r;y<b+r;y++) for(let x=a-r;x<a+r;x++)
        if((x+.5-a)**2+(y+.5-b)**2<=r*r){pixels[y*N+x]=5; total--}
    }
    const pens=orbit(42,N-42).slice(0,solo?1:4).map(([x,y],id)=>({
      x,y,id,vx:0,vy:0,power:0,think:0,goal:null,bump:0
    }));
    const g={map,level,solo,seed:seed>>>0,tick:0,walls,pixels,total,pens,items:[],
      count:[total,...pens.map(()=>0)], distances:new Float32Array(N*N), owners:new Uint8Array(N*N), touched:[], changes:null};
    spawn(g); paint(g);
    return g;
  }
  function random(g){
    g.seed=(Math.imul(g.seed,1664525)+1013904223)>>>0;
    return g.seed/4294967296;
  }
  function spawn(g){
    const choices=boostSpots[g.map], wave=Math.floor(g.tick/360);
    const [x,y]=choices[wave%choices.length];
    g.items=orbit(x,y).map(([x,y])=>({x,y}));
  }
  // Resolve a whole frame at once. An exact distance tie preserves the paper.
  function paint(g){
    const {distances,owners,touched,pixels,count}=g;
    for(const p of g.pens){
      const r=p.power?24:15, minX=Math.max(0,Math.floor(p.x-r)), maxX=Math.min(N-1,Math.floor(p.x+r));
      for(let y=Math.max(0,Math.floor(p.y-r));y<=Math.min(N-1,p.y+r);y++){
        const dy=(y+.5-p.y)**2;
        for(let x=minX,i=y*N+x;x<=maxX;x++,i++){
          const d=Math.fround((x+.5-p.x)**2+dy);
          if(d>r*r||pixels[i]===5)continue;
          if(!owners[i]){
            touched.push(i);
          }else if(d>distances[i])continue;
          else if(d===distances[i]){owners[i]=6;continue}
          owners[i]=p.id+1; distances[i]=d;
        }
      }
    }
    for(let k=0;k<touched.length;k++){
      const i=touched[k], old=pixels[i], v=owners[i];
      owners[i]=0;
      if(v===6||v===old)continue;
      count[old]--;count[v]++;pixels[i]=v;
      if(g.changes)g.changes(i,v);
    }
    touched.length=0;
  }
  function bot(g,p){
    if(--p.think>0)return p.goal;
    const L=g.level, kind=p.id;
    p.think=[32,24,17][L]+Math.floor(random(g)*10);
    const speed=[.69,.87,1][L]*(.93+.07*random(g));
    let best=-Infinity, target=null;
    const leader=Math.max(...g.count.slice(1));
    const phase=random(g)*.4;
    for(let n=0;n<16+g.items.length;n++){
      let dx=Math.cos(n*Math.PI/8+phase),dy=Math.sin(n*Math.PI/8+phase), len=116;
      let score=random(g)*[7.5,4,2][L];
      if(n>=16){
        const item=g.items[n-16];
        dx=item.x-p.x;dy=item.y-p.y;len=Math.hypot(dx,dy)||1; dx/=len;dy/=len;
        if(len>205||p.power>45)continue;
        score+=([6,10,14][L]+(kind===3?5:0))*(1-len/250);
      }
      // Moon hunts leaders, diamond sweeps open edges, clover collects power.
      for(let k=1;k<=5;k++){
        const d=Math.min(len,k*22),x=p.x+d*dx,y=p.y+d*dy;
        if(x<EDGE||x>N-EDGE||y<EDGE||y>N-EDGE||
            g.walls.some(([a,b,r])=>(x-a)**2+(y-b)**2<(r+EDGE)**2)){
          score-=k<3?12:4;break;
        }
        const v=g.pixels[Math.floor(y)*N+Math.floor(x)];
        if(v===p.id+1)score-=1.1;
        else if(!v)score+=kind===2?2:1.25;
        else score+=kind===1&&g.count[v]===leader?3.1:1.75;
        if(kind===2 && Math.min(x,y,N-x,N-y)<55) score+=.52;
        if(d===len)break;
      }
      score+=(dx*p.vx+dy*p.vy)/SPEED*(kind===2?3:1.1);
      if(score>best){best=score;target={x:p.x+dx*len,y:p.y+dy*len,speed}}
    }
    return p.goal=target;
  }
  function move(g,p,target){
    let vx=0,vy=0;
    if(target){
      const x=target.x-p.x,y=target.y-p.y,d=Math.hypot(x,y);
      const a=Math.min(12,SPEED*(target.speed??1)/(d||1));
      vx=x*a;vy=y*a;
    }
    p.vx+=(vx-p.vx)*.26;p.vy+=(vy-p.vy)*.26;
    p.x+=p.vx/FPS;p.y+=p.vy/FPS;
    if(p.bump)p.bump--;
    for(const [a,b,r] of g.walls){
      const dx=p.x-a,dy=p.y-b,d=Math.hypot(dx,dy);
      if(d>=r+EDGE)continue;
      const nx=dx/d,ny=dy/d;
      p.x=a+nx*(r+EDGE);p.y=b+ny*(r+EDGE);
      const dot=p.vx*nx+p.vy*ny;
      if(dot<-75){p.bump=11;p.think=0}
      p.vx-=nx*dot;p.vy-=ny*dot;
    }
    p.x=clamp(p.x,EDGE,N-EDGE);p.y=clamp(p.y,EDGE,N-EDGE);
    if(p.power)p.power--;
  }
  // This is an input queue. Only move() advances the crayon and paint() claims pixels.
  function trace(path,x,y){
    const q={x:clamp(x,EDGE,N-EDGE),y:clamp(y,EDGE,N-EDGE)};
    const last=path.at(-1),anchor=path.at(-2);
    if(last&&Math.hypot(last.x-q.x,last.y-q.y)<.1)return;
    if(anchor&&Math.hypot(anchor.x-q.x,anchor.y-q.y)<13)path[path.length-1]=q;
    else if(path.length<88)path.push(q);
    else path[path.length-1]=q;
  }
  function follow(p,path){
    while(path.length){
      const q=path[0],d=Math.hypot(q.x-p.x,q.y-p.y);
      if(d<(path.length===1?2:10)){path.shift();continue;}
      if(q.best==null||d<q.best-.25){q.best=d;q.blocked=0;}
      else if(++q.blocked>20){path.shift();continue;}
      return q;
    }
    return null;
  }
  function step(g,target){
    if(!g.solo&&g.tick>=LIMIT)return;
    const targets=g.pens.map(p=>p.id?bot(g,p):target);
    g.pens.forEach((p,i)=>move(g,p,targets[i]));
    for(let i=g.items.length-1;i>=0;i--){
      const item=g.items[i], d=g.pens.map(p=>(item.x-p.x)**2+(item.y-p.y)**2);
      const min=Math.min(...d);
      if(min>20**2)continue;
      g.pens.forEach((p,j)=>{if(d[j]===min)p.power=144});
      g.items.splice(i,1);
    }
    paint(g);
    g.tick++;
    if(g.tick%360===0&&(g.solo||LIMIT-g.tick>120))spawn(g);
  }
  // Run-length encode the actual ownership mask, never trust stored scores.
  function snapshot(g){
    const runs=[];
    for(let i=0,j;i<g.pixels.length;i=j){
      j=i+1;while(g.pixels[j]===g.pixels[i])j++;
      runs.push((j-i)*8+g.pixels[i]);
    }
    const {tick,seed,pens,items}=g;
    return {runs,tick,seed,pens,items};
  }
  function restore(g,s){
    const int=(x,m)=>Number.isInteger(x)&&x>=0&&x<=m;
    const within=(x,m)=>Number.isFinite(x)&&Math.abs(x)<=m;
    if(!s||!int(s.tick,g.solo?1e10:LIMIT-1)||!int(s.seed,4294967295)||
        !Array.isArray(s.runs)||s.runs.length>N*N||!Array.isArray(s.pens)||s.pens.length!==g.pens.length||
        !Array.isArray(s.items)||s.items.length>4)return false;
    for(const [i,p] of s.pens.entries()){
      if(!p||p.id!==i||!within(p.x-MID,MID-EDGE)||!within(p.y-MID,MID-EDGE)||
         !Number.isFinite(p.x)||!Number.isFinite(p.y)||g.walls.some(([a,b,r])=>Math.hypot(p.x-a,p.y-b)<r+EDGE-.001)||
         !within(p.vx,SPEED)||!within(p.vy,SPEED)||!int(p.power,144)||!int(p.bump,11)||!int(p.think,60)||
         (p.goal!==null&&(!p.goal||!within(p.goal.x,700)||!within(p.goal.y,700)||!within(p.goal.speed,1)||p.goal.speed<0))) return false;
    }
    if(s.items.some(p=>!p||!int(p.x,N)||!int(p.y,N)))return false;
    const pixels=new Uint8Array(N*N),count=g.count.map(()=>0);
    let i=0;
    for(const run of s.runs){
      const v=run%8,n=Math.floor(run/8);
      if(!int(run,N*N*8+5)||!n||i+n>N*N||(v!==5&&v>=count.length))return false;
      if(v!==5)count[v]+=n;
      for(let j=0;j<n;j++,i++){
        if((g.pixels[i]===5)!==(v===5))return false;
        pixels[i]=v;
      }
    }
    if(i!==N*N)return false;
    Object.assign(g,{pixels,count,tick:s.tick,seed:s.seed,pens:s.pens,items:s.items});
    return true;
  }
  return {N,FPS,LIMIT,SPEED,maps,courses,boostSpots,rank,points,start,step,trace,follow,paint,snapshot,restore};
})();
if(typeof module!=='undefined')module.exports=Rush;
