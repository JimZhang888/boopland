/* Shared, deterministic parking simulation. Plain script also runs from file://. */
(function (root) {
  'use strict';
  const W = 800, H = 560, LENGTH = 58, WIDTH = 30;
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const angleDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  const obstacle = (x, y, length, width, angle = 0, kind = 'car', color = '#c2cbd1') => ({ x, y, length, width, angle, kind, color });
  const cone = (x, y) => obstacle(x, y, 20, 20, 0, 'cone');
  const planter = (x, y, length, width) => obstacle(x, y, length, width, 0, 'planter');
  const bay = (x, y, angle, reverse = false, length = 100, width = 62) => ({ x, y, angle, reverse, length, width });
  const levels = [
    { id: 'first', par: 24, limit: 120, start: { x: 145, y: 304, angle: 0 }, target: bay(644, 304, 0),
      obstacles: [cone(330, 244), cone(330, 364), cone(490, 244), cone(490, 364), planter(400, 100, 390, 48), planter(400, 468, 390, 48)],
      spots: [bay(645, 204, 0), bay(645, 404, 0)] },
    { id: 'turn', par: 36, limit: 150, start: { x: 135, y: 418, angle: 0 }, target: bay(641, 157, -Math.PI / 2),
      obstacles: [planter(340, 199, 300, 160), obstacle(532, 157, 58, 30, -Math.PI / 2), obstacle(739, 157, 58, 30, -Math.PI / 2), cone(540, 336), cone(730, 338)],
      spots: [bay(532, 157, -Math.PI / 2), bay(739, 157, -Math.PI / 2)] },
    { id: 'reverse', par: 27, limit: 120, start: { x: 400, y: 401, angle: Math.PI / 2 }, target: bay(400, 151, Math.PI / 2, true),
      obstacles: [obstacle(297, 151, 58, 30, Math.PI / 2, 'car', '#c5bcc6'), obstacle(503, 151, 58, 30, Math.PI / 2), cone(348, 246), cone(452, 246), planter(135, 290, 66, 240), planter(665, 290, 66, 240)],
      spots: [bay(297, 151, Math.PI / 2), bay(503, 151, Math.PI / 2)] },
    { id: 'slalom', par: 55, limit: 180, start: { x: 115, y: 411, angle: -Math.PI / 2 }, target: bay(666, 151, -Math.PI / 2),
      obstacles: [planter(275, 355, 68, 260), planter(485, 170, 68, 250), obstacle(566, 151, 58, 30, -Math.PI / 2), cone(760, 271)],
      spots: [bay(566, 151, -Math.PI / 2)] },
    { id: 'parallel', par: 55, limit: 180, start: { x: 590, y: 291, angle: 0 }, target: bay(380, 154, 0, true, 122, 62),
      obstacles: [obstacle(258, 154, 70, 32, 0, 'car', '#c5bcc6'), obstacle(508, 154, 70, 32), planter(380, 93, 362, 30), planter(380, 450, 360, 50), cone(145, 154), cone(652, 154)],
      spots: [bay(258, 154, 0, false, 102), bay(508, 154, 0, false, 102)] },
    { id: 'angle', par: 45, limit: 150, start: { x: 137, y: 411, angle: 0 }, target: bay(605, 178, -Math.PI / 4),
      obstacles: [obstacle(495, 168, 58, 30, -Math.PI / 4, 'car', '#c5bcc6'), obstacle(712, 205, 58, 30, -Math.PI / 4), planter(231, 157, 200, 100), cone(450, 330)],
      spots: [bay(495, 168, -Math.PI / 4), bay(712, 205, -Math.PI / 4)] },
    { id: 'garage', par: 55, limit: 180, start: { x: 188, y: 422, angle: 0 }, target: bay(600, 146, Math.PI / 2, true, 98, 54),
      obstacles: [planter(351, 204, 256, 120), obstacle(531, 146, 72, 34, Math.PI / 2), obstacle(669, 146, 72, 34, Math.PI / 2, 'car', '#c5bcc6'), cone(530, 255), cone(670, 255)],
      spots: [bay(531, 146, Math.PI / 2), bay(669, 146, Math.PI / 2)] },
    { id: 'master', par: 70, limit: 210, start: { x: 125, y: 435, angle: -Math.PI / 2 }, target: bay(655, 145, Math.PI / 2, true, 94, 54),
      obstacles: [planter(260, 358, 64, 268), planter(463, 165, 66, 235), obstacle(581, 145, 64, 32, Math.PI / 2), obstacle(729, 145, 64, 32, Math.PI / 2, 'car', '#c5bcc6'), cone(568, 252), cone(745, 252)],
      spots: [bay(581, 145, Math.PI / 2), bay(729, 145, Math.PI / 2)] }
  ];
  // Routes are lengths in lot units with signed turns at full lock. Negative
  // travel backs up. No pose or waypoints are fed into the driving simulation.
  const R = 60, LOCK = Math.atan(40 / R);
  const bend = (degrees, reverse = false) => [(reverse ? -1 : 1) * R * Math.abs(degrees) * Math.PI / 180, Math.sign(degrees)];
  const left = () => bend(-90), right = () => bend(90);
  const classicLines = [
    [499], [446,left(),201], [-250],
    [208,right(),139,right(),146,left(),172,left(),198],
    [-23,bend(-45,true),-144,bend(45,true)],
    [354.4,left(),94.6,bend(45),51], [352,right(),-336],
    [242,right(),125,right(),161,left(),165,right(),-329]
  ];
  const start = (x,y,angle=0) => ({x,y,angle});
  const block = (x,y,l,w,kind='crate') => obstacle(x,y,l,w,0,kind);
  const drill = (id,spawn,target,obstacles,line,par) =>
    ({id,start:spawn,target,obstacles,spots:[],lines:[line],mode:'drills',par,limit:180});
  const trip = (id,spawn,target,obstacles,lines,gates,par) =>
    ({id,start:spawn,target,obstacles,spots:[],lines,gates,mode:'routes',par,limit:210});
  levels.forEach((level,i) => { level.mode = 'classic'; level.lines=[classicLines[i]]; });
  levels.push(
    drill('stopLine',start(130,280),bay(580,280,0,false,74,46),
      [block(650,280,34,154),block(530,205,170,55),block(530,355,170,55),cone(338,238),cone(338,322)],
      [450],18),
    drill('backBend',start(630,410),bay(360,145,Math.PI/2,true,92,54),
      [block(525,214,176,194),block(222,230,120,220),cone(425,350),cone(295,350),cone(550,476)],
      [-210,bend(-90,true),-205],28),
    drill('offset',start(135,151),bay(651,356,0,false,92,48),
      [block(206,252,202,82,'stall'),block(600,225,190,100,'stall'),cone(300,93),cone(493,413),cone(580,413)],
      [155,bend(45),240,bend(-45),106],31),
    drill('shunt',start(134,392),bay(464,124,Math.PI/2,true,80,48),
      [block(255,195,260,214,'platform'),block(636,230,190,285,'platform'),cone(398,330),cone(527,332),block(470,515,154,30,'platform')],
      [270,right(),-328],36),
    trip('pier',start(105,175),bay(692,175,0),
      [block(400,296,243,98),block(400,78,243,70),cone(330,142),cone(330,208),cone(490,142),cone(490,208),cone(155,446),cone(645,446)],
      [[587],[30,right(),125,left(),310,left(),125,right(),7]],
      [[[228,175],[417,175]],[[195,324],[432,420]]],40),
    trip('bazaar',start(125,475,-Math.PI/2),bay(683,115,0),
      [block(249,278,97,168,'stall'),block(533,278,139,168,'stall'),cone(195,84),cone(618,184),cone(324,365),cone(435,187)],
      [[300,right(),498],[right(),133,left(),180,right(),245]],
      [[[125,263],[307,115]],[[248,415],[378,260]]],42),
    trip('terminal',start(110,280,Math.PI),bay(690,280,Math.PI,true,88,52),
      [block(400,280,176,134,'platform'),cone(326,65),cone(326,175),cone(468,385),cone(468,495),block(690,156,99,51,'platform'),block(690,404,99,51,'platform')],
      [[-55,bend(90,true),-40,bend(-90,true),-230,bend(-90,true),-40,bend(90,true),-55],
       [-55,bend(-90,true),-40,bend(90,true),-230,bend(90,true),-40,bend(-90,true),-55]],
      [[[225,193],[410,120]],[[225,367],[410,440]]],52),
    trip('loop',start(130,435),bay(140,125,0,true,90,54),
      [block(213,276,210,152),block(493,276,92,152,'stall'),block(754,277,30,274,'platform'),cone(347,226),cone(414,320),cone(597,375),cone(597,185)],
      [[190,left(),190,right(),-300],[460,left(),190,right(),-570]],
      [[[380,374],[380,263]],[[540,435],[650,270]]],55)
  );
  function corners(rect) {
    const c = Math.cos(rect.angle), s = Math.sin(rect.angle);
    return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => ({
      x: rect.x + a * rect.length / 2 * c - b * rect.width / 2 * s,
      y: rect.y + a * rect.length / 2 * s + b * rect.width / 2 * c
    }));
  }
  // A separating-axis test using projections avoids allocating corners for
  // every pair of obstacles in each preview frame.
  function separated(a,b,angle) {
    const c=Math.cos(angle), s=Math.sin(angle);
    const radius = r => Math.abs(Math.cos(angle-r.angle))*r.length + Math.abs(Math.sin(angle-r.angle))*r.width;
    return 2*Math.abs((b.x-a.x)*c+(b.y-a.y)*s) >= radius(a)+radius(b);
  }
  function overlaps(a,b) {
    return !separated(a,b,a.angle) && !separated(a,b,a.angle+Math.PI/2) &&
           !separated(a,b,b.angle) && !separated(a,b,b.angle+Math.PI/2);
  }
  function carRect(car) { return { x:car.x,y:car.y,angle:car.angle,length:LENGTH,width:WIDTH }; }
  function collision(car, level) {
    const rect=carRect(car), c=Math.abs(Math.cos(car.angle)), s=Math.abs(Math.sin(car.angle));
    const x=25+(LENGTH*c+WIDTH*s)/2, y=25+(LENGTH*s+WIDTH*c)/2;
    if(car.x<x || car.x>W-x || car.y<y || car.y>H-y) return true;
    return level.obstacles.some(o => Math.abs(car.x-o.x)<(o.length+o.width)/2+34 &&
      Math.abs(car.y-o.y)<(o.length+o.width)/2+34 && overlaps(rect,o));
  }
  function offset(car, target) {
    const c=Math.cos(target.angle), s=Math.sin(target.angle), dx=car.x-target.x, dy=car.y-target.y;
    return {along:dx*c+dy*s, lateral:-dx*s+dy*c, yaw:angleDiff(car.angle,target.angle)*180/Math.PI};
  }
  function parking(car, target) {
    const {along,lateral,yaw}=offset(car,target), angle=Math.abs(yaw)*Math.PI/180;
    const c=Math.abs(Math.cos(angle)), s=Math.abs(Math.sin(angle));
    const inside = 2*Math.abs(along)+LENGTH*c+WIDTH*s < target.length-4 &&
                   2*Math.abs(lateral)+LENGTH*s+WIDTH*c < target.width-4;
    return {inside, aligned:Math.abs(yaw)<10, stopped:Math.abs(car.speed)<3,
      direction:!target.reverse || car.lastDirection===-1,
      accuracy:Math.round(clamp(100-Math.hypot(along,lateral)*1.2-angle*90,0,100))};
  }
  function move(car,distance,steer) {
    const turn=distance/40*Math.tan(steer), half=turn/2;
    const chord=Math.abs(half)<1e-7?distance:distance*Math.sin(half)/half;
    car.x+=Math.cos(car.angle+half)*chord;
    car.y+=Math.sin(car.angle+half)*chord;
    car.angle=angleDiff(car.angle+turn,0);
  }
  function routeLine(level,branch=0) {
    const p={...level.start}, line=[];
    for (const section of level.lines[branch]) {
      const [d,b]=Array.isArray(section)?section:[section,0];
      line.push({...p,b,reverse:d<0,change:true});
      const n=Math.ceil(Math.abs(d)/4);
      for(let i=0;i<n;i++){move(p,d/n,b*LOCK);line.push({...p,b,reverse:d<0});}
    }
    return line;
  }
  function impactPoint(car,level) {
    const hull=corners(carRect(car)), other=level.obstacles.find(o=>overlaps(carRect(car),o));
    if(!other) return hull.find(p=>p.x<25||p.x>W-25||p.y<25||p.y>H-25) || car;
    for(const [points,rect] of [[hull,other],[corners(other),carRect(car)]]) {
      const inside=points.filter(p=>{const d=offset(p,rect);return Math.abs(d.along)<=rect.length/2 && Math.abs(d.lateral)<=rect.width/2;});
      if(inside.length) return {x:inside.reduce((a,p)=>a+p.x,0)/inside.length,y:inside.reduce((a,p)=>a+p.y,0)/inside.length};
    }
    return car;
  }
  function trajectory(car,level,direction=car.lastDirection||1) {
    const p={x:car.x,y:car.y,angle:car.angle}, points=[{...p,blocked:false}];
    for(let i=0;i<66;i++){
      move(p,2*direction,car.steer);
      const blocked=collision(p,level);
      points.push({...p,blocked,impact:blocked?impactPoint(p,level):null});
      if(blocked)break;
    }
    return points;
  }
  const BRAKE=275, DRAG=135;
  function releasePose(car,slow=false) {
    const p={x:car.x,y:car.y,angle:car.angle};
    if(!slow) {
      let speed=car.speed, steer=car.steer;
      while(Math.abs(speed)>0) {
        speed=Math.sign(speed)*Math.max(0,Math.abs(speed)-DRAG/120);
        steer*=1-16/120;
        move(p,speed/120,steer);
      }
    }
    return p;
  }
  class Game {
    constructor(index = 0) { this.reset(index); }
    reset(index = this.index || 0) {
      this.index=clamp(index,0,levels.length-1); this.level=levels[this.index];
      this.car={...this.level.start,speed:0,steer:0,lastDirection:0};
      this.elapsed=0; this.hits=0; this.hold=0; this.flash=0; this.contact=null;
      this.status='ready'; this.started=false; this.result=null;
      this.distance=0; this.shifts=0; this.detent=false; this.branch=-1; this.delivered=false; this.dwell=0;
    }
    start() { if(this.status==='ready'||this.status==='paused')this.status='playing'; }
    pause() { if(this.status==='playing')this.status='paused'; }
    step(dt,input={}) {
      let remaining=clamp(dt,0,0.1);
      while(remaining>1e-10 && this.status==='playing'){
        const step=Math.min(remaining,1/120);this.integrate(step,input);remaining-=step;
      }
    }
    integrate(dt,input) {
      const car=this.car, previous={x:car.x,y:car.y,angle:car.angle};
      const throttle=clamp(input.throttle||0,-1,1), steering=clamp(input.steering||0,-1,1);
      if(throttle)this.started=true;
      if(this.started)this.elapsed+=dt;
      this.flash=Math.max(0,this.flash-dt);
      // Precision mode has a latched wheel and a dead man's pedal. In
      // free drive a release recentres faster than the initial turn-in.
      car.steer=input.slow?steering*LOCK:car.steer+(steering*LOCK-car.steer)*Math.min(1,dt*(steering?11:16));
      const opposing=throttle*car.speed<0;
      const decel=rate=>Math.sign(car.speed)*Math.max(0,Math.abs(car.speed)-rate*dt);
      if(input.brake||opposing)car.speed=decel(BRAKE);
      else if(input.slow)car.speed=throttle*36;
      else if(throttle) {
        const distance=Math.hypot(car.x-this.level.target.x,car.y-this.level.target.y);
        const limit=Math.min(throttle<0?65:115,38+Math.max(0,distance-42)*.74);
        car.speed=Math.sign(throttle)*Math.min(Math.abs(car.speed)+84*dt,Math.max(limit,Math.abs(car.speed)-155*dt));
      } else car.speed=decel(DRAG);
      // Precision steering pauses at each 45° heading. Releasing the pedal
      // engages the next stroke, tapping the wheel again returns to straight.
      if(!input.slow||!throttle||input.brake)this.detent=false;
      if(this.detent)car.speed=0;
      let travel=car.speed*dt;
      if(input.slow && steering && travel && !opposing && !input.brake){
        const tick=Math.PI/4, sign=Math.sign(travel*steering);
        const next=(Math.floor(car.angle*sign/tick+1e-8)+1)*tick;
        const remaining=(next-car.angle*sign)*R;
        if(remaining<=Math.abs(travel)+1e-7){travel=Math.sign(travel)*remaining; this.detent=true;}
      }
      move(car,travel,car.steer);
      if(collision(car,this.level)){
        const impact=impactPoint(car,this.level);
        Object.assign(car,previous);car.speed=0;this.hold=0;
        if(!this.contact){this.hits++;this.flash=.65;this.contact={...previous,impact};}
        if(this.hits>=5)this.status='failed';
      }else{
        if(this.contact && Math.hypot(car.x-this.contact.x,car.y-this.contact.y)>7)this.contact=null;
        this.distance+=Math.abs(travel);
        if(Math.abs(car.speed)>2){
          const d=Math.sign(car.speed);
          if(car.lastDirection && d!==car.lastDirection)this.shifts++;
          car.lastDirection=d;
        }
      }
      if(this.detent)car.speed=0;
      const gates=this.level.gates;
      if(gates && !this.delivered){
        const near=([x,y])=>Math.hypot(car.x-x,car.y-y)<=33;
        if(this.branch<0)this.branch=gates.findIndex(pair=>near(pair[0]));
        if(this.branch>=0) {
          this.dwell=near(gates[this.branch][1]) && Math.abs(car.speed)<1 ? this.dwell+dt : 0;
          if(this.dwell>=.55)this.delivered=true;
        }
      }
      const check=parking(car,this.level.target);
      if((!gates||this.delivered) && check.inside && check.aligned && check.stopped && check.direction && !throttle)this.hold+=dt;
      else this.hold=0;
      if(this.status==='failed'||this.elapsed>=this.level.limit){this.status='failed';return;}
      if(this.hold>=1.2) {
        const stars=this.hits===0&&this.elapsed<=this.level.par&&check.accuracy>=70?3:this.hits<=2?2:1;
        this.result={stars,accuracy:check.accuracy,time:this.elapsed,hits:this.hits,distance:this.distance,shifts:this.shifts,
          score:Math.max(100,Math.round(1000+check.accuracy*5-this.elapsed*4-this.hits*180))};
        this.status='won';car.speed=0;
      }
    }
  }
  const api={W,H,LENGTH,WIDTH,levels,Game,trajectory,corners,overlaps,collision,parking,angleDiff,offset,releasePose,routeLine,LOCK};
  if(typeof module!=='undefined' && module.exports)module.exports=api;
  else root.ParkingEngine=api;
})(typeof globalThis!=='undefined'?globalThis:this);
