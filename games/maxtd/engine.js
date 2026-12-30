(function (root) {
  'use strict';
  const COLS = 20, ROWS = 13;
  const ENTRY = { x: 0, y: 6 }, EXIT = { x: 19, y: 6 };
  const RULES = Object.freeze({ startingFunds: 1000, damageBonusCap: 2, attackSpeedBonusCap: 2, slowCap: 0.7, enemyHpGrowth: 1.15, smallEnemySpeed: 2.64, bigEnemySpeed: 1.6 });
  // Clockwise on the screen: E, SE, S, SW, W, NW, N, NE.
  const directionIndex = angle => ((Math.round(angle / (Math.PI / 4)) % 8) + 8) % 8;
  const WEAPON_LENGTH = Object.freeze({ rifle: 29, sniper: 36, rocket: 31, disruptor: 25 });
  function weaponPose(type, facing) {
    const angle = facing * Math.PI / 4, dx = Math.cos(angle), dy = Math.sin(angle);
    return { x: 50 + dx * 6 - dy * (Math.abs(dx) < .1 ? 24 : 0), y: 49 + dx * 4, angle, length: WEAPON_LENGTH[type] || 0 };
  }
  function muzzle(b) {
    const pose = weaponPose(b.type, b.facing ?? directionIndex(b.angle || 0));
    return { x: b.x + .5 + (pose.x - 50 + Math.cos(pose.angle) * pose.length) * .0132,
      y: b.y + .5 + (pose.y - 58 + Math.sin(pose.angle) * pose.length) * .0132 };
  }
  const TYPES = {
    wall: { name: '沙袋墙', role: '基础工事', cost: 8, color: '#b49b75', description: '占据一格，改变敌人路线。可全额回收，随时重塑你的迷宫。' },
    rifle: { name: '突击手', role: '快速单体射击', cost: 55, color: '#728668', damage: 11, range: 2.8, interval: 0.62, description: '稳定、快速的单体火力。让敌人在射程里多绕几步，收益就多一点。' },
    sniper: { name: '狙击手', role: '慢速高伤单体', cost: 100, color: '#668a98', damage: 68, range: 5.2, interval: 1.95, description: '瞄准后对单个目标造成高额伤害，射击间隔较长。适合远距离打击高血量敌人。' },
    rocket: { name: '火箭兵', role: '群体范围伤害', cost: 125, color: '#b87854', damage: 29, range: 3.9, interval: 2.3, radius: 1.35, description: '肩扛火箭弹，轰击一片区域。与减速搭配，对密集敌群尤其有效。' },
    disruptor: { name: '信息兵', role: '群体伤害与减速', cost: 90, color: '#8d7b9d', damage: 5, range: 3.4, interval: 1.8, radius: 1.65, slow: 0.25, description: '发射干扰弹，造成少量范围伤害，并使敌人减速 25%，持续 2.6 秒。' },
    damage: { name: '军工研究所', role: '全局伤害 +15%', cost: 150, color: '#b77c56', support: 'damage', effect: 0.15, description: '所有攻击单位的伤害提高 15%。每次升级额外增加 15%，多个研究所累加，全局伤害增益上限为 200%。' },
    speed: { name: '科技研究所', role: '全局攻速 +20%', cost: 160, color: '#768d74', support: 'speed', effect: 0.2, description: '所有攻击单位的攻速提高 20%。多个研究所累加，全局攻速增益上限为 200%。' },
    slow: { name: '科学中心', role: '全局减速效果 +20%', cost: 140, color: '#827b9f', support: 'slow', effect: 0.2, description: '干扰弹的减速强度提高 20%。多个科学中心累加，敌人最终减速比例上限为 70%。' }
  };
  const key = (x, y) => y * COLS + x;
  const valid = (x, y) => Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0 && x < COLS && y < ROWS;
  const neighbors = (x, y) => [[x + 1, y], [x, y - 1], [x, y + 1], [x - 1, y]].filter(([a, b]) => valid(a, b));
  const reserved = (x, y) => (x === ENTRY.x && y === ENTRY.y) || (x === EXIT.x && y === EXIT.y);
  const SAVE_FIELDS = ['money', 'lives', 'wave', 'cleared', 'kills', 'status', 'time', 'buildings', 'enemies', 'shots', 'queue', 'spawnTimer', 'spawned', 'totalInWave', 'nextId', 'autoWaves'];
  // Fill cells between pointer samples so fast mouse/touch strokes have no gaps.
  function gridLine(from, to) {
    if (!from || !to || !valid(from.x, from.y) || !valid(to.x, to.y)) return [];
    let { x, y } = from;
    const dx = Math.abs(to.x - x), dy = -Math.abs(to.y - y), sx = x < to.x ? 1 : -1, sy = y < to.y ? 1 : -1;
    let error = dx + dy;
    const cells = [];
    while (true) {
      cells.push({ x, y });
      if (x === to.x && y === to.y) return cells;
      const twice = error * 2;
      if (twice >= dy) { error += dy; x += sx; }
      if (twice <= dx) { error += dx; y += sy; }
    }
  }

  class Game {
    constructor({ starter = true } = {}) {
      this.money = RULES.startingFunds; this.lives = 20; this.wave = 0; this.cleared = 0; this.kills = 0;
      this.status = 'prep'; this.time = 0; this.buildings = []; this.enemies = []; this.shots = []; this.effects = []; this.events = [];
      this.queue = []; this.spawnTimer = 0; this.spawned = 0; this.totalInWave = 0; this.nextId = 1; this.revision = 0;
      this.autoWaves = true; this.tactical = false;
      if (starter) {
        for (const [type, x, y] of [['rifle', 5, 5], ['sniper', 12, 7], ['wall', 6, 3], ['wall', 6, 4], ['wall', 6, 5], ['wall', 12, 8]]) {
          this.buildings.push(this.makeBuilding(type, x, y));
        }
      }
      this.recalculate();
    }
    save() {
      return JSON.parse(JSON.stringify({ version: 1, tactical:this.tactical, ...Object.fromEntries(SAVE_FIELDS.map(name => [name, this[name]])) }));
    }
    static restore(data) {
      // Treat browser storage as untrusted. Rebuild derived paths/buffs, never prototypes.
      try {
        const n = (value, min = 0, max = Number.MAX_VALUE) => Number.isFinite(value) && value >= min && value <= max;
        const int = (value, min = 0, max = Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(value) && n(value, min, max);
        const check = condition => { if (!condition) throw new Error('Invalid saved battle'); };
        check(data && data.version === 1 && ['prep', 'wave'].includes(data.status));
        for (const name of ['money', 'kills', 'nextId']) check(int(data[name], name === 'nextId' ? 1 : 0));
        check(int(data.lives, 1, 20) && int(data.wave, 0, 500) && int(data.cleared, 0, data.wave));
        check(data.cleared === data.wave - (data.status === 'wave' ? 1 : 0));
        check(n(data.time) && n(data.spawnTimer, -Number.MAX_VALUE, 1) && typeof data.autoWaves === 'boolean');
        check(int(data.spawned, 0, 76) && int(data.totalInWave, 0, 76));
        for (const [name, max] of [['buildings', COLS * ROWS - 2], ['enemies', 76], ['shots', 1024], ['queue', 76]]) check(Array.isArray(data[name]) && data[name].length <= max);
        check(data.spawned + data.queue.length === data.totalInWave && data.enemies.length <= data.spawned);
        check(data.queue.every(type => type === 'small' || type === 'big'));
        const ids = new Set(), occupied = new Set();
        const identity = item => { check(int(item.id, 1, data.nextId - 1) && !ids.has(item.id)); ids.add(item.id); };
        for (const b of data.buildings) {
          identity(b);
          check(Object.hasOwn(TYPES, b.type) && valid(b.x, b.y) && !reserved(b.x, b.y) && !occupied.has(key(b.x, b.y)));
          occupied.add(key(b.x, b.y));
          check(int(b.level, 1, b.type === 'wall' ? 1 : 3) && int(b.spent, TYPES[b.type].cost));
          check(n(b.cooldown, 0, 3) && n(b.angle, -Math.PI, Math.PI) && int(b.facing, 0, 7) && n(b.flash, 0, .12));
        }
        for (const e of data.enemies) {
          identity(e);
          check(['small', 'big'].includes(e.type) && n(e.x, .5, COLS - .5) && n(e.y, .5, ROWS - .5));
          check(valid(e.toX, e.toY) && !occupied.has(key(e.toX, e.toY)) && !occupied.has(key(Math.floor(e.x), Math.floor(e.y))));
          check(n(e.hp, Number.MIN_VALUE) && n(e.maxHp, e.hp) && n(e.speed, 0, 3) && n(e.slow, 0, RULES.slowCap));
          check(n(e.slowTime, 0, 2.6) && n(e.hit, 0, .16) && n(e.phase) && int(e.reward, 0, 23));
        }
        for (const s of data.shots) {
          check(n(s.x, -1, COLS + 1) && n(s.y, -1, ROWS + 1) && n(s.tx, 0, COLS) && n(s.ty, 0, ROWS));
          check(n(s.duration, .01, 1) && n(s.time, 0, s.duration) && typeof s.isSlow === 'boolean');
          check(s.stats && ['damage', 'range', 'interval', 'radius', 'slow', 'effect'].every(k => n(s.stats[k])));
        }
        if (data.status === 'prep') check(!data.enemies.length && !data.queue.length && !data.shots.length);
        const game = new Game({ starter: false });
        for (const name of SAVE_FIELDS) game[name] = JSON.parse(JSON.stringify(data[name]));
        // Focus is optional. A damaged marker must not cost the entire battle.
        for (const b of game.buildings) {
          if (!game.canFocus(b, b.focus)) delete b.focus;
        }
        game.tactical=data.tactical===true;
        game.recalculate();
        check(Number.isFinite(game.field[key(ENTRY.x, ENTRY.y)]));
        check(game.enemies.every(e => Number.isFinite(game.field[key(e.toX, e.toY)])));
        return game;
      } catch { return null; }
    }
    makeBuilding(type, x, y) { return { id: this.nextId++, type, x, y, level: 1, spent: TYPES[type].cost, cooldown: 0.15, angle: 0, facing: 0, flash: 0 }; }
    buildingAt(x, y) { return this.buildings.find(b => b.x === x && b.y === y); }
    distanceField(blocks = this.buildings) {
      const occupied = new Set(blocks.map(b => key(b.x, b.y)));
      const d = Array(COLS * ROWS).fill(Infinity), queue = [[EXIT.x, EXIT.y]];
      d[key(EXIT.x, EXIT.y)] = 0;
      for (let i = 0; i < queue.length; i++) {
        const [x, y] = queue[i];
        for (const [nx, ny] of neighbors(x, y)) {
          const k = key(nx, ny);
          if (!occupied.has(k) && d[k] === Infinity) { d[k] = d[key(x, y)] + 1; queue.push([nx, ny]); }
        }
      }
      return d;
    }
    recalculate() { this.field = this.distanceField(); this.buffs = this.getBuffs(); this.revision++; }
    getBuffs() {
      const result = { damage: 0, speed: 0, slow: 0 };
      for (const b of this.buildings) { const t = TYPES[b.type]; if (t.support) result[t.support] += t.effect * b.level; }
      result.damage = Math.min(RULES.damageBonusCap, result.damage);
      result.speed = Math.min(RULES.attackSpeedBonusCap, result.speed);
      return result;
    }
    stats(b) {
      const t = TYPES[b.type], lv = b.level - 1;
      return { damage: (t.damage || 0) * 1.65 ** lv * (1 + this.buffs.damage), range: (t.range || 0) + lv * 0.22,
        interval: (t.interval || 1) / ((1 + 0.12 * lv) * (1 + this.buffs.speed)), radius: t.radius || 0,
        slow: Math.min(RULES.slowCap, (t.slow || 0) * (1 + this.buffs.slow)), effect: (t.effect || 0) * b.level };
    }
    placement(type, x, y) {
      if (this.status === 'over') return { ok: false, code: 'ended', reason: '本次守卫已结束，开始新的挑战吧。' };
      if (!TYPES[type] || !valid(x, y)) return { ok: false, code: 'invalidCell', reason: '请在方格内选择部署位置。' };
      if (reserved(x, y)) return { ok: false, code: 'reserved', reason: '入口和指挥部需要保持畅通。' };
      if (this.buildingAt(x, y)) return { ok: false, code: 'occupied', reason: '这里已有单位，点击可查看或升级。' };
      if (this.enemies.some(e => (Math.floor(e.x) === x && Math.floor(e.y) === y) || (e.toX === x && e.toY === y))) return { ok: false, code: 'enemyPassing', reason: '敌人正在通过这里，请稍后部署。' };
      if (this.money < TYPES[type].cost) return { ok: false, code: 'funds', params: { needed: TYPES[type].cost - this.money }, reason: `经费不足，还需要 ${TYPES[type].cost - this.money}。` };
      const field = this.distanceField([...this.buildings, { x, y }]);
      if (!Number.isFinite(field[key(ENTRY.x, ENTRY.y)])) return { ok: false, code: 'blockedPath', reason: '不能完全封路！请留出一条通往指挥部的路线。' };
      if (this.enemies.some(e => !Number.isFinite(field[key(e.toX ?? Math.floor(e.x), e.toY ?? Math.floor(e.y))]))) return { ok: false, code: 'trappedEnemy', reason: '这会困住场上的敌人，请留出出口。' };
      return { ok: true, field };
    }
    place(type, x, y) {
      const p = this.placement(type, x, y); if (!p.ok) return p;
      const building = this.makeBuilding(type, x, y); this.buildings.push(building); this.money -= TYPES[type].cost;
      this.recalculate(); this.events.push({ type: 'build' }); return { ok: true, building };
    }
    upgradeCost(b) { return Math.round(TYPES[b.type].cost * (0.75 + b.level * 0.35)); }
    upgrade(id) {
      const b = this.buildings.find(b => b.id === id);
      if (!b || b.type === 'wall' || b.level >= 3 || this.status === 'over') return { ok: false, code: 'noUpgrade', reason: '该单位无法继续升级。' };
      const cost = this.upgradeCost(b); if (this.money < cost) return { ok: false, code: 'funds', params: { needed: cost - this.money }, reason: `经费不足，还需要 ${cost - this.money}。` };
      this.money -= cost; b.spent += cost; b.level++; this.recalculate(); this.events.push({ type: 'upgrade' }); return { ok: true };
    }
    sellValue(b) { return b.type === 'wall' ? b.spent : Math.floor(b.spent * 0.75); }
    sell(id) {
      const b = this.buildings.find(b => b.id === id);
      if (!b || this.status === 'over') return { ok: false, code: 'noSell', reason: '无法回收该单位。' };
      const refund = this.sellValue(b); this.money += refund; this.buildings = this.buildings.filter(item => item.id !== id);
      this.recalculate(); this.events.push({ type: 'sell' }); return { ok: true, refund };
    }
    path(x = ENTRY.x, y = ENTRY.y, field = this.field) {
      if (!valid(x, y) || !Number.isFinite(field[key(x, y)])) return [];
      const result = [{ x, y }];
      for (let i = 0; i < COLS * ROWS && (x !== EXIT.x || y !== EXIT.y); i++) {
        const n = this.nextCell(x, y, field); if (!n) break;
        [x, y] = n; result.push({ x, y });
      }
      return result;
    }
    nextCell(x, y, field = this.field) {
      return neighbors(x, y).filter(([nx, ny]) => field[key(nx, ny)] < field[key(x, y)]).sort((a, b) => field[key(...a)] - field[key(...b)])[0];
    }
    formation(wave) {
      if (!this.tactical || wave < 3) return 'line';
      return wave % 5 === 0 ? 'elite' : wave % 2 ? 'mixed' : 'vanguard';
    }
    waveInfo(wave = this.wave + 1) {
      const count = Math.min(76, 8 + wave * 2);
      const big = wave < 3 ? 0 : Math.min(Math.floor(count * 0.46), 1 + Math.floor((wave - 3) / 2));
      const multiplier = RULES.enemyHpGrowth ** Math.max(0, wave - 1);
      return { wave, count, big, small: count - big, multiplier, smallHp: 42 * multiplier, bigHp: 210 * multiplier, reward: 24 + wave * 3 };
    }
    startWave() {
      if (this.status !== 'prep') return false;
      this.wave++; const info = this.waveInfo(this.wave);
      this.queue = [];
      for (let i = 0; i < info.count; i++) this.queue.push(i >= info.count - info.big ? 'big' : 'small');
      const formation = this.formation(this.wave);
      if (formation === 'vanguard' || formation === 'elite') this.queue.reverse();
      if (formation === 'mixed') {
        this.queue = Array(info.small).fill('small');
        for (let k=0;k<info.big;k++) this.queue.splice(k*2+1,0,'big');
      }
      this.totalInWave = info.count; this.spawned = 0; this.spawnTimer = 0.35; this.status = 'wave';
      this.events.push({ type: 'wave', wave: this.wave }); return true;
    }
    spawn(type) {
      const big = type === 'big', info = this.waveInfo(this.wave), hp = big ? info.bigHp * (this.formation(this.wave)==='elite'?1.5:1) : info.smallHp;
      const enemy = { id: this.nextId++, type, x: ENTRY.x + 0.5, y: ENTRY.y + 0.5, toX: ENTRY.x, toY: ENTRY.y, hp, maxHp: hp,
        speed: big ? RULES.bigEnemySpeed : RULES.smallEnemySpeed, slow: 0, slowTime: 0, hit: 0, phase: this.nextId * 2.7, reward: big ? 23 : 8 };
      this.enemies.push(enemy); this.spawned++; return enemy;
    }
    hurt(e, damage) {
      if (e.hp <= 0) return;
      e.hp -= damage; e.hit = 0.16;
      if (e.hp <= 0) {
        this.money += e.reward; this.kills++;
        this.effects.push({ type: 'pop', x: e.x, y: e.y, life: 0.45, maxLife: 0.45, big: e.type === 'big', reward: e.reward });
        this.events.push({ type: 'kill', big: e.type === 'big' });
      }
    }
    splash(x, y, stats, isSlow) {
      for (const e of this.enemies) {
        if (e.hp > 0 && Math.hypot(e.x - x, e.y - y) <= stats.radius + (e.type === 'big' ? 0.23 : 0.14)) {
          this.hurt(e, stats.damage);
          if (isSlow) { e.slow = Math.max(e.slow, stats.slow); e.slowTime = 2.6; }
        }
      }
      this.effects.push({ type: isSlow ? 'pulse' : 'blast', x, y, radius: stats.radius, life: 0.5, maxLife: 0.5 });
      this.events.push({ type: isSlow ? 'pulse' : 'blast' });
    }
    canFocus(b, cell) {
      return !!(b && TYPES[b.type].damage && cell && valid(cell.x,cell.y) &&
        (cell.x !== b.x || cell.y !== b.y) &&
        Math.hypot(cell.x - b.x, cell.y - b.y) <= this.stats(b).range);
    }
    setFocus(id, cell) {
      const b = this.buildings.find(b=>b.id===id);
      if (this.status==='over' || !this.canFocus(b,cell)) return {ok:false};
      if (b.focus?.x===cell.x && b.focus.y===cell.y) delete b.focus;
      else b.focus = {x:cell.x,y:cell.y};
      this.revision++;
      return {ok:true};
    }
    target(b, range) {
      let best=null, priority=false, distance=Infinity;
      for (const e of this.enemies) {
        if (e.hp<=0 || Math.hypot(e.x-b.x-.5, e.y-b.y-.5)>range) continue;
        const marked=!!b.focus && Math.hypot(e.x-b.focus.x-.5,e.y-b.focus.y-.5)<=1;
        const remaining=this.field[key(e.toX,e.toY)] + Math.hypot(e.toX+.5-e.x,e.toY+.5-e.y);
        if (!best || (marked && !priority) || (marked===priority && remaining<distance)) {
          best=e; priority=marked; distance=remaining;
        }
      }
      return best;
    }
    aim(b, target) {
      b.angle = Math.atan2(target.y - b.y - .5, target.x - b.x - .5);
      b.facing = directionIndex(b.angle);
    }
    attack(b, target, stats) {
      this.aim(b, target);
      const origin = muzzle(b);
      b.flash = 0.12;
      if (b.type === 'rifle' || b.type === 'sniper') {
        const sniper = b.type === 'sniper', life = sniper ? .22 : .12;
        this.hurt(target, stats.damage);
        this.effects.push({ type: sniper ? 'beam' : 'bullet', ...origin, tx: target.x, ty: target.y, life, maxLife: life });
      } else {
        this.shots.push({ ...origin, tx: target.x, ty: target.y, time: 0, duration: 0.34, stats, isSlow: b.type === 'disruptor' });
      }
      this.events.push({ type: 'shot', weapon: b.type });
    }
    update(dt) {
      if (this.status !== 'wave') return;
      dt = Math.max(0, Math.min(dt, 0.05)); this.time += dt;
      this.effects = this.effects.filter(f => (f.life -= dt) > 0);
      this.spawnTimer -= dt;
      if (this.queue.length && this.spawnTimer <= 0) { this.spawn(this.queue.shift()); this.spawnTimer = Math.max(0.25, 0.72 - this.wave * 0.006); }
      for (const e of this.enemies) {
        if (e.hp <= 0) continue;
        e.hit = Math.max(0, e.hit - dt); e.slowTime = Math.max(0, e.slowTime - dt); if (!e.slowTime) e.slow = 0;
        let distance = e.speed * (1 - e.slow) * dt;
        for (let n = 0; n < 6 && distance > 0; n++) {
          const tx = e.toX + 0.5, ty = e.toY + 0.5, len = Math.hypot(tx - e.x, ty - e.y);
          if (len <= distance + 0.000001) {
            e.x = tx; e.y = ty; distance -= len;
            if (e.toX === EXIT.x && e.toY === EXIT.y) { e.escaped = true; this.lives = Math.max(0, this.lives - (e.type === 'big' ? 3 : 1)); this.events.push({ type: 'leak' }); break; }
            const next = this.nextCell(e.toX, e.toY); if (!next) break; [e.toX, e.toY] = next;
          } else { e.x += (tx - e.x) / len * distance; e.y += (ty - e.y) / len * distance; distance = 0; }
        }
      }
      this.enemies = this.enemies.filter(e => e.hp > 0 && !e.escaped);
      if (this.lives <= 0) { this.status = 'over'; this.events.push({ type: 'over' }); return; }
      for (const b of this.buildings) {
        b.flash = Math.max(0, b.flash - dt); b.cooldown = Math.max(0, b.cooldown - dt);
        if (!TYPES[b.type].damage) continue;
        const stats = this.stats(b);
        const target = this.target(b, stats.range);
        if (target) {
          // Hold the firing pose through the flash; track the next target while reloading.
          if (!b.flash) this.aim(b, target);
          if (!b.cooldown) { this.attack(b, target, stats); b.cooldown = stats.interval; }
        }
      }
      for (const shot of this.shots) { shot.time += dt; if (shot.time >= shot.duration) this.splash(shot.tx, shot.ty, shot.stats, shot.isSlow); }
      this.shots = this.shots.filter(s => s.time < s.duration);
      this.enemies = this.enemies.filter(e => e.hp > 0);
      if (!this.queue.length && !this.enemies.length && !this.shots.length) {
        this.cleared = this.wave; const bonus = this.waveInfo(this.wave).reward; this.money += bonus; this.status = 'prep';
        this.effects = []; this.events.push({ type: 'clear', wave: this.wave, bonus });
        if (this.autoWaves) this.startWave();
      }
    }
    drainEvents() { const events = this.events; this.events = []; return events; }
  }
  const api = { Game, TYPES, RULES, COLS, ROWS, ENTRY, EXIT, key, directionIndex, weaponPose, muzzle, gridLine };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.PaperTD = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
