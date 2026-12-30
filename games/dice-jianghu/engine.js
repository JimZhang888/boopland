(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.DiceJianghu = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const LANES = ['attack', 'guard', 'heal'];
  const FOES = [23, 30, 37, 44, 52, 66];
  const PHASES = ['ready', 'plan', 'reward', 'won', 'lost'];
  function create(seed = Date.now()) {
    return { version: 1, rng: (seed >>> 0) || 1, stage: 0, round: 1, turns: 0,
      hp: 38, maxHp: 38, enemyHp: FOES[0], phase: 'ready', dice: [], rerolls: 1,
      upgrades: { blade: 0, guard: 0, heart: 0 }, cleared: 0, combos: 0, last: null };
  }
  const SCHOOLS = ['wind','tide','spring','classic'];
  const TRIALS = [0, 27183, 60617, 95241];
  function medal(s) {
    return s.phase === 'won' && [false, s.turns <= 16, s.combos >= 21, s.hp >= 40][s.trial];
  }
  function start(seed, school = 'wind', trial = 0) {
    if (!SCHOOLS.includes(school) || !Number.isInteger(trial) || !Object.hasOwn(TRIALS, trial) || (school === 'classic' && trial)) return null;
    const s = create(TRIALS[trial] || seed);
    return { ...s, version: 2, seed: s.rng, school, trial, path: [], history: [], changes: [], charge: 0 };
  }
  function branch(s) { return s.path?.[s.stage - 1]?.road; }
  function event(s) { return branch(s) === undefined ? '' : 'event' + s.stage + branch(s); }
  function limit(s) { return event(s) === 'event21' ? 2 : 1; }
  function random(s) { let n = s.rng; n ^= n << 13; n ^= n >>> 17; n ^= n << 5; s.rng = n >>> 0; return s.rng / 4294967296; }
  function roll(s) {
    if (s.phase !== 'ready') return false;
    s.dice = Array.from({ length: 4 }, () => ({ value: 1 + Math.floor(random(s) * 6), lane: null }));
    s.rerolls = limit(s); s.phase = 'plan'; return true;
  }
  function assign(s, index, lane) {
    if (s.phase !== 'plan' || !Number.isInteger(index) || !s.dice[index] || !(lane === null || LANES.includes(lane))) return false;
    s.dice[index].lane = lane; return true;
  }
  function reroll(s, index) {
    if (s.phase !== 'plan' || !s.rerolls || !Number.isInteger(index) || !s.dice[index] || s.dice[index].lane !== null) return false;
    // Trials use a separate deterministic draw so rerolls never shift future hands.
    const draw = s.trial ? { rng: (s.rng ^ Math.imul(s.rerolls, 0x9e3779b9)) >>> 0 } : s;
    s.dice[index].value = event(s) === 'event10' ? 7 - s.dice[index].value : 1 + Math.floor(random(draw) * 6);
    s.changes?.push(index);
    s.rerolls--; return true;
  }
  // Spend a reroll to shift one pip between two unplaced dice. Conserving
  // their sum lets the player build low combinations without another draw.
  function canShift(s,from,to) {
    if(s.version!==2 || s.phase!=='plan' || !s.rerolls || from===to ||
      !Number.isInteger(from) || !Number.isInteger(to)) return false;
    const a=s.dice[from], b=s.dice[to];
    return a?.lane===null && b?.lane===null && a.value>1 && b.value<6;
  }
  function shift(s,from,to) {
    if (!canShift(s,from,to)) return false;
    s.dice[from].value--;
    s.dice[to].value++;
    s.rerolls--;
    s.changes.push(from+'>'+to);
    return true;
  }
  function intent(s, unlocked = false) {
    const pressure = s.trial ? 2 : 0;
    const power = 6 + s.stage * 2 + Math.floor((s.round - 1) / 4) * 2 + pressure;
    const pattern = (s.round - 1 + s.stage) % 3;
    const attack = pattern === 1 ? Math.max(3, power - 3) : power + (pattern === 2 ? 4 : 0);
    const guard = pattern === 1 ? 4 + s.stage : 0;
    return { key: ['intentStrike','intentGuard','intentHeavy'][pattern],
      attack: attack + (!unlocked && branch(s) === 1 ? 5 : 0),
      guard: guard + (!unlocked && branch(s) === 0 ? 5 : 0), heal: 0 };
  }
  function preview(s) {
    const values = Object.fromEntries(LANES.map(lane => [lane, s.dice.filter(d => d.lane === lane).map(d => d.value)]));
    const sum = a => a.reduce((x, y) => x + y, 0);
    let attack = sum(values.attack) + (values.attack.length ? s.upgrades.blade * 2 : 0);
    let guard = sum(values.guard) + (values.guard.length ? s.upgrades.guard * 2 : 0);
    let heal = sum(values.heal) + (values.heal.length ? s.upgrades.heart : 0);
    const combos = [];
    if (values.attack.filter(v => v <= 2).length >= 2) { attack += 7; combos.push('inch'); }
    const redirect = values.guard.includes(1) && values.guard.includes(2);
    if (redirect) { guard += 6; combos.push('redirect'); }
    if (values.heal.some((v, i, a) => v <= 3 && a.indexOf(v) !== i)) { heal += 5; combos.push('return'); }
    const assigned = s.dice.filter(d => d.lane !== null).map(d => d.value);
    if ([1, 2, 3].every(v => assigned.includes(v))) { attack += 3; guard += 3; heal += 2; combos.push('harmony'); }
    const { attack: a, guard: g, heal: h } = values;
    let charge = 0, wave = false;
    if (s.school === 'wind') {
      attack += s.charge;
      if (a.some(n => a.includes(n + 1))) {
        charge = 6;
        if (g.length) attack += 4;
        combos.push('wind');
      }
    }
    if (s.school === 'tide' && a.some(n => g.includes(7 - n))) {
      guard += 6; wave = true; combos.push('tide');
    }
    if (s.school === 'spring' && h.some(n => a.some(m => m <= n))) {
      attack += 5; guard += Math.min(5, Math.max(0, heal + s.hp - s.maxHp)); combos.push('spring');
    }
    const relic = event(s);
    if (relic === 'event20' && g.length) guard += Math.min(...g);
    if (relic === 'event30' && a.length === 1) attack += 5;
    if (relic === 'event31' && h.length) guard += 3;
    if (relic === 'event40' && s.rerolls) guard += 4;
    if (relic === 'event41' && a.length >= 3) attack += 5;
    if (relic === 'event50' && a.length) attack += 5;
    const unlocked = branch(s) === 0 ? combos.length > 0 : branch(s) === 1 && !!(a.length && g.length && h.length);
    const foe = intent(s, unlocked), damage = Math.max(0, attack - foe.guard);
    const counter = damage >= s.enemyHp ? 0 : Math.max(0, foe.attack - guard);
    const riposte = damage < s.enemyHp && counter === 0 ? (redirect ? 4 : 0) + (wave ? 5 : 0) : 0;
    const healing = Math.min(s.maxHp - s.hp, heal);
    return { attack, guard, heal, foe, unlocked, charge, damage, counter, riposte, healing, combos,
      nextHp: Math.max(0, s.hp + healing - counter), enemyHp: Math.max(0, s.enemyHp - damage - riposte) };
  }
  function resolve(s) {
    if (s.phase !== 'plan' || s.dice.length !== 4 || s.dice.some(d => !d.lane)) return false;
    const p = preview(s);
    if (s.history) {
      s.history.push({ changes: s.changes, lanes: s.dice.map(d => LANES.indexOf(d.lane)) });
      s.changes = []; s.charge = p.charge;
    }
    s.hp = p.nextHp; s.enemyHp = p.enemyHp; s.turns++; s.combos += p.combos.length;
    s.last = { damage: p.damage, counter: p.counter, healing: p.healing, riposte: p.riposte, combos: p.combos };
    s.dice = [];
    if (s.hp === 0) s.phase = 'lost';
    else if (s.enemyHp === 0) { s.cleared++; s.phase = s.stage === FOES.length - 1 ? 'won' : 'reward'; }
    else { s.round++; s.phase = 'ready'; }
    return true;
  }
  function upgrade(s, kind) {
    if (s.phase !== 'reward' || !Object.hasOwn(s.upgrades, kind)) return false;
    s.upgrades[kind]++;
    if (kind === 'heart') s.maxHp += 6;
    s.hp = Math.min(s.maxHp, s.hp + (kind === 'heart' ? 14 : 9));
    if (s.path) {
      s.path.push({ kind });
      if (s.school !== 'classic') { s.phase = 'route'; return true; }
    }
    return advance(s);
  }
  function travel(s, road) {
    if (s.phase !== 'route' || ![0,1].includes(road)) return false;
    s.path[s.stage].road = road;
    advance(s);
    if (event(s) === 'event11') s.hp = Math.min(s.maxHp, s.hp + 6);
    if (event(s) === 'event50') s.hp = Math.max(1, s.hp - 5);
    if (event(s) === 'event51') s.hp = Math.min(s.maxHp, s.hp + 12);
    return true;
  }
  function advance(s) {
    s.stage++; s.round = 1; s.enemyHp = FOES[s.stage]; s.phase = 'ready'; s.last = null; s.dice = []; s.rerolls = limit(s);
    if (s.path) s.charge = 0;
    return true;
  }
  function score(s) { return Math.max(0, s.cleared * 120 + s.combos * 8 + s.hp * 3 - s.turns * 2 + (s.phase === 'won' ? 300 : 0)); }
  function restoreV1(s) {
      const int = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
      if (!s || s.version !== 1 || !int(s.rng, 1, 4294967295) || !int(s.stage, 0, 5) || !PHASES.includes(s.phase)) return null;
      if (!s.upgrades || !['blade', 'guard', 'heart'].every(k => int(s.upgrades[k], 0, 5))) return null;
      if (Object.values(s.upgrades).length !== 3 || Object.values(s.upgrades).reduce((a, b) => a + b, 0) !== s.stage) return null;
      if (s.maxHp !== 38 + s.upgrades.heart * 6 || !int(s.hp, 0, s.maxHp) || !int(s.enemyHp, 0, FOES[s.stage])) return null;
      if (!int(s.round, 1, 1000000) || !int(s.turns, 0, 6000000) || !int(s.combos, 0, s.turns * 4) || !int(s.rerolls, 0, 1)) return null;
      const finished = s.phase === 'reward' || s.phase === 'won';
      if (s.cleared !== s.stage + (finished ? 1 : 0) || (s.phase === 'lost') !== (s.hp === 0) || finished !== (s.enemyHp === 0)) return null;
      if ((s.phase === 'won' && s.stage !== 5) || (s.phase === 'reward' && s.stage === 5)) return null;
      if (!Array.isArray(s.dice) || s.dice.length !== (s.phase === 'plan' ? 4 : 0)) return null;
      if (!s.dice.every(d => d && int(d.value, 1, 6) && (d.lane === null || LANES.includes(d.lane)))) return null;
      if (s.last !== null && (!s.last || !['damage', 'counter', 'healing', 'riposte'].every(k => int(s.last[k], 0, 6000000)) || !Array.isArray(s.last.combos) || s.last.combos.length > 4 || !s.last.combos.every(k => ['inch', 'redirect', 'return', 'harmony'].includes(k)))) return null;
      if (Object.keys(s).some(k => !Object.hasOwn(create(1),k))) return null;
      if (s.turns < s.cleared || s.turns < s.stage || (!s.turns && s.last)) return null;
      return s;
  }
  // A version 1 run keeps its exact hand and random stream. History begins at migration.
  function migrate(s) {
    if (s.version !== 1) return s;
    // Current upgrades and dice must never share references with the replay origin.
    const clone = () => JSON.parse(JSON.stringify(s));
    return { ...start(s.rng, 'classic'), ...clone(), version: 2, seed: null, base: clone(),
      path: Array.from({ length:s.stage }, () => ({})) };
  }
  function place(s, changes, lanes) {
    if (!Array.isArray(changes) || changes.length > 2 || !Array.isArray(lanes) || lanes.length !== 4) return false;
    if (s.phase === 'ready') roll(s);
    if (s.phase !== 'plan') return false;
    for (let i = 0; i < 4; i++) assign(s, i, null);
    return changes.every(i => typeof i==='string' && /^[0-3]>[0-3]$/.test(i)
      ? shift(s,Number(i[0]),Number(i[2])) : reroll(s,i)) && lanes.every((n,i) =>
      Number.isInteger(n) && n >= -1 && n <= 2 && assign(s,i,n < 0 ? null : LANES[n]));
  }
  // Rebuild from legal commands. Optional stop returns a past hand before resolution.
  function replay(data, stop = -1) {
    if (!Array.isArray(data.history) || data.history.length > 2000 || !Array.isArray(data.path) || data.path.length > 5) return null;
    const s = data.base ? (restoreV1(data.base) && migrate(data.base)) : start(data.seed, data.school, data.trial);
    if (!s) return null;
    if (s.phase === 'reward' && data.path[s.stage] && !upgrade(s,data.path[s.stage].kind)) return null;
    for (const [i, turn] of data.history.entries()) {
      if (!place(s,turn.changes,turn.lanes)) return null;
      if (i === stop) return s;
      if (!resolve(s)) return null;
      if (s.phase === 'reward' && data.path[s.stage]) {
        const { kind, road } = data.path[s.stage];
        if (!upgrade(s,kind)) return null;
        if (road !== undefined && !travel(s,road)) return null;
      }
    }
    if (data.phase === 'plan' && !place(s, data.changes, data.dice.map(d => LANES.indexOf(d.lane)))) return null;
    return s;
  }
  function restore(raw) {
    try {
      const data = JSON.parse(raw);
      if (data.version === 1) return restoreV1(data);
      if (data.version !== 2) return null;
      const s = replay(data);
      return JSON.stringify(s) === JSON.stringify(data) ? s : null;
    } catch { return null; }
  }
  return { start, migrate, replay, branch, event, travel, medal, TRIALS, SCHOOLS, create, roll, assign, reroll, canShift, shift, intent, preview, resolve, upgrade, score, restore, LANES, FOES };
});
