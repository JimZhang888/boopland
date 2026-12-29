(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PaperBeast = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const W = 7, H = 6, VERSION = 1;
  const JOBS = ['fold', 'quill', 'thread', 'glow'];
  const TRAITS = ['sturdy', 'sharp', 'swift', 'farsight', 'tender', 'wax', 'barbed', 'mossy', 'armored', 'spirited', 'hollow', 'guardian'];
  const SKILLS = {
    crease: { job: 'fold', cost: 1, range: 1, power: 2, type: 'hit' },
    shelter: { job: 'fold', cost: 1, range: 0, power: 6, type: 'shield' },
    ram: { job: 'fold', cost: 2, range: 1, power: 4, type: 'hit', stun: true },
    hook: { job: 'fold', cost: 2, range: 3, power: 1, type: 'hit', pull: 1 },
    dart: { job: 'quill', cost: 1, range: 4, power: 0, type: 'hit' },
    vault: { job: 'quill', cost: 1, range: 3, type: 'jump' },
    fan: { job: 'quill', cost: 2, range: 3, power: 1, type: 'hit', area: 1 },
    pin: { job: 'quill', cost: 2, range: 4, power: 3, type: 'hit', root: true },
    tangle: { job: 'thread', cost: 1, range: 3, power: -1, type: 'hit', root: true },
    mend: { job: 'thread', cost: 1, range: 3, power: 6, type: 'heal' },
    quilt: { job: 'thread', cost: 2, range: 3, power: 5, type: 'heal', area: 1 },
    gust: { job: 'thread', cost: 1, range: 3, power: -1, type: 'hit', push: 2 },
    ember: { job: 'glow', cost: 1, range: 3, power: 1, type: 'hit' },
    ward: { job: 'glow', cost: 1, range: 3, power: 5, type: 'shield' },
    blossom: { job: 'glow', cost: 2, range: 3, power: 3, type: 'hit', area: 1 },
    sunrise: { job: 'glow', cost: 3, range: 2, power: 7, type: 'hit', area: 2 }
  };
  const STARTERS = { fold: ['crease', 'shelter'], quill: ['dart', 'vault'], thread: ['tangle', 'mend'], glow: ['ember', 'ward'] };
  const BASE = { fold: [24, 4, 2], quill: [19, 4, 3], thread: [21, 3, 3], glow: [20, 4, 2] };
  // Check primitive types before any property lookup: ['sunrise'] coerces to a
  // valid object key, but cannot be selected as the string 'sunrise' by the UI.
  const enumId = (value, allowed) => typeof value === 'string' && allowed.includes(value);
  const skillId = value => typeof value === 'string' && Object.hasOwn(SKILLS, value);
  const ENEMIES = ['cutter', 'blot', 'wisp', 'boss'];
  const MAPS = [
    ['.......', '...#...', '..c..n.', '...i...', '.n...c.', '.......'],
    ['.......', '..n.c..', '.#...#.', '..i.i..', '...n...', '.......'],
    ['.......', '.c...c.', '...#...', '.i...i.', '..n.n..', '.......'],
    ['.......', '..c.c..', '.#...#.', '...i...', '.n...n.', '.......']
  ];
  const clone = o => JSON.parse(JSON.stringify(o));
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const dist = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
  const inside = (x, y) => Number.isInteger(x) && Number.isInteger(y) && x >= 0 && x < W && y >= 0 && y < H;
  const same = (a, b) => a.x === b.x && a.y === b.y;
  const fail = error => ({ ok: false, error });
  const ok = () => ({ ok: true });
  const has = (u, t) => u.traits?.includes(t);
  function random(s) { s.rng = (Math.imul(s.rng, 1664525) + 1013904223) >>> 0; return s.rng / 4294967296; }
  const pick = (s, a) => a[Math.floor(random(s) * a.length)];
  function normalizeSeed(seed) {
    if (typeof seed === 'number' && Number.isFinite(seed)) return seed >>> 0;
    let h = 2166136261;
    for (const c of String(seed || 'paper-garden')) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return h >>> 0;
  }
  function stats(beast) {
    const b = BASE[beast.job], g = beast.genes;
    return { maxHp: b[0] + g[0] * 2 + (has(beast, 'sturdy') ? 5 : 0) - (has(beast, 'hollow') ? 3 : 0),
      attack: b[1] + g[1] + (has(beast, 'sharp') ? 1 : 0) + (has(beast, 'hollow') ? 2 : 0),
      speed: b[2] + Math.floor(g[2] / 2) + (has(beast, 'swift') ? 1 : 0),
      maxAp: 3 + (has(beast, 'spirited') ? 1 : 0), heal: g[3] + (has(beast, 'tender') ? 2 : 0),
      range: has(beast, 'farsight') ? 1 : 0 };
  }
  function newGame(seed) {
    const n = normalizeSeed(seed);
    const s = { version: VERSION, seed: n, rng: n, nextId: 5, generation: 1, cleared: 0, phase: 'camp',
      archive: [], roster: [1, 2, 3, 4], battle: null, rewards: [], history: [], turns: 0 };
    const traits = [['sturdy', 'guardian'], ['swift', 'farsight'], ['tender', 'mossy'], ['wax', 'sharp']];
    JOBS.forEach((job, i) => s.archive.push({ id: i + 1, generation: 1, job,
      genes: Array.from({ length: 4 }, () => Math.floor(random(s) * 3)), traits: traits[i], skills: STARTERS[job].slice(), parents: [] }));
    return s;
  }
  const beastById = (s, id) => s.archive.find(b => b.id === id);
  const unitById = (s, id) => s.battle?.units.find(b => b.id === id);
  const occupied = (b, x, y, ignore) => b.units.find(u => u.hp > 0 && u.id !== ignore && u.x === x && u.y === y);
  function pathTo(b, u, x, y, limit = Infinity) {
    if (!inside(x, y) || b.map[y][x] === '#' || occupied(b, x, y, u.id)) return null;
    const queue = [{ x: u.x, y: u.y, cost: 0, path: [] }], seen = new Map();
    while (queue.length) {
      queue.sort((a, c) => a.cost - c.cost);
      const at = queue.shift(), key = at.x + ',' + at.y;
      if (seen.has(key)) continue;
      seen.set(key, at.cost);
      if (at.x === x && at.y === y) return { cost: at.cost, path: at.path };
      for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
        const nx = at.x + dx, ny = at.y + dy;
        if (!inside(nx, ny) || b.map[ny][nx] === '#' || occupied(b, nx, ny, u.id)) continue;
        const cost = at.cost + (b.map[ny][nx] === 'i' && !has(u, 'wax') ? 2 : 1);
        if (cost <= limit && !seen.has(nx + ',' + ny)) queue.push({ x: nx, y: ny, cost, path: at.path.concat({ x: nx, y: ny }) });
      }
    }
    return null;
  }
  function lineOfSight(b, a, t) {
    // Supercover ray: a fold also blocks diagonal corner shots.
    let x = a.x, y = a.y;
    const dx = t.x - x, dy = t.y - y, nx = Math.abs(dx), ny = Math.abs(dy), sx = Math.sign(dx), sy = Math.sign(dy);
    let ix = 0, iy = 0;
    while (ix < nx || iy < ny) {
      const v = (1 + 2 * ix) * ny - (1 + 2 * iy) * nx;
      if (v === 0) {
        if ((inside(x + sx, y) && b.map[y][x + sx] === '#') || (inside(x, y + sy) && b.map[y + sy][x] === '#')) return false;
        x += sx; y += sy; ix++; iy++;
      } else if (v < 0) { x += sx; ix++; } else { y += sy; iy++; }
      if (b.map[y][x] === '#') return false;
    }
    return true;
  }
  function event(b, kind, source, target, value) { b.log.push({ kind, source, target, value }); b.log = b.log.slice(-6); }
  function damage(b, source, target, power, terrain = false) {
    if (target.hp <= 0) return;
    let raw = Math.max(1, power - (has(target, 'armored') ? 1 : 0) - (!terrain && b.map[target.y][target.x] === 'c' && dist(source, target) > 1 ? 2 : 0));
    const absorbed = Math.min(target.shield, raw);
    target.shield -= absorbed; raw -= absorbed;
    target.hp = Math.max(0, target.hp - raw);
    event(b, 'hit', source.id, target.id, raw);
    if (!terrain && raw > 0 && has(target, 'barbed') && source.id !== target.id) source.hp = Math.max(0, source.hp - 1);
  }
  function moveUnit(b, u, path) {
    for (const p of path) {
      u.x = p.x; u.y = p.y;
      if (b.map[p.y][p.x] === 'i' && !has(u, 'wax')) damage(b, u, u, 1, true);
      if (u.hp === 0) break;
    }
  }
  function effectiveRange(u, sk) { return sk.range + (sk.range > 1 && sk.type !== 'jump' ? (u.range || 0) : 0); }
  function startBattle(s, ids = s.roster) {
    if (s.phase !== 'camp' || s.cleared >= 12) return fail('phase');
    if (!Array.isArray(ids) || ids.length !== 4 || new Set(ids).size !== 4 || ids.some(id => !s.roster.includes(id))) return fail('party');
    const stage = s.cleared % 4, generation = s.generation;
    const b = { stage, generation, round: 1, map: MAPS[stage].map(r => r.split('')), units: [], intents: [], log: [] };
    // The three gardens rotate paper terrain, but keep the starting row open.
    if (generation === 2) { b.map[3][1] = 'c'; b.map[3][5] = 'i'; }
    if (generation === 3) { b.map[2][0] = 'i'; b.map[2][6] = 'n'; }
    ids.forEach((id, i) => {
      const a = beastById(s, id), st = stats(a);
      b.units.push({ ...clone(a), ...st, team: 'ally', hp: st.maxHp, ap: st.maxAp, shield: has(a, 'guardian') ? 2 : 0,
        x: [0, 2, 4, 6][i], y: 5, root: false, stun: false });
    });
    const types = stage === 3 ? ['cutter', 'blot', 'boss', 'blot', 'cutter'] : stage === 0 ? ['cutter', 'blot', 'cutter'] : ['cutter', 'blot', 'wisp', 'cutter'];
    const positions = types.length === 5 ? [0, 1, 3, 5, 6] : types.length === 3 ? [1, 3, 5] : [0, 2, 4, 6];
    types.forEach((kind, i) => {
      const boss = kind === 'boss', hp = boss ? 60 + generation * 14 : 18 + generation * 4 + stage * 3;
      b.units.push({ id: -(i + 1), kind, team: 'enemy', x: positions[i], y: 0, hp, maxHp: hp, shield: boss ? 3 : 0,
        attack: (boss ? 6 : 3) + generation, speed: kind === 'cutter' ? 2 : 1, range: kind === 'cutter' ? 1 : kind === 'wisp' ? 4 : boss ? 2 : 3,
        ap: 0, traits: [], skills: [], root: false, stun: false });
    });
    s.battle = b; s.phase = 'battle'; planEnemies(s); return ok();
  }
  function planEnemies(s) {
    const b = s.battle, allies = b.units.filter(u => u.team === 'ally' && u.hp > 0);
    b.intents = [];
    for (const u of b.units.filter(u => u.team === 'enemy' && u.hp > 0)) {
      const target = allies.slice().sort((a, c) => dist(u, a) - dist(u, c) || a.id - c.id)[0];
      if (!target) continue;
      let dest = { x: u.x, y: u.y }, best = dist(u, target);
      if (!u.root && (best > u.range || !lineOfSight(b, u, target))) {
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
          const p = { x, y }, route = pathTo(b, u, x, y, u.speed);
          if (!route || b.intents.some(i => same(i.dest, p))) continue;
          const score = dist(p, target) + (lineOfSight(b, p, target) ? 0 : 3);
          if (score < best) { best = score; dest = p; }
        }
      }
      const center = { x: target.x, y: target.y }, tiles = [];
      if (dist(dest, target) <= u.range && lineOfSight(b, dest, target)) {
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (dist(center, { x, y }) <= (u.kind === 'boss' ? 1 : 0)) tiles.push({ x, y });
      }
      b.intents.push({ id: u.id, dest, center, tiles, power: u.attack, stunned: u.stun });
    }
  }
  function outcome(s) {
    if (s.phase !== 'battle') return false;
    const b = s.battle;
    if (!b.units.some(u => u.team === 'ally' && u.hp > 0)) { s.phase = 'defeat'; return true; }
    if (!b.units.some(u => u.team === 'enemy' && u.hp > 0)) {
      s.cleared++;
      s.history.push({ generation: s.generation, stage: b.stage, rounds: b.round, survivors: b.units.filter(u => u.team === 'ally' && u.hp > 0).length });
      s.phase = 'reward';
      const pool = Object.keys(SKILLS).filter(k => s.roster.some(id => !beastById(s, id).skills.includes(k)));
      s.rewards = [];
      while (s.rewards.length < 3 && pool.length) { const k = Math.floor(random(s) * pool.length); s.rewards.push(pool.splice(k, 1)[0]); }
      return true;
    }
    return false;
  }
  function checkActor(s, id) {
    if (s.phase !== 'battle') return 'phase';
    const u = unitById(s, id);
    return !u || u.team !== 'ally' || u.hp <= 0 ? 'unit' : null;
  }
  function move(s, id, x, y) {
    const e = checkActor(s, id); if (e) return fail(e);
    const u = unitById(s, id), b = s.battle;
    if (u.ap < 1) return fail('ap');
    if (u.root) return fail('root');
    if (u.x === x && u.y === y) return fail('target');
    const route = pathTo(b, u, x, y, u.speed);
    if (!route) return fail('path');
    u.ap--; moveUnit(b, u, route.path); outcome(s); return ok();
  }
  // A single coordinated swap belongs to the squad, outside the inherited skill pool.
  function relayGuard(s, id, partner) {
    const a = beastById(s, id), b = beastById(s, partner);
    return a.parents.some(p => b.parents.includes(p)) ? 3 : 1;
  }
  function canRelay(s, id, x, y) {
    const e = checkActor(s, id); if (e) return e;
    const b = s.battle, u = unitById(s, id), other = occupied(b, x, y);
    if (b.relayUsed) return 'relay';
    if (u.ap < 1) return 'ap';
    if (!other || other.team !== 'ally' || other === u) return 'target';
    if (u.root || other.root) return 'root';
    return dist(u, other) === 1 ? null : 'range';
  }
  function relay(s, id, x, y) {
    const e = canRelay(s, id, x, y); if (e) return fail(e);
    const b = s.battle, u = unitById(s, id), other = occupied(b, x, y);
    const from = { x: u.x, y: u.y }, guard = relayGuard(s, id, other.id);
    b.relayUsed = true; u.ap--;
    moveUnit(b, u, [{ x, y }]); moveUnit(b, other, [from]);
    for (const unit of [u, other]) if (unit.hp > 0) {
      const value = Math.min(18 - unit.shield, guard);
      unit.shield += value; event(b, 'shield', id, unit.id, value);
    }
    outcome(s); return ok();
  }
  function canUse(s, id, skill, x, y) {
    const e = checkActor(s, id); if (e) return e;
    if (!skillId(skill)) return 'skill';
    const u = unitById(s, id), sk = SKILLS[skill], b = s.battle;
    if (!sk || !u.skills.includes(skill)) return 'skill';
    if (u.ap < sk.cost) return 'ap';
    if (!inside(x, y)) return 'target';
    if (dist(u, { x, y }) > effectiveRange(u, sk)) return 'range';
    if (sk.type !== 'jump' && !lineOfSight(b, u, { x, y })) return 'sight';
    const target = occupied(b, x, y);
    if (sk.type === 'jump') return b.map[y][x] === '#' || target ? 'target' : null;
    if (!target || (sk.type === 'hit' ? target.team === 'ally' : target.team === 'enemy')) return 'target';
    return null;
  }
  function useSkill(s, id, skill, x, y) {
    const e = canUse(s, id, skill, x, y); if (e) return fail(e);
    const b = s.battle, u = unitById(s, id), sk = SKILLS[skill]; u.ap -= sk.cost;
    if (sk.type === 'jump') { moveUnit(b, u, [{ x, y }]); outcome(s); return ok(); }
    const targets = b.units.filter(t => t.hp > 0 && (sk.type === 'hit' ? t.team === 'enemy' : t.team === 'ally') && dist(t, { x, y }) <= (sk.area || 0));
    for (const target of targets) {
      if (sk.type === 'hit') {
        damage(b, u, target, Math.max(1, u.attack + sk.power));
        if (target.hp > 0) {
          if (sk.stun) target.stun = true;
          if (sk.root) target.root = true;
          const shifts = sk.push || sk.pull || 0;
          for (let i = 0; i < shifts; i++) {
            const sign = sk.pull ? -1 : 1, dx = target.x - u.x, dy = target.y - u.y;
            const px = target.x + (Math.abs(dx) >= Math.abs(dy) ? Math.sign(dx) * sign : 0), py = target.y + (Math.abs(dx) < Math.abs(dy) ? Math.sign(dy) * sign : 0);
            if (!inside(px, py) || b.map[py][px] === '#' || occupied(b, px, py)) break;
            moveUnit(b, target, [{ x: px, y: py }]);
          }
        }
      } else if (sk.type === 'heal') {
        const value = Math.min(target.maxHp - target.hp, sk.power + u.heal); target.hp += value; event(b, 'heal', id, target.id, value);
      } else { const value = sk.power + u.heal; target.shield = Math.min(18, target.shield + value); event(b, 'shield', id, target.id, value); }
    }
    outcome(s); return ok();
  }
  function endTurn(s) {
    if (s.phase !== 'battle') return fail('phase');
    const b = s.battle;
    for (const u of b.units.filter(u => u.team === 'ally' && u.hp > 0)) if (b.map[u.y][u.x] === 'n') u.hp = Math.min(u.maxHp, u.hp + 3);
    for (const intent of b.intents) {
      const u = unitById(s, intent.id); if (!u || u.hp <= 0) continue;
      if (u.stun) { u.stun = false; u.root = false; continue; }
      if (!u.root) {
        const route = pathTo(b, u, intent.dest.x, intent.dest.y, u.speed);
        if (route) moveUnit(b, u, route.path);
      }
      u.root = false;
      if (u.hp <= 0) continue;
      if (dist(u, intent.center) <= u.range && lineOfSight(b, u, intent.center)) {
        for (const target of b.units.filter(t => t.team === 'ally' && t.hp > 0 && intent.tiles.some(p => same(p, t)))) damage(b, u, target, intent.power);
      }
      if (outcome(s)) return ok();
    }
    if (outcome(s)) return ok();
    s.turns++;
    if (b.round >= 30) { s.phase = 'defeat'; return ok(); }
    b.round++; delete b.relayUsed;
    for (const u of b.units.filter(u => u.team === 'ally' && u.hp > 0)) {
      u.ap = u.maxAp; u.shield = has(u, 'guardian') ? 2 : 0;
      if (has(u, 'mossy')) u.hp = Math.min(u.maxHp, u.hp + 1);
    }
    planEnemies(s); return ok();
  }
  function chooseReward(s, id, skill) {
    if (s.phase !== 'reward') return fail('phase');
    if (!skillId(skill) || !s.roster.includes(id) || !s.rewards.includes(skill)) return fail('target');
    const b = beastById(s, id); if (b.skills.includes(skill)) return fail('known');
    b.skills.push(skill); s.rewards = [];
    s.phase = s.cleared === 12 ? 'victory' : s.cleared % 4 === 0 ? 'breed' : 'camp';
    return ok();
  }
  function pairings(s, partnerIndex) {
    if (![1, 2, 3].includes(partnerIndex)) return null;
    const rest = s.roster.filter((id, i) => i !== 0 && i !== partnerIndex);
    return [[s.roster[0], s.roster[partnerIndex]], rest];
  }
  function offspring(s, partnerIndex) {
    if (s.phase !== 'breed') return null;
    const pairs = pairings(s, partnerIndex); if (!pairs) return null;
    const draft = { rng: s.rng }, children = [];
    for (const pair of pairs) {
      const parents = pair.map(id => beastById(s, id));
      for (let index = 0; index < 2; index++) {
        const job = parents[index].job;
        const genes = parents[0].genes.map((_, locus) => clamp(pick(draft, parents).genes[locus] + (random(draft) < 0.125 ? pick(draft, [-1, 1]) : 0), 0, 3));
        const pool = [...new Set(parents.flatMap(p => p.traits))], traits = [];
        while (traits.length < 2) { const t = pick(draft, pool); if (!traits.includes(t)) traits.push(t); }
        if (random(draft) < 0.25) traits[1] = pick(draft, TRAITS.filter(t => t !== traits[0]));
        const learned = parents.map(p => pick(draft, p.skills));
        children.push({ id: s.nextId + children.length, generation: s.generation + 1, job, genes, traits,
          skills: [...new Set(STARTERS[job].concat(learned))], parents: pair.slice() });
      }
    }
    return { children, rng: draft.rng, pairs };
  }
  function breed(s, partnerIndex) {
    const preview = offspring(s, partnerIndex); if (!preview) return fail('phase');
    s.archive.push(...preview.children); s.roster = preview.children.map(c => c.id); s.nextId += 4;
    s.rng = preview.rng; s.generation++; s.phase = 'camp'; s.battle = null; return ok();
  }
  function retry(s) {
    if (s.phase !== 'defeat') return fail('phase');
    s.phase = 'camp'; s.battle = null; return ok();
  }
  function checksum(raw) { let n = 2166136261; for (let i = 0; i < raw.length; i++) n = Math.imul(n ^ raw.charCodeAt(i), 16777619); return (n >>> 0).toString(16); }
  function serialize(s) { const payload = JSON.stringify(s); return JSON.stringify({ payload, checksum: checksum(payload) }); }
  function validate(s) {
    const int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
    const unique = a => Array.isArray(a) && new Set(a).size === a.length;
    if (!s || s.version !== VERSION || !int(s.seed, 0, 4294967295) || !int(s.rng, 0, 4294967295) || !int(s.generation, 1, 3) || !int(s.cleared, 0, 12) || !int(s.turns, 0, 100000)) return false;
    if (!enumId(s.phase, ['camp', 'battle', 'reward', 'breed', 'victory', 'defeat'])) return false;
    if (!Array.isArray(s.archive) || s.archive.length !== s.generation * 4 || !unique(s.archive.map(b => b?.id)) || s.nextId !== s.archive.length + 1) return false;
    for (const a of s.archive) {
      if (!a || !int(a.id, 1, 12) || a.generation !== Math.ceil(a.id / 4) || !enumId(a.job, JOBS) || !Array.isArray(a.genes) || a.genes.length !== 4 || a.genes.some(g => !int(g, 0, 3))) return false;
      if (!unique(a.traits) || a.traits.length !== 2 || a.traits.some(t => !enumId(t, TRAITS)) || !unique(a.skills) || a.skills.length < 2 || a.skills.length > 16 || a.skills.some(k => !skillId(k))) return false;
      if (!unique(a.parents) || a.parents.length !== (a.generation === 1 ? 0 : 2) || a.parents.some(id => !int(id, 1, 12) || beastById(s, id)?.generation !== a.generation - 1)) return false;
    }
    if (!unique(s.roster) || s.roster.length !== 4 || s.roster.some(id => !int(id, 1, 12) || beastById(s, id)?.generation !== s.generation)) return false;
    const expectedGen = Math.min(3, Math.floor(s.cleared / 4) + 1);
    if (s.generation !== expectedGen && !(s.cleared % 4 === 0 && ['reward', 'breed'].includes(s.phase) && s.generation === expectedGen - 1)) return false;
    if (s.phase === 'breed' && ![4, 8].includes(s.cleared) || s.phase === 'victory' && s.cleared !== 12 || ['camp', 'battle', 'defeat'].includes(s.phase) && s.cleared >= 12) return false;
    if (!unique(s.rewards) || s.rewards.some(k => !skillId(k)) || (s.phase === 'reward' ? s.rewards.length !== 3 : s.rewards.length !== 0)) return false;
    if (!Array.isArray(s.history) || s.history.length !== s.cleared || s.history.some((h, i) => !h || h.generation !== Math.floor(i / 4) + 1 || h.stage !== i % 4 || !int(h.rounds, 1, 30) || !int(h.survivors, 1, 4))) return false;
    if (s.battle === null) return ['camp', 'breed'].includes(s.phase);
    const b = s.battle;
    if (!b || !int(b.round, 1, 30) || !int(b.stage, 0, 3) || b.generation !== s.generation || !Array.isArray(b.map) || b.map.length !== H || b.map.some(r => !Array.isArray(r) || r.length !== W || r.some(v => !enumId(v, ['.', '#', 'c', 'i', 'n'])))) return false;
    if (b.relayUsed !== undefined && typeof b.relayUsed !== 'boolean') return false;
    if (!Array.isArray(b.units) || b.units.length < 7 || b.units.length > 9 || !unique(b.units.map(u => u?.id)) || b.units.filter(u => u?.team === 'ally').length !== 4) return false;
    const cells = new Set();
    for (const u of b.units) {
      if (!u || !inside(u.x, u.y) || b.map[u.y][u.x] === '#' || !int(u.maxHp, 1, 150) || !int(u.hp, 0, u.maxHp) || !int(u.shield, 0, 18) || !int(u.ap, 0, 4) || !int(u.attack, 1, 15) || !int(u.speed, 1, 5) || !int(u.range, 0, 4) || typeof u.root !== 'boolean' || typeof u.stun !== 'boolean') return false;
      if (!enumId(u.team, ['ally', 'enemy']) || !unique(u.traits) || u.traits.some(t => !enumId(t, TRAITS)) || !unique(u.skills) || u.skills.some(k => !skillId(k))) return false;
      if (Object.hasOwn(u, 'job') && !enumId(u.job, JOBS) || Object.hasOwn(u, 'kind') && !enumId(u.kind, ENEMIES)) return false;
      if (u.team === 'ally') {
        const a = beastById(s, u.id); if (!int(u.id, 1, 12) || !a || !s.roster.includes(u.id) || u.job !== a.job) return false;
        const st = stats(a);
        if (Object.keys(st).some(k => st[k] !== u[k]) || JSON.stringify(u.genes) !== JSON.stringify(a.genes) || JSON.stringify(u.traits) !== JSON.stringify(a.traits) || !unique(u.skills) || u.skills.length < 2 || u.skills.some(k => !a.skills.includes(k)) || STARTERS[a.job].some(k => !u.skills.includes(k))) return false;
      } else if (!int(u.id, -5, -1) || !enumId(u.kind, ENEMIES)) return false;
      if (u.hp > 0) { const key = u.x + ',' + u.y; if (cells.has(key)) return false; cells.add(key); }
    }
    if (!Array.isArray(b.intents) || b.intents.length > 5 || !unique(b.intents.map(i => i?.id)) || b.intents.some(i => !i || !int(i.id, -5, -1) || !b.units.some(u => u.id === i.id && u.team === 'enemy') || !i.dest || !inside(i.dest.x, i.dest.y) || !i.center || !inside(i.center.x, i.center.y) || !int(i.power, 1, 12) || !Array.isArray(i.tiles) || i.tiles.length > 5 || i.tiles.some(p => !p || !inside(p.x, p.y)))) return false;
    if (!Array.isArray(b.log) || b.log.length > 6 || b.log.some(e => !e || !enumId(e.kind, ['hit', 'heal', 'shield']) || !Number.isInteger(e.source) || !Number.isInteger(e.target) || !int(e.value, 0, 30))) return false;
    if (s.phase === 'battle' && (!b.units.some(u => u.team === 'ally' && u.hp > 0) || !b.units.some(u => u.team === 'enemy' && u.hp > 0))) return false;
    return true;
  }
  function restore(raw) {
    try {
      if (typeof raw !== 'string' || raw.length > 200000) return null;
      const envelope = JSON.parse(raw);
      if (typeof envelope.payload !== 'string' || checksum(envelope.payload) !== envelope.checksum) return null;
      const s = JSON.parse(envelope.payload); return validate(s) ? s : null;
    } catch { return null; }
  }
  return Object.freeze({ VERSION, W, H, JOBS, TRAITS, SKILLS, STARTERS, MAPS, newGame, stats, beastById, unitById,
    occupied, pathTo, lineOfSight, effectiveRange, startBattle, move, relayGuard, canRelay, relay, canUse, useSkill, endTurn, chooseReward,
    offspring, pairings, breed, retry, serialize, restore, validate, dist, inside, clone });
});
