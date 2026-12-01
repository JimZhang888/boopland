/* Pure deterministic game rules. CommonJS in Node, InkTerritory in a browser. */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.InkTerritory = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const WIDTH = 48, HEIGHT = 40, RADIUS = 0.28;
  const DIRECTIONS = Object.freeze({ up: [0, -1], right: [1, 0], down: [0, 1], left: [-1, 0] });
  const TARGETS = Object.freeze([70, 70, 72, 72, 74, 74, 76, 76, 78, 78, 80, 80]);
  const integer = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
  const finite = (v, lo, hi) => Number.isFinite(v) && v >= lo && v <= hi;
  const index = (s, x, y) => y * s.width + x;
  const inside = (s, x, y) => integer(x, 0, s.width - 1) && integer(y, 0, s.height - 1);
  const adjacent = (a, b, w) => Math.abs(a % w - b % w) + Math.abs(Math.floor(a / w) - Math.floor(b / w)) === 1;

  function config(level) {
    if (!integer(level, 1, 12)) throw new RangeError('level');
    return { level, target: TARGETS[level - 1], enemyCount: 3 + Math.floor((level - 1) / 3), speed: 4.6 + (level - 1) * 0.27 };
  }
  function random(s) {
    let n = s.rng >>> 0;
    n ^= n << 13; n ^= n >>> 17; n ^= n << 5;
    s.rng = n >>> 0;
    return s.rng / 4294967296;
  }
  function create(options = {}) {
    const level = options.level ?? 1, c = config(level);
    const width = options.width ?? WIDTH, height = options.height ?? HEIGHT;
    if (!integer(width, 8, 80) || !integer(height, 8, 80)) throw new RangeError('dimensions');
    const seed = (options.seed >>> 0) || 1729;
    const s = {
      version: 1, width, height, level, seed, rng: seed, target: c.target,
      cells: Array(width * height).fill(0), total: (width - 2) * (height - 2),
      player: { x: Math.floor(width / 2), y: height - 1 }, anchor: 0,
      trail: [], armed: false, lives: integer(options.lives, 1, 5) ? options.lives : 4,
      status: 'playing', elapsed: 0, cuts: 0, deaths: 0, captured: 0,
      lastGain: 0, cause: '', enemies: []
    };
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      if (x === 0 || y === 0 || x === width - 1 || y === height - 1) s.cells[index(s, x, y)] = 1;
    }
    s.anchor = index(s, s.player.x, s.player.y);
    // Spread the initial blots over the paper, away from the starting pencil.
    for (let i = 0; i < c.enemyCount; i++) {
      const angle = random(s) * Math.PI * 2;
      s.enemies.push({
        x: 2 + ((i + 0.3 + random(s) * 0.4) / c.enemyCount) * (width - 4),
        y: 2 + (0.16 + random(s) * 0.57) * (height - 4),
        vx: Math.cos(angle), vy: Math.sin(angle), turnIn: 1.2 + random(s) * 2
      });
    }
    return s;
  }
  const ratio = s => s.captured / s.total;
  function setArmed(s, value) {
    if (s.status !== 'playing' || s.trail.length) return false;
    s.armed = Boolean(value);
    return true;
  }
  function loseLife(s, cause) {
    if (s.status !== 'playing') return { type: 'blocked' };
    s.lives--; s.deaths++; s.cause = cause;
    s.trail = []; s.armed = false; s.lastGain = 0;
    s.player = { x: s.anchor % s.width, y: Math.floor(s.anchor / s.width) };
    s.status = s.lives > 0 ? 'hit' : 'lost';
    return { type: s.status, cause };
  }
  function resume(s) {
    if (s.status !== 'hit') return false;
    s.status = 'playing'; s.cause = '';
    return true;
  }
  function touchesCell(e, cell, w) {
    const x = cell % w, y = Math.floor(cell / w);
    const dx = Math.max(x - e.x, 0, e.x - x - 1);
    const dy = Math.max(y - e.y, 0, e.y - y - 1);
    return dx * dx + dy * dy <= RADIUS * RADIUS;
  }
  function trailHit(s, enemy) {
    return s.trail.some(cell => touchesCell(enemy, cell, s.width));
  }
  function solid(s, x, y) {
    if (x - RADIUS < 0 || y - RADIUS < 0 || x + RADIUS >= s.width || y + RADIUS >= s.height) return true;
    const e = { x, y };
    for (let py = Math.floor(y - RADIUS); py <= Math.floor(y + RADIUS); py++) {
      for (let px = Math.floor(x - RADIUS); px <= Math.floor(x + RADIUS); px++) {
        const i = index(s, px, py);
        if (s.cells[i] && touchesCell(e, i, s.width)) return true;
      }
    }
    return false;
  }
  function close(s) {
    const old = s.captured;
    for (const cell of s.trail) s.cells[cell] = 1;
    // A multi-source flood retains EVERY enemy component, not just the largest.
    const keep = new Uint8Array(s.cells.length), queue = [];
    for (const e of s.enemies) {
      const cell = index(s, Math.floor(e.x), Math.floor(e.y));
      if (!keep[cell] && !s.cells[cell]) { keep[cell] = 1; queue.push(cell); }
    }
    for (let head = 0; head < queue.length; head++) {
      const cell = queue[head], x = cell % s.width, y = Math.floor(cell / s.width);
      for (const [dx, dy] of Object.values(DIRECTIONS)) {
        if (!inside(s, x + dx, y + dy)) continue;
        const next = index(s, x + dx, y + dy);
        if (!s.cells[next] && !keep[next]) { keep[next] = 1; queue.push(next); }
      }
    }
    let captured = 0;
    for (let y = 1; y < s.height - 1; y++) for (let x = 1; x < s.width - 1; x++) {
      const i = index(s, x, y);
      if (!keep[i]) s.cells[i] = 1;
      if (s.cells[i]) captured++;
    }
    s.captured = captured; s.lastGain = captured - old;
    s.cuts++; s.trail = []; s.armed = false;
    if (s.captured * 100 >= s.target * s.total) s.status = 'won';
    return { type: s.status === 'won' ? 'won' : 'capture', cells: s.lastGain };
  }
  function move(s, direction) {
    if (s.status !== 'playing' || !Object.hasOwn(DIRECTIONS, direction)) return { type: 'blocked' };
    const [dx, dy] = DIRECTIONS[direction], x = s.player.x + dx, y = s.player.y + dy;
    if (!inside(s, x, y)) return { type: 'boundary' };
    const cell = index(s, x, y);
    if (s.trail.includes(cell)) return loseLife(s, 'self');
    if (!s.cells[cell] && !s.trail.length && !s.armed) return { type: 'unarmed' };
    s.player = { x, y };
    if (s.cells[cell]) {
      let result = { type: 'move' };
      if (s.trail.length) result = close(s);
      s.anchor = cell;
      return result;
    }
    s.trail.push(cell);
    if (s.enemies.some(e => trailHit(s, e))) return loseLife(s, 'enemy');
    return { type: 'draw' };
  }
  function advance(s, seconds) {
    if (s.status !== 'playing' || !finite(seconds, 0, 0.25)) return { type: 'idle' };
    // Bounded substeps prevent tunnelling through a one-cell line after a slow frame.
    const count = Math.max(1, Math.ceil(seconds / (1 / 120))), dt = seconds / count;
    const speed = config(s.level).speed;
    for (let step = 0; step < count; step++) {
      s.elapsed += dt;
      for (const e of s.enemies) {
        if (trailHit(s, e)) return loseLife(s, 'enemy');
        e.turnIn -= dt;
        if (e.turnIn <= 0) {
          const angle = Math.atan2(e.vy, e.vx) + (random(s) - 0.5) * 1.4;
          e.vx = Math.cos(angle); e.vy = Math.sin(angle);
          e.turnIn = 1.2 + random(s) * 2.2;
        }
        const nx = e.x + e.vx * speed * dt;
        if (solid(s, nx, e.y)) e.vx *= -1;
        else e.x = nx;
        if (trailHit(s, e)) return loseLife(s, 'enemy');
        const ny = e.y + e.vy * speed * dt;
        if (solid(s, e.x, ny)) e.vy *= -1;
        else e.y = ny;
        if (trailHit(s, e)) return loseLife(s, 'enemy');
      }
    }
    return { type: 'tick' };
  }
  function restart(s) {
    return create({ level: s.level, seed: s.seed, width: s.width, height: s.height });
  }
  function next(s) {
    if (s.status !== 'won' || s.level >= 12) return null;
    return create({ level: s.level + 1, seed: (s.seed + 2654435761) >>> 0,
      lives: Math.min(5, s.lives + 1), width: s.width, height: s.height });
  }
  function validate(s) {
    if (!s || typeof s !== 'object' || s.version !== 1 || !integer(s.level, 1, 12)) return false;
    const w = s.width, h = s.height;
    if (!integer(w, 8, 80) || !integer(h, 8, 80) || s.total !== (w - 2) * (h - 2)) return false;
    if (!Array.isArray(s.cells) || s.cells.length !== w * h || !s.cells.every(v => v === 0 || v === 1)) return false;
    let captured = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) { if (s.cells[y * w + x] !== 1) return false; }
      else captured += s.cells[y * w + x];
    }
    if (s.captured !== captured || s.target !== config(s.level).target || !integer(s.lastGain, 0, captured)) return false;
    if (!['playing', 'hit', 'lost', 'won'].includes(s.status) || !integer(s.lives, 0, 5)) return false;
    if ((s.status === 'lost') !== (s.lives === 0) || (s.status === 'won') !== (captured * 100 >= s.target * s.total)) return false;
    if (!s.player || !inside(s, s.player.x, s.player.y) || !integer(s.anchor, 0, w * h - 1) || !s.cells[s.anchor]) return false;
    if (!Array.isArray(s.trail) || s.trail.length > s.total || new Set(s.trail).size !== s.trail.length) return false;
    let last = s.anchor;
    for (const cell of s.trail) {
      if (!integer(cell, 0, w * h - 1) || s.cells[cell] || !adjacent(last, cell, w)) return false;
      last = cell;
    }
    if (last !== index(s, s.player.x, s.player.y) || typeof s.armed !== 'boolean') return false;
    if (s.trail.length && (!s.armed || s.status !== 'playing')) return false;
    if (s.status !== 'playing' && s.armed) return false;
    if (!integer(s.seed, 1, 4294967295) || !integer(s.rng, 1, 4294967295)) return false;
    if (!finite(s.elapsed, 0, 1e8) || !integer(s.cuts, 0, 1e6) || !integer(s.deaths, 0, 1e6)) return false;
    if (!['', 'self', 'enemy'].includes(s.cause)) return false;
    if (!Array.isArray(s.enemies) || s.enemies.length !== config(s.level).enemyCount) return false;
    for (const e of s.enemies) {
      if (!e || !finite(e.x, 1, w - 1) || !finite(e.y, 1, h - 1) || !finite(e.vx, -1, 1) || !finite(e.vy, -1, 1)) return false;
      if (!finite(Math.hypot(e.vx, e.vy), 0.999, 1.001) || !finite(e.turnIn, 0, 4)) return false;
      if (solid(s, e.x, e.y) || trailHit(s, e)) return false;
    }
    return true;
  }
  function serialize(s) {
    return JSON.stringify(s);
  }
  function restore(raw) {
    try {
      if (typeof raw !== 'string' || raw.length > 200000) return null;
      const s = JSON.parse(raw);
      return validate(s) ? s : null;
    } catch { return null; }
  }
  return Object.freeze({ WIDTH, HEIGHT, RADIUS, DIRECTIONS, TARGETS, config, create, ratio, setArmed,
    move, advance, resume, restart, next, validate, serialize, restore });
});
