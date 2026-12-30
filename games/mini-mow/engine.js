(function (root) {
  'use strict';
  const TAU = Math.PI * 2;
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const UPGRADES = ['power', 'haste', 'leaf', 'seed', 'pulse', 'magnet', 'boots', 'heart'];

  const LIMITS = {power:8, haste:6, leaf:5, seed:4, pulse:4, magnet:4, boots:4, heart:6};
  const PAIRS = [['power','seed'],['haste','leaf'],['pulse','boots'],['magnet','heart']];
  const LAST_UPGRADE = 23;
  const GOALS = ['crane','bloom','mill'];
  // Closest point on a seed's swept path. The earliest hit wins, independent of array order.
  function contact(x, y, vx, vy, r) {
    const d2 = x*x + y*y - r*r;
    if (d2 <= 0) return 0;
    const v2 = vx*vx + vy*vy, dot = x*vx + y*vy;
    const disc = dot*dot - v2*d2;
    return !v2 || dot <= 0 || disc < 0 ? Infinity : (dot - Math.sqrt(disc)) / v2;
  }
  class MeadowGame {
    constructor(random = Math.random) { this.random = random; this.reset(); }
    reset(route = 0, hero = 0) {
      this.route = route; this.hero = hero; this.limit = [180,270,Infinity][route];
      this.mode = 'ready'; this.time = 0; this.wave = 1; this.kills = 0;
      this.level = 1; this.xp = 0; this.nextXP = 8; this.spawnClock = 0.8;
      this.shotClock = 0; this.pulseClock = 3; this.bossSpawned = false; this.lastBoss = 0;
      this.enemies = []; this.shots = []; this.drops = []; this.events = [];
      this.choices = []; this.serial = 0;
      this.player = { x: 1200, y: 1000, r: 13, hp: 100, maxHp: 100, speed: 152,
        power: 1, haste: 1, leaves: 1, seeds: 1, pulse: 0, magnet: 76,
        invincible: 0, dash: 0, dashCooldown: 0, dx: 1, dy: 0 };
      this.player.hero = hero;
      if (hero === 1) { this.player.speed = 169; this.player.hp = this.player.maxHp = 85; }
      if (hero === 2) { this.player.magnet = 110; this.player.speed = 140; }
      this.wideRing = false; this.radius = 58;
      this.orbit = 0; this.idle = 5; this.guard = 0; this.gather = 0;
      this.seals = [0,0,0]; this.crowns = 0; this.clean = 0; this.unhurt = 0;
      this.goal = null; this.wait = 0; this.ink = []; this.rain = 6; this.lastHit = '';
      this.shuffles = 2; this.boon = ''; this.boonTime = 0;
      this.upgrades = Object.fromEntries(UPGRADES.map(id => [id, 0]));
    }
    start(route = 0, hero = 0) {
      this.reset(route, hero); this.mode = 'running';
      if (route) this.placeGoal();
      for (let i = 0; i < 4; i++) {
        const e = this.spawn('slime'), a = i*TAU/4 + .55;
        e.x = this.player.x + Math.cos(a)*(175+44*i);
        e.y = this.player.y + Math.sin(a)*(175+44*i);
      }
    }
    get chapter() { return Math.floor((this.wave-1)/3); }
    get scene() { return (this.wave-1)%3; }
    get marks() { return this.seals.reduce((n,v)=>n+v,0); }
    get links() { return PAIRS.map(pair => pair.every(k => this.upgrades[k] > 0)); }
    get pressure() {
      return Math.min(5, this.wave-1) + Math.min(10, Math.max(0, this.wave-6) * (this.route===1 ? .55 : 1));
    }
    placeGoal() {
      const p = this.player;
      const angle = this.random()*TAU, distance = this.marks ? 285 : 155;
      const dx = Math.cos(angle)*distance, dy = Math.sin(angle)*distance;
      // Reflect towards the interior so even corner targets leave room to turn.
      const inward = (x, d, end) => clamp(x+d < 150 || x+d > end-150 ? x-d : x+d,150,end-150);
      const x = inward(p.x, dx, 2400), y = inward(p.y, dy, 2000);
      this.goal = {x,y, cx:x, cy:y, hold:0, angle, kind:GOALS[this.scene]};
    }
    challenge(dt) {
      const p = this.player;
      if (!this.goal && (this.wait -= dt) <= 0) this.placeGoal();
      const g = this.goal;
      if (g) {
        if (g.kind === 'crane') {
          g.angle += dt * Math.min(1.75,1 + this.chapter*.19);
          g.x = g.cx + 62*Math.sin(g.angle); g.y = g.cy + 42*Math.cos(g.angle*1.5);
        } else if (this.chapter>=1) {
          // Later pages put the flower on a slow loop. Windmills travel across
          // the approach in the final act, so the dash needs a little lead.
          g.angle+=dt*(g.kind==='mill'?1.24:.84);
          if (g.kind==='bloom') {
            g.x=g.cx+Math.cos(g.angle)*50; g.y=g.cy+Math.sin(g.angle)*38;
          } else if(this.chapter>=2) {
            g.x=g.cx+Math.sin(g.angle)*65;g.y=g.cy+Math.sin(2*g.angle)*26;
          }
        }
        const d = Math.hypot(g.x-p.x,g.y-p.y);
        if (g.kind === 'bloom' && d <= 68) g.hold += dt;
        if (g.hold >= 1.6 || (g.kind === 'crane' && d <= 40) ||
            (g.kind === 'mill' && d <= 53 && p.dash > 0)) {
          this.seals[this.scene]++;
          this.emit('stamp', {x:g.x,y:g.y,reward:g.kind});
          this.goal = null; this.wait = 3;
          if (g.kind === 'crane') for (const d of this.drops) d.attracted = true;
          if (g.kind === 'bloom') p.hp = Math.min(p.maxHp,p.hp+12);
          if (g.kind === 'mill') { this.ripple(220,85*p.power); p.dashCooldown = 0; }
          this.drop(p.x,p.y,5+Math.min(12,this.wave),'xp');
        }
      }
      this.rain -= dt;
      if (this.rain <= 0) {
        this.rain = Math.max(2.4, 6.4 - this.pressure*.29);
        const angle = this.random()*TAU;
        const add = (x,y,r) => this.ink.push({x,y,r,left:1.65});
        add(p.x,p.y,54);
        // Dotted lanes leave open sides. Leave the circle before the cross fills.
        for (let i=1; i<=Math.min(3,this.chapter+1); i++) {
          const a = angle + i*TAU/3;
          add(p.x+138*Math.cos(a), p.y+138*Math.sin(a),46);
        }
      }
      for (const spot of this.ink) {
        spot.left -= dt;
        if (spot.left <= .32 && spot.left > 0 && Math.hypot(p.x-spot.x,p.y-spot.y)<spot.r+p.r)
          this.hurt(14,'ink');
      }
      this.ink = this.ink.filter(s=>s.left>0);
    }
    hurt(amount, source) {
      const p = this.player;
      if (p.invincible > 0 || this.mode !== 'running') return;
      p.invincible = .85;
      if (this.guard) { this.guard = 0; this.emit('block',{x:p.x,y:p.y}); return; }
      p.hp = Math.max(0,p.hp-amount); this.lastHit = source; this.unhurt = 0;
      if (this.upgrades.magnet && this.upgrades.heart)
        for (const d of this.drops) d.attracted = true;
      this.emit('hurt',{x:p.x,y:p.y});
      if (!p.hp) this.finish('lost');
    }
    ripple(radius, damage) {
      const p = this.player;
      this.emit('pulse',{x:p.x,y:p.y,radius});
      for (const e of this.enemies) if (Math.hypot(e.x-p.x,e.y-p.y)<radius+e.r) this.hit(e,damage);
    }
    pause() { if (this.mode === 'running') this.mode = 'paused'; }
    resume() { if (this.mode === 'paused') this.mode = 'running'; }
    emit(type, detail = {}) { this.events.push({ type, ...detail }); }
    drainEvents() { return this.events.splice(0); }
    spread() {
      if(this.mode!=='running')return false;
      this.wideRing=!this.wideRing;
      return true;
    }
    dash() {
      const p = this.player;
      if (this.mode !== 'running' || p.dashCooldown > 0 || p.dash > 0) return false;
      p.dash = .23; p.dashCooldown = this.hero === 1 ? 3 : 4; p.invincible = Math.max(p.invincible, .35);
      if (p.pulse && this.upgrades.boots) this.ripple(130 + 12*p.pulse, (30 + 14*p.pulse)*p.power);
      this.emit('dash', { x: p.x, y: p.y }); return true;
    }
    spawn(type) {
      const a = this.random() * TAU, p = this.player;
      const stats = type === 'boss' ? [38, 340, 28, 24, 28] : type === 'brute' ? [20, 45, 31, 15, 4] : type === 'runner' ? [10, 13, 70, 9, 2] : [13, 17, 40, 10, 1];
      const distance = 400 + this.random() * 110;
      const factor = this.pressure;
      const late = this.route === 2 ? Math.min(5,Math.max(0,this.wave-9)*.18) : 0;
      const e = { id: ++this.serial, type, x: p.x + Math.cos(a) * distance, y: p.y + Math.sin(a) * distance,
        r: stats[0], hp: stats[1] * (1 + factor * .15 + late), speed: stats[2] * (1 + factor * .04 + late*.1), damage: Math.round(stats[3]*(1+late*.45)), age:0, leap:0, ax:0, ay:0, xp: stats[4],
        flash: 0, leafCooldown: 0, phase: this.random() * TAU };
      e.maxHp = e.hp; this.enemies.push(e); return e;
    }
    hit(e, damage, dx = 0, dy = 0) {
      if (e.hp <= 0) return;
      e.hp -= damage; e.flash = .1;
      e.x += dx * (e.type === 'boss' ? 1 : 5); e.y += dy * (e.type === 'boss' ? 1 : 5);
      if (e.hp > 0) return;
      this.kills++;
      this.emit('pop', { x: e.x, y: e.y, typeName: e.type });
      this.drop(e.x, e.y, e.xp, 'xp');
      if (e.type === 'boss' || this.random() < (this.wave<5 ? .022 : .009)) this.drop(e.x + 12, e.y, e.type === 'boss' ? 45 : 15, 'heal');
      if (e.type === 'boss') { this.crowns++; this.emit('bossDown'); }
    }
    drop(x, y, value, type) {
      // Merge excess experience into existing gems, retaining its value without unbounded allocation.
      if (type === 'xp' && this.drops.length >= 350) {
        const existing = this.drops.find(d => d.type === 'xp');
        if (existing) { existing.value += value; return; }
      }
      if (this.drops.length < 400) this.drops.push({ x, y, value, type, attracted: false });
    }
    gainXP(value) { if (this.hero === 2 && !this.guard && (this.gather += value) >= 65) {
        this.gather = 0; this.guard = 1;
      }
      this.xp += value; if (this.mode === 'running' && this.xp >= this.nextXP) this.levelUp(); }
    levelUp() {
      this.xp -= this.nextXP; this.level++; this.nextXP = Math.min(650, 8 + (this.level - 1) * 5 + Math.max(0,this.level-9)*14 + Math.max(0,this.level-20)*44);
      this.mode = 'upgrade'; this.player.hp = Math.min(this.player.maxHp, this.player.hp + 5);
      this.offer();
      this.emit('level', { level: this.level });
    }
    offer() {
      if (this.level > LAST_UPGRADE) { this.choices = ['shelter','gust','dew']; return; }
      const available = UPGRADES.filter(id => this.upgrades[id] < LIMITS[id]);
      for (let i = available.length - 1; i > 0; i--) { const j = Math.floor(this.random() * (i + 1)); [available[i], available[j]] = [available[j], available[i]]; }
      // Offer one unfinished pair when possible, alongside two free draws.
      const pair = available.find(id=>!this.upgrades[id] && PAIRS.some(([a,b])=>a===id && this.upgrades[b] || b===id && this.upgrades[a]));
      if (pair && available.indexOf(pair)>2) available[2]=pair;
      this.choices = available.slice(0,3);
    }
    redraw() {
      if (this.mode!=='upgrade' || this.level>LAST_UPGRADE || !this.shuffles) return false;
      const old=this.choices;
      this.offer();
      if (this.choices.every(id=>old.includes(id))) {
        const other=UPGRADES.find(id=>!old.includes(id)&&this.upgrades[id]<LIMITS[id]);
        if (!other) return false;
        this.choices[0]=other;
      }
      this.shuffles--;
      return true;
    }
    choose(id) {
      if (this.mode !== 'upgrade' || !this.choices.includes(id)) return false;
      const p = this.player;
      if (this.level>LAST_UPGRADE) {
        if (id==='shelter') this.guard=1;
        if (id==='dew') p.hp=Math.min(p.maxHp,p.hp+26);
        if (id==='gust') { this.boon=id; this.boonTime=12; }
      } else this.upgrades[id]++;
      if (id === 'power') p.power += .25;
      if (id === 'haste') p.haste += .18;
      if (id === 'leaf') p.leaves++;
      if (id === 'seed') p.seeds++;
      if (id === 'pulse') p.pulse++;
      if (id === 'magnet') p.magnet += 38;
      if (id === 'boots') p.speed += 17;
      if (id === 'heart') { p.maxHp += 20; p.hp = Math.min(p.maxHp, p.hp + 45); }
      p.invincible = Math.max(p.invincible, .8); this.choices = []; this.mode = 'running';
      if (this.xp >= this.nextXP) this.levelUp();
      return true;
    }
    finish(mode) { this.mode = mode; this.emit(mode); }
    step(dt, input = {}) {
      if (this.mode !== 'running' || !Number.isFinite(dt) || dt<=0) return;
      dt = clamp(dt, 0, .05); const p = this.player;
      this.time += dt;
      this.unhurt += dt; this.clean = Math.max(this.clean,this.unhurt);
      this.boonTime = Math.max(0,this.boonTime-dt);
      if (this.time >= this.limit) {
        this.time=this.limit;
        if (this.route===1 && !this.seals.every(n=>n>=3)) { this.lastHit='missing'; this.finish('lost'); }
        else this.finish('won');
        return;
      }
      const wave = Math.floor(this.time / 30) + 1;
      if (wave !== this.wave) { this.wave = wave;
        if (this.route) { this.placeGoal(); this.rain=4; }
        this.emit('wave', { wave }); }
      p.invincible = Math.max(0, p.invincible - dt); p.dashCooldown = Math.max(0, p.dashCooldown - dt);
      let x = input.x || 0, y = input.y || 0, length = Math.hypot(x, y);
      if (length > 1) { x /= length; y /= length; length = 1; }
      if (length > .05) { const n = Math.hypot(x, y); p.dx = x / n; p.dy = y / n; }
      if (input.dash) this.dash();
      this.idle = length < .05 && p.dash <= 0 ? this.idle+dt : 0;
      const dashing = p.dash > 0;
      if (dashing) {
        const gain = 3.4 * Math.min(1,p.dash/dt);
        x=p.dx*gain; y=p.dy*gain;
      }
      p.x = clamp(p.x + x * p.speed * dt, 55, 2345); p.y = clamp(p.y + y * p.speed * dt, 55, 1945);
      if (this.route) this.challenge(dt);
      if (this.mode==='lost') return;
      if (dashing) {
        p.dash = Math.max(0,p.dash-dt);
        if (!p.dash && !this.hero) this.ripple(98,24*p.power);
      }
      this.spawnClock -= dt;
      if (this.spawnClock <= 0) {
        this.spawnClock += Math.max(this.route===1 ? .25 : .19,.68 - this.time*.0028);
        if (this.enemies.length < 168) {
          const count = this.wave >= 4 ? 3 : this.wave >= 2 ? 2 : 1;
          for (let i = 0; i < count; i++) {
            const roll = this.random();
            this.spawn(this.wave >= 3 && roll < .2 ? 'brute' : this.wave >= 2 && roll < .45 ? 'runner' : 'slime');
          }
        }
      }
      if ((wave===6 || this.route && wave%3===0) && this.lastBoss !== wave) {
        this.bossSpawned = true; this.lastBoss = wave;
        this.enemies=this.enemies.filter(e=>e.type!=='boss');
        this.spawn('boss'); this.emit('boss');
      }

      const leaves = [];
      const radius = this.wideRing ? 102 : 58;
      this.radius += clamp(radius - this.radius,-110*dt,110*dt);
      // A larger circle takes proportionally longer at the same blade speed.
      this.orbit = (this.orbit+dt*2.8*p.haste*(58/this.radius))%TAU;
      for (let i = 0; i < p.leaves; i++) {
        const a = this.orbit + i * TAU / p.leaves;
        leaves.push({ x: p.x + Math.cos(a) * this.radius, y: p.y + Math.sin(a) * this.radius });
      }
      for (const e of this.enemies) {
        if (e.hp <= 0) continue;
        const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1;
        e.age += dt;
        const boss = e.type==='boss';
        if ((boss || this.route && e.type==='runner' && e.id%3===0) &&
            e.age > (boss?3:4) && d < 255 && d>78 && !e.leap) {
          e.leap=1.25; e.ax=dx/d; e.ay=dy/d; e.age=0;
        }
        if (e.leap) {
          e.leap=Math.max(0,e.leap-dt);
          if (e.leap<.45) { e.x+=e.ax*380*dt; e.y+=e.ay*380*dt; }
        } else {
          const speed=e.speed*(this.boonTime && !boss ? .62 : 1);
          e.x += dx / d * speed * dt; e.y += dy / d * speed * dt;
        }
        e.flash = Math.max(0, e.flash - dt); e.leafCooldown = Math.max(0, e.leafCooldown - dt);
        // Bring distant enemies back around the player when exploring the large meadow.
        if (d > 1000) { e.x = p.x - dx / d * 580; e.y = p.y - dy / d * 580; }
        if (e.leafCooldown <= 0 && leaves.some(l => Math.hypot(l.x - e.x, l.y - e.y) < e.r + 13)) {
          this.hit(e, 15 * p.power, -dx / d, -dy / d); e.leafCooldown = .34;
          if (this.upgrades.leaf && this.upgrades.haste) {
            for (const other of this.enemies) if (other!==e && Math.hypot(other.x-e.x,other.y-e.y)<55)
              this.hit(other,9*p.power);
            this.emit('spark',{x:e.x,y:e.y,radius:55});
          }
        }
        if (e.hp > 0 && Math.hypot(p.x - e.x, p.y - e.y) < p.r + e.r && p.invincible <= 0) {
          this.hurt(e.damage,e.type);
          if (this.mode==='lost') return;
        }
      }
      this.shotClock -= dt;
      if (this.shotClock <= 0) {
        let target, distance = 440;
        for (const e of this.enemies) { const d = Math.hypot(p.x - e.x, p.y - e.y); if (e.hp > 0 && d < distance) { target = e; distance = d; } }
        if (target) {
          this.shotClock = .66 / p.haste;
          const a = Math.atan2(target.y - p.y, target.x - p.x);
          const count = p.seeds + (this.hero===1 && this.idle>.25 && this.idle<2.5 ? 2 : 0);
          for (let i = 0; i < count; i++) {
            const angle = a + Math.ceil(i/2)*(i%2?1:-1)*.14;
            this.shots.push({ x: p.x, y: p.y - 4, vx: Math.cos(angle) * 385, vy: Math.sin(angle) * 385, life: 1.3, damage: 20 * p.power, skip:0 });
          }
          this.emit('shoot');
        }
      }
      this.pulseClock -= dt;
      if (p.pulse && this.pulseClock <= 0) {
        this.pulseClock = 4.5 / p.haste;
        const radius = 100 + p.pulse * 18 + this.upgrades.boots * 7;
        this.ripple(radius,(20+14*p.pulse)*p.power);
      }
      for (const s of this.shots) {
        const vx=s.vx*dt, vy=s.vy*dt;
        let target, t=Infinity;
        for (const e of this.enemies) {
          if (e.hp<=0 || e.id===s.skip || Math.abs(e.x-s.x)>e.r+25 || Math.abs(e.y-s.y)>e.r+25) continue;
          const entry=contact(e.x-s.x,e.y-s.y,vx,vy,e.r+5);
          if (entry<=1 && entry<t) { t=entry; target=e; }
        }
        s.x+=vx; s.y+=vy; s.life-=dt;
        if (target) {
          this.hit(target,s.damage,s.vx/385,s.vy/385);
          if (!s.skip && this.upgrades.power && this.upgrades.seed) s.skip=target.id;
          else s.life=0;
        }
      }
      this.shots = this.shots.filter(s => s.life > 0);
      this.enemies = this.enemies.filter(e => e.hp > 0);
      let collectedXP = 0;
      for (const d of this.drops) {
        const dx = p.x - d.x, dy = p.y - d.y, distance = Math.hypot(dx, dy);
        if (distance < p.magnet) d.attracted = true;
        if (d.attracted) { const move = Math.min(distance, (260 + (p.magnet - Math.min(distance, p.magnet)) * 3) * dt); d.x += dx / (distance || 1) * move; d.y += dy / (distance || 1) * move; }
        if (Math.hypot(p.x - d.x, p.y - d.y) < 17) {
          if (d.type === 'heal') { p.hp = Math.min(p.maxHp, p.hp + d.value); this.emit('heal', { x: p.x, y: p.y }); }
          else collectedXP += d.value;
          d.value = 0;
        }
      }
      this.drops = this.drops.filter(d => d.value > 0);
      if (collectedXP) { this.emit('collect'); this.gainXP(collectedXP); }
    }
  }
  Object.assign(MeadowGame,{PAIRS,GOALS,LIMITS,LAST_UPGRADE});
  if (typeof module !== 'undefined' && module.exports) module.exports = { MeadowGame, UPGRADES };
  else root.MeadowGame = MeadowGame;
})(typeof window !== 'undefined' ? window : globalThis);
