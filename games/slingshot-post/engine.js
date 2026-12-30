(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.SlingshotPost = api;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';
  const WIDTH = 1000, HEIGHT = 560, GROUND = 502, GRAVITY = 440, SPEED = 760, STEP = 1 / 120;
  const ORIGIN = Object.freeze({ x: 140, y: 398 });
  // Coordinates and forces are in the postcard's own drawing units.
  const stream = (x,w,ax,ay,extra={}) => ({x,w,ax,ay,...extra});
  const bell = (x,y,r=29) => ({x,y,r});
  const gate = x => ({x,y:94,w:22,h:408});
  const wall = (x,y,w=54) => ({x,y,w,h:GROUND-y});
  const pad = (x1,x2,y1=460,y2=y1) => ({x1,x2,y1,y2});
  const stop = (x,y,aim,options) => ({
    wind:0, obstacles:[], pads:[], target:{x,y}, aim,...options
  });
  const LEVELS = [
    { wind: 0, target: { x: 835, y: 340 }, obstacles: [], pads: [], aim: [42, 78] },
    { wind: 0, target: { x: 855, y: 345 }, bounce: true, obstacles: [], pads: [{ x1: 390, y1: 460, x2: 650, y2: 460 }], aim: [16, 70] },
    { wind: 75, target: { x: 865, y: 300 }, obstacles: [{ x: 500, y: 365, w: 60, h: 137 }], pads: [], aim: [46, 72] },
    { wind: -65, target: { x: 840, y: 300 }, obstacles: [{ x: 510, y: 360, w: 70, h: 142 }], pads: [{ x1: 355, y1: 464, x2: 480, y2: 448 }], aim: [48, 88] },
    { wind: 0, target: { x: 870, y: 355 }, switch: { x: 440, y: 310, r: 23 }, gate: { x: 680, y: 135, w: 23, h: 367 }, obstacles: [], pads: [], aim: [30, 78] },
    { wind: 40, target: { x: 875, y: 330 }, shutter: { x: 600, y: 280, w: 25, h: 170, amplitude: 100, period: 3.6 }, obstacles: [], pads: [], aim: [45, 76] },
    { wind: 0, target: { x: 860, y: 310, amplitude: 65, period: 4.8 }, bounce: true, obstacles: [], pads: [{ x1: 380, y1: 462, x2: 665, y2: 462 }], aim: [17, 71] },
    { wind: -30, target: { x: 895, y: 300 }, switch: { x: 380, y: 315, r: 25 }, gate: { x: 785, y: 120, w: 23, h: 382 }, bounce: true, obstacles: [], pads: [{ x1: 480, y1: 465, x2: 720, y2: 465 }], aim: [25, 84] },
    // Air mail. The currents apply only inside the illustrated columns.
    stop(835,207,[26,70],{ flows:[stream(338,190,0,-635)], obstacles:[wall(615,284)] }),
    stop(875,383,[46,76],{ flows:[stream(550,182,0,765)], obstacles:[wall(395,277)] }),
    stop(803,307,[29,83],{ wind:66, flows:[stream(406,220,-540,0)], obstacles:[wall(604,338)] }),
    stop(870,297,[32,74],{ flows:[stream(356,260,0,570,{period:5})], obstacles:[wall(658,340)] }),
    // Timetables. Moving destinations, sliding hatches, open intervals.
    stop(820,280,[41,75],{ target:{x:820,y:280,dx:81,period:4.8}, wind:-48 }),
    stop(875,350,[30,79],{ window:4.8, obstacles:[wall(432,332)] }),
    stop(850,300,[35,81],{ target:{x:850,y:300,dx:50,amplitude:69,period:5},
      shutter:{x:508,y:212,w:32,h:179,amplitude:105,period:5} }),
    stop(829,326,[17,72],{ window:5, bounce:true, pads:[pad(375,651)], wind:43 }),
    // Relay route. A numbered bell arms the next one.
    stop(860,339,[29,72],{ switch:bell(331,296), relay:bell(610,273), gate:gate(723) }),
    stop(869,204,[25,70],{ switch:bell(305,332), flows:[stream(392,175,0,-704,{powered:true})],
      gate:gate(707), obstacles:[wall(609,278)] }),
    stop(887,303,[21,70],{ bounce:true,pads:[pad(340,570,457,437)], switch:bell(678,353), gate:gate(770) }),
    stop(873,349,[17,62],{ bounce:true, double:true,pads:[pad(282,454,405),pad(510,738,471,442)] }),
    stop(880,318,[36,75],{ switch:bell(393,274,34), gate:gate(701), timer:.85, wind:-33 }),
    stop(891,348,[33,74],{ switch:bell(307,293), relay:bell(666,247,33), gate:gate(769),
      flows:[stream(400,184,0,515,{period:5,powered:true})] }),
    stop(870,246,[20,82],{ bounce:true,pads:[pad(347,547)], flows:[stream(557,162,0,-510)],
      shutter:{x:733,y:232,w:24,h:142,amplitude:114,period:5} }),
    stop(890,320,[20,74],{ switch:bell(320,355), relay:bell(688,382,32), gate:gate(770),
      window:5, bounce:true, pads:[pad(394,610,462)], target:{x:890,y:320,amplitude:50,period:5} })
  ];
  // Bonus feathers sit on alternate, playable arcs. Collect and deliver in one flight.
  [
    [506,100],[304,266],[433,143],[590,105],[579,336],[355,139],[310,278],[540,343],
    [588,123],[522,109],[530,166],[483,117],[515,112],[587,119],[368,193],[321,317],
    [470,310],[540,218],[351,404],[497,320],[567,250],[484,180],[300,392],[480,391]
  ].forEach(([x,y],i)=>{LEVELS[i].feather={x,y};});
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  function targetAt(level, time) {
    const t = level.target;
    return { x: t.x + (t.dx ? Math.cos(time * Math.PI * 2 / t.period) * t.dx : 0), y: t.y + (t.amplitude ? Math.sin(time * Math.PI * 2 / t.period) * t.amplitude : 0), w: 76, h: 62 };
  }
  function shutterAt(level, time) {
    const s = level.shutter;
    return s ? { ...s, y: s.y + Math.sin(time * Math.PI * 2 / s.period) * s.amplitude } : null;
  }
  function flowAt(flow, time, powered) {
    if (flow.powered && !powered) return 0;
    return flow.period ? Math.sin(time * 2 * Math.PI / flow.period) : 1;
  }
  function cycle(l) {
    return l.window || l.target.period || l.shutter?.period || l.flows?.find(f=>f.period)?.period || 0;
  }
  function openAt(l,time) {
    return !l.window || time % l.window < l.window*.52;
  }
  function circleRect(ball, rect) {
    const px = clamp(ball.x, rect.x, rect.x + rect.w), py = clamp(ball.y, rect.y, rect.y + rect.h);
    const dx = ball.x - px, dy = ball.y - py, distance = Math.hypot(dx, dy);
    if (distance >= ball.r) return null;
    if (distance > 0.00001) return { nx: dx / distance, ny: dy / distance, depth: ball.r - distance };
    const sides = [
      { nx: -1, ny: 0, depth: ball.x - rect.x + ball.r },
      { nx: 1, ny: 0, depth: rect.x + rect.w - ball.x + ball.r },
      { nx: 0, ny: -1, depth: ball.y - rect.y + ball.r },
      { nx: 0, ny: 1, depth: rect.y + rect.h - ball.y + ball.r }
    ];
    return sides.sort((a, b) => a.depth - b.depth)[0];
  }
  function reflect(ball, nx, ny, depth, restitution) {
    ball.x += nx * (depth + 0.15); ball.y += ny * (depth + 0.15);
    const dot = ball.vx * nx + ball.vy * ny;
    if (dot >= 0) return false;
    ball.vx -= (1 + restitution) * dot * nx;
    ball.vy -= (1 + restitution) * dot * ny;
    return true;
  }
  function padCollision(ball, pad) {
    const dx = pad.x2 - pad.x1, dy = pad.y2 - pad.y1, length = Math.hypot(dx, dy);
    const nx = dy / length, ny = -dx / length;
    const along = ((ball.x - pad.x1) * dx + (ball.y - pad.y1) * dy) / (length * length);
    if (along < 0 || along > 1) return false;
    const distance = (ball.x - pad.x1) * nx + (ball.y - pad.y1) * ny;
    if (distance < 0 || distance > ball.r || ball.vx * nx + ball.vy * ny >= 0) return false;
    return reflect(ball, nx, ny, ball.r - distance, 1.14);
  }
  class Game {
    constructor(level = 0, practice=false) { this.practice=practice; this.reset(level); }
    reset(index = this.index) {
      this.index = clamp(Math.floor(Number(index) || 0), 0, LEVELS.length - 1);
      this.level = LEVELS[this.index]; this.state = 'ready'; this.time = 0; this.shots = 0;
      this.ball = null; this.trail = []; this.events = []; this.bounces = 0;
      this.switched = false; this.paused = false; this.flightTime = 0; this.accumulator = 0;
      this.active = 0; this.boards = 0; this.until = 0; this.last = null; this.picked = false;
      this.stars = 0; this.trailClock = 0;
    }
    gateOpen() { return this.switched && (!this.level.timer || this.time < this.until); }
    eligible() {
      const l=this.level;
      return (!l.switch || this.gateOpen()) && (!l.bounce || this.bounces > 0)
        && (!l.double || this.boards===3) && openAt(l,this.time);
    }
    mark(kind,b=this.ball) {
      this.events.push(kind);
      this.marks.push({kind,x:b.x,y:b.y,time:this.flightTime});
    }
    finish(reason) {
      const {x,y}=this.ball;
      this.trail.push({x,y});
      this.last={...this.start, index:this.index, duration:this.flightTime, reason, x, y,
        marks:this.marks, trail:this.trail, picked:this.picked, closest:this.closest};
    }
    launch(angle, power) {
      if (this.paused || this.state !== 'ready' || !Number.isFinite(angle) || !Number.isFinite(power) || power < 8) return false;
      const rad = clamp(angle, 5, 80) * Math.PI / 180, speed = SPEED * clamp(power, 8, 100) / 100;
      this.ball = { x: ORIGIN.x, y: ORIGIN.y, vx: Math.cos(rad) * speed, vy: -Math.sin(rad) * speed, r: 12, rotation: 0 };
      this.start={angle,power,time:this.time};
      this.active=0; this.boards=0; this.until=0; this.marks=[]; this.closest=null; this.picked=false;
      this.shots++; this.bounces = 0; this.switched = false; this.flightTime = 0; this.trailClock = 0;
      this.trail = [{ x: ORIGIN.x, y: ORIGIN.y }]; this.state = 'flying'; this.events.push('launch'); return true;
    }
    dive() {
      if (this.paused || this.state !== 'flying' || this.start.dive !== undefined) return false;
      // Store the exact physics tick, so replay and seeking reproduce the strike.
      this.start.dive = Math.round(this.flightTime / STEP);
      this.ball.vx *= .62;
      this.ball.vy = Math.max(0, this.ball.vy) + 178;
      this.mark('dive'); return true;
    }
    miss() {
      const l=this.level, marks=this.marks;
      let reason='short';
      if(marks.some(m=>m.kind==='closed')) reason='closed';
      else if(l.timer && this.switched && !this.gateOpen()) reason='expired';
      else if(l.switch && !this.switched) reason=this.active?'secondBell':'needBell';
      else if(l.bounce && (!this.bounces || (l.double && this.boards!==3))) reason='needPad';
      else if(marks.some(m=>m.kind==='shutter')) reason='shutter';
      else if(marks.some(m=>m.kind==='bump')) reason='wall';
      else if(this.closest && this.closest.dx>-55) reason=this.closest.dy<0?'high':'low';
      this.finish(reason);
      this.ball=null; this.switched=false; this.active=0; this.boards=0; this.bounces=0; this.picked=false;
      this.state=this.shots>=3 && !this.practice?'lost':'ready'; this.events.push('miss');
    }
    advance(delta) {
      if (this.paused || !Number.isFinite(delta) || delta <= 0 || this.state === 'won' || this.state === 'lost') return;
      // Fixed small steps keep rebound and thin-gate collisions consistent across displays.
      this.accumulator += Math.min(delta, 0.1);
      while (this.accumulator >= STEP) { this.accumulator -= STEP; this.step(STEP); }
    }
    step(dt) {
      if (this.state === 'won' || this.state === 'lost') return;
      this.time += dt;
      if (this.state !== 'flying') return;
      const b = this.ball, l = this.level;
      this.flightTime += dt;
      b.vx += l.wind * dt; b.vy += GRAVITY * dt;
      for(const flow of l.flows || []) {
        if(b.x<flow.x || b.x>flow.x+flow.w) continue;
        const scale=flowAt(flow,this.time,this.active)*dt;
        b.vx+=flow.ax*scale; b.vy+=flow.ay*scale;
      }
      b.x += b.vx * dt; b.y += b.vy * dt; b.rotation += b.vx * dt / 42;
      const bell=this.active===0?l.switch:l.relay;
      if (bell && !this.switched && Math.hypot(b.x-bell.x,b.y-bell.y)<b.r+bell.r) {
        this.active++;
        this.switched=!l.relay || this.active===2;
        this.until=this.time+(l.timer||0);
        this.mark(this.switched?'switch':'relay',bell);
      }
      if(l.feather && !this.picked && Math.hypot(b.x-l.feather.x,b.y-l.feather.y)<b.r+21){
        this.picked=true; this.mark('feather',l.feather);
      }
      for(let i=0;i<l.pads.length;i++) if(padCollision(b,l.pads[i])){
        this.boards|=1<<i; this.bounces++; this.mark('bounce');
      }
      const barriers = [...l.obstacles];
      if (l.gate && !this.gateOpen()) barriers.push(l.gate);
      const shutter = shutterAt(l, this.time); if (shutter) barriers.push(shutter);
      for (const rect of barriers) {
        const hit = circleRect(b, rect);
        if (hit && reflect(b, hit.nx, hit.ny, hit.depth, 0.65)) this.mark(rect===shutter?'shutter':rect===l.gate?'blocked':'bump');
      }
      const t = targetAt(l, this.time);
      const dx=b.x-t.x, dy=b.y-t.y, distance=dx*dx+dy*dy;
      if(!this.closest || distance<this.closest.distance) this.closest={dx,dy,distance,x:b.x,y:b.y,t};
      if (Math.abs(b.x - t.x) < t.w / 2 - 5 && Math.abs(b.y - t.y) < t.h / 2 - 4) {
        if (this.eligible()) {
          this.state = 'won'; this.stars = this.practice ? 0 : 4 - this.shots; this.events.push('win'); this.finish('win');
          b.x = t.x; b.y = t.y; return;
        }
        if (b.vx > 0) { this.mark(!openAt(l,this.time)?'closed':'locked'); b.x = t.x - t.w / 2 - b.r; b.vx *= -0.6; }
      }
      this.trailClock += dt;
      if (this.trailClock >= 0.035) { this.trailClock = 0; this.trail.push({ x: b.x, y: b.y }); }
      if (b.y + b.r >= GROUND || b.x < -70 || b.x > WIDTH + 70 || b.y < -320 || this.flightTime > 10) this.miss();
    }
    drainEvents() { return this.events.splice(0); }
  }
  function preview(level, angle, power, time = 0) {
    // Simulate the actual rules on a separate instance; aiming never mutates a live run.
    const ghost = new Game(level); ghost.time = time; ghost.launch(angle, power);
    const points = [];
    for (let i = 0; i < 210 && ghost.state === 'flying'; i++) {
      ghost.step(STEP);
      if (i % 9 === 0 && ghost.ball) points.push({ x: ghost.ball.x, y: ghost.ball.y });
    }
    return points;
  }
  function simulate(index,{angle,power,time,dive},seconds=11) {
    const ghost=new Game(index); ghost.time=time; ghost.launch(angle,power);
    for(let i=0;i<Math.round(Math.min(11,seconds)/STEP) && ghost.state==='flying';i++) {
      if (i === dive) ghost.dive();
      ghost.step(STEP);
    }
    if (ghost.state === 'flying' && ghost.start.dive === undefined &&
        Math.round(ghost.flightTime / STEP) === dive) ghost.dive();
    return ghost;
  }
  function cleanSave(raw) {
    const best = LEVELS.map((_, i) => Number.isInteger(raw?.best?.[i]) ? clamp(raw.best[i], 0, 3) : 0);
    const feathers=best.map((n,i)=>!!n && raw?.feathers?.[i]===true);
    // Store only a launch recipe. Never trust an archived result or trajectory.
    const receipts=best.map((n,i)=>{
      const shot=raw?.receipts?.[i];
      if(!n || !shot)return null;
      const {angle,power,time}=shot;
      if(![angle,power,time].every(Number.isFinite) || angle<5 || angle>80 ||
          power<8 || power>100 || time<0 || time>1e8)return null;
      if (Number.isInteger(shot.dive) && shot.dive >= 0 && shot.dive <= 10 / STEP)
        return {angle,power,time,dive:shot.dive};
      return {angle,power,time};
    });
    let unlocked = 1;
    for (let i = 0; i < LEVELS.length - 1 && best[i] > 0; i++) unlocked = i + 2;
    return { best, feathers, receipts, unlocked, current: clamp(Number.isInteger(raw?.current) ? raw.current : 0, 0, unlocked - 1) };
  }
  return Object.freeze({ WIDTH, HEIGHT, GROUND, GRAVITY, SPEED, STEP, ORIGIN, LEVELS, Game, simulate, cycle, openAt, flowAt, preview, targetAt, shutterAt, cleanSave, circleRect });
});
