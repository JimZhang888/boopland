/* Deterministic rules; classic script for file:// and CommonJS for tests. */
(() => {
  'use strict';
  const STAGES = Object.freeze([
    { key: 'stage0', xp: 0, radius: 18, color: '#c7b570' },
    { key: 'stage1', xp: 16, radius: 27, color: '#8cae92' },
    { key: 'stage2', xp: 48, radius: 39, color: '#89adb2' },
    { key: 'stage3', xp: 102, radius: 56, color: '#8a9caf' },
    { key: 'stage4', xp: 190, radius: 78, color: '#7b9d9c' },
    { key: 'stage5', xp: 320, radius: 110, color: '#6d9498' }
  ]);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  class LittleKun {
    constructor(random = Math.random) { this.random = random; this.view = { w: 1100, h: 700 }; this.reset(); }
    reset() {
      this.status = 'ready'; this.time = 0; this.stage = 0; this.xp = 0; this.score = 0; this.eaten = 0;
      this.health = 4; this.energy = 100; this.invulnerable = 0; this.dash = 0; this.cooldown = 0;
      this.combo = 0; this.comboTime = 0; this.pearlTime = 15; this.surge = 0; this.won = false;
      this.player = { x: 2400, y: 1800, vx: 0, vy: 0, radius: 18, angle: 0 };
      this.fish = []; this.pearls = []; this.events = []; this.nextId = 0;
      this.eddy = null; this.traits = []; this.shell = false; this.echo = 0; this.tide = 0;
      this.seals = 0; this.rushMeals = 0; this.rareTime = 2; this.route = 0;
      this.leaderMeal = false; this.breathMeals = 0; this.twinMeals = 0; this.inStream = false;
      this.crossing = 0; this.caughtRay = false; this.returnTime = 0;
      this.populate(true);
    }
    start() { this.reset(); this.status = 'playing'; }
    pause() { if (this.status === 'playing') this.status = 'paused'; }
    resume() { if (this.status === 'paused' || this.status === 'won' || this.status === 'home') this.status = 'playing'; }
    setView(w, h) { this.view = { w: Math.max(320, w), h: Math.max(320, h) }; }
    relation(fish) {
      if (this.won || fish.radius <= this.player.radius * .91) return 'food';
      return fish.radius >= this.player.radius * 1.12 ? 'danger' : 'peer';
    }
    progress() {
      if (this.won) return 1;
      return (this.xp - STAGES[this.stage].xp) / (STAGES[this.stage + 1].xp - STAGES[this.stage].xp);
    }
    spawn(initial = false, forcedFood = false) {
      const p = this.player, rand = this.random;
      const food = forcedFood || rand() < .78 || this.won;
      // Keep existing fish sizes on evolution, so yesterday's threat becomes food.
      const radius = food ? p.radius * (.34 + rand() * .48) : p.radius * (1.24 + rand() * .36);
      let x, y;
      if (initial) {
        const angle = rand() * Math.PI * 2, distance = (food ? 110 : 350) + rand() * Math.min(this.view.w, this.view.h) * .48;
        x = p.x + Math.cos(angle) * distance; y = p.y + Math.sin(angle) * distance;
      } else {
        // New creatures arrive at the edge of the camera, never on the player.
        const side = Math.floor(rand() * 4), wx = this.view.w * .55, hy = this.view.h * .55;
        x = p.x + (side < 2 ? (side ? wx : -wx) : (rand() * 2 - 1) * wx);
        y = p.y + (side >= 2 ? (side === 2 ? -hy : hy) : (rand() * 2 - 1) * hy);
      }
      const distance = Math.hypot(x - p.x, y - p.y);
      const safe = food ? 90 : Math.max(350, 230 + p.radius + radius);
      if (distance < safe) { x = p.x + (x-p.x)*safe/distance; y = p.y + (y-p.y)*safe/distance; }
      const angle = Math.atan2(p.y - y, p.x - x) + (rand() - .5) * 2;
      return { id: this.nextId++, x, y, radius, angle, phase: rand() * 6.28, speed: 38 + rand() * 30 + this.stage * 5,
        species: food ? Math.floor(rand() * 4) : 4 + Math.floor(rand() * 2), chase: 0, rest: rand() * 2, variant: Math.floor(rand() * 3), color: Math.floor(rand() * 4) };
    }
    populate(initial = false) {
      const target = clamp(Math.round(this.view.w * this.view.h / 27000), 27, 44);
      if (this.fish.length >= target) return;
      let food = this.fish.filter(f => this.relation(f) === 'food').length;
      while (this.fish.length < target) {
        let f;
        for (let tries=0; tries<8; tries++) {
          f = this.spawn(initial, food < 9);
          if (!this.fish.some(other => Math.hypot(other.x-f.x,other.y-f.y) < (other.radius+f.radius)*1.6+12)) break;
        }
        if (this.relation(f)==='food') food++;
        this.fish.push(f);
      }
    }
    get sea() { return this.won ? Math.min(2, this.route) : Math.floor(this.stage / 2); }
    get breed() { return this.traits[0] * 2 + this.traits[1] - 2; }
    get reach() { return this.traits.includes(3) ? 495 : 410; }
    choose(index) {
      if (this.status !== 'choice' || (index !== 0 && index !== 1)) return false;
      const trait = this.traits.length * 2 + index;
      this.traits.push(trait);
      if (trait === 2) this.shell = true;
      this.invulnerable = 2.5;
      this.status = 'playing';
      return true;
    }
    changeSea() {
      // Ordinary fish keep their size and identity. Regional visitors leave.
      this.fish = this.fish.filter(f => f.rare === undefined);
      this.rareTime = this.won ? .65 : 1.1;
      this.tide = this.player.y + (this.won ? 200 : 115);
      this.inStream = false; this.eddy = null;
    }
    streamY(x) { return this.tide + Math.sin(x / 225) * 50; }
    streamAt(x, y) {
      if (this.sea !== 1) return 0;
      const band = this.won ? 1650 : 840;
      const offset = y - this.streamY(x);
      return Math.abs(offset - Math.round(offset / band) * band) < (this.won ? 100 : 63) ? 1 : 0;
    }
    visitors() {
      const p = this.player, sea = this.sea, twins = this.won && sea === 2 && this.route === 2;
      const dir = this.random() < .5 ? -1 : 1;
      const distance = this.won ? (this.route < 3 ? [970,1370,1210][sea] : 460) : Math.min(300, this.view.w * .45);
      const x = p.x + distance * dir;
      const y = sea === 1 ? this.streamY(x) + Math.round((p.y - this.streamY(x)) / (this.won ? 1650 : 840)) * (this.won ? 1650 : 840)
        : p.y + (this.random() - .5) * 180;
      const count = twins ? 2 : sea === 0 ? (this.won ? 7 : 4) : 1;
      for (let i = 0; i < count; i++) {
        const f = this.spawn(false, true);
        f.x = x + (twins ? 0 : dir * i * (this.won ? 68 : 31));
        f.y = y + (twins ? (i ? 154 : -154) : (i % 2 ? 1 : -1) * i * (this.won ? 18 : 9));
        f.angle = dir === 1 ? Math.PI : 0;
        f.speed = this.won ? 102 : 57; f.phase = 0;
        f.radius = p.radius * (i && !twins ? .48 : .81);
        if (!i || twins) f.rare = sea;
        else { f.school = true; f.species = 0; }
        f.born = this.time;
        this.fish.push(f);
      }
      this.rareTime = this.won ? 3.5 : 12;
    }
    seal(sea) {
      if (this.seals & (1 << sea)) return;
      this.seals |= 1 << sea;
      this.energy = 100;
      this.events.push({type:'seal', sea, x:this.player.x, y:this.player.y});
    }
    checkRoute() {
      if (!this.won || this.route >= 3) return;
      const done = [this.leaderMeal && this.breathMeals >= 5, this.crossing >= 2 && this.caughtRay, this.twinMeals >= 2];
      if (!done[this.route]) return;
      this.route++;
      this.surge = 0; this.energy = 100; this.cooldown = 0;
      this.changeSea();
      if (this.route === 3) this.status = 'home';
      this.events.push({type: this.route === 3 ? 'home' : 'leg', x:this.player.x, y:this.player.y});
    }
    ecology(f, dt, dist, relation) {
      let speed = f.speed, target = f.angle + Math.sin(this.time * .7 + f.phase) * dt * .75;
      const p = this.player, toward = Math.atan2(p.y - f.y, p.x - f.x);
      const age = this.time - f.born;
      if (relation === 'danger' && f.aim > 0) {
        f.aim -= dt; speed = 0; target = f.bearing;
        if (f.aim <= 0) f.charge = .55;
      } else if (relation === 'danger' && f.charge > 0) {
        f.charge -= dt; speed = 340; target = f.angle = f.bearing;
      } else if (relation === 'danger' && f.chase > 0) {
        target = toward; speed = 148 + this.stage * 8;
      } else if (f.rare === 1) {
        // Ray darts in short, predictable bursts with a rest between them.
        const cycle = age % 2.3;
        speed = cycle < .75 ? 188 : 41;
        if (dist < 175) target = toward + Math.PI;
      } else if (f.rare === 2) {
        target = f.angle + Math.cos(age * 1.6) * dt * .8;
        speed = this.won ? 65 : 44;
      } else if (f.school || f.rare === 0) {
        target = f.angle + Math.sin(age * 2) * dt * .45;
      } else if (relation === 'food' && dist < p.radius * 2 + 55) {
        target = toward + Math.PI; speed *= 1.25;
      }
      const turn = Math.atan2(Math.sin(target - f.angle), Math.cos(target - f.angle));
      f.angle += turn * Math.min(1, dt * 2.4);
      f.x += (Math.cos(f.angle) * speed + this.streamAt(f.x, f.y) * 85) * dt;
      f.y += Math.sin(f.angle) * speed * dt;
      if (relation !== 'food') return;
      if (this.eddy) {
        const dx = this.eddy.x - f.x, dy = this.eddy.y - f.y;
        if (dx * dx + dy * dy < this.eddy.radius ** 2) {
          // A fixed feeding spot, carried along by the current. Bites still require contact.
          f.x += (dx * 3.2 - dy * 2.4) * dt;
          f.y += (dy * 3.2 + dx * 2.4) * dt;
        }
      }
      const pull = this.pull();
      if (dist < pull.range) {
        f.x += (p.x - f.x) * dt * pull.rate;
        f.y += (p.y - f.y) * dt * pull.rate;
      }
    }
    pull() {
      if (this.surge > 0) return {range:this.reach, rate:4.8};
      if (this.echo > 0) return {range:this.player.radius + 118, rate:5};
      if (this.dash > 0 && this.traits.includes(1)) return {range:this.player.radius + 85, rate:6};
      if (this.traits.includes(0) && Math.hypot(this.player.vx, this.player.vy) < 130)
        return {range:this.player.radius + 105, rate:3};
      return {range:0, rate:0};
    }
    brake() {
      if (this.status !== 'playing' || this.won || this.dash <= 0) return false;
      const p = this.player;
      p.vx = p.vy = this.dash = 0;
      if (this.traits.includes(3)) this.echo = .4;
      this.eddy = { x:p.x, y:p.y, life:1.45, radius:p.radius + 138 };
      return true;
    }
    ability() {
      if (this.status !== 'playing' || this.cooldown > 0 || this.energy < (this.won ? 50 : 30)) return false;
      this.energy -= this.won ? 50 : 30;
      this.cooldown = this.won ? 1.5 : .7;
      if (this.won) { this.leaderMeal = false; this.breathMeals = 0; this.twinMeals = 0; this.surge = this.traits.includes(1) ? 1.4 : 1; this.events.push({ type: 'surge', x: this.player.x, y: this.player.y }); }
      else { this.dash = .3; this.events.push({ type: 'dash' }); }
      return true;
    }
    eat(fish) {
      const rare = fish.rare !== undefined;
      const value = Math.max(1, Math.round(fish.radius / 5)) + (rare ? 3 : 0);
      this.combo = this.comboTime > 0 ? this.combo + 1 : 1; this.comboTime = 3.8;
      const multiplier = Math.min(3, 1 + Math.floor((this.combo - 1) / 4) * .5);
      const points = Math.round(value * 10 * multiplier);
      this.xp += value; this.score += points; this.eaten++;
      this.events.push({ type: 'eat', x: fish.x, y: fish.y, points, species: rare ? 6 + fish.rare : fish.species });
      if (rare) {
        this.energy = Math.min(100, this.energy + (this.won && this.traits.includes(2) ? 50 : 20));
        this.events.push({type:'rare', sea:fish.rare, x:fish.x, y:fish.y});
      }
      if (this.won) {
        if (this.surge > 0) { this.breathMeals++; if (fish.rare===0) this.leaderMeal=true; if (fish.rare === 2) this.twinMeals++; }
        if (fish.rare === 1) this.caughtRay = true;
        return;
      }
      if (this.dash && this.traits.includes(1)) this.energy = Math.min(100, this.energy + 9);
      if (this.sea === 0 && this.combo >= 5) this.seal(0);
      if (this.sea === 1 && this.dash && ++this.rushMeals >= 3) this.seal(1);
      if (this.sea === 2 && fish.rare === 2) this.seal(2);
      while (this.stage < 5 && this.xp >= STAGES[this.stage + 1].xp) {
        this.stage++; this.health = Math.min(4, this.health + 1); this.energy = 100; this.invulnerable = 2.5;
        this.events.push({ type: 'evolve', stage: this.stage, x: this.player.x, y: this.player.y });
        if (this.stage === 2 || this.stage === 4) { this.changeSea(); this.status = 'choice'; }
        if (this.stage === 5) { this.won = true; this.dash = 0; this.echo = 0; this.shell = false;
          this.comboTime = 0; this.cooldown = 0; this.changeSea(); this.status = 'won'; this.events.push({ type: 'won' }); }
      }
    }
    tick(dt, input = {}) {
      if (this.status !== 'playing' || !Number.isFinite(dt) || dt <= 0) return;
      // Bound tab stalls and subdivide movement to prevent tunnelling on a dash.
      let remaining = Math.min(dt, .05);
      while (remaining > .000001 && this.status === 'playing') {
        const step = Math.min(remaining, 1 / 120); this.update(step, input); remaining -= step;
      }
    }
    update(dt, input) {
      const p = this.player;
      this.time += dt;
      if (this.eddy) {
        this.eddy.x += this.streamAt(this.eddy.x, this.eddy.y) * 85 * dt;
        this.eddy.life -= dt;
        if (this.eddy.life <= 0) this.eddy = null;
      }
      if (this.won && this.route < 3) this.returnTime += dt;
      this.echo = Math.max(0, this.echo - dt);
      if (this.dash > 0 && this.dash <= dt && this.traits.includes(3)) this.echo = .4;
      this.dash = Math.max(0, this.dash - dt); this.cooldown = Math.max(0, this.cooldown - dt);
      this.invulnerable = Math.max(0, this.invulnerable - dt); this.surge = Math.max(0, this.surge - dt);
      this.comboTime = Math.max(0, this.comboTime - dt); this.energy = Math.min(100, this.energy + dt * 24);
      if (!this.comboTime) this.combo = 0;
      const desiredRadius = STAGES[this.stage].radius * (1 + (this.won ? 0 : this.progress() * .16));
      p.radius += (desiredRadius - p.radius) * (1 - Math.exp(-dt * 3));
      let ix = Number.isFinite(input.x) ? input.x : 0, iy = Number.isFinite(input.y) ? input.y : 0;
      const length = Math.hypot(ix, iy); if (length > 1) { ix /= length; iy /= length; }
      const moving = Math.hypot(ix, iy) > .02;
      if (this.dash > 0 && !moving) { ix = Math.cos(p.angle); iy = Math.sin(p.angle); }
      const speed = (210 + this.stage * 8) * (this.dash > 0 ? 2.6 : 1);
      const ease = 1 - Math.exp(-dt * (moving || this.dash ? 12 : 18));
      p.vx += (ix * speed - p.vx) * ease; p.vy += (iy * speed - p.vy) * ease;
      if (Math.hypot(p.vx, p.vy) > 5) {
        const target = Math.atan2(p.vy, p.vx), delta = Math.atan2(Math.sin(target - p.angle), Math.cos(target - p.angle));
        p.angle += delta * (1 - Math.exp(-dt * 13));
      }
      // An endless ocean avoids trapping the player against an unseen edge.
      this.inStream = !!this.streamAt(p.x,p.y);
      if (this.inStream && this.won) this.crossing = Math.min(2, this.crossing + dt);
      p.x += (p.vx + (this.inStream ? 85 : 0)) * dt; p.y += p.vy * dt;
      for (let i = this.fish.length - 1; i >= 0; i--) {
        const f = this.fish[i], dx = p.x - f.x, dy = p.y - f.y, dist = Math.hypot(dx, dy), relation = this.relation(f);
        f.rest -= dt; f.chase = Math.max(0, f.chase - dt);
        if (relation === 'danger' && this.time > 7 && dist < 270 + p.radius && f.rest <= 0) {
          if (this.sea === 2 && f.species === 5) { f.aim = .9; f.bearing = Math.atan2(dy, dx); }
          else f.chase = 1.1;
          f.rest = 4.2;
        }
        this.ecology(f,dt,dist,relation);
        // Slightly generous food collision, forgiving predator body collision.
        const touch = Math.hypot(p.x - f.x, p.y - f.y);
        if (relation === 'food' && touch < p.radius + f.radius * .55) { this.fish.splice(i, 1); this.eat(f); if (this.status !== 'playing') return; continue; }
        if (relation === 'danger' && !this.won && this.invulnerable <= 0 && this.dash <= 0 && touch < p.radius * .58 + f.radius * .68) {
          const blocked = this.shell;
          if (blocked) this.shell = false;
          else this.health--;
          this.invulnerable = 2.4; this.combo = 0; this.comboTime = 0;
          const away = Math.atan2(dy, dx); p.vx = Math.cos(away) * 360; p.vy = Math.sin(away) * 360;
          f.angle = away + Math.PI; f.chase = 0; f.aim = f.charge = 0; f.rest = 4;
          this.events.push({ type: blocked ? 'blocked' : 'hit', x: p.x, y: p.y });
          if (this.health <= 0) { this.status = 'over'; this.events.push({ type: 'over' }); return; }
        }
        if ((f.rare !== undefined || f.school) && this.won && this.route < 3 && dist < 2100) continue;
        if (Math.abs(f.x - p.x) > this.view.w * .85 + 200 || Math.abs(f.y - p.y) > this.view.h * .85 + 200) this.fish.splice(i, 1);
      }
      this.checkRoute();
      if (this.status !== 'playing') return;
      this.pearlTime -= dt;
      if (this.pearlTime <= 0 && !this.won) {
        const angle = this.random() * Math.PI * 2;
        this.pearls.push({ x: p.x + Math.cos(angle) * 200, y: p.y + Math.sin(angle) * 200, life: 22 });
        this.pearlTime = this.health < 3 ? 12 : 22;
      }
      for (let i = this.pearls.length - 1; i >= 0; i--) {
        const pearl = this.pearls[i]; pearl.life -= dt;
        if (Math.hypot(pearl.x - p.x, pearl.y - p.y) < p.radius + 15) {
          this.health = Math.min(4, this.health + 1); this.energy = Math.min(100, this.energy + 35);
          if (this.traits.includes(2) && !this.won) this.shell = true;
          this.events.push({ type: 'pearl', x: pearl.x, y: pearl.y }); this.pearls.splice(i, 1);
        } else if (pearl.life <= 0) this.pearls.splice(i, 1);
      }
      this.populate();
      this.rareTime -= dt;
      const twins = this.won && this.route === 2;
      const expected = twins ? 2 : 1;
      if (this.rareTime <= 0 && this.fish.filter(f => f.rare !== undefined).length < expected) {
        if (this.won && this.surge > 0) return;
        if (twins) this.fish = this.fish.filter(f => f.rare === undefined);
        this.visitors();
      }
    }
    drainEvents() { return this.events.splice(0); }
  }
  LittleKun.STAGES = STAGES;
  if (typeof module !== 'undefined' && module.exports) module.exports = LittleKun;
  else window.LittleKun = LittleKun;
})();
