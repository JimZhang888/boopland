(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.RescueDispatch = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const VERSION = 2, DAY_LENGTH = 18, SKILLS = ['care', 'repair', 'reach'];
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
  const SHIFTS = ['steady', 'stagger', 'rush'];
  const ROLES = ['solo', 'pair', 'guide'];
  const PROJECTS = ['letters', 'toys', 'lanterns', 'puppets'];
  const CONTRACTS = ['single', 'double', 'thrift', 'sprint', 'rested', 'rotation'];
  const chapter = s => s.daily ? 1 : s.day <= 8 ? 8 : s.day <= 14 ? 14 : 21;
  const route = s => s.routes.at(-1);
  const target = s => s.day > 14 ? 65 : s.day > 8 ? 50 : 40;
  const focus = s => (s.seed + s.day * 5) % 3;
  const theme = s => s.daily ? Math.floor(s.seed / 3) % 6 : (s.day - 9) % 6;
  const bonus = s => s.day > 9 && !!s.history[s.day - 2]?.seal;
  const canSchedule = s => !!s.dawn && s.phase === 'playing' && !s.tick && !s.tasks.some(t => t.team.length);
  function contract(s) {
    const done = s.tasks.filter(t => t.status === 'success');
    const kind = CONTRACTS[s.seed % CONTRACTS.length];
    const goals = {
      single: [done.filter(t => t.team.length === 1).length, 2],
      double: [done.filter(t => t.team.length === 2).length, 2],
      thrift: [s.funds, 27],
      sprint: [done.filter(t => t.finishAt <= t.due - 2).length, 3],
      rested: [s.heroes.filter(h => h.hired && !h.fatigue).length, 2],
      rotation: [new Set(done.flatMap(t => t.team)).size, 5]
    };
    const [count, goal] = goals[kind];
    return { kind, count, goal, done: done.length, met: count >= goal && done.length >= 5 && s.tasks[5].status === 'success' };
  }
  function cleared(s) {
    return s.daily ? contract(s).met : s.trust >= target(s) && s.tasks[5].status === 'success';
  }

  // Each project has a different chain and working style. The earlier choice
  // continues as a partner in week three, even if the current route changes.
  function special(s, task) {
    const i = task.index, project = route(s), f = focus(s);
    if (s.daily || project) {
      const tier = s.daily ? 0 : s.day <= 14 ? 1 : 2;
      const n = tier + 4;
      task.need = [
        [n, 0, 1], [0, n + 1, 1], [1, 1, n],
        [n, 2, n], [2, n + 1, 2], [n + tier, n + tier, n + tier]
      ][i];
      if (i === f) task.need[f]++;
      if (i === 5) task.minTeam = 3;
      if (i === 2) task.due = 9;
      if (i === 4) task.duration = 2;
      if (project) {
        const left = project === 'letters' || project === 'lanterns';
        const source = left ? 2 : 1, middle = left ? 3 : 4;
        const axis = [2, 1, 0, 1][PROJECTS.indexOf(project)];
        if (i === source || i === middle || i === 5) {
          task.kind = project + (i === source ? 0 : i === middle ? 1 : 2);
          task.reward += 2;
          task.need[axis] += i === 5 ? 2 : 1;
          if (i === middle) {
            task.depends = ['d' + s.day + '-' + source];
            task.open = 5;
            task.due = 12;
            task.minTeam = left ? 1 : 2;
          }
          if (i === 5) {
            task.depends = ['d' + s.day + '-' + middle];
            task.open = 10;
            task.distance = left ? 3 : 2;
            task.duration = left ? 2 : 3;
            if (bonus(s)) task.need[axis] -= 2;
            if (tier === 2) {
              if (s.routes[0] === 'letters') task.distance--;
              else task.duration--;
            }
            if (s.day === chapter(s)) {
              task.depends.push('d' + s.day + '-' + (left ? 4 : 3));
              task.need = task.need.map(v => v + 2);
              task.minTeam = 4;
            }
          }
        }
      }
      // Alternating constraints: concentrated rush, long errands, limited
      // energy, specialist demand, longer builds, or extra hands at the square.
      switch (theme(s)) {
        case 0: if (i < 3) task.due--; break;
        case 1: if (i === 0 || i === 3 || i === 4) task.distance++; break;
        case 2: task.effort++; break;
        case 3: if (i === 3 || i === 4) task.need[f] += 2; break;
        case 4: if (i < 3) task.duration++; break;
        case 5: if (i === 5) task.minTeam = Math.max(4, task.minTeam); break;
      }
    }
    if (s.shift === 'stagger') {
      if (i === 1 || i === 2) { task.open += 2; task.due += 2; }
      if (i === 5) task.open++;
    } else if (s.shift === 'rush') {
      if (i < 3) { task.due--; task.reward += 2; }
      if (i === 3 || i === 4) task.open -= 2;
      if (i === 5) task.need = task.need.map(v => v + 1);
    }
    task.status = task.open === 0 ? 'waiting' : 'future';
    return task;
  }
  // Optional neighborhood open house. A guest must appear before the
  // square finale and return for it. The normal chapter stays winnable.
  function guest(s) {
    if (!route(s)) return null;
    const roster = s.dawn.heroes.filter(h => h.hired);
    return roster[(s.day - 9 + PROJECTS.indexOf(route(s))) % roster.length].id;
  }
  function stamp(s) {
    const id = guest(s);
    if (!s.pledged || !id || !s.tasks.every(t => t.status === 'success')) return false;
    return s.tasks[5].team.includes(id) && s.tasks.slice(0,5).some(t => t.team.includes(id));
  }
  function morning(s) {
    s.pledged = false;
    s.shift = 'steady';
    s.dawn = clone({ heroes: s.heroes, trust: s.trust, funds: s.funds, upgrades: s.upgrades, rng: s.rng });
    s.tasks = makeTasks(s);
  }
  function newDay(s) {
    s.day++; s.tick = 0; s.phase = 'playing';
    s.heroes.forEach(h => { h.fatigue = Math.max(0, h.fatigue - 5); h.busy = null; });
    morning(s);
    note(s, 'shiftStart');
  }
  function withShift(s, shift) {
    const plan = { ...s, shift, rng: s.dawn.rng };
    return makeTasks(plan);
  }
  // Sample future availability without advancing the simulation or drawing
  // outcomes. A dependency that is still in progress stays visibly conditional.
  function handoff(s, task, ids) {
    if (!route(s)) return true;
    return task.depends.every(id => {
      const prev = s.tasks.find(t => t.id === id);
      return !prev.team.length || prev.team.some(h => ids.includes(h));
    });
  }
  function options(s, task) {
    if (s.phase !== 'playing' || !['future', 'waiting'].includes(task.status)) return [];
    if (task.depends.some(id=>['failed','missed'].includes(s.tasks.find(t=>t.id===id).status))) return [];
    const teams = s.heroes.filter(h => h.hired);
    const results = [];
    for (let mask = 1; mask < (1 << teams.length); mask++) {
      const team = teams.filter((h, i) => mask & (1 << i));
      if (team.length < task.minTeam) continue;
      const ids = team.map(h => h.id);
      if (!handoff(s, task, ids)) continue;
      const back = h => h.busy ? s.tasks.find(t => t.id === h.busy).returnAt : s.tick;
      const from = Math.max(task.open, ...team.map(back), ...task.depends.map(id => s.tasks.find(t => t.id === id).finishAt || 0));
      let best;
      for (let tick = from; tick < task.due; tick++) {
        const heroes = team.map(h => ({ ...h, busy: null, fatigue: Math.max(0, h.fatigue - (tick - back(h)) * (1 + s.upgrades.beds)) }));
        const p = preview({ ...s, tick, heroes, tasks: [{ ...task, status: 'waiting', depends: [] }] }, task.id, ids);
        if (p.reason === 'tooLate') break;
        if (!p.ok) continue;
        if (!best || p.chance > best.chance) best = { ...p, ids, tick };
        if (p.chance === 100 || heroes.every(h => !h.fatigue)) break;
      }
      if (best) results.push(best);
    }
    results.sort((a,b) => b.chance - a.chance || a.tick - b.tick || a.ids.length - b.ids.length || a.effort - b.effort || a.finishAt - b.finishAt);
    return results;
  }
  function nextStop(s) {
    const stops = [DAY_LENGTH];
    for (const t of s.tasks) {
      if(t.booking)stops.push(t.booking.tick);
      if (t.status === 'future') stops.push(t.open);
      if (t.status === 'active') stops.push(t.finishAt);
      if (t.returnAt > s.tick) stops.push(t.returnAt);
      if (t.status === 'waiting') {
        const last = t.due - t.duration - 1;
        if (last >= s.tick) stops.push(Math.max(s.tick + 1, last));
      }
    }
    return Math.min(...stops);
  }
  function makeTasks(s) {
    const d = Math.min(7, s.day - 1), scale = Math.floor(d / 2);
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
      return special(s, {
        id: `d${s.day}-${i}`, index: i,
        kind: s.day === 8 && (i < 3 || i === 5) ? ['tent', 'power', 'route', '', '', 'final'][i] : `task${i}${variant}`,
        site: SITES[i], open, due, duration, distance, need,
        reward: i === 5 ? 7 : i === 4 ? 6 : 4,
        effort: s.day === 3 || s.day === 7 ? 1 : 0,
        depends: s.day === 8 && i === 5 ? ['d8-0', 'd8-1', 'd8-2'] : [],
        minTeam: s.day === 8 && i === 5 ? 3 : 1,
        status: open === 0 ? 'waiting' : 'future', team: [],
        startAt: null, finishAt: null, returnAt: null, chance: null, totals: null
      });
    });
  }
  function createGame(seed = 20261201, daily = false) {
    const normalized = (Number(seed) >>> 0) || 1;
    const s = {
      version: VERSION, seed: normalized, rng: normalized, revision: 0,
      phase: 'ready', day: 1, tick: 0, trust: 60, funds: daily ? 18 : 8, daily, routes: [],
      upgrades: { bikes: 0, beds: 0 },
      heroes: HEROES.map((h, i) => ({ id: h.id, hired: i < (daily ? 4 : 3), xp: 0, role: null, fatigue: 0, training: [0, 0, 0], busy: null })),
      tasks: [], history: [], log: [], commands: []
    };
    morning(s);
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
    // Specialist bonuses never stack within one role.
    for (const role of ROLES) {
      const member = team.filter(h => h.role === role).sort((a,b)=>b.xp-a.xp)[0];
      if (!member) continue;
      if (role === 'solo' && ids.length === 1 || role === 'pair' && ids.length === 2) {
        const amount = (role === 'solo' ? 2 : 1) + (member.xp >= 9 ? 1 : 0);
        totals.forEach((v, i) => { totals[i] += amount; });
        traits.push(role);
      }
      if (role === 'guide' && ids.length >= 3) traits.push(role);
    }
    const guide = traits.includes('guide') ? (team.some(h => h.role === 'guide' && h.xp >= 9) ? 2 : 1) : 0;
    const travel = Math.max(1, task.distance - s.upgrades.bikes - (ids.includes('cleo') ? 1 : 0));
    const effort = Math.max(1, 2 + Math.ceil(task.duration / 2) + travel + task.effort - guide - (traits.includes('cook') ? 1 : 0));
    const finishAt = Math.max(s.tick, task.open) + travel + task.duration, returnAt = finishAt + travel;
    const ratio = Math.min(...task.need.map((n, i) => n === 0 ? 1 : totals[i] / n), 1);
    const chance = Math.floor(100 * ratio * ratio + 1e-7);
    let reason = null;
    if (task.status === 'future') reason = 'notOpen';
    else if (ids.length < task.minTeam) reason = 'minTeam';
    else if (task.depends.some(id => s.tasks.find(t => t.id === id)?.status !== 'success')) reason = 'dependencies';
    else if (!handoff(s, task, ids)) reason = 'handoff';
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
    report.seal = s.tasks[5].status === 'success';
    report.shift = s.shift;
    report.guest = s.pledged ? guest(s) : null;
    report.stamp = stamp(s);
    report.calls = s.tasks.map(t => ({ kind: t.kind, status: t.status, team: t.team, start: t.startAt, back: t.returnAt, chance: t.chance, reward: t.reward, gap: t.need.map((v,i) => Math.max(0, v - (t.totals?.[i] || 0))) }));
    s.history.push(report);
    s.funds += 3;
    if (s.day === chapter(s)) s.phase = cleared(s) ? 'won' : 'lost';
    else s.phase = s.trust > 0 ? 'night' : 'lost';
    note(s, 'shiftEnd', { successes });
  }
  function sendTeam(s,action,p){
    const t = s.tasks.find(t => t.id === action.task);
    delete t.booking;
    Object.assign(t, { status: 'active', team: [...action.team], startAt: s.tick, finishAt: p.finishAt, returnAt: p.returnAt, chance: p.chance, totals: p.totals });
    action.team.forEach(id => {
      const h = s.heroes.find(h => h.id === id);
      h.busy = t.id; h.fatigue += p.effort;
    });
    note(s, 'sent', { kind: t.kind, chance: p.chance });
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
        if (success) {
          s.funds += t.reward;
          s.heroes.filter(h => t.team.includes(h.id)).forEach(h => h.xp++);
        }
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
    // Future plans never hold a volunteer or roll a result early. Resolve
    // returns first, then re-check simultaneous bookings in desk order.
    for(const task of s.tasks){
      if(!s.trust){delete task.booking;continue;}
      if(task.booking?.tick!==s.tick)continue;
      const {team}=task.booking;
      delete task.booking;
      const p=preview(s,task.id,team);
      if(p.ok)sendTeam(s,{task:task.id,team},p);
      else note(s,'unreserved',{kind:task.kind});
    }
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
      case 'reserve': {
        const t=s.tasks.find(t=>t.id===action.task);
        if(!t||s.phase!=='playing'||!int(action.tick,s.tick+1,t.due-1)||
           !Array.isArray(action.team)||!options(s,t).some(p=>p.tick===action.tick&&
             p.ids.length===action.team.length&&p.ids.every((id,i)=>id===action.team[i]))){reason='invalid';break;}
        t.booking={tick:action.tick,team:[...action.team]};
        note(s,'reserved',{kind:t.kind});break;
      }
      case 'unreserve': {
        const t=s.tasks.find(t=>t.id===action.task);
        if(!t?.booking||s.phase!=='playing'){reason='invalid';break;}
        delete t.booking;note(s,'unreserved',{kind:t.kind});break;
      }
      case 'dispatch': {
        const p = preview(s, action.task, action.team);
        if (!p.ok) { reason = p.reason; break; }
        sendTeam(s,action,p);
        break;
      }
      case 'advance':
        if (s.phase !== 'playing') reason = 'notPlaying'; else advance(s);
        break;
      case 'skip': {
        if (s.phase !== 'playing') { reason = 'notPlaying'; break; }
        const stop = nextStop(s);
        while (s.tick < stop && s.phase === 'playing') advance(s);
        break;
      }
      case 'pledge':
        if (!canSchedule(s) || !route(s) || s.pledged) reason = 'locked';
        else if (s.funds < 40) reason = 'funds';
        else { s.pledged = true; s.funds -= 40; note(s, 'pledge', { hero: guest(s) }); }
        break;
      case 'schedule':
        if (!canSchedule(s) || !s.dawn || !SHIFTS.includes(action.shift)) reason = 'locked';
        else {
          for(const t of s.tasks)if(t.booking)note(s,'unreserved',{kind:t.kind});
          s.shift = action.shift; s.tasks = withShift(s, s.shift);
        }
        break;
      case 'role': {
        const h = s.heroes.find(h => h.id === action.hero);
        if (!h?.hired || !ROLES.includes(action.role) || !['night','playing'].includes(s.phase) || h.xp < 3 || h.busy || h.role === action.role) reason = 'locked';
        else if (h.role && s.funds < 5) reason = 'funds';
        else {
          if (h.role) s.funds -= 5;
          h.role = action.role; note(s, 'role', { hero: h.id, role: h.role });
        }
        break;
      }
      case 'retry':
        if (!s.dawn || s.phase === 'ready') { reason = 'notPlaying'; break; }
        s.tick = 0; s.phase = 'playing';
        s.history = s.history.slice(0, s.day - 1);
        s.log = s.log.filter(e => e.day < s.day);
        Object.assign(s, clone(s.dawn)); morning(s);
        note(s, 'shiftStart');
        break;
      case 'extend': {
        const choices = s.day === 8 ? PROJECTS.slice(0,2) : PROJECTS.slice(2);
        if (s.phase !== 'won' || s.daily || s.day === 21 || !choices.includes(action.route)) { reason = 'locked'; break; }
        s.routes.push(action.route);
        newDay(s); break;
      }
      case 'nextDay':
        if (s.phase !== 'night' || s.day === chapter(s)) { reason = 'notPlaying'; break; }
        newDay(s);
        break;
      case 'recruit': {
        const def = HEROES.find(h => h.id === action.hero);
        const h = s.heroes.find(h => h.id === action.hero);
        if (!['playing', 'night'].includes(s.phase)) reason = 'notPlaying';
        else if (!def || !h || h.hired) reason = 'unavailable';
        else if (!s.daily && s.day < def.unlock) reason = 'locked';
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
  function validRoster(s) {
    if (!Array.isArray(s.heroes) || s.heroes.length !== 6 || !s.upgrades || !int(s.upgrades.bikes,0,1) || !int(s.upgrades.beds,0,1)) return false;
    for (let i = 0; i < 6; i++) {
      const h = s.heroes[i];
      if (!h || h.id !== HEROES[i].id || typeof h.hired !== 'boolean' || (i < 3 && !h.hired) || !int(h.fatigue, 0, 10) || !Array.isArray(h.training) || h.training.length !== 3 || h.training.some(x => !int(x, 0, 2)) || h.training.reduce((a, b) => a + b, 0) > 4 || (h.busy !== null && typeof h.busy !== 'string')) return false;
      if (!int(h.xp,0,126) || (h.role !== null && (!ROLES.includes(h.role) || h.xp < 3))) return false;
    }
    return true;
  }
  const validName = name => typeof name === 'string' && /^[a-zA-Z0-9]{1,32}$/.test(name);
  function validReport(r, i) {
    if (!r || r.day !== i + 1 || !int(r.successes, 0, 6) || r.failures !== 6 - r.successes || !int(r.trust, 0, 100) || !int(r.funds, 0, 10000)) return false;
    if (r.calls === undefined) return r.day <= 8 && r.seal === undefined;
    if (typeof r.stamp !== 'boolean' || (r.guest !== null && !(r.day>8 && HEROES.some(h=>h.id===r.guest)))) return false;
    if (!Array.isArray(r.calls) || r.calls.length !== 6 || !SHIFTS.includes(r.shift)) return false;
    if (r.stamp !== (!!r.guest && r.successes===6 && r.calls[5].team.includes(r.guest) && r.calls.slice(0,5).some(c=>c.team.includes(r.guest)))) return false;
    return r.calls.every(c => c && validName(c.kind) && ['success','failed','missed'].includes(c.status)
      && Array.isArray(c.team) && c.team.length <= 6 && c.team.every(id => HEROES.some(h => h.id === id))
      && Array.isArray(c.gap) && c.gap.length === 3 && c.gap.every(x => int(x,0,30))
      && int(c.reward, 1, 20) && (c.status === 'missed' ? c.start === null && c.back === null && c.chance === null :
         int(c.start,0,18) && int(c.back,c.start+1,18) && int(c.chance,0,100)))
      && r.seal === (r.calls[5].status === 'success') && r.successes === r.calls.filter(c => c.status === 'success').length;
  }
  function validState(s) {
    if (!s || s.version !== VERSION || !int(s.seed, 1, 4294967295) || !int(s.rng, 1, 4294967295) || !int(s.revision, 0, 100000)) return false;
    if (typeof s.pledged !== 'boolean' || (s.pledged && s.day<=8)) return false;
    if (typeof s.daily !== 'boolean' || !SHIFTS.includes(s.shift) || !Array.isArray(s.routes) || s.routes.length !== (s.day <= 8 ? 0 : s.day <= 14 ? 1 : 2) || s.routes.some((r,i) => !PROJECTS.slice(2*i, 2*i+2).includes(r))) return false;
    if (!['ready', 'playing', 'night', 'won', 'lost'].includes(s.phase) || !int(s.day, 1, s.daily ? 1 : 21) || !int(s.tick, 0, DAY_LENGTH) || !int(s.trust, 0, 100) || !int(s.funds, 0, 10000)) return false;
    if (!validRoster(s) || !Array.isArray(s.tasks) || s.tasks.length !== 6) return false;
    if (!Array.isArray(s.history) || s.history.length !== s.day - (s.tick === DAY_LENGTH ? 0 : 1) || !s.history.every(validReport) || !Array.isArray(s.log) || s.log.length > 120 || !Array.isArray(s.commands) || s.commands.length > 64 || s.commands.some(x => typeof x !== 'string' || x.length > 100)) return false;
    const d = s.dawn;
    if (d === null) {
      if (s.daily || s.day > 8 || s.shift !== 'steady') return false;
    } else if (!d || Object.keys(d).sort().join() !== 'funds,heroes,rng,trust,upgrades' || !int(d.trust,1,100) || !int(d.funds,0,10000) || !int(d.rng,1,4294967295) || !validRoster(d) || d.heroes.some(h => h.busy !== null)) return false;
    // Rebuild all authored parameters: a checksum alone is not structural validation.
    const authored = makeTasks({ ...s, rng: d?.rng || s.seed });
    for (let i = 0; i < 6; i++) {
      const t = s.tasks[i], base = authored[i];
      if (!t || t.id !== base.id || t.index !== i || t.site !== base.site || !(d || !base.kind.startsWith("task") ? [base.kind] : [base.kind.replace(/\d$/, '0'), base.kind.replace(/\d$/, '1'), base.kind]).includes(t.kind)) return false;
      for (const key of ['open', 'due', 'duration', 'distance', 'reward', 'effort', 'minTeam']) if (t[key] !== base[key]) return false;
      if (JSON.stringify(t.need) !== JSON.stringify(base.need) || JSON.stringify(t.depends) !== JSON.stringify(base.depends)) return false;
      if (!['future', 'waiting', 'active', 'success', 'failed', 'missed'].includes(t.status) || !Array.isArray(t.team) || new Set(t.team).size !== t.team.length || t.team.some(id => !s.heroes.some(h => h.id === id && h.hired))) return false;
      if(t.booking!==undefined){
        const b=t.booking;
        if(!b||!['future','waiting'].includes(t.status)||!int(b.tick,Math.max(t.open,s.tick+1),t.due-1)||
           !Array.isArray(b.team)||b.team.length<t.minTeam||new Set(b.team).size!==b.team.length||
           b.team.some(id=>!s.heroes.some(h=>h.id===id&&h.hired)))return false;
      }
      const assigned = ['active', 'success', 'failed'].includes(t.status);
      if (assigned) {
        if (t.team.length < t.minTeam || !int(t.startAt, t.open, s.tick) || !int(t.finishAt, t.startAt + t.duration + 1, t.due) || !int(t.returnAt, t.finishAt + 1, DAY_LENGTH) || t.finishAt - t.startAt - t.duration !== t.returnAt - t.finishAt || !int(t.chance, 0, 100) || !Array.isArray(t.totals) || t.totals.length !== 3 || t.totals.some(n => !int(n, 0, 60))) return false;
        const ratio = Math.min(...t.need.map((n, j) => n === 0 ? 1 : t.totals[j] / n), 1);
        if (t.chance !== Math.floor(100 * ratio * ratio + 1e-7) || t.returnAt - t.finishAt > t.distance) return false;
        if ((t.status === 'success' && t.chance === 0) || (t.status === 'failed' && t.chance === 100)) return false;
        if (t.depends.some(id => { const dep = s.tasks.find(x => x.id === id); return dep.status !== 'success' || dep.finishAt > t.startAt; })) return false;
        if (!handoff(s,t,t.team)) return false;
        if (t.status === 'active' && t.finishAt <= s.tick) return false;
        if (t.status !== 'active' && t.finishAt > s.tick) return false;
      } else if (t.team.length || [t.startAt, t.finishAt, t.returnAt, t.chance, t.totals].some(x => x !== null)) return false;
      if (t.status === 'missed' && t.due >= s.tick || t.status === 'future' && t.open <= s.tick) return false;
      if (t.status === 'waiting' && (t.open > s.tick || t.due < s.tick)) return false;
    }
    for (const h of s.heroes) {
      const assignments = s.tasks.filter(t => t.team.includes(h.id) && t.returnAt > s.tick);
      if (assignments.length > 1 || (h.busy ? assignments.length !== 1 || assignments[0].id !== h.busy : assignments.length !== 0)) return false;
    }
    if (s.phase === 'ready' && JSON.stringify(s) !== JSON.stringify(createGame(s.seed,s.daily))) return false;
    if (s.phase === 'playing' && (s.tick >= DAY_LENGTH || s.trust === 0)) return false;
    if (s.phase === 'night' && (s.tick !== DAY_LENGTH || s.day === chapter(s) || s.trust === 0)) return false;
    if (s.phase === 'won' && (s.day !== chapter(s) || s.tick !== DAY_LENGTH || !cleared(s))) return false;
    if (s.phase === 'lost' && s.trust > 0 && !(s.day === chapter(s) && s.tick === DAY_LENGTH && !cleared(s))) return false;
    if (s.log.some(e => !e || !int(e.day, 1, s.day) || !int(e.tick, 0, DAY_LENGTH) || !validName(e.key) || !e.values || typeof e.values !== 'object' || Object.values(e.values).some(v => !validName(v) && !int(v,0,100)))) return false;
    return true;
  }
  function validate(s) {
    try { return validState(s); } catch { return false; }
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
      if (![1,VERSION].includes(envelope.version) || typeof envelope.payload !== 'string' || checksum(envelope.payload) !== envelope.checksum) return null;
      const s = JSON.parse(envelope.payload);
      if (s.version !== envelope.version) return null;
      if (s.version === 1) {
        if (!int(s.day,1,8)) return null;
        Object.assign(s, { version: VERSION, routes: [], shift: 'steady', daily: false, dawn: null, pledged: false });
        s.heroes.forEach(h => { h.role = null; h.xp = s.tasks.filter(t => t.status === 'success' && t.team.includes(h.id)).length; });
        if (s.phase === 'ready') {
          const fresh = createGame(s.seed);
          if (s.day !== 1 || s.revision !== 0 || s.tick || s.trust !== 60 || s.funds !== 8 || !validate({ ...s, phase: 'playing' })) return null;
          return fresh;
        }
      }
      return validate(s) ? s : null;
    } catch { return null; }
  }
  return Object.freeze({ VERSION, DAY_LENGTH, SKILLS, HEROES, SITES, guest, stamp, ROLES, PROJECTS, SHIFTS, chapter, route, focus, theme, target, bonus, canSchedule, withShift, contract, options, nextStop, createGame, heroStats, preview, apply, trainingCost, validate, serialize, restore });
});
