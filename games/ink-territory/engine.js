/* Pure deterministic game rules. CommonJS in Node, InkTerritory in a browser. */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.InkTerritory = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const WIDTH = 48, HEIGHT = 40, RADIUS = 0.28;
  const DIRECTIONS = Object.freeze({ up: [0, -1], right: [1, 0], down: [0, 1], left: [-1, 0] });
  const TARGETS = Object.freeze([70, 70, 72, 72, 74, 74, 76, 76, 78, 78, 80, 80, 72, 74, 75, 76, 78, 80, 74, 76, 78, 78, 80, 80, 76, 78, 79, 80, 80, 80]);
  const integer = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
  const finite = (v, lo, hi) => Number.isFinite(v) && v >= lo && v <= hi;
  const index = (s, x, y) => y * s.width + x;
  const inside = (s, x, y) => integer(x, 0, s.width - 1) && integer(y, 0, s.height - 1);
  const adjacent = (a, b, w) => Math.abs(a % w - b % w) + Math.abs(Math.floor(a / w) - Math.floor(b / w)) === 1;

  function config(level) {
    if (!integer(level, 1, TARGETS.length)) throw new RangeError('level');
    if (level > 12) {
      const act = Math.floor((level - 13) / 6), page = (level - 13) % 6;
      return { level, target: TARGETS[level - 1], enemyCount: 4 + Math.floor(page / 2) + (act === 2 ? 1 : 0), speed: 5.2 + act * .6 + page * .32 };
    }
    return { level, target: TARGETS[level - 1], enemyCount: 3 + Math.floor((level - 1) / 3), speed: 4.6 + (level - 1) * 0.27 };
  }
  // Each row describes the flower centres, tape, green ledges, wet and wax paper.
  // Rectangles use x,y,width,height. Masks are rebuilt from this book on load.
  const BOOK = [
    [[13,35,38,11]],
    [[9,28,34,32], [18,15,12,3]],
    [[6,15,39,29], [12,6,3,13,32,21,3,12]],
    [[12,20,37,34], [], [1,19,9,2,36,19,11,2]],
    [[6,30,25,8,40,23], [20,14,8,3], [23,26,3,13]],
    [[12,10,34,10,23,25], [14,20,5,4,29,20,5,4], [1,20,8,2,40,20,7,2]],
    [[8,17,35,31], [], [], [3,12,42,10]],
    [[12,29,38,9], [18,16,12,3], [], [6,3,10,34,32,3,10,34]],
    [[11,9,37,9,24,30], [16,13,3,14,29,13,3,14], [22,1,4,11], [20,16,8,21]],
    [[7,20,29,11,36,30], [12,9,4,22], [31,1,2,13,31,25,2,14], [17,15,26,9]],
    [[5,9,24,20,42,30], [7,13,14,3,27,24,14,3], [1,25,12,2,35,13,12,2], [16,17,17,6]],
    [[8,31,39,31,24,6], [14,10,20,3,14,27,20,3], [1,19,14,2,33,19,14,2], [16,14,16,12]],
    [[9,9,39,30], [18,18,12,4], [], [], [3,14,12,12,33,14,12,12]],
    [[10,19,36,20], [8,11,12,2,28,27,12,2], [23,1,2,12,23,27,2,12], [], [5,16,38,8]],
    [[7,7,40,8,24,32], [12,7,4,18,32,7,4,18], [1,29,12,2,35,29,12,2], [], [18,4,12,20]],
    [[22,8,38,19,10,30], [10,12,18,3,20,24,18,3], [1,18,15,3], [], [32,4,12,11,4,24,12,12]],
    [[7,20,24,19,41,20], [12,8,3,23,33,8,3,23], [22,1,4,13,22,26,4,13], [], [17,16,14,8]],
    [[13,11,34,12,23,30], [5,17,15,3,28,17,15,3], [23,1,2,10,11,25,2,14,35,25,2,14], [], [16,22,16,12]],
    [[11,9,36,31], [21,10,6,20], [], [3,4,15,32], [30,4,15,32]],
    [[7,29,24,11,41,29], [12,16,10,3,26,16,10,3], [23,25,2,14], [4,22,40,10], [4,5,40,8]],
    [[7,7,40,7,24,21], [11,11,4,18,33,11,4,18], [1,19,7,2,40,19,7,2], [17,16,14,9], [4,27,5,9,39,27,5,9]],
    [[9,20,38,20,24,32], [15,7,18,3,15,29,18,3], [18,15,12,2,18,23,12,2], [4,12,10,16], [34,12,10,16]],
    [[5,10,19,31,29,8,41,29], [9,5,3,20,36,15,3,20], [23,1,2,15,23,24,2,15], [14,14,8,20,26,6,8,20], [3,28,11,9,34,3,11,9]],
    [[9,19,24,19,38,19], [14,11,3,18,31,11,3,18], [1,13,9,2,38,13,9,2,22,26,4,13], [3,16,9,10,36,16,9,10], [19,8,10,15]],
    [[7,31,23,10,40,31], [6,20,8,3,34,20,8,3], [16,9,3,22,29,9,3,22], [20,4,8,32], [3,6,11,9,34,6,11,9]],
    [[8,8,40,30,24,19], [12,11,14,3,22,26,14,3], [1,20,9,2,38,18,9,2], [5,24,13,10,30,5,13,10], [13,16,22,8]],
    [[5,20,42,20,24,7,24,32], [8,10,9,3,31,10,9,3,8,27,9,3,31,27,9,3], [18,19,12,2], [3,14,12,12,33,14,12,12], [19,4,10,10,19,26,10,10]],
    [[7,10,39,10,23,28], [11,6,3,20,34,6,3,20,18,19,12,2], [1,31,16,2,31,31,16,2], [16,5,16,12], [4,17,5,11,39,17,5,11]],
    [[8,19,24,19,39,19,24,33], [12,8,4,23,32,8,4,23], [1,10,8,2,39,28,8,2,21,12,6,2,21,25,6,2], [4,13,6,14,38,13,6,14], [18,16,12,7]],
    [[9,8,38,8,9,31,38,31,24,20], [12,11,9,3,27,11,9,3,12,26,9,3,27,26,9,3], [1,19,14,2,33,19,14,2,23,1,2,9,23,30,2,9], [4,5,6,12,38,23,6,12], [4,23,6,12,38,5,6,12,18,16,12,8]]
  ];
  // Compose a daily sheet independently of the blot RNG. Additional strips
  // have a clear approach on every open side. The green one touches a safe
  // border, while the striped island makes a direct line bend around it.
  function dailyPage(level,seed) {
    const rng={rng:seed}, roll=n=>Math.floor(random(rng)*n);
    const flipX=roll(2), flipY=roll(2);
    const source=BOOK[level-1], rectangles=[[],[],[],[],[]];
    for(let type=1;type<=4;type++) {
      const input=source[type] || [];
      for(let i=0;i<input.length;i+=4) {
        let [x,y,w,h]=input.slice(i,i+4);
        if(flipX) x=WIDTH-x-w;
        if(flipY) y=HEIGHT-y-h;
        rectangles[type].push({x,y,w,h});
      }
    }
    const fits=(box,pad)=>{
      const {x,y,w,h}=box;
      return !rectangles[1].concat(rectangles[2]).some(r=>
        r.x<x+w+pad && r.x+r.w>x-pad && r.y<y+h+pad && r.y+r.h>y-pad);
    };
    for(const type of [2,1]) for(let trial=0;trial<96;trial++) {
      const side=roll(4), span=(type===2?6:4)+roll(6);
      const w=side<2?span:2, h=side<2?2:span;
      let x=3+roll(WIDTH-w-5), y=3+roll(HEIGHT-h-5);
      if(type===2) {
        if(side<2) x=side===0?1:WIDTH-w-1;
        else y=side===2?1:HEIGHT-h-1;
      }
      if(y+h>34 && x<28 && x+w>20) continue;
      const box={x,y,w,h};
      if(!fits(box,2)) continue;
      rectangles[type].push(box);
      break;
    }
    // Relocate each flower independently, keeping its original region and
    // count. Rejection sampling is bounded even on the densest page.
    const buds=[];
    for(let i=0;i<source[0].length;i+=2) {
      const cx=flipX?WIDTH-1-source[0][i]:source[0][i];
      const cy=flipY?HEIGHT-1-source[0][i+1]:source[0][i+1];
      for(let attempt=0;attempt<WIDTH*HEIGHT+40;attempt++) {
        const x=attempt<40 ? cx+roll(9)-4 : (attempt-40)%WIDTH;
        const y=attempt<40 ? cy+roll(9)-4 : Math.floor((attempt-40)/WIDTH);
        if(x<3 || y<3 || x>=WIDTH-3 || y>=HEIGHT-3 || !fits({x,y,w:1,h:1},1)) continue;
        if(buds.some(p=>Math.hypot(p.x-x,p.y-y)<6)) continue;
        buds.push({x,y});break;
      }
    }
    return [buds.flatMap(p=>[p.x,p.y]),...rectangles.slice(1).map(list=>list.flatMap(r=>[r.x,r.y,r.w,r.h]))];
  }
  const cache = new Map(), dailyCache = new WeakMap();
  function layout(s) {
    const key = s.width === WIDTH && s.height === HEIGHT && !s.legacy ? s.level : 0;
    const daily=key && s.dailyMap===1;
    if(daily && dailyCache.has(s)) return dailyCache.get(s);
    if(!daily && cache.has(key)) return cache.get(key);
    const [flowers = [], tape = [], ledges = [], wet = [], wax = []] = daily ? dailyPage(key,s.seed) : BOOK[key-1] || [];
    const mask = new Uint8Array(WIDTH * HEIGHT), zones = [], buds = [];
    for (const [type, list] of [[3,wet],[4,wax],[1,tape],[2,ledges]]) {
      for (let i = 0; i < list.length; i += 4) {
        const [x,y,w,h] = list.slice(i,i+4);
        zones.push({ type,x,y,w,h });
        for (let j=y;j<y+h;j++) mask.fill(type, j*WIDTH+x, j*WIDTH+x+w);
      }
    }
    for (let i=0;i<flowers.length;i+=2) buds.push(flowers[i]+flowers[i+1]*WIDTH);
    const data = { zones, buds, mask };
    if(daily) dailyCache.set(s,data);
    else cache.set(key,data);
    return data;
  }
  function daily(date) {
    let seed = 2166136261;
    for (const c of date) seed = Math.imul(seed ^ c.charCodeAt(0), 16777619) >>> 0;
    return { seed: seed || 1, level: 7 + (seed % 24), dailyMap:1 };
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
      version: 2, legacy: false, chain: 0, peak: 0, frost: 0, bonus: 0, width, height, level, seed, rng: seed, target: c.target,
      cells: Array(width * height).fill(0), total: (width - 2) * (height - 2),
      player: { x: Math.floor(width / 2), y: height - 1 }, anchor: 0,
      trail: [], armed: false, lives: integer(options.lives, 1, 5) ? options.lives : 4,
      status: 'playing', elapsed: 0, cuts: 0, deaths: 0, captured: 0,
      lastGain: 0, cause: '', enemies: []
    };
    // An absent marker preserves every pre-existing save and replay.
    if(options.dailyMap===1 && width===WIDTH && height===HEIGHT && level===7+seed%24) s.dailyMap=1;
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      if (x === 0 || y === 0 || x === width - 1 || y === height - 1) s.cells[index(s, x, y)] = 1;
    }
    s.anchor = index(s, s.player.x, s.player.y);
    const {mask,buds} = layout(s);
    for (let i=0;i<s.cells.length;i++) {
      if (mask[i] === 1 || mask[i] === 2) { s.cells[i] = 1; s.total--; }
    }
    // Spread the initial blots over the paper, away from the starting pencil.
    for (let i = 0; i < c.enemyCount; i++) {
      const angle = random(s) * Math.PI * 2;
      const blot = {
        x: 2 + ((i + 0.3 + random(s) * 0.4) / c.enemyCount) * (width - 4),
        y: 2 + (0.16 + random(s) * 0.57) * (height - 4),
        vx: Math.cos(angle), vy: Math.sin(angle), turnIn: 1.2 + random(s) * 2
      };
      if (width === WIDTH && height === HEIGHT) {
        const legal = () => {
          const x = Math.floor(blot.x), y = Math.floor(blot.y);
          if (y > 27 || solid(s,blot.x,blot.y)) return false;
          for (let a=-1;a<=1;a++) for (let b=-1;b<=1;b++) if (s.cells[(y+a)*width+x+b]) return false;
          return buds.every(i => Math.hypot(i%width+.5-blot.x, Math.floor(i/width)+.5-blot.y)>2)
            && s.enemies.every(e => Math.hypot(e.x-blot.x,e.y-blot.y)>4);
        };
        for (let tries=0;!legal();tries++) {
          blot.x = 3.5 + (tries < 64 ? Math.floor(random(s)*41) : tries%41);
          blot.y = 3.5 + (tries < 64 ? Math.floor(random(s)*24) : Math.floor(tries/41)%24);
          if (tries > 1100) throw new RangeError('spawn');
        }
      }
      s.enemies.push(blot);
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
    s.chain = 0; s.frost = 0;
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
  const flowers = s => layout(s).buds.reduce((n,i) => n + s.cells[i],0);
  const points = s => Math.max(0, s.captured + s.bonus + flowers(s)*250 - s.deaths*100);
  const stars = s => s.status === 'won' ? 1 + Number(flowers(s) === layout(s).buds.length && flowers(s)>0) + Number(s.peak >= 3) : 0;
  function chill(s) {
    if (!s.chain || s.status !== 'playing') return false;
    s.frost = Math.min(12, s.frost + 2 + s.chain);
    s.chain = 0;
    return true;
  }
  function close(s) {
    const before = flowers(s), mask = layout(s).mask;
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
      if (s.cells[i] && mask[i] !== 1 && mask[i] !== 2) captured++;
    }
    s.captured = captured; s.lastGain = captured - old;
    s.chain = s.lastGain * 100 >= s.total * 3 ? Math.min(4, s.chain + 1) : 0;
    s.peak = Math.max(s.peak, s.chain);
    s.bonus += Math.floor(s.lastGain * Math.max(0, s.chain-1) / 2);
    const blooms = flowers(s) - before;
    s.frost = Math.min(12,s.frost + 4*blooms);
    s.cuts++; s.trail = []; s.armed = false;
    if (s.captured * 100 >= s.target * s.total) s.status = 'won';
    return { type: s.status === 'won' ? 'won' : 'capture', cells: s.lastGain, blooms };
  }
  function move(s, direction) {
    if (s.status !== 'playing' || !Object.hasOwn(DIRECTIONS, direction)) return { type: 'blocked' };
    const [dx, dy] = DIRECTIONS[direction], x = s.player.x + dx, y = s.player.y + dy;
    if (!inside(s, x, y)) return { type: 'boundary' };
    const cell = index(s, x, y);
    if (layout(s).mask[cell] === 1) return { type: 'tape' };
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
    const base = config(s.level).speed, mask = layout(s).mask;
    for (let step = 0; step < count; step++) {
      s.elapsed += dt;
      if (s.frost > 0) { s.frost = Math.max(0,s.frost-dt); continue; }
      for (const e of s.enemies) {
        const paper = mask[index(s,Math.floor(e.x),Math.floor(e.y))];
        const speed = base * (paper === 3 ? .42 : paper === 4 ? 1.38 : 1);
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
    return create({ level: s.level, seed: s.seed, width: s.width, height: s.height, dailyMap:s.dailyMap });
  }
  function next(s) {
    if (s.status !== 'won' || s.level >= TARGETS.length) return null;
    return create({ level: s.level + 1, seed: (s.seed + 2654435761) >>> 0,
      lives: Math.min(5, s.lives + 1), width: s.width, height: s.height });
  }
  function validate(s) {
    if (!s || typeof s !== 'object' || s.version !== 2 || !integer(s.level, 1, TARGETS.length)) return false;
    const w = s.width, h = s.height;
    if (!integer(w, 8, 80) || !integer(h, 8, 80)) return false;
    if (s.dailyMap!==undefined && (s.dailyMap!==1 || s.legacy || w!==WIDTH || h!==HEIGHT ||
      !integer(s.seed,1,4294967295) || s.level!==7+s.seed%24)) return false;
    if (typeof s.legacy !== 'boolean' || (s.legacy && s.level>12) || !integer(s.chain,0,4) || !integer(s.peak,s.chain,4)
      || !finite(s.frost,0,12) || !integer(s.bonus,0,w*h*2)) return false;
    const mask = layout(s).mask;
    let total = (w-2)*(h-2);
    if (!Array.isArray(s.cells) || s.cells.length !== w * h || !s.cells.every(v => v === 0 || v === 1)) return false;
    let captured = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) { if (s.cells[y * w + x] !== 1) return false; }
      else if (mask[y*w+x] === 1 || mask[y*w+x] === 2) {
        if (!s.cells[y*w+x]) return false;
        total--;
      } else captured += s.cells[y * w + x];
    }
    if (s.total !== total || mask[s.anchor] === 1 || s.captured !== captured || s.target !== config(s.level).target || !integer(s.lastGain, 0, captured)) return false;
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
    if (Boolean(s.cause) !== (s.status === 'hit' || s.status === 'lost')) return false;
    if (s.captured === 0 ? s.cuts !== 0 || s.lastGain !== 0 : s.cuts < 1 || s.cuts > s.captured) return false;
    if (s.chain > s.cuts || s.peak > s.cuts) return false;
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
      if (s?.version === 1 && s.level <= 12) Object.assign(s, {version:2,legacy:true,chain:0,peak:0,frost:0,bonus:0});
      return validate(s) ? s : null;
    } catch { return null; }
  }
  return Object.freeze({ WIDTH, HEIGHT, RADIUS, DIRECTIONS, TARGETS, config, create, ratio, setArmed,
    layout, daily, chill, flowers, points, stars, move, advance, resume, restart, next, validate, serialize, restore });
});
