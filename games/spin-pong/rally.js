/* Court coordinates: x = ±1 at the sidelines, y = 0 at the near end.
   Time within a stroke is analytic, so contact and line calls never use pixels. */
window.Rally = (() => {
  'use strict';
  const clamp = (n, lo = -1, hi = 1) => Math.max(lo, Math.min(hi, n));
  const walk = (from, to, dist) => from + clamp(to - from, -dist, dist);
  const rivals = [
    { reaction:.30, speed:1.13, read:.12, reach:.195, memory:.60, pace:1.28 },
    { reaction:.23, speed:1.43, read:.36, reach:.183, memory:.68, pace:1.05 },
    { reaction:.19, speed:1.67, read:.54, reach:.207, memory:.83, pace:1.12 }
  ];
  // A ring is on the receiving line, not at the bounce. Fixed challenges
  // use identical sequences on retries. The first two echo the two demos.
  const cups = [
    { rings:[.68], radius:.14, balls:3 },
    { rings:[.73,-.61], radius:.17, guard:true, chain:true, balls:5 },
    { rings:[-.38,.84,.33,-.77], radius:.145, balls:6 },
    { rings:[-.72,.48,-.39], radius:.15, balls:5, guard:true, drift:.24 },
    { kind:'rally', cpu:0, count:5, balls:3 },
    { kind:'chop', cpu:2, count:3, balls:3 },
    { kind:'race', cpu:1, count:3, goal:3 },
    { kind:'sprint', cpu:1, count:3, balls:5 },
    { kind:'comeback', cpu:2, start:[1,3], goal:5 },
    { kind:'final', cpu:2, start:[4,4], goal:5 }
  ];
  const lessons = [
    { rings:[.69], radius:.24 },
    { rings:[-.62], radius:.21, guard:true },
    { kind:'rally', cpu:0, count:2 }
  ];
  function spec(mode, id) {
    return mode==='duel' ? {cpu:id,goal:5} : (mode==='cup'?cups:lessons)[id];
  }
  function fresh(mode, id) {
    const rule = spec(mode,id);
    return { mode,id, score:(rule.start || [0,0]).slice(), made:0, tries:0,
      best:0, misses:0, memory:0, last:0, streak:0, result:0 };
  }
  function ring(rule, state, time) {
    if (!rule.rings) return null;
    const center=rule.rings[state.made % rule.rings.length];
    return { x:clamp(center+(rule.drift||0)*Math.sin(time*1.85),-.92,.92),
      r:rule.radius, guard:rule.guard ? (state.mode==='lesson'?.69:(state.made?rule.rings[state.made-1]:0)) : null };
  }
  // Upward component opens a lane. A level brush changes only side spin.
  // Downward strokes cut the ball. Retracing a drag cancels it in the UI.
  function gesture(x,y) {
    const cut = y>.31 && y>Math.abs(x)*.61;
    const drive = cut ? 0 : clamp((-y-.16)/.82,0,1);
    const spin = clamp(x) * (cut?.25:1-drive*.86);
    return { spin, aim:clamp(x*1.23)*drive, drive, cut };
  }
  // A diagonal backswing sets the initial lane. A distinct sideways reversal
  // before release brushes the opposite face, trading some drive for spin.
  function brush(path,x,y) {
    if(y>-.22)path.corner=null;
    const old=path.corner;
    if(y<=-.32&&Math.abs(x)>=.22&&(!old||Math.sign(x)===Math.sign(old.x)&&Math.abs(x)>=Math.abs(old.x))){
      path.corner={x,y};
    }
    const a=path.corner;
    if(!a||Math.sign(a.x)*(a.x-x)<.19||Math.abs(y-a.y)>.14)return gesture(x,y);
    const lane=gesture(a.x,a.y),drive=lane.drive*.72;
    return {...lane,drive,spin:clamp((x-a.x)*1.28)*(1-.29*drive),hook:true};
  }
  function inside(x,y) { return Math.abs(x)<=1+1e-9 && y>=-1e-9 && y<=1+1e-9; }
  // Closed-form flight. A faint pre-bounce drift changes into a sideways
  // impulse and a shorter, lower parabola on contact with the paper surface.
  function position(s,t) {
    const u=clamp(t,0,1), v=u/s.b, k=Math.max(0,(u-s.b)/(1-s.b));
    const x=s.from+(s.landing-s.from)*v+s.spin*.054*v*(v-1)
      +s.spin*.858*(.76*k+.24*k*k);
    const y=s.up?.04+.86*u:(s.startY||.90)*(1-u)+.04*u;
    const z=k>0 ? k*(.34-.23*k) : (1-v)*((s.startZ??.11)+s.arc*v);
    return { x, y, z, u };
  }
  function flight(up,from,stroke,duration) {
    const {spin, aim, drive=0, cut=false, carry=0}=stroke;
    const b = cut?.602:.668+drive*.084;
    const landing = from*.12+aim*(.61+.47*aim**4)+spin*.04+carry;
    const s={ up,from,spin,aim,drive,cut,b,landing,duration,arc:cut?.63:.438-.067*drive };
    s.end=position(s,1).x;
    s.out=!inside(landing,position(s,b).y);
    return s;
  }
  function player(from,stroke,incoming=null,when=.83,first=false) {
    const quality = when<.61?.55:when>1?.64:1;
    const cut=stroke.cut, drive=stroke.drive*quality;
    const residual = incoming&&!cut ? incoming.spin*(quality<1?.30:.14) : 0;
    const spin=clamp(stroke.spin*quality+residual*.4);
    const s=flight(true,from,{...stroke,spin,drive,carry:residual},
      cut?1.17:1.004-.235*drive+(1-quality)*.19+(first?.07:0));
    s.quality=quality;
    if(stroke.hook)s.hook=true;
    return s;
  }
  function opponent(cpu,from,turn,rule,rand=Math.random) {
    const p=rivals[cpu];
    const sign = (turn%2===0?1:-1);
    const noise=()=>rand()-.5;
    let spin, aim, drive=0, cut=false;
    if (rule.kind==='chop') {
      spin=sign*(.77+rand()*.16); aim=0;
    } else if (cpu===0) {
      spin=noise()*.68; aim=sign*.21+noise()*.18;
    } else if (cpu===1) {
      spin=sign*.19; aim=sign*(.35+rand()*.17); drive=.8;
    } else {
      cut=turn%4===3;
      spin=sign*(.61+rand()*.32); aim=-sign*.09+noise()*.28;
      if(cut) { spin*=.21; aim=-sign*.40; }
    }
    const duration=p.pace+noise()*.10+(cut?.24:0);
    let s=flight(false,from,{spin,aim,drive,cut},duration);
    // Keep every incoming contact, including a kick off the line, in reach.
    if(Math.abs(s.end)>.965){
      const excess=s.end-clamp(s.end,-.965,.965);
      s=flight(false,from,{spin:spin-excess/.94,aim,drive,cut},duration);
    }
    return s;
  }
  // The AI recovers toward the middle, then commits to its read of the
  // approaching ball. Only *after* the bounce can it correct at full speed.
  function footwork(s,cpu,home,memory) {
    const p=rivals[cpu], speed=p.speed*s.duration;
    const wait=p.reaction/s.duration;
    const base=walk(home,memory*.21,speed*wait*.55);
    const expect=clamp(s.landing+s.spin*p.read+memory*p.memory,-1.2,1.2);
    const atBounce=walk(base,expect,speed*(s.b-wait));
    const edge=1.09;
    const meet=1-.178*Math.abs(s.aim);
    const contact=position(s,meet);
    const goal=clamp(contact.x,-edge,edge);
    const at=t=>t<wait ? walk(home,memory*.21,speed*t*.55)
      :t<s.b ? walk(base,expect,speed*(t-wait))
      :walk(atBounce,goal,speed*(t-s.b)*1.1);
    return {at, meet, contact, hit:Math.abs(at(meet)-contact.x)<=p.reach+1e-9};
  }
  // Maple learns repeated left/right alternation. This prediction is
  // committed before the player acts and is visible in the recovery step.
  function study(state,cpu,x){
    x=clamp(x);
    const sign=Math.abs(x)>.39?Math.sign(x):0;
    state.streak=sign&&state.last===-sign ? state.streak+1 : 0;
    state.last=sign;
    state.memory=cpu===2&&state.streak>=2 ? -sign*.71 : clamp(state.memory*.25+x*.75);
  }
  function serveByCpu(rule,state) {
    if(rule.rings||rule.kind==='sprint') return false;
    if(!rule.goal) return true;
    const n=state.score[0]+state.score[1];
    return n>=2*(rule.goal-1)?n%2===1:Math.floor(n/2)%2===1;
  }
  // result = 1 win, -1 loss. A deuce requires two clear points, capped
  // at seven (five in a three-point race).
  function resolve(state,rule,won,hits) {
    state.tries++;
    if(!won)state.misses++;
    state.best=Math.max(state.best,hits);
    if(rule.goal) {
      state.score[won?0:1]++;
      const [a,b]=state.score, high=Math.max(a,b);
      if(high>=rule.goal&&(Math.abs(a-b)>=2||high>=rule.goal+2)) state.result=a>b?1:-1;
    } else {
      if(won) state.made++;
      else if(rule.chain) state.made=0;
      if(rule.rings?state.made>=rule.rings.length:rule.kind==='sprint'?state.made>=rule.count:won)
        state.result=1;
      else if(state.tries>=rule.balls) state.result=-1;
    }
    return state.result;
  }
  return {clamp,rivals,cups,lessons,spec,fresh,ring,gesture,brush,inside,position,player,opponent,footwork,study,serveByCpu,resolve};
})();
