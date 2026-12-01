(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.SalvageEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const TILE = 48, COLS = 25, ROWS = 19, VERSION = 1, MAX_DAMAGE = 9;
  const TYPES = [
    { key: 'vase', value: 110, weight: 2, fragile: 1 },
    { key: 'radio', value: 90, weight: 3, fragile: .65 },
    { key: 'globe', value: 145, weight: 4, fragile: .9 },
    { key: 'lamp', value: 85, weight: 2, fragile: .8 },
    { key: 'books', value: 60, weight: 1, fragile: .35 },
    { key: 'clock', value: 130, weight: 3, fragile: 1 }
  ];
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  function random(r) { let x = r.rng >>> 0; x ^= x << 13; x ^= x >>> 17; x ^= x << 5; r.rng = x >>> 0; return r.rng / 4294967296; }
  function cell(x, y) { return { x: Math.floor(x / TILE), y: Math.floor(y / TILE) }; }
  const center = p => ({ x: p.x * TILE + TILE / 2, y: p.y * TILE + TILE / 2 });
  const walkable = (s, x, y) => x >= 0 && y >= 0 && x < COLS && y < ROWS && s.grid[y][x] !== 1;
  function path(s, from, to) {
    const a = cell(from.x, from.y), b = cell(to.x, to.y);
    if (!walkable(s, a.x, a.y) || !walkable(s, b.x, b.y)) return [];
    const key = p => p.y * COLS + p.x, q = [a], prev = new Map([[key(a), null]]);
    for (let i = 0; i < q.length; i++) {
      const p = q[i];
      if (p.x === b.x && p.y === b.y) {
        const route = []; let c = p;
        while (c) { route.push(center(c)); c = prev.get(key(c)); }
        return route.reverse();
      }
      for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
        const n = { x: p.x + dx, y: p.y + dy };
        if (walkable(s, n.x, n.y) && !prev.has(key(n))) { prev.set(key(n), p); q.push(n); }
      }
    }
    return [];
  }
  function makeMap(seed, night) {
    const r = { rng: ((seed ^ Math.imul(night + 1, 0x9e3779b9)) >>> 0) || 1 };
    const grid = Array.from({ length: ROWS }, (_, y) => Array.from({ length: COLS }, (_, x) => +(x === 0 || y === 0 || x === COLS - 1 || y === ROWS - 1)));
    // Each location has its own blueprint; every adjoining room pair gets a doorway.
    const [xs, ys] = [[[8,16],[6,12]], [[7,17],[7,12]], [[9,15],[5,13]], [[6,17],[6,13]], [[7,16],[5,12]]][night];
    const xb = [0, ...xs, COLS - 1], yb = [0, ...ys, ROWS - 1];
    for (const x of xs) for (let y = 1; y < ROWS - 1; y++) grid[y][x] = 1;
    for (const y of ys) for (let x = 1; x < COLS - 1; x++) grid[y][x] = 1;
    for (const x of xs) for (let room = 0; room < 3; room++) {
      const y = yb[room] + 2 + Math.floor(random(r) * (yb[room + 1] - yb[room] - 3)); grid[y][x] = 0;
      if (night === 0) grid[y + 1][x] = 0;
    }
    for (const y of ys) for (let room = 0; room < 3; room++) {
      const x = xb[room] + 2 + Math.floor(random(r) * (xb[room + 1] - xb[room] - 3)); grid[y][x] = 0;
      if (night < 2) grid[y][x + 1] = 0;
    }
    const dock = center({ x: 2, y: 16 }), s = { grid };
    // Interior workbenches never sever a doorway or an aisle.
    for (let roomY = 0; roomY < 3; roomY++) for (let roomX = 0; roomX < 3; roomX++) {
      if (roomY === 2 && roomX === 0) continue;
      const x = Math.floor((xb[roomX] + xb[roomX + 1]) / 2) - 1 + Math.floor(random(r) * 2), y = Math.floor((yb[roomY] + yb[roomY + 1]) / 2);
      grid[y][x] = 1; grid[y][x + 1] = 1;
    }
    const floors = [];
    for (let y = 1; y < ROWS - 1; y++) for (let x = 1; x < COLS - 1; x++) {
      if (grid[y][x] !== 1) floors.push(center({ x, y }));
    }
    for (const p of floors) {
      if (!path(s, dock, p).length) throw new Error('Disconnected map');
      if (distance(p, dock) > 130 && random(r) < .055 + night * .008) grid[cell(p.x, p.y).y][cell(p.x, p.y).x] = night === 1 || night === 4 ? 2 : 3;
    }
    const pool = floors.filter(p => distance(p, dock) > 210);
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(random(r) * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    const items = pool.slice(0, 24 + night * 2).map((p, id) => {
      const type = Math.floor(random(r) * TYPES.length), t = TYPES[type];
      return { id, type, x: p.x, y: p.y, condition: 100, status: 'loose', sale: 0, value: t.value, weight: t.weight };
    });
    const guards = Array.from({ length: night < 2 ? 1 : 2 }, (_, id) => {
      const p = pool[pool.length - 1 - id * 5];
      return { id, x: p.x, y: p.y, target: { ...p }, route: [], timer: 0, stunned: 0, cooldown: 2, alert: 0, rethink: 0 };
    });
    return { grid, dock, items, guards, partitions: { xs, ys }, rng: r.rng, quota: Math.ceil(items.reduce((n, i) => n + i.value, 0) * (.62 + night * .015) / 10) * 10 };
  }
  function create(seed = 1, night = 0, campaign) {
    seed = (Number(seed) >>> 0) || 1;
    const m = makeMap(seed, night), upgrades = campaign ? { ...campaign.upgrades } : { rack: 0, padding: 0, tool: 0 };
    return { version: VERSION, seed, night, ...m, upgrades, bank: campaign?.bank || 0, history: campaign?.history ? campaign.history.slice() : [],
      player: { ...m.dock, vx: 0, vy: 0 }, cart: { x: m.dock.x + 25, y: m.dock.y, vx: 0, vy: 0, hitCooldown: 0 },
      status: 'ready', cautious: true, elapsed: 0, limit: 480 + night * 30, delivered: 0, warnings: 0, noise: 0,
      route: [], pulse: 3 + upgrades.tool, pulseCooldown: 0, effect: 0, event: '', eventId: 0, lastPayout: 0, reason: '' };
  }
  function emit(s, name) { s.event = name; s.eventId++; }
  function start(s) { if (s.status === 'ready' || s.status === 'paused') { s.status = 'active'; s.route = []; return true; } return false; }
  function pause(s) { if (s.status === 'active') { s.status = 'paused'; s.route = []; return true; } return false; }
  const cargo = s => s.items.filter(i => i.status === 'loaded');
  const weight = s => cargo(s).reduce((n, i) => n + i.weight, 0);
  const capacity = s => 8 + s.upgrades.rack * 3;
  const worth = i => Math.max(0, Math.floor(i.value * i.condition / 100));
  const atDock = s => distance(s.player, s.dock) < 85 && distance(s.cart, s.dock) < 100;
  function nearby(s) { return s.items.filter(i => i.status === 'loose' && distance(i, s.player) < 76 && distance(i, s.cart) < 100).sort((a, b) => distance(a, s.player) - distance(b, s.player))[0] || null; }
  function interact(s) {
    if (s.status !== 'active') return false;
    if (atDock(s) && cargo(s).length) {
      for (const i of cargo(s)) { i.sale = worth(i); i.status = 'sold'; s.delivered += i.sale; }
      emit(s, 'unloaded'); return true;
    }
    const i = nearby(s);
    if (!i) { emit(s, 'nothing'); return false; }
    if (weight(s) + i.weight > capacity(s)) { emit(s, 'full'); return false; }
    i.status = 'loaded'; emit(s, 'loaded'); return true;
  }
  function drop(s) {
    if (s.status !== 'active') return false;
    const i = cargo(s).at(-1);
    if (!i) return false;
    i.status = 'loose'; const p = center(cell(s.cart.x, s.cart.y)); i.x = p.x; i.y = p.y; emit(s, 'dropped'); return true;
  }
  function hitCargo(s, speed) {
    if (s.status !== 'active' || s.cart.hitCooldown > 0 || speed <= 70 || !cargo(s).length) return 0;
    const damage = Math.min(MAX_DAMAGE, (speed - 70) * .14) * [1, .68, .42][s.upgrades.padding];
    for (const i of cargo(s)) i.condition = Math.max(0, i.condition - damage * TYPES[i.type].fragile);
    s.cart.hitCooldown = .8; s.noise = Math.min(100, s.noise + 28); emit(s, 'bump'); return damage;
  }
  function free(s, x, y, radius) {
    for (let ty = Math.floor((y - radius) / TILE); ty <= Math.floor((y + radius) / TILE); ty++) for (let tx = Math.floor((x - radius) / TILE); tx <= Math.floor((x + radius) / TILE); tx++) {
      if (walkable(s, tx, ty)) continue;
      const px = clamp(x, tx * TILE, (tx + 1) * TILE), py = clamp(y, ty * TILE, (ty + 1) * TILE);
      if (Math.hypot(x - px, y - py) < radius) return false;
    }
    return true;
  }
  function moveBody(s, body, dt, radius, physical) {
    const speed = Math.hypot(body.vx, body.vy);
    const nx = body.x + body.vx * dt;
    if (free(s, nx, body.y, radius)) body.x = nx;
    else { body.vx *= -.16; if (physical) hitCargo(s, speed); }
    const ny = body.y + body.vy * dt;
    if (free(s, body.x, ny, radius)) body.y = ny;
    else { body.vy *= -.16; if (physical) hitCargo(s, speed); }
  }
  function setTarget(s, x, y) {
    if (s.status !== 'active' || !Number.isFinite(x) || !Number.isFinite(y)) return false;
    const p = path(s, s.player, { x, y }); if (!p.length) return false;
    s.route = p.slice(1); if (!s.route.length) s.route = [center(cell(x, y))]; return true;
  }
  function pulse(s) {
    if (s.status !== 'active' || !s.pulse || s.pulseCooldown > 0) return false;
    s.pulse--; s.pulseCooldown = 24 - s.upgrades.tool * 5; s.effect = 1.1; s.noise = 0;
    for (const g of s.guards) if (distance(g, s.player) < 230 + s.upgrades.tool * 70) { g.stunned = 6 + s.upgrades.tool * 2; g.alert = 0; }
    emit(s, 'pulseUsed'); return true;
  }
  function lineClear(s, a, b) {
    const steps = Math.ceil(distance(a, b) / 12);
    for (let i = 1; i < steps; i++) { const p = cell(a.x + (b.x - a.x) * i / steps, a.y + (b.y - a.y) * i / steps); if (!walkable(s, p.x, p.y)) return false; }
    return true;
  }
  function guardTick(s, g, dt) {
    g.cooldown = Math.max(0, g.cooldown - dt); g.stunned = Math.max(0, g.stunned - dt);
    if (g.stunned) return;
    const d = distance(g, s.player), safe = atDock(s);
    const heard = s.noise > 23 && d < s.noise * 6;
    const seen = d < 65 && lineClear(s, g, s.player);
    if (!safe && (heard || seen)) { g.alert = 5; g.target = { x: s.cart.x, y: s.cart.y }; }
    else g.alert = Math.max(0, g.alert - dt);
    g.rethink -= dt; g.timer = Math.max(0, g.timer - dt);
    if (g.timer <= 0 && !g.alert) {
      for (let n = 0; n < 50; n++) {
        const p = center({ x: 1 + Math.floor(random(s) * (COLS - 2)), y: 1 + Math.floor(random(s) * (ROWS - 2)) });
        if (walkable(s, cell(p.x, p.y).x, cell(p.x, p.y).y) && distance(p, s.dock) > 160) { g.target = p; break; }
      }
      g.timer = 8 + random(s) * 10; g.rethink = 0;
    }
    if (g.rethink <= 0) { g.route = path(s, g, g.target).slice(1); g.rethink = .65; }
    if (g.route.length) {
      const p = g.route[0], dist = distance(g, p), step = (g.alert ? 74 + s.night * 3 : 42 + s.night * 2) * dt;
      if (dist <= step + 1) { g.x = p.x; g.y = p.y; g.route.shift(); }
      else { g.x += (p.x - g.x) / dist * step; g.y += (p.y - g.y) / dist * step; }
    }
    if (!safe && !g.cooldown && Math.min(distance(g, s.player), distance(g, s.cart)) < 31) {
      s.warnings++; g.cooldown = 16; g.stunned = 7; g.alert = 0;
      for (const other of s.guards) other.cooldown = Math.max(other.cooldown, 8);
      hitCargo(s, 125); emit(s, 'guardBump');
    }
  }
  function fail(s, reason) { s.status = 'lost'; s.reason = reason; s.route = []; emit(s, reason); }
  function tick(s, input = {}, dt = 1 / 60) {
    if (s.status !== 'active' || !Number.isFinite(dt) || dt <= 0) return;
    dt = Math.min(dt, .05); s.elapsed += dt;
    s.cart.hitCooldown = Math.max(0, s.cart.hitCooldown - dt); s.pulseCooldown = Math.max(0, s.pulseCooldown - dt); s.effect = Math.max(0, s.effect - dt);
    let mx = clamp(Number(input.x) || 0, -1, 1), my = clamp(Number(input.y) || 0, -1, 1);
    if (mx || my) s.route = [];
    else if (s.route.length) {
      const p = s.route[0], d = distance(s.player, p);
      if (d < 6) { s.route.shift(); s.player.vx *= .6; s.player.vy *= .6; }
      else { mx = (p.x - s.player.x) / d; my = (p.y - s.player.y) / d; }
    }
    const norm = Math.max(1, Math.hypot(mx, my)); mx /= norm; my /= norm;
    const w = weight(s), slow = s.cautious || input.brake, c = cell(s.player.x, s.player.y), wet = s.grid[c.y][c.x] === 2;
    const speed = (slow ? 78 : 148) / (1 + w * .027);
    const accel = (wet ? 4 : 10) * dt;
    s.player.vx += (mx * speed - s.player.vx) * accel; s.player.vy += (my * speed - s.player.vy) * accel;
    // A taut rope prevents leaving a stuck cart behind. Pulling still releases it.
    if (distance(s.player, s.cart) > 84) {
      const dx = s.player.x - s.cart.x, dy = s.player.y - s.cart.y;
      if (s.player.vx * dx + s.player.vy * dy > 0) { s.player.vx *= .15; s.player.vy *= .15; }
    }
    moveBody(s, s.player, dt, 10, false);
    const stiffness = 17 / (1 + w * .1), damping = slow ? 6.2 : 3.5;
    s.cart.vx += ((s.player.x - s.cart.x) * stiffness - s.cart.vx * damping) * dt;
    s.cart.vy += ((s.player.y - s.cart.y) * stiffness - s.cart.vy * damping) * dt;
    s.cart.vx = clamp(s.cart.vx, -220, 220); s.cart.vy = clamp(s.cart.vy, -220, 220);
    moveBody(s, s.cart, dt, 12, true);
    const velocity = Math.hypot(s.cart.vx, s.cart.vy), floor = s.grid[cell(s.cart.x, s.cart.y).y][cell(s.cart.x, s.cart.y).x];
    const produced = velocity < 9 ? 0 : (slow ? 3 + velocity * .09 + w * .5 : 20 + velocity * .13 + w * .9) + (floor === 3 ? 22 : 0);
    s.noise += (produced - s.noise) * Math.min(1, dt * 1.7);
    for (const g of s.guards) guardTick(s, g, dt);
    if (s.warnings >= 5) fail(s, 'safetyFail');
    else if (s.elapsed >= s.limit) fail(s, 'timeFail');
    else if (s.delivered + s.items.filter(i => i.status !== 'sold').reduce((n, i) => n + worth(i), 0) < s.quota) fail(s, 'valueFail');
  }
  function extract(s) {
    if (s.status !== 'active' || !atDock(s)) { if (s.status === 'active') emit(s, 'returnDock'); return false; }
    if (cargo(s).length) interact(s);
    if (s.delivered < s.quota) { emit(s, 'needQuota'); return false; }
    s.lastPayout = 90 + Math.floor((s.delivered - s.quota) * .35); s.bank += s.lastPayout;
    s.history.push({ night: s.night, delivered: s.delivered, quota: s.quota, elapsed: Math.round(s.elapsed), warnings: s.warnings });
    s.status = s.night === 4 ? 'complete' : 'intermission'; s.route = []; emit(s, 'nightDone'); return true;
  }
  const cost = (s, key) => ['rack', 'padding', 'tool'].includes(key) && s.upgrades[key] < 2 ? [75, 135][s.upgrades[key]] : null;
  function buy(s, key) {
    const c = cost(s, key); if (s.status !== 'intermission' || c === null || s.bank < c) return false;
    s.bank -= c; s.upgrades[key]++; return true;
  }
  function next(s) { return s.status === 'intermission' ? create(s.seed, s.night + 1, s) : null; }
  function restart(s) { return ['ready', 'active', 'paused', 'lost'].includes(s.status) ? create(s.seed, s.night, { bank: s.bank, upgrades: s.upgrades, history: s.history.slice(0, s.night) }) : null; }
  function serialize(s) {
    return JSON.stringify({ version: VERSION, seed: s.seed, night: s.night, rng: s.rng, bank: s.bank, upgrades: s.upgrades, history: s.history,
      player: s.player, cart: s.cart, status: s.status, cautious: s.cautious, elapsed: s.elapsed, delivered: s.delivered, warnings: s.warnings,
      noise: s.noise, pulse: s.pulse, pulseCooldown: s.pulseCooldown, items: s.items.map(i => ({ id: i.id, x: i.x, y: i.y, condition: i.condition, status: i.status, sale: i.sale })),
      guards: s.guards.map(g => ({ id: g.id, x: g.x, y: g.y, target: g.target, timer: g.timer, stunned: g.stunned, cooldown: g.cooldown, alert: g.alert })), lastPayout: s.lastPayout, reason: s.reason });
  }
  function restore(raw) {
    try {
      if (typeof raw !== 'string' || raw.length > 60000) return null;
      const d = JSON.parse(raw), num = (n, a, b) => typeof n === 'number' && Number.isFinite(n) && n >= a && n <= b, int = (n, a, b) => Number.isInteger(n) && num(n, a, b);
      if (!d || d.version !== VERSION || !int(d.seed, 1, 4294967295) || !int(d.night, 0, 4) || !int(d.rng, 1, 4294967295) || !int(d.bank, 0, 100000)) return null;
      if (!d.upgrades || !['rack', 'padding', 'tool'].every(k => int(d.upgrades[k], 0, 2))) return null;
      const statuses = ['ready', 'active', 'paused', 'lost', 'intermission', 'complete'];
      if (!statuses.includes(d.status) || typeof d.cautious !== 'boolean' || !Array.isArray(d.history)) return null;
      const finished = ['intermission', 'complete'].includes(d.status);
      if (d.history.length !== d.night + Number(finished) || (d.status === 'complete' && d.night !== 4) || (d.status === 'intermission' && d.night >= 4)) return null;
      if (!d.history.every((h, n) => h && h.night === n && int(h.delivered, h.quota, 10000) && int(h.quota, 1, 10000) && int(h.elapsed, 0, 1000) && int(h.warnings, 0, 4))) return null;
      // Only saved progress crosses this boundary. Definitions and runtime fields
      // always come from create(), including item types/values/weights and routes.
      const s = create(d.seed, d.night, {
        bank: d.bank,
        upgrades: { rack: d.upgrades.rack, padding: d.upgrades.padding, tool: d.upgrades.tool },
        history: d.history.map(h => ({ night: h.night, delivered: h.delivered, quota: h.quota, elapsed: h.elapsed, warnings: h.warnings }))
      });
      const point = p => p && num(p.x, TILE + 9, (COLS - 1) * TILE - 9) && num(p.y, TILE + 9, (ROWS - 1) * TILE - 9) && walkable(s, cell(p.x, p.y).x, cell(p.x, p.y).y);
      if (!point(d.player) || !point(d.cart) || !free(s, d.player.x, d.player.y, 9) || !free(s, d.cart.x, d.cart.y, 11)) return null;
      if (![d.player, d.cart].every(p => num(p.vx, -250, 250) && num(p.vy, -250, 250)) || !num(d.cart.hitCooldown, 0, .8)) return null;
      if (!num(d.elapsed, 0, s.limit + .06) || !int(d.delivered, 0, 10000) || !int(d.warnings, 0, 5) || !num(d.noise, 0, 100) || !int(d.pulse, 0, 3 + s.upgrades.tool) || !num(d.pulseCooldown, 0, 24)) return null;
      if (!Array.isArray(d.items) || d.items.length !== s.items.length || !Array.isArray(d.guards) || d.guards.length !== s.guards.length) return null;
      for (let n = 0; n < d.items.length; n++) {
        const i = d.items[n];
        if (!i || i.id !== n || !point(i) || !num(i.condition, 0, 100) || !['loose', 'loaded', 'sold'].includes(i.status) || !int(i.sale, 0, s.items[n].value)) return null;
        for (const k of ['x', 'y', 'condition', 'status', 'sale']) s.items[n][k] = i[k];
        if (i.status === 'sold' ? i.sale !== worth(s.items[n]) : i.sale !== 0) return null;
      }
      if (weight(s) > capacity(s) || s.items.reduce((v, i) => v + i.sale, 0) !== d.delivered || (finished && d.delivered < s.quota)) return null;
      for (let n = 0; n < d.guards.length; n++) {
        const g = d.guards[n];
        if (!g || g.id !== n || !point(g) || !point(g.target) || !num(g.timer, -1, 20) || !num(g.stunned, 0, 10) || !num(g.cooldown, 0, 16) || !num(g.alert, 0, 5)) return null;
        for (const k of ['x', 'y', 'timer', 'stunned', 'cooldown', 'alert']) s.guards[n][k] = g[k];
        s.guards[n].target = { x: g.target.x, y: g.target.y };
      }
      if (!int(d.lastPayout, 0, 10000) || !['', 'safetyFail', 'timeFail', 'valueFail'].includes(d.reason)) return null;
      s.player = { x: d.player.x, y: d.player.y, vx: d.player.vx, vy: d.player.vy };
      s.cart = { x: d.cart.x, y: d.cart.y, vx: d.cart.vx, vy: d.cart.vy, hitCooldown: d.cart.hitCooldown };
      for (const k of ['rng', 'cautious', 'elapsed', 'delivered', 'warnings', 'noise', 'pulse', 'pulseCooldown', 'lastPayout', 'reason']) s[k] = d[k];
      s.status = d.status === 'active' ? 'paused' : d.status; return s;
    } catch { return null; }
  }
  return { TILE, COLS, ROWS, VERSION, MAX_DAMAGE, TYPES, create, start, pause, tick, path, walkable, cell, center, free, distance, cargo, weight, capacity, worth, atDock, nearby, interact, drop, hitCargo, setTarget, pulse, extract, cost, buy, next, restart, serialize, restore };
});
