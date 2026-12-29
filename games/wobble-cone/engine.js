/* Fixed-step dynamics in a 400-unit wide playfield. Rendering never feeds
   screen pixels back into the simulation, including during rotation. */
(() => {
  'use strict';
  const clamp = (v,lo,hi) => Math.min(hi,Math.max(lo,v));
  const STEP = 1/120;
  // Each row: flavours, landing lanes, seconds for the first drop, unwanted
  // scoops (0 = none), serving plate position, bumps on the way to the plate.
  const orders = [
    ['0123',[120,265,167,239],2.40],
    ['4050',[286,174,100,259],2.18],
    ['2314',[125,222,312,189],2.08,[],310],
    ['0105',[252,130,215,300],2.16,[0,278,0,122]],
    ['54231',[92,180,294,211,110],2.08,[],295,[200]],
    ['3540',[235,100,260,173],2.00,[0,255,118,305],78,[124]],
    ['21402',[285,160,245,98,207],1.93,[0,285,0,259,0],325,[260]],
    ['503412',[100,235,137,298,216,110],1.95,[],310,[178,254]],
    ['32015',[258,150,296,193,85],1.90,[138,310,172,82,231],318,[183,265]],
    ['145013',[193,86,234,320,192,274],1.86,[0,240,0,175,0,135],82,[215,141]],
    ['0423150',[106,258,167,310,203,97,190],1.92,[0,123,290,0,88,269,0],315,[250]],
    ['5310243',[292,183,75,216,302,153,260],2.09,[153,301,239,91,137,282,110],75,[208,135]]
  ].map(([flavours,lanes,duration,extras=[],plate=0,bumps=[]]) =>
    ({flavours:[...flavours].map(Number),lanes,duration,extras,plate,bumps}));

  function nextDrop(s) {
    const {k,level,endless}=s;
    if(endless) {
      const dir=s.lane>212 ? -1 : s.lane<188 ? 1 : Math.random()>.5?1:-1;
      const last=s.layers[s.layers.length-1]?.flavour;
      s.lane=clamp(s.lane+dir*(70+Math.random()*Math.min(73,50+k*3)),72,328);
      s.flavour=(1+(last??5)+Math.floor(Math.random()*5))%6;
      s.extra=k>=6 && k%3===1 ? s.lane>200?s.lane-135:s.lane+135 : 0;
      s.duration=Math.max(1.65,2.15-.046*k);
    } else {
      const row=orders[level];
      s.lane=row.lanes[k];
      s.flavour=row.flavours[k];
      s.extra=row.extras[k]||0;
      s.duration=row.duration-Math.min(k*.12,.42);
    }
    s.extraFlavour=(s.flavour+2+k%3)%6;
    s.time=0;
  }

  function fresh(level=0,endless=false,slow=false) {
    const s={level,endless,slow,phase:'ready', k:0, clean:0, calm:true,
      x:200,v:0,target:200,layers:[],lane:200,time:0,age:0,
      settle:0, mark:0, flash:0, bounce:0, strength:0, danger:0,
      event:'', reason:'', side:0, bestStreak:0, streak:0};
    nextDrop(s);
    return s;
  }
  function move(s,x) {
    if(s.phase==='ready') s.phase='fall';
    if(['fall','hold','serve'].includes(s.phase)) s.target=clamp(x,51,349);
  }
  // Constrain each joint gently near the side of the paper. The same
  // coordinates drive landing, presentation and aiming feedback.
  function jointX(x,a,i) {
    const dx=(i?31:16)*Math.sin(a.angle)+a.slip;
    const room=dx>0?350-x:x-50;
    return x+Math.sign(dx)*Math.min(room,Math.abs(dx)*clamp(room/20,0,1));
  }
  function tip(s) {
    let x=s.x;
    for(let i=0;i<s.layers.length;i++)x=jointX(x,s.layers[i],i);
    return x;
  }
  function lean(s){
    let max=0;
    for(const a of s.layers)if(Math.abs(a.angle)>Math.abs(max))max=a.angle;
    return max;
  }
  const limit=s=>s.slow?.82:!s.endless&&s.level===0?.73:!s.endless&&s.level<4?.66:.59;
  const reach=s=>s.slow?32:!s.endless&&s.level===0?30:!s.endless&&s.level<4?27:24;
  const power=s=>s.endless?Math.min(1.02,.56+s.k*.04):Math.min(1,.06+s.level*.10);
  function fail(s,why,side) {
    s.reason=why;
    s.side=side;
    s.phase='spill';
    s.event=why;
    s.time=0;
  }
  function land(s){
    const x=tip(s), error=s.lane-x, d=Math.abs(error);
    if(d>reach(s)){
      if(s.extra && Math.abs(s.extra-x)<=reach(s)) fail(s,'wrong',Math.sign(error));
      else fail(s,'miss',Math.sign(error));
      return;
    }
    const neat=d<=13;
    if(neat)s.clean++;
    s.streak=neat?s.streak+1:0;
    s.bestStreak=Math.max(s.bestStreak,s.streak);
    s.event=neat?'perfect':'catch';
    s.flash=.45;
    s.strength=neat?1:.6;
    // Adding momentum at the landing point causes a recoverable wobble.
    const force=error*(s.slow?.018:.035);
    for(const a of s.layers)a.spin+=force*.55;
    const top=s.layers[s.layers.length-1];
    const angle=(top?.angle||0)*.7;
    // Absorb the impact at the contact point instead of adding the old
    // lean to the whole landing error and making the new scoop jump.
    const slip=clamp(error*.68-(top?31:16)*Math.sin(angle),-19,19);
    s.layers.push({angle,spin:(top?.spin||0)*.55+force,slip,flavour:s.flavour});
    // Endless uses an eight-joint window to keep the cone and top legible.
    if(s.layers.length>8)s.layers.shift();
    s.k++;
    s.time=0;
    if(s.endless || s.k<orders[s.level].lanes.length)nextDrop(s);
    else {
      const row=orders[s.level];
      s.phase=row.plate?'serve':'hold';
      // An off-centre final catch can already put the base beyond a bump.
      const dir=Math.sign(row.plate-s.lane);
      while(s.mark<row.bumps.length && (s.x-row.bumps[s.mark])*dir>=0)s.mark++;
    }
  }

  // Project the top under the current steering input. Stop before resolving
  // the catch so a preview can never generate another drop or consume RNG.
  function forecast(s,dir=0) {
    const sim={...s,layers:s.layers.map(a=>({...a}))};
    for(let i=0; i<30 && sim.phase==='fall' && sim.time<sim.duration; i++)
      step(sim,dir,true);
    const x=tip(sim);
    return {x,fall:sim.phase==='spill',aligned:Math.abs(x-s.lane)<=reach(s)};
  }
  function step(s,dir=0,preview=false){
    s.event='';
    if(['win','lost','ready'].includes(s.phase))return;
    const h=STEP*(s.slow?.66:1);
    s.age+=h;
    s.flash=Math.max(0,s.flash-h);
    s.bounce=Math.max(0,s.bounce-h);
    if(s.phase==='spill'||s.phase==='cherry'){
      s.time+=STEP;
      if(s.time>=(s.phase==='spill'?.86:1.28)){
        s.phase=s.phase==='spill'?'lost':'win';
        s.event=s.phase;
      }
      return;
    }
    if(dir){
      const rate=s.slow?164:s.endless&&s.k>=7?180:212;
      s.target=clamp(s.target+dir*h*rate,51,349);
    }
    const oldV=s.v, oldX=s.x, p=power(s);
    const speed=s.slow?241:305;
    const goal=clamp((s.target-s.x)*10,-speed,speed);
    s.v+=(goal-s.v)*h*18;
    s.x=clamp(s.x+s.v*h,51,349);
    if(s.x===51||s.x===349)s.v=0;
    const dv=s.v-oldV;
    const row=orders[s.level], n=s.layers.length;
    if(s.phase==='serve' && s.mark<row.bumps.length){
      const bump=row.bumps[s.mark];
      if((oldX-bump)*(s.x-bump)<=0){
        s.mark++;
        s.event='bump';
        s.bounce=.39;
        const impulse=clamp(-s.v*.006,-1.8,1.8);
        for(const layer of s.layers) layer.spin+=impulse;
      }
    }
    // Driven, coupled pendulums. Higher layers have a longer response
    // time and less damping. Reversing quickly excites their natural swing.
    for(let i=0;i<n;i++){
      const a=s.layers[i],prev=s.layers[i-1],next=s.layers[i+1];
      const pull=((prev?.angle??a.angle)-a.angle)*21+((next?.angle??a.angle)-a.angle)*11;
      const damping=7.3-1.65*p-.23*i+(s.slow?1.2:0);
      a.spin+=(pull-(32-1.60*i)*Math.sin(a.angle)-damping*a.spin)*h
        -dv*(.0064+.00065*Math.min(n,6)+.00071*i+.00285*p)*(s.slow?.8:1);
      a.angle+=a.spin*h;
      a.slip*=Math.exp(-h*5);
    }
    const tilt=lean(s);
    s.danger=Math.abs(tilt)/limit(s);
    if(s.danger>=.76)s.calm=false;
    if(s.danger>=1){fail(s,'tip',Math.sign(tilt));return}
    if(s.phase==='fall'){
      s.time+=h;
      if(!preview && s.time>=s.duration)land(s);
      return;
    }
    const inPlate=s.phase==='hold'||(Math.abs(s.x-row.plate)<=26&&s.mark===row.bumps.length);
    const stable=inPlate && Math.abs(s.v)<22 && Math.abs(tilt)<.138 &&
      s.layers.every(a=>Math.abs(a.spin)<.85) && s.bounce<=0;
    s.settle=stable?s.settle+STEP:0;
    if(s.settle>=1-1e-8){
      s.phase='cherry';
      s.time=0;
      s.event='cherry';
    }
  }
  // Only restore snapshots that can actually be played.
  function restore(s) {
    const num=(v,min,max)=>Number.isFinite(v)&&v>=min&&v<=max;
    const idx=(v,max)=>Number.isInteger(v)&&num(v,0,max);
    if(!s||!idx(s.level,orders.length-1)||typeof s.slow!=='boolean'||typeof s.endless!=='boolean'||
      !['fall','serve','hold'].includes(s.phase))return null;
    const row=orders[s.level], total=row.lanes.length;
    if(!idx(s.k,s.endless?1e7:total)||!Array.isArray(s.layers)||s.layers.length!==Math.min(8,s.k)
      ||!s.layers.every(a=>a&&idx(a.flavour,5)&&num(a.angle,-1,1)&&num(a.spin,-20,20)&&num(a.slip,-20,20))
      ||!num(s.x,51,349)||!num(s.v,-310,310)||!num(s.time,0,2.5)||!num(s.age,0,1e9)
      ||!num(s.duration,1,2.5)||!num(s.lane,60,340)||!num(s.extra,0,340)||!idx(s.flavour,5)
      ||!idx(s.extraFlavour,5)||!idx(s.clean,s.k)||!idx(s.streak,s.k)||!idx(s.bestStreak,s.k)
      ||!idx(s.mark,row.bumps.length)||typeof s.calm!=='boolean'||!num(s.bounce,0,.4)
      ||!num(s.flash,0,.5)||!num(s.danger,0,1)||!num(s.settle,0,1))return null;
    if((s.endless||s.k<total) ? s.phase!=='fall' : s.phase!==(row.plate?'serve':'hold'))return null;
    if(!s.endless && s.phase==='fall' && (s.lane!==row.lanes[s.k]||s.flavour!==row.flavours[s.k]))return null;
    return {...s,target:num(s.target,51,349)?s.target:s.x,event:''};
  }
  window.ConePhysics={STEP,orders,fresh,move,tip,jointX,lean,reach,step,restore,forecast,clamp};
})();