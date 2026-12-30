(function (root) {
  'use strict';

  const WIDTH = 900, HEIGHT = 680;
  const PIVOT = Object.freeze({ x: 450, y: 126 });
  const REST = 38, LIMIT = 1.24;
  const ORES = Object.freeze({
    small: { radius: 19, value: 100, speed: 215 },
    medium: { radius: 29, value: 250, speed: 145 },
    large: { radius: 43, value: 500, speed: 84 },
    diamond: { radius: 16, value: 600, speed: 245 },
    rock: { radius: 32, value: 20, speed: 58 },
    pearl: { radius: 24, value: 320, speed: 204 },
    amber: { radius: 26, value: 220, speed: 148 },
    jade: { radius: 30, value: 460, speed: 115 },
    violet: { radius: 25, value: 400, speed: 165 },
    bag: { radius: 23, value: 0, speed: 175 }
  });
  const LEVELS = Object.freeze([
    { target: 650, seconds: 60, rocks: 3, diamonds: 1 },
    { target: 1050, seconds: 60, rocks: 4, diamonds: 1 },
    { target: 1450, seconds: 65, rocks: 5, diamonds: 2 },
    { target: 1800, seconds: 65, rocks: 5, diamonds: 2 },
    { target: 2200, seconds: 70, rocks: 6, diamonds: 3 },
    { target: 2650, seconds: 75, rocks: 6, diamonds: 3 }
  ]);
  function random(seed) {
    let value = seed >>> 0;
    return () => { value += 0x6D2B79F5; let n = value; n = Math.imul(n ^ n >>> 15, n | 1); n ^= n + Math.imul(n ^ n >>> 7, n | 61); return ((n ^ n >>> 14) >>> 0) / 4294967296; };
  }
  function makeItems(level, seed) {
    const rng = random(seed + level * 7919), config = LEVELS[level];
    const kinds = ['medium', 'small', 'large', 'medium', 'large', 'small', 'medium', 'large', 'small', 'bag', ...Array(config.diamonds).fill('diamond'), ...Array(config.rocks).fill('rock')];
    const items = [];
    for (const [id, kind] of kinds.entries()) {
      const spec = ORES[kind];
      let position;
      for (let attempt = 0; attempt < 1000; attempt++) {
        const x = 52 + spec.radius + rng() * (WIDTH - 104 - spec.radius * 2);
        const y = 224 + spec.radius + rng() * (HEIGHT - 250 - spec.radius * 2);
        const angle = Math.atan2(x - PIVOT.x, y - PIVOT.y);
        if (Math.abs(angle) > LIMIT - .06) continue;
        if (items.every(item => Math.hypot(item.x - x, item.y - y) > item.radius + spec.radius + 17)) { position = { x, y }; break; }
      }
      // The roomy field normally places every object; the deterministic grid
      // is a fallback that also guarantees non-overlapping, reachable objects.
      if (!position) {
        for (let y = 235 + spec.radius; y < HEIGHT - spec.radius - 18 && !position; y += 12) {
          for (let x = 40 + spec.radius; x < WIDTH - spec.radius - 40; x += 12) {
            if (Math.abs(Math.atan2(x - PIVOT.x, y - PIVOT.y)) <= LIMIT - .06 && items.every(item => Math.hypot(item.x - x, item.y - y) > item.radius + spec.radius + 10)) { position = { x, y }; break; }
          }
        }
      }
      if (position) items.push({ id, kind, ...spec, ...position, value: kind === 'bag' ? [100, 200, 350][Math.floor(rng() * 3)] : spec.value, rotation: (rng() - .5) * .6, taken: false });
    }
    return items;
  }
  // First contact along the moving hook segment prevents tunnelling, and
  // chooses the closest object instead of depending on the array order.
  function contact(ax, ay, bx, by, item) {
    const dx = bx - ax, dy = by - ay, fx = ax - item.x, fy = ay - item.y;
    const radius = item.radius + 8, a = dx * dx + dy * dy, c = fx * fx + fy * fy - radius * radius;
    if (c <= 0) return 0;
    if (!a) return null;
    const b = 2 * (fx * dx + fy * dy), disc = b * b - 4 * a * c;
    if (disc < 0) return null;
    const fraction = (-b - Math.sqrt(disc)) / (2 * a);
    return fraction >= 0 && fraction <= 1 ? fraction : null;
  }
  // Four depths per map. Upper case marks a moving specimen. A dot is an
  // intentionally open lane. The map fixes the approach to each buried seam.
  const symbols = { s:'small', m:'medium', g:'large', d:'diamond', r:'rock', b:'bag', p:'pearl', a:'amber', j:'jade', v:'violet' };
  const ROUTE = [
    [ 650,48,'boost',1,'..m.s.. .r.g.m. .P...r. g..d..p'],
    [ 950,48,'moving',1,'.s..m.. .P.r.P. ..g..b. m.r.d.g'],
    [1200,49,'pearl',2,'..r.m.. P..g..P .m.r.s. d.g.p.b'],
    [1400,49,'boost',2,'.r.s.r. m..P..m .g...g. p.r.d.P'],
    [1600,50,'moving',2,'.P.r.P. g.m.s.g .r.D.r. b.g.p.m'],
    [1850,52,'clean',1,'.m.r.m. P.r.P.r .g.b.g. d.p.r.d'],
    [1550,43,'amber',2,'.a.s.m. g.r.a.g .A.d.r. p.g.b.m'],
    [1700,43,'moving',2,'.m.A.r. a..g..P .r.R.g. d.a.m.d'],
    [1900,44,'boost',3,'.r.g.a. m.A.r.m .g...d. P.r.g.a'],
    [2100,44,'amber',3,'.A.r.A. g..m..g .r.P.r. a.d.a.d'],
    [2250,45,'clean',1,'.r.a.r. A.g.g.m .D.r.P. g.a.m.d'],
    [2450,46,'moving',3,'.A.R.P. m.r.a.g .g.D.r. d.a.g.A'],
    [1950,50,'jade',2,'.m.j.s. a.r.m.r .j.g.J. d.p.a.g'],
    [2100,50,'boost',3,'.j.r.m. R.g.a.J .d.r.g. j.P.j.b'],
    [2250,51,'moving',2,'.P.j.r. m.r.J.m .g.A.d. j.g.r.d'],
    [2450,52,'jade',3,'.r.j.r. g.J.m.g .a.r.J. d.p.j.a'],
    [2600,52,'boost',4,'.J.r.A. r.g.j.m .g.R.d. d.j.P.g'],
    [2750,54,'clean',1,'.a.R.j. J.m.r.g .d.g.A. j.P.d.j'],
    [2300,47,'pair',1,'.v.s.v. j.r.V.m .A.d.r. g.p.g.v'],
    [2500,47,'moving',3,'.R.V.a. v.m.r.V .j.A.g. d.v.d.P'],
    [2700,48,'pair',1,'.v.r.j. m.A.R.v .g.V.d. j.p.v.d'],
    [2900,49,'boost',4,'.g.J.r. A.r.v.g .V.d.R. j.v.a.d'],
    [3100,50,'clean',1,'.a.R.v. V.j.r.J .g.A.d. d.v.P.g'],
    [3400,52,'pair',2,'.V.r.v. j.A.V.r .d.j.R. v.g.v.D']
  ].map(([target, seconds, task, count, map], i) => ({
    target, seconds, task, count, map:map.replaceAll(' ', ''), layer:Math.floor(i / 6)
  }));
  function position(item, time) {
    if (!item.motion) return item;
    const a = item.phase + time * item.rate;
    return { x:item.cx + item.motion * Math.sin(a), y:item.cy + item.rise * Math.cos(a) };
  }
  function routeItems(level) {
    const config = ROUTE[level], items = [], rng = random(level + 131);
    for (const [i, mark] of [...config.map].entries()) {
      if (mark === '.') continue;
      const moving = mark.toUpperCase() === mark, kind = symbols[mark.toLowerCase()];
      const cx = 102 + i % 7 * 116, cy = 253 + Math.floor(i / 7) * 115;
      const item = { kind, ...ORES[kind], id:items.length, x:cx, y:cy, cx, cy,
        motion:moving ? (config.layer === 2 ? 22 : 42) : 0,
        rise:moving ? [0, 9, 33, 28][config.layer] : 0,
        phase:rng() * 6.28, rate:(1.02 + (level % 6) * .105 + rng() * .3) * (rng() > .5 ? 1 : -1),
        rotation:(rng() - .5) * .48, taken:false };
      if (kind === 'bag') item.value = [100,200,350][Math.floor(rng() * 3)];
      items.push(Object.assign(item, position(item, 0)));
    }
    return items;
  }
  function pouch(game) {
    const { wallet, total, bombs, power, extraTime, tool } = game;
    return { wallet, total, bombs, power, extraTime, tool };
  }
  class Game {
    constructor(seed = Date.now(), mode = 'classic', level = 0) { this.reset(seed, mode, level); }
    reset(seed = Date.now(), mode = this.mode, level = 0) {
      this.mode = mode; this.seed = seed >>> 0; this.level = level; this.wallet = 0; this.total = 0;
      this.bombs = 2; this.power = 0; this.extraTime = false; this.tool = '';
      this.prepare(); this.phase = 'ready';
    }
    get classic() { return this.mode === 'classic'; }
    get practice() { return this.mode === 'practice'; }
    get levels() { return this.classic ? LEVELS : ROUTE; }
    get config() { return this.levels[this.level]; }
    get target() { return this.config.target; }
    prepare() {
      this.items = this.classic ? makeItems(this.level, this.seed) : routeItems(this.level);
      this.score = this.elapsed = 0;
      this.remaining = this.config.seconds + (this.extraTime || this.tool === 'time' ? 10 : 0);
      this.extraTime = false; this.paused = false; this.phase = 'playing';
      this.hook = { mode:'swing', angle:-.5, direction:1, length:REST, cargo:null, boost:0 };
      this.events = []; this.reason = ''; this.shots = [];
      this.checkpoint = { ...pouch(this), seconds:this.remaining };
    }
    get tip() { return { x: PIVOT.x + Math.sin(this.hook.angle) * this.hook.length, y: PIVOT.y + Math.cos(this.hook.angle) * this.hook.length }; }
    get canBomb() { return this.phase === 'playing' && !this.paused && this.hook.mode === 'retract' && !!this.hook.cargo && (this.bombs > 0 || this.practice); }
    get progress() { return this.hook.cargo ? 1 - (this.hook.length - REST) / this.hook.span : 0; }
    get inZone() { return this.progress >= .22 && this.progress <= .68; }
    get canSlip() {
      return !this.classic && this.phase==='playing' && !this.paused &&
        this.hook.mode==='extend' && !this.last.slip;
    }
    slip() {
      if (!this.canSlip) return false;
      this.last.slip=true;
      return true;
    }
    get canBoost() { return !this.classic && !this.last?.slip && this.phase === 'playing' && !this.paused && !!this.hook.cargo && !this.hook.boost; }
    get last() { return this.shots.at(-1); }
    get hits() { return this.shots.filter(s => s.value > 0); }
    get taskProgress() {
      const task = this.config.task;
      if (task === 'clean') return Number(this.shots.length === this.hits.length);
      return this.hits.filter(s => task === 'boost' ? s.boost === 1 : task === 'moving' ? this.items[s.id].motion :
        task === 'pair' ? s.bonus : this.items[s.id].kind === task).length;
    }
    get starTime() { return Math.ceil(this.config.seconds / 3); }
    get clockSeconds() {
      // Do not round 15.96 up to a 16-second star in the HUD or the review.
      const nearGoal = Math.abs(this.remaining - this.starTime) < 1;
      if (!this.classic && (nearGoal || this.phase === 'shop' || this.phase === 'won')) {
        return Math.floor((this.remaining + 1e-8) * 10) / 10;
      }
      return Math.ceil(this.remaining);
    }
    get stars() {
      if (this.classic || this.practice || this.score < this.target) return 0;
      return 1 + Number(this.taskProgress >= this.config.count) + Number(this.remaining + 1e-8 >= this.starTime);
    }
    start() { if (this.phase !== 'ready') return false; this.phase = 'playing'; return true; }
    fire() {
      if (this.phase !== 'playing' || this.paused || this.hook.mode !== 'swing') return false;
      this.shots.push({ at:this.elapsed, angle:this.hook.angle, id:-1, value:0, boost:0 });
      this.hook.mode = 'extend'; this.hook.boost = 0; this.events.push({ type:'fire' }); return true;
    }
    boost() {
      if (!this.canBoost) return false;
      this.last.boost = this.hook.boost = this.inZone ? 1 : -1;
      this.events.push({ type:this.inZone ? 'lift' : 'offbeat', ...this.tip });
      return this.inZone;
    }
    bomb() {
      if (!this.canBomb) return false;
      if (!this.practice) this.bombs--;
      this.last.drop = true;
      this.events.push({ type:'blast', ...this.tip }); this.hook.cargo = null;
      this.checkExhausted(); return true;
    }
    price(kind) {
      if (kind === 'bomb') return 80;
      if (!this.classic) return ({ power:500, time:420, lens:360 })[kind] ?? Infinity;
      return kind === 'power' ? 220 + this.power * 180 : kind === 'time' ? 140 : Infinity;
    }
    canBuy(kind) {
      return this.phase === 'shop' && ['bomb','power','time','lens'].includes(kind) &&
        (kind === 'bomb' ? this.bombs < 9 : this.classic ? (kind === 'power' ? this.power < 3 : !this.extraTime) : !this.tool) &&
        this.wallet >= this.price(kind);
    }
    buy(kind) {
      if (!this.canBuy(kind)) return false;
      this.wallet -= this.price(kind);
      if (kind === 'bomb') this.bombs++;
      else if (!this.classic) this.tool = kind;
      else if (kind === 'power') this.power++;
      else this.extraTime = true;
      return true;
    }
    next() { if (this.phase !== 'shop' || this.level >= this.levels.length - 1) return false; this.level++; this.prepare(); return true; }
    retry() {
      if (this.phase !== 'lost' && !this.practice) return false;
      const checkpoint = { ...this.checkpoint };
      Object.assign(this, checkpoint);
      this.prepare(); this.remaining = checkpoint.seconds; this.checkpoint = checkpoint; return true;
    }
    finish(success, reason = 'time') {
      if (this.phase !== 'playing') return;
      this.phase = success ? (this.level === this.levels.length - 1 || this.practice || this.mode === 'challenge' ? 'won' : 'shop') : 'lost';
      if (success) this.tool = '';
      this.reason = reason; this.events.push({ type: success ? 'win' : 'lose' });
    }
    checkExhausted() {
      if (this.phase === 'playing' && !this.hook.cargo && this.items.every(item => item.taken)) this.finish(this.score >= this.target, 'empty');
    }
    update(seconds) {
      if (this.phase !== 'playing' || this.paused || !Number.isFinite(seconds) || seconds <= 0) return;
      let left = Math.min(seconds, .1);
      while (left > 1e-8 && this.phase === 'playing') { const step = Math.min(left, 1 / 120, this.remaining); this.step(step); left -= step; }
    }
    get speed() {
      const cargo = this.hook.cargo;
      if (!cargo) return 540;
      const deep = this.config.layer === 2 && this.tip.y > 435;
      const rate = cargo.speed * (this.tool === 'power' ? 1.48 : 1 + this.power * .3) *
        (this.hook.boost === 1 ? 2.8 : deep ? .52 : 1);
      // Leave an actionable green interval even on short pulls.
      return this.classic || this.hook.boost ? rate : Math.min(rate, this.hook.span / 1.05);
    }
    get paired() {
      const prev = this.shots.at(-2);
      return this.hook.cargo?.kind === 'violet' && prev?.value > 0 && this.items[prev.id].kind === 'violet';
    }
    collect() {
      const cargo = this.hook.cargo;
      const bonus = this.paired ? 300 : 0, value = cargo.value + bonus;
      Object.assign(this.last, { value, bonus });
      this.score += value; this.total += value; this.wallet += value;
      if (cargo.kind === 'amber' && !this.practice) this.remaining += 4;
      this.events.push({ type:'collect', value, kind:cargo.kind, bonus });
    }
    step(dt) {
      const hook = this.hook;
      this.elapsed += dt;
      for (const item of this.items) {
        if (item.taken || !item.motion) continue;
        item.oldX = item.x; item.oldY = item.y;
        Object.assign(item, position(item, this.elapsed));
      }
      if (hook.mode === 'swing') {
        const rate = this.classic ? .82 + this.level * .035 : (.78 + this.level * .012) * (this.tool === 'lens' ? .72 : 1);
        hook.angle += hook.direction * rate * dt;
        if (hook.angle > LIMIT) { hook.angle = 2 * LIMIT - hook.angle; hook.direction = -1; }
        if (hook.angle < -LIMIT) { hook.angle = -2 * LIMIT - hook.angle; hook.direction = 1; }
      } else if (hook.mode === 'extend') {
        const before = this.tip;
        hook.length += 500 * dt;
        const after = this.tip;
        let first = null, distance = Infinity, second = null, next = Infinity;
        for (const item of this.items) {
          if (item.taken || this.last.skipped === item.id) continue;
          // Translate the previous endpoint into the moving target's new frame.
          const hit = contact(before.x + (item.motion ? item.x - item.oldX : 0),
            before.y + (item.motion ? item.y - item.oldY : 0), after.x, after.y, item);
          if (hit === null) continue;
          if (hit < distance) {
            second = first; next = distance;
            first = item; distance = hit;
          } else if (hit < next) { second = item; next = hit; }
        }
        if (first && this.last.slip && this.last.skipped === undefined) {
          // Ignore this body for the entire sweep, even while a moving ore
          // overlaps the hinge. It remains available to later casts.
          this.last.skipped = first.id;
          this.last.passAt = this.elapsed - dt * (1 - distance);
          first = second; distance = next;
        }
        if (first) {
          hook.length -= 500 * dt * (1 - distance); first.taken = true;
          this.last.span = hook.span = hook.length - REST; hook.cargo = first; this.last.id = first.id;
          hook.mode = 'retract'; this.events.push({ type:'grab', kind:first.kind });
        } else if (after.x < 14 || after.x > WIDTH - 14 || after.y > HEIGHT - 14) hook.mode = 'retract';
      } else {
        hook.length = Math.max(REST, hook.length - this.speed * dt);
        if (hook.length <= REST) {
          if (hook.cargo) this.collect();
          this.last.duration = this.elapsed - this.last.at;
          hook.cargo = null; hook.mode = 'swing';
          if (this.score >= this.target) this.finish(true);
          else this.checkExhausted();
        }
      }
      if (!this.practice) this.remaining = Math.max(0, this.remaining - dt);
      if (this.remaining <= 1e-8) { this.remaining = 0; this.finish(this.score >= this.target); }
    }
    drainEvents() { return this.events.splice(0); }
  }
  const api = { Game, WIDTH, HEIGHT, PIVOT, REST, LIMIT, ORES, LEVELS, ROUTE, makeItems, routeItems, position, contact, pouch };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.GoldMiner = api;
})(typeof window !== 'undefined' ? window : globalThis);
