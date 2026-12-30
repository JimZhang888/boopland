/* Cloud Harbour — deterministic, DOM-free flight simulation. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.SkyTraffic = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const VERSION = 1, W = 900, H = 700, STEP = 1 / 30;
  const TAU = Math.PI * 2;
  const TYPES = Object.freeze({
    swift: { min: 21, cruise: 29, max: 38, turn: 0.92, accel: 5, fuel: 390 },
    heron: { min: 23, cruise: 33, max: 43, turn: 0.85, accel: 4, fuel: 420 }
  });
  const HOLDS = [{ x: 170, y: 130 }, { x: 170, y: 565 }, { x: 765, y: 120 }, { x: 765, y: 580 }];
  const EXITS = [{ id: 'W', x: 40, y: 350 }, { id: 'N', x: 450, y: 40 }, { id: 'E', x: 860, y: 350 }, { id: 'S', x: 450, y: 660 }];
  const SHIFTS = [
    { count: 8, wave: 2, runways: 1, dir: 1, wind: 1, cross: 0, zones: [] },
    { count: 10, wave: 3, runways: 1, dir: 1, wind: 3, cross: 1, zones: [{ x: 420, y: 390, r: 56 }] },
    { count: 12, wave: 3, runways: 2, dir: 1, wind: 2, cross: -1, zones: [{ x: 420, y: 350, r: 65 }, { x: 580, y: 580, r: 34 }] },
    { count: 14, wave: 3, runways: 2, dir: -1, wind: 4, cross: 1, zones: [{ x: 420, y: 350, r: 65 }, { x: 610, y: 100, r: 38 }] },
    { count: 16, wave: 4, runways: 2, dir: 1, wind: 4, cross: 2, zones: [{ x: 420, y: 350, r: 72 }, { x: 430, y: 580, r: 35 }] },
    { count: 18, wave: 4, runways: 2, dir: -1, wind: 5, cross: -2.5, zones: [{ x: 420, y: 350, r: 68 }, { x: 600, y: 575, r: 38 }, { x: 610, y: 105, r: 36 }] }
  ];
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  const angle = n => ((n + Math.PI) % TAU + TAU) % TAU - Math.PI;
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const copy = value => JSON.parse(JSON.stringify(value));
  function segmentDistance(a, b, p) {
    const dx = b.x - a.x, dy = b.y - a.y;
    const t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(a.x + dx * t - p.x, a.y + dy * t - p.y);
  }
  // Relative swept motion, not just endpoint overlap: crossing planes cannot tunnel.
  function sweptDistance(a0, a1, b0, b1) {
    return segmentDistance({ x: a0.x - b0.x, y: a0.y - b0.y }, { x: a1.x - b1.x, y: a1.y - b1.y }, { x: 0, y: 0 });
  }
  function random(s) {
    let n = s.rng >>> 0;
    n ^= n << 13; n ^= n >>> 17; n ^= n << 5;
    s.rng = n >>> 0;
    return s.rng / 4294967296;
  }
  function runway(s, id) { return s.runways.find(r => r.id === id); }
  function aircraft(s, id) { return s.planes.find(p => p.id === id); }
  function approach(s, id) {
    const r = runway(s, id), dir = SHIFTS[s.shift].dir;
    return { fix: { x: dir === 1 ? 340 : 790, y: r.y, role: 'approach' },
      threshold: { x: dir === 1 ? 520 : 665, y: r.y, role: 'land' },
      end: { x: dir === 1 ? 665 : 520, y: r.y }, heading: dir === 1 ? 0 : Math.PI };
  }
  function newCampaign(seed = 314159) {
    const s = { version: VERSION, seed: (seed >>> 0) || 1, rng: 1, shift: 0, status: 'playing', paused: true, rate: 1,
      time: 0, totalTime: 0, handled: 0, released: 0, wave: 0, waveWait: 0, serial: 0,
      planes: [], runways: [], zones: [], wind: { x: 0, y: 0 }, warnings: [], incident: null, results: [], nearMisses: 0, warningActive: false };
    initializeShift(s);
    return s;
  }
  // Short sorties are separate journals. Their initial roster is always the first
  // wave of a real shift, so practice uses the same physics and runway rules.
  const THEMES = [0, 2, 5];
  function newSortie(mode, index) {
    const daily = mode === 'daily';
    if (!['daily', 'theme', 'practice'].includes(mode) || !Number.isInteger(index) ||
        index < 0 || index > (daily ? 99999999 : mode === 'practice' ? 5 : 2)) throw RangeError('sortie');
    const variant = daily ? index % 24 : index;
    const theme = mode === 'practice' ? -1 : variant % 3;
    const s = newCampaign(420 + variant * 137);
    s.shift = theme === -1 ? index : THEMES[theme];
    s.sortie = {mode, index, theme, stamps: 0, lanes: 0, first: ''};
    initializeShift(s);
    return s;
  }
  function quota(s) { return s.sortie ? SHIFTS[s.shift].wave : SHIFTS[s.shift].count; }
  function rings(s) {
    const t = s.sortie;
    if (!t || t.theme === -1 || t.theme === 1) return [];
    const dx = t.mode === 'daily' ? (Math.floor(t.index % 24 / 3) - 3) * 13 : 0;
    return [{x: 330 + dx, y: 118, r: 44}, {x: 330 - dx, y: 558, r: 44}];
  }
  function score(s) {
    const t = s.sortie;
    if (!t || t.theme < 0) return null;
    const goals = [];
    if (t.theme !== 1) goals.push(['mail', t.stamps === 3]);
    if (t.theme !== 0) goals.push(['split', t.lanes === 3]);
    if (t.theme === 1) goals.push(['express', t.first === 'departure']);
    if (t.theme === 0) goals.push(['swiftMail', s.handled === quota(s) && s.time <= 85]);
    const bonus = goals.filter(g => g[1]).length * 120;
    const safety = Math.max(0, 90 - s.nearMisses * 30);
    const pace = Math.max(0, [105, 135, 210][t.theme] - Math.ceil(s.time));
    return {goals, bonus, safety, pace, total: s.handled * 100 + bonus + safety + pace};
  }
  function initializeShift(s) {
    const cfg = SHIFTS[s.shift];
    s.rng = ((s.seed ^ Math.imul(s.shift + 1, 2654435761)) >>> 0) || 1;
    s.time = 0; s.handled = 0; s.released = 0; s.wave = 0; s.waveWait = 0; s.serial = 0;
    s.status = 'playing'; s.paused = true; s.planes = []; s.warnings = []; s.incident = null; s.nearMisses = 0; s.warningActive = false;
    s.zones = copy(cfg.zones); s.wind = { x: -cfg.dir * cfg.wind, y: cfg.cross };
    s.runways = [{ id: 'A', y: 240, owner: null, cooldown: 0 }];
    if (cfg.runways === 2) s.runways.push({ id: 'B', y: 460, owner: null, cooldown: 0 });
    if (s.sortie) Object.assign(s.sortie, {stamps: 0, lanes: 0, first: ''});
    releaseWave(s);
    if (s.sortie?.mode === 'daily') {
      const outbound = s.planes.find(p => p.kind === 'departure');
      if (outbound) outbound.exit = EXITS[Math.floor(s.sortie.index / 3) % 4].id;
    }
  }
  function releaseWave(s) {
    const cfg = SHIFTS[s.shift];
    if (s.released >= cfg.count) return;
    const n = Math.min(cfg.wave, cfg.count - s.released);
    const gates = [0, 1, 2, 3];
    // First duty begins on the approach side; later waves use all four sectors.
    for (let j = gates.length - 1; j > 0; --j) { const k = Math.floor(random(s) * (j + 1)); [gates[j], gates[k]] = [gates[k], gates[j]]; }
    if (s.shift === 0) { gates[0] = 0; gates[1] = 1; }
    for (let j = 0; j < n; j++) {
      const gate = gates[j], h = HOLDS[gate], id = 'C' + String(++s.serial).padStart(2, '0');
      const kind = j === n - 1 && (s.wave > 0 || s.shift > 0) ? 'departure' : 'arrival';
      const type = s.shift > 1 && random(s) > 0.55 ? 'heron' : 'swift';
      const r = s.runways[(s.wave + j) % s.runways.length];
      const urgent = s.shift >= 4 && j === 0 && s.wave % 2 === 1;
      const p = { id, kind, type, phase: kind === 'arrival' ? 'airborne' : 'queued',
        x: h.x + 55, y: h.y, heading: Math.PI / 2, speed: TYPES[type].min, speedMode: 0,
        route: [], originalRoute: [], trail: [], hold: gate, holding: true, runway: kind === 'departure' ? r.id : null,
        exit: EXITS[(s.wave + j + s.shift) % 4].id, fuel: urgent ? 240 : TYPES[type].fuel,
        urgent, note: '', reserved: false };
      if (kind === 'departure') { p.x = 580 + j * 20; p.y = r.y + 44; p.holding = false; }
      s.planes.push(p); s.released++;
    }
    s.wave++; s.waveWait = 0;
  }
  function clearPath(a, b, zones, margin = 68) { return zones.every(z => segmentDistance(a, b, z) > z.r + Math.max(9, Math.min(margin, distance(a, z) - z.r - 3, distance(b, z) - z.r - 3))); }
  // Visibility graph around weather circles. It proposes terrain-safe approaches;
  // other moving aircraft are intentionally left to the controller's judgement.
  function navigate(s, from, to) {
    if (clearPath(from, to, s.zones)) return [{ x: to.x, y: to.y }];
    const nodes = [{ x: from.x, y: from.y }, { x: to.x, y: to.y }];
    for (const z of s.zones) for (let k = 0; k < 16; ++k) {
      const a = k * TAU / 16, p = { x: z.x + Math.cos(a) * (z.r + 106), y: z.y + Math.sin(a) * (z.r + 106) };
      if (p.x > 32 && p.x < W - 32 && p.y > 32 && p.y < H - 32 && s.zones.every(q => distance(p, q) > q.r + 38)) nodes.push(p);
    }
    const costs = nodes.map(() => Infinity), prev = nodes.map(() => -1), done = new Set(); costs[0] = 0;
    for (let n = 0; n < nodes.length; n++) {
      let u = -1;
      for (let i = 0; i < nodes.length; ++i) if (!done.has(i) && (u < 0 || costs[i] < costs[u])) u = i;
      if (u < 0 || !Number.isFinite(costs[u])) break;
      if (u === 1) break;
      done.add(u);
      for (let v = 0; v < nodes.length; ++v) if (!done.has(v) && clearPath(nodes[u], nodes[v], s.zones)) {
        const c = costs[u] + distance(nodes[u], nodes[v]);
        if (c < costs[v]) { costs[v] = c; prev[v] = u; }
      }
    }
    if (!Number.isFinite(costs[1])) return [{ x: to.x, y: to.y }];
    const path = []; let at = 1;
    while (at !== 0 && at >= 0) { path.unshift(nodes[at]); at = prev[at]; }
    return path;
  }
  function releaseReservation(s, p) {
    for (const r of s.runways) if (r.owner === p.id) r.owner = null;
    p.reserved = false;
  }
  function rememberRoute(p) { p.originalRoute = [{ x: p.x, y: p.y }, ...copy(p.route)].slice(0, 90); }
  // The order takes effect *after* crossing the fix, including in forecasts.
  function manualFix(q) {
    const fix = { x: clamp(q.x, 25, W - 25), y: clamp(q.y, 25, H - 25), role: 'manual' };
    if ([0, 1, 2].includes(q.outbound)) fix.outbound = q.outbound;
    return fix;
  }
  function cycleOrder(s, id, i) {
    const p = aircraft(s, id), q = p?.route[i];
    if (s.status !== 'playing' || !s.paused || p?.phase !== 'airborne' || q?.role !== 'manual') return false;
    if (q.outbound === 2) delete q.outbound;
    else q.outbound = (q.outbound ?? -1) + 1;
    return true;
  }
  function setRoute(s, id, points) {
    const p = aircraft(s, id);
    if (s.status !== 'playing' || !p || p.phase !== 'airborne' || !Array.isArray(points) || points.length > 80 || !points.every(q => q && Number.isFinite(q.x) && Number.isFinite(q.y))) return false;
    rememberRoute(p); releaseReservation(s, p); p.note = ''; p.holding = false;
    p.route = points.map(manualFix);
    if (!p.route.length) return hold(s, id);
    return true;
  }
  function assignLanding(s, id, runwayId, via = []) {
    const p = aircraft(s, id), r = runway(s, runwayId);
    if (s.status !== 'playing' || !p || !r || p.kind !== 'arrival' || p.phase !== 'airborne' || !Array.isArray(via) || via.length > 70 || !via.every(q => q && Number.isFinite(q.x) && Number.isFinite(q.y))) return false;
    rememberRoute(p); releaseReservation(s, p);
    const app = approach(s, runwayId);
    const points = via.map(manualFix);
    const from = points.at(-1) || p;
    const eastbound = SHIFTS[s.shift].dir === 1;
    const join = { x: eastbound ? 150 : 835, y: r.y + (eastbound ? 0 : (from.y < r.y ? -105 : 105)) };
    const nav = navigate(s, from, join);
    p.route = [...points, ...nav, ...(!eastbound ? [{ x: 835, y: r.y }] : []), app.fix, app.threshold]; p.holding = false; p.runway = runwayId; p.speedMode = 0; p.note = '';
    return true;
  }
  function hold(s, id) {
    const p = aircraft(s, id);
    if (s.status !== 'playing' || !p || p.phase !== 'airborne') return false;
    rememberRoute(p); releaseReservation(s, p); p.speedMode = 0;
    const h = HOLDS[p.hold], entry = { x: h.x + 55, y: h.y };
    p.route = distance(p, h) < 85 ? [] : navigate(s, p, entry);
    p.holding = !p.route.length; p.note = 'holding'; return true;
  }
  function setSpeed(s, id, mode) {
    const p = aircraft(s, id);
    if (!p || p.phase !== 'airborne' || ![0, 1, 2].includes(mode) || s.status !== 'playing') return false;
    p.speedMode = mode; return true;
  }
  function takeoff(s, id) {
    const p = aircraft(s, id), r = p && runway(s, p.runway);
    if (s.status !== 'playing' || !p || p.phase !== 'queued' || !r || r.owner || r.cooldown > 0) return false;
    const app = approach(s, r.id);
    r.owner = p.id; p.reserved = true; p.phase = 'takeoff'; p.holding = false;
    p.x = app.threshold.x; p.y = r.y; p.heading = app.heading; p.speed = 28; p.note = '';
    const exit = EXITS.find(e => e.id === p.exit);
    const ahead = { x: SHIFTS[s.shift].dir === 1 ? 780 : 260, y: r.y };
    p.route = [ahead, ...navigate(s, ahead, exit)];
    p.route[p.route.length - 1].role = 'exit'; p.originalRoute = copy(p.route); return true;
  }
  function goAround(s, p, reason) {
    hold(s, p.id); p.note = reason;
  }
  function lose(s, reason, ids) { if (s.status !== 'playing') return; s.status = 'lost'; s.paused = true; s.incident = { reason, ids: ids || [] }; }
  function finishPlane(s, p, completed) { completed.add(p.id); }
  function consumeWaypoint(s, p, q, completed) {
    if (q.role === 'manual' && q.outbound !== undefined) p.speedMode = q.outbound;
    if (q.role === 'approach') {
      const r = runway(s, p.runway);
      if (!r || (r.owner && r.owner !== p.id) || r.cooldown > 0) { goAround(s, p, 'busy'); return false; }
      r.owner = p.id; p.reserved = true;
    }
    if (q.role === 'land') {
      const app = approach(s, p.runway), r = runway(s, p.runway);
      if (!r || r.owner !== p.id) { goAround(s, p, 'busy'); return false; }
      if (Math.abs(angle(p.heading - app.heading)) > 0.32 || p.speed > 28) { goAround(s, p, 'alignment'); return false; }
      p.phase = 'landing'; p.heading = app.heading; p.y = r.y; p.x = app.threshold.x; p.route = []; p.speed = 24; return false;
    }
    if (q.role === 'exit' && p.kind === 'departure') { finishPlane(s, p, completed); return false; }
    return true;
  }
  function movePlane(s, p, dt, completed) {
    if (p.phase === 'queued' || p.phase === 'done') return;
    p.fuel -= dt;
    if (p.fuel <= 0) { lose(s, 'fuel', [p.id]); return; }
    const before = { x: p.x, y: p.y };
    if (p.phase === 'landing' || p.phase === 'takeoff') {
      const app = approach(s, p.runway), dir = SHIFTS[s.shift].dir;
      p.x += dir * p.speed * dt;
      if (dir * (p.x - app.end.x) >= 0) {
        if (p.phase === 'landing') finishPlane(s, p, completed);
        else { const r = runway(s, p.runway); p.phase = 'airborne'; p.reserved = false; r.owner = null; r.cooldown = 8; }
      }
      return;
    }
    const spec = TYPES[p.type];
    const targetSpeed = [spec.min, spec.cruise, spec.max][p.speedMode];
    p.speed += clamp(targetSpeed - p.speed, -spec.accel * dt, spec.accel * dt);
    let target = p.route[0];
    if (!target) {
      p.holding = true;
      const h = HOLDS[p.hold], a = Math.atan2(p.y - h.y, p.x - h.x) + 0.55;
      target = { x: h.x + Math.cos(a) * 55, y: h.y + Math.sin(a) * 55 };
    }
    const groundAngle = Math.atan2(target.y - p.y, target.x - p.x);
    // Crab into the crosswind while retaining bounded yaw and acceleration.
    const desired = Math.atan2(Math.sin(groundAngle) * p.speed - s.wind.y, Math.cos(groundAngle) * p.speed - s.wind.x);
    p.heading = angle(p.heading + clamp(angle(desired - p.heading), -spec.turn * dt, spec.turn * dt));
    p.x += (Math.cos(p.heading) * p.speed + s.wind.x) * dt;
    p.y += (Math.sin(p.heading) * p.speed + s.wind.y) * dt;
    let consumed = 0;
    while (p.route.length && consumed++ < 80) {
      const q = p.route[0], radius = q.role === 'land' ? 14 : q.role === 'exit' ? 26 : 32;
      if (segmentDistance(before, p, q) > radius) break;
      p.route.shift();
      if (!consumeWaypoint(s, p, q, completed)) break;
    }
    if (p.kind === 'departure' && p.phase === 'airborne') {
      const exit = EXITS.find(e => e.id === p.exit);
      if (segmentDistance(before, p, exit) < 22) finishPlane(s, p, completed);
    }
    if (p.phase === 'airborne' && !p.route.length && !p.holding && !completed.has(p.id)) hold(s, p.id);
  }
  function predict(s) {
    const ps = s.planes.filter(p => p.phase !== 'queued' && p.phase !== 'done');
    const warnings = [];
    for (let i = 0; i < ps.length; ++i) for (let j = i + 1; j < ps.length; ++j) {
      const a = ps[i], b = ps[j], dx = a.x - b.x, dy = a.y - b.y;
      const vx = Math.cos(a.heading) * a.speed - Math.cos(b.heading) * b.speed;
      const vy = Math.sin(a.heading) * a.speed - Math.sin(b.heading) * b.speed;
      const t = clamp(-(dx * vx + dy * vy) / (vx * vx + vy * vy || 1), 0, 9);
      const d = Math.hypot(dx + vx * t, dy + vy * t);
      if (Math.hypot(dx, dy) < 62 || (d < 35 && t < 9)) warnings.push({ a: a.id, b: b.id, seconds: t, distance: d });
    }
    return warnings;
  }
  function tick(s, dt) {
    s.time += dt; s.totalTime += dt;
    for (const r of s.runways) r.cooldown = Math.max(0, r.cooldown - dt);
    const previous = new Map(s.planes.map(p => [p.id, { x: p.x, y: p.y, phase: p.phase }]));
    const completed = new Set();
    for (const p of s.planes) { movePlane(s, p, dt, completed); if (s.status !== 'playing') return; }
    const flying = s.planes.filter(p => previous.get(p.id).phase !== 'queued' && previous.get(p.id).phase !== 'done');
    for (let i = 0; i < flying.length; ++i) {
      const a = flying[i], a0 = previous.get(a.id);
      if (s.zones.some(z => segmentDistance(a0, a, z) < z.r + 7)) { lose(s, 'zone', [a.id]); return; }
      if (a.x < 8 || a.y < 8 || a.x > W - 8 || a.y > H - 8) { lose(s, 'boundary', [a.id]); return; }
      for (let j = i + 1; j < flying.length; ++j) {
        const b = flying[j];
        if (sweptDistance(a0, a, previous.get(b.id), b) < 14) { lose(s, 'collision', [a.id, b.id]); return; }
      }
      if (!a.trail.length || distance(a, a.trail.at(-1)) > 7) { a.trail.push({ x: a.x, y: a.y }); if (a.trail.length > 65) a.trail.shift(); }
    }
    if (s.sortie && s.sortie.stamps !== 3) {
      rings(s).forEach((z, i) => {
        if (flying.some(p => p.kind === 'arrival' && segmentDistance(previous.get(p.id), p, z) <= z.r))
          s.sortie.stamps |= (1 << i);
      });
    }
    // Commit a landing/handoff only after the entire swept frame is safe.
    // A collision at the runway end must never count as a successful flight.
    for (const p of s.planes) if (completed.has(p.id)) {
      const r = runway(s, p.runway);
      if (r && r.owner === p.id) { r.owner = null; r.cooldown = 5; }
      if (s.sortie) {
        if (!s.handled) s.sortie.first = p.kind;
        if (p.kind === 'arrival') s.sortie.lanes |= p.runway === 'A' ? 1 : 2;
      }
      p.reserved = false; p.phase = 'done'; s.handled++;
    }
    s.planes = s.planes.filter(p => p.phase !== 'done');
    s.warnings = predict(s);
    const close = s.warnings.some(w => distance(aircraft(s, w.a), aircraft(s, w.b)) < 38);
    if (close && !s.warningActive) s.nearMisses++;
    s.warningActive = close;
    if (!s.planes.length) {
      if (s.handled >= quota(s)) {
        s.results[s.sortie ? 0 : s.shift] = { time: s.time, handled: s.handled, nearMisses: s.nearMisses, stars: s.nearMisses === 0 ? 3 : s.nearMisses < 3 ? 2 : 1 };
        s.status = s.sortie || s.shift === 5 ? 'won' : 'shiftComplete'; s.paused = true;
      } else { s.waveWait += dt; if (s.waveWait >= 1.5) releaseWave(s); }
    }
  }
  function step(s, dt) {
    if (s.paused || s.status !== 'playing' || !Number.isFinite(dt) || dt <= 0) return s;
    let left = Math.min(dt, 10);
    while (left > 1e-9 && s.status === 'playing') { const d = Math.min(STEP, left); tick(s, d); left -= d; }
    return s;
  }
  // A pencil preview and an actual jump both tick the same engine. Only the
  // actual jump receives the live journal. Sampling never changes the step.
  function sample(s) {
    return { time: s.time, planes: s.planes.map(({id, x, y, heading, phase}) => ({id, x, y, heading, phase})) };
  }
  function simulate(s, preview, observe) {
    const run = preview ? copy(s) : s;
    const frames = [sample(run)], flights = run.planes.slice(), handled = run.handled;
    const wave = run.wave, near = run.nearMisses, notes = flights.map(p => p.note);
    const waiting = flights.every(p => p.holding || p.phase === 'queued');
    const cooling = run.runways.filter(r => r.cooldown > 0);
    const horizon = preview ? 60 : waiting ? 9 : 90;
    let issue = null;
    run.paused = false;
    for (let i = 1; i <= horizon * 5 && run.status === 'playing'; i++) {
      step(run, .2);
      if (preview) frames.push(sample(run));
      else if (observe) observe(run);
      const go = flights.find((p,j) => p.note !== notes[j] && ['busy','alignment'].includes(p.note));
      const event = run.incident || (go && {reason: go.note, ids:[go.id]}) ||
        (run.nearMisses > near && {reason:'close', ids:run.warnings.flatMap(w => [w.a,w.b])});
      if (event && (!issue || run.incident)) issue = {...event, time:run.time, frame:frames.length - 1};
      if (run.wave !== wave || (preview && !run.planes.length)) break;
      if (!preview && (go || (run.handled > handled && run.planes.length) ||
          (waiting && cooling.some(r => r.cooldown === 0)))) break;
    }
    run.paused = true;
    return {frames, issue, handled: run.handled - handled, end: run.time, stamps:run.sortie?.stamps};
  }
  function advance(s) {
    if (s.status !== 'shiftComplete' || s.shift >= 5) return false;
    s.shift++; initializeShift(s); return true;
  }
  function restart(s) { s.results = s.results.slice(0, s.sortie ? 0 : s.shift); s.totalTime = s.results.reduce((n, r) => n + r.time, 0); initializeShift(s); return s; }
  function serialize(s) { return JSON.stringify(s); }
  function deserialize(raw) {
    try {
      if (typeof raw !== 'string' || raw.length > 350000) return null;
      const s = JSON.parse(raw), finite = (n, lo, hi) => typeof n === 'number' && Number.isFinite(n) && n >= lo && n <= hi;
      const integer = (n, lo, hi) => Number.isInteger(n) && finite(n, lo, hi);
      // Validate primitive types before any enum/map lookup. Property-key lookup
      // alone coerces arrays such as ['swift'] and [['swift']] into valid names.
      const textId = (value, allowed) => typeof value === 'string' && allowed.includes(value);
      if (!s || s.version !== VERSION || !integer(s.seed, 1, 4294967295) || !integer(s.rng, 1, 4294967295) || !integer(s.shift, 0, 5)) return null;
      const cfg = SHIFTS[s.shift];
      if ('sortie' in s) {
        const t = s.sortie, source = newSortie(t.mode, t.index);
        if (source.shift !== s.shift || source.seed !== s.seed || t.theme !== source.sortie.theme ||
            !integer(t.lanes,0,cfg.runways === 1 ? 1 : 3) || !integer(t.stamps,0,rings(s).length ? 3 : 0) ||
            !textId(t.first,s.handled ? ['arrival','departure'] : ['']) || s.wave !== 1 || s.status === 'shiftComplete') return null;
      }
      if (!textId(s.status, ['playing', 'shiftComplete', 'won', 'lost']) || typeof s.paused !== 'boolean' || ![1, 2, 4].includes(s.rate)) return null;
      for (const key of ['time', 'totalTime', 'waveWait']) if (!finite(s[key], 0, 1e7)) return null;
      for (const key of ['handled', 'released', 'serial']) if (!integer(s[key], 0, cfg.count)) return null;
      if (s.serial !== s.released || s.handled > s.released || !integer(s.wave, 1, Math.ceil(cfg.count / cfg.wave)) || !integer(s.nearMisses, 0, 1e6) || typeof s.warningActive !== 'boolean') return null;
      if (!Array.isArray(s.planes) || s.planes.length > cfg.wave || s.handled + s.planes.length !== s.released || !Array.isArray(s.runways) || s.runways.length !== cfg.runways || !Array.isArray(s.results) || s.results.length > 6) return null;
      if (JSON.stringify(s.zones) !== JSON.stringify(cfg.zones) || !s.wind || s.wind.x !== -cfg.dir * cfg.wind || s.wind.y !== cfg.cross) return null;
      const finished = ['won','shiftComplete'].includes(s.status);
      if ((s.status === 'won' && !s.sortie && s.shift !== 5) || (s.status === 'shiftComplete' && s.shift === 5) ||
          s.released !== Math.min(s.wave * cfg.wave, quota(s)) || finished !== (s.handled === quota(s)) ||
          (finished && s.planes.length) || (!s.planes.length && !finished && s.waveWait > 1.5)) return null;
      const ids = new Set();
      const flightRef = value => typeof value === 'string' && ids.has(value);
      const point = p => p && finite(p.x, -100, W + 100) && finite(p.y, -100, H + 100);
      const routes = (a, max) => Array.isArray(a) && a.length <= max && a.every(p => point(p) &&
        (!Object.hasOwn(p, 'outbound') || (p.role === 'manual' && integer(p.outbound, 0, 2))) &&
        (!Object.hasOwn(p, 'role') || textId(p.role, ['manual', 'approach', 'land', 'exit'])));
      for (const p of s.planes) {
        if (!p || typeof p.id !== 'string' || !/^C\d{2}$/.test(p.id) || ids.has(p.id) || !point(p) || !textId(p.kind, ['arrival', 'departure']) || typeof p.type !== 'string' || !Object.hasOwn(TYPES, p.type)) return null;
        ids.add(p.id);
        if (!textId(p.phase, ['queued', 'airborne', 'takeoff', 'landing']) || !finite(p.heading, -TAU, TAU) || !finite(p.speed, 0, 60) || !integer(p.speedMode, 0, 2) || !finite(p.fuel, -1, 500)) return null;
        if (!integer(p.hold, 0, 3) || typeof p.exit !== 'string' || !EXITS.some(e => e.id === p.exit) || (p.runway !== null && !textId(p.runway, cfg.runways === 2 ? ['A', 'B'] : ['A']))) return null;
        if (!routes(p.route, 90) || !routes(p.originalRoute, 90) || !routes(p.trail, 65) || !textId(p.note, ['', 'holding', 'busy', 'alignment'])) return null;
        if (![p.holding, p.reserved, p.urgent].every(v => typeof v === 'boolean') || (p.kind === 'arrival' && ['queued', 'takeoff'].includes(p.phase)) || (p.kind === 'departure' && p.phase === 'landing')) return null;
        if ((['queued', 'takeoff', 'landing'].includes(p.phase) || p.route.some(q => ['land', 'approach'].includes(q.role))) && !p.runway) return null;
      }
      for (let i = 0; i < s.runways.length; ++i) {
        const r = s.runways[i];
        if (!r || typeof r.id !== 'string' || r.id !== ['A', 'B'][i] || r.y !== [240, 460][i] || !finite(r.cooldown, 0, 8) || (r.owner !== null && !flightRef(r.owner))) return null;
        if (r.owner !== null) { const p = aircraft(s, r.owner); if (!p.reserved || p.runway !== r.id || p.phase === 'queued') return null; }
      }
      for (const p of s.planes) if (p.reserved !== s.runways.some(r => r.owner === p.id)) return null;
      if (s.results.some((r, i) => !r || !finite(r.time, 0, 1e7) || r.handled !== (s.sortie ? quota(s) : SHIFTS[i].count) || !integer(r.nearMisses, 0, 1e6) || r.stars !== (r.nearMisses === 0 ? 3 : r.nearMisses < 3 ? 2 : 1))) return null;
      if (s.results.length !== (s.sortie ? 0 : s.shift) + (['shiftComplete', 'won'].includes(s.status) ? 1 : 0)) return null;
      if (s.status === 'lost' && (!s.incident || !textId(s.incident.reason, ['fuel', 'zone', 'boundary', 'collision']) || !Array.isArray(s.incident.ids) || s.incident.ids.length !== (s.incident.reason === 'collision' ? 2 : 1) || !s.incident.ids.every(flightRef))) return null;
      if (s.status !== 'lost' && s.incident !== null) return null;
      if (!Array.isArray(s.warnings) || !s.warnings.every(w => w && flightRef(w.a) && flightRef(w.b))) return null;
      s.warnings = predict(s); s.paused = true;
      return s;
    } catch { return null; }
  }
  return Object.freeze({ VERSION, W, H, TYPES, SHIFTS, HOLDS, EXITS, newCampaign, newSortie, quota, rings, score, simulate, sample, step, advance, restart, aircraft, runway, approach,
    cycleOrder, setRoute, assignLanding, takeoff, hold, setSpeed, navigate, predict, serialize, deserialize, angle, distance, segmentDistance, sweptDistance });
});
