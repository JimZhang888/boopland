'use strict';
const Pasture = (() => {
  const W=620,H=700,dt=1/60,R=24,D=23;
  const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const rail=(x,y,w,h)=>({x,y,w,h,type:'rail'});
  const gate=(x,width=230,color=-1,bottom=false)=>({x,width,color,bottom,y:bottom?H-76:76,dir:bottom?1:-1});
  const river=(y,...bridges)=>{
    const blocks=[];
    let left=-40;
    for(const [x,width] of [...bridges,[W+40,0]]){
      blocks.push({x:left,y:y-33,w:x-width/2-left,h:66,type:'water'});
      left=x+width/2;
    }
    return blocks;
  };
  // Goals, time for three stars, time limit, dog, individual starts, obstacles.
  const levels=[
    [[gate(310,314)],10,40,[310,604],[[276,406],[344,406],[310,342]],[]],
    [[gate(420,266)],16,55,[82,560],[[150,366],[216,394],[212,322],[276,342]],[]],
    [[gate(300,268)],22,65,[310,595],[[125,423],[195,387],[430,432],[493,391],[309,322]],[]],
    [[gate(201,244)],25,75,[466,593],[[345,419],[422,433,1],[398,362],[478,376]], [rail(0,308,244,16)]],
    [[gate(307,246)],27,80,[281,641],[[209,504],[274,473],[343,488],[390,542,1],[290,548]],river(332,[310,206])],
    [[gate(173,232,-1,true)],34,100,[305,80],[[186,168],[267,168],[370,184,1],[454,149],[443,223]], [rail(0,302,220,16),rail(427,302,193,16),rail(390,440,16,260)]],
    [[gate(161,224,0),gate(459,224,1)],29,85,[302,588],[[114,473],[187,405],[225,470],[405,431,1],[481,472,1]],[]],
    [[gate(476,222)],37,105,[490,604],[[349,489],[406,537,1],[482,483],[424,445],[119,217]], [...river(344,[170,182]),rail(356,0,16,168)]],
    [[gate(137,219,1),gate(483,219,0)],42,110,[310,603],[[110,428],[187,469],[168,369],[450,402,1],[513,465,1],[432,505,1]], [rail(302,0,16,279)]],
    [[gate(303,224,-1,true)],45,115,[185,62],[[108,184],[171,211],[131,266,1],[432,184],[501,213],[444,251,1]], [...river(361,[137,163],[478,168]),rail(301,0,16,205)]],
    [[gate(163,223,0),gate(458,226,1,true)],49,125,[310,353],[[130,491,1],[187,543,1],[146,596,1],[479,122],[423,177],[489,205]], [rail(0,343,195,16),rail(425,343,195,16)]],
    [[gate(158,216,1),gate(470,213,0)],56,140,[306,626],[[113,517],[186,465],[236,526,1],[402,502,1],[474,552],[502,464,1],[315,238]], [...river(367,[299,186]),rail(301,0,16,160)]]
  ].map(([pens,gold,limit,dog,start,walls],i)=>{
    walls=walls.slice();
    for(const p of pens)for(const side of [-1,1])walls.push(rail(p.x+side*p.width/2-7,p.bottom?H-90:0,14,90));
    for(const p of pens){
      const y=p.bottom?H-90:75;
      const left=p.x-p.width/2,right=p.x+p.width/2;
      if(left<108)walls.push(rail(0,y,left,15));
      if(W-right<108)walls.push(rail(right,y,W-right,15));
    }
    return {id:i,pens,gold,silver:Math.floor((gold+limit)*.5),limit,dog,start,walls};
  });

  function pad(b,r){
    return {x:b.x-r,y:b.y-r,w:b.w+2*r,h:b.h+2*r};
  }
  function inside(p,b){
    return p.x>b.x && p.x<b.x+b.w && p.y>b.y && p.y<b.y+b.h;
  }
  // Separate on the shallowest axis. At 60 Hz every body moves less than its radius.
  function resolve(p,blocks,r){
    for(const b of blocks){
      if(!inside(p,b)) continue;
      const m=Math.min(p.x-b.x,b.x+b.w-p.x,p.y-b.y,b.y+b.h-p.y);
      if(m===p.x-b.x)p.x=b.x;
      else if(m===b.x+b.w-p.x)p.x=b.x+b.w;
      else if(m===p.y-b.y)p.y=b.y;
      else p.y=b.y+b.h;
    }
    p.x=clamp(p.x,r,W-r);p.y=clamp(p.y,r,H-r);
  }
  function clear(a,b,blocks){
    const dx=b.x-a.x,dy=b.y-a.y;
    for(const r of blocks){
      if(Math.max(a.x,b.x)<=r.x || Math.min(a.x,b.x)>=r.x+r.w ||
        Math.max(a.y,b.y)<=r.y || Math.min(a.y,b.y)>=r.y+r.h)continue;
      if(!dx || !dy)return false;
      const x0=(r.x-a.x)/dx,x1=(r.x+r.w-a.x)/dx,y0=(r.y-a.y)/dy,y1=(r.y+r.h-a.y)/dy;
      if(Math.max(Math.min(x0,x1),Math.min(y0,y1),0)<Math.min(Math.max(x0,x1),Math.max(y0,y1),1))return false;
    }
    return true;
  }
  // Shortest visible path via padded fence corners and bridge mouths.
  function route(start,end,blocks){
    if(clear(start,end,blocks))return [end];
    const points=[start,end];
    for(const b of blocks)for(const x of [b.x-2,b.x+b.w+2])for(const y of [b.y-2,b.y+b.h+2]){
      if(x>D && x<W-D && y>D && y<H-D && !blocks.some(r=>inside({x,y},r)))points.push({x,y});
    }
    const cost=points.map(()=>Infinity),prev=[],used=[];
    cost[0]=0;
    for(;;){
      let k=-1;
      for(let j=0;j<points.length;j++)if(!used[j] && cost[j]<Infinity && (k<0 || cost[j]<cost[k]))k=j;
      if(k<0)return [];
      if(k===1)break;
      used[k]=true;
      for(let j=1;j<points.length;j++){
        if(used[j])continue;
        const c=cost[k]+distance(points[j],points[k]);
        if(c<cost[j] && clear(points[j],points[k],blocks)){cost[j]=c;prev[j]=k;}
      }
    }
    const path=[];
    for(let i=1;i;i=prev[i])path.unshift(points[i]);
    return path;
  }
  const body=([x,y,black=0],id)=>({x,y,id,black,vx:0,vy:0,face:x>310?-1:1,phase:id*2,fear:0,home:false});
  class Field {
    constructor(id,practice=false){
      const l=this.level=levels[id];
      this.practice=practice;this.crouched=false;
      this.frames=0; this.shocks=0; this.result=''; this.saved=0;
      this.dog=body(l.dog,-1);this.flock=l.start.map(body);
      this.rocks=l.walls.map(b=>pad(b,R));
      this.banks=l.walls.map(b=>pad(b,D));
      this.path=[];
      this.events=[];
    }
    get time(){return this.frames*dt;}
    get stars(){
      return this.practice || this.result!=='won'?0:this.time<=this.level.gold?3:this.time<=this.level.silver?2:1;
    }
    aim(x,y){
      if(!Number.isFinite(x)||!Number.isFinite(y)||this.result)return;
      const p={x:clamp(x,D,W-D),y:clamp(y,D,H-D)};
      resolve(p,this.banks,D);
      this.path=route(this.dog,p,this.banks);
      // A tap behind a closed wing of the pen should still lead to the fence.
      if(!this.path.length && (p.y<114||p.y>H-114)){
        p.y=p.y<114?118:H-118;
        resolve(p,this.banks,D);this.path=route(this.dog,p,this.banks);
      }
    }
    runDog(){
      const d=this.dog;
      while(this.path.length>1 && clear(d,this.path[1],this.banks))this.path.shift();
      const p=this.path[0],dist=p?distance(p,d):0;
      const speed=Math.min(this.crouched?162:392,dist/dt);
      d.vx=dist?(p.x-d.x)*speed/dist:0;
      d.vy=dist?(p.y-d.y)*speed/dist:0;
      if(p&&dist<=speed*dt+1e-7)this.path.shift();
      d.x+=d.vx*dt;d.y+=d.vy*dt;
      resolve(d,this.banks,D);
      if(Math.abs(d.vx)>18)d.face=Math.sign(d.vx);
      d.phase+=speed*dt/24;
    }
    steer(s){
      const d=this.dog,dist=distance(d,s);
      const reach=this.crouched?94:198;
      const visible=dist<reach&&clear(d,s,this.level.walls);
      const pressure=visible?clamp((reach-dist)/(this.crouched?95:116),0,1):0;
      const close=visible&&dist<(this.crouched?(s.black?52:38):(s.black?79:59));
      if(close && s.fear<=0){
        this.events.push({kind:'shock',x:s.x,y:s.y});this.shocks++;
      }
      s.fear=close?.52:Math.max(0,s.fear-dt);
      let nx=0,ny=0,ax=0,ay=0,count=0,fx=0,fy=0;
      for(const t of this.flock){
        if(s===t||t.home)continue;
        const r=distance(s,t);
        if(r>165 || !clear(s,t,this.level.walls))continue;
        const dx=t.x-s.x,dy=t.y-s.y;
        if(r<63){
          const push=(63-r)*3.7/Math.max(1,r);
          fx-=dx*push;fy-=dy*push;
        }
        if(this.level.pens.length===1 || s.black===t.black){
          nx+=dx;ny+=dy;ax+=t.vx;ay+=t.vy;count++;
        }
      }
      if(count){
        nx/=count;ny/=count;ax/=count;ay/=count;
        const pull=(s.black?.34:.58)*clamp((Math.hypot(nx,ny)-52)/42,0,1);
        fx+=nx*pull+ax*.24;fy+=ny*pull+ay*.24;
      }
      // Members under light pressure follow the flock's shared escape direction.
      if(pressure){
        const blend=s.fear?0:s.black?.38:.82;
        const dx=s.x-d.x+nx*blend,dy=s.y-d.y+ny*blend;
        const force=pressure*(s.fear?224:s.black?156:140)/Math.max(1,Math.hypot(dx,dy));
        fx+=dx*force;fy+=dy*force;
      }else{
        fx+=Math.sin(this.time*.84+s.id*2.8)*6;
        fy+=Math.sin(this.time*.92+s.id*5.2)*5;
      }
      // Keep a buffer at walls. When pressed against one, peel off tangentially.
      const avoid=(gap,x,y,tx,ty)=>{
        if(gap>=46)return;
        const a=(46-gap)/46,push=-(fx*x+fy*y);
        fx+=x*a*65;fy+=y*a*65;
        if(push>25){
          const slide=push*a*.82;
          fx+=tx*slide;fy+=ty*slide;
        }
      };
      const pen=this.level.pens.find(p=>p.color<0||p.color===s.black);
      const px=Math.sign(pen.x-s.x)||1;
      const py=pen.dir;
      const near=Math.abs(s.x-pen.x)<pen.width/2-20;
      avoid(s.x-R,1,0,0,py);avoid(W-R-s.x,-1,0,0,py);
      if(!near||pen.bottom)avoid(s.y-R,0,1,px,0);
      if(!near||!pen.bottom)avoid(H-R-s.y,0,-1,px,0);
      for(const b of this.rocks){
        const dx=s.x-clamp(s.x,b.x,b.x+b.w),dy=s.y-clamp(s.y,b.y,b.y+b.h);
        const gap=Math.hypot(dx,dy);
        if(gap>=46)continue;
        const sx=b.x<0?1:b.x+b.w>W?-1:s.x<b.x+b.w/2?-1:1;
        const sy=b.y<0?1:b.y+b.h>H?-1:s.y<b.y+b.h/2?-1:1;
        if(!dx)avoid(gap,0,s.y<=b.y?-1:1,sx,0);
        else if(!dy)avoid(gap,Math.sign(dx),0,0,sy);
        else avoid(gap,dx/gap,dy/gap,0,0);
      }
      for(const p of this.level.pens){
        const gap=(p.y-s.y)*p.dir;
        if(gap>117 || Math.abs(s.x-p.x)>=p.width/2-14)continue;
        if(p===pen){
          // Lambs can see the safe pen only on the approach side of its posts.
          const a=clamp((117-gap)/67,0,1);
          fx+=clamp((p.x-s.x)*1.6,-98,98)*a;
          fy+=p.dir*146*a;
        }else if(gap<80)fy-=p.dir*190;
      }
      const k=Math.min(1,(s.fear?220:159)/Math.max(1,Math.hypot(fx,fy)));
      s.dx=fx*k;s.dy=fy*k;
    }
    tick(){
      if(this.result)return;
      this.frames++;
      this.runDog();
      const active=this.flock.filter(s=>!s.home);
      for(const s of active)this.steer(s);
      for(const s of active){
        s.vx+=(s.dx-s.vx)*.142;s.vy+=(s.dy-s.vy)*.142;
        s.x+=s.vx*dt;s.y+=s.vy*dt;
        if(Math.abs(s.vx)>17)s.face=Math.sign(s.vx);
        s.phase+=Math.hypot(s.vx,s.vy)*dt/16;
        resolve(s,this.rocks,R);
      }
      for(let pass=0;pass<3;pass++)for(const s of active){
        for(const t of active){
          if(s.id>=t.id)continue;
          const r=distance(s,t);
          if(r>=2*R)continue;
          const push=(2*R-r)*.5;
          const x=r?(s.x-t.x)/r:1,y=r?(s.y-t.y)/r:0;
          s.x+=x*push;s.y+=y*push;t.x-=x*push;t.y-=y*push;
          resolve(s,this.rocks,R);resolve(t,this.rocks,R);
        }
      }
      for(const s of active){
        for(const p of this.level.pens){
          if(Math.abs(s.x-p.x)>=p.width/2-20 || (s.y-p.y)*p.dir<0)continue;
          if(p.color>=0 && s.black!==p.color){
            s.y=p.y;s.vy=-p.dir*90;
          }else{
            s.home=true;this.saved++;
            this.events.push({kind:'entry',x:s.x,y:s.y,black:s.black});
          }
        }
      }
      if(this.saved===this.flock.length)this.result='won';
      else if(!this.practice && this.frames>=this.level.limit*60)this.result='lost';
    }
  }
  return {Field,levels,W,H,dt,R,D,inside,clear,route,distance,clamp};
})();
if(typeof module!=='undefined')module.exports=Pasture;
