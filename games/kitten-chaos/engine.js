/* 600-unit side view. Coordinates at the feet. No random inputs to physics. */
const Paws = (() => {
  'use strict';
  const Hz = 120, floor = 544;
  const types = [
    // half width, height, mass, horizontal impulse speed, friction, bounce
    [26,48,1,392,196,.13], [26,49,.85,414,160,.27],
    [24,48,.74,460,96,.23], [32,48,1.36,358,253,.06]
  ];
  // Seconds, chain goal, swat goal, shelves [left, right, feet, objects, finish], patrols [shelf, speed, phase]
  // m mug, d duck, y yarn, b books. Blue glazed shelves have less friction.
  const plans = [
    [24,2,2,[[92,366,192,'m270 d335'],[199,498,365,'y460']]],
    [24,2,3,[[258,554,152,'d360 m487'],[58,311,292,'y182'],[226,502,422,'b418']]],
    [25,2,4,[[68,407,145,'b161 m260 d359'],[302,545,292,'m462'],[65,294,410,'y230']]],
    [24,2,4,[[48,266,161,'y201'],[322,560,224,'d384'],[161,455,390,'m247 b383']],[[2,132,.7]]],
    [27,2,4,[[100,501,136,'d162 b277 y413'],[42,263,285,'m129'],[316,554,285,'m481'],[166,418,418,'d306']],[[0,148,.68]]],
    [25,2,4,[[42,310,166,'m124 d254'],[297,554,289,'b375 d481'],[62,405,420,'m149 y294']],[[1,-156,.83],[2,117,.4]]],
    [25,3,4,[[56,535,139,'b127 m265 y394 d485',1],[236,467,280,'b389'],[78,317,407,'m160']],[[2,151,.25]]],
    [26,2,5,[[355,554,134,'d480'],[48,274,198,'m106 b207'],[182,483,311,'y268 m401',1],[305,558,432,'d476'],[47,238,424,'y127']],[[2,-186,.6],[4,112,.11]]],
    [28,3,6,[[52,432,141,'b125 m222 d321 y392'],[310,552,278,'m459'],[60,281,293,'b205'],[142,485,423,'y237 d391',1]],[[0,149,.6],[3,-191,.8]]],
    [25,3,5,[[88,512,137,'m144 y251 b363 m463',1],[57,318,274,'d141'],[355,554,303,'m408'],[164,465,423,'b257 d373']],[[1,187,.34],[2,-157,.7],[3,138,.12]]],
    [26,3,6,[[55,280,146,'m120 d205'],[329,558,146,'y397 b483'],[91,510,287,'m169 b295 d419',1],[53,263,430,'m141'],[334,550,430,'d464']],[[0,-153,.74],[1,153,.26],[2,196,.4]]],
    [27,3,6,[[53,543,134,'d117 m218 b315 y421 m503',1],[47,299,282,'b132 y235'],[341,554,282,'m477'],[140,460,426,'d209 b361',1]],[[0,199,.58],[1,-159,.15],[3,-209,.57]]]
  ];
  const clamp = (x,l,r) => Math.min(r,Math.max(l,x));
  function start(level,free=false) {
    const [seconds,chain,par,rows,patrols=[]] = plans[level];
    const items=[], decks=rows.map(([l,r,y,code,ice],i)=>{
      for(const word of code.split(' ')){
        const kind='mdyb'.indexOf(word[0]);
        const [w,h,m,speed,drag,bounce]=types[kind];
        items.push({kind,w,h,m,speed,drag,bounce,x:+word.slice(1),y,v:0,dy:0,on:i,
          done:false,tag:0,angle:0,id:items.length});
      }
      return {l,r,y,ice:!!ice,id:i};
    });
    let bots=patrols.map(([i,v,f])=>{
      const d=decks[i];
      return {i,v,x:d.l+40+(d.r-d.l-80)*f,y:d.y};
    });
    return {level,free,seconds,chain,par,decks,bots,items,cat:{x:104,y:floor,on:-1,dir:1,cool:0,pose:0},
      hits:0,groups:{},best:0,score:0,bumped:0,ticks:0,started:false,result:'',events:[]};
  }
  const remaining = s=>s.seconds-s.ticks/Hz-s.bumped*3;
  const stars = s=>s.free||s.result!=='win'?0:1+Number(s.best>=s.chain)+Number(s.hits<=s.par);
  function select(s,x,y){
    let id=-1,r=53;
    for(const a of s.items) if(!a.done && a.on>=0){
      const dist=Math.hypot(a.x-x,a.y-a.h/2-y);
      if(dist<r){id=a.id;r=dist}
    }
    return id;
  }
  function aim(s,id,delta=0){
    const a=s.items[id], d=s.decks[a?.on];
    if(!d || a.done) return null;
    const manual=Math.abs(delta)>=15;
    const dir=manual?Math.sign(delta):(a.x<(d.l+d.r)/2?-1:1);
    // Discrete bands keep a one-finger shot reproducible across screen densities.
    const distance=Math.abs(delta);
    const speed=!manual?1:distance<30?.65:distance<50?.86:distance<65?1:distance<82?1.24:1.42;
    const x=clamp(a.x-dir*72,d.l+6,d.r-6);
    return {id,dir,speed,x,y:d.y,on:d.id};
  }
  function emit(s,type,x,y,n=0){s.events.push({type,x,y,n})}
  function bat(s,a,p) {
    a.tag=++s.hits;
    a.v=p.dir*a.speed*p.speed;
    a.dy=-32*p.speed;
    a.on=-1;
    emit(s,'bat',a.x-p.dir*20,a.y-25,p.dir);
  }
  function flight(c,p){
    return Math.round(18+Math.hypot(p.x-c.x,p.y-c.y)*.077);
  }
  function patrol(b,d){
    b.x+=b.v/Hz;
    if(b.x<=d.l+38 || b.x>=d.r-38){
      b.x=clamp(b.x,d.l+38,d.r-38);
      b.v=-b.v;
    }
  }
  function unsafe(s,p){
    const b=s.bots.find(b=>b.i===p.on);
    if(!b)return false;
    const test={...b},ticks=flight(s.cat,p);
    if(s.cat.cool>ticks)return false;
    for(let i=0;i<ticks;i++)patrol(test,s.decks[p.on]);
    return Math.abs(test.x-p.x)<54;
  }
  function command(s,p,x,y){
    const c=s.cat;
    if(s.result || c.jump || c.pose>15) return false;
    if(!p){
      const d=s.decks.filter(d=>x>=d.l-24 && x<=d.r+24 && y>d.y-86 && y<=d.y+42)
        .sort((a,b)=>Math.abs(y-a.y)-Math.abs(y-b.y))[0];
      if(!d && y<floor-82) return false;
      p={x:clamp(x,d?d.l+14:36,d?d.r-14:564),y:d?d.y:floor,on:d?d.id:-1,id:-1};
      p.dir=p.x>c.x?1:-1;
    }
    s.started=true;
    c.pose=0;
    c.jump={...p,fromX:c.x,fromY:c.y,t:0,
      duration:flight(c,p)};
    c.dir=Math.abs(p.x-c.x)>40?Math.sign(p.x-c.x):p.dir;
    return true;
  }
  function advanceCat(s){
    const c=s.cat,j=c.jump;
    c.cool=Math.max(0,c.cool-1);
    c.pose=Math.max(0,c.pose-1);
    if(j){
      const t=++j.t/j.duration;
      const arc=Math.min(99,Math.min(j.y,j.fromY)-92,40+j.duration);
      c.x=j.fromX+(j.x-j.fromX)*t;
      c.y=j.fromY+(j.y-j.fromY)*t-4*arc*t*(1-t);
      if(t<1) return;
      c.jump=null;c.x=j.x;c.y=j.y;c.on=j.on;c.dir=j.dir;
    }
    if(!c.cool && s.bots.some(b=>b.i===c.on && Math.abs(b.x-c.x)<54)){
      c.cool=194;c.pose=41;s.bumped++;
      emit(s,'bump',c.x,c.y-78);
      c.jump={x:clamp(c.x-75*c.dir,64,536),y:floor,on:-1,id:-1,dir:c.dir,
        fromX:c.x,fromY:c.y,t:0,duration:40,fall:true};
      return;
    }
    if(j && j.id>=0){
      const a=s.items[j.id];
      if(!a.done && a.on===j.on && Math.abs(a.x-c.x)<112){
        bat(s,a,j);c.pose=34;
      }else emit(s,'miss',c.x,c.y-68);
    }
  }
  function fall(s,a){
    const d=s.decks[a.on];
    a.x+=a.v/Hz;
    if(d){
      const dv=a.drag*(d.ice?.28:1)/Hz;
      a.v=Math.sign(a.v)*Math.max(0,Math.abs(a.v)-dv);
      if(a.x<d.l || a.x>d.r) a.on=-1;
    }
    if(a.x<a.w || a.x>600-a.w){
      a.x=clamp(a.x,a.w,600-a.w);
      a.v=(a.x<300?1:-1)*Math.abs(a.v)*.71;
    }
    if(a.on<0){
      const before=a.y;
      a.dy+=1390/Hz;
      a.y+=a.dy/Hz;
      if(a.dy>0){
        const hit=s.decks.find(k=>k.y>=before && k.y<=a.y && a.x>=k.l && a.x<=k.r);
        if(hit){
          a.y=hit.y;
          if(a.dy>155){
            a.v*=hit.ice?.95:.85;
            emit(s,'land',a.x,a.y);
          }
          a.dy=-a.dy*a.bounce;
          if(a.dy>-60){a.dy=0;a.on=hit.id}
        }else if(a.y>=floor){
          a.done=true;a.y=floor;
          const n=s.groups[a.tag]=(s.groups[a.tag]||0)+1;
          s.best=Math.max(n,s.best);s.score++;
          emit(s,'point',a.x,floor-30,n);
        }
      }
    }
    if(a.kind===2) a.angle+=a.v/Hz/a.w;
    else if(a.on<0)a.angle+=a.v/Hz/52;
    else a.angle*=.84;
  }
  function collide(s,a,b){
    const dx=b.x-a.x, overlap=a.w+b.w-Math.abs(dx);
    if(overlap<=0 || Math.abs(a.y-b.y)>=46) return;
    // Falling onto a prop converts part of vertical momentum to a sideways kick.
    const top=a.y<b.y?a:b,low=top===a?b:a;
    if(low.y-top.y>18 && top.dy>110 && low.on>=0){
      const sign=Math.sign(top.v)||Math.sign(low.x-top.x)||1;
      low.v=clamp(low.v*.4+sign*(Math.abs(top.v)*.55+top.dy*.54)*Math.sqrt(top.m/low.m),-650,650);
      low.tag=top.tag;
      top.dy*=.38;top.v*=.58;
      
      emit(s,'clack',low.x,low.y-40);
      return;
    }
    // Resolve the horizontal normal, distributing penetration by inverse mass.
    const sign=dx>=0?1:-1, mass=a.m+b.m;
    a.x=clamp(a.x-sign*overlap*b.m/mass,a.w,600-a.w);
    b.x=clamp(b.x+sign*overlap*a.m/mass,b.w,600-b.w);
    const closure=(a.v-b.v)*sign;
    if(closure>0){
      const impulse=(1.19+(a.bounce+b.bounce)*.63)*closure/mass;
      if(closure>0&&(!a.tag||!b.tag))a.tag=b.tag=a.tag||b.tag;
      if(closure>24){
        const source=Math.abs(a.v)*a.m>Math.abs(b.v)*b.m?a:b;
        a.tag=b.tag=source.tag || a.tag || b.tag;
        emit(s,'clack',(a.x+b.x)/2,Math.min(a.y,b.y)-32);
      }
      a.v-=sign*impulse*b.m;b.v+=sign*impulse*a.m;
    }
  }
  function objects(s){
    for(const a of s.items)if(!a.done)fall(s,a);
    for(let i=0;i<s.items.length;i++){
      const a=s.items[i];
      if(a.done)continue;
      for(let k=i+1;k<s.items.length;k++){
        const b=s.items[k];
        if(!b.done)collide(s,a,b);
      }
    }
  }
  function preview(s,p){
    const test={...s,items:s.items.map(a=>({...a})),events:[],groups:{...s.groups}};
    const a=test.items[p.id],trace=[];
    bat(test,a,p);
    for(let i=0;i<160;i++){
      objects(test);
      if(i%6===0)for(const item of test.items){
        if(item.tag===test.hits && !item.done && (Math.abs(item.v)>15 || item.on<0))
          trace.push([item.x,item.y-23,i]);
      }
    }
    return trace;
  }
  function step(s){
    if(s.result || !s.started)return;
    s.ticks++;
    for(const b of s.bots)patrol(b,s.decks[b.i]);
    advanceCat(s);objects(s);
    if(s.score===s.items.length&&(s.free||remaining(s)>=0))s.result='win';
    else if(!s.free && remaining(s)<=0)s.result='lost';
  }
  return {start,select,aim,command,step,stars,remaining,unsafe,preview,Hz,plans,floor,clamp};
})();

