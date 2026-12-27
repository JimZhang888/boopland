// Metres, seconds, positive distance into the valley. Rendering maps d to -Z.
(function (root) {
  'use strict';
  // Advance only the projectile clock. The same arc is traversed sooner,
  // so the vertical hold marks stay put while the required lead decreases.
  const flightRate = 1.25;
  const speed = 338 * flightRate, gravity = 9.81 * flightRate ** 2, eye = 27;
  const lanes = [
    {d:150, floor:8.9, scale:1, speed:5.35, gap:5.24, dir:1, first:1.02},
    {d:300, floor:5.2, scale:1.43, speed:11.5, gap:5.73, dir:-1, first:.76},
    {d:500, floor:9.5, scale:1.82, speed:18.5, gap:4.63, dir:1, first:1.62}
  ];
  const clamp = (x,a,b) => Math.max(a, Math.min(b,x));
  const smooth = x => (x=clamp(x,0,1), x*x*(3-2*x));
  // Piecewise ground profile along the one permitted line of fire.
  const profile=[[0,17], ...lanes.map(l=>[l.d,l.floor]),[750,32]];
  function ground(d) {
    for(let i=1;i<profile.length;i++){
      const [a,y]=profile[i-1], [b,z]=profile[i];
      if(d<=b)return y+(z-y)*(d-a)/(b-a);
    }
    return 32;
  }
  function runner(l,id,time) {
    // A deterministic gait and a different pace on each pass. Replays sample
    // the same function at fractional times, independent of display refresh.
    const cross = l.first + id*l.gap;
    const t = time-cross;
    const v = l.speed * (1+.14*Math.sin(id*5.12+l.scale*6));
    const x = l.dir*(l.speed*t+(v-l.speed)*clamp(t,-2,2)+v*.052*Math.sin(t*2));
    const phase = (t*v/l.scale)*1.73;
    const base = l.floor;
    return {x, d:l.d, y:base+l.scale*(3.08+.15*Math.cos(phase*2)),
      id, base, cross, dir:l.dir, phase, scale:l.scale, radius:1.98*l.scale, v};
  }
  const flight = (d,pitch) => d / (speed*Math.cos(pitch));
  const height = (t,pitch) => eye + speed*Math.sin(pitch)*t - gravity*t*t/2;
  const depth = (t,pitch) => speed*Math.cos(pitch)*t;
  function fire(time,pitch,broken) {
    // Ground interception is independent of which lane the player aimed at.
    // On a short shot keep that lane for feedback, never score through a hill.
    let best, end = 0;
    for (let d=1;d<=750;d++){
      end=flight(d,pitch);
      if(height(end,pitch)<=ground(d))break;
    }
    for(const lane of lanes){
      const d=lane.d, dt=flight(d,pitch), y=height(dt,pitch);
      const next=(time+dt-lane.first)/lane.gap;
      let id=Math.round(next);
      if(broken.has(d+'/'+id))id+=next>=id?1:-1;
      if(broken.has(d+'/'+id))continue;
      const target=runner(lane,id,time+dt);
      const dy = y-target.y;
      const err = Math.hypot(target.x,dy)/target.radius;
      // A miss belongs to the lane being aimed at. Prefer an on-height
      // crossing over a second, unrelated target high above/below it.
      const cost = Math.abs(dy)/d + Math.min(err,5)*.002;
      const hit = dt<=end && err<=1;
      if (!hit && best && best.cost<cost) continue;
      const bull = hit && err<=.32;
      const reason = hit ? (bull?'bull':'hit') : Math.abs(dy)>Math.abs(target.x)
        ? (dy>0?'high':'low') : target.x*target.dir>0?'late':'early';
      best={dt, err, cost, dy, hit, bull, target, reason};
      if (hit){end=dt;break}
    }
    if (!best || best.dt>end) {
      const lane=lanes.find(l=>l.d===best?.target.d)||lanes[0];
      const id=best?.target.id??Math.round((time+end-lane.first)/lane.gap);
      best={dt:end,grounded:true,hit:false,reason:'low',target:runner(lane,id,time+end)};
    }
    return {...best, end, time, pitch, before:new Set(broken)};
  }
  function points(shot,streak) {
    if(!shot.hit) return 0;
    return ({150:100,300:200,500:350})[shot.target.d] *
      (shot.bull?2:1) + 25*Math.min(5,streak-1);
  }
  const api={clamp, smooth, ground, eye, lanes, speed, gravity, flightRate,
    flight, height, depth, fire, runner, points};
  if (typeof module!=='undefined') module.exports=api;
  else root.RangeGame=api;
})(globalThis);
