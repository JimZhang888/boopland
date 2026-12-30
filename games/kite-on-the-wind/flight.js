/* Flight time is in seconds. The three original legs remain the classic course. */
const KiteFlight = (() => {
  'use strict';
  const stepSize = 1 / 60;
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const rigs = [
    // Reel response, aerodynamic damping, gust sensitivity, trick impulse.
    { name:'swallow', unlock:0, reel:1, damping:1, gust:1, kick:4.2 },
    { name:'butterfly', unlock:2, reel:1.31, damping:1.35, gust:1.22, kick:5.2 },
    { name:'owl', unlock:5, reel:.88, damping:.87, gust:.52, kick:3.3 },
    { name:'carp', unlock:9, reel:1.12, damping:.76, gust:.82, kick:8 }
  ];
  const patterns = [
    t=>.43+.055*Math.sin(t*.9),
    t=>.38+.58*((1-Math.cos(t*1.08))/2)**2,
    t=>.76*Math.cos(t*.62),
    t=>.18+.29*Math.cos(t*1.16)+.13*Math.sin(t*2),
    t=>.62+.31*Math.sin(t*1.65),
    t=>.84*Math.sin(.91*t-1.6)+.14*Math.cos(2.5*t),
    t=>.38+.53*Math.sin(t*.64)+.19*Math.sin(t*2.5),
    t=>-.46+.47*Math.cos(t*1.54)
  ];
  const names = ['calm','gust','turn','lull','surge','shear','wave','backwind'];
  const wind = (section,t)=>patterns[section](t);
  // A positive fork is an optional, narrower gold gate. Drift always settles at
  // the inked centre, so the pass altitude can be planned from the outset.
  function gate(launch,height,duration,radius,pattern=0,need='',drift=0,fork=0) {
    return { name:names[pattern],pattern,launch,height,duration,radius,need,drift,fork };
  }
  const courses = [gate(22,34,10,8),gate(37,61,13,8,1),gate(60,43,12,7,2)];
  function route(launch,...specs) {
    return specs.map((spec,i)=>gate(i?specs[i-1][0]:launch,...spec));
  }
  const routes = [
    // Feel the lag, learn to brake and ride a gust.
    route(22,[35,8,10]),
    route(36,[51,8,9],[33,8,10]),
    route(30,[52,8,9,1],[64,7,9,1]),
    route(52,[35,7,9,3],[47,7,9,0],[63,7,9,1]),
    route(58,[43,8,9,2],[41,6,9,1],[26,7,8,7]),
    route(29,[43,7,9,3],[62,7,8,4],[46,7,8,2]),
    // Required manoeuvres. The last three seconds are the trick window.
    route(35,[38,7,9,0,'roll'],[54,8,8,1,'roll']),
    route(23,[41,7,9,0,'rise'],[61,7,8,4,'rise'],[60,7,9,2]),
    route(69,[54,7,9,2,'dive'],[32,7,8,7,'dive'],[45,7,8,0,'roll']),
    route(29,[46,7,8,5,'rise'],[49,6,8,3,'roll'],[31,7,8,2,'dive']),
    // Drifting gates and gold shortcuts. Both branches rejoin at the next gate.
    route(44,[56,7,8,1,'',7],[40,7,8,2,'',-8],[51,6,8,5,'roll',6]),
    route(42,[36,7,8,3,'',0,56],[49,7,8,1],[42,7,8,6,'',0,64],[56,6,8,7]),
    route(30,[51,7,8,4,'rise',8],[64,6,7,1,'roll',-7],[44,7,8,5,'dive',9],[28,6,7,3]),
    route(48,[40,6,8,6,'roll',0,62],[51,6,7,7,'',8],[31,7,8,3,'dive',0,50],[49,7,8,1,'rise']),
    route(33,[51,6,7,6,'rise'],[65,6,7,4,'',-9],[52,6,7,1,'dive'],[32,6,7,5,'',8],[42,6,7,7,'roll']),
    // Changing pressure, alternating tricks, late shifts.
    route(48,[35,7,7,5,'dive',0,53],[54,6,7,6,'rise',-9],[38,6,7,7,'roll'],[47,8,7,0,'rise',0,64],[59,6,7,4,'roll',7]),
    route(28,[44,6,7,3,'rise',6],[62,6,7,1,'roll',-8],[45,7,8,5,'dive',0,62],[50,6,7,5,'roll',9],[31,6,7,7,'dive',-8]),
    route(36,[47,8,7,5,'rise',0,63],[58,6,7,3,'roll',-7],[39,6,7,7,'dive',8],[51,8,7,0,'rise',0,68],[62,6,7,4,'roll',-9],[42,6,7,2,'dive',8])
  ];
  function endless(seed,index,from){
    // Pure per-leg generation makes previews and rematches reproducible.
    let bits=(seed+Math.imul(index+1,0x9e3779b9))>>>0;
    function rand(n){
      bits=(Math.imul(bits,1664525)+1013904223)>>>0;
      return Math.floor(bits/4294967296*n);
    }
    const height=clamp(from+(from<38?1:from>57?-1:rand(2)?1:-1)*(9+rand(10)),23,73);
    const need=index>=3&&rand(3)?(index%3===0?'roll':height>from?'rise':'dive'):'';
    const drift=index>5&&rand(2)?(rand(2)?8:-8):0;
    return gate(from,height,Math.max(6,8-Math.floor(index/4)),Math.max(6,10-Math.floor(index/3)),rand(index<3?3:8),need,drift);
  }
  function launch(practice=null,level=0,rig=0,seed=1){
    const list=level<0?[endless(seed,0,36)]:level===0?courses:routes[level-1];
    const section=practice??0, leg=list[section], altitude=leg.launch;
    return {section,practice,level,rig,seed,leg,altitude,peak:altitude,speed:0,tension:.5,
      precision:[],strain:0,elapsed:0,legTime:0,passed:0,notice:'',noticeTime:0,outcome:null,
      trimUsed:false,trick:'',spin:0,combo:0,chain:0,points:0,misses:0,gold:0,log:[],offset:0,action:0};
  }
  function next(s){
    if(s.practice!==null)return null;
    if(s.level<0)return endless(s.seed,s.section+1,s.leg.height);
    return (s.level===0?courses:routes[s.level-1])[s.section+1]||null;
  }
  function forecast(s,seconds=1.6){
    const t=s.legTime+seconds;
    if(t<=s.leg.duration)return wind(s.leg.pattern,t);
    const after=next(s);
    return wind(after?after.pattern:s.leg.pattern,t-s.leg.duration);
  }
  const remaining=s=>s.leg.duration-s.legTime;
  const attitude=s=>s.tension>=.58?'rise':s.tension<=.42?'dive':'roll';
  const ready=s=>!s.trick&&remaining(s)<=3.00001&&(!s.leg.need||attitude(s)===s.leg.need);
  function notify(s,key,time=1.6){s.notice=key;s.noticeTime=time;}
  // A single crosswind turn bleeds momentum. Keep some of the line load
  // and all accumulated strain, so a held reel can still snap the line.
  function canTrim(s){
    return !s.outcome&&!s.trimUsed&&remaining(s)>3.00001&&
      (Math.abs(s.speed)>=1.2||s.tension>.85||s.tension<.24);
  }
  function trim(s){
    if(!canTrim(s))return false;
    s.tension=.5+(s.tension-.5)*.18;
    s.speed*=.12;
    s.trimUsed=true;
    notify(s,'trim',.9);
    return true;
  }
  function stunt(s){
    if(s.outcome||s.trick)return;
    if(!ready(s)){notify(s,remaining(s)>3?'early':'adjust',.85);return;}
    s.trick=attitude(s);
    const sign=s.trick==='roll'?0:s.trick==='rise'?1:-1;
    s.speed=s.speed*.42+sign*rigs[s.rig].kick;
    s.tension=.5+sign*.045;
    s.spin=.7;
    notify(s,s.trick,.75);
  }
  function physics(s,pull,airflow){
    const dt=stepSize, rig=rigs[s.rig];
    const strength=Math.abs(airflow), returnWind=Math.min(0,airflow);
    const restingTension=.5+((strength-.45)*.27+returnWind*.1)*rig.gust;
    s.tension=clamp(s.tension+((restingTension-s.tension)*.34+pull*.202*rig.reel)*dt,.025,1);
    const lift=s.tension<.24?-12-(.24-s.tension)*18:
      (s.tension-.5)*24+((strength-.43)*9+returnWind*2.6)*rig.gust;
    s.speed+=(lift-s.speed)*(1-Math.exp(-dt*1.65*rig.damping));
    s.altitude=clamp(s.altitude+s.speed*dt,0,95);
    s.strain=clamp(s.strain+dt*(s.tension>.85?1:-2.5),0,3);
  }
  // The dashed sight predicts the next 1.6 seconds of free flight.
  function coast(s){
    const copy={rig:s.rig,tension:s.tension,speed:s.speed,altitude:s.altitude,strain:s.strain};
    const n=Math.min(96,Math.round(remaining(s)*60));
    for(let i=0;i<n;i++)physics(copy,0,wind(s.leg.pattern,s.legTime+i*stepSize));
    return copy.altitude;
  }
  function advance(s,pull) {
    if(s.outcome)return;
    const g=s.leg;
    s.action=pull;
    physics(s,pull,wind(g.pattern,s.legTime));
    s.elapsed+=stepSize;
    s.legTime+=stepSize;
    s.spin=Math.max(0,s.spin-stepSize);
    s.noticeTime=Math.max(0,s.noticeTime-stepSize);
    s.peak=Math.max(s.peak,s.altitude);
    if(s.altitude<=0||s.strain>=3){
      s.outcome=s.altitude<=0?'ground':'snap';return;
    }
    if(remaining(s)>1e-8)return;
    const gold=g.fork>0&&Math.abs(s.altitude-g.fork)<=g.radius*.74;
    const radius=gold?g.radius*.74:g.radius;
    s.offset=s.altitude-(gold?g.fork:g.height);
    const missed=Math.abs(s.offset)>radius;
    if(missed||(g.need&&s.trick!==g.need)){
      s.misses++;
      s.combo=0;
      notify(s,missed?'missed':'noTrick',2.4);
      if(s.level<0){s.outcome='lost';return;}
      // The original route loops continuously. New legs reset to a reachable
      // start state after a miss, without erasing completed legs.
      if(s.level>0){s.altitude=g.launch;s.speed=0;s.strain=0;s.tension=.5;}
    }else{
      const precision=Math.round(100*(1-Math.abs(s.offset)/radius));
      s.passed++;
      s.precision.push(precision);
      if(gold)s.gold++;
      s.combo=s.trick?s.combo+1:0;
      s.chain=Math.max(s.chain,s.combo);
      s.points+=100+precision+50*Math.min(8,s.combo)+(gold?125:0);
      s.log.push({precision,offset:s.offset,trick:s.trick,gold});
      if(s.log.length>12)s.log.shift();
      if(s.precision.length>100)s.precision.shift();
      const after=next(s);
      if(!after){s.outcome='finish';return;}
      s.leg=after;
      s.section++;
      notify(s,gold?'gold':s.combo?'linked':'cleared');
    }
    s.trick='';s.spin=0;s.legTime=0;s.trimUsed=false;
  }
  function score(s){
    return Math.round(s.precision.reduce((a,b)=>a+b,0)/Math.max(1,s.precision.length));
  }
  function stars(s){
    if(s.outcome!=='finish')return 0;
    if(s.level===0||s.practice!==null)return score(s)>=85?3:score(s)>=55?2:1;
    return score(s)>=75&&!s.misses&&s.chain===s.passed?3:score(s)>=50?2:1;
  }
  return Object.freeze({courses,routes,rigs,wind,launch,advance,stepSize,stunt,trim,canTrim,next,forecast,attitude,remaining,ready,coast,score,stars});
})();
