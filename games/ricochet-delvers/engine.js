/* Ricochet Keep — deterministic, dependency-free simulation. */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.RicochetEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const VERSION = 1, HZ = 120, STEP = 1 / HZ, WIDTH = 600, HEIGHT = 480;
  const BASE_TYPES = ['ember', 'frost', 'thorn', 'spark', 'sap', 'tide', 'echo', 'bloom'];
  const RECIPES = [
    { a: 'ember', b: 'frost', out: 'mist' },
    { a: 'frost', b: 'spark', out: 'tempest' },
    { a: 'ember', b: 'sap', out: 'wildfire' },
    { a: 'thorn', b: 'bloom', out: 'briar' },
    { a: 'tide', b: 'echo', out: 'maelstrom' },
    { a: 'thorn', b: 'spark', out: 'voltaic' }
  ];
  const TYPES = {
    ember: { color: '#bc8067', glyph: '✦', blast: true },
    frost: { color: '#83a4b4', glyph: '❄', freeze: true },
    thorn: { color: '#819670', glyph: '➶', pierce: true },
    spark: { color: '#c1a458', glyph: 'ϟ', chain: true },
    sap: { color: '#9d9e60', glyph: '●', poison: true },
    tide: { color: '#669b9e', glyph: '≈', push: true },
    echo: { color: '#a191b0', glyph: '◇', split: true },
    bloom: { color: '#be8d9c', glyph: '✿', heal: true },
    mist: { color: '#b2968a', glyph: '✺', blast: true, freeze: true },
    tempest: { color: '#8198b1', glyph: 'ϟ', freeze: true, chain: true },
    wildfire: { color: '#ab8b59', glyph: '✹', blast: true, poison: true },
    briar: { color: '#9c9f81', glyph: '❧', pierce: true, heal: true },
    maelstrom: { color: '#7d9ba5', glyph: '◎', push: true, split: true },
    voltaic: { color: '#b3a46d', glyph: '↯', pierce: true, chain: true }
  };
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const finite = n => typeof n === 'number' && Number.isFinite(n);
  const isType = value => typeof value === 'string' && Object.prototype.hasOwnProperty.call(TYPES, value);
  const integer = (n, a, b) => Number.isInteger(n) && n >= a && n <= b;
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  function random(s) {
    let x = s.rng | 0; x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
    s.rng = x >>> 0; return s.rng / 4294967296;
  }
  function createGame(seed = 726031) {
    return {
      version: VERSION, seed: (seed >>> 0) || 1, rng: (seed >>> 0) || 1,
      phase: 'ready', paused: false, tick: 0, remainder: 0, wave: 1, waveTick: 0,
      castle: 180, maxCastle: 180, hero: { x: 300, y: 433, invulnerable: 0 },
      aim: { x: 300, y: 80 }, autoFire: true, shotClock: 0, pulseClock: 0,
      inventory: [{ type: 'ember', mass: 1 }, { type: 'frost', mass: 1 }, { type: 'thorn', mass: 1 }],
      equipped: ['ember', 'frost', 'thorn'], cycle: 0,
      base: { tower: 0, garden: 0, workshop: 0 },
      enemies: [], balls: [], bolts: [], effects: [], nextId: 1,
      spawned: 0, quota: 0, spawnClock: 0, bossSpawned: false, bossKilled: false,
      offers: [], stats: { kills: 0, shots: 0, bounces: 0, damage: 0, bosses: 0, fusions: 0, evolved: 0, breaches: 0, waves: 0 },
      lastReward: null, day:0, route:0, assist:false, buffer:0, marks:0, startFront:0, startPulses:0, journal:logbook()
    };
  }
  const chapter = s => s.day ? s.wave - 1 : Math.floor((s.wave - 1) / 5) % 4;
  const bossWave = s => !!s.day || s.wave % 5 === 0;
  const quota = s => s.day ? 11 + 3*s.wave : Math.min(117,45 + s.wave*3 + chapter(s)*4);
  const combos = [
    ['tower','garden','roots'], ['tower','workshop','twins'], ['garden','workshop','dew']
  ];
  const links = base => combos.filter(([a,b]) => base[a] && base[b]).map(pair => pair[2]);
  function logbook() {
    return { hits:0, banks:0, best:0, marks:0, pulses:0, passes:0, front:0, ink:0, direct:0, score:0, rows:[] };
  }
  function createDaily(day) {
    const s = createGame(Math.imul(day,2654435761));
    s.day = day;
    giveOrb(s,BASE_TYPES[3+s.seed%5],2);
    return s;
  }
  function endless(s) {
    if (s.phase!=='victory' || s.day) return false;
    s.wave++; s.phase='forge'; s.route=0;
    return true;
  }
  function setRoute(s,route) {
    if (s.phase!=='forge' || !integer(route,0,1)) return false;
    s.route=route; return true;
  }
  // Rotating pairs stay in the gaps between lanes. Restoring a wave needs no separate geometry.
  function terrain(s, route=s.route) {
    if (s.wave===1 && !s.day) return 'court';
    return ['bell','ice','gate'][(s.seed%3+s.wave+route)%3];
  }
  function pins(s,route=s.route) {
    const kind=terrain(s,route);
    if (kind==='court') return [];
    const n=(s.seed+s.wave)%3, x=91+n*83, y=176+n*42;
    return [{kind,x,y},{kind,x:600-x,y:434-y}];
  }
  function challenge(s) {
    return s.route ? s.journal.front===s.startFront && s.journal.pulses===s.startPulses : s.marks>=3;
  }
  function report(s,clear) {
    const j=s.journal;
    const passed=clear && terrain(s)!=='court' && challenge(s);
    let prize='';
    if (passed) {
      j.passes++; j.score+=s.route?400:200;
      if (s.route && totalEssence(s)<32) {
        prize=s.inventory.filter(o=>s.equipped.includes(o.type)).sort((a,b)=>a.mass-b.mass)[0].type;
        giveOrb(s,prize);
      } else s.castle=Math.min(s.maxCastle,s.castle+15);
    }
    if(clear) j.score+=500;
    j.rows.push({wave:s.wave,side:s.route,kind:terrain(s),passed,prize,hp:Math.ceil(s.castle),score:j.score,
      ticks:s.waveTick,orbs:[...s.equipped],clear});
    if(j.rows.length>20) j.rows.shift();
  }
  function hurt(s,kind,n,x,y) {
    s.journal[kind]+=n; s.castle-=n;
    effect(s,'loss',x,y,n,'#aa4325');
  }
  function guide(s) {
    let best=-Infinity, foe;
    for(const e of s.enemies) {
      const urgency=e.y+e.speed*4+(e.kind==='archer'?38:0);
      if(urgency>best){best=urgency;foe=e;}
    }
    if(!foe) return;
    const time=distance(s.hero,foe)/435;
    s.aim.x=foe.x;
    s.aim.y=Math.min(s.hero.y-30,foe.y+foe.speed*Math.max(0,time-foe.freeze/HZ));
  }
  const level = orb => Math.min(3, orb.mass);
  const totalEssence = s => s.inventory.reduce((n, orb) => n + orb.mass, 0);
  function startWave(s) {
    if (!['ready', 'forge'].includes(s.phase)) return false;
    if (!s.equipped.length) return false;
    s.phase = 'battle'; s.paused = false; s.waveTick = 0;
    s.spawned = 0; s.quota = quota(s);
    s.buffer=0; s.startFront=s.journal.front; s.startPulses=s.journal.pulses; s.marks=0;
    s.spawnClock = 1; s.bossSpawned = false; s.bossKilled = false;
    s.enemies = []; s.balls = []; s.bolts = []; s.effects = [];
    s.shotClock = 0; s.pulseClock = Math.min(s.pulseClock, 240);
    delete s.hero.paddle;
    s.hero.x = 300; s.hero.y = 433; s.hero.invulnerable = 120;
    s.remainder = 0; s.offers = []; return true;
  }
  function equip(s, type) {
    if (!['ready', 'forge'].includes(s.phase) || !s.inventory.some(o => o.type === type)) return false;
    if (s.equipped.includes(type)) {
      if (s.equipped.length === 1) return false;
      s.equipped = s.equipped.filter(t => t !== type);
    } else {
      if (s.equipped.length >= 4) return false;
      s.equipped.push(type);
    }
    s.cycle %= s.equipped.length; return true;
  }
  function giveOrb(s, type, mass = 1) {
    const old = s.inventory.find(o => o.type === type);
    if (old) { const was = level(old); old.mass += mass; if (was < 3 && level(old) === 3) s.stats.evolved++; }
    else { s.inventory.push({ type, mass }); if (mass >= 3) s.stats.evolved++; }
    if (!s.equipped.includes(type) && s.equipped.length < 4) s.equipped.push(type);
  }
  function fuse(s, index) {
    if (s.phase !== 'forge' || !integer(index, 0, RECIPES.length - 1)) return false;
    const r = RECIPES[index], a = s.inventory.find(o => o.type === r.a), b = s.inventory.find(o => o.type === r.b);
    if (!a || !b) return false;
    const mass = a.mass + b.mass, active = s.equipped.includes(r.a) || s.equipped.includes(r.b);
    s.inventory = s.inventory.filter(o => o !== a && o !== b);
    s.equipped = s.equipped.filter(t => t !== r.a && t !== r.b);
    const wasActive = s.equipped.includes(r.out);
    giveOrb(s, r.out, mass);
    if (!active && !wasActive && s.equipped.length > 1) s.equipped = s.equipped.filter(t => t !== r.out);
    if (!s.equipped.length) s.equipped.push(r.out);
    s.cycle %= s.equipped.length; s.stats.fusions++; return true;
  }
  function offerRewards(s) {
    const types = BASE_TYPES.slice();
    for (let i = types.length - 1; i > 0; i--) { const j = Math.floor(random(s) * (i + 1)); [types[i], types[j]] = [types[j], types[i]]; }
    // Two guaranteed orb choices; an owned orb can evolve without depending on drops.
    const owned = s.inventory[Math.floor(random(s) * s.inventory.length)].type;
    s.offers = [{ kind: 'orb', type: types[0] }, { kind: 'orb', type: owned }, { kind: 'repair', amount: 45 }];
    if (types[0] === owned) s.offers[0].type = types[1];
  }
  function chooseReward(s, index) {
    if (s.phase !== 'reward' || !integer(index, 0, s.offers.length - 1)) return false;
    const offer = s.offers[index];
    if (offer.kind === 'orb') giveOrb(s, offer.type);
    else s.castle = Math.min(s.maxCastle, s.castle + offer.amount);
    s.lastReward = { ...offer }; s.offers = [];
    s.phase = bossWave(s) && s.wave<20 ? 'base' : 'forge';
    if (s.phase === 'forge') s.wave++; return true;
  }
  function chooseBase(s, kind) {
    if (s.phase !== 'base' || !['tower', 'garden', 'workshop'].includes(kind)) return false;
    s.base[kind]++;
    if (kind === 'garden') { s.maxCastle += 35; s.castle = Math.min(s.maxCastle, s.castle + 80); }
    else s.castle = Math.min(s.maxCastle, s.castle + 35);
    s.wave++; s.phase = 'forge'; return true;
  }
  function pause(s, value = !s.paused) { s.paused = !!value; }
  function makeEnemy(s, boss = false, options = {}) {
    const c = chapter(s), roll = random(s);
    const kind = boss ? 'boss' : roll < .18 ? 'runner' : roll < .36 ? 'guard' : roll < .53 && s.wave > 2 ? 'archer' : 'grub';
    const pressure=Math.min(3.5,1+Math.max(0,s.wave-20)*.035);
    const hp = boss ? (s.day ? 115+c*90 : s.wave>20 ? 1600*pressure : 510 + c * 430) : (s.day ? 19+c*5 : (21 + Math.min(20,s.wave) * 1.9 + c * 5)*pressure) * (kind === 'guard' ? 1.85 : kind === 'runner' ? .72 : 1);
    const e = {
      id: s.nextId++, kind, x: boss ? 300 : 49 + (s.spawned % 7) * 83 + (random(s) - .5) * 18,
      y: boss ? 58 : 24, radius: boss ? 34 + c * 2 : kind === 'guard' ? 16 : 12,
      hp, maxHp: hp, speed: boss ? 3.2 : (10.4 + c * 1.7 + (s.wave % 5) * .45) * (kind === 'runner' ? 1.65 : 1),
      freeze: 0, poison: 0, poisonPower: 0, healMark: false, attackClock: 150,
      castClock: boss ? 480 : 740 + Math.floor(random(s) * 400), age: 0, summons: 0, wobble: random(s) * Math.PI * 2,
      ...(!boss && s.route && s.spawned%10>=7 ? {kind:'runner',speed:32+3*c,radius:12,hp:hp*.94,maxHp:hp*.94} : {}),
      ...options
    };
    s.enemies.push(e); return e;
  }
  // First point of contact for a swept circle against a stationary circle.
  function sweepCircle(x0, y0, x1, y1, cx, cy, radius) {
    const dx = x1 - x0, dy = y1 - y0, ox = x0 - cx, oy = y0 - cy;
    const c = ox * ox + oy * oy - radius * radius;
    if (c <= 0) return 0;
    const a = dx * dx + dy * dy;
    if (a < 1e-12) return null;
    const b = 2 * (ox * dx + oy * dy), d = b * b - 4 * a * c;
    if (d < 0) return null;
    const t = (-b - Math.sqrt(d)) / (2 * a);
    return t >= 0 && t <= 1 ? t : null;
  }
  function effect(s, kind, x, y, radius = 25, color = '#bfa27b', x2 = x, y2 = y) {
    s.effects.push({ kind, x, y, radius, color, life: 32, x2, y2 });
    if (s.effects.length > 90) s.effects.shift();
  }
  function damage(s, e, amount, heal = false) {
    if (e.hp <= 0) return;
    const dealt = Math.min(e.hp, amount); e.hp -= dealt; s.stats.damage += dealt;
    if (heal) e.healMark = true;
    if (e.hp <= 0) {
      s.stats.kills++; s.journal.score+=e.kind==='boss'?300:30;
      if (e.kind === 'boss') { s.stats.bosses++; s.bossKilled = true; }
      if (e.healMark) s.castle = Math.min(s.maxCastle, s.castle + 1.25);
      effect(s, 'leaf', e.x, e.y, e.radius, '#a9b999');
    }
  }
  function launch(s, type, mass, x, y, vx, vy, child = false) {
    const b = { id: s.nextId++, type, mass, x, y, vx, vy, radius: child ? 4 : 6,
      life: child ? 210 : 530, bounces: 0, hits: [], split: child, child };
    s.balls.push(b); return b;
  }
  function heading(s) {
    const dx=s.aim.x-s.hero.x, dy=Math.min(-12,s.aim.y-(s.hero.y-15));
    const speed=435/Math.hypot(dx,dy);
    return {x:s.hero.x,y:s.hero.y-15,vx:dx*speed,vy:dy*speed};
  }
  function fire(s) {
    const type=s.equipped[s.cycle++ % s.equipped.length], orb=s.inventory.find(o=>o.type===type);
    const {x,y,vx,vy}=heading(s);
    const shot=launch(s,type,orb.mass,x,y,vx,vy);
    const focus=pins(s).find(p=>distance(p,s.aim)<36);
    if(focus) shot.focus=focus.x;
    s.stats.shots++; s.shotClock=Math.round(41/(1+.16*s.base.workshop));
    s.buffer=0;
  }
  function impact(s, b, e) {
    if(e.hp<=0) return;
    const type = TYPES[b.type], evolved = b.mass >= 3;
    const power = (9 + b.mass * 3.5) * (1 + .18 * s.base.tower) * (b.child ? .46 : 1) * (b.bank ? 1.35 : 1);
    const j=s.journal;
    j.hits++; b.chain=(b.chain||0)+1;
    j.best=Math.max(j.best,b.chain);
    if (b.bank) j.banks++;
    j.score+=10+(b.bank?5:0)+Math.min(5,b.chain-1)*5;
    effect(s,'hit',e.x,e.y,b.chain,b.bank?'#a76520':type.color);
    if (b.bank && s.base.tower && s.base.garden) {
      e.freeze=Math.max(e.freeze,54);
      effect(s,'ring',e.x,e.y,28,'#5a9c8b');
    }
    if (!b.child && b.chain===1 && s.base.tower && s.base.workshop && s.balls.length<89) {
      const twin=launch(s,b.type,b.mass,b.x,b.y,-b.vx*.9-b.vy*.436,-b.vy*.9+b.vx*.436,true);
      twin.hits.push({id:e.id,until:s.tick+60});
    }
    const armor = e.kind === 'guard' && !type.pierce && !type.freeze ? .72 : 1;
    damage(s, e, power * armor, !!type.heal);
    if (type.freeze) e.freeze = Math.max(e.freeze, (evolved ? 220 : 140) * (e.kind === 'boss' ? .45 : 1));
    if (type.poison) { e.poison = 480; e.poisonPower = Math.max(e.poisonPower, power * (evolved ? .5 : .32)); }
    if (type.push) e.y = Math.max(e.radius + 5, e.y - (e.kind === 'boss' ? 8 : evolved ? 45 : 27));
    if (type.blast) {
      const radius = evolved ? 64 : 44;
      effect(s, 'ring', e.x, e.y, radius, type.color);
      for (const other of s.enemies) if (other !== e && other.hp > 0 && distance(e, other) < radius + other.radius) {
        damage(s, other, power * .58, !!type.heal);
        if (type.freeze) other.freeze = Math.max(other.freeze, 95);
        if (type.poison) { other.poison = 360; other.poisonPower = Math.max(other.poisonPower, power * .26); }
      }
    }
    if (type.chain) {
      const near = s.enemies.filter(other => other !== e && other.hp > 0 && distance(e, other) < 125)
        .sort((a, c) => distance(e, a) - distance(e, c)).slice(0, evolved ? 4 : 2);
      for (const other of near) {
        damage(s, other, power * .65, !!type.heal);
        if (type.freeze) other.freeze = Math.max(other.freeze, 90);
        effect(s, 'line', e.x, e.y, 0, type.color, other.x, other.y);
      }
    }
    if (type.split && !b.split && s.balls.length < 90) {
      b.split = true;
      for (const turn of [-.7, .7]) {
        const co = Math.cos(turn), si = Math.sin(turn);
        const child = launch(s, b.type, b.mass, b.x, b.y, b.vx * co - b.vy * si, b.vx * si + b.vy * co, true);
        child.hits.push({ id: e.id, until: s.tick + 60 });
      }
    }
  }
  // Share the exact same swept segments for the pencil preview and the live orb.
  // The preview freezes moving actors and never touches the RNG or simulation.
  function travel(s,b,seconds,trace) {
    let left=seconds;
    const pinList=pins(s);
    for(let pass=0;pass<12 && left>1e-9;pass++) {
      const dx=b.vx*left, dy=b.vy*left, r=b.radius;
      let t=1, kind='', obj=null;
      function consider(q,k,o) {
        if(q!==null && q>=0 && q<=t){t=q;kind=k;obj=o;}
      }
      if(dx) consider(((dx<0?18+r:582-r)-b.x)/dx,'side');
      if(dy<0) consider((16+r-b.y)/dy,'top');
      if(dy>0){
        consider((490-b.y)/dy,'bottom');
        if(s.hero.paddle){
          const time=(s.hero.y-48-r-b.y)/dy;
          if(Math.abs(b.x+dx*time-s.hero.x)<=31)consider(time,'paddle');
        }
      }
      for(const p of pinList) {
        if (b.lock && b.lock===p.x) {
          if(distance(b,p)<r+19) continue;
          b.lock=0;
        }
        consider(sweepCircle(b.x,b.y,b.x+dx,b.y+dy,p.x,p.y,16+r),p.kind,p);
      }
      for (const e of s.enemies) {
        if(e.hp<=0 || b.hits.some(h=>h.id===e.id)) continue;
        consider(sweepCircle(b.x,b.y,b.x+dx,b.y+dy,e.x,e.y,e.radius+r),'foe',e);
      }
      b.x+=dx*t; b.y+=dy*t; left*=1-t;
      if(trace) trace.push({x:b.x,y:b.y,kind,bank:b.bank});
      if(!kind) return;
      if(kind==='bottom'){b.life=0;return;}
      if(kind==='foe') {
        if(trace) return;
        const pierce=TYPES[b.type].pierce, {x,y,radius}=obj;
        b.hits.push({id:obj.id,until:s.tick+(pierce?900:34)});
        impact(s,b,obj);
        if(pierce) continue;
        // Tide moves the creature, never the surface of the current reflection.
        obj={x,y,radius};
      } else {
        b.bank=true;
        if (!trace) effect(s,'ring',b.x,b.y,kind==='paddle'?30:15,'#cb904e');
        if(obj) {
          if(!trace && !b.stamped && !b.child && b.focus===obj.x) {
            b.stamped=true; s.marks++; s.journal.marks++;
            if(s.marks<=3) s.journal.score+=10;
            effect(s,'stamp',obj.x,obj.y,1,'#98713b');
          }
          b.lock=obj.x;
          if(kind==='gate') {
            const exit=pinList.find(p=>p!==obj);
            b.x=exit.x;b.y=exit.y;b.lock=exit.x;
            if(trace) trace.push({x:b.x,y:b.y,kind:'jump',bank:true});
            continue;
          }
          if(kind==='ice') {
            if(!trace){
              effect(s,'ring',obj.x,obj.y,92,'#4585a2');
              for(const e of s.enemies) if(distance(obj,e)<92+e.radius) e.freeze=Math.max(e.freeze,95);
            }
            continue;
          }
        }
      }
      if(kind==='paddle'){
        // Aim by meeting the ball off-centre and running into the return.
        // Preserve speed and the original ball's remaining lifetime.
        const speed=Math.hypot(b.vx,b.vy);
        const angle=clamp((b.x-s.hero.x)/31*.92+s.hero.paddle*.38,-1.18,1.18);
        b.vx=Math.sin(angle)*speed;
        b.vy=-Math.cos(angle)*speed;
      }
      else if(kind==='side') b.vx=-b.vx;
      else if(kind==='top') b.vy=-b.vy;
      else {
        let nx=b.x-obj.x,ny=b.y-obj.y,len=Math.hypot(nx,ny);
        if(len<.001){nx=-b.vx;ny=-b.vy;len=Math.hypot(nx,ny)||1;}
        nx/=len;ny/=len;
        const dot=b.vx*nx+b.vy*ny;
        if(dot<0){b.vx-=2*dot*nx;b.vy-=2*dot*ny;}
        b.x=clamp(obj.x+nx*((obj.radius||16)+r+.01),18+r,582-r);
        b.y=Math.max(16+r,obj.y+ny*((obj.radius||16)+r+.01));
      }
      b.bounces++;
      if(!trace) s.stats.bounces++;
      if(b.bounces>20){b.life=0;return;}
      if(trace && b.bounces>=2) return;
    }
  }
  function preview(s) {
    const ray={...heading(s),hits:[],radius:6,bounces:0,bank:false};
    const trace=[{x:ray.x,y:ray.y}];
    travel(s,ray,1.64,trace);
    return trace;
  }
  // Mark the next return that can still be reached by running sideways.
  // Reuse the live collision path so a pin or enemy can obscure a landing.
  function intercept(s) {
    let first = null;
    for (const b of s.balls) {
      if (b.vy <= 0) continue;
      const seconds = (s.hero.y - 48 - b.radius - b.y) / b.vy;
      if (seconds <= 0 || seconds > .3 || seconds >= b.life * STEP ||
          first && first.seconds <= seconds) continue;
      const x = b.x + b.vx * seconds;
      if (Math.abs(x - s.hero.x) > 31 + seconds * 225) continue;
      const trace = [];
      travel(s, { ...b }, seconds, trace);
      if (trace.some(p => p.kind && p.kind !== 'paddle')) continue;
      first = { x, seconds };
    }
    return first;
  }
  function moveBall(s,b) {
    if(--b.life<=0) return;
    b.hits=b.hits.filter(h=>h.until>s.tick);
    travel(s,b,STEP,null);
  }
  function bolt(s, e, dx, dy, speed = 105) {
    const len = Math.hypot(dx, dy) || 1;
    s.bolts.push({ id: s.nextId++, x: e.x, y: e.y + e.radius, vx: dx / len * speed, vy: Math.abs(dy / len * speed), life: 700 });
  }
  function pulse(s) {
    if (s.phase !== 'battle' || s.paused || s.pulseClock > 0) return false;
    s.pulseClock = 1680; s.journal.pulses++;
    if(s.base.garden && s.base.workshop) s.castle=Math.min(s.maxCastle,s.castle+Math.min(8,2+s.bolts.length));
    for (const e of s.enemies) {
      e.y = Math.max(e.radius + 10, e.y - (e.kind === 'boss' ? 12 : 48));
      e.freeze = Math.max(e.freeze, 100);
      damage(s, e, 13 + chapter(s) * 7);
    }
    s.enemies = s.enemies.filter(e => e.hp > 0);
    s.bolts = []; effect(s, 'pulse', 300, 424, 410, '#98af9a'); return true;
  }
  function step(s, input = {}) {
    if (s.phase !== 'battle' || s.paused) return;
    s.tick++; s.waveTick++;
    const mx = finite(input.moveX) ? clamp(input.moveX, -1, 1) : 0;
    const my = finite(input.moveY) ? clamp(input.moveY, -1, 1) : 0;
    const norm = Math.max(1, Math.hypot(mx, my));
    const oldX=s.hero.x;
    s.hero.x = clamp(s.hero.x + mx / norm * 225 * STEP, 30, 570);
    if(Math.abs(s.hero.x-oldX)>.15)s.hero.paddle=mx/norm;
    else delete s.hero.paddle;
    s.hero.y = clamp(s.hero.y + my / norm * 225 * STEP, 394, 454);
    s.hero.invulnerable = Math.max(0, s.hero.invulnerable - 1);
    if (finite(input.aimX) && finite(input.aimY)) { s.aim.x = clamp(input.aimX, 0, WIDTH); s.aim.y = clamp(input.aimY, 0, s.hero.y - 30); }
    if(s.assist && !input.fire && !input.tap && !s.buffer) guide(s);
    if(input.tap) s.buffer=42;
    s.shotClock=Math.max(0,s.shotClock-1); s.pulseClock = Math.max(0, s.pulseClock - 1);
    if (input.pulse) pulse(s);
    if ((input.fire || s.autoFire || s.buffer) && s.shotClock <= 0 && s.balls.length < 90) fire(s);
    if(s.buffer) s.buffer--;
    if (s.spawned < s.quota && --s.spawnClock <= 0) {
      makeEnemy(s); s.spawned++; s.spawnClock = s.day ? 52 : Math.max(44,76-chapter(s)*3-Math.floor(Math.max(0,s.wave-20)/2));
      if(s.route && [8,9].includes(s.spawned%10)) s.spawnClock=18;
    }
    if (bossWave(s) && s.spawned >= s.quota && !s.bossSpawned) { makeEnemy(s, true); s.bossSpawned = true; }
    for (const e of [...s.enemies]) {
      if (e.hp <= 0) continue;
      e.age++;
      if (e.poison > 0) { e.poison--; damage(s, e, e.poisonPower * STEP); }
      if (e.hp <= 0) continue;
      if (e.freeze > 0) { e.freeze--; continue; }
      e.y = Math.min(399 - e.radius * .2, e.y + e.speed * STEP);
      if (e.kind === 'boss') {
        const c = chapter(s);
        e.x = 300 + Math.sin(e.age / (c === 1 ? 170 : 290)) * (c === 1 ? 176 : 94);
        if (--e.castClock <= 0) {
          e.castClock = 540 - c * 40;
          if (c === 0 || c === 3) {
            if (e.summons < (s.day?4:14 + c * 4)) {
              for (const offset of [-48, 48]) { makeEnemy(s, false, { x: clamp(e.x + offset, 40, 560), y: e.y + 18 }); e.summons++; }
            }
          }
          const spread = c >= 2 ? [-.5, -.25, 0, .25, .5] : [-.25, 0, .25];
          for (const angle of spread) {
            const a = Math.atan2(s.hero.y - e.y, s.hero.x - e.x) + angle;
            bolt(s, e, Math.cos(a), Math.sin(a), 90 + c * 12);
          }
          effect(s, 'ring', e.x, e.y, 48, '#ba8b7a');
        }
      } else if (e.kind === 'archer' && --e.castClock <= 0) {
        e.castClock = 940; bolt(s, e, s.hero.x - e.x, s.hero.y - e.y, 105);
      }
      if (e.y >= 399 - e.radius * .2 - .01 && --e.attackClock <= 0) {
        const hit = e.kind === 'boss' ? 15 : e.kind === 'guard' ? 7 : 4;
        hurt(s,'front',hit,e.x,431); s.stats.breaches++; e.attackClock = 180;
        effect(s, 'ring', e.x, 431, 20, '#ba8b7a');
      }
    }
    for (const b of [...s.balls]) moveBall(s, b);
    s.balls = s.balls.filter(b => b.life > 0);
    for (const b of s.bolts) {
      b.x += b.vx * STEP; b.y += b.vy * STEP; b.life--;
      if (s.hero.invulnerable <= 0 && distance(b, s.hero) < 14) {
        hurt(s,'direct',5,s.hero.x,s.hero.y); s.hero.invulnerable = 110; b.life = 0; effect(s, 'ring', s.hero.x, s.hero.y, 25, '#bd8e81');
      } else if (b.y >= 460) { hurt(s,'ink',1,b.x,456); b.life = 0; }
    }
    s.bolts = s.bolts.filter(b => b.life > 0 && b.x > -20 && b.x < 620);
    s.enemies = s.enemies.filter(e => e.hp > 0);
    for (const fx of s.effects) fx.life--;
    s.effects = s.effects.filter(fx => fx.life > 0);
    if (s.castle <= 0) { s.castle = 0; s.phase = 'defeat'; report(s,false); s.balls = []; s.bolts = []; return; }
    if (s.spawned === s.quota && !s.enemies.length && (!bossWave(s) || s.bossKilled)) {
      s.stats.waves++; s.balls = []; s.bolts = [];
      s.castle = Math.min(s.maxCastle, s.castle + 10 + s.base.garden * 4);
      report(s,true);
      if (s.wave === (s.day?4:20)) s.phase = 'victory';
      else if (s.wave>20 && totalEssence(s)>=32) { s.phase='forge'; s.wave++; }
      else { s.phase = 'reward'; offerRewards(s); }
    }
  }
  function advance(s, seconds, input = {}) {
    if (s.phase !== 'battle' || s.paused || !finite(seconds) || seconds <= 0) return 0;
    s.remainder += Math.min(seconds, .25);
    let count = 0;
    while (s.remainder + 1e-10 >= STEP && s.phase === 'battle' && !s.paused) {
      s.remainder = Math.max(0, s.remainder - STEP); step(s, input); count++; if(input.tap) input={...input,tap:false};
    }
    if (s.phase !== 'battle') s.remainder = 0;
    return count;
  }
  function validate(s) {
    if (!s || typeof s !== 'object' || s.version !== VERSION) return false;
    if (!['ready', 'battle', 'reward', 'base', 'forge', 'victory', 'defeat'].includes(s.phase) || typeof s.paused !== 'boolean') return false;
    if (!integer(s.seed, 1, 4294967295) || !integer(s.rng, 1, 4294967295) || !integer(s.tick, 0, Number.MAX_SAFE_INTEGER) || !integer(s.wave, 1, s.day ? 4 : Number.MAX_SAFE_INTEGER)) return false;
    for (const k of ['waveTick', 'shotClock', 'pulseClock', 'cycle', 'nextId', 'spawned', 'quota', 'spawnClock']) if (!integer(s[k], k === 'shotClock' ? -100000000 : 0, Number.MAX_SAFE_INTEGER)) return false;
    if (!finite(s.remainder) || s.remainder < 0 || s.remainder > .251 || !finite(s.castle) || !finite(s.maxCastle) || s.maxCastle < 180 || s.maxCastle > 285 || s.castle < 0 || s.castle > s.maxCastle) return false;
    if (!s.hero || !finite(s.hero.x) || !finite(s.hero.y) || s.hero.x < 30 || s.hero.x > 570 || s.hero.y < 394 || s.hero.y > 454 || !integer(s.hero.invulnerable, 0, 1000)) return false;
    if(s.hero.paddle!==undefined&&(!finite(s.hero.paddle)||Math.abs(s.hero.paddle)>1))return false;
    if (!s.aim || !finite(s.aim.x) || !finite(s.aim.y) || s.aim.x < 0 || s.aim.x > WIDTH || s.aim.y < 0 || s.aim.y > HEIGHT || typeof s.autoFire !== 'boolean' || typeof s.bossSpawned !== 'boolean' || typeof s.bossKilled !== 'boolean') return false;
    if (!Array.isArray(s.inventory) || !s.inventory.length || s.inventory.length > 14 || s.inventory.some(o => !o || !isType(o.type) || !integer(o.mass, 1, 100))) return false;
    if (new Set(s.inventory.map(o => o.type)).size !== s.inventory.length || totalEssence(s) > 60) return false;
    if (!Array.isArray(s.equipped) || !s.equipped.length || s.equipped.length > 4 || new Set(s.equipped).size !== s.equipped.length || s.equipped.some(t => !s.inventory.some(o => o.type === t))) return false;
    if (!s.base || ['tower', 'garden', 'workshop'].some(k => !integer(s.base[k], 0, 3)) || Object.values(s.base).reduce((a, b) => a + b, 0) > 3) return false;
    if (s.maxCastle !== 180 + s.base.garden * 35) return false;
    if (!s.stats || Object.keys(createGame(1).stats).some(k => !finite(s.stats[k]) || s.stats[k] < 0 || s.stats[k] > Number.MAX_SAFE_INTEGER)) return false;
    for (const k of ['kills', 'shots', 'bounces', 'bosses', 'fusions', 'evolved', 'breaches', 'waves']) if (!Number.isInteger(s.stats[k])) return false;
    if (s.stats.bosses > (s.day ? s.wave : Math.floor(s.wave/5))) return false;
    const completed = ['reward', 'base', 'victory'].includes(s.phase) ? s.wave : s.wave - 1;
    if (s.stats.waves !== completed) return false;
    if (!Array.isArray(s.enemies) || s.enemies.length > 180 || !Array.isArray(s.balls) || s.balls.length > 100 || !Array.isArray(s.bolts) || s.bolts.length > 120 || !Array.isArray(s.effects) || s.effects.length > 100 || !Array.isArray(s.offers) || s.offers.length > 3) return false;
    const positional = o => o && finite(o.x) && finite(o.y) && Math.abs(o.x) < 10000 && Math.abs(o.y) < 10000;
    for (const e of s.enemies) {
      if (!positional(e) || !['boss', 'grub', 'guard', 'runner', 'archer'].includes(e.kind) || !integer(e.id, 1, s.nextId) || !finite(e.hp) || !finite(e.maxHp) || e.hp <= 0 || e.hp > e.maxHp || e.maxHp > 10000) return false;
      for (const k of ['radius', 'speed', 'freeze', 'poison', 'poisonPower', 'attackClock', 'castClock', 'age', 'summons', 'wobble']) if (!finite(e[k]) || Math.abs(e[k]) > 1e8) return false;
      if (e.radius < 1 || e.radius > 100 || e.speed < 0 || e.speed > 100 || typeof e.healMark !== 'boolean') return false;
      if (e.freeze < 0 || e.freeze > 1000 || !integer(e.poison, 0, 480) || e.poisonPower < 0 || e.poisonPower > 1000 || !integer(e.age, 0, 100000000) || !integer(e.summons, 0, 100)) return false;
    }
    for (const b of s.balls) {
      if (!positional(b) || !isType(b.type) || !integer(b.id, 1, s.nextId) || !integer(b.mass, 1, 100) || !integer(b.life, 1, 530) || !finite(b.vx) || !finite(b.vy) || Math.abs(b.vx) > 1000 || Math.abs(b.vy) > 1000 || !integer(b.bounces, 0, 21) || ![4, 6].includes(b.radius) || typeof b.split !== 'boolean' || typeof b.child !== 'boolean' || !Array.isArray(b.hits) || b.hits.length > 180 || b.hits.some(h => !integer(h.id, 1, s.nextId) || !integer(h.until, 0, s.tick + 900))) return false;
    }
    for (const b of s.bolts) if (!positional(b) || !finite(b.vx) || !finite(b.vy) || Math.abs(b.vx) > 300 || Math.abs(b.vy) > 300 || !integer(b.life, 1, 700)) return false;
    for (const fx of s.effects) if (!positional(fx) || !['ring', 'leaf', 'line', 'pulse','stamp','hit','loss'].includes(fx.kind) || !finite(fx.radius) || fx.radius < 0 || fx.radius > 500 || !integer(fx.life, 1, 32) || !finite(fx.x2) || !finite(fx.y2) || !/^#[0-9a-f]{6}$/i.test(fx.color)) return false;
    for (const offer of s.offers) if (!offer || !['orb', 'repair'].includes(offer.kind) || (offer.kind === 'orb' && !isType(offer.type)) || (offer.kind === 'repair' && offer.amount !== 45)) return false;
    const ids = [...s.enemies, ...s.balls, ...s.bolts].map(o => o.id);
    if (new Set(ids).size !== ids.length) return false;
    if (s.phase === 'reward' && s.offers.length !== 3) return false;
    if (s.phase !== 'reward' && s.offers.length) return false;
    if (s.phase === 'base' && (!(s.day?s.wave<4:[5, 10, 15].includes(s.wave)) || s.stats.waves !== s.wave)) return false;
    if (s.phase === 'victory' && (s.wave !== (s.day?4:20) || s.stats.waves !== s.wave || s.stats.bosses !== 4 || s.enemies.length)) return false;
    if (s.phase === 'battle' && (s.quota !== quota(s) || s.spawned > s.quota || s.spawnClock>76 || s.shotClock>41 || s.pulseClock>1680)) return false;
    if ((s.phase==='defeat') !== (s.castle===0)) return false;
    if (s.phase==='ready' && s.wave!==1 || s.phase==='reward' && s.wave===(s.day?4:20)) return false;
    const built=s.base.tower+s.base.garden+s.base.workshop;
    const chaptersWon=s.day ? completed : Math.floor(completed/5);
    if(built!==Math.min(3,chaptersWon-(bossWave(s) && ['reward','base'].includes(s.phase)?1:0))) return false;
    if(s.stats.bosses!==chaptersWon+Number(['battle','defeat'].includes(s.phase) && s.bossKilled)) return false;
    if(s.phase==='battle') {
      if(s.bossSpawned!==(bossWave(s)&&s.spawned===s.quota) || (s.bossKilled&&!s.bossSpawned)) return false;
      if(s.enemies.filter(e=>e.kind==='boss').length!==Number(s.bossSpawned&&!s.bossKilled)) return false;
    }
    if(typeof s.assist!=='boolean'|| !integer(s.buffer,0,42)|| !integer(s.route,0,1) || !integer(s.marks,0,s.tick) ||
       !integer(s.day,0,99991231) || s.day && (s.day<20000101 || s.seed!==(Math.imul(s.day,2654435761)>>>0))) return false;
    for(const k of Object.keys(logbook())) if(k!=='rows' && !integer(s.journal?.[k],0,Number.MAX_SAFE_INTEGER)) return false;
    if(!integer(s.startPulses,0,s.journal.pulses) || !integer(s.startFront,0,s.journal.front) || !Array.isArray(s.journal.rows)||s.journal.rows.length>20) return false;
    for(const row of s.journal.rows) if(!row || !integer(row.wave,1,s.wave) || !integer(row.side,0,1) ||
      !['court','gate','ice','bell'].includes(row.kind) || typeof row.passed!=='boolean' || typeof row.clear!=='boolean' ||
      (row.prize!==''&&!isType(row.prize)) || !integer(row.hp,0,s.maxCastle) || !integer(row.score,0,s.journal.score) ||
      !integer(row.ticks,0,s.tick)|| !Array.isArray(row.orbs)||row.orbs.length>4||!row.orbs.every(isType)) return false;
    for (const b of s.balls) if ((b.focus!==undefined&&!integer(b.focus,0,600)) || (b.lock!==undefined&&!integer(b.lock,0,600)) ||
      (b.bank!==undefined&&typeof b.bank!=='boolean') || (b.stamped!==undefined&&typeof b.stamped!=='boolean') ||
      (b.chain!==undefined&&!integer(b.chain,0,200))) return false;
    return true;
  }
  function serialize(s) { return JSON.stringify({ format: 'ricochet-keep', version: VERSION, state: s }); }
  function restore(raw) {
    try {
      if (typeof raw !== 'string' || raw.length > 500000) return null;
      const data = JSON.parse(raw);
      if(data.state && !('journal' in data.state) && !('day' in data.state)) {
        Object.assign(data.state,{day:0,route:0,assist:false,buffer:0,marks:0,startFront:0, startPulses:0,journal:logbook()});
      }
      if (data.format !== 'ricochet-keep' || data.version !== VERSION || !validate(data.state)) return null;
      return data.state;
    } catch { return null; }
  }
  return { VERSION, HZ, STEP, WIDTH, HEIGHT, BASE_TYPES, TYPES, RECIPES, createGame, chapter, level,
    totalEssence, startWave, equip, fuse, chooseReward, chooseBase, pause, pulse, step, advance, serialize, restore, validate,
    createDaily,endless,setRoute,challenge,links,terrain,pins,preview,intercept,sweepCircle, makeEnemy, launch, impact, moveBall };
});
