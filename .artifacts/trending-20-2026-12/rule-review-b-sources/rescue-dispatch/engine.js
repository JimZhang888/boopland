(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.RescueDispatch = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const VERSION = 1, DAY_LENGTH = 18, SKILLS = ['care', 'repair', 'reach'];
  const HEROES = [
    { id: 'aya', stats: [4, 0, 1], trait: 'medic', unlock: 1, cost: 0, color: '#b68174' },
    { id: 'basil', stats: [0, 4, 1], trait: 'tools', unlock: 1, cost: 0, color: '#a18b63' },
    { id: 'cleo', stats: [1, 1, 4], trait: 'courier', unlock: 1, cost: 0, color: '#759b9e' },
    { id: 'dara', stats: [2, 2, 2], trait: 'organizer', unlock: 2, cost: 12, color: '#899d79' },
    { id: 'emi', stats: [1, 1, 4], trait: 'ranger', unlock: 3, cost: 14, color: '#8f8aa5' },
    { id: 'finn', stats: [3, 2, 1], trait: 'cook', unlock: 4, cost: 14, color: '#b69975' }
  ];
  const SITES = ['clinic', 'depot', 'market', 'garden', 'river', 'plaza'];
  const clone = value => JSON.parse(JSON.stringify(value));
  const int = (x, low, high) => Number.isInteger(x) && x >= low && x <= high;
  function random(s) {
    let x = s.rng >>> 0;
    x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
    s.rng = x >>> 0;
    return s.rng / 4294967296;
  }
  function note(s, key, values = {}) {
    s.log.push({ day: s.day, tick: s.tick, key, values });
    if (s.log.length > 120) s.log.shift();
  }
  function makeTasks(s) {
    const d = s.day - 1, scale = Math.floor(d / 2);
    const specs = [
      [0, 6, 2, 1, [4 + scale, 0, 1]],
      [0, 7, 2, 2, [0, 4 + scale, 1]],
      [1, 8, 1, 2, [1, 0, 4 + scale]],
      [4, 11, 2, 2, [3 + Math.ceil(d / 3), 1, 4 + Math.floor(d / 3)]],
      [6, 13, 3, 1, [2 + Math.floor(d / 3), 5 + scale, 1]],
      [9, 16, 2, 3, [3 + scale, 3 + scale, 3 + scale]]
    ];
    if (s.day === 8) {
      specs[0] = [0, 8, 2, 1, [7, 1, 2]];
      specs[1] = [0, 8, 2, 2, [1, 7, 2]];
      specs[2] = [1, 9, 2, 2, [2, 1, 7]];
      specs[3] = [4, 11, 2, 2, [4, 1, 5]];
      specs[4] = [6, 13, 2, 1, [3, 5, 1]];
      specs[5] = [10, 16, 3, 1, [8, 8, 8]];
    }
    return specs.map(([open, due, duration, distance, need], i) => {
      if (s.day === 2 && (i === 0 || i === 2)) distance++;
      if (s.day === 4 && i < 3) duration++;
      if (s.day === 5 && need[0]) need[0]++;
      if (s.day === 6 && i >= 3) distance++;
      const variant = Math.floor(random(s) * 2);
      return {
        id: `d${s.day}-${i}`, index: i,
        kind: s.day === 8 && (i < 3 || i === 5) ? ['tent', 'power', 'route', '', '', 'final'][i] : `task${i}${variant}`,
        site: SITES[i], open, due, duration, distance, need,
        reward: i === 5 ? 7 : i === 4 ? 6 : 4,
        effort: s.day === 3 || s.day === 7 ? 1 : 0,
        depends: s.day === 8 && i === 5 ? ['d8-0', 'd8-1', 'd8-2'] : [],
        minTeam: s.day === 8 && i === 5 ? 3 : 1,
        status: open === 0 ? 'waiting' : 'future', team: [],
        startAt: null, finishAt: null, returnAt: null, chance: null, totals: null
      };
    });
  }
  function createGame(seed = 20261201) {
    const normalized = (Number(seed) >>> 0) || 1;
    const s = {
      version: VERSION, seed: normalized, rng: normalized, revision: 0,
      phase: 'ready', day: 1, tick: 0, trust: 60, funds: 8,
      upgrades: { bikes: 0, beds: 0 },
      heroes: HEROES.map((h, i) => ({ id: h.id, hired: i < 3, fatigue: 0, training: [0, 0, 0], busy: null })),
      tasks: [], history: [], log: [], commands: []
    };
    s.tasks = makeTasks(s);
    return s;
  }
  function heroStats(hero) {
    const def = HEROES.find(h => h.id === hero.id);
    const penalty = hero.fatigue >= 9 ? 2 : hero.fatigue >= 6 ? 1 : 0;
    return def.stats.map((v, i) => Math.max(0, v + hero.training[i] - penalty));
  }
  function preview(s, taskId, ids) {
    const task = s.tasks.find(t => t.id === taskId);
    const bad = reason => ({ ok: false, reason, chance: 0, totals: [0, 0, 0], effort: 0, travel: 0 });
    if (!task) return bad('invalid');
    if (s.phase !== 'playing') return bad('notPlaying');
    if (!['waiting', 'future'].includes(task.status)) return bad('unavailable');
    if (!Array.isArray(ids) || ids.length === 0) return bad(task.status === 'future' ? 'notOpen' : 'chooseTeam');
    if (ids.length > HEROES.length || new Set(ids).size !== ids.length) return bad('invalid');
    const team = ids.map(id => s.heroes.find(h => h.id === id));
    if (team.some(h => !h || !h.hired)) return bad('invalid');
    if (team.some(h => h.busy)) return bad('busy');
    const totals = [0, 0, 0];
    team.forEach(h => heroStats(h).forEach((v, i) => { totals[i] += v; }));
    const traits = [];
    if (ids.includes('aya') && ids.length > 1) { totals[0]++; traits.push('medic'); }
    if (ids.includes('basil') && ['depot', 'river'].includes(task.site)) { totals[1]++; traits.push('tools'); }
    if (ids.includes('dara') && ids.length >= 3) { totals.forEach((v, i) => { totals[i]++; }); traits.push('organizer'); }
    if (ids.includes('emi') && ['garden', 'river'].includes(task.site)) { totals[2] += 2; traits.push('ranger'); }
    if (ids.includes('cleo')) traits.push('courier');
    if (ids.includes('finn') && ids.length > 1) traits.push('cook');
    const travel = Math.max(1, task.distance - s.upgrades.bikes - (ids.includes('cleo') ? 1 : 0));
    const effort = Math.max(1, 2 + Math.ceil(task.duration / 2) + travel + task.effort - (traits.includes('cook') ? 1 : 0));
    const finishAt = Math.max(s.tick, task.open) + travel + task.duration, returnAt = finishAt + travel;
    const ratio = Math.min(...task.need.map((n, i) => n === 0 ? 1 : totals[i] / n), 1);
    const chance = Math.floor(100 * ratio * ratio + 1e-7);
    let reason = null;
    if (task.status === 'future') reason = 'notOpen';
    else if (ids.length < task.minTeam) reason = 'minTeam';
    else if (task.depends.some(id => s.tasks.find(t => t.id === id)?.status !== 'success')) reason = 'dependencies';
    else if (finishAt > task.due || returnAt > DAY_LENGTH) reason = 'tooLate';
    else if (team.some(h => h.fatigue + effort > 10)) reason = 'tired';
    return { ok: !reason, reason, chance, totals, travel, effort, finishAt, returnAt, traits };
  }
  function finishDay(s) {
    s.tasks.forEach(t => {
      if (['waiting', 'future'].includes(t.status)) { t.status = 'missed'; s.trust = Math.max(0, s.trust - 4); }
    });
    const successes = s.tasks.filter(t => t.status === 'success').length;
    const report = { day: s.day, successes, failures: s.tasks.length - successes, trust: s.trust, funds: s.funds };
    s.history.push(report);
    s.funds += 3;
    if (s.day === 8) s.phase = s.tasks[5].status === 'success' && s.trust >= 40 ? 'won' : 'lost';
    else s.phase = s.trust > 0 ? 'night' : 'lost';
    note(s, 'shiftEnd', { successes });
  }
  function advance(s) {
    const wasBusy = new Set(s.heroes.filter(h => h.busy).map(h => h.id));
    s.tick++;
    // Stable task order resolves simultaneous arrivals; rewards cannot be claimed twice.
    s.tasks.forEach(t => {
      if (t.status === 'active' && t.finishAt <= s.tick) {
        const roll = random(s) * 100;
        const success = roll < t.chance;
        t.status = success ? 'success' : 'failed';
        s.trust = Math.max(0, Math.min(100, s.trust + (success ? 2 : -5)));
        if (success) s.funds += t.reward;
        note(s, success ? 'missionSuccess' : 'missionFailed', { kind: t.kind, reward: success ? t.reward : 0 });
      }
    });
    s.heroes.forEach(h => {
      if (h.busy) {
        const t = s.tasks.find(t => t.id === h.busy);
        if (t.returnAt <= s.tick) h.busy = null;
      }
      if (h.hired && !wasBusy.has(h.id)) h.fatigue = Math.max(0, h.fatigue - 1 - s.upgrades.beds);
    });
    s.tasks.forEach(t => {
      if (t.status === 'future' && t.open <= s.tick) t.status = 'waiting';
      if (t.status === 'waiting' && t.due < s.tick) {
        t.status = 'missed'; s.trust = Math.max(0, s.trust - 4);
        note(s, 'missionMissed', { kind: t.kind });
      }
    });
    if (s.tick === DAY_LENGTH) finishDay(s);
    else if (s.trust === 0) s.phase = 'lost';
  }
  function apply(state, action) {
    if (!action || typeof action !== 'object') return { ok: false, reason: 'invalid', state };
    if (action.token != null && (typeof action.token !== 'string' || action.token.length > 100)) return { ok: false, reason: 'invalid', state };
    if (action.token && state.commands.includes(action.token)) return { ok: false, reason: 'duplicate', state };
    if (action.revision != null && action.revision !== state.revision) return { ok: false, reason: 'stale', state };
    const s = clone(state);
    let reason = null;
    switch (action.type) {
      case 'start':
        if (s.phase !== 'ready') reason = 'notPlaying';
        else { s.phase = 'playing'; note(s, 'shiftStart'); }
        break;
      case 'dispatch': {
        const p = preview(s, action.task, action.team);
        if (!p.ok) { reason = p.reason; break; }
        const t = s.tasks.find(t => t.id === action.task);
        Object.assign(t, { status: 'active', team: [...action.team], startAt: s.tick, finishAt: p.finishAt, returnAt: p.returnAt, chance: p.chance, totals: p.totals });
        action.team.forEach(id => {
          const h = s.heroes.find(h => h.id === id);
          h.busy = t.id; h.fatigue += p.effort;
        });
        note(s, 'sent', { kind: t.kind, chance: p.chance });
        break;
      }
      case 'advance':
        if (s.phase !== 'playing') reason = 'notPlaying'; else advance(s);
        break;
      case 'nextDay':
        if (s.phase !== 'night' || s.day >= 8) { reason = 'notPlaying'; break; }
        s.day++; s.tick = 0; s.phase = 'playing';
        s.heroes.forEach(h => { h.fatigue = Math.max(0, h.fatigue - 5); h.busy = null; });
        s.tasks = makeTasks(s); note(s, 'shiftStart');
        break;
      case 'recruit': {
        const def = HEROES.find(h => h.id === action.hero);
        const h = s.heroes.find(h => h.id === action.hero);
        if (!['playing', 'night'].includes(s.phase)) reason = 'notPlaying';
        else if (!def || !h || h.hired) reason = 'unavailable';
        else if (s.day < def.unlock) reason = 'locked';
        else if (s.funds < def.cost) reason = 'funds';
        else { s.funds -= def.cost; h.hired = true; note(s, 'recruited', { hero: h.id }); }
        break;
      }
      case 'train': {
        const h = s.heroes.find(h => h.id === action.hero), i = SKILLS.indexOf(action.skill);
        if (!['playing', 'night'].includes(s.phase)) reason = 'notPlaying';
        else if (!h || !h.hired || i < 0) reason = 'invalid';
        else if (h.busy) reason = 'busy';
        else if (h.training[i] >= 2 || h.training.reduce((a, b) => a + b, 0) >= 4) reason = 'maxTraining';
        else {
          const cost = trainingCost(h);
          if (s.funds < cost) reason = 'funds';
          else { s.funds -= cost; h.training[i]++; note(s, 'trained', { hero: h.id, skill: action.skill }); }
        }
        break;
      }
      case 'upgrade': {
        const cost = action.upgrade === 'bikes' ? 10 : action.upgrade === 'beds' ? 8 : null;
        if (!['playing', 'night'].includes(s.phase)) reason = 'notPlaying';
        else if (cost === null) reason = 'invalid';
        else if (s.upgrades[action.upgrade]) reason = 'unavailable';
        else if (s.funds < cost) reason = 'funds';
        else { s.funds -= cost; s.upgrades[action.upgrade] = 1; note(s, 'upgraded', { upgrade: action.upgrade }); }
        break;
      }
      default: reason = 'invalid';
    }
    if (reason) return { ok: false, reason, state };
    s.revision++;
    if (action.token) { s.commands.push(action.token); if (s.commands.length > 64) s.commands.shift(); }
    return { ok: true, state: s };
  }
  function trainingCost(hero) { return 5 + hero.training.reduce((a, b) => a + b, 0) * 2; }
  function checksum(text) {
    let hash = 2166136261;
    for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
    return (hash >>> 0).toString(16);
  }
  function validate(s) {
    if (!s || s.version !== VERSION || !int(s.seed, 1, 4294967295) || !int(s.rng, 1, 4294967295) || !int(s.revision, 0, 100000)) return false;
    if (!['ready', 'playing', 'night', 'won', 'lost'].includes(s.phase) || !int(s.day, 1, 8) || !int(s.tick, 0, DAY_LENGTH) || !int(s.trust, 0, 100) || !int(s.funds, 0, 10000)) return false;
    if (!s.upgrades || !int(s.upgrades.bikes, 0, 1) || !int(s.upgrades.beds, 0, 1) || !Array.isArray(s.heroes) || s.heroes.length !== 6 || !Array.isArray(s.tasks) || s.tasks.length !== 6) return false;
    if (!Array.isArray(s.history) || s.history.length > 8 || !Array.isArray(s.log) || s.log.length > 120 || !Array.isArray(s.commands) || s.commands.length > 64 || s.commands.some(x => typeof x !== 'string' || x.length > 100)) return false;
    for (let i = 0; i < 6; i++) {
      const h = s.heroes[i];
      if (!h || h.id !== HEROES[i].id || typeof h.hired !== 'boolean' || (i < 3 && !h.hired) || !int(h.fatigue, 0, 10) || !Array.isArray(h.training) || h.training.length !== 3 || h.training.some(x => !int(x, 0, 2)) || h.training.reduce((a, b) => a + b, 0) > 4 || (h.busy !== null && typeof h.busy !== 'string')) return false;
    }
    // Rebuild all authored parameters: a checksum alone is not structural validation.
    const authored = makeTasks({ day: s.day, rng: s.seed });
    for (let i = 0; i < 6; i++) {
      const t = s.tasks[i], base = authored[i];
      if (!t || t.id !== base.id || t.index !== i || t.site !== base.site || ![base.kind.replace(/\d$/, '0'), base.kind.replace(/\d$/, '1'), base.kind].includes(t.kind)) return false;
      for (const key of ['open', 'due', 'duration', 'distance', 'reward', 'effort', 'minTeam']) if (t[key] !== base[key]) return false;
      if (JSON.stringify(t.need) !== JSON.stringify(base.need) || JSON.stringify(t.depends) !== JSON.stringify(base.depends)) return false;
      if (!['future', 'waiting', 'active', 'success', 'failed', 'missed'].includes(t.status) || !Array.isArray(t.team) || new Set(t.team).size !== t.team.length || t.team.some(id => !s.heroes.some(h => h.id === id && h.hired))) return false;
      const assigned = ['active', 'success', 'failed'].includes(t.status);
      if (assigned) {
        if (t.team.length < t.minTeam || !int(t.startAt, t.open, s.tick) || !int(t.finishAt, t.startAt + t.duration + 1, t.due) || !int(t.returnAt, t.finishAt + 1, DAY_LENGTH) || t.finishAt - t.startAt - t.duration !== t.returnAt - t.finishAt || !int(t.chance, 0, 100) || !Array.isArray(t.totals) || t.totals.length !== 3 || t.totals.some(n => !int(n, 0, 60))) return false;
        const ratio = Math.min(...t.need.map((n, j) => n === 0 ? 1 : t.totals[j] / n), 1);
        if (t.chance !== Math.floor(100 * ratio * ratio + 1e-7) || t.returnAt - t.finishAt > t.distance) return false;
        if ((t.status === 'success' && t.chance === 0) || (t.status === 'failed' && t.chance === 100)) return false;
        if (t.depends.some(id => { const dep = s.tasks.find(x => x.id === id); return dep.status !== 'success' || dep.finishAt > t.startAt; })) return false;
        if (t.status === 'active' && t.finishAt <= s.tick) return false;
        if (t.status !== 'active' && t.finishAt > s.tick) return false;
      } else if (t.team.length || [t.startAt, t.finishAt, t.returnAt, t.chance, t.totals].some(x => x !== null)) return false;
      if (t.status === 'future' && t.open <= s.tick) return false;
      if (t.status === 'waiting' && (t.open > s.tick || t.due < s.tick)) return false;
    }
    for (const h of s.heroes) {
      const assignments = s.tasks.filter(t => t.team.includes(h.id) && t.returnAt > s.tick);
      if (assignments.length > 1 || (h.busy ? assignments.length !== 1 || assignments[0].id !== h.busy : assignments.length !== 0)) return false;
    }
    if (s.phase === 'ready' && JSON.stringify(s) !== JSON.stringify(createGame(s.seed))) return false;
    if (s.phase === 'playing' && (s.tick >= DAY_LENGTH || s.trust === 0)) return false;
    if (s.phase === 'night' && (s.tick !== DAY_LENGTH || s.day >= 8 || s.trust === 0)) return false;
    if (s.phase === 'won' && (s.day !== 8 || s.tick !== DAY_LENGTH || s.trust < 40 || s.tasks[5].status !== 'success')) return false;
    if (s.phase === 'lost' && s.trust > 0 && !(s.day === 8 && s.tick === DAY_LENGTH && (s.trust < 40 || s.tasks[5].status !== 'success'))) return false;
    if (s.history.length !== s.day - (s.tick === DAY_LENGTH ? 0 : 1) || s.history.some((h, i) => h.day !== i + 1)) return false;
    if (s.log.some(e => !e || !int(e.day, 1, 8) || !int(e.tick, 0, DAY_LENGTH) || typeof e.key !== 'string' || !e.values || typeof e.values !== 'object')) return false;
    if (s.history.some(e => !e || !int(e.day, 1, 8) || !int(e.successes, 0, 6) || e.failures !== 6 - e.successes || !int(e.trust, 0, 100) || !int(e.funds, 0, 10000))) return false;
    return true;
  }
  function serialize(s) {
    if (!validate(s)) throw new Error('Invalid campaign state');
    const payload = JSON.stringify(s);
    return JSON.stringify({ version: VERSION, payload, checksum: checksum(payload) });
  }
  function restore(raw) {
    try {
      if (typeof raw !== 'string' || raw.length > 200000) return null;
      const envelope = JSON.parse(raw);
      if (envelope.version !== VERSION || typeof envelope.payload !== 'string' || checksum(envelope.payload) !== envelope.checksum) return null;
      const s = JSON.parse(envelope.payload);
      return validate(s) ? s : null;
    } catch { return null; }
  }
  return Object.freeze({ VERSION, DAY_LENGTH, SKILLS, HEROES, SITES, createGame, heroStats, preview, apply, trainingCost, validate, serialize, restore });
});
