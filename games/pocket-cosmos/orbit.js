/* World units per second. The stars carry the mass. Planets are test particles
   except for their solid surfaces. Preview and flight share the same integrator. */
(function (root) {
  'use strict';
  const TAU = 2 * Math.PI, MU = 4600000, DT = 1 / 120;
  const BINARY = 88, OMEGA = Math.sqrt(MU / BINARY ** 3);
  const MODES = ['free', 'fleet', 'life', 'paint', 'twin'];
  const RADII = [19, 17, 18, 16, 18];
  const growth=[0,.55,1.25,2.1,3.2];
  const stages = ['seed', 'water', 'tree', 'town', 'moon'];
  const LIMIT = 10, EDGE = 363, MAX_INK = 7200;
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
  function stars(mode, time) {
    if (mode !== 'twin') return [{x: 0, y: 0, r: 44}];
    const x = BINARY / 2 * Math.cos(OMEGA * time), y = BINARY / 2 * Math.sin(OMEGA * time);
    return [{x, y, r: 23}, {x: -x, y: -y, r: 23}];
  }
  function circular(x, y, sign = 1) {
    const r = Math.max(Math.hypot(x, y), 1), k = sign * Math.sqrt(MU / r) / r;
    return {vx: -k * y, vy: k * x};
  }
  function planet(x, y, color, velocity = circular(x, y)) {
    return {x, y, ...velocity, color, r: RADII[color], turns: 0, life: 0, stage: 0, trail: []};
  }
  function create(mode, intro = false) {
    const s = {mode, ticks: 0, bodies: [], color: 0, level: 0, hold: 0, done: false,
      ink: [], inkBreak: true, help: intro, near: new Set()};
    if (mode === 'free' && intro) {
      const p = planet(145, -104, 0);
      p.life = p.turns = 2.2; p.stage = 3;
      for (let i = 160; i > 0; i--) {
        const a = -TAU * i / 160;
        p.trail.push([p.x * Math.cos(a) - p.y * Math.sin(a), p.y * Math.cos(a) + p.x * Math.sin(a)]);
      }
      s.bodies.push(p);
      s.color = 1;
    }
    if (mode === 'paint' && intro) {
      s.bodies.push(planet(0, -216, 1), planet(0, 126, 0, circular(0, 126, -1)));
      s.color = 2;
    }
    return s;
  }
  // Half kick at each end of a drift. Evaluate the binary at BOTH endpoints.
  function kick(p, centers) {
    for (const sun of centers) {
      const x = sun.x - p.x, y = sun.y - p.y, d2 = Math.max(1, x*x + y*y);
      const k = DT * MU / (2 * centers.length * d2 * Math.sqrt(d2));
      p.vx += x * k; p.vy += y * k;
    }
  }
  function closest(ax, ay, bx, by) {
    const x = bx - ax, y = by - ay;
    const t = clamp(-(ax*x + ay*y) / (x*x + y*y || 1), 0, 1);
    return (ax + t*x) ** 2 + (ay + t*y) ** 2;
  }
  function step(s, emit, preview = false) {
    const list = s.bodies;
    const before = stars(s.mode, s.ticks * DT), after = stars(s.mode, ++s.ticks * DT);
    let removed = false;
    for (const p of list) {
      const x = p.oldX = p.x, y = p.oldY = p.y;
      kick(p, before);
      p.x += DT * p.vx; p.y += DT * p.vy;
      for (let i = 0; i < before.length; i++) {
        const a = before[i], b = after[i];
        const d = closest(x - a.x, y - a.y, p.x - b.x, p.y - b.y);
        if (d <= (a.r + p.r) ** 2) p.hit = 'fall';
        else if (!preview && d < (a.r + p.r + 9) ** 2 && !p.hot) {
          p.hot = true; emit('near', p);
        } else if (d > (a.r + p.r + 12) ** 2 && before.length === 1) p.hot = false;
      }
      const r2 = p.x*p.x + p.y*p.y;
      if (r2 > EDGE*EDGE && !p.hit) p.hit = 'escape';
      if (p.hit) { removed = true; continue; }
      kick(p, after);
      const angle = Math.atan2(x*p.y - y*p.x, x*p.x + y*p.y) / TAU;
      p.turns += angle;
      if (preview) continue;
      if (s.mode !== 'life' || (r2 >= 110 ** 2 && r2 <= 224 ** 2)) p.life += Math.abs(angle);
      const last = p.trail[p.trail.length - 1];
      if (!last || (p.x-last[0])**2 + (p.y-last[1])**2 > 25) {
        if (p.trail.length === 400) p.trail.shift();
        p.trail.push([p.x, p.y]);
      }
    }
    for (let i = 0; i < list.length; i++) {
      const a = list[i];
      if (a.hit && a.hit !== 'escape') continue;
      for (let j = 0; j < i; j++) {
        const b = list[j];
        if (b.hit && b.hit !== 'escape') continue;
        const d = closest(a.oldX-b.oldX, a.oldY-b.oldY, a.x-b.x, a.y-b.y);
        const r = a.r + b.r;
        if (d <= r*r) {
          a.hit = b.hit = 'crash';
          removed = true;
          break;
        }
        if (!preview) {
          const key = i * LIMIT + j;
          if (d < (r+13)**2 && !s.near.has(key)) {
            s.near.add(key);
            emit('near', {x:(a.x+b.x)/2, y:(a.y+b.y)/2, color:a.color});
          } else if (d > (r+19)**2) s.near.delete(key);
        }
      }
    }
    if (removed) {
      s.bodies = list.filter(p => !p.hit);
      if (!preview) {
        s.inkBreak = true;
        s.near.clear();
        for (const p of list) if (p.hit) emit(p.hit, p);
      }
    }
    if (preview) return;
    for (const p of s.bodies) {
      if (p.stage < 4 && p.life >= growth[p.stage+1]) {
        p.stage++; emit(stages[p.stage], p);
      }
    }
    if (s.mode === 'paint' && s.ticks % 3 === 0 && s.bodies.length) drawPoint(s);
    if (!s.done && ['fleet','life','twin'].includes(s.mode)) {
      const goal = progress(s);
      s.hold = goal.n >= goal.target ? s.hold + 1 : 0;
      if (s.hold >= goal.seconds * 120) { s.done = true; emit('won'); }
    }
  }
  function progress(s) {
    if (s.mode === 'life') return {n: new Set(s.bodies.filter(p => p.stage >= 3).map(p => p.color)).size, target: 3, seconds: 1};
    const twin = s.mode === 'twin';
    return {n: s.bodies.filter(p => Math.abs(p.turns) >= (twin ? 2 : 1)).length,
      target: twin ? 2 : 3 + s.level, seconds: twin ? 1 : 2 + s.level * 2};
  }
  // A pencil attached to the centroid of the orbiters. A gap prevents a line
  // jumping across the picture when a planet is added or lost.
  function drawPoint(s) {
    let x = 0, y = 0;
    for (const p of s.bodies) { x += p.x; y += p.y; }
    const n = s.bodies.length;
    if (s.ink.length >= MAX_INK) s.ink.splice(0, 600);
    const color=(s.bodies[n-1].color+Math.floor(s.ticks/480))%5;
    s.ink.push([Math.round(x*10/n)||0, Math.round(y*10/n)||0, color, s.inkBreak ? 1 : 0]);
    s.inkBreak = false;
  }
  function predict(s, shot, replace) {
    const p = {...shot}, sim = {mode:s.mode, ticks:s.ticks, bodies:s.bodies.map(b=>b===replace?p:{...b})};
    if (!replace) sim.bodies.push(p);
    const path = [[p.x, p.y]];
    for (let i = 1; i <= 2600; i++) {
      step(sim, null, true);
      const end = p.hit || Math.abs(p.turns) >= 1;
      if (i%4 === 0 || end) path.push([p.x, p.y]);
      if (end) break;
    }
    return {path, result:p.hit || (Math.abs(p.turns) >= 1 ? 'orbit' : 'drift')};
  }
  // In paint mode, choose an integer ratio of periods. Kepler's third
  // law gives the radii. Keep both phases and leave clearance at conjunction.
  function duet(s, laps) {
    if (s.mode!=='paint' || s.bodies.length!==2 || ![1,2,3].includes(laps)) return null;
    const list=s.bodies, radii=list.map(p=>Math.hypot(p.x,p.y));
    const outer=radii[0]>=radii[1]?0:1;
    const ratio=(laps/(laps+1))**(2/3);
    const size=clamp(Math.max(...radii),Math.max(80/ratio,(list[0].r+list[1].r+6)/(1-ratio)),325);
    return list.map((p,i)=>{
      const angle=Math.atan2(p.y,p.x), r=size*(i===outer?1:ratio);
      const x=r*Math.cos(angle),y=r*Math.sin(angle);
      return {...p,x,y,...circular(x,y,i===outer?1:-1),trail:[],turns:0};
    });
  }
  function pack(s) {
    const {mode,ticks,color,level,hold,done,help,ink,inkBreak} = s;
    return {mode,ticks,color,level,hold,done,help,ink:[...ink],inkBreak,
      bodies:s.bodies.map(({x,y,vx,vy,color,turns,life,stage,trail}) =>
        ({x,y,vx,vy,color,turns,life,stage,trail:trail.slice()}))};
  }
  const integer = (v,max) => Number.isInteger(v) && v >= 0 && v <= max;
  const valid = (v,n) => Number.isFinite(v) && Math.abs(v) <= n;
  function restore(raw, mode) {
    if (!raw || raw.mode !== mode || !MODES.includes(mode) || !integer(raw.ticks,1e13)
      || !integer(raw.level,2) || !integer(raw.color,4) || !integer(raw.hold,720)
      || !Array.isArray(raw.bodies) || raw.bodies.length > LIMIT) return null;
    const s = create(mode);
    for (const k of ['ticks','color','level','hold']) s[k] = raw[k];
    for (const k of ['done','help','inkBreak']) s[k] = raw[k] === true;
    for (const b of raw.bodies) {
      if (!b || !integer(b.color,4) || !integer(b.stage,4) || !valid(b.life,1e12) || b.life<0 ||
          !valid(b.turns,1e12) || !valid(b.x,EDGE) || !valid(b.y,EDGE) ||
          !valid(b.vx,2000) || !valid(b.vy,2000)) return null;
      const p = planet(b.x,b.y,b.color,{vx:b.vx,vy:b.vy});
      p.life=b.life; p.turns=b.turns; p.stage=b.stage;
      if (Array.isArray(b.trail)) p.trail=b.trail.slice(-400).filter(v=>Array.isArray(v)&&valid(v[0],EDGE)&&valid(v[1],EDGE));
      s.bodies.push(p);
    }
    if (mode === 'paint' && Array.isArray(raw.ink)) {
      s.ink=raw.ink.slice(-MAX_INK).filter(v=>Array.isArray(v)&&valid(v[0],3700)&&valid(v[1],3700)&&integer(v[2],4)&&integer(v[3],1));
    }
    return s;
  }
  root.Cosmos = {stars, circular, planet, create, step, predict, progress, duet, pack, restore, clamp, TAU, DT, stages, growth, MODES, LIMIT, EDGE, RADII, MAX_INK};
})(typeof window === 'object' ? window : module.exports);
