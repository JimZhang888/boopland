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
    verifyFloor(s, dock, floors.length);
    for (const p of floors) {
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
  function verifyFloor(s, dock, expected) {
    const q = [cell(dock.x,dock.y)], visited = new Set();
    for (const {x,y} of q) {
      const k = y * COLS + x;
      if (!walkable(s,x,y) || visited.has(k)) continue;
      visited.add(k);
      q.push({x:x+1,y},{x:x-1,y},{x,y:y+1},{x,y:y-1});
    }
    if (visited.size !== expected) throw new Error('Disconnected map');
  }

  // Five independent courier buildings. 4 = felt, 5 = express lane, 6 = loose boards.
  function depot(seed, n) {
    const r = {rng: (Math.imul(seed, 0x9e3779b9) >>> 0) || 1};
    const grid = Array.from({length:ROWS}, (_,y)=>Array.from({length:COLS},(_,x)=>+(x===0||y===0||x===24||y===18)));
    const [dx,dy] = [[12,16],[2,9],[12,9],[22,16],[12,2]][n];
    const dock = center({x:dx,y:dy});
    function strip(x,y,w,h,v=1) {
      for(let j=y;j<y+h;j++) for(let i=x;i<x+w;i++) grid[j][i]=v;
    }
    if (n===0) {
      // Sorting shed: raised express aisle with long side stacks.
      strip(12,2,1,12,5);
      for(const y of [4,8,12]) {
        strip(2,y,8,1); strip(15,y,8,1);
        strip(10,y,2,1,4); strip(13,y,2,1,4);
        strip(6,y,1,1,3); strip(18,y,1,1,3);
      }
    } else if (n===1) {
      // Laundry: alternating wet sluices and quiet side passages.
      for(const x of [6,11,16,21]) {
        strip(x,2,1,15);
        strip(x,8,1,3,2); strip(x,x%2?14:3,1,2,4);
        strip(x-2,7,2,5,2);
      }
      strip(4,1,18,1,5); strip(4,17,18,1,5);
    } else if (n===2) {
      // Glass court: four islands and a ring with four load-sensitive crossings.
      for(const x of [4,15]) for(const y of [4,11]) {
        strip(x,y,6,4); strip(x+2,y,2,4,4);
      }
      strip(2,9,8,1,6); strip(15,9,8,1,6);
      strip(12,2,1,5,6); strip(12,12,1,5,6);
      strip(2,2,21,1,5); strip(2,16,21,1,5);
    } else if (n===3) {
      // Mail gallery: offset shelves, shortcuts over the noisy grates.
      for(const y of [4,8,12,15]) {
        const x = y===4 || y===12 ? 1 : 5;
        strip(x,y,19,1); strip(x+8,y,2,1,3);
        strip(x+1,y-1,16,1,5);
      }
      strip(2,5,1,7,4); strip(22,9,1,5,4);
    } else {
      // Tide vault: nested rings, quiet outer loop and risky spokes.
      for(const a of [4,7]) {
        strip(a,a,25-a*2,1); strip(a,18-a,25-a*2,1);
        strip(a,a,1,19-a*2); strip(24-a,a,1,19-a*2);
        for (const x of [a,24-a]) strip(x,9,1,1,a===4?2:4);
        for (const y of [a,18-a]) strip(a===4?11:14,y,2,1,a===4?6:3);
      }
      for(const x of [2,22]) strip(x,2,1,15,5);
      strip(3,16,19,1,4);
    }
    const pool = [];
    let count = 0;
    for(let y=1;y<18;y++) for(let x=1;x<24;x++) {
      if(grid[y][x]!==1) count++;
      const p=center({x,y});
      if(grid[y][x]===0 && distance(p,dock)>175) pool.push(p);
    }
    verifyFloor({grid},dock,count);
    pool.sort((a,b)=>distance(a,dock)-distance(b,dock));
    const items = [], guards = [];
    // Draw from distance bands so no shift consists solely of long hauls.
    for(let id=0;id<10+n;id++) {
      const band=id<2?2:id%3;
      const keys=pool.slice(Math.floor(pool.length*band/3),Math.floor(pool.length*(band+1)/3));
      const p=keys[Math.floor(random(r)*keys.length)];
      const type=id<2 ? [[0,5],[3,0],[2,0],[5,1],[2,5]][n][id] : (id+Math.floor(random(r)*6))%6;
      const {weight,value}=TYPES[type];
      items.push({...p,id,type,weight,value,condition:100,status:'loose',sale:0});
      for(let j=pool.length-1;j>=0;j--) if(distance(pool[j],p)<94) pool.splice(j,1);
    }
    for(let id=0;id<(n>=3?2:1);id++) {
      const p=pool.pop();
      guards.push({...p,id,target:{...p},route:[],timer:0,stunned:0,cooldown:2,alert:0,rethink:0});
    }
    const quota=Math.ceil(items.reduce((a,i)=>a+i.value,0)*(.44+.045*n)/10)*10;
    return {grid,dock,items,guards,partitions:{xs:[],ys:[]},rng:r.rng,quota};
  }
  const gears=['rack','padding','tool','wheels'];
  const dispatchSeed=n=>71305+n*97;
  function dispatch(n, gear='rack', day=0) {
    const seed=day||dispatchSeed(n);
    return create(seed,n,{mode:day?'daily':'job',gear,upgrades:{rack:0,padding:0,tool:0,wheels:0,[gear]:1}});
  }
  function create(seed = 1, night = 0, campaign) {
    seed = (Number(seed) >>> 0) || 1;
    const mode=campaign?.mode || 'classic', gear=campaign?.gear || '';
    const m = mode==='classic'?makeMap(seed,night):depot(seed,night);
    const upgrades = { rack: 0, padding: 0, tool: 0, wheels: 0, ...campaign?.upgrades };
    const rare = mode==='classic' ? m.items.slice().sort((a,b)=>b.value-a.value).slice(0,2) : m.items.slice(0,2);
    rare.forEach(i=>i.rare=true);
    return { mode, gear, order:[], shield:-1, reserve:-1, trips:[], meters:0, bumps:0, safeRoute:false, stops:[], version: VERSION, seed, night, ...m, upgrades, bank: campaign?.bank || 0, history: campaign?.history ? campaign.history.slice() : [],
      player: { ...m.dock, vx: 0, vy: 0 }, cart: { x: m.dock.x + 25, y: m.dock.y, vx: 0, vy: 0, hitCooldown: 0 },
      status: 'ready', cautious: true, elapsed: 0, limit: mode==='classic'?480 + night * 30:210+night*24, delivered: 0, warnings: 0, noise: 0,
      route: [], pulse: 3 + upgrades.tool, pulseCooldown: 0, effect: 0, event: '', eventId: 0, lastPayout: 0, reason: '' };
  }
  function emit(s, name) { s.event = name; s.eventId++; }
  function start(s) { if (s.status === 'ready' || s.status === 'paused') { s.status = 'active'; s.route = []; if(s.stops.length) leg(s); return true; } return false; }
  function pause(s) { if (s.status === 'active') { s.status = 'paused'; s.route = []; return true; } return false; }
  const cargo = s => s.items.filter(i => i.status === 'loaded').sort((a,b)=>s.order.indexOf(a.id)-s.order.indexOf(b.id));
  const weight = s => cargo(s).reduce((n, i) => n + i.weight, Number(s.shield!==-1));
  const capacity = s => 8 + s.upgrades.rack * 3;
  const worth = i => Math.max(0, Math.floor(i.value * i.condition / 100));
  const atDock = s => distance(s.player, s.dock) < 85 && distance(s.cart, s.dock) < 100;
  function nearby(s) { return s.items.filter(i => i.status === 'loose' && distance(i, s.player) < 76 && distance(i, s.cart) < 100).sort((a, b) => distance(a, s.player) - distance(b, s.player))[0] || null; }
  function protect(s,id) {
    if (!['paused','active'].includes(s.status) || s.items[id]?.status!=='loaded') return false;
    if (s.shield===id) s.shield=-1;
    else if (s.shield!==-1 || weight(s)<capacity(s)) s.shield=id;
    else return false;
    return true;
  }
  function interact(s, id) {
    if (s.status !== 'active') return false;
    if (atDock(s) && cargo(s).length) {
      const aboard=cargo(s);
      s.trips.push({ids:aboard.map(i=>i.id),elapsed:Math.round(s.elapsed),meters:Math.round(s.meters)});
      s.shield=-1; s.order=[];
      for (const i of aboard) { i.sale = worth(i); i.status = 'sold'; s.delivered += i.sale; }
      emit(s, 'unloaded'); return true;
    }
    const i = id===undefined ? nearby(s) : s.items[id];
    if (id!==undefined && (!i || i.status!=='loose' || distance(i,s.player)>=76 || distance(i,s.cart)>=100)) return false;
    if (!i) { emit(s, 'nothing'); return false; }
    if (weight(s) + i.weight > capacity(s)) { emit(s, 'full'); return false; }
    s.order.push(i.id); i.status = 'loaded';
    if(s.reserve===id) {s.reserve=-1; protect(s,id);} emit(s, 'loaded'); return true;
  }
  function drop(s) {
    if (s.status !== 'active') return false;
    const i = cargo(s).at(-1);
    if (!i) return false;
    if(s.shield===i.id) s.shield=-1;
    s.order=s.order.filter(id=>id!==i.id);
    i.status = 'loose'; const p = center(cell(s.cart.x, s.cart.y)); i.x = p.x; i.y = p.y; emit(s, 'dropped'); return true;
  }
  function hitCargo(s, speed) {
    if (s.status !== 'active' || s.cart.hitCooldown > 0 || speed <= 70 || !cargo(s).length) return 0;
    const damage = Math.min(MAX_DAMAGE, (speed - 70) * .14) * [1, .68, .42][s.upgrades.padding];
    for (const i of cargo(s)) i.condition = Math.max(0, i.condition - damage * TYPES[i.type].fragile * (s.shield===i.id?.15:1));
    s.bumps++;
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
  // Quiet routing prices noise, slippery turns and moving caretakers. The
  // preview uses current positions. Each new leg gets a fresh path.
  function quietPath(s,from,to,w=weight(s)) {
    const a=cell(from.x,from.y), b=cell(to.x,to.y);
    if(!walkable(s,b.x,b.y)) return [];
    const id=p=>p.y*COLS+p.x, best=new Map([[id(a),0]]), queue=[{p:a,cost:0}];
    while(queue.length) {
      queue.sort((a,b)=>b.cost-a.cost);
      let node=queue.pop();
      const {p,cost}=node;
      if(cost>best.get(id(p))) continue;
      if(id(p)===id(b)) {
        const route=[];
        while(node) {route.push(center(node.p));node=node.prev;}
        return route.reverse();
      }
      for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]) {
        const q={x:p.x+dx,y:p.y+dy};
        if(!walkable(s,q.x,q.y)) continue;
        const floor=s.grid[q.y][q.x];
        const risk=[1,0,3,6,.96,2,w>6?9:1][floor];
        const price=cost+risk+(s.guards.some(g=>!g.stunned && distance(g,center(q))<105)?4:0);
        if(price>=(best.get(id(q))??Infinity)) continue;
        best.set(id(q),price); queue.push({p:q,cost:price,prev:node});
      }
    }
    return [];
  }
  function plan(s,ids,safe,reserve=-1) {
    if(reserve!==-1 && (!ids.includes(reserve)||s.shield!==-1)) return null;
    const route=[], stops=[], seen=new Set();
    let from=s.player, w=weight(s), value=cargo(s).reduce((a,i)=>a+worth(i),0), risk=0;
    for(const id of [...ids,-1]) {
      const to=id===-1?s.dock:s.items[id];
      if(seen.has(id)||!to||(id!==-1&&to.status!=='loose')) return null;
      const leg=(safe?quietPath:path)(s,from,to,w).slice(1);
      for(const p of leg) {
        const c=cell(p.x,p.y), f=s.grid[c.y][c.x];
        if([2,3,5].includes(f)||f===6&&w>6||s.guards.some(g=>!g.stunned&&distance(g,p)<105)) risk++;
      }
      route.push(...leg);
      if(id!==-1) {w+=to.weight+Number(id===reserve);value+=worth(to);}
      seen.add(id); stops.push(id); from=to;
    }
    return {route,stops,w,value,risk};
  }
  function leg(s) {
    const id=s.stops[0],to=id===-1?s.dock:s.items[id];
    if(!to) return;
    s.route=(s.safeRoute?quietPath:path)(s,s.player,to).slice(1);
    if(!s.route.length) s.route=[center(cell(to.x,to.y))];
  }
  function go(s,ids,safe,reserve=-1) {
    const p=plan(s,ids,safe,reserve);
    if(!p || p.w>capacity(s) || s.status!=='active') return false;
    s.reserve=reserve; s.safeRoute=!!safe; s.stops=p.stops; leg(s); return true;
  }
  function setTarget(s, x, y) {
    if (s.status !== 'active' || !Number.isFinite(x) || !Number.isFinite(y)) return false;
    const p = path(s, s.player, { x, y }); if (!p.length) return false;
    s.stops=[]; s.reserve=-1; s.route = p.slice(1); if (!s.route.length) s.route = [center(cell(x, y))]; return true;
  }
  function pulse(s) {
    if (s.status !== 'active' || !s.pulse || s.pulseCooldown > 0) return false;
    s.pulse--; s.pulseCooldown = 24 - s.upgrades.tool * 5; s.effect = 1.1; s.noise = 0;
    for (const g of s.guards) if (distance(g, s.player) < 230 + s.upgrades.tool * 70) { g.stunned = 6 + s.upgrades.tool * 2; g.alert = 0; }
    emit(s, 'pulseUsed'); return true;
  }
  // The same cartridge can send a false rattle instead of silencing the cart.
  // Actual noise and close sightings still override the false trail.
  function lure(s,x,y){
    if(s.status!=='active'||s.pulseCooldown>0||!s.pulse||!Number.isFinite(x)||!Number.isFinite(y))return false;
    const tile=cell(x,y);
    if(!walkable(s,tile.x,tile.y))return false;
    const target=center(tile);
    const guards=s.guards.filter(g=>!g.stunned&&distance(g,target)<=180+s.upgrades.tool*36);
    if(!guards.length)return false;
    for(const g of guards){
      g.target={...target};g.timer=7;g.rethink=0;g.alert=4;
    }
    s.pulse--;s.pulseCooldown=12-s.upgrades.tool*2;
    emit(s,'lured');return true;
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
  function fail(s, reason) { s.stops=[];s.reserve=-1;s.status = 'lost'; s.reason = reason; s.route = []; emit(s, reason); }
  function tick(s, input = {}, dt = 1 / 60) {
    if (s.status !== 'active' || !Number.isFinite(dt) || dt <= 0) return;
    dt = Math.min(dt, .05); s.elapsed += dt;
    s.cart.hitCooldown = Math.max(0, s.cart.hitCooldown - dt); s.pulseCooldown = Math.max(0, s.pulseCooldown - dt); s.effect = Math.max(0, s.effect - dt);
    let mx = clamp(Number(input.x) || 0, -1, 1), my = clamp(Number(input.y) || 0, -1, 1);
    if (mx || my) { s.route = []; s.stops=[]; s.reserve=-1; }
    else if (s.route.length) {
      const p = s.route[0], d = distance(s.player, p);
      if (d < 6) { s.route.shift(); s.player.vx *= .6; s.player.vy *= .6; }
      else { mx = (p.x - s.player.x) / d; my = (p.y - s.player.y) / d; }
    }
    const norm = Math.max(1, Math.hypot(mx, my)); mx /= norm; my /= norm;
    const w = weight(s), slow = s.cautious || input.brake, c = cell(s.player.x, s.player.y), wet = s.grid[c.y][c.x] === 2;
    const tile=s.grid[c.y][c.x];
    const speed = (slow ? 78 : 148) * (tile===5?1.45:tile===4?.84:1) / (1 + w * .027);
    const accel = (wet ? 4+s.upgrades.wheels*4 : 10+s.upgrades.wheels*2) * dt;
    s.player.vx += (mx * speed - s.player.vx) * accel; s.player.vy += (my * speed - s.player.vy) * accel;
    // A taut rope prevents leaving a stuck cart behind. Pulling still releases it.
    if (distance(s.player, s.cart) > 84) {
      const dx = s.player.x - s.cart.x, dy = s.player.y - s.cart.y;
      if (s.player.vx * dx + s.player.vy * dy > 0) { s.player.vx *= .15; s.player.vy *= .15; }
    }
    const old={x:s.player.x,y:s.player.y};
    moveBody(s, s.player, dt, 10, false);
    s.meters+=distance(s.player,old)/TILE;
    const stiffness = (17+s.upgrades.wheels*6) / (1 + w * .1), damping = (slow ? 6.2 : 3.5)+s.upgrades.wheels*.85;
    s.cart.vx += ((s.player.x - s.cart.x) * stiffness - s.cart.vx * damping) * dt;
    s.cart.vy += ((s.player.y - s.cart.y) * stiffness - s.cart.vy * damping) * dt;
    s.cart.vx = clamp(s.cart.vx, -220, 220); s.cart.vy = clamp(s.cart.vy, -220, 220);
    moveBody(s, s.cart, dt, 12, true);
    const velocity = Math.hypot(s.cart.vx, s.cart.vy), floor = s.grid[cell(s.cart.x, s.cart.y).y][cell(s.cart.x, s.cart.y).x];
    // A loaded cart rattles on boards. Only a fast crossing damages the cargo.
    if(floor===6 && w>6 && !slow && velocity>90) hitCargo(s,108);
    const produced = floor===4 ? 0 : velocity < 9 ? 0 : (slow ? 3 + velocity * .09 + w * .5 : 20 + velocity * .13 + w * .9) + (floor===3||floor===6&&w>6?22:floor===5?17:0);
    s.noise += (produced - s.noise) * Math.min(1, dt * 1.7);
    if (!s.route.length && s.stops.length) {
      const id=s.stops[0];
      if(id===-1 && atDock(s)) { s.stops=[]; emit(s,'returnReady'); }
      else if(id!==-1) {
        const item=s.items[id];
        if(item.status!=='loose'||distance(item,s.cart)<96&&distance(item,s.player)<65) {
          if(item.status!=='loose'||interact(s,id)) {s.stops.shift();leg(s);}
          else {s.stops=[];s.reserve=-1;}
        }
      }
    }
    for (const g of s.guards) guardTick(s, g, dt);
    if (s.warnings >= 5) fail(s, 'safetyFail');
    else if (s.elapsed >= s.limit) fail(s, 'timeFail');
    else if (s.delivered + s.items.filter(i => i.status !== 'sold').reduce((n, i) => n + worth(i), 0) < s.quota) fail(s, 'valueFail');
  }
  function results(s) {
    const rare=s.items.filter(i=>i.rare&&i.status==='sold'&&i.condition>=98).length;
    const loss=s.items.reduce((v,i)=>v+i.value-worth(i),0);
    const time=Math.floor(s.limit*.65);
    const goal=[s.warnings===0,loss===0,s.trips.some(t=>t.ids.reduce((a,id)=>a+s.items[id].weight,0)>=7),s.elapsed<=time,s.pulse===3+s.upgrades.tool][s.night];
    const stars=Number(s.delivered>=s.quota)+Number(rare===2)+Number(goal);
    return {rare,loss,time,goal,stars,bonus:rare*20+Number(goal)*25};
  }
  function extract(s) {
    if (s.status !== 'active' || !atDock(s)) { if (s.status === 'active') emit(s, 'returnDock'); return false; }
    if (cargo(s).length) interact(s);
    if (s.delivered < s.quota) { emit(s, 'needQuota'); return false; }
    const result=results(s);
    s.lastPayout = 90 + result.bonus + Math.floor((s.delivered - s.quota) * .35); s.bank += s.lastPayout;
    s.history.push({ night: s.night, delivered: s.delivered, quota: s.quota, elapsed: Math.round(s.elapsed), warnings: s.warnings, stars:result.stars, loss:result.loss, trips:s.trips.length });
    s.stops=[]; s.reserve=-1;
    s.status = s.mode!=='classic'||s.night === 4 ? 'complete' : 'intermission'; s.route = []; emit(s, 'nightDone'); return true;
  }
  const cost = (s, key) => gears.includes(key) && s.upgrades[key] < 2 ? [75, 135][s.upgrades[key]] : null;
  function buy(s, key) {
    const c = cost(s, key); if (s.status !== 'intermission' || c === null || s.bank < c) return false;
    s.bank -= c; s.upgrades[key]++; return true;
  }
  function next(s) { return s.status === 'intermission' ? create(s.seed, s.night + 1, s) : null; }
  function restart(s) {
    if(s.mode!=='classic') return dispatch(s.night,s.gear,s.mode==='daily'?s.seed:0);
    return ['ready', 'active', 'paused', 'lost'].includes(s.status) ? create(s.seed, s.night, { bank: s.bank, upgrades: s.upgrades, history: s.history.slice(0, s.night) }) : null; }
  function serialize(s) {
    return JSON.stringify({ mode:s.mode,gear:s.gear,order:s.order,shield:s.shield,reserve:s.reserve,trips:s.trips,meters:s.meters,bumps:s.bumps,safeRoute:s.safeRoute,stops:s.stops,version: VERSION, seed: s.seed, night: s.night, rng: s.rng, bank: s.bank, upgrades: s.upgrades, history: s.history,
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
      const mode=d.mode??'classic', single=mode!=='classic';
      if(!['classic','job','daily'].includes(mode)|| !int(d.upgrades.wheels??0,0,2)) return null;
      if(single&&(!gears.includes(d.gear)||!gears.every(k=>d.upgrades[k]===Number(k===d.gear))||
          (mode==='job'?d.seed!==dispatchSeed(d.night):!int(d.seed,19700101,99991231)))) return null;
      const statuses = ['ready', 'active', 'paused', 'lost', 'intermission', 'complete'];
      if (!statuses.includes(d.status) || typeof d.cautious !== 'boolean' || !Array.isArray(d.history)) return null;
      const finished = ['intermission', 'complete'].includes(d.status);
      if(d.history.length!==(single?0:d.night)+Number(finished) || (d.status==='complete'&&!single&&d.night!==4) || (d.status==='intermission'&&(single||d.night>=4))) return null;
      if (!d.history.every((h, n) => h && h.night === (single?d.night:n) && int(h.delivered, h.quota, 10000) && int(h.quota, 1, 10000) && int(h.elapsed, 0, 1000) && int(h.warnings, 0, 4))) return null;
      // Only saved progress crosses this boundary. Definitions and runtime fields
      // always come from create(), including item types/values/weights and routes.
      const s = create(d.seed, d.night, {
        mode,gear:single?d.gear:'',bank: d.bank,
        upgrades: { rack: d.upgrades.rack, padding: d.upgrades.padding, tool: d.upgrades.tool,wheels:d.upgrades.wheels??0 },
        history: d.history.map(h => ({ night: h.night, delivered: h.delivered, quota: h.quota, elapsed: h.elapsed, warnings: h.warnings,...(int(h.stars,1,3)&&int(h.loss,0,10000)&&int(h.trips,0,32)?{stars:h.stars,loss:h.loss,trips:h.trips}:{}) }))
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
      const ids=(a,status)=>Array.isArray(a)&&new Set(a).size===a.length&&a.every(id=>int(id,0,s.items.length-1)&&s.items[id].status===status);
      const loaded=cargo(s).map(i=>i.id);
      s.order=d.order??loaded;
      // Old snapshots and partial extensions lack explicit loading order.
      if(Array.isArray(s.order)&&s.order.length===0) s.order=loaded;
      if(!ids(s.order,'loaded')||s.order.length!==loaded.length) return null;
      s.shield=d.shield??-1;
      if(s.shield!==-1&&!loaded.includes(s.shield)) return null;
      s.meters=d.meters??0; s.bumps=d.bumps??0;
      if(!num(s.meters,0,5000)||!int(s.bumps,0,2000)) return null;
      if(d.trips!==undefined) {
        if(!Array.isArray(d.trips)||d.trips.length>s.items.length||!d.trips.every(t=>t&&ids(t.ids,'sold')&&t.ids.length&&int(t.elapsed,0,Math.round(d.elapsed))&&int(t.meters,0,Math.round(s.meters))))return null;
        if(!ids(d.trips.flatMap(t=>t.ids),'sold'))return null;
        s.trips=d.trips.map(({ids,elapsed,meters})=>({ids,elapsed,meters}));
      }
      s.safeRoute=d.safeRoute===true;
      if(['active','paused'].includes(d.status)&&Array.isArray(d.stops)&&d.stops.at(-1)===-1&&ids(d.stops.slice(0,-1),'loose')) s.stops=d.stops;
      if(s.shield===-1 && s.stops.includes(d.reserve) && d.reserve!==-1) s.reserve=d.reserve;
      if(s.stops.length&&plan(s,s.stops.slice(0,-1),s.safeRoute,s.reserve).w>capacity(s)) {s.stops=[];s.reserve=-1;}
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
  return { gears,dispatch,plan,go,lure,protect,results,quietPath,TILE, COLS, ROWS, VERSION, MAX_DAMAGE, TYPES, create, start, pause, tick, path, walkable, cell, center, free, distance, cargo, weight, capacity, worth, atDock, nearby, interact, drop, hitCargo, setTarget, pulse, extract, cost, buy, next, restart, serialize, restore };
});
