/* Pencil Breaker: deterministic, DOM-free simulation. Browser + CommonJS. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.PencilBreaker = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const LEVELS = 24, EPS = 1e-7, PUSH = 0.002;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function random(s) { s.rng = (Math.imul(s.rng, 1664525) + 1013904223) >>> 0; return s.rng / 4294967296; }
  const speedFor = s => (316 + s.level * 6) * Math.sqrt(s.height / 900) * (s.effects.slow > 0 ? 0.77 : 1);
  function normalizeBall(s, b) {
    const speed = speedFor(s) * (1 + Math.min(s.hits, 50) * 0.002);
    let angle = Math.atan2(Math.abs(b.vx), Math.abs(b.vy));
    angle = clamp(angle, 0.12, 1.19); // Never vertical-lock or skim horizontally forever.
    b.vx = (b.vx < 0 ? -1 : 1) * Math.sin(angle) * speed;
    b.vy = (b.vy < 0 ? -1 : 1) * Math.cos(angle) * speed;
  }
  function makeBricks(level, width, height) {
    const chapter = Math.floor((level - 1) / 6), pattern = (level - 1) % 6;
    const cols = 8 + (chapter >= 2 ? 1 : 0), rows = 4 + chapter;
    const gap = 7, margin = 30, bw = (width - 2 * margin - gap * (cols - 1)) / cols;
    const bh = height * 0.029, sy = height * 0.092, gy = height * 0.009;
    const bricks = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      if (pattern === 1 && (r + c) % 4 === 0) continue;
      if (pattern === 2 && r < 2 && Math.abs(c - (cols - 1) / 2) < 1.2) continue;
      if (pattern === 3 && r % 2 === 1 && c % 3 === 1) continue;
      if (pattern === 4 && Math.abs(c - (cols - 1) / 2) + r * 0.55 > cols / 2) continue;
      const hp = 1 + (chapter >= 1 && (c + r + level) % 3 === 0 ? 1 : 0) + (chapter >= 3 && r < 2 ? 1 : 0) + (pattern === 5 && r === 0 ? 1 : 0);
      const relay=chapter>0 && r===rows-2 && (c===2||c===cols-3);
      const axis=relay?(chapter===1?'row':chapter===2?'column':c===2?'column':'row'):null;
      bricks.push({ axis, col:c, id: r * cols + c, x: margin + c * (bw + gap), y: sy + r * (bh + gy), w: bw, h: bh, hp, maxHp: hp, row: r });
    }
    return bricks;
  }
  function ballOnPaddle(s) {
    return { id: s.nextId++, x: s.paddle.x, y: s.paddle.y - s.radius - 0.1, vx: 0, vy: 0 };
  }
  function setupLevel(s) {
    s.status = 'ready'; s.resumeStatus = 'ready'; s.lastTime = null;
    s.hits = 0; s.destroyed = 0; s.levelTime = 0; s.effects = { wide: 0, slow: 0 };
    s.paddle = { x: s.width / 2, y: s.height - s.height * 0.078, w: 112, h: 13 };
    s.bricks = makeBricks(s.level, s.width, s.height); s.powers = [];
    s.balls = [ballOnPaddle(s)]; s.events = [];
    s.checkpoint = { level: s.level, score: s.score, lives: s.lives, elapsed: s.elapsed };
  }
  function create(options = {}) {
    const s = { width: 720, height: clamp(Number(options.height) || 900, 430, 1040), radius: 7,
      seed: (options.seed >>> 0) || 246813579, rng: 0, nextId: 1,
      level: clamp(Math.trunc(options.level) || 1, 1, LEVELS), lives: 5, score: 0, elapsed: 0,
      unlocked: clamp(Math.trunc(options.level) || 1, 1, LEVELS), best: 0, lastTime: null };
    s.rng = s.seed; setupLevel(s); return s;
  }
  function setPaddle(s, x) {
    if (!Number.isFinite(x) || !['ready', 'playing'].includes(s.status)) return;
    s.paddle.x = clamp(x, s.paddle.w / 2 + 3, s.width - s.paddle.w / 2 - 3);
    if (s.status === 'ready') { s.balls[0].x = s.paddle.x; s.balls[0].y = s.paddle.y - s.radius - 0.1; }
  }
  function launch(s) {
    if (s.status !== 'ready') return false;
    const b = s.balls[0]; b.vx = (random(s) > 0.5 ? 1 : -1) * 140; b.vy = -300; normalizeBall(s, b);
    s.status = 'playing'; s.lastTime = null; s.events = [{ type: 'launch' }]; return true;
  }
  function pause(s) {
    if (s.status !== 'playing' && s.status !== 'ready') return false;
    s.resumeStatus = s.status; s.status = 'paused'; s.lastTime = null; return true;
  }
  function resume(s) {
    if (s.status !== 'paused') return false;
    s.status = s.resumeStatus; s.lastTime = null; return true;
  }
  // Continuous circle / axis-aligned rectangle intersection: faces + round corners.
  // Returns the earliest approaching contact; tangential or separating contacts do not bounce.
  function sweepCircle(b, rect, radius, limit) {
    let best = null;
    function candidate(t, nx, ny) {
      if (t < -EPS || t > limit + EPS || b.vx * nx + b.vy * ny >= -EPS) return;
      if (!best || t < best.t - EPS) best = { t: Math.max(0, t), nx, ny };
    }
    if (Math.abs(b.vx) > EPS) {
      for (const [x, nx] of [[rect.x - radius, -1], [rect.x + rect.w + radius, 1]]) {
        const t = (x - b.x) / b.vx, y = b.y + b.vy * t;
        if (y >= rect.y - EPS && y <= rect.y + rect.h + EPS) candidate(t, nx, 0);
      }
    }
    if (Math.abs(b.vy) > EPS) {
      for (const [y, ny] of [[rect.y - radius, -1], [rect.y + rect.h + radius, 1]]) {
        const t = (y - b.y) / b.vy, x = b.x + b.vx * t;
        if (x >= rect.x - EPS && x <= rect.x + rect.w + EPS) candidate(t, 0, ny);
      }
    }
    const a = b.vx * b.vx + b.vy * b.vy;
    if (a > EPS) for (const [cx, cy, sx, sy] of [
      [rect.x, rect.y, -1, -1], [rect.x + rect.w, rect.y, 1, -1],
      [rect.x, rect.y + rect.h, -1, 1], [rect.x + rect.w, rect.y + rect.h, 1, 1]
    ]) {
      const dx = b.x - cx, dy = b.y - cy, q = dx * b.vx + dy * b.vy;
      const disc = q * q - a * (dx * dx + dy * dy - radius * radius);
      if (disc < 0) continue;
      const t = (-q - Math.sqrt(disc)) / a;
      const nx = (dx + b.vx * t) / radius, ny = (dy + b.vy * t) / radius;
      if (nx * sx >= -EPS && ny * sy >= -EPS) candidate(t, nx, ny);
    }
    return best;
  }
  function drop(s, brick) {
    s.destroyed++;
    if (s.destroyed % 6 === 0 || random(s) < 0.13) {
      const types = ['wide', 'multi', 'slow'];
      // Every second guaranteed drop is multiball, making long runs varied and quicker.
      const type = s.destroyed % 12 === 0 ? 'multi' : types[Math.floor(random(s) * 3)];
      s.powers.push({ id: s.nextId++, type, x: brick.x + brick.w / 2, y: brick.y + brick.h / 2 });
    }
  }
  function strike(s,brick){
    if(!brick.hp)return;
    brick.hp--;s.hits++;s.score+=10;
    if(brick.hp)return;
    s.score+=30*s.level;
    drop(s,brick);
    if(!brick.axis)return;
    const key=brick.axis==='row'?'row':'col';
    for(const other of s.bricks){
      if(!other.hp||other[key]!==brick[key])continue;
      s.events.push({type:'hit',x:other.x+other.w/2,y:other.y+other.h/2});
      strike(s,other);
    }
  }
  const EDGE = .72, COST = 3;
  function canCharge(s) { return s.effects.wide >= COST; }
  function sideShot(s, brick, dir) {
    let target = null, gap = Infinity;
    for (const other of s.bricks) {
      const d = (other.x - brick.x) * dir;
      if (other.row !== brick.row || !other.hp || d <= 0 || d >= gap) continue;
      gap = d; target = other;
    }
    if (!target) return;
    const x = target.x + target.w / 2, y = target.y + target.h / 2;
    s.events.push({type:'beam', from:brick.x + brick.w / 2, x, y}, {type:'hit',x,y});
    strike(s,target);
  }
  function travel(s, b, dt) {
    let left = dt, guard = 0;
    while (left > EPS && guard++ < 100) {
      let t = left + 1, contacts = [];
      const offer = (hit, kind, object) => {
        if (!hit || hit.t < -EPS || hit.t > left + EPS) return;
        if (hit.t < t - EPS) { t = hit.t; contacts = [{ ...hit, kind, object }]; }
        else if (Math.abs(hit.t - t) <= EPS) contacts.push({ ...hit, kind, object });
      };
      if (b.vx < -EPS) offer({ t: (s.radius - b.x) / b.vx, nx: 1, ny: 0 }, 'wall');
      if (b.vx > EPS) offer({ t: (s.width - s.radius - b.x) / b.vx, nx: -1, ny: 0 }, 'wall');
      if (b.vy < -EPS) offer({ t: (s.radius - b.y) / b.vy, nx: 0, ny: 1 }, 'wall');
      if (b.vy > EPS) {
        offer({ t: (s.height + s.radius - b.y) / b.vy, nx: 0, ny: -1 }, 'drain');
        const paddle = { x: s.paddle.x - s.paddle.w / 2, y: s.paddle.y, w: s.paddle.w, h: s.paddle.h };
        const hit = sweepCircle(b, paddle, s.radius, left);
        if (hit && hit.ny < -0.05) offer(hit, 'paddle');
      }
      for (const brick of s.bricks) if (brick.hp > 0) offer(sweepCircle(b, brick, s.radius, left), 'brick', brick);
      if (!contacts.length) { b.x += b.vx * left; b.y += b.vy * left; break; }
      b.x += b.vx * t; b.y += b.vy * t; left -= t;
      if (contacts.some(c => c.kind === 'drain')) return false;
      const paddleHit = contacts.find(c => c.kind === 'paddle');
      if (paddleHit) {
        const offset = clamp((b.x - s.paddle.x) / (s.paddle.w / 2), -1, 1);
        const speed = Math.hypot(b.vx, b.vy);
        const angle = offset * 1.14;
        b.vx = Math.sin(angle) * speed; b.vy = -Math.cos(angle) * speed;
        if (Math.abs(offset) < 0.11) b.vx = (offset < 0 ? -1 : 1) * speed * 0.12;
        normalizeBall(s, b); b.y = s.paddle.y - s.radius - PUSH;
        // Charge one ball only. Keep the paddle geometry fixed for simultaneous contacts.
        if (Math.abs(offset) >= EDGE && !b.shot && canCharge(s)) {
          b.shot = Math.sign(offset);
          s.effects.wide -= COST;
        }
        s.events.push({ type: 'paddle', x: b.x, y: b.y });
      } else {
        // Reflect once for each independent contact normal, not once per adjacent brick.
        const normals = [];
        for (const c of contacts) {
          if (c.kind === 'brick' && c.object.hp > 0) {
            strike(s,c.object);
            if (b.shot) {
              sideShot(s,c.object,b.shot);
              b.shot = 0;
            }
            s.events.push({ type: 'hit', x: b.x, y: b.y });
          }
          if (!normals.some(n => Math.abs(n.nx - c.nx) < 0.001 && Math.abs(n.ny - c.ny) < 0.001)) normals.push(c);
        }
        for (const n of normals) {
          const dot = b.vx * n.nx + b.vy * n.ny;
          if (dot < 0) { b.vx -= 2 * dot * n.nx; b.vy -= 2 * dot * n.ny; }
          b.x += n.nx * PUSH; b.y += n.ny * PUSH;
        }
      }
      // Numerical contact on a side wall must point back into the field.
      b.x = clamp(b.x, s.radius, s.width - s.radius);
      if (b.x <= s.radius + PUSH && b.vx < 0) b.vx = -b.vx;
      if (b.x >= s.width - s.radius - PUSH && b.vx > 0) b.vx = -b.vx;
      b.y = Math.max(s.radius, b.y);
    }
    return b.y <= s.height + s.radius + EPS;
  }
  function collect(s, type) {
    if (s.status !== 'playing') return;
    if (type === 'wide') { s.effects.wide = 18; s.paddle.w = 170; setPaddle(s, s.paddle.x); }
    else if (type === 'slow') { s.effects.slow = 12; s.balls.forEach(b => normalizeBall(s, b)); }
    else if (type === 'multi') {
      const source = s.balls.find(b => b.vy < 0) || s.balls[0];
      if (!source) return;
      const angle = Math.atan2(source.vx, Math.abs(source.vy));
      for (const delta of [-0.42, 0.42]) {
        if (s.balls.length >= 5) break;
        const a = clamp(angle + delta, -1.12, 1.12);
        const b = { id: s.nextId++, x: source.x, y: source.y, vx: Math.sin(a), vy: -Math.cos(a) };
        normalizeBall(s, b); s.balls.push(b);
      }
    }
    s.events.push({ type: 'power', power: type });
  }
  function advance(s, dt) {
    s.events = [];
    if (s.status !== 'playing' || !Number.isFinite(dt) || dt <= 0) return;
    // Bound a caller's catch-up; a stalled tab never consumes seconds of unseen play.
    dt = Math.min(dt, 0.1);
    s.elapsed += dt; s.levelTime += dt;
    for (const effect of ['wide', 'slow']) {
      const previous = s.effects[effect]; s.effects[effect] = Math.max(0, previous - dt);
      if (previous > 0 && s.effects[effect] === 0) {
        if (effect === 'wide') { s.paddle.w = 112; setPaddle(s, s.paddle.x); }
        else s.balls.forEach(b => normalizeBall(s, b));
      }
    }
    s.balls = s.balls.filter(b => travel(s, b, dt));
    if (s.effects.wide === 0) s.paddle.w = 112;
    if (s.bricks.every(b => b.hp <= 0)) {
      s.score += 500 + Math.max(0, Math.round(180 - s.levelTime)) * 5;
      s.status = s.level === LEVELS ? 'won' : 'cleared';
      s.unlocked = Math.max(s.unlocked, Math.min(LEVELS, s.level + 1));
      s.best = Math.max(s.best, s.score); s.powers = []; s.lastTime = null;
      s.events.push({ type: s.status }); return;
    }
    if (!s.balls.length) {
      s.lives--; s.powers = []; s.effects = { wide: 0, slow: 0 }; s.paddle.w = 112;
      s.status = s.lives > 0 ? 'ready' : 'lost'; s.lastTime = null;
      if (s.lives > 0) s.balls = [ballOnPaddle(s)];
      s.events.push({ type: s.status === 'lost' ? 'lost' : 'life' }); return;
    }
    for (const p of s.powers) {
      const oldY = p.y; p.y += 145 * Math.sqrt(s.height / 900) * dt;
      if (oldY <= s.paddle.y + s.paddle.h + 12 && p.y + 12 >= s.paddle.y && Math.abs(p.x - s.paddle.x) <= s.paddle.w / 2 + 10) { collect(s, p.type); p.used = true; }
    }
    s.powers = s.powers.filter(p => !p.used && p.y < s.height + 16);
    s.best = Math.max(s.best, s.score);
  }
  function tick(s, now, rate = 1) {
    if (!Number.isFinite(now)) return;
    if (s.status !== 'playing') { s.lastTime = null; return; }
    if (s.lastTime === null) { s.lastTime = now; return; }
    const delta = now - s.lastTime; s.lastTime = now;
    if (delta < 0 || delta > 250) return; // Explicit clock reset on suspension.
    advance(s, Math.min(delta / 1000, 0.05) * rate);
  }
  function nextLevel(s) {
    if (s.status !== 'cleared') return false;
    s.level++; if ((s.level - 1) % 6 === 0) s.lives = Math.min(5, s.lives + 1);
    setupLevel(s); return true;
  }
  function restart(s) {
    const fresh = create({ seed: s.seed, height: s.height });
    fresh.unlocked = s.unlocked; fresh.best = Math.max(s.best, s.score);
    Object.assign(s, fresh); return s;
  }
  function retry(s) {
    if (s.status !== 'lost') return false;
    s.score = s.checkpoint.score; s.elapsed = s.checkpoint.elapsed; s.lives = 5;
    setupLevel(s); return true;
  }
  function resize(s, height) {
    if (!Number.isFinite(height)) return;
    height = clamp(height, 430, 1040);
    const ratio = height / s.height, oldPaddleY = s.paddle.y; s.height = height;
    s.paddle.y *= ratio;
    for (const b of s.bricks) { b.y *= ratio; b.h *= ratio; }
    for (const b of s.balls) {
      const wasAbovePaddle = b.y + s.radius <= oldPaddleY + EPS;
      b.y *= ratio;
      // Coordinates scale with the field, but the ball radius remains legible and constant.
      // Restore the surface gap when shrinking; resizing must never embed a live ball.
      for (let pass = 0; pass < 3; pass++) for (const brick of s.bricks) if (brick.hp > 0) {
        const dx = b.x - clamp(b.x, brick.x, brick.x + brick.w);
        const cy = clamp(b.y, brick.y, brick.y + brick.h), dy = b.y - cy;
        if (dx * dx + dy * dy < s.radius * s.radius - EPS) {
          const gap = Math.sqrt(Math.max(0, s.radius * s.radius - dx * dx)) + PUSH;
          b.y = b.y < brick.y + brick.h / 2 ? brick.y - gap : brick.y + brick.h + gap;
        }
      }
      if (wasAbovePaddle && Math.abs(b.x - s.paddle.x) <= s.paddle.w / 2 + s.radius) b.y = Math.min(b.y, s.paddle.y - s.radius - PUSH);
      b.y = Math.max(s.radius, b.y);
      if (Math.hypot(b.vx, b.vy) > 0) normalizeBall(s, b);
    }
    s.powers.forEach(p => p.y *= ratio);
    if (s.status === 'ready' || s.status === 'paused' && s.resumeStatus === 'ready') s.balls[0].y = s.paddle.y - s.radius - 0.1;
    s.lastTime = null;
  }
  function save(s) {
    // Only checkpoint state is persisted; never trust saved physics objects.
    let c = { ...s.checkpoint };
    if (s.status === 'cleared') c = { level: s.level + 1, score: s.score, lives: Math.min(5, s.lives + (s.level % 6 === 0 ? 1 : 0)), elapsed: s.elapsed };
    if (s.status === 'lost') c.lives = 5;
    return { version: 1, seed: s.seed, unlocked: s.unlocked, best: Math.max(s.best, s.score), completed: s.status === 'won', checkpoint: c };
  }
  function restore(data, options = {}) {
    try {
      if (typeof data === 'string') data = JSON.parse(data);
      const c = data.checkpoint;
      if (data.version !== 1 || !c || !Number.isInteger(c.level) || c.level < 1 || c.level > LEVELS ||
        !Number.isInteger(c.lives) || c.lives < 1 || c.lives > 5 || !Number.isFinite(c.score) || c.score < 0 || c.score > 1e9 ||
        !Number.isFinite(c.elapsed) || c.elapsed < 0 || c.elapsed > 1e8 || !Number.isInteger(data.seed) || data.seed < 1 || data.seed > 4294967295 ||
        !Number.isInteger(data.unlocked) || data.unlocked < c.level || data.unlocked > LEVELS || !Number.isFinite(data.best) || data.best < 0 || data.best > 1e9) return null;
      const s = create({ seed: data.seed, level: c.level, height: options.height });
      s.score = c.score; s.lives = c.lives; s.elapsed = c.elapsed; s.unlocked = data.unlocked; s.best = data.best;
      setupLevel(s); return s;
    } catch { return null; }
  }
  return { LEVELS, EDGE, canCharge, create, makeBricks, launch, setPaddle, pause, resume, advance, tick, nextLevel, restart, retry, resize, save, restore, collect, sweepCircle };
});
