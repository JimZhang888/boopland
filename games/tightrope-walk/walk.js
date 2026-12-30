/* Distances in metres, angles in degrees. All sim time, including weather
   and stunt windows, advances on the same 120 Hz clock. */
const RopeWalk = (() => {
  'use strict';
  const dt = 1/120, limit = 46, warning = 27, safeLength = 4;
  const clamp = (n,a,b) => Math.min(b, Math.max(a,n));
  // One letter per front. Lowercase = breeze, capitals = gust,
  // < > = rain, [ ] = double pulse, ( ) = double pulse in rain.
  // A positive metre mark is a lantern. L/R are optional fish streamers.
  function route(length,speed,strength,interval,duration,sky,marks='',goal=1,accuracy=80) {
    const loads = marks ? marks.split(' ').map(m=>({
      at:parseInt(m), side:m.endsWith('L')?-1:m.endsWith('R')?1:0
    })) : [];
    return {length,speed,strength,interval,duration,sky,loads,goal,accuracy};
  }
  const routes = [
    // Rooftops. Preserve the three original crossings and their forecast.
    route(24,1.7,32,6.8,2.45,'RLR'),
    route(38,1.8,38,6.1,2.55,'LRRL'),
    route(56,1.9,43,5.6,2.65,'RLLRL','',2),
    route(29,1.85,40,6,2.4,'rLL','10 21'),
    route(42,1.95,43,5.6,2.7,'LlRR','9 16 29 36',2),
    // Rain changes damping. A lantern on the trailing edge tests release.
    route(33,1.9,38,6.4,2.3,'>l<','13 26'),
    route(40,2,40,5.7,2.55,'<<rR','8 19 32',2),
    route(36,2.1,44,5.3,2.4,'R<r>','11 23 30',1,84),
    route(48,2,43,6,3,'l>>L','14 22 28 39',2,83),
    route(52,2.15,46,5.4,2.7,'<>R<L','9 18 26 38 46',2,84),
    // Fish reward a controlled off-centre pass. First lean with the wind.
    route(32,1.9,40,6,2.4,'RlL','11R 21L',1,79),
    route(39,2,43,5.8,2.5,'LRLr','10L 16 24R 33L',2,80),
    route(44,2.1,43,5.4,2.7,'<rL>','9R 18L 26 37R',1,81),
    route(41,2.1,45,5.3,2.6,'R>Ll','11R 17L 23R 29L 35',2,80),
    route(55,2.2,47,5.6,2.8,'L>R<L','12L 19 25L 31R 39 48L',2,82),
    // Twin pulses and rests.
    route(38,2,43,6.4,3.4,']l[','13 23L 32',2,82),
    route(46,2.2,46,6,3.2,'[[]R','10L 16L 24 33R 40',2,84),
    route(39,2.2,48,5.3,2.9,'R[>l','11 17R 23L 32R',2,82),
    route(51,2.15,47,6.3,3.5,']<R[','8 14L 22L 30 37R 45L',3,83),
    route(57,2.25,49,5.5,3,'[>]<R','11L 17R 24 31L 38R 44L 51',3,84),
    // Sustained rain and dry recovery stretches.
    route(40,2,44,6.5,3.6,')l(','12R 18 26L 34',2,83),
    route(47,2.25,46,5.6,3.2,'(<)R','10 17L 24L 31 40R',2,85),
    route(50,2.2,49,5.7,3.25,'>](L','9L 16R 24 31R 37L 44',3,82),
    route(48,2.25,50,5.2,2.9,'[)(r>','11L 17 23R 29L 35 42R',2,85),
    route(58,2.3,49,5.4,3.25,'((R)>','10 16L 23R 30L 37 44R 52L',3,84),
    // Finals. Conflicting lean targets, mixed pulse lengths, little calm.
    route(43,2.3,52,5,2.65,'R[>L','10L 16R 22 28L 36R',3,85),
    route(55,2.35,51,5.3,3.1,'(>]<[','9L 15 22L 29R 36L 42 49R',3,84),
    route(49,2.25,53,5.8,3.6,'))[(r','12 18L 24R 30L 36 43R',3,85),
    route(59,2.4,54,5.1,2.95,'[>)L(','10R 17L 24 30L 36R 42 48L 54R',3,85),
    route(64,2.35,54,5.6,3.4,'(]>[)<','10L 16 23L 29R 36 42L 49R 55L 60',4,86)
  ];
  function endless(lap) {
    // The same sequence for all players. Mix chapters, then mirror, move
    // the weights, and rotate the fronts independently on each new lap.
    const rank=Math.min(5,Math.floor(lap/2));
    const r=routes[5*rank+(lap*3+1)%5];
    const shift=lap%r.sky.length;
    const sky=(r.sky.slice(shift)+r.sky.slice(0,shift)).split('').map((c,i)=>
      (i+lap)%3===1?'RLrl><][)('['LRlr<>[]()'.indexOf(c)]:c).join('');
    return {...r,sky,strength:Math.min(56,r.strength+Math.floor(lap/4)),loads:r.loads.map((m,i)=>
      ({at:m.at+(i+lap)%3-1,side:lap%2?-m.side:m.side}))};
  }
  function start(stage=0,kind='tour',energy=100) {
    const r=kind==='endless'?endless(stage):routes[stage];
    return {stage,kind,route:r,angle:0,velocity:0,weight:0,distance:0,time:0,
      windTime:0,loss:0,status:'walking',energy,brace:0,spent:false,
      plant:0,stride:0,trick:0,cool:0,tricks:0,hits:0,chain:0,bonus:0,passed:0,marks:[],
      bounce:0,pole:0,notice:'',until:0,gain:0,peak:0};
  }
  function weather(s) {
    if(s.distance<safeLength) return {phase:'safe',direction:0,force:0};
    const r=s.route, cycle=Math.floor(s.windTime/r.interval);
    const clock=s.windTime-cycle*r.interval;
    const code=r.sky[cycle%r.sky.length],direction='Rr>])'.includes(code)?1:-1;
    const rain='<>('.includes(code)||code===')', twin='[]()'.includes(code);
    const strength=r.strength*('rl'.includes(code)?.62:1);
    const p=(clock-2)/r.duration;
    if(p<0) return {phase:'forecast',direction,force:0,in:2-clock,rain,twin,strength};
    if(p<1) {
      const pulse=twin?Math.sin(2*Math.PI*p)**2:Math.sin(Math.PI*p);
      return {phase:'gust',direction,force:direction*strength*(.4+.6*pulse),rain,twin,strength};
    }
    return {phase:'calm',direction:0,force:0};
  }
  function tell(s,notice,gain=0) {
    s.notice=notice;s.gain=gain;s.until=s.time+1.25;
  }
  function stunt(s) {
    if(s.status!=='walking'||s.cool>0||s.trick>0||s.stride||s.plant) return;
    if(s.distance<safeLength) return tell(s,'after');
    if(s.energy<30) return tell(s,'tired');
    if(Math.abs(s.angle)>12) return tell(s,'level');
    if(s.route.length-s.distance<s.route.speed*1.6) return tell(s,'late');
    s.trick=1.35;s.energy-=30;
  }
  function applause(s,notice,base,refill) {
    s.chain=Math.min(5,s.chain+1);
    const gain=base+10*(s.chain-1);
    s.bonus+=gain;s.energy=Math.min(100,s.energy+refill);
    tell(s,notice,gain);
  }
  function pass(s,m) {
    const hit=m.side ? s.angle*m.side>=8&&s.angle*m.side<=26 : Math.abs(s.angle)<=12;
    s.passed++;s.marks.push(hit);s.bounce=1;
    if(hit) {
      s.hits++;applause(s,m.side?'fish':'lit',m.side?100:50,16);
    } else {
      s.chain=0;
      if(!m.side) s.velocity+=Math.sign(s.angle)*13*(1-.75*s.brace);
      tell(s,m.side?'miss':'swing');
    }
  }
  function step(s,input,brace=false,plant=false) {
    if(s.status!=='walking')return;
    const wind=weather(s),safe=wind.phase==='safe',wet=wind.rain&&wind.phase==='gust';
    if(!brace&&!plant&&s.energy>=18) s.spent=false;
    // Planting stops progress, not the wind. It costs stamina, then gives
    // longer strides with less margin for lateral gusts. Crouch cancels it.
    if(brace){s.stride=0;s.plant=0;}
    s.stride=Math.max(0,s.stride-dt);
    const planting=plant&&!brace&&!s.spent&&!s.trick&&!s.stride;
    if(planting)s.plant=Math.min(1.2,s.plant+dt);
    else if(s.plant){
      if(!s.spent&&s.plant>=.18)s.stride=s.plant*1.5;
      s.plant=0;
    }
    const low=brace&&!s.spent&&s.trick<=0;
    s.brace+=((low?1:0)-s.brace)*dt*12;
    s.weight+=(clamp(input,-1,1)-s.weight)*(1-Math.exp(-7*dt));
    const effort=Math.abs(s.weight);
    const regen=Math.abs(s.angle)<12?9:3;
    const energyRate=planting?-15:low?-23:s.trick||s.stride?0:regen-(regen+5)*effort;
    s.energy=clamp(s.energy+dt*energyRate,0,100);
    if((low||planting)&&s.energy===0){s.spent=true;tell(s,'tired');}
    const wobble=Math.sin(s.time*2.45+s.stage)*2.8+Math.sin(s.time*4.8)*1.5;
    const restoring=safe?-4.1*s.angle:-.43*s.angle+
      Math.sign(s.angle)*Math.max(0,Math.abs(s.angle)-16)*1.43;
    const resistance=(safe?3.4:wet?1.03:1.48)+2*s.brace;
    const control=(safe?31:66)*(.74+.26*Math.min(1,s.energy/18));
    s.velocity+=(s.weight*control+wind.force*(1-.71*s.brace+(s.trick?.3:s.stride?.35:0))
      +wobble+restoring-s.angle*s.brace*1.35-s.velocity*resistance)*dt;
    s.angle+=s.velocity*dt;
    s.peak=Math.max(s.peak,Math.abs(s.angle));
    s.pole+=(-.65*s.angle-15*s.weight-0.33*s.velocity-s.pole)*dt*9;
    s.bounce=Math.max(0,s.bounce-1.6*dt);
    const tilt=Math.min(1,Math.abs(s.angle)/limit);
    const speed=planting?0:s.route.speed*(1-.60*tilt-.09*effort)*(1-.42*s.brace)*(s.trick?1.15:s.stride?1.92:1);
    s.time+=dt;s.loss+=tilt*dt;
    if(!safe)s.windTime+=dt;
    s.distance=Math.min(s.route.length,s.distance+speed*dt);
    if(tilt>=1){s.status='fell';return;}
    const m=s.route.loads[s.passed];
    if(m&&s.distance>=m.at)pass(s,m);
    s.cool=Math.max(0,s.cool-dt);
    if(s.trick>0){
      s.trick=Math.max(0,s.trick-dt);
      if(!s.trick){
        s.cool=1.6;
        if(Math.abs(s.angle)<=12){s.tricks++;applause(s,'land',120,0);}
        else {s.chain=0;tell(s,'stumble');}
      }
    }
    if(s.distance>=s.route.length)s.status='crossed';
  }
  function reward(s) {
    const stability=Math.round(100*(1-s.loss/Math.max(dt,s.time)));
    const pace=clamp(1-(s.time*s.route.speed/s.route.length-1)*2.4,0,1);
    const points=Math.round(7*stability+300*pace);
    return {stability,time:s.time,points,show:points+s.bonus,
      medals:1|(stability>=s.route.accuracy?2:0)|(s.tricks>=s.route.goal&&s.hits===s.route.loads.length?4:0)};
  }
  return {routes,start,weather,stunt,step,reward,limit,warning,dt};
})();
