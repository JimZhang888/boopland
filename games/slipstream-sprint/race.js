/* A wheel's x coordinate is the distance covered by its leading edge, in metres.
   Lane 0 is the far side of the road. All clocks here are race seconds. */
(() => {
  'use strict';
  const STEP = 1/120, BODY = 1.95, SHIFT = .31;
  const clamp = (v,a,b) => Math.max(a,Math.min(v,b));
  // Section = start, crosswind (lanes), tailwind, gradient.
  // Rider = starting gap, lane, pace, final attack distance, attack pace,
  // planned cuts, short pulls [from,to,extra velocity], climbing bonus.
  const flat = [0,0,0,0];
  function course(m,cap,legs,pack,base=9.42) {
    return {m,cap,base,lanes:pack.length===1?2:3, legs:legs.map(([x,side,wind,hill])=>({x,side,wind,hill})),pack};
  }
  const tracks = [
    course(100,3,[flat],[[2.65,0,10,21,12.7]]),
    course(135,4.25,[[0,0,1,0]],[[2.85,0,10.15,42,13.55]]),
    course(155,3.15,[flat,[38,1,0,0],[105,0,0,0]],[
      [2.7,1,10.34,30,12.85],[1,0,9.98,47,11.7,[],[[40,75,.68]]]]),
    course(175,3.25,[flat,[46,0,-1,0],[118,0,0,0]],[
      [2.7,1,10.24,36,13.18,[[42,0],[114,1]]],[.6,2,10.16,25,13.8,[[86,1]]]]),
    course(190,3.45,[flat,[42,0,0,1],[113,0,1,-1],[152,0,0,0]],[
      [2.8,1,10.35,33,13.14,[[132,0]],[], -.62],[1,2,10.13,29,12.4,[],[],.92],[4,0,9.8,52,11.82,[[55,1]]]]),
    course(210,3.55,[[0,-1,0,0],[63,1,0,0],[135,0,1,0]],[
      [2.8,1,10.46,42,13.65,[],[[95,131,.56]]],[.4,2,10.15,54,12.15,[[95,1]]],[5.2,0,10.05,22,13.8,[[85,1]]]]),
    course(218,4.24,[flat,[54,0,1,-1],[120,-1,0,0],[169,0,-1,1]],[
      [2.8,1,10.31,46,13.36,[[88,2]],[[45,105,.86]],-.9],[3.8,0,10.25,41,12.92,[[80,1]],[],.68],[.9,2,10.45,22,14.1,[[42,1],[105,2]]]]),
    course(246,3.4,[flat,[37,1,-1,0],[99,0,0,1],[145,-1,0,-1],[197,0,0,0]],[
      [2.8,1,10.17,33,13.61,[[79,0]],[[35,65,1.15]]],[1,2,10.32,38,13,[[117,1]],[],.86],[4.9,0,10.33,36,13.7,[[85,1],[154,2]],[[164,199,.9]],-.73]]),
    course(260,3.75,[[0,0,-1,0],[50,0,0,1],[103,1,0,0],[159,-1,1,-1],[211,0,-1,0]],[
      [2.6,1,10.44,42,13.27,[[37,0],[148,1]],[[130,166,.8]],-.65],[.8,2,10.42,33,13.3,[[102,1],[159,2]],[],.65],[4.9,0,10.25,49,13.39,[[70,1],[169,0]],[[155,195,1.15]]]]),
    course(300,3.8,[flat,[45,-1,0,0],[94,0,-1,1],[153,1,0,0],[202,0,1,-1],[248,-1,0,0]],[
      [2.7,1,10.53,40,13.62,[[72,2],[151,1]],[[55,85,.65]],-.65],[.5,0,10.45,38,13.25,[[131,1]],[[148,188,.7]],.77],[5.15,2,10.33,49,13.68,[[87,1],[154,0],[221,1]],[[204,241,.99]],-.78]])
  ];
  function segment(c,x) {
    let i=c.legs.length-1;
    while(i>0 && c.legs[i].x>x)i--;
    return c.legs[i];
  }
  function init(id) {
    const c=tracks[id];
    const row=(i,x,l)=>({id:i,x,tip:x,v:10,l,from:l,to:l,shift:0,turn:0,plan:0,
      phase:i*2,pose:0,throw:0,hot:false,done:0});
    const s={id,t:0,bikes:[row(0,0,id===1?0:1),...c.pack.map(([x,l],i)=>row(i+1,x,l))],
      reserve:0,window:0,surge:0,
      e:id<2?.32:.78,dr:0,behind:0,rest:0,held:false,down:false,block:0,
      launch:0,spent:0,drafted:0,passes:0,oldRank:c.pack.length+1,photo:null,toast:'',notice:0,splits:[0]};
    const d=draft(s);s.dr=d.strength;s.behind=d.id;
    return s;
  }
  // The green ribbon is sampled with the same centre and reach as this model.
  const reach = sec => 6.35-sec.wind*.78;
  const slip = (gap,sec) => sec.side*clamp((gap-1.18)/1.42,0,1);
  function draft(s) {
    const p=s.bikes[0], sec=segment(tracks[s.id],p.x);
    let strength=0,id=0,gap=0;
    for(const b of s.bikes.slice(1)){
      const dx=b.x-p.x;
      if(dx<BODY-.01||dx>reach(sec))continue;
      const dy=Math.abs(p.l-b.l-slip(dx,sec));
      const k=clamp((.72-dy)/.44,0,1)*clamp((reach(sec)-dx)/2.4,0,1);
      if(k>strength){strength=k;id=b.id;gap=dx}
    }
    return {strength,id,gap};
  }
  function occupies(b,l) {return b.to===l || b.from===l}
  function room(s,b,l){
    return l>=0 && l<tracks[s.id].lanes && !s.bikes.some(o=>o!==b&&occupies(o,l)&&
      Math.abs(o.x-b.x)<BODY+.12+Math.max(0,Math.sign(o.x-b.x)*(b.v-o.v))*.23);
  }
  function signal(s,key,duration=.8){s.toast=key;s.notice=duration}
  function move(s,b,l) {
    if(b.shift||l===b.to||l<0||l>=tracks[s.id].lanes)return false;
    if(!room(s,b,l)){
      if(!b.id)signal(s,'busy');
      return false;
    }
    b.from=b.to;b.to=l;b.shift=SHIFT;
    return true;
  }
  function steer(s,d) {
    const p=s.bikes[0];
    if(p.shift && p.shift<.15){s.queue=d;return}
    if(move(s,p,p.to+d)){
      // A manual exit opens a sprint window once both wheels clear the lane.
      s.window=!s.classic&&s.reserve===1&&!s.held?SHIFT+.82:0;
      s.reserve=0;s.notice=0;
    }
  }
  function press(s,on){
    if(on===s.down)return;
    s.down=on;
    if(!on){s.held=false;s.surge=0;return}
    if(s.rest>0||s.e<.11){signal(s,'rest');return}
    s.surge=s.window>0&&!s.bikes[0].shift?1.14:0;
    s.reserve=s.window=0;
    s.held=true;
    s.waiting=true;
    s.notice=0;
  }
  function findFront(s,b){
    let ahead;
    for(const o of s.bikes){
      if(o===b||o.x<=b.x||!(occupies(o,b.to)||occupies(o,b.from)))continue;
      if(!ahead||o.x<ahead.x)ahead=o;
    }
    return ahead;
  }
  function pass(s,p){
    if(p.shift)return;
    const f=findFront(s,p);
    if(!f || f.x-p.x>4.25)return;
    const score=l=>s.bikes.reduce((d,b)=>b!==p&&occupies(b,l)&&b.x>p.x?Math.min(d,b.x-p.x):d,50);
    const choices=[p.to+1,p.to-1].filter(l=>room(s,p,l)).sort((a,b)=>score(b)-score(a));
    if(choices.length && score(choices[0])>f.x-p.x+.15)move(s,p,choices[0]);
  }
  function rank(s) {
    const p=s.bikes[0];
    return 1+s.bikes.slice(1).filter(b=>p.done?b.done && b.done<p.done:b.tip>p.tip).length;
  }
  function drain(sec){return 1-.14*sec.wind+.17*sec.hill}
  function plan(s,b,c,sec){
    const [,,pace,kick,top,cuts=[],pulls=[],climb=0]=c.pack[b.id-1];
    const a=cuts[b.plan];
    b.turn=0;
    if(a && b.x>a[0]-10){
      const dir=Math.sign(a[1]-b.to);
      if(dir && !b.shift)b.turn=dir;
      if(b.x>a[0]){
        if(!dir || b.x>a[0]+15)b.plan++;
        else if(move(s,b,b.to+dir))b.turn=0;
      }
    }
    const sprint=c.m-b.x<=kick, pulse=pulls.find(([x,y])=>b.x>x&&b.x<y);
    b.hot=sprint||!!pulse;
    return (sprint?top:pace+(pulse?.[2]||0))+Math.max(sec.hill,0)*climb;
  }
  function control(s,c,p,sec,dt){
    if(s.queue && !p.shift){steer(s,s.queue);s.queue=0}
    if(s.held)pass(s,p);
    const d=draft(s);
    s.dr=d.strength;s.behind=d.id;
    const f=findFront(s,p);
    const jam=f&&!p.shift&&f.x-p.x<2.46;
    s.block=s.held&&jam?1:0;
    s.rest=Math.max(0,s.rest-dt);
    p.hot=s.held&&!jam;
    s.window=Math.max(0,s.window-dt);
    if(!p.hot)s.surge=0;
    else s.surge=Math.max(0,s.surge-dt);
    if(!s.rest&&!s.held&&!p.shift&&d.strength>.74)
      s.reserve=Math.min(1,s.reserve+dt*d.strength/1.35);
    else s.reserve=Math.max(0,s.reserve-dt*2.5);
    if(p.hot){
      if(s.waiting){s.launch=c.m-p.x;s.waiting=false}
      s.e=Math.max(0,s.e-dt*drain(sec));
      if(!s.e){s.held=false;s.rest=2.15;s.spent=c.m-p.x}
      return 14.37+1.55*Math.min(1,s.surge*2.5)+(s.id>=6?.56:s.id>=2?.17:0);
    }
    if(!s.rest){
      s.e=clamp(s.e+dt*(d.strength*(s.id<2?.72:.57)+.058-.14*(sec.wind<0&&!d.id)),0,c.cap);
      s.drafted+=d.strength*dt;
    }
    const pace=s.rest?6.52:c.base+(s.id>=5?.32:0);
    const pull=d.id?clamp(s.bikes[d.id].v-(sec.wind*1.14-sec.hill*1.96)+(d.gap-2.58)*1.25,10.43,11.62):pace;
    return pace+(pull-pace)*d.strength*(s.rest?.45:1);
  }
  function step(s){
    const dt=STEP,c=tracks[s.id],p=s.bikes[0];
    if(p.done)return;
    s.notice=Math.max(0,s.notice-dt);
    for(const b of s.bikes){
      if(b.shift){
        b.shift=Math.max(0,b.shift-dt);
        const u=1-b.shift/SHIFT;
        b.l=b.from+(b.to-b.from)*u*u*(3-2*u);
        if(!b.shift)b.from=b.to;
      }
      const sec=segment(c,b.x);
      const base=b.id?plan(s,b,c,sec):control(s,c,b,sec,dt);
      const target=base+sec.wind*1.14-sec.hill*1.96;
      b.v+=clamp((target-b.v)*4.6,-7,b.hot?7.7:4.8)*dt;
      b.pose+=(Number(b.hot)-b.pose)*dt*8;
    }
    // Advance the front wheels first. Both lanes are reserved until a cut ends.
    const order=s.bikes.slice().sort((a,b)=>b.x-a.x);
    let first=Infinity;
    for(const b of order){
      const f=findFront(s,b);
      const prev=b.x;
      b.x+=b.v*dt;
      if(f && b.x>f.x-BODY){b.x=Math.max(prev,f.x-BODY);b.v=Math.min(b.v,f.v)}
      b.phase+=(b.x-prev)*(.91+b.pose*.06);
      b.prevTip=b.tip;
      const lean=clamp(1-(c.m-b.x)/4.5,0,1);
      // A bike throw is continuous, including a last-moment release. Never pull
      // the front wheel backwards, or through a wheel still in the same lane.
      const extension=lean*(b.id ? .12 : b.hot ? .31 : .025);
      b.throw+=clamp(extension-b.throw,-dt*2,dt*2);
      if(f)b.throw=Math.min(b.throw,Math.max(0,f.tip-b.x-1.84));
      b.tip=b.x+b.throw;
      const marker=Math.min(c.m,s.splits.length*5);
      if(!b.id && b.tip>=marker){
        const part=(marker-b.prevTip)/(b.tip-b.prevTip);
        s.splits.push(Math.round((s.t+dt*part)*1000));
      }
      if(!b.done && b.tip>=c.m){
        const frac=(c.m-b.prevTip)/(b.tip-b.prevTip);
        b.done=s.t+frac*dt;first=Math.min(first,frac);
      }
    }
    if(!s.photo && isFinite(first)){
      s.photo=s.bikes.map(b=>({...b,tip:b.prevTip+first*(b.tip-b.prevTip)})).sort((a,b)=>b.tip-a.tip);
    }
    const pos=rank(s);
    if(pos<s.oldRank){s.passes++;signal(s,'pass',.64)}
    s.oldRank=pos;
    s.t+=dt;
  }
  const api={init,step,press,steer,tracks,rank,segment,drain,reach,slip,STEP,BODY};
  if(typeof window!=='undefined')window.RoadRace=api;
  else module.exports=api;
})();
