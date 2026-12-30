/* The game model uses logical coordinates; rendering and browser input stay in game.js. */
(() => {
  'use strict';
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  const overlaps = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) < a.r + b.r;
  // Each six-second phrase specifies formation, opening (1..5) and wind.
  // A moving slit or fork is part of the formation, never a random late roll.
  const missions = [
    ['gates',2, 'a30 a10 a50'],
    ['kills',8, 'v30 a50 v10'],
    ['chain',5, 'v21 v40 w32'],
    ['gates',3, 'a11 w52 v21 w42'],
    ['drafts',4, 'v12 w51 p32 v41'],
    ['score',600, 'w52 p11 v31 h42 w22'],
    ['gates',4, 's21 s42 p31 s22 s41'],
    ['chain',9, 'v43 f12 w23 v31 p43'],
    ['kills',19, 'p33 s42 h23 f51 v43 h32'],
    ['drafts',6, 'f14 h42 s24 p43 f54 s32'],
    ['score',1250, 's44 v23 h34 f11 p43 h24 s32'],
    ['gates',6, 'w13 s44 f52 p34 h23 s41 f14 b33']
  ].map(([goal, need, script], level) => {
    const phrases = script.split(' ');
    return {goal, need, phrases, level, seconds: phrases.length * 6};
  });
  const frames = [
    {speed: 320, drag: 1, reach: 95, r: 11},
    {speed: 402, drag: 1.25, reach: 76, r: 9},
    {speed: 265, drag: .35, reach: 138, r: 12}
  ];
  const numeric = n => Number.isSafeInteger(n) && n >= 0 && n <= 999999999 ? n : 0;
  function readLog(raw, legacy) {
    let data;
    try { data = JSON.parse(raw); } catch {}
    const stars = [], scores = [];
    missions.forEach((_, i) => {
      const mark = numeric(data?.stars?.[i]);
      stars.push((!i || stars[i-1]) && mark <= 3 ? mark : 0);
      scores.push(numeric(data?.scores?.[i]));
    });
    const best = Math.max(numeric(Number(legacy)), numeric(data?.best), ...scores);
    const cleared = stars.filter(Boolean).length;
    const selected = data?.selected;
    const frame = numeric(data?.frame);
    return {stars, scores, best, endless: numeric(data?.endless),
      selected: Number.isInteger(selected) && selected >= -1 && selected < missions.length && selected <= cleared ? selected : Math.min(cleared, missions.length-1),
      frame: frame <= 2 && frame * 2 <= cleared ? frame : 0};
  }

  // Five wind maps. Both the drawing and the simulation use these rectangles.
  function currents(mode, age, height) {
    const fields = [];
    function add(top, bottom, speed) {
      fields.push({top: height*top, bottom: height*bottom, speed});
    }
    if (mode === 1 || mode === 2) add(.54, .82, mode === 1 ? 78 : -78);
    if (mode === 3) { add(.24,.47,94); add(.64,.91,-106); }
    if (mode === 4) {
      const top = .45 + .21 * Math.cos(age * 1.32);
      add(top,top+.27,130 * Math.cos(age * 1.45));
    }
    return fields;
  }
  class Flight {
    constructor(width = 480, height = 600, random = Math.random) {
      this.width = width; this.height = height; this.random = random;
      this.reset(); this.mode = 'ready';
    }
    reset(level = -1, frame = 0) {
      this.mission = missions[level] || null;
      this.frame = frames[frame] ? frame : 0;
      this.folded = false;
      this.gates = this.charge = this.used = this.damage = this.drafts = this.chain = this.draft = 0;
      this.index = -1; this.fields = []; this.schedule = []; this.ribbon = null; this.wind = 0; this.cause = '';
      this.mode = 'playing'; this.combo = 0; this.comboTime = 0; this.score = 0; this.kills = 0; this.time = 0; this.wave = 1; this.erasers = 2;
      this.player = { x: this.width / 2, y: this.height - 75, r: frames[this.frame].r, lives: 3, invincible: 1.8, power: 0, shield: 0 };
      this.enemies = []; this.bullets = []; this.hostile = []; this.pickups = []; this.events = [];
      this.fireClock = .12; this.spawnCount = 0;
    }
    resize(width, height) {
      const sx = width / this.width, sy = height / this.height;
      for (const item of [this.player, ...this.enemies, ...this.bullets, ...this.hostile, ...this.pickups]) {
        item.x *= sx; item.y *= sy;
        if (item.baseX !== undefined) item.baseX *= sx;
      }
      if (this.ribbon) { this.ribbon.x *= sx; this.ribbon.y *= sy; this.ribbon.speed *= sy; }
      this.width = width; this.height = height;
      this.player.x = clamp(this.player.x, 24, width - 24); this.player.y = clamp(this.player.y, 32, height - 28);
    }
    fold() {
      if (this.mode !== 'playing') return false;
      this.folded = !this.folded;
      this.player.r = frames[this.frame].r * (this.folded ? .58 : 1);
      return true;
    }
    get speed() { return frames[this.frame].speed * (this.folded ? .53 : 1); }
    moveTo(x, y, dt) {
      const p = this.player, dx = x - p.x, dy = y - p.y, distance = Math.hypot(dx, dy);
      const step = Math.min(this.windAt(p.y) ? distance * Math.min(1,dt*15) : distance, this.speed * 1.8125 * dt);
      if (distance) { p.x += dx / distance * step; p.y += dy / distance * step; }
    }
    get progress() { return this[this.mission?.goal || 'score']; }
    get won() { return this.mode === 'won'; }
    get stars() { return this.won ? 1 + Number(!this.damage) + Number(!this.used) : 0; }

    beginPhrase() {
      this.index++;
      const m = this.mission;
      const difficulty = m ? m.level : Math.min(14, this.wave + 1);
      let formation, lane, wind;
      if (m) [formation,lane,wind] = m.phrases[this.index];
      else {
        const pool = ['av','avw','vwsfp','wpfshv','bsfphvw'][Math.min(4,this.wave-1)];
        formation = pool[Math.floor(this.random() * pool.length)];
        lane = 1 + Math.floor(this.random()*5);
        wind = this.index ? Math.floor(this.random()*Math.min(5,this.wave+1)) : 0;
      }
      this.wind = Number(wind);
      const x = .5 + (lane-3)*.158;
      const side = x >= .5 ? -1 : 1;
      const fork = formation === 'f';
      const center = fork ? (x < .5 ? .24 : .76) : x;
      const moving = formation === 's' || formation === 'b';
      const span = fork ? .117 : Math.max(.112, .192 - difficulty*.007);
      this.ribbon = {
        y:-24, center, second: fork ? 1-center : null, span, speed: (this.height+65)/(5.45 - .058*difficulty),
        amplitude: moving ? .162*side : 0, age:0, x:center*this.width
      };
      const queue = (at, type, col, style='glide') => {
        this.schedule.push({at: this.index*6 + at + (!this.index ? .48 : 0), type, col:clamp(col,.08,.92), style});
      };
      if (!m) {
        for (let i=0;i<Math.min(8,this.wave-1);i++) queue(.42+i*.64,i%4===2?'wing':'dart',this.random());
        if (this.wave >= 3 && this.index%3 === 0) queue(.2,'heavy',1-x);
      }
      switch (formation) {
        case 'a': // a staircase pointing to the next opening
          for (let i=0;i<4;i++) queue(.25+i*1.08,'dart',x+side*(i%3)*.15);
          break;
        case 'v':
          for (let i=-2;i<=2;i++) queue(.28+Math.abs(i)*.43,'dart',.5+i*.174,'line');
          queue(2.6,'dart',x); queue(3.55,'dart',1-x);
          break;
        case 'w':
          queue(.1,'wing',.17,'arc'); queue(.35,'wing',.83,'arc');
          for (let i=0;i<3;i++) queue(1.6+i*.8,'dart',x+side*.18*i);
          break;
        case 's':
          queue(.05,'wing',1-x,'arc'); queue(.75,'wing',x);
          queue(1.5,'dart',.24,'arc'); queue(1.5,'dart',.76,'arc');
          queue(3,'dart',x); queue(3.9,'dart',1-x);
          break;
        case 'f':
          queue(.1,'mill',center);
          queue(.55,'wing',1-center); queue(1.5,'dart',.5);
          queue(2.15,'dart',center); queue(2.55,'dart',1-center);
          break;
        case 'p':
          queue(.15,'mill',x);
          for (let i=0;i<4;i++) queue(.7+.73*i,'dart',i%2 ? .18 : .82,'arc');
          break;
        case 'h':
          queue(.1,'heavy',x);
          queue(1,'wing',1-x); queue(2,'dart',.3); queue(2,'dart',.7);
          break;
        case 'b':
          queue(.05,'heavy',.5); queue(.9,'mill',.18); queue(.9,'mill',.82);
          queue(2.3,'wing',.2,'arc'); queue(2.3,'wing',.8,'arc');
          break;
      }
    }
    updateRoute(dt) {
      const next = Math.floor(this.time/6);
      if (next !== this.index && (!this.mission || next < this.mission.phrases.length)) this.beginPhrase();
      this.fields = currents(this.wind, this.time-this.index*6, this.height);
      for (const q of this.schedule) if (q.at <= this.time) this.spawn(q);
      this.schedule = this.schedule.filter(q=>q.at > this.time);
      const g = this.ribbon;
      if (g) {
        g.age += dt;
        g.y += g.speed * dt;
        g.x = (g.center + g.amplitude*Math.sin(g.age*1.57))*this.width;
        if (g.y > this.height+28) this.ribbon = null;
      }
    }
    crossRibbon() {
      const p = this.player, g = this.ribbon;
      if (!g || g.passed || Math.abs(g.y-p.y) > p.r+9) return;
      const gold = Math.abs(g.x-p.x), blue = g.second ? Math.abs(g.second*this.width-p.x) : Infinity;
      // Rounded ends of the paper strip. Only the core has a hitbox.
      const dx = Math.max(0,g.span*this.width-Math.min(gold,blue));
      const dy = Math.max(0,Math.abs(g.y-p.y)-8);
      if (Math.hypot(dx,dy) < p.r) {
        g.passed = 'tear'; this.hit('ribbon');
      } else if (g.y >= p.y) {
        this.gates++;
        const guarded = blue < gold;
        g.passed = guarded ? 'guard' : 'gold';
        if (guarded) p.shield = Math.max(p.shield, 9);
        else {
          this.charge++;
          this.score += 50;
          if (this.charge === 3) {
            this.charge = 0;
            if (this.erasers < 2) { this.erasers++; g.passed = 'refill'; }
            else { this.score += 100; g.passed = 'bonus'; }
          }
        }
        this.events.push({type:'pass', item:g.passed, x:p.x,y:p.y});
      }
    }
    windAt(y) {
      return this.fields.find(f=>y>=f.top && y<=f.bottom)?.speed || 0;
    }
    spawn(q) {
      this.spawnCount++;
      const type = q?.type || (this.wave >= 3 && this.spawnCount % 8 === 0 ? 'heavy' : this.wave >= 2 && this.spawnCount % 3 === 0 ? 'wing' : 'dart');
      const data = type === 'mill' ? [22, 5, 50, 62] : type === 'heavy' ? [31, 10, 90, 37] : type === 'wing' ? [23, 3, 30, 58] : [17, 1, 10, 83];
      const x = q ? q.col * this.width : 40 + this.random() * (this.width - 80);
      this.enemies.push({ x, baseX: x, y: -45, r: data[0], hp: data[1], maxHp: data[1], value: data[2], speed: data[3] + Math.min(this.wave, 14) * 6, type, age: 0, style:q?.style, phase: q ? q.col * 6 : this.random() * Math.PI * 2, shot: q ? .92 : 1.1 + this.random() * .9 });
    }
    destroy(enemy, drops = true) {
      if (enemy.dead) return;
      enemy.dead = true;
      if (drops) { this.combo = this.comboTime > 0 ? this.combo + 1 : 1; this.comboTime = 2.6; this.chain = Math.max(this.chain,this.combo); }
      const value = enemy.value * (drops ? Math.min(3, 1 + Math.floor(this.combo / 5)) : 1);
      this.score += value; this.kills++;
      this.events.push({ type: 'destroy', x: enemy.x, y: enemy.y, heavy: enemy.type === 'heavy', value });
      if (drops && this.kills % 6 === 0) {
        const types = ['power', 'shield', 'heart'];
        this.pickups.push({ x: enemy.x, y: enemy.y, r: 17, type: types[(this.kills / 6 - 1) % 3], age: 0 });
      }
    }
    hit(cause = 'crash') {
      const p = this.player;
      if (p.invincible > 0 || this.mode !== 'playing') return;
      if (p.shield > 0) { p.shield = 0; p.invincible = 1; this.events.push({ type: 'shield', x: p.x, y: p.y }); return; }
      this.cause = cause; this.damage++; this.combo = 0; this.comboTime = 0; p.lives--; p.invincible = 2; this.events.push({ type: 'hit', x: p.x, y: p.y });
      if (p.lives <= 0) { this.mode = 'over'; this.events.push({ type: 'over' }); }
    }
    erase() {
      if (this.mode !== 'playing' || this.erasers <= 0) return false;
      this.erasers--; this.used++;
      if (this.ribbon && this.ribbon.y >= -8) this.ribbon = null;
      this.hostile = [];
      for (const enemy of this.enemies) if (enemy.y > -enemy.r) this.destroy(enemy, false);
      this.enemies = this.enemies.filter(enemy => !enemy.dead);
      this.player.invincible = Math.max(this.player.invincible, 1.2);
      this.events.push({ type: 'erase' }); return true;
    }
    update(dt, input = {}) {
      if (this.mode !== 'playing') return;
      // Bound simulation steps so fast projectiles cannot skip small hitboxes.
      let remaining = Math.min(Math.max(dt, 0), .1);
      while (remaining > 0 && this.mode === 'playing') {
        const step = Math.min(remaining, 1 / 120); this.step(step, input); remaining -= step;
      }
    }
    step(dt, input) {
      this.time += dt; this.comboTime = Math.max(0, this.comboTime - dt);
      const wave = 1 + Math.floor(Math.min(this.time,(this.mission?.seconds || Infinity)-.001) / 18);
      if (wave !== this.wave) { this.wave = wave; this.events.push({ type: 'wave', wave }); }
      const p = this.player;
      p.invincible = Math.max(0, p.invincible - dt); p.power = Math.max(0, p.power - dt); p.shield = Math.max(0, p.shield - dt);
      this.updateRoute(dt);
      const frame = frames[this.frame], wind = this.windAt(p.y);
      if (wind) {
        this.draft += dt;
        if (this.draft >= 3) {
          this.drafts++; this.draft = 0; p.power = Math.max(3,p.power);
          this.events.push({type:'draft', x:p.x, y:p.y});
        }
      }
      const previousX = p.x;
      if (input.target) this.moveTo(input.target.x, input.target.y, dt);
      else { const length = Math.hypot(input.x || 0, input.y || 0) || 1; p.x += (input.x || 0) / length * this.speed * dt; p.y += (input.y || 0) / length * this.speed * dt; }
      p.x += wind * frame.drag * (this.folded ? .38 : 1) * dt;
      p.tilt = clamp((p.x-previousX)/dt * .00056,-.23,.23);
      p.x = clamp(p.x, 24, this.width - 24); p.y = clamp(p.y, 32, this.height - 28);
      this.crossRibbon();
      if (this.mode !== 'playing') return;
      if (!this.folded) this.fireClock -= dt;
      if (!this.folded && this.fireClock <= 0) {
        this.fireClock += (p.power > 0 ? .14 : .19) * [1,1.27,1.45][this.frame];
        const offsets = p.power > 0 ? [-.16, 0, .16] : this.frame === 2 ? [-.22,0,.22] : [0];
        for (const angle of offsets) this.bullets.push({ x: p.x, y: p.y - 25, vx: Math.sin(angle) * 470, vy: -Math.cos(angle) * 470, r: 4, pierce:this.frame === 1 });
        this.events.push({ type: 'shot' });
      }
      for (const bullet of [...this.bullets, ...this.hostile]) {
        bullet.x += (bullet.vx + (bullet.vy < 0 && bullet.r === 4 ? this.windAt(bullet.y)*.68 : 0)) * dt;
        bullet.y += bullet.vy * dt;
      }
      for (const enemy of this.enemies) {
        const mill = enemy.type === 'mill';
        enemy.age += dt;
        enemy.y += (mill && enemy.age > 2.15 && enemy.age < 4.9 ? 0 : enemy.speed * (mill && enemy.age >= 4.9 ? 3 : 1)) * dt;
        let drift = Math.sin(enemy.age * 1.7 + enemy.phase) * (enemy.type === 'dart' ? 21 : 45);
        if (enemy.style === 'line') drift = 0;
        if (enemy.style === 'arc') drift = (this.width - enemy.baseX*2) * (.5 - .5*Math.cos(enemy.age*.91));
        enemy.x = clamp(enemy.baseX + drift, enemy.r, this.width - enemy.r);
        if (enemy.type !== 'dart' && enemy.y > 20 && enemy.y < this.height * .7) {
          enemy.shot -= dt;
          if (enemy.shot <= 0 && Math.hypot(p.x-enemy.x,p.y-enemy.y)>68) {
            if (mill) {
              enemy.shot += 1.32;
              for (let i=0;i<8;i++) {
                const angle = enemy.age*.7 + i*Math.PI/4;
                this.hostile.push({x:enemy.x,y:enemy.y,vx:Math.cos(angle)*136,vy:Math.sin(angle)*136,r:5});
              }
            } else {
              enemy.shot += enemy.type === 'heavy' ? 1.5 : 2.2;
              const aim = Math.atan2(p.y - enemy.y, p.x - enemy.x);
              for (const offset of enemy.type === 'heavy' ? [-.28, 0, .28] : [0]) {
                const speed = 135 + Math.min(this.wave, 15) * 5;
                this.hostile.push({ x: enemy.x, y: enemy.y + 18, vx: Math.cos(aim + offset) * speed, vy: Math.sin(aim + offset) * speed, r: 5 });
              }
            }
          }
        }
        for (const bullet of this.bullets) {
          if (!bullet.dead && !enemy.dead && overlaps(bullet, enemy)) {
            enemy.hp--;
            if (bullet.pierce && enemy.hp <= 0) bullet.pierce = false;
            else bullet.dead = true;
            enemy.flash = .08;
            if (enemy.hp <= 0) this.destroy(enemy);
          }
        }
        enemy.flash = Math.max(0, (enemy.flash || 0) - dt);
        if (!enemy.dead && overlaps(p, enemy)) { enemy.dead = true; this.hit(); }
      }
      for (const bullet of this.hostile) if (!bullet.dead && overlaps(p, bullet)) { bullet.dead = true; this.hit('ink'); }
      for (const item of this.pickups) {
        item.age += dt; item.y += 68 * dt;
        item.x = clamp(item.x + this.windAt(item.y)*.3*dt, 17, this.width-17);
        const distance = Math.hypot(p.x - item.x, p.y - item.y);
        if (distance > 1 && distance < frame.reach) {
          const reach = Math.min(distance, 145 * dt);
          item.x += (p.x - item.x) / distance * reach;
          item.y += (p.y - item.y) / distance * reach;
        }
        if (this.mode === 'playing' && overlaps({ ...p, r: 22 }, item)) {
          item.dead = true;
          if (item.type === 'power') p.power = 10;
          if (item.type === 'shield') p.shield = 12;
          if (item.type === 'heart') { if (p.lives < 3) p.lives++; else this.score += 30; }
          this.events.push({ type: 'collect', item: item.type, x: item.x, y: item.y });
        }
      }
      const visible = item => !item.dead && item.y > -90 && item.y < this.height + 70 && item.x > -70 && item.x < this.width + 70;
      this.enemies = this.enemies.filter(visible); this.bullets = this.bullets.filter(visible);
      this.hostile = this.hostile.filter(visible); this.pickups = this.pickups.filter(visible);
      if (this.mission && this.mode === 'playing' && this.time >= this.mission.seconds-1e-8) {
        this.time = this.mission.seconds;
        this.mode = this.progress >= this.mission.need ? 'won' : 'over';
        if (!this.won) this.cause = 'miss';
        this.events.push({type:'over'});
      }
    }
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = { Flight, missions, frames, readLog };
  else window.PaperFlightCore = Object.freeze({ Flight, missions, frames, readLog });
})();
