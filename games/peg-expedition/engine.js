(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PegExpedition = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const W = 360, H = 440, DT = 1 / 120, MAX_SHOT = 11;
  const TYPES = ['stone', 'needle', 'ward', 'bloom', 'comet'];
  const RELICS = ['lens', 'satchel', 'seed', 'bell', 'feather', 'compass'];
  const PHASES = ['map', 'combat', 'shot', 'enemy', 'reward', 'rest', 'shop', 'event', 'won', 'lost'];
  const clone = x => JSON.parse(JSON.stringify(x));
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
  function hash(text) { let h = 2166136261; for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619); return h >>> 0; }
  function random(s) { let x = s.rng >>> 0; x ^= x << 13; x ^= x >>> 17; x ^= x << 5; s.rng = x >>> 0; return s.rng / 4294967296; }
  function pick(s, xs) { return xs[Math.floor(random(s) * xs.length)]; }
  function shuffle(s, xs) { const a = xs.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random(s) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function newRun(seed) {
    const seedText = String(seed == null ? Date.now() : seed).slice(0, 40);
    return { version: 1, seed: seedText, rng: hash(seedText) || 1, phase: 'map', act: 0, node: 0, hp: 110, maxHp: 110, gold: 30,
      deck: [{ id: 1, type: 'stone', level: 1 }, { id: 2, type: 'needle', level: 1 }, { id: 3, type: 'ward', level: 1 }, { id: 4, type: 'stone', level: 1 }], nextId: 5,
      relics: [], hand: [], draw: [], discard: [], enemies: [], pegs: [], shot: null, accumulator: 0, enemyTime: 0,
      turn: 0, block: 0, encounter: null, rewards: [], shop: null, last: null,
      stats: { shots: 0, hits: 0, damage: 0, refreshes: 0, wins: 0, nodes: 0 }, history: [] };
  }
  function routeOptions(s) {
    if (s.phase !== 'map') return [];
    if (s.node === 7) return [{ kind: 'boss', path: 'summit' }];
    if (s.node === 2) return [{ kind: 'rest', path: 'camp' }, { kind: 'shop', path: 'market' }];
    if (s.node === 4) return [{ kind: 'event', path: 'ruins' }, { kind: 'shop', path: 'market' }];
    return [{ kind: 'battle', path: 'grove' }, { kind: s.node === 0 || s.node === 3 || s.node === 6 ? 'elite' : 'battle', path: 'ridge' }];
  }
  function makeBoard(s) {
    const pegs = [];
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 7; col++) {
        const x = 39 + col * 45 + (row % 2 ? 12 : -5) + (random(s) - .5) * 10;
        const y = 86 + row * 40 + (random(s) - .5) * 9;
        pegs.push({ id: pegs.length, x, y, type: 'normal', active: true });
      }
    }
    // Critical and refresh pegs occur in every vertical third of the board.
    for (let band = 0; band < 3; band++) {
      const base = band * 14;
      pegs[base + 2 + Math.floor(random(s) * 4)].type = 'crit';
      pegs[base + 8 + Math.floor(random(s) * 5)].type = 'refresh';
    }
    pegs[51].type = 'refresh';
    return pegs;
  }
  function chooseRoute(s, i) {
    const choice = routeOptions(s)[i]; if (!choice) return false;
    s.encounter = clone(choice); s.last = null;
    if (['rest', 'shop', 'event'].includes(choice.kind)) {
      s.phase = choice.kind;
      if (choice.kind === 'shop') { const available = RELICS.filter(x => !s.relics.includes(x)); s.shop = { type: pick(s, TYPES), relic: available.length ? pick(s, available) : null, bought: [] }; }
      return true;
    }
    s.phase = 'combat'; s.pegs = makeBoard(s); s.turn = 0; s.block = 0; s.shot = null; s.accumulator = 0;
    s.draw = shuffle(s, s.deck.map(x => x.id)); s.hand = []; s.discard = []; fillHand(s);
    const boss = choice.kind === 'boss', elite = choice.kind === 'elite';
    const hp = boss ? 360 + s.act * 220 : 120 + s.node * 18 + s.act * 65 + (elite ? 80 : 0) + (choice.path === 'ridge' ? 12 : 0);
    s.enemies = [{ type: boss ? ['stag', 'moth', 'golem'][s.act] : ['mossling', 'inkwing', 'bramble', 'sentinel'][(s.node + s.act) % 4], hp, maxHp: hp, shield: 0, attack: (boss ? 7 : 4) + s.act * 2 + (elite ? 2 : 0), turn: 0 }];
    if (!boss && s.act > 0 && s.node === 5) s.enemies.push({ type: 'inkwing', hp: 45 + s.act * 20, maxHp: 45 + s.act * 20, shield: 0, attack: 3, turn: 0 });
    return true;
  }
  function fillHand(s) {
    while (s.hand.length < Math.min(3, s.deck.length)) {
      if (!s.draw.length) { s.draw = shuffle(s, s.discard); s.discard = []; }
      if (!s.draw.length) break;
      s.hand.push(s.draw.shift());
    }
  }
  function orbFor(s, id) { return s.deck.find(x => x.id === id); }
  function orbPower(orb) { const bases = { stone: 4, needle: 3, ward: 3, bloom: 3, comet: 5 }; return bases[orb.type] + (orb.level - 1) * 2; }
  function shotDamage(s, shot = s.shot) {
    if (!shot) return 0;
    const mult = shot.crit ? (shot.orb.type === 'needle' ? 3 : 2) + (s.relics.includes('lens') ? .5 : 0) : 1;
    return Math.round(shot.hits * orbPower(shot.orb) * mult + shot.bonus + (s.relics.includes('compass') && s.turn === 0 ? 12 : 0));
  }
  function launch(s, angle, handIndex = 0) {
    if (s.phase !== 'combat' || !Number.isFinite(angle) || !s.hand[handIndex]) return false;
    const id = s.hand.splice(handIndex, 1)[0], orb = clone(orbFor(s, id)); s.discard.push(id);
    angle = clamp(angle, -1.12, 1.12);
    s.shot = { x: W / 2, y: 26, vx: Math.sin(angle) * 430, vy: Math.cos(angle) * 430, time: 0, hits: 0, crit: false, bonus: 0, refreshes: 0, contacts: [], orb, trail: [], stall: 0, prevX: W / 2, prevY: 26 };
    s.phase = 'shot'; s.accumulator = 0; s.stats.shots++; return true;
  }
  function gust(s, direction) {
    const b = s.shot;
    if (s.phase !== 'shot' || !b || b.gust || ![-1, 1].includes(direction)) return false;
    b.gust = { direction, time: b.time };
    b.vx += direction * 250; b.vy -= 70;
    const speed = Math.hypot(b.vx, b.vy);
    if (speed > 760) { b.vx *= 760 / speed; b.vy *= 760 / speed; }
    return true;
  }
  function hitPeg(s, peg) {
    const b = s.shot; if (!b || !peg.active) return false;
    peg.active = false; b.hits++; s.stats.hits++;
    if (peg.type === 'crit') b.crit = true;
    if (peg.type === 'refresh') {
      b.refreshes++; s.stats.refreshes++;
      // A refresh restores ordinary/critical pegs; refresh pegs recharge between shots.
      for (const p of s.pegs) if (p.type !== 'refresh') p.active = true;
      if (s.relics.includes('bell')) b.bonus += 8;
    }
    return true;
  }
  function physicsStep(s) {
    const b = s.shot; if (!b) return;
    b.time += DT; b.vy += 420 * DT;
    const speed = Math.hypot(b.vx, b.vy); if (speed > 760) { b.vx *= 760 / speed; b.vy *= 760 / speed; }
    b.x += b.vx * DT; b.y += b.vy * DT;
    if (b.x < 10) { b.x = 10; b.vx = Math.abs(b.vx) * .82; }
    if (b.x > W - 10) { b.x = W - 10; b.vx = -Math.abs(b.vx) * .82; }
    if (b.y < 10) { b.y = 10; b.vy = Math.abs(b.vy) * .8 + 20; }
    const contacts = [];
    for (const p of s.pegs) {
      const dx = b.x - p.x, dy = b.y - p.y, dist = Math.hypot(dx, dy);
      // The 15px release margin only applies after a hit. Entering it on the
      // approach must not block the first collision at the 13px contact radius.
      if (b.contacts.includes(p.id)) {
        if (dist < 15) contacts.push(p.id);
        continue;
      }
      if (!p.active || dist >= 13) continue;
      contacts.push(p.id);
      const nx = dist > .001 ? dx / dist : 0, ny = dist > .001 ? dy / dist : -1;
      const dot = b.vx * nx + b.vy * ny;
      b.x = p.x + nx * 13.2; b.y = p.y + ny * 13.2;
      // Keep tangential momentum but return only a quarter of the normal
      // speed. This gives a clear bounce without pinning a shot near the top.
      if (dot < 0) { b.vx -= 1.25 * dot * nx; b.vy -= 1.25 * dot * ny; }
      // A small deterministic sideways impulse prevents balancing on a peg.
      if (Math.abs(b.vx) < 16) b.vx += (p.id % 2 ? 1 : -1) * 24;
      hitPeg(s, p);
    }
    b.contacts = contacts;
    if (Math.hypot(b.x - b.prevX, b.y - b.prevY) < .14) b.stall += DT; else b.stall = 0;
    b.prevX = b.x; b.prevY = b.y;
    if (b.stall > .65) { b.vx = b.x < W / 2 ? 100 : -100; b.vy = 160; b.stall = 0; }
    if (b.time > MAX_SHOT - 1) { b.vy = Math.max(b.vy, 300); b.y += 220 * DT; }
    if (b.time >= MAX_SHOT || b.y > H + 12) finishShot(s);
  }
  function damageEnemy(e, n) { const absorbed = Math.min(e.shield, n); e.shield -= absorbed; e.hp = Math.max(0, e.hp - (n - absorbed)); }
  function finishShot(s) {
    const b = s.shot; if (!b) return;
    const damage = shotDamage(s, b), target = s.enemies.find(e => e.hp > 0);
    if (target) damageEnemy(target, damage);
    if (b.orb.type === 'comet') for (const e of s.enemies) if (e !== target && e.hp > 0) damageEnemy(e, Math.floor(damage * .6));
    const healed = b.orb.type === 'bloom' ? Math.min(6 + b.orb.level, Math.floor(b.hits / 2), s.maxHp - s.hp) : 0;
    s.hp += healed;
    s.block = (b.orb.type === 'ward' ? Math.min(18, b.hits + b.orb.level * 2) : 0) + (s.relics.includes('feather') ? 5 : 0);
    s.last = { hits: b.hits, damage, crit: b.crit, healed, blocked: s.block, enemyDamage: 0, refreshes: b.refreshes };
    s.stats.damage += damage;
    s.shot = null;
    if (s.enemies.every(e => e.hp <= 0)) { winBattle(s); return; }
    s.phase = 'enemy'; s.enemyTime = 0;
  }
  function intent(e, act) {
    if (e.turn % 4 === 2) return { kind: 'guard', amount: 10 + act * 5 };
    return { kind: 'attack', amount: e.attack + (e.turn % 4 === 3 ? Math.ceil(e.attack * .6) : 0) };
  }
  function enemyTurn(s) {
    let damage = 0;
    for (const e of s.enemies) {
      if (e.hp <= 0) continue;
      const move = intent(e, s.act);
      if (move.kind === 'guard') e.shield += move.amount;
      else { const absorbed = Math.min(s.block, move.amount); s.block -= absorbed; damage += move.amount - absorbed; }
      e.turn++;
    }
    s.hp = Math.max(0, s.hp - damage); if (s.last) s.last.enemyDamage = damage;
    s.block = 0; s.turn++;
    if (s.hp === 0) { s.phase = 'lost'; return; }
    for (const p of s.pegs) if (p.type === 'refresh') p.active = true;
    if (s.pegs.filter(p => p.active).length < 8) for (const p of s.pegs) p.active = true;
    fillHand(s); s.phase = 'combat';
  }
  function advance(s, elapsed) {
    if (!Number.isFinite(elapsed) || elapsed <= 0 || !['shot', 'enemy'].includes(s.phase)) return;
    s.accumulator += Math.min(elapsed, 30);
    while (s.accumulator + 1e-10 >= DT && ['shot', 'enemy'].includes(s.phase)) {
      s.accumulator = Math.max(0, s.accumulator - DT);
      if (s.phase === 'shot') physicsStep(s);
      else { s.enemyTime += DT; if (s.enemyTime >= .8) enemyTurn(s); }
    }
    if (!['shot', 'enemy'].includes(s.phase)) s.accumulator = 0;
  }
  function addRelic(s, relic) {
    if (s.relics.includes(relic)) { s.gold += 25; return; }
    s.relics.push(relic);
    if (relic === 'satchel') { s.maxHp += 20; s.hp += 20; }
  }
  function winBattle(s) {
    s.stats.wins++; s.gold += s.encounter.kind === 'boss' ? 45 : s.encounter.kind === 'elite' ? 35 : s.encounter.path === 'ridge' ? 28 : 20;
    s.hp = Math.min(s.maxHp, s.hp + 6 + (s.relics.includes('seed') ? 5 : 0) + (s.encounter.path === 'grove' ? 3 : 0));
    s.phase = 'reward';
    const upgrades = s.deck.some(o => o.level < 3);
    const remaining = RELICS.filter(r => !s.relics.includes(r));
    s.rewards = [{ kind: upgrades ? 'upgrade' : 'heal' }, { kind: s.deck.length < 8 ? 'recruit' : 'gold', type: pick(s, TYPES) },
      s.encounter.kind !== 'battle' && remaining.length ? { kind: 'relic', type: pick(s, remaining) } : { kind: 'heal' }];
  }
  function advanceNode(s) {
    s.stats.nodes++; s.history.push({ act: s.act, node: s.node, kind: s.encounter.kind, path: s.encounter.path });
    s.node++; s.shot = null; s.last = null; s.rewards = []; s.shop = null;
    if (s.node === 8) { s.act++; s.node = 0; s.hp = Math.min(s.maxHp, s.hp + 28); }
    if (s.act === 3) { s.act = 2; s.node = 7; s.phase = 'won'; } else s.phase = 'map';
  }
  function upgrade(s, id) { const orb = orbFor(s, id); if (!orb || orb.level >= 3) return false; orb.level++; return true; }
  function takeReward(s, i, id) {
    if (s.phase !== 'reward' || !s.rewards[i]) return false;
    const r = s.rewards[i];
    if (r.kind === 'upgrade' && !upgrade(s, id)) return false;
    if (r.kind === 'recruit') s.deck.push({ id: s.nextId++, type: r.type, level: 1 });
    if (r.kind === 'heal') s.hp = Math.min(s.maxHp, s.hp + 30);
    if (r.kind === 'gold') s.gold += 30;
    if (r.kind === 'relic') addRelic(s, r.type);
    advanceNode(s); return true;
  }
  function rest(s, choice, id) {
    if (s.phase !== 'rest' || ![0, 1].includes(choice)) return false;
    if (choice === 1 && !upgrade(s, id)) return false;
    if (choice === 0) s.hp = Math.min(s.maxHp, s.hp + 40);
    advanceNode(s); return true;
  }
  const PRICES = Object.freeze({ heal: 20, upgrade: 30, recruit: 35, relic: 65, remove: 25 });
  // Check the primitive type before lookup so arrays/objects cannot coerce to IDs.
  const isShopKind = kind => typeof kind === 'string' && Object.hasOwn(PRICES, kind);
  function buy(s, kind, id) {
    if (!isShopKind(kind) || s.phase !== 'shop' || s.gold < PRICES[kind] || s.shop.bought.includes(kind)) return false;
    if (kind === 'upgrade' && !upgrade(s, id)) return false;
    if (kind === 'remove') { if (s.deck.length <= 2 || !orbFor(s, id)) return false; s.deck = s.deck.filter(x => x.id !== id); }
    if (kind === 'recruit') { if (s.deck.length >= 8) return false; s.deck.push({ id: s.nextId++, type: s.shop.type, level: 1 }); }
    if (kind === 'heal') { if (s.hp === s.maxHp) return false; s.hp = Math.min(s.maxHp, s.hp + 35); }
    if (kind === 'relic') { if (!s.shop.relic) return false; addRelic(s, s.shop.relic); }
    s.gold -= PRICES[kind]; s.shop.bought.push(kind); return true;
  }
  function leaveShop(s) { if (s.phase !== 'shop') return false; advanceNode(s); return true; }
  function eventChoice(s, i) {
    if (s.phase !== 'event' || ![0, 1].includes(i)) return false;
    if (i === 1) { if (s.hp <= 12) return false; s.hp -= 12; const available = RELICS.filter(r => !s.relics.includes(r)); if (available.length) addRelic(s, pick(s, available)); else s.gold += 45; }
    else s.gold += 30;
    advanceNode(s); return true;
  }
  const finite = (x, a, b) => typeof x === 'number' && Number.isFinite(x) && x >= a && x <= b;
  function valid(s) {
    if (!s || s.version !== 1 || !PHASES.includes(s.phase) || typeof s.seed !== 'string' || s.seed.length > 40 || !Number.isInteger(s.rng) || !finite(s.rng, 1, 4294967295)) return false;
    if (![s.act, s.node, s.nextId].every(Number.isInteger) || !finite(s.act, 0, 2) || !finite(s.node, 0, 7) || !finite(s.hp, 0, 130) || ![110, 130].includes(s.maxHp) || s.hp > s.maxHp || !finite(s.gold, 0, 100000) || !finite(s.nextId, 4, 1000)) return false;
    if (!Array.isArray(s.deck) || s.deck.length < 2 || s.deck.length > 8 || !s.deck.every(o => Number.isInteger(o.id) && o.id > 0 && o.id < s.nextId && TYPES.includes(o.type) && [1, 2, 3].includes(o.level)) || new Set(s.deck.map(o => o.id)).size !== s.deck.length) return false;
    if (!Array.isArray(s.relics) || s.relics.some(r => !RELICS.includes(r)) || new Set(s.relics).size !== s.relics.length) return false;
    if (!s.stats || !['shots', 'hits', 'damage', 'refreshes', 'wins', 'nodes'].every(k => Number.isInteger(s.stats[k]) && finite(s.stats[k], 0, 1e8))) return false;
    if (!Array.isArray(s.history) || s.history.length !== s.stats.nodes || s.history.length > 24 || s.stats.wins > 18 || s.history.some((h, i) => !h || h.act !== Math.floor(i / 8) || h.node !== i % 8 || !['battle', 'elite', 'boss', 'rest', 'shop', 'event'].includes(h.kind))) return false;
    if (s.phase === 'won' ? s.stats.nodes !== 24 || s.stats.wins !== 18 || s.act !== 2 || s.node !== 7 : s.stats.nodes !== s.act * 8 + s.node) return false;
    if (s.phase === 'lost' ? s.hp !== 0 : s.hp <= 0) return false;
    if (s.maxHp !== (s.relics.includes('satchel') ? 130 : 110)) return false;
    if (!finite(s.accumulator, 0, 31) || !finite(s.enemyTime, 0, 2) || !finite(s.turn, 0, 100000) || !finite(s.block, 0, 100)) return false;
    if (!['hand', 'draw', 'discard'].every(k => Array.isArray(s[k]) && s[k].length <= 8 && s[k].every(Number.isInteger))) return false;
    if (!Array.isArray(s.pegs) || s.pegs.length > 56 || s.pegs.some(p => !Number.isInteger(p.id) || !finite(p.id, 0, 55) || !finite(p.x, 0, W) || !finite(p.y, 0, H) || !['normal', 'crit', 'refresh'].includes(p.type) || typeof p.active !== 'boolean') || new Set(s.pegs.map(p => p.id)).size !== s.pegs.length) return false;
    if (!Array.isArray(s.enemies) || s.enemies.length > 2 || s.enemies.some(e => !['mossling', 'inkwing', 'bramble', 'sentinel', 'stag', 'moth', 'golem'].includes(e.type) || !finite(e.hp, 0, 2000) || !finite(e.maxHp, 1, 2000) || e.hp > e.maxHp || !finite(e.shield, 0, 100000) || !finite(e.attack, 0, 100) || !Number.isInteger(e.turn) || e.turn < 0)) return false;
    if (s.last && (!['hits', 'damage', 'healed', 'blocked', 'enemyDamage', 'refreshes'].every(k => finite(s.last[k], 0, 100000)) || typeof s.last.crit !== 'boolean')) return false;
    if (!Array.isArray(s.rewards) || s.rewards.length > 3 || s.rewards.some(r => !['upgrade', 'heal', 'recruit', 'gold', 'relic'].includes(r.kind) || r.kind === 'recruit' && !TYPES.includes(r.type) || r.kind === 'relic' && !RELICS.includes(r.type))) return false;
    if (s.shop && (!TYPES.includes(s.shop.type) || s.shop.relic !== null && !RELICS.includes(s.shop.relic) || !Array.isArray(s.shop.bought) || s.shop.bought.some(k => !isShopKind(k)))) return false;
    if (['combat', 'shot', 'enemy'].includes(s.phase)) {
      const ids = [...s.hand, ...s.draw, ...s.discard];
      if (ids.length !== s.deck.length || new Set(ids).size !== ids.length || ids.some(id => !orbFor(s, id)) || s.pegs.length !== 56 || !s.enemies.length) return false;
      if (s.phase === 'combat' && s.hand.length < 1) return false;
    }
    if (s.phase === 'shot') {
      const b = s.shot;
      if (b && b.gust !== undefined && (!b.gust || ![-1,1].includes(b.gust.direction) || !finite(b.gust.time,0,b.time))) return false;
      if (!b || !finite(b.x, -20, W + 20) || !finite(b.y, -20, H + 20) || !finite(b.vx, -1000, 1000) || !finite(b.vy, -1000, 1000) || !finite(b.time, 0, MAX_SHOT + .1) || !Number.isInteger(b.hits) || !finite(b.hits, 0, 1000) || !Array.isArray(b.contacts) || b.contacts.some(x => !Number.isInteger(x)) || !b.orb || !TYPES.includes(b.orb.type) || ![1, 2, 3].includes(b.orb.level) || !finite(b.bonus, 0, 1000) || !finite(b.refreshes, 0, 56) || !finite(b.stall, 0, 1) || !finite(b.prevX, -20, W + 20) || !finite(b.prevY, -20, H + 20) || typeof b.crit !== 'boolean') return false;
    } else if (s.shot !== null) return false;
    if (['map', 'won', 'lost'].includes(s.phase)) return true;
    return s.encounter && ['battle', 'elite', 'boss', 'rest', 'shop', 'event'].includes(s.encounter.kind) && ['summit', 'camp', 'market', 'ruins', 'grove', 'ridge'].includes(s.encounter.path) && (s.phase !== 'shop' || !!s.shop) && (s.phase !== 'reward' || s.rewards.length === 3);
  }
  function serialize(s) { const data = clone(s); return JSON.stringify({ version: 1, checksum: hash(JSON.stringify(data)), data }); }
  function restore(raw) { try { if (typeof raw !== 'string' || raw.length > 200000) return null; const x = JSON.parse(raw); if (x.version !== 1 || hash(JSON.stringify(x.data)) !== x.checksum || !valid(x.data)) return null; return clone(x.data); } catch (_) { return null; } }
  return { W, H, DT, MAX_SHOT, TYPES, RELICS, PRICES, newRun, routeOptions, chooseRoute, orbFor, orbPower, launch, gust, hitPeg, shotDamage, advance, intent, takeReward, rest, buy, leaveShop, eventChoice, serialize, restore, valid, clone };
});
