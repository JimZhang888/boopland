'use strict';
const AirMail = (() => {
  // Coordinates use the bottom centre of the parcel. Positive y points down.
  const dt = 1/120, width = 620, height = 550, floor = 532, sky = 192;
  const types = [
    {name:'cake',    lift:63, drag:4.8, wind:1,    soft:70, hard:107},
    {name:'flowers', lift:72, drag:6.2, wind:1.16, soft:79, hard:124},
    {name:'glass',   lift:58, drag:3.8, wind:.92,  soft:48, hard:88}
  ];
  // Cargo, release altitude, destination, pad width, winds top to bottom,
  // rooftops [centre, top, width], thermals [centre, width, lift], bonus letter.
  const routes = [
    [0,414,435,180,[62,62,54],[[222,405,98]],[],[238,303]],
    [0,392,390,168,[77,66,48],[[259,329,105]],[],[282,244]],
    [1,440,480,166,[85,62,37],[[212,396,94],[331,415,78]],[],[293,291]],
    [0,362,339,164,[58,91,34],[[192,358,75],[322,282,95]],[],[310,217]],
    [1,406,450,152,[86,55,38],[[252,320,88]],[],[154,316]],
    [2,368,423,160,[68,70,44],[[215,352,90]],[],[295,290]],

    [0,382,461,152,[-35,78,51],[[246,360,108]],[],[303,297]],
    [1,437,346,145,[-48,73,49],[[183,419,83],[335,337,90]],[],[251,309]],
    [0,390,417,160,[78,-42,56],[[271,298,99]],[],[278,202]],
    [2,435,443,146,[-40,83,40],[[193,399,85],[322,375,85]],[],[269,316]],
    [1,330,370,142,[76,43,-44],[[226,274,93],[347,350,75]],[],[285,224]],
    [2,394,340,152,[63,-50,59],[[267,289,90],[380,366,67]],[],[218,208]],

    [0,448,468,164,[70,70,54],[[251,335,92]],[[151,78,99]],[223,250]],
    [1,430,392,150,[84,74,42],[[193,354,84],[316,262,94]],[[246,76,132]],[316,201]],
    [0,403,444,142,[-53,84,55],[[303,374,104]],[[204,76,91]],[267,294]],
    [2,441,366,144,[74,90,56],[[211,332,90],[335,298,74]],[[146,84,131]],[278,217]],
    [0,378,469,134,[95,58,44],[[215,263,82]],[[142,70,108],[342,73,74]],[311,287]],
    [1,461,375,140,[87,-45,56],[[294,283,93]],[[173,100,143]],[247,209]],

    [2,411,414,135,[-58,92,50],[[181,385,85],[351,358,88]],[[259,73,104]],[282,287]],
    [1,420,465,132,[105,67,37],[[191,321,82],[335,389,85]],[[145,65,119]],[310,331]],
    [0,350,361,124,[83,48,-54],[[190,301,81],[340,247,94]],[[260,78,103]],[214,236]],
    [2,447,399,130,[75,-57,60],[[248,283,87],[357,343,78]],[[158,94,142]],[333,216]],
    [1,428,438,122,[-62,94,53],[[205,387,87],[334,356,88]],[[140,66,94],[278,65,91]],[264,306]],
    [2,463,373,116,[92,59,-48],[[201,340,89],[338,255,93]],[[145,82,148],[266,68,82]],[312,209]]
  ].map(([cargo,y,goal,w,winds,roofs,vents,letter],i) => ({
    index:i,cargo:types[cargo],y,goal,w,winds,roofs,vents,letter,x:506,
    precision: Math.round(w*(i<6?.24:i<12?.21:.18))
  }));
  // A layer boundary blends over 36 units, so even a reversal has finite shear.
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  function wind(l,y) {
    const [a,b,c]=l.winds;
    return a+(b-a)*clamp((y-270)/36,0,1)+(c-b)*clamp((y-376)/36,0,1);
  }
  function heat(l,x) {
    let v=0;
    for(const [cx,w,strength] of l.vents)
      v+=strength*clamp((w/2-Math.abs(x-cx))/14,0,1);
    return v;
  }
  function create(l) {
    return {l,x:70,y:l.y,vx:0,vy:0,n:2,time:0,letter:false,result:'',stars:0,
            jets:2,thrust:0,boost:0,angle:0,omega:0};
  }
  function change(s,d) {
    const n=clamp(s.n+d,0,4);
    if(n===s.n || s.result) return false;
    s.n=n;
    s.omega+=d*.28;
    return true;
  }
  function puff(s,d){
    if(Math.abs(d)!==1||s.jets<=0||s.boost>0||s.result)return false;
    s.jets--;s.thrust=d;s.boost=72;
    return true;
  }
  function land(s) {
    const l=s.l, speed=s.vy;
    s.y=l.goal;
    if(speed>l.cargo.hard) s.result='hard';
    else {
      s.soft=speed<=l.cargo.soft;
      s.center=Math.abs(s.x-l.x)<=l.precision;
      s.stars=1+Number(s.soft)+Number(s.center);
      s.result='win';
    }
  }
  function step(s) {
    if(s.result) return;
    const l=s.l, c=l.cargo, oldY=s.y;
    s.time++;
    // A side jet opposes the local wind but leaves vertical buoyancy unchanged.
    const jet=s.boost>0?s.thrust*Math.min(1,s.boost/18)*119:0;
    if(s.boost>0)s.boost--;
    const flow=wind(l,s.y)*c.wind+jet;
    const ax=(flow-s.vx)*4.4;
    const up=heat(l,s.x);
    const ay=((2-s.n)*c.lift-up-s.vy)*c.drag;
    // Damped load pendulum. A gust pulls the rig ahead of the box.
    s.omega+=(ax*.023-43*Math.sin(s.angle)-5.5*s.omega)*dt;
    s.angle=clamp(s.angle+s.omega*dt,-.38,.38);
    s.vx+=ax*dt; s.vy+=ay*dt;
    s.x+=s.vx*dt; s.y+=s.vy*dt;
    if(s.y<sky){s.y=sky; s.vy=0;}
    if(Math.abs(s.x-l.letter[0])<=33 && Math.abs(s.y-22-l.letter[1])<=37) s.letter=true;
    for(const [x,y,w] of l.roofs) {
      if(Math.abs(s.x-x)<w/2+14 && s.y>=y) {s.result='roof';return;}
    }
    const dx=Math.abs(s.x-l.x);
    // Crossing the top plane is the only way to land. Touching a wall from
    // below, or crossing with only a corner over the mat, cannot score.
    if(s.y>=l.goal && dx<=l.w/2+14){
      if(oldY<l.goal && dx<=l.w/2) land(s);
      else s.result='edge';
    } else if(s.y>=floor) s.result='ground';
    else if(s.x<18 || s.x>width-17 || s.time>=120*40) s.result='drift';
  }
  return {dt,width,height,sky,floor,create,step,change,puff,wind,heat,clamp,routes};
})();
if(typeof module !== 'undefined') module.exports=AirMail;
