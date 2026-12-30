/* Distances in metres. X across the trail, Y above the ground, Z down the valley. */
(function (root) {
  'use strict';
  const step = 1 / 120, limit = 11, top = 17;
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(x, hi));
  const approach = (x, target, rate, dt) => target + (x - target) * Math.exp(-dt * rate);
  // A station is an actual cross section of the airspace. The brow of a tree
  // is wider than its foot. Hollow trees have an elliptical opening.
  const tree = (z, x, y = 21, r = 3.35) => ({kind:'tree', z, x, y, r});
  const hill = (z, y) => [-10,-5,0,5,10].map(x => tree(z,x,y,3.8));
  const arch = (z, x, y, r = 4.4, h = 3.5) => ({kind:'arch', z, x, y, r, h});
  const wall = (z, x, y, r, h) => [{...arch(z,x,y,r,h),sealed:true},
    ...[-1,1].flatMap(sign => [10,16,22].map(d => x+sign*d)
      .filter(p => Math.abs(p) < 14.3).map(p => tree(z,p,22,3.6)))];
  const wind = (z, x, y = 18) => ({kind:'wind', z, x, y, r:4.65, half:10});
  const stamp = (z, x, y) => ({kind:'stamp', z, x, y});
  const post = z => ({kind:'post', z});
  const levels = [];
  function mail(heavy, height, z, x, y, ...route) {
    const goal = {kind:'goal', z, x, y};
    const objects = route.flat().concat(goal).sort((a,b) => a.z - b.z);
    const list = kind => objects.filter(o => o.kind === kind);
    list('stamp').forEach((s,i) => s.bit = 1 << i);
    levels.push({id:levels.length, heavy, height, objects, goal, winds:list('wind'),
      posts:list('post'), stamps:list('stamp')});
  }

  // Birch wood · steering, tucking, lift, and hollow trunks
  mail(false,14, 96,5.8,6.5,
    stamp(22,0,12.3), tree(29,-7), tree(37,9), stamp(46,3,10.4),
    post(51), tree(64,-4), stamp(72,5,8.4));
  mail(false,16, 124,-6,6,
    stamp(25,-5,14),tree(35,2,21,4),tree(42,-11),stamp(60,4,11.2),
    tree(65,-4),post(77),tree(94,2),stamp(101,-7,8));
  mail(false,17, 106,2,4,
    stamp(20,0,15.4),tree(34,7),tree(43,-8),post(44),
    stamp(64,-2,7),tree(83,-6),stamp(89,2,5));
  mail(false,10, 142,-4,7,
    stamp(24,4,8),wind(49,5),tree(51,-4),stamp(71,4,13),
    post(77),hill(96,7),stamp(115,-3,9));
  mail(false,15, 152,5,7.4,
    stamp(23,-4,13),arch(45,-4,11.5),tree(43,8),
    wind(77,5),stamp(92,5,15),post(98),
    wall(122,2,10.2),stamp(129,2,9));

  // Hazel wood · the parcel, low thermals, and forks
  mail(true,15, 143,-5,6,
    stamp(24,3,12),tree(36,-2),tree(54,10),wind(65,3),
    stamp(87,2,12.6),post(91),hill(103,8.2),stamp(128,-5,8));
  mail(false,16, 148,3,8,
    stamp(20,-3,14),tree(37,4),wind(60,-5,7),
    stamp(83,-5,12),post(88),hill(100,8.3),stamp(128,3,8.5));
  mail(true,16, 165,0,4.4,
    tree(34,0,20,4),stamp(37,-7,11.5),
    wind(60,-7),wind(59,7),post(79),stamp(89,0,13.7),
    tree(106,-6),tree(111,6),arch(123,0,9.4),stamp(144,3,7));
  mail(false,13, 182,6,6,
    stamp(22,4,11.3),tree(37,-3),wind(55,6),
    hill(84,12),post(94),stamp(104,-4,14),
    wall(128,-5,8.5),stamp(146,-2,7.5),tree(156,-4));
  mail(true,12, 207,-6,4,
    tree(24,5),stamp(32,-4,8),wind(48,-5),arch(75,-4,11),
    post(89),tree(109,-2,22,4),stamp(118,6,6),wind(138,6,7),
    stamp(161,5,10),post(167),tree(184,1));

  // Maple wood · crossing lines and high passes
  mail(false,16, 194,7,5,
    arch(37,3,9),stamp(40,3,8.8),tree(62,6),wind(76,-6,8.7),
    stamp(94,-6,13),post(103),hill(121,9.5),
    tree(136,-2),arch(158,6,8),stamp(165,6,7.5));
  mail(true,17, 224,-6,6,
    tree(31,-2),stamp(40,6,12),arch(56,6,10),post(72),
    wind(88,-6),wind(86,6),tree(92,0),hill(113,9.6),
    stamp(132,-5,9.4),tree(145,1),wind(165,-6,6.8),
    post(180),stamp(194,-2,10.5),tree(201,4));
  mail(false,17, 215,-6,8,
    stamp(20,-4,15),wall(47,-5,8.4),tree(69,-4),
    wind(82,6,7.8),post(98),stamp(106,6,13),
    tree(131,0),wind(153,7),wind(153,-7),post(170),
    wall(188,-6,10.4,3.95,3.1),stamp(195,-6,10));
  mail(true,13, 230,5,6.8,
    stamp(21,4,10),wind(37,5),hill(64,10.8),post(76),
    tree(93,3),stamp(112,-5,7.8),wind(132,-6,6.8),
    wall(160,0,10.8),post(174),tree(191,-1),stamp(202,6,6),
    wind(212,6,6.2));
  mail(false,12, 255,-5,7,
    tree(31,1),stamp(38,-6,9),wind(57,-6),hill(84,11.6),
    post(95),tree(111,-3),arch(128,5,12),stamp(135,5,11.6),
    wind(164,5,6.2),hill(188,9.8),post(200),
    tree(218,0),stamp(227,-6,9.2));

  // Old growth · timed descents, low entries, multiple recoveries
  mail(true,17, 248,6,6.5,
    stamp(23,-4,14),tree(39,4),wind(60,-5,6.5),
    wall(89,-4,10.5,4,3.15),post(102),
    wind(134,5),stamp(155,5,11.4),tree(157,-4),hill(174,8.2),
    post(185),arch(203,5,5.9),stamp(211,5,5),wind(226,5,6));
  mail(false,17, 263,4,8,
    tree(29,0),wind(50,7,7),wind(51,-7,7),stamp(73,-6,14.5),
    hill(90,10),post(102),wall(128,4,6.4,3.95,3.1),
    stamp(138,5,5.8),tree(155,3),wind(172,-6,6.2),
    post(193),tree(213,-2),wind(226,6),stamp(242,5,13));
  mail(true,14, 275,-6,5.5,
    wind(34,6),tree(35,-2),stamp(56,6,14),hill(76,10.5),
    post(88),wall(108,-5,7.8),wind(137,-6,6.4),tree(154,2),
    stamp(174,-6,9.6),post(183),tree(204,0),wind(218,7,6.4),
    wind(218,-7),stamp(245,3,9.6),tree(253,6));
  mail(false,15, 286,6,6.5,
    wall(40,2,8),stamp(48,3,7.3),wind(70,6,7.4),
    hill(93,9.8),post(106),tree(123,2),stamp(143,-6,6),
    wind(161,-6,6.3),wall(186,-6,11,4,3),post(202),
    tree(222,-2),wind(242,6,5.2),hill(265,8),stamp(268,6,12));
  mail(true,17, 318,0,6,
    tree(25,1),stamp(34,-6,13),wind(60,-6,6.8),hill(84,9.4),
    post(95),wall(117,4,7.8,4,3.1),wind(144,6,7),tree(148,-3),
    stamp(168,5,10),post(182),tree(205,0,21,4),wind(219,-7,6.2),
    wind(219,7,5.6),hill(239,8),post(249),
    wall(268,-5,6.6,4,3.1),stamp(277,-5,5),wind(293,-4,6.3));
  function launch(level, race=false) {
    return {x:0, y:level.height, z:0, vx:0, vy:0, speed:11.3, tuck:0, lift:0,
      time:0, flare:0, stamp:0, cp:0, caught:-1, race, status:'fly', reason:'', perfect:false};
  }
  function hit(o,x,y) {
    const dx = Math.abs(x-o.x);
    if(o.kind==='tree') return y < o.y+.15 && dx < o.r * (y < o.y*.45 ? .69 : 1);
    return (o.sealed || dx < 7.2) && (dx*dx/(o.r*o.r) + ((y-o.y)/o.h)**2 > 1);
  }
  function fail(p,reason) {p.status='fail'; p.reason=reason}
  const canFlare=p=>p.speed>=14&&!p.flare&&p.status==='fly';
  function tick(level,p,input) {
    if(p.status!=='fly') return;
    const dt=step, heavy=level.heavy, last=p.z;
    const steer=clamp(input.turn||0,-1,1), dive=!!input.dive;
    // Spend the speed above cruise on a short upward arc. A fresh dive
    // cancels the flare. Heavy mail retains less of the excess speed.
    if(dive)p.flare=0;
    if(input.flare&&!dive&&canFlare(p)){
      p.flare=(p.speed-11.3)*(heavy?.76:.94);
      p.speed=11.3;p.tuck=Math.min(.08,p.tuck);
    }
    p.vx=approach(p.vx,steer*(heavy?9.5:10.4),10,dt);
    p.x=clamp(p.x+p.vx*dt,-limit,limit);
    if(Math.abs(p.x)===limit) p.vx=0;
    p.tuck=approach(p.tuck,dive?1:0,11,dt);
    p.speed=approach(p.speed,(dive?22.6:11.3)-Math.abs(p.vx)*.115,dive?1.7:.55,dt);
    p.z=Math.min(level.goal.z,p.z+p.speed*dt);
    p.time+=dt;
    let rise=0;
    for(let i=0;i<level.winds.length;i++){
      const w=level.winds[i], dz=Math.abs(p.z-w.z), dx=Math.abs(p.x-w.x);
      if(dz>w.half || dx>=w.r || dive || p.tuck>.4) continue;
      if(p.y>w.y && p.caught!==i) continue;
      p.caught=i;
      rise=.485*clamp((w.r-dx)/1.55,0,1)*clamp((w.half-dz)/2,0,1);
    }
    p.lift=rise;
    const glide=(heavy?-1.38:-.89)+Math.max(0,p.speed-11.3)*.145;
    p.vy=glide*(1-p.tuck) - (heavy?7.35:6.95)*p.tuck + rise*p.speed;
    if(p.flare){
      p.vy+=p.flare;
      p.flare*=Math.exp(-3.25*dt);
      if(p.flare<.13)p.flare=0;
    }
    p.y=Math.min(top,p.y+p.vy*dt);
    if(p.y<.35) return fail(p,'ground');
    for(const o of level.objects) {
      if(o.z<=last || o.z>p.z) continue;
      const dx=Math.abs(p.x-o.x), dy=Math.abs(p.y-o.y);
      switch(o.kind){
        case 'tree':case 'arch':
          if(hit(o,p.x,p.y)) return fail(p,o.kind);
          break;
        case 'post':p.cp++; break;
        case 'stamp':
          if((dx/2.85)**2+(dy/2.55)**2<=1) p.stamp|=o.bit;
          break;
        case 'goal': {
          const margin=p.race?1:1.18;
          const accuracy=Math.hypot(dx/4.35,dy/3.7);
          if(accuracy>margin) return fail(p, dx/4.35>dy/3.7?'side':p.y>o.y?'high':'low');
          p.perfect=accuracy<=.47;
          p.status='won';
        }
      }
    }
  }
  function medals(p){return p.status==='won' ? 1+Number(p.stamp===7)+Number(p.perfect) : 0}
  function next(level,p) {
    return level.objects.find(o=>o.z>p.z && (o.kind==='arch'||o.kind==='stamp'||o.kind==='goal'||
      (o.kind==='wind' && p.caught!==level.winds.indexOf(o) &&
       !level.winds.some(w=>w!==o && Math.abs(w.z-o.z)<5 && Math.abs(w.x-p.x)<Math.abs(o.x-p.x)))));
  }
  // The range is a cue only. Releasing the tuck carries speed into the
  // glide, so a fast approach needs to begin dropping a little earlier.
  function guidance(level,p) {
    const target=next(level,p);
    if(!target)return null;
    const wind=target.kind==='wind',dy=target.kind==='stamp'?2.55:target.h||3.7;
    const lo=wind?0:Math.max(0,target.y-dy),hi=Math.min(top,wind?target.y:target.y+dy);
    const dist=target.z-p.z;
    const overshoot=p.y-(level.heavy?.122:.079)*dist-hi-p.tuck*.6+Math.max(0,p.speed-11.3)*.27+(p.flare||0)*.3;
    const lower=overshoot>-.45&&dist<42&&(!wind||target.y<17)&&!p.lift&&p.y>3.4;
    return {target,lo,hi,dist,lower};
  }
  const flight={canFlare,levels,guidance,launch,tick,step,hit,clamp,next,medals,limit,top};
  if(typeof module!=='undefined' && module.exports) module.exports=flight;
  else root.MailFlight=flight;
})(globalThis);
