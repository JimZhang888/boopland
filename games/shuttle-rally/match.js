// Distances in metres. Each flight and its landing cue use the same fixed-step samples.
const Rally = (() => {
  'use strict';
  const Hz=120, net=1.52, line=6.7, short=1.98;
  const clamp=(x,l,h)=>Math.min(h,Math.max(l,x));
  // reaction, speed, base, preferred drop / smash, dispersion
  const clubs=[
    [.29,3.15,4.55,.16,.06,.34],
    [.22,4.05,3.2,.62,.17,.24],
    [.18,4.65,4.35,.27,.81,.18],
    [.13,5.25,3.9,.38,.54,.11],
    [.2,4,4,0,0,0]
  ];
  const drills=[[0,5.75,4.9],[1,1.05,3.2],[2,4.45,5.7],[1,2.1,5.4],[0,4.65,3],[2,5.75,4.9],[0,6.3,3.6],[1,.68,5.9],[2,3.8,3.7]];
  function trace(start,height,u,v,points){
    let x=-start,y=height,cross=0,peak=y;
    for(let i=0;i<470;i++){
      // Symplectic Euler with quadratic drag. Interpolate the two event planes.
      const damping=1-.155*Math.sqrt(u*u+v*v)/Hz;
      u*=damping; v=damping*v-9.81/Hz;
      const dx=u/Hz,dy=v/Hz;
      if(x<0 && x+dx>=0) cross=y-dy*x/dx;
      if(y+dy<=0){
        x-=dx*y/dy;
        if(points)points.push({x,y:0});
        break;
      }
      x+=dx; y+=dy;
      peak=Math.max(peak,y);
      if(points)points.push({x,y});
    }
    return {x,cross,peak};
  }
  function path(start,y,target,type,quality=1){
    // For a chosen elevation solve range first. For low strokes bracket the
    // elevation again, trading speed for the minimum clearance at the tape.
    let u,v,probe;
    function range(vertical){
      v=vertical;
      let lo=.02,hi=54;
      for(let i=0;i<14;i++){
        u=(lo+hi)*.5;
        probe=trace(start,y,u,v);
        if(probe.x<target)lo=u;else hi=u;
      }
    }
    if(type===0){
      range(10.7);
      if(probe.cross<1.65)range(12.8);
    }
    else{
      const clearance=type===1?1.78:1.7;
      let low=type===1?-.9:-9,high=12;
      for(let i=0;i<11;i++){
        range((high+low)/2);
        if(probe.cross<clearance || u>(type===2?35:13))low=v;
        else high=v;
      }
      range(high);
      // A mistimed soft stroke can catch the tape.
      v-=Math.max(0,.7-quality)*(type===1?1.85:1.45);
    }
    const points=[{x:-start,y}];
    return {...trace(start,y,u,v,points),points,u,v};
  }
  function setup(mode=1,level=0,seed=Date.now()){
    const s={mode,level,seed:seed>>>0,score:[0,0],server:mode===0?1:0,
      best:0,perfect:0,hits:0,shots:[0,0,0],last:null,streak:0};
    ready(s);return s;
  }
  function ready(s){
    s.phase='ready'; s.age=0; s.count=0; s.msg='';s.queue=null;s.cool=0;
    s.players=[0,1].map(i=>({x:i===s.server?3.6:4.05,speed:0,step:0,tired:0,swing:null}));
    s.flight=null;s.ball={x:s.server?2.72:-2.72,y:1.02};
  }
  function random(s){
    s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;
    return s.seed/4294967296;
  }
  const drill=s=>drills[Math.min(8,s.score[0]+s.score[1]-(s.phase==='point'?1:0))];
  const won=([a,b])=>Math.max(a,b)>=7 || (Math.max(a,b)>=5 && Math.abs(a-b)>=2);
  const defaults=[5.85,1.12,4.55];
  function aim(type,delta,serve=false){
    return clamp((serve&&type===1?2.32:defaults[type])+delta,serve?1.42:.48,7.12);
  }
  function contact(s){
    const f=s.flight;
    if(!f)return false;
    const i=1-f.by;
    const ahead=s.players[i].x-(i?1:-1)*s.ball.x, h=s.ball.y;
    return (i?1:-1)*s.ball.x>.04 && h>=.32 && h<=2.68 &&
      ahead>-.1 && ahead<1.64 && Math.hypot(ahead,h-1.24)<1.77;
  }
  function plan(s,f){
    const cpu=!f.by;
    const [lag,pace]=cpu?clubs[s.level]:[.08,5.95];
    const p=s.players[1-f.by];
    const speed=pace*(1-p.tired*.43);
    let best=Infinity;
    f.intercept=f.points.length-1;f.goal=clamp(f.x+.6,1,6.86);
    for(let j=1;j<f.points.length;j++){
      let b=f.points[j];
      if(b.x<.1 || b.y>2.72 || b.y<.32 || b.y<f.points[j-1].y && b.y<1.42 && b.x<.5)continue;
      const goal=clamp(b.x+.88,1,6.86);
      const distance=Math.abs(p.x-goal);
      const delay=Math.max(0,distance-(j/Hz-lag-.06)*speed);
      const cost=Math.abs(b.y-2.18)+delay*3+(b.x<.78?.95:0)+j*.001;
      if(cost<best){
        best=cost;f.intercept=j;f.goal=goal;
      }
    }
    f.distance=Math.abs(f.goal-p.x);
    f.reaction=lag+p.tired*.22; f.speed=speed;
    if(cpu){
      // Repeated drops let even a slow opponent anticipate the net.
      const repeated=s.streak>1 && (s.level>=2 || f.type===1);
      f.aiTick=f.intercept+Math.round((random(s)-.28)*[26,19,12,7,0][s.level]);
      f.reaction*=repeated?.55:1;
    }
  }
  function launch(s,by,type,target,q){
    const sign=by?-1:1;
    const serve=!s.flight;
    const flight=path(-s.ball.x*sign,s.ball.y,target,type,q);
    Object.assign(flight,{by,type,serve,tick:0,q,target});
    s.flight=flight; s.phase='play';s.age=0;s.count++;s.queue=null;s.cool=0;
    s.best=Math.max(s.count,s.best);
    if(!by){
      s.hits++;s.shots[type]++;
      if(!serve&&q>.9)s.perfect++;
      s.streak=type===s.last?s.streak+1:1;s.last=type;
    }
    plan(s,flight);
    const p=s.players[by];
    p.tired=Math.min(1,p.tired+(type===2?.107:.046));
    p.swing={t:0,dx:p.x+s.ball.x*sign,dy:s.ball.y,type};
  }
  function serve(s,type=0,delta=0){
    if(s.phase!=='ready')return;
    if(s.server){
      const feed=!s.mode;
      const pick=feed?0:+(random(s)<clubs[s.level][3]*.77);
      launch(s,1,pick,feed?drill(s)[2]:pick?2.36+random(s)*.6:5.25+random(s)*1.02,1);
    }else launch(s,0,type===1?1:0,aim(type===1?1:0,delta,true),1);
  }
  function windowAt(s){
    const f=s.flight;
    return f&&f.by?f.tick-f.intercept:-999;
  }
  function hit(s,type,delta){
    const timing=windowAt(s),low=s.ball.y<1.88&&type===2;
    if(low) type=0;
    const q=clamp(1-Math.max(0,Math.abs(timing)-5)/29,0,1);
    const offset=(1-q)*(timing>0?-1.28:1.18);
    let target=aim(type,delta);
    if(low)target=4.1;
    else target=clamp(target+offset,.34,7.48);
    launch(s,0,type,target,q);
    s.msg=low?'low':q>.90?'sweet':q<.62?timing<0?'early':'late':['clear','drop','smash'][type];
  }
  function input(s,type,delta=0){
    if(!Number.isInteger(type)||type<0||type>2||!Number.isFinite(delta))return;
    if(s.phase==='ready')return serve(s,type,delta);
    if(s.phase!=='play'||!s.flight.by||s.cool>0||s.queue)return;
    // Commit to the swing on this return. A held shot only commits on release.
    if(s.mode && s.flight.swung)return;
    if(s.mode)s.flight.swung=true;
    if(contact(s))return hit(s,type,delta);
    if(windowAt(s)>=(s.mode?-14:-25) && windowAt(s)<3){
      s.queue={type,delta};return;
    }
    s.msg=windowAt(s)<0?'early':'late';s.cool=s.mode?s.flight.points.length:23;
    s.players[0].swing={t:0,dx:1.4,dy:1.65,type};
  }
  function cpuReturn(s){
    const f=s.flight, l=s.level;
    const [,,,drop,smash,spread]=clubs[l];
    const reach=Math.abs(s.players[1].x-f.goal);
    const pressure=reach*.68+Math.max(0,f.tick-f.intercept)/45+f.distance*.065;
    const risk=pressure+random(s)*spread+s.players[1].tired*(.38+random(s)*.45)+Math.max(0,s.count-14)*.069;
    let type=s.ball.y>=1.96&&random(s)<smash?2:random(s)<drop?1:0;
    const near=s.players[0].x<3.55;
    if(l===3 && random(s)<.7)type=near?(s.ball.y>2?2:0):(s.ball.y>2&&random(s)<.43?2:1);
    if(s.last===1 && s.streak>1 && s.ball.y>1.82)type=2;
    if(l===3&&s.streak>=2&&s.last===0&&s.players[0].x>3.9&&random(s)<.38)type=1;
    if(pressure>.7 || s.ball.y<.98)type=0;
    // With time to set up, a player expecting another drop can play
    // into the open court. A stretched opponent still has to lift.
    const counter=l>0&&s.last===1&&s.streak>=3&&pressure<.55&&s.ball.y>=.98&&random(s)<.25+l*.18;
    if(counter)type=near?(s.ball.y>1.9?2:0):1;
    let target=counter?(near?6.25:.8):(type===0?6.08:type===1?1.05:near?6.15:3.85);
    target+= (random(s)-.5)*(spread*3+.53);
    if(!counter&&risk>.66)target+=(risk-.66)*(1.14+random(s)*.78);

    launch(s,1,type,clamp(target,.6,7.45),clamp(1-risk*(counter?.5:.64),.24,1));
    s.msg=['clear','drop','smash'][type];
  }
  function result(s,reason){
    const f=s.flight, good=reason==='in';
    let winner=good?f.by:1-f.by;
    if(!s.mode){
      const [type,x]=drill(s);
      if(f.by)reason='miss';
      else if(good)reason=type!==f.type?'wrong':Math.abs(f.x-x)<=.67?'bull':'wide';
      winner=reason==='bull'?0:1;
    }
    s.score[winner]++;
    s.reason=reason;s.winner=winner;s.phase='point';s.age=0;
    s.server=s.mode?winner:1;
    s.done=s.mode?won(s.score):s.score[0]+s.score[1]>=drills.length;
  }
  function step(s){
    if(s.phase==='ready'||s.phase==='end')return;
    s.age++;
    for(const p of s.players)if(p.swing&&++p.swing.t>46)p.swing=null;
    if(s.phase==='point'){
      if(s.age>140){
        if(s.done)s.phase='end';
        else ready(s);
      }
      return;
    }
    const f=s.flight, sign=f.by?-1:1, prev=f.points[f.tick],b=f.points[++f.tick];
    s.ball={x:b.x*sign,y:b.y};
    if(prev.x<0&&b.x>=0&&f.cross<=net){
      s.ball={x:0,y:f.cross};return result(s,'net');
    }
    const fault=f.serve&&f.x<short || f.x>line || f.x<=0;
    if(f.tick===f.points.length-1)return result(s,fault?f.x>line?'out':f.x<=0?'net':'short':'in');
    for(let i=0;i<2;i++){
      const p=s.players[i],receiving=i!==f.by;
      const cover=s.last===1 ? Math.min(s.streak*.68,1.85) : 0;
      const goal=receiving?f.goal:i?Math.max(1.8,clubs[s.level][2]-cover):3.95;
      const wait=receiving?f.reaction:f.type===2?.36:.20;
      const speed=receiving?f.speed:2.72;
      const desired=f.tick<wait*Hz?0:clamp((goal-p.x)*14,-speed,speed);
      p.speed+=clamp(desired-p.speed,-.35,.35);
      p.x=clamp(p.x+p.speed/Hz,.86,6.94);
      p.tired=Math.min(1,p.tired+Math.abs(p.speed)*.012/Hz);
      p.step+=Math.abs(p.speed)*.035;
    }
    if(s.cool>0)s.cool--;
    if(s.queue && contact(s))hit(s,s.queue.type,s.queue.delta);
    else if(!f.by && s.mode && !fault && f.tick>=f.aiTick && contact(s))cpuReturn(s);
  }
  return {Hz,net,line,short,clubs,drills,drill,won,path,setup,ready,input,step,windowAt,contact,aim,clamp};
})();
if(typeof module!=='undefined')module.exports=Rally;

