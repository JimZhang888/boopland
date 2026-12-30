(function (root, factory) {
  'use strict';
  const api = factory(typeof module === 'object' && module.exports ? require('./routes.js') : root.RabbitRoutes);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.RabbitMerge = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (routes) {
  'use strict';

  const WIDTH = 440, HEIGHT = 580, LEFT = 22, RIGHT = 418, FLOOR = 548;
  const DANGER = 112, SPAWN_Y = 74, STEP = 1 / 120, GRAVITY = 1700;
  const RADII = Object.freeze([18, 24, 31, 39, 48, 59, 71, 85, 101, 119]);
  // Cheek, forehead and chin bounds in each sprite cell. The ears sit outside these bounds.
  const HEADS = Object.freeze([
    [23, 75, 232, 249], [23, 74, 234, 249], [14, 72, 224, 249], [23, 76, 232, 249], [24, 74, 232, 249],
    [39, 38, 216, 217], [23, 74, 233, 248], [21, 74, 234, 248], [21, 67, 234, 248], [20, 75, 235, 249]
  ].map(([left, top, right, bottom], level) => {
    const rx = RADII[level], scale = 2 * rx / (right - left);
    return Object.freeze({ rx, ry: (bottom - top) / 2 * scale, scale,
      centerX: (left + right) / 2, centerY: (top + bottom) / 2 });
  }));
  const DROP_DELAY = .46, DANGER_TIME = 2;
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

  function createGame(random = Math.random, route = routes.route()) {
    return { random, end: '', route, done: 0, streak: 0, hit: false, finalAt: 0, mode: 'ready', rabbits: [], events: [], time: 0, accumulator: 0,
      score: 0, supplied: 0, drops: 0, merges: 0, combo: 0, bestCombo: 0, highest: 0, royals: 0,
      current: route.deck[0] ?? 0, next: route.deck[1] ?? 0, cooldown: 0, danger: 0, lastMerge: -10, nextId: 1 };
  }

  function start(game, route = game.route) {
    Object.assign(game, createGame(game.random, route));
    game.mode = 'playing';
  }

  function makeRabbit(game, level, x, y, extra = {}) {
    const head = HEADS[level];
    if (!head) throw new RangeError('Unknown rabbit level');
    return { id: game.nextId++, level, rx: head.rx, ry: head.ry,
      mass: (head.rx / RADII[0]) ** 2, load: 0, loadImpulse: 0,
      x: clamp(x, LEFT + head.rx, RIGHT - head.rx),
      y, vx: 0, vy: 0, angle: 0, age: 0, cascade: 0, mergeWait: .12, ...extra };
  }

  function randomLevel(game) {
    // Only the four smallest rabbits can be dropped. Bigger rabbits must be earned.
    const n = clamp(Number(game.random()) || 0, 0, .999999);
    return n < .4 ? 0 : n < .72 ? 1 : n < .92 ? 2 : 3;
  }

  function aimX(game, x) {
    const r = RADII[game.current];
    return clamp(Number.isFinite(x) ? x : WIDTH / 2, LEFT + r + 1, RIGHT - r - 1);
  }

  function landing(game, x) {
    const target = aimX(game, x), head = HEADS[game.current];
    let y = FLOOR - head.ry, contact = null, blocked = false;
    for (const body of [...game.rabbits, ...routes.baskets[game.route.basket]]) {
      const dx = (target - body.x) / (body.rx + head.rx);
      if (Math.abs(dx) >= 1) continue;
      const extent = (body.ry + head.ry) * Math.sqrt(1 - dx * dx);
      if (body.y + extent < SPAWN_Y) continue;
      if (body.y - extent < SPAWN_Y - .2) blocked = true;
      if (body.y - extent < y) {
        y = body.y - extent;
        contact = body;
      }
    }
    return { x: target, y, contact, blocked, match: !blocked && contact?.level === game.current };
  }

  const tilt = value => Number.isFinite(value) ? clamp(value, -340,340) : 0;

  // Match the physics integrator until first contact with the current pile.
  // No mutation or random draws here. Rolling bodies can still move after release.
  function trajectory(game,x,velocity) {
    const vertical=landing(game,x);
    if (!tilt(velocity) || vertical.blocked) return vertical;
    const {rx,ry}=HEADS[game.current], path=[];
    const obstacles=game.rabbits.concat(routes.baskets[game.route.basket]);
    const r={x:vertical.x,y:SPAWN_Y,vx:tilt(velocity),vy:45,rx,ry,mass:1,loadImpulse:0};
    for(let i=0;i<120;i++){
      r.vy=Math.min(1320,r.vy+GRAVITY*STEP); r.vx*=.999;
      r.x+=r.vx*STEP; r.y+=r.vy*STEP;
      constrain(r);
      const contact=obstacles.find(b=>((r.x-b.x)/(b.rx+rx))**2+((r.y-b.y)/(b.ry+ry))**2<=1);
      const done=contact||r.y+ry>=FLOOR-.01;
      if(i%4===0||done)path.push([r.x,r.y]);
      if(done)return {x:r.x,y:r.y,path,contact,blocked:false,match:contact?.level===game.current};
    }
    return vertical;
  }

  function drop(game, x, velocity=0) {
    if (game.mode !== 'playing' || game.cooldown > 0 || game.finalAt) return null;
    const { x: target, blocked } = landing(game, x);
    if (blocked) {
      game.events.push({ type: 'blocked' });
      return null;
    }
    const rabbit = makeRabbit(game, game.current, target, SPAWN_Y, { vy: 45, vx:tilt(velocity) });
    game.rabbits.push(rabbit);
    if (!game.hit) game.streak = 0;
    game.hit = false;
    game.supplied += 2 ** game.current;
    game.drops++;
    if (game.drops === game.route.deck.length) game.finalAt = game.time + 4;
    game.highest = Math.max(game.highest, game.current);
    game.current = game.next;
    game.next = game.route.deck.length ? (game.route.deck[game.drops + 1] ?? 0) : randomLevel(game);
    game.cooldown = DROP_DELAY;
    game.events.push({ type: 'drop', x: target, level: rabbit.level });
    return rabbit;
  }

  function constrain(rabbit) {
    if (rabbit.x < LEFT + rabbit.rx) { rabbit.x = LEFT + rabbit.rx; if (rabbit.vx < 0) rabbit.vx *= -.18; }
    if (rabbit.x > RIGHT - rabbit.rx) { rabbit.x = RIGHT - rabbit.rx; if (rabbit.vx > 0) rabbit.vx *= -.18; }
    if (rabbit.y > FLOOR - rabbit.ry) {
      rabbit.y = FLOOR - rabbit.ry;
      if (rabbit.vy > 85) rabbit.loadImpulse += rabbit.mass * rabbit.vy;
      if (rabbit.vy > 0) rabbit.vy = rabbit.vy > 85 ? -rabbit.vy * .10 : 0;
      rabbit.vx *= .965;
    }
  }

  function collide(a, b) {
    const width = a.rx + b.rx, height = a.ry + b.ry;
    const u = (b.x - a.x) / width, v = (b.y - a.y) / height;
    const distance = Math.hypot(u, v);
    if (distance >= 1) return;
    const gradient = Math.hypot(u / width, v / height);
    const dx = gradient ? u / width / gradient : 0;
    const dy = gradient ? v / height / gradient : -1;
    const overlap = gradient ? (1 - distance) * distance / gradient : height;
    const invA = 1 / a.mass, invB = b.fixed ? 0 : 1 / b.mass;
    // The floor carries the downward impulse while leaving sideways motion free.
    const ay = dy < 0 && a.y + a.ry >= FLOOR - .05 && a.vy >= 0 ? 0 : invA;
    const by = dy > 0 && b.y + b.ry >= FLOOR - .05 && b.vy >= 0 ? 0 : invB;
    const mobility = dx * dx * (invA + invB) + dy * dy * (ay + by);
    if (mobility < 1e-9) return;
    const correction = Math.max(0, overlap - .025) * .9 / mobility;
    a.x -= dx * correction * invA; a.y -= dy * correction * ay;
    b.x += dx * correction * invB; b.y += dy * correction * by;
    const velocity = (b.vx - a.vx) * dx + (b.vy - a.vy) * dy;
    if (velocity >= 0) return;
    const impulse = -(1 + (velocity < -110 ? .06 : 0)) * velocity / mobility;
    a.vx -= impulse * dx * invA; a.vy -= impulse * dy * ay;
    b.vx += impulse * dx * invB; b.vy += impulse * dy * by;
    const lower = dy < 0 ? a : b;
    if (!lower.fixed) lower.loadImpulse += Math.abs(dy) * impulse;
    const tangent = (b.vx - a.vx) * -dy + (b.vy - a.vy) * dx;
    const friction = clamp(-tangent / (invA + invB), -impulse * .16, impulse * .16);
    a.vx -= friction * -dy * invA; a.vy -= friction * dx * invA;
    b.vx += friction * -dy * invB; b.vy += friction * dx * invB;
  }

  function merge(game, a, b) {
    const royal = a.level === RADII.length - 1;
    const level = royal ? a.level : a.level + 1;
    const x = (a.x + b.x) / 2, y = (a.y + b.y) / 2;
    game.combo = game.time - game.lastMerge <= 1.65 ? game.combo + 1 : 1;
    game.lastMerge = game.time;
    game.bestCombo = Math.max(game.bestCombo, game.combo);
    game.merges++;
    game.highest = Math.max(game.highest, level);
    const points = (royal ? 4096 : 10 * 2 ** level) * Math.min(game.combo, 5);
    game.score += points;
    const depth = r => r.cascade && r.age <= 1.65 ? r.cascade : 0;
    const cascade = 1 + Math.max(depth(a), depth(b));
    const event = { type: 'merge', x, y, level, points, combo: game.combo, royal, cascade, first: !game.hit };
    if (!game.hit) game.streak++;
    game.hit = true;
    if (routes.match(game, event)) {
      event.order = ++game.done;
      game.streak = 0;
    }
    if (royal) game.royals++;
    else game.rabbits.push(makeRabbit(game, level, x, Math.min(y, FLOOR - HEADS[level].ry), {
      vx: (a.vx + b.vx) * .35, vy: Math.min(0, (a.vy + b.vy) * .25) - 32,
      angle: (a.angle + b.angle) * .5, cascade
    }));
    game.events.push(event);
  }

  function tick(game) {
    game.time += STEP;
    game.cooldown = Math.max(0, game.cooldown - STEP);
    for (const rabbit of game.rabbits) {
      const head = HEADS[rabbit.level];
      rabbit.age += STEP;
      rabbit.mergeWait = Math.max(0, rabbit.mergeWait - STEP);
      // Average contact impulses before converting to strain so a brief loss of
      // contact as the lower rabbit changes height does not make a stack vibrate.
      const load = rabbit.loadImpulse / (rabbit.mass * GRAVITY * STEP);
      rabbit.load += (Math.min(load, 100) - rabbit.load) * .075;
      const compression = .18 * rabbit.load / (1.5 + rabbit.load);
      const onFloor = rabbit.y + rabbit.ry >= FLOOR - .05 && rabbit.vy >= 0;
      rabbit.ry = head.ry * (1 - compression);
      rabbit.rx = head.rx * (1 + .45 * compression);
      if (onFloor) rabbit.y = FLOOR - rabbit.ry;
      rabbit.loadImpulse = 0;
      rabbit.vy = Math.min(1320, rabbit.vy + GRAVITY * STEP);
      rabbit.vx *= .999;
      rabbit.x += rabbit.vx * STEP; rabbit.y += rabbit.vy * STEP;
      rabbit.angle = clamp(rabbit.angle + rabbit.vx * STEP / head.rx * .18, -.45, .45);
      constrain(rabbit);
    }

    const removed = new Set(), pairs = [];
    for (let i = 0; i < game.rabbits.length; i++) {
      const a = game.rabbits[i];
      if (removed.has(a.id) || a.mergeWait > 0) continue;
      for (let j = i + 1; j < game.rabbits.length; j++) {
        const b = game.rabbits[j];
        if (removed.has(b.id) || b.mergeWait > 0 || a.level !== b.level) continue;
        if (Math.hypot((a.x - b.x) / (a.rx + b.rx + .4), (a.y - b.y) / (a.ry + b.ry + .4)) <= 1) {
          removed.add(a.id); removed.add(b.id); pairs.push([a, b]); break;
        }
      }
    }
    if (pairs.length) {
      game.rabbits = game.rabbits.filter(rabbit => !removed.has(rabbit.id));
      for (const [a, b] of pairs) merge(game, a, b);
    }
    // Small fixed time steps and iterative impulses keep a crowded box stable.
    for (let iteration = 0; iteration < (game.rabbits.length > 18 ? 10 : 7); iteration++) {
      for (let i = 0; i < game.rabbits.length; i++) {
        const a = game.rabbits[i];
        for (const pad of routes.baskets[game.route.basket]) {
          if (a.y + a.ry > pad.y - pad.ry) collide(a, pad);
        }
        for (let j = i + 1; j < game.rabbits.length; j++) {
          const b = game.rabbits[j];
          if (Math.abs(a.x - b.x) < a.rx + b.rx && Math.abs(a.y - b.y) < a.ry + b.ry) collide(a, b);
        }
      }
      for (const rabbit of game.rabbits) constrain(rabbit);
    }

    // New drops may pass the line. Only rabbits that remain above it cause a loss.
    const crowded = game.rabbits.some(rabbit => rabbit.age > 1.25 && rabbit.y - rabbit.ry < DANGER);
    game.danger = crowded ? Math.min(DANGER_TIME, game.danger + STEP) : 0;
    const complete = game.done && game.done === game.route.orders.length;
    const last = game.finalAt && game.time >= game.finalAt;
    if (complete || game.danger >= DANGER_TIME || last) {
      game.mode = 'over';
      game.end = complete ? 'won' : game.danger >= DANGER_TIME ? 'over' :
        game.route.id === 'daily' ? 'finished' : 'spent';
      game.events.push({ type: 'over' });
    }
  }

  function advance(game, seconds) {
    if (game.mode !== 'playing' || !Number.isFinite(seconds) || seconds <= 0) return;
    game.accumulator += Math.min(seconds, .1);
    while (game.accumulator + 1e-9 >= STEP && game.mode === 'playing') {
      game.accumulator -= STEP;
      tick(game);
    }
  }

  function pause(game) { if (game.mode === 'playing') { game.mode = 'paused'; return true; } return false; }
  function resume(game) { if (game.mode === 'paused') { game.mode = 'playing'; game.accumulator = 0; return true; } return false; }
  function drainEvents(game) { return game.events.splice(0); }

  return { WIDTH, HEIGHT, LEFT, RIGHT, FLOOR, DANGER, SPAWN_Y, RADII, HEADS, DROP_DELAY,
    DANGER_TIME, createGame, start, drop, aimX, landing, trajectory, tilt, makeRabbit, advance, pause, resume, drainEvents };
});
