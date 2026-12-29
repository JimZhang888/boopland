/* Star-dust Patrol: deterministic rules, no DOM, clocks, storage or network. */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.AsteroidPatrol = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const TAU = Math.PI * 2;
  const VERSION = 2;
  const STEP = 1 / 120;
  const RADII = [0, 13, 25, 44];
  const POINTS = [0, 100, 50, 20];
  const UPGRADES = ['cannon', 'engine', 'shield'];
  const wrap = (v, limit) => ((v % limit) + limit) % limit;
  const delta = (a, b, limit) => wrap(b - a + limit / 2, limit) - limit / 2;
  const distance = (a, b, w, h) => Math.hypot(delta(a.x, b.x, w), delta(a.y, b.y, h));
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  function random(s) {
    s.rng = (s.rng + 0x6D2B79F5) >>> 0;
    let t = s.rng;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function emit(s, type, data = {}) { s.events.push({ type, ...data }); }
  function waveSpec(wave) {
    return {
      roots: 5 + Math.ceil(wave * 1.5),
      speed: 28 + Math.min(30, wave) * 3.1,
      saucers: wave < 2 ? 0 : Math.min(8, Math.ceil(wave / 3)),
      small: wave >= 5
    };
  }
  const MODULES = ['echo', 'magnet', 'prism'];
  const EVENTS = ['gates', 'rescue', 'bloom'];
  const goals = [3, 2, 1];
  // Replace the next survey with a timed moving relay. It uses the one
  // optional purchase slot, so the pilot keeps their current equipment.
  const relayFee = s => s.mode!=='daily' && s.wave>=3 ? Math.min(28,6+s.wave) : 0;
  const RELAY_TIME = 18;
  function sector(s, wave = s.wave) {
    if (s.mode !== 'daily') return waveSpec(wave);
    return { roots: wave + 1, speed: 35 + wave * 5, saucers: wave === 3 ? 1 : 0, small: false };
  }
  function mission(s, wave = s.wave) {
    if (wave === s.wave && s.route?.relay) return 'relay';
    if (wave === 1 && s.mode !== 'daily') return 'calm';
    return EVENTS[(s.seed % 3 + wave - 1) % 3];
  }
  function beacon(s) {
    const kind = mission(s), i = s.route.step;
    const total = kind==='relay' ? 3 : goals[EVENTS.indexOf(kind)] || 0;
    if (i >= total) return null;
    const turn = (s.seed + 137 * s.wave) % 360 * Math.PI / 180;
    if (kind==='relay') {
      const left=RELAY_TIME-s.waveElapsed;
      if (left<=0) return null;
      const sign=(s.seed+s.wave)%2 ? 1 : -1;
      const angle=turn+TAU*i/3+sign*s.waveElapsed*(.23+Math.min(s.wave,16)*.011);
      const rx=s.width*.29, ry=s.height*.31;
      return { kind,total,left,radius:52,x:s.width/2+rx*Math.cos(angle),y:s.height/2+ry*Math.sin(angle),
        heading:Math.atan2(sign*ry*Math.cos(angle),-sign*rx*Math.sin(angle)) };
    }
    const a = turn + (kind === 'rescue' ? Math.PI : TAU / 3) * i;
    return { x: s.width * (.5 + Math.cos(a) * .29), y: s.height * (.5 + Math.sin(a) * .31),
      radius: kind === 'bloom' ? 90 : 52, kind, total };
  }
  function newRoute() {
    return { idle: 0, step: 0, charge: 0, slow: 0, ore: 0, hits: 0, losses: 0 };
  }
  function newJournal() {
    return { ore: 0, wallet: 0, module: '', chain: 0, record: 0, comboTime: 0, cause: '',
      routes: 0, log: [], route: newRoute(), gems: [] };
  }
  function collect(s, count) {
    s.ore += count; s.wallet += count; s.route.ore += count;
    s.chain = Math.min(8, s.chain + 1);
    s.comboTime = 3; s.record = Math.max(s.record, s.chain);
    const points = 35 * count * s.chain;
    s.score += points;
    const p = s.ship;
    if (s.module === 'prism') p.shieldCooldown = Math.max(0, p.shieldCooldown - 1.8 * count);
    emit(s, 'collect', {x:p.x, y:p.y, points, count, chain:s.chain});
  }
  function survey(s, input, dt) {
    const p = s.ship, r = s.route, mark = beacon(s);
    r.slow = Math.max(0, r.slow - dt);
    s.comboTime = Math.max(0, s.comboTime - dt);
    if (!s.comboTime) s.chain = 0;
    const brake = input.brake || (input.assist && !input.ax && !input.ay);
    if (p.respawn <= 0 && mark) {
      const inside = distance(mark, p, s.width, s.height) < mark.radius;
      r.charge = inside && brake ? r.charge + dt : 0;
      if (inside && (mark.kind !== 'bloom' || r.charge >= .45)) {
        r.step++; r.charge = 0;
        const done = r.step === mark.total;
        if (done) { s.routes++; s.score += 450; }
        if (mark.kind === 'bloom') r.slow = 8;
        if (mark.kind === 'relay' && done) { r.slow = 8; p.shieldCooldown = 0; }
        if (mark.kind === 'rescue' && done) s.lives = Math.min(5, s.lives + 1);
        p.invulnerable = Math.max(p.invulnerable, 2);
        collect(s, done ? 3 : 1);
        emit(s, 'beacon', { done });
      }
    }
    const reach = s.module === 'magnet' ? (brake ? 310 : 172) : 100;
    for (const g of s.gems) {
      const dx = delta(g.x, p.x, s.width), dy = delta(g.y, p.y, s.height);
      const dist = Math.hypot(dx, dy);
      if (p.respawn <= 0 && dist <= 25) {
        collect(s, 1); g.alive = false; continue;
      }
      if (dist < reach && p.respawn <= 0) {
        const v = Math.min(540, 240 + g.age * 110) / dist;
        g.vx = dx * v; g.vy = dy * v;
      } else { g.vx *= .988; g.vy *= .988; }
      move(g, dt, s);
      if (g.age > 9) g.alive = false;
    }
    if (s.gems.length) s.gems = s.gems.filter(g => g.alive);
  }
  function entry(s) {
    return { wave:s.wave, ...s.route, time:Math.floor(s.waveElapsed), hull:s.lives, score:s.score,
      kind:mission(s), module:s.module };
  }
  function record(s) {
    s.log.push(entry(s));
    if (s.log.length > 12) s.log.shift();
  }

  // Assisted flight separates the direction of drift from the nose of the glider.
  function guidance(s) {
    const p = s.ship;
    const range = 390 + s.upgrades.cannon * 24;
    let best = Infinity, angle = p.angle, target = null, near = false;
    for (const a of [...s.rocks, ...s.saucers]) {
      const x = delta(p.x, a.x, s.width), y = delta(p.y, a.y, s.height);
      const d = Math.hypot(x, y) - a.radius;
      const cost = d + (d > range ? 300 : 0) + Math.abs(delta(p.angle, Math.atan2(y, x), TAU)) * 30 - (a.small !== undefined ? 95 : 0);
      if (cost >= best) continue;
      const speed = s.route.slow && a.type === 'rock' ? .38 : 1;
      let u = x, v = y;
      for (let i = 0; i < 3; i++) {
        const t = Math.max(0, Math.hypot(u, v) - 17) / 640;
        u = x + (a.vx * speed - p.vx * .45) * t;
        v = y + (a.vy * speed - p.vy * .45) * t;
      }
      target = a; angle = Math.atan2(v, u); best = cost; near = d <= range;
    }
    return { angle, target, near, range };
  }
  function entity(s, type, x, y, vx, vy, radius) {
    return { id: s.nextId++, type, x, y, vx, vy, radius, px: x, py: y, dx: 0, dy: 0, alive: true, age: 0 };
  }
  function rock(s, size, x, y, vx, vy) {
    const a = entity(s, 'rock', wrap(x, s.width), wrap(y, s.height), vx, vy, RADII[size]);
    a.size = size;
    a.angle = random(s) * TAU;
    a.spin = (random(s) - 0.5) * 0.8;
    a.shape = Array.from({ length: 11 }, () => 0.78 + random(s) * 0.29);
    s.rocks.push(a);
    return a;
  }
  function spawnRoot(s) {
    const side = Math.floor(random(s) * 4);
    let x = side < 2 ? (side ? s.width - 48 : 48) : random(s) * s.width;
    let y = side >= 2 ? (side === 3 ? s.height - 48 : 48) : random(s) * s.height;
    // Reinforcements enter away from the pilot, including across the seam.
    for (let i = 0; i < 12 && distance({ x, y }, s.ship, s.width, s.height) < 180; i++) {
      x = random(s) * s.width; y = random(s) * s.height;
    }
    if (distance({ x, y }, s.ship, s.width, s.height) < 180) {
      x = wrap(s.ship.x + s.width / 2, s.width);
      y = wrap(s.ship.y + s.height / 2, s.height);
    }
    const heading = random(s) * TAU;
    const speed = sector(s).speed * (0.75 + random(s) * 0.5);
    rock(s, 3, x, y, Math.cos(heading) * speed, Math.sin(heading) * speed);
    s.rootsLeft--;
  }
  function safePosition(s) {
    const hazards = [...s.rocks, ...s.saucers, ...s.enemyBullets].filter(a => a.alive);
    let best = { x: s.width / 2, y: s.height / 2, clearance: -Infinity };
    const spots = [{ x: s.width / 2, y: s.height / 2 }];
    for (let y = 0; y < 6; y++) for (let x = 0; x < 8; x++) {
      spots.push({ x: (x + 0.5) * s.width / 8, y: (y + 0.5) * s.height / 6 });
    }
    for (const p of spots) {
      let clearance = Infinity;
      for (const h of hazards) {
        // Consider both current and shortly predicted hazard locations.
        clearance = Math.min(clearance, distance(p, h, s.width, s.height) - h.radius - 13);
        const future = { x: wrap(h.x + h.vx * 0.65, s.width), y: wrap(h.y + h.vy * 0.65, s.height) };
        clearance = Math.min(clearance, distance(p, future, s.width, s.height) - h.radius - 13);
      }
      if (clearance > best.clearance) best = { ...p, clearance };
    }
    return best;
  }
  function respawn(s) {
    const p = safePosition(s);
    Object.assign(s.ship, { x: p.x, y: p.y, px: p.x, py: p.y, vx: 0, vy: 0, dx: 0, dy: 0,
      angle: -Math.PI / 2, invulnerable: 3.5, respawn: 0, fireCooldown: 0, shieldCooldown: 0 });
    emit(s, 'respawn');
  }
  function beginWave(s, relay = false) {
    const spec = sector(s);
    if (s.mode === 'daily') s.rng = (s.seed + Math.imul(s.wave, 0x9e3779b1)) >>> 0;
    s.route = newRoute(); s.gems = []; s.comboTime = s.chain = 0;
    if (relay) s.route.relay = true;
    s.phase = 'playing'; s.paused = false;
    s.waveElapsed = 0; s.waveKills = 0;
    s.rootsLeft = spec.roots; s.saucersLeft = spec.saucers;
    s.nextSaucer = 13;
    s.rocks = []; s.saucers = []; s.bullets = []; s.enemyBullets = [];
    for (let i = 0; i < Math.min(6, spec.roots); i++) spawnRoot(s);
    respawn(s);
    emit(s, 'wave', { wave: s.wave });
  }
  function createGame(options = {}) {
    const seed = Number.isFinite(options.seed) ? options.seed >>> 0 : 22030;
    const s = {
      version: VERSION, seed, rng: seed, nextId: 1,
      width: clamp(Number(options.width) || 960, 320, 2000),
      height: clamp(Number(options.height) || 640, 320, 2000),
      mode: ['daily', 'endless'].includes(options.mode) ? options.mode : 'campaign', ...newJournal(),
      wave: 1, phase: 'playing', paused: false, score: 0, lives: 4, elapsed: 0,
      waveElapsed: 0, waveKills: 0, rootsLeft: 0, saucersLeft: 0, nextSaucer: 13,
      upgrades: { cannon: 0, engine: 0, shield: 0 },
      stats: { shots: 0, rocks: 0, saucers: 0, losses: 0, shields: 0 },
      ship: { x: 480, y: 320, vx: 0, vy: 0, angle: -Math.PI / 2, radius: 12,
        invulnerable: 3.5, respawn: 0, fireCooldown: 0, shieldCooldown: 0, dx: 0, dy: 0, px: 480, py: 320 },
      rocks: [], saucers: [], bullets: [], enemyBullets: [], events: []
    };
    s.ship.x = s.width / 2; s.ship.y = s.height / 2;
    beginWave(s);
    return s;
  }
  function move(a, dt, s) {
    a.px = a.x; a.py = a.y;
    a.dx = a.vx * dt; a.dy = a.vy * dt;
    a.x = wrap(a.x + a.dx, s.width); a.y = wrap(a.y + a.dy, s.height);
    a.age = (a.age || 0) + dt;
  }
  // Earliest intersection between a swept point and any toroidal copy of a circle.
  function sweep(x, y, dx, dy, target, radius, width, height) {
    const baseX = delta(x, target.x, width), baseY = delta(y, target.y, height);
    let hit = null;
    for (let ox = -1; ox <= 1; ox++) for (let oy = -1; oy <= 1; oy++) {
      const cx = baseX + ox * width, cy = baseY + oy * height;
      const A = dx * dx + dy * dy, C = cx * cx + cy * cy - radius * radius;
      if (C <= 0) { hit = 0; continue; }
      if (A < 1e-12) continue;
      const B = -2 * (dx * cx + dy * cy), disc = B * B - 4 * A * C;
      if (disc < 0) continue;
      const t = (-B - Math.sqrt(disc)) / (2 * A);
      if (t >= 0 && t <= 1 && (hit === null || t < hit)) hit = t;
    }
    return hit;
  }
  function hitTime(a, b, s) {
    return sweep(a.px, a.py, a.dx - b.dx, a.dy - b.dy,
      { x: b.px, y: b.py }, a.radius + b.radius, s.width, s.height);
  }
  function fire(s) {
    const p = s.ship, heading = p.angle;
    const b = entity(s, 'bullet', wrap(p.x + Math.cos(heading) * 17, s.width),
      wrap(p.y + Math.sin(heading) * 17, s.height),
      Math.cos(heading) * 640 + p.vx * 0.45, Math.sin(heading) * 640 + p.vy * 0.45, 3);
    b.ttl = 0.9 + s.upgrades.cannon * 0.055;
    if (s.module === 'echo') b.echo = true;
    s.bullets.push(b); s.stats.shots++;
    p.fireCooldown = 0.23 - s.upgrades.cannon * 0.024;
    emit(s, 'shot');
  }
  function destroyRock(s, a) {
    if (!a.alive) return;
    a.alive = false;
    s.score += POINTS[a.size]; s.stats.rocks++; s.waveKills++;
    emit(s, 'rock', { x: a.x, y: a.y, size: a.size, points: POINTS[a.size] });
    if (a.size === 1) {
      s.gems.push(entity(s, 'gem', a.x, a.y, a.vx * .4, a.vy * .4, 10));
      if (s.gems.length > 60) s.gems.shift();
    }
    if (a.size > 1) {
      const angle = Math.atan2(a.vy, a.vx) + (random(s) - 0.5) * 0.5;
      const speed = Math.min(220, Math.hypot(a.vx, a.vy) * 1.25 + 16);
      for (const dir of [-1, 1]) {
        const childHeading = angle + dir * 0.65;
        const spread = RADII[a.size - 1] * 0.7;
        rock(s, a.size - 1, a.x + Math.cos(angle + Math.PI / 2) * spread * dir,
          a.y + Math.sin(angle + Math.PI / 2) * spread * dir,
          Math.cos(childHeading) * speed, Math.sin(childHeading) * speed);
      }
    }
  }
  function spawnSaucer(s) {
    const small = sector(s).small && random(s) < 0.6;
    const side = random(s) < 0.5 ? -1 : 1;
    const a = entity(s, 'saucer', side < 0 ? s.width - 35 : 35, wrap(s.ship.y + s.height / 2, s.height),
      side * (65 + Math.min(s.wave, 25) * 3 + (small ? 25 : 0)), 0, small ? 17 : 25);
    a.small = small; a.hp = small ? 2 : 3; a.fireCooldown = 1.4;
    a.drift = random(s) * TAU; a.ttl = 38;
    s.saucers.push(a); s.saucersLeft--; s.nextSaucer = s.waveElapsed + 13;
    emit(s, 'saucer');
  }
  function saucerShot(s, a) {
    const p = s.ship;
    let aim = Math.atan2(delta(a.y, p.y + p.vy * 0.3, s.height), delta(a.x, p.x + p.vx * 0.3, s.width));
    aim += (random(s) - 0.5) * (a.small ? 0.16 : 0.55);
    const speed = 160 + Math.min(s.wave, 25) * 7;
    const b = entity(s, 'enemyBullet', a.x, a.y, Math.cos(aim) * speed, Math.sin(aim) * speed, 4);
    b.ttl = 2.8; s.enemyBullets.push(b);
    a.fireCooldown = Math.max(0.65, (a.small ? 1.3 : 1.7) - s.wave * 0.025);
  }
  function damage(s, cause) {
    const p = s.ship;
    if (p.invulnerable > 0 || p.respawn > 0 || s.phase !== 'playing') return false;
    s.lives--; s.stats.losses++; s.cause = cause; s.route.losses++;
    emit(s, 'damage', { x: p.x, y: p.y });
    if (s.lives <= 0) { record(s); s.phase = 'lost'; s.paused = false; emit(s, 'lost'); }
    else { p.respawn = 1.2; p.vx = 0; p.vy = 0; p.invulnerable = 3.5; }
    return true;
  }
  function finishWave(s) {
    s.bullets = []; s.enemyBullets = [];
    s.score += s.wave * 200;
    if (s.wave % 3 === 0) s.lives = Math.min(5, s.lives + 1);
    record(s);
    if ((s.mode === 'campaign' && s.wave === 12) || (s.mode === 'daily' && s.wave === 3)) { s.phase = 'won'; emit(s, 'won'); }
    else { s.phase = 'intermission'; emit(s, 'clear', { wave: s.wave }); }
  }
  function tick(s, input, dt) {
    const p = s.ship;
    s.elapsed += dt; s.waveElapsed += dt;
    p.invulnerable = Math.max(0, p.invulnerable - dt);
    p.shieldCooldown = Math.max(0, p.shieldCooldown - dt);
    p.fireCooldown = Math.max(0, p.fireCooldown - dt);
    s.route.idle = input.assist && !input.ax && !input.ay ? Math.min(2.5, s.route.idle + dt) : 0;
    if (p.respawn > 0) { p.respawn -= dt; if (p.respawn <= 0) respawn(s); }
    else {
      if (input.assist) {
        const { angle, target, near } = guidance(s);
        const turn = delta(p.angle, angle, TAU);
        p.angle = wrap(p.angle + clamp(turn, -9 * dt, 9 * dt), TAU);
        const thrust = 480 + s.upgrades.engine * 46;
        p.vx += clamp(input.ax || 0, -1, 1) * thrust * dt;
        p.vy += clamp(input.ay || 0, -1, 1) * thrust * dt;
        if (s.route.idle < 2.5 && target && near && Math.abs(turn) < .09 && p.fireCooldown <= 1e-9) fire(s);
      } else p.angle = wrap(p.angle + clamp(Number(input.turn) || 0, -1, 1) * 3.5 * dt, TAU);
      if (input.thrust) {
        const force = 230 + s.upgrades.engine * 27;
        p.vx += Math.cos(p.angle) * force * dt;
        p.vy += Math.sin(p.angle) * force * dt;
      }
      const friction = Math.exp(-(input.brake ? 3.7 : input.assist ? (input.ax || input.ay ? 1.65 : 4.8) : 0.025) * dt);
      p.vx *= friction; p.vy *= friction;
      const speed = Math.hypot(p.vx, p.vy), max = 340 + s.upgrades.engine * 22;
      if (speed > max) { p.vx *= max / speed; p.vy *= max / speed; }
      if (input.shield && p.shieldCooldown <= 0) {
        p.invulnerable = Math.max(p.invulnerable, 1.6 + s.upgrades.shield * 0.2);
        p.shieldCooldown = 20 - s.upgrades.shield * 2.6;
        s.stats.shields++; emit(s, 'shield');
      }
      if (input.fire && p.fireCooldown <= 1e-9) fire(s);
    }
    move(p, dt, s);
    survey(s, input, dt);
    for (const a of s.rocks) { const drift = s.route.slow ? dt * .38 : dt; move(a, drift, s); a.angle += a.spin * drift; }
    for (const a of s.saucers) {
      a.vy = Math.sin(a.age * 1.3 + a.drift) * 40;
      move(a, dt, s); a.ttl -= dt; a.fireCooldown = Math.max(0, a.fireCooldown - dt);
      if (a.ttl <= 1e-9) { a.alive = false; emit(s, 'retreat'); }
      else if (a.fireCooldown <= 0 && p.respawn <= 0) saucerShot(s, a);
    }
    for (const a of [...s.bullets, ...s.enemyBullets]) {
      // Expired projectiles never participate in this substep's collisions.
      const travel = Math.min(dt, a.ttl);
      move(a, travel, s); a.ttl -= dt;
      if (a.ttl <= 1e-9) a.alive = false;
    }
    for (const b of s.bullets) {
      if (!b.alive) continue;
      let target = null, closest = Infinity;
      for (const a of [...s.rocks, ...s.saucers]) {
        if (!a.alive) continue;
        const t = hitTime(b, a, s);
        if (t !== null && t < closest) { target = a; closest = t; }
      }
      if (!target) continue;
      s.route.hits++;
      b.alive = b.echo === true && target.type === 'rock';
      if (b.echo) b.echo = false;
      if (target.type === 'rock') destroyRock(s, target);
      else {
        target.hp--;
        if (target.hp <= 0) {
          target.alive = false; const points = target.small ? 500 : 300;
          s.score += points; s.stats.saucers++;
          emit(s, 'rock', { x: target.x, y: target.y, size: 2, points });
        } else emit(s, 'hit', { x: target.x, y: target.y });
      }
    }
    if (p.respawn <= 0 && p.invulnerable <= 0) {
      for (const a of [...s.rocks, ...s.saucers, ...s.enemyBullets]) {
        if (!a.alive || hitTime(p, a, s) === null) continue;
        if (input.assist && p.shieldCooldown <= 0) {
          p.invulnerable = 1.6 + s.upgrades.shield * .2;
          p.shieldCooldown = 20 - s.upgrades.shield * 2.6;
          s.stats.shields++; emit(s, 'shield');
        } else damage(s, a.type);
        break;
      }
    }
    s.rocks = s.rocks.filter(a => a.alive);
    s.saucers = s.saucers.filter(a => a.alive);
    s.bullets = s.bullets.filter(a => a.alive);
    s.enemyBullets = s.enemyBullets.filter(a => a.alive);
    if (s.phase !== 'playing') return;
    if (s.rootsLeft > 0 && s.rocks.length < 10) spawnRoot(s);
    if (s.saucersLeft > 0 && s.saucers.length === 0 &&
      (s.waveElapsed >= s.nextSaucer || (s.rocks.length === 0 && s.rootsLeft === 0))) spawnSaucer(s);
    if (!s.rocks.length && !s.saucers.length && !s.rootsLeft && !s.saucersLeft) finishWave(s);
  }
  function advance(s, input = {}, dt = 1 / 60) {
    s.events = [];
    if (s.paused || s.phase !== 'playing' || !Number.isFinite(dt) || dt <= 0) return s;
    // An interrupted animation frame cannot secretly advance minutes of combat.
    let remaining = Math.min(dt, 0.25);
    while (remaining > 1e-10 && s.phase === 'playing') {
      const slice = Math.min(STEP, remaining); tick(s, input, slice); remaining -= slice;
    }
    return s;
  }
  function setPaused(s, paused) {
    if (s.phase !== 'playing') return false;
    s.paused = Boolean(paused); s.events = [];
    return true;
  }
  function availableUpgrades(s) { return UPGRADES.filter(key => s.upgrades[key] < 4); }
  function chooseUpgrade(s, upgrade, mod = '') {
    if (s.phase !== 'intermission') return false;
    const available = availableUpgrades(s);
    if (available.length && !available.includes(upgrade)) return false;
    if (!available.length && upgrade !== 'repair') return false;
    if (mod) {
      if (mod === 'relay') {
        const fee=relayFee(s);
        if (!fee || s.wallet<fee) return false;
        s.wallet-=fee;
      } else if (mod === 'patch') {
        if (s.wallet < 6 || s.lives >= 5) return false;
        s.lives++; s.wallet -= 6;
      } else {
        if (!MODULES.includes(mod) || mod === s.module || s.wallet < 3) return false;
        s.module = mod; s.wallet -= 3;
      }
    }
    if (upgrade === 'repair') s.lives = Math.min(5, s.lives + 1);
    else s.upgrades[upgrade]++;
    s.wave++; s.events = []; beginWave(s, mod==='relay'); return true;
  }
  function continueEndless(s) {
    if (s.phase !== 'won' || s.mode !== 'campaign') return false;
    s.mode = 'endless'; s.phase = 'intermission'; s.events = []; return true;
  }
  function restart(s) { return createGame({ seed: s.seed, mode: s.mode, width: s.width, height: s.height }); }
  function resize(s, width, height) {
    if (![width, height].every(Number.isFinite)) return false;
    const w = clamp(width, 320, 2000), h = clamp(height, 320, 2000);
    for (const a of [s.ship, ...s.gems, ...s.rocks, ...s.saucers, ...s.bullets, ...s.enemyBullets]) {
      a.x = a.x / s.width * w; a.y = a.y / s.height * h;
      a.px = a.x; a.py = a.y; a.dx = 0; a.dy = 0;
    }
    s.width = w; s.height = h;
    return true;
  }
  function serialize(s) { return JSON.stringify({ ...s, events: [] }); }
  function restore(raw) {
    try {
      if (typeof raw !== 'string' || raw.length > 400000) return null;
      const s = JSON.parse(raw);
      const finite = (v, lo, hi) => Number.isFinite(v) && v >= lo && v <= hi;
      const integer = (v, lo, hi) => Number.isInteger(v) && finite(v, lo, hi);
      if (s?.version === 1 && ['campaign','endless'].includes(s.mode)) {
        Object.assign(s, newJournal(), { version: VERSION });
        // Old saves could go negative while a saucer waited for the pilot to respawn.
        for (const a of s.saucers) if (finite(a.fireCooldown, -1.3, 0)) a.fireCooldown = 0;
      }
      if (!s || s.version !== VERSION || !['playing', 'intermission', 'won', 'lost'].includes(s.phase) ||
        !['campaign', 'endless','daily'].includes(s.mode) || typeof s.paused !== 'boolean' ||
        !finite(s.width, 320, 2000) || !finite(s.height, 320, 2000) || !integer(s.wave, 1, 1000000) ||
        !integer(s.seed, 0, 0xFFFFFFFF) || !integer(s.rng, 0, 0xFFFFFFFF) || !integer(s.nextId, 1, 1e12) ||
        !integer(s.lives, 0, 5) || !integer(s.score, 0, 1e12) || !finite(s.elapsed, 0, 1e9) ||
        !finite(s.waveElapsed, 0, 1e9) || !integer(s.waveKills, 0, 1e8) ||
        !integer(s.rootsLeft, 0, 2000000) || !integer(s.saucersLeft, 0, 8) || !finite(s.nextSaucer, 0, 1e9)) return null;
      if ((s.phase === 'lost') !== (s.lives === 0) || (s.phase === 'won' && !(s.mode === 'campaign' && s.wave === 12 || s.mode === 'daily' && s.wave === 3)) ||
        (s.mode === 'daily' && (s.wave > 3 || (s.wave === 3 && s.phase === 'intermission'))) ||
        (s.mode === 'campaign' && (s.wave > 12 || (s.wave === 12 && s.phase === 'intermission')))) return null;
      const validRoute = r => r && (r.relay===undefined || (r.relay===true && s.mode!=='daily' && s.wave>=4)) && finite(r.idle,0,2.5) && integer(r.step,0,3) && finite(r.charge,0,.46) && finite(r.slow,0,8) &&
        ['ore','hits','losses'].every(k => integer(r[k],0,1e12));
      const validModule = m => m === '' || MODULES.includes(m);
      if (!validRoute(s.route) || !validModule(s.module) || !integer(s.ore,0,1e12) ||
        !integer(s.wallet,0,s.ore) || !integer(s.routes,0,s.wave) || !integer(s.record,0,8) ||
        !integer(s.chain,0,s.record) || !finite(s.comboTime,0,3) || !['','enemyBullet','rock','saucer'].includes(s.cause) ||
        !Array.isArray(s.log) || s.log.length > 12 || s.log.some(r => !validRoute(r) || !validModule(r.module) ||
          !integer(r.wave,1,s.wave) || !integer(r.hull,0,5) || !integer(r.time,0,1e9) ||
          !integer(r.score,0,s.score) || !['calm','relay', ...EVENTS].includes(r.kind) || (r.kind==='relay')!==!!r.relay)) return null;
      if (s.rootsLeft > sector(s).roots || s.saucersLeft > sector(s).saucers ||
        (s.phase !== 'playing' && s.paused) || s.route.step > (s.route.relay ? 3 : goals[EVENTS.indexOf(mission(s))] || 0)) return null;
      if (!s.upgrades || !UPGRADES.every(k => integer(s.upgrades[k], 0, 4)) || !s.stats ||
        !['shots', 'rocks', 'saucers', 'losses', 'shields'].every(k => integer(s.stats[k], 0, 1e12))) return null;
      const position = a => a && finite(a.x, 0, s.width) && finite(a.y, 0, s.height) &&
        finite(a.vx, -2000, 2000) && finite(a.vy, -2000, 2000) && finite(a.radius, 1, 60);
      const p = s.ship;
      if (!position(p) || p.radius !== 12 || !finite(p.angle, -TAU, TAU) ||
        !finite(p.invulnerable, 0, 5) || !finite(p.respawn, 0, 1.3) ||
        !finite(p.fireCooldown, 0, 1) || !finite(p.shieldCooldown, 0, 21)) return null;
      const ids = new Set();
      for (const [list, type, max] of [['gems','gem',60], ['rocks', 'rock', 500], ['saucers', 'saucer', 8], ['bullets', 'bullet', 50], ['enemyBullets', 'enemyBullet', 100]]) {
        if (!Array.isArray(s[list]) || s[list].length > max) return null;
        for (const a of s[list]) {
          if (!position(a) || !integer(a.id, 1, s.nextId - 1) || ids.has(a.id) || a.type !== type || a.alive !== true || !finite(a.age, 0, 1e9)) return null;
          if (type === 'gem' && (a.radius !== 10 || a.age > 9)) return null;
          if (a.echo !== undefined && (type !== 'bullet' || typeof a.echo !== 'boolean')) return null;
          ids.add(a.id);
          if (type === 'rock' && (!integer(a.size, 1, 3) || a.radius !== RADII[a.size] ||
            !finite(a.angle, -1e9, 1e9) || !finite(a.spin, -1, 1) || !Array.isArray(a.shape) || a.shape.length !== 11 ||
            !a.shape.every(v => finite(v, 0.7, 1.1)))) return null;
          if (type === 'saucer' && (typeof a.small !== 'boolean' || !integer(a.hp, 1, 3) || !finite(a.ttl, 0, 38) ||
            !finite(a.drift, 0, TAU) || !finite(a.fireCooldown, -0.01, 2))) return null;
          if ((type === 'bullet' || type === 'enemyBullet') && !finite(a.ttl, 0, 3)) return null;
        }
      }
      if (s.phase !== 'playing' && (s.phase === 'intermission' || s.phase === 'won') &&
        (s.rocks.length || s.saucers.length || s.rootsLeft || s.saucersLeft)) return null;
      s.events = [];
      if (s.phase === 'playing') s.paused = true;
      return s;
    } catch { return null; }
  }
  return Object.freeze({ VERSION, STEP, RADII, POINTS, UPGRADES, wrap, delta, distance, sweep,
    waveSpec, sector, mission, beacon, relayFee, guidance, entry, MODULES, createGame, advance, setPaused, availableUpgrades, chooseUpgrade, continueEndless,
    restart, resize, safePosition, serialize, restore });
});
