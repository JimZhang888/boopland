(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.DeskDrift = api;
})(typeof window === 'object' ? window : globalThis, function () {
  'use strict';
  const TAU = Math.PI * 2, WIDTH = 960, HEIGHT = 700, ROAD = 100, RADIUS = 12;
  const TRACK_ID = 'desk-loop-1';
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const angleDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  // The original starts with an interpolating curve. The five newer courses use
  // uniform cubic splines so the edges stay continuous even at the hairpins.
  const setups = [
    { speed:98, slide:76, grip:9, loose:2.5, turn:1.7, yaw:2.6, response:14 },
    { speed:91, slide:70, grip:14, loose:4, turn:1.98, yaw:2.75, response:18 },
    { speed:112, slide:82, grip:7.8, loose:2.45, turn:1.47, yaw:2.27, response:11 },
    { speed:96, slide:84, grip:8, loose:2, turn:1.74, yaw:2.92, response:15 }
  ];
  const eraser=(x,y,angle=0)=>({kind:'eraser',x,y,angle,w:72,h:115});
  const cup=(x,y)=>({kind:'cup',x,y,r:43});
  const ruler=(x,y,angle=0)=>({kind:'ruler',x,y,angle,w:252,h:31});
  const courses = [
    [[[300, 568], [605, 576], [790, 496], [810, 301], [678, 146], [505, 211], [338, 153], [164, 227], [145, 425]],
      [eraser(218,359,-.16),cup(709,340),ruler(450,488,-.1)], [464,350], [.26,.575,.79], [34,24,19.5]],
    // Fast clockwise oval, with a tightening double apex on the left.
    [[[354,139],[666,139],[824,160],[857,392],[733,567],[515,585],[315,515],[98,489],[123,181]],
      [cup(237,303),eraser(717,352,.18),ruler(461,226)], [455,353], [.21,.73,.89], [30,23,19.5]],
    // Crossing changes of direction between the two lobes.
    [[[275,598],[490,379],[696,600],[855,526],[845,151],[652,109],[473,303],[267,100],[109,182],[111,537]],
      [cup(247,348),eraser(740,341,-.25)], [470,351], [.24,.46,.74], [36,26,22]],
    // Wedge – a long acceleration to a narrow northern tip.
    [[[386,572],[765,584],[874,436],[691,314],[476,81],[286,153],[243,339],[82,424],[161,573]],
      [cup(409,239),eraser(314,465,.89),ruler(541,482,.06)], [477,366], [.245,.55,.823], [35,24,19]],
    // Twin hairpins with a clockwise return.
    [[[297,130],[706,102],[868,186],[843,579],[604,608],[639,278],[344,302],[373,597],[94,571],[116,212]],
      [cup(731,393),cup(225,359)], [478,465], [.403,.55,.72], [42,30,24]],
    // Final: a long outer arc, then a tight inward hook.
    [[[379,581],[719,612],[853,466],[849,84],[582,116],[682,403],[378,439],[530,113],[179,109],[89,288],[251,372],[207,562]],
      [eraser(735,323,.04),cup(307,254)], [480,498], [.29,.48,.782], [43,31,25]]
  ];
  function circuit([anchors,obstacles,mascot,centres,goals],index) {
    const points = [];
    for (let i = 0; i < anchors.length; i++) {
      const p0 = anchors[(i + anchors.length - 1) % anchors.length], p1 = anchors[i], p2 = anchors[(i + 1) % anchors.length], p3 = anchors[(i + 2) % anchors.length];
      for (let j = 0; j < 48; j++) {
        const t = j / 48, t2 = t * t, t3 = t2 * t;
        const coord = k => index ? ((1-t)**3*p0[k] + (4-6*t2+3*t3)*p1[k] + (1+3*t+3*t2-3*t3)*p2[k] + t3*p3[k])/6 : .5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3);
        points.push({ x: coord(0), y: coord(1), s: 0 });
      }
    }
    let length = 0;
    for (let i = 0; i < points.length; i++) {
      const a = points[i], b = points[(i + 1) % points.length];
      a.s = length; a.dx = b.x - a.x; a.dy = b.y - a.y; a.len = Math.hypot(a.dx, a.dy);
      length += a.len;
    }
    function at(distance) {
      const s = ((distance % length) + length) % length;
      let lo = 0, hi = points.length - 1;
      while (lo < hi) { const m = Math.ceil((lo + hi) / 2); if (points[m].s <= s) lo = m; else hi = m - 1; }
      const p = points[lo], f = (s - p.s) / p.len;
      return { x: p.x + p.dx * f, y: p.y + p.dy * f, angle: Math.atan2(p.dy, p.dx), s };
    }
    function nearest(x, y) {
      let best = null, min = Infinity, limit = Infinity;
      for (const p of points) {
        if (Math.abs(x-p.x)>limit || Math.abs(y-p.y)>limit) continue;
        const t = clamp(((x - p.x) * p.dx + (y - p.y) * p.dy) / (p.len * p.len), 0, 1);
        const px = p.x + p.dx * t, py = p.y + p.dy * t, d2 = (x - px) ** 2 + (y - py) ** 2;
        if (d2 < min) { min = d2; limit=Math.sqrt(min)+10; best = { x: px, y: py, s: p.s + p.len * t, distance: Math.sqrt(d2), angle: Math.atan2(p.dy, p.dx) }; }
      }
      return best;
    }
    const zones = centres.map(c=>[c*length-105,c*length+105]);
    // Short, offset tape strips. Green pushes, blue reduces lateral grip.
    const strips = [[],[[.07,1,1],[.58,-1,1]],[[.085,1,-1],[.58,-1,-1]],
      [[.09,-1,1],[.39,1,1]],[[.255,1,-1],[.63,-1,-1]],
      [[.067,-1,1],[.38,1,-1],[.68,1,1],[.86,-1,-1]]][index]
      .map(([fraction,side,type])=>({s:length*fraction,side,type}));
    const id = index ? 'desk-loop-'+(index+1) : TRACK_ID;
    return {index,TRACK_ID:id,points,length,obstacles,at,nearest,mascot,zones,goals,strips};
  }
  const tracks = courses.map(circuit);
  const driftGoals = [[95,255,465],[90,220,415],[110,300,530],[110,300,530],[140,360,620],[145,375,650]];
  const cupOrder = [0,2,1,3,4,5];
  const medals = (track,drifting,value) => (drifting ? driftGoals[track.index] : track.goals)
    .filter(goal=>drifting ? value>=goal : value<=goal).length;
  function scoreDrift(run, before, drifting, speed, lateral) {
    const advance = run.progress - run.furthest;
    if (run.impact) run.combo=0;
    if (advance<=0) return;
    run.furthest=run.progress;
    const zones=tracks[run.track].zones;
    for(let i=0;i<zones.length;i++){
      const [from,to]=zones[i];
      if (before>=to || run.progress<from) continue;
      const distance=Math.min(to,run.progress)-Math.max(from,run.progress-advance);
      if (distance>0 && drifting && speed>55 && Math.abs(run.car.steer)>.18 &&
          Math.abs(lateral)>6 && !run.cooldown) {
        const earned=distance*(1+Math.min(.65,Math.abs(lateral)/58))*(1+.25*run.combo);
        run.zones[i]+=earned;
        run.score=Math.floor(run.zones.reduce((a,b)=>a+b,0));
      }
      if(run.progress>=to) run.combo=run.zones[i]>=40 ? run.combo+1 : 0;
    }
  }
  function contact(car, object) {
    if (object.r) {
      const dx = car.x - object.x, dy = car.y - object.y, d = Math.hypot(dx, dy);
      return d < object.r + RADIUS ? { nx: d ? dx / d : 1, ny: d ? dy / d : 0, depth: object.r + RADIUS - d } : null;
    }
    const c = Math.cos(object.angle), s = Math.sin(object.angle), dx = car.x - object.x, dy = car.y - object.y;
    const x = dx * c + dy * s, y = -dx * s + dy * c;
    let nx = x - clamp(x, -object.w / 2, object.w / 2), ny = y - clamp(y, -object.h / 2, object.h / 2), d = Math.hypot(nx, ny), depth;
    if (d >= RADIUS) return null;
    if (d === 0) {
      const ex = object.w / 2 - Math.abs(x), ey = object.h / 2 - Math.abs(y);
      nx = ex < ey ? (Math.sign(x) || 1) : 0; ny = ex < ey ? 0 : (Math.sign(y) || 1); depth = RADIUS + Math.min(ex, ey);
    } else { nx /= d; ny /= d; depth = RADIUS - d; }
    return { nx: nx * c - ny * s, ny: nx * s + ny * c, depth };
  }
  function makeRun(track=0,setup=0) {
    const {at}=tracks[track];
    const p = at(0), speed = 74;
    return {track,setup,brake:0,score:0,zones:[0,0,0],combo:0,furthest:0,stuck:0,surface:0,boost:0,offset:0,car: { x: p.x, y: p.y, angle: p.angle, vx: Math.cos(p.angle) * speed, vy: Math.sin(p.angle) * speed, steer: 0 }, time: 0, progress: 0, lastS: 0, nextGate: 1, splits: [], hits: 0, drift: 0, cooldown: 0, finished: false, expired: false, samples: [[0, p.x, p.y, p.angle, 0]], sampleClock: 0, impact: null };
  }
  function step(run, input, dt) {
    if (run.finished || run.expired || dt <= 0) return;
    dt = Math.min(dt, 1 / 30);
    const {length,nearest,obstacles,at}=tracks[run.track], tune=setups[run.setup];
    const car = run.car, before = run.progress, previousTime = run.time;
    run.time += dt; run.cooldown = Math.max(0, run.cooldown - dt); run.impact = null;
    const steer = clamp(input.steer || 0, -1, 1), drifting = !!input.drift;
    run.brake = Number.isFinite(input.brake) ? clamp(input.brake, 0, 1) : 0;
    car.steer += (steer - car.steer) * (1 - Math.exp(-dt * tune.response));
    const strip=tracks[run.track].strips.find(o=>Math.abs(run.lastS-o.s)<49 && run.offset*o.side>2);
    run.surface=strip?.type||0;
    run.boost=run.surface>0?.8:Math.max(0,run.boost-dt);
    const speed = Math.hypot(car.vx, car.vy);
    car.angle += car.steer * (drifting ? tune.yaw : tune.turn) * clamp(speed / 78, .28, 1.1) * dt;
    car.angle = Math.atan2(Math.sin(car.angle), Math.cos(car.angle));
    const fx = Math.cos(car.angle), fy = Math.sin(car.angle);
    let forward = car.vx * fx + car.vy * fy, lateral = -car.vx * fy + car.vy * fx;
    forward += ((drifting ? tune.slide : tune.speed + (run.boost ? 25 : 0)) - forward) * (drifting ? 2 : 1.5) * dt;
    lateral *= Math.exp(-(drifting ? tune.loose : tune.grip) * (run.surface<0?.44:1) * dt);
    // Feather the brake into a bend. Reducing slip tightens the line, but
    // staying on the pedal too long costs speed and ultimately steering authority.
    if (run.brake) {
      const traction = run.brake * (run.surface < 0 ? .44 : 1);
      forward *= Math.exp(-2.4 * traction * dt);
      lateral *= Math.exp(-tune.grip * traction * dt);
    }
    car.vx = fx * forward - fy * lateral; car.vy = fy * forward + fx * lateral;
    car.x += car.vx * dt; car.y += car.vy * dt;
    if (drifting && Math.abs(car.steer) > .18 && speed > 60) run.drift += dt;
    function bounce(hit) {
      car.x += hit.nx * (hit.depth + .15); car.y += hit.ny * (hit.depth + .15);
      const into = car.vx * hit.nx + car.vy * hit.ny;
      if (into < 0) { car.vx -= 1.35 * into * hit.nx; car.vy -= 1.35 * into * hit.ny; }
      if (!run.cooldown) {
        car.vx *= .62; car.vy *= .62; run.hits++; run.cooldown = .65;
        run.impact = { x: car.x - hit.nx * RADIUS, y: car.y - hit.ny * RADIUS, power: clamp(Math.abs(into) / 100, .25, 1) };
      }
    }
    for (const obstacle of obstacles) { const hit = contact(car, obstacle); if (hit) bounce(hit); }
    let near = nearest(car.x, car.y);
    if (near.distance > ROAD / 2 - RADIUS) {
      bounce({ nx: (near.x - car.x) / near.distance, ny: (near.y - car.y) / near.distance, depth: near.distance - (ROAD / 2 - RADIUS) });
      near = nearest(car.x, car.y);
    }
    let change = near.s - run.lastS;
    if (change < -length / 2) change += length;
    if (change > length / 2) change -= length;
    // Net, ordered progress: reversing at the line or cutting across the desk cannot finish a lap.
    // Reject a discontinuity without re-anchoring to the skipped section.
    const mismatch=Math.abs(near.s - ((before+change)%length+length)%length);
    if (Math.abs(change)>=20 || (mismatch>1 && mismatch<length-1)) {
      const safe=at(before);
      Object.assign(car,{x:safe.x,y:safe.y,angle:safe.angle,vx:0,vy:0});
      near=safe; change=0; run.combo=0;
    }
    run.progress += change;
    scoreDrift(run,before,drifting,speed,lateral);
    // Let the driver pivot away from a wall. Never steer an idle car.
    run.stuck=speed<19 && steer!==0 ? run.stuck+dt : 0;
    if (run.stuck>.25) car.angle+=steer*1.1*dt;
    run.offset=(car.y-near.y)*Math.cos(near.angle)-(car.x-near.x)*Math.sin(near.angle);
    run.lastS = near.s;
    const gate = run.nextGate * length / 3;
    if (run.progress >= gate && before < gate) {
      const fraction = clamp((gate - before) / (run.progress - before), 0, 1);
      run.splits.push(previousTime + dt * fraction); run.nextGate++;
      if (run.nextGate === 4) { run.finished = true; run.time = run.splits[2]; run.progress = length; }
    }
    run.sampleClock += dt;
    if (run.sampleClock >= 1 / 30 || run.finished) {
      run.samples.push([run.time, car.x, car.y, car.angle, run.progress]); run.sampleClock %= 1 / 30;
    }
    if (run.time >= 180 && !run.finished) run.expired = true;
  }
  function ghostAt(record, time) {
    if (!record || time > record.time) return null;
    const samples = record.samples;
    let lo = 0, hi = samples.length - 1;
    while (lo + 1 < hi) { const m = (lo + hi) >> 1; if (samples[m][0] <= time) lo = m; else hi = m; }
    const a = samples[lo], b = samples[hi], f = clamp((time - a[0]) / (b[0] - a[0] || 1), 0, 1);
    return { x: a[1] + (b[1] - a[1]) * f, y: a[2] + (b[2] - a[2]) * f, angle: a[3] + angleDiff(b[3], a[3]) * f };
  }
  function timeAtProgress(record, progress) {
    if (!record || progress < 0) return null;
    for (let i = 1; i < record.samples.length; i++) {
      const a = record.samples[i - 1], b = record.samples[i];
      if (a[4] <= progress && b[4] >= progress && b[4] > a[4]) return a[0] + (b[0] - a[0]) * (progress - a[4]) / (b[4] - a[4]);
    }
    return progress >= (tracks.find(c=>c.TRACK_ID===record.track)||tracks[0]).length ? record.time : 0;
  }
  function recordOf(run) {
    return { version: 1, track: tracks[run.track].TRACK_ID, setup:run.setup, score:run.score, zones:run.zones.map(Math.floor), time: run.time, splits: run.splits.slice(), hits: run.hits, drift: run.drift, samples: run.samples.map(sample => sample.slice()) };
  }
  function validRecord(r, expected) {
    const track=tracks.find(c=>c.TRACK_ID===r?.track);
    if(!track || expected!==undefined && track.index!==expected) return false;
    const {length}=track;
    if(r.setup!==undefined && (!Number.isInteger(r.setup)||!setups[r.setup]))return false;
    if(r.score!==undefined && (!Number.isInteger(r.score)||r.score<0||r.score>1350||
      !Array.isArray(r.zones)||r.zones.length!==3||r.zones.some(z=>!Number.isInteger(z)||z<0||z>521)||
      ![0,1,2].includes(r.score-r.zones.reduce((a,b)=>a+b,0))))return false;
    if (!r || r.version !== 1 || !Number.isFinite(r.time) || r.time < 10 || r.time > 180 || !Number.isInteger(r.hits) || r.hits < 0 || !Number.isFinite(r.drift) || r.drift < 0 || r.drift > r.time + .1) return false;
    if (!Array.isArray(r.splits) || r.splits.length !== 3 || r.splits.some((s, i) => !Number.isFinite(s) || s <= (i ? r.splits[i - 1] : 0)) || Math.abs(r.splits[2] - r.time) > .01) return false;
    if (!Array.isArray(r.samples) || r.samples.length < 3 || r.samples.length > 6000) return false;
    if (r.hits>280 || r.samples.length<r.time*28 || Math.abs(r.samples[0]?.[4])>.01) return false;
    return r.samples.every((s, i) => Array.isArray(s) && s.length === 5 && s.every(Number.isFinite) && s[0] >= 0 && s[0] <= r.time + .001 && (i === 0 || (s[0] > r.samples[i - 1][0] && s[0]-r.samples[i-1][0]<.1 && Math.abs(s[4]-r.samples[i-1][4])<52 && Math.hypot(s[1]-r.samples[i-1][1],s[2]-r.samples[i-1][2])<22)) && s[1] >= 0 && s[1] <= WIDTH && s[2] >= 0 && s[2] <= HEIGHT && Math.abs(s[3]) <= TAU && Math.abs(s[4]) <= length * 10) && r.samples[0][0] === 0 && Math.abs(r.samples.at(-1)[0] - r.time) < .01 && Math.abs(r.samples.at(-1)[4] - length) < .01;
  }
  return { WIDTH, HEIGHT, ROAD, RADIUS, ...tracks[0], tracks, setups, driftGoals, medals, cupOrder, contact, makeRun, step, recordOf, validRecord, ghostAt, timeAtProgress, angleDiff, clamp };
});
