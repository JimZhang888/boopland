/* Seat Harmony — shared, DOM-free rules. No hidden answer is used by the solver. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.SeatHarmony = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const VERSION = 1;
  const distance = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
  const clone = value => JSON.parse(JSON.stringify(value));
  function createState(level) {
    return { level: level.id, placements: level.people.map(() => null), history: [], moves: 0, hints: 0, seed: level.seed };
  }
  function validPlacements(level, p) {
    return Array.isArray(p) && p.length === level.people.length && p.every(v => v === null || Number.isInteger(v) && v >= 0 && v < level.seats.length) && new Set(p.filter(v => v !== null)).size === p.filter(v => v !== null).length;
  }
  function hazards(level, placements, seatIndex, personIndex = -1) {
    const seat = level.seats[seatIndex];
    if (!seat) return { noise: [], scent: [] };
    const result = { noise: seat.noise ? ['environment'] : [], scent: seat.scent ? ['environment'] : [] };
    level.people.forEach((person, i) => {
      if (i === personIndex || placements[i] === null || placements[i] === undefined) return;
      if (distance(seat, level.seats[placements[i]]) <= 1) {
        if (person.noisy) result.noise.push(i);
        if (person.scented) result.scent.push(i);
      }
    });
    return result;
  }
  function evaluateRule(level, placements, personIndex, rule) {
    const at = placements[personIndex];
    if (at === null || at === undefined) return { ok: null, reason: 'unseated' };
    const seat = level.seats[at];
    let ok = false;
    switch (rule.type) {
      case 'window': ok = seat.window; break;
      case 'aisle': ok = seat.aisle; break;
      case 'front': ok = seat.y === Math.min(...level.seats.map(s => s.y)); break;
      case 'back': ok = seat.y === Math.max(...level.seats.map(s => s.y)); break;
      case 'table': ok = seat.table === rule.table; break;
      case 'quiet': case 'fresh': {
        const sources = hazards(level, placements, at, personIndex)[rule.type === 'quiet' ? 'noise' : 'scent'];
        return { ok: sources.length === 0, reason: rule.type, sources };
      }
      default: {
        const target = placements[rule.target];
        if (target === null || target === undefined) return { ok: null, reason: 'waiting', target: rule.target };
        const other = level.seats[target];
        const d = distance(seat, other);
        if (rule.type === 'neighbor') ok = d === 1;
        else if (rule.type === 'apart') ok = d >= 2;
        else if (rule.type === 'near') ok = d <= 2;
        else if (rule.type === 'far') ok = d >= 3;
        else if (rule.type === 'together') ok = seat.table === other.table;
        else if (rule.type === 'separate') ok = seat.table !== other.table;
        else throw new Error('Unknown rule: ' + rule.type);
        return { ok: !!ok, reason: rule.type, distance: d, tables: [seat.table, other.table] };
      }
    }
    return { ok: !!ok, reason: rule.type };
  }
  function evaluate(level, state) {
    const guests = level.people.map((person, i) => {
      const rules = person.rules.map(rule => evaluateRule(level, state.placements, i, rule));
      return { seated: state.placements[i] !== null, happy: state.placements[i] !== null && rules.every(r => r.ok === true), rules };
    });
    const happy = guests.filter(g => g.happy).length;
    const seated = guests.filter(g => g.seated).length;
    return { guests, happy, seated, won: happy === level.people.length };
  }
  function move(level, state, personIndex, destination) {
    if (!Number.isInteger(personIndex) || !level.people[personIndex] || !(destination === null || Number.isInteger(destination) && level.seats[destination]) || !validPlacements(level, state.placements)) return false;
    const origin = state.placements[personIndex];
    if (origin === destination) return false;
    state.history.push(state.placements.slice());
    if (state.history.length > 128) state.history.shift();
    if (destination !== null) {
      const occupant = state.placements.indexOf(destination);
      if (occupant !== -1) state.placements[occupant] = origin;
    }
    state.placements[personIndex] = destination;
    state.moves++;
    return true;
  }
  // Translate a seated pair without rotating their arrangement. These are
  // two ordinary seat exchanges in one history frame, including overlaps.
  function pairDestination(level, state, first, second, to) {
    const a=state.placements[first], b=state.placements[second];
    const origin=level.seats[a], mate=level.seats[b], dest=level.seats[to];
    if(!origin || !mate || !dest || first===second || a===to) return -1;
    return level.seats.findIndex(s=>s.x===mate.x+dest.x-origin.x && s.y===mate.y+dest.y-origin.y);
  }
  function shiftPair(level,state,first,second,to) {
    const mate=pairDestination(level,state,first,second,to);
    if(mate<0 || !validPlacements(level,state.placements)) return false;
    const plan={placements:state.placements.slice(),history:[],moves:0};
    if(!move(level,plan,first,to)||!move(level,plan,second,mate))return false;
    state.history.push(state.placements.slice());
    if(state.history.length>128)state.history.shift();
    state.placements=plan.placements;
    state.moves+=plan.moves;
    return true;
  }
  function undo(state) {
    if (!state.history.length) return false;
    state.placements = state.history.pop();
    state.moves++;
    return true;
  }
  function restart(level) { return createState(level); }
  function stars(level, state) {
    if (!evaluate(level, state).won) return 0;
    return state.hints === 0 && state.moves <= level.par ? 3 : state.hints <= 3 ? 2 : 1;
  }
  function solve(level, options = {}) {
    const p = level.people.map(() => null), used = new Set(), answers = [];
    const limit = options.limit || Infinity;
    const unary = level.people.map(person => level.seats.map((_, s) => s).filter(s => {
      const i = level.people.indexOf(person); p[i] = s;
      const valid = person.rules.filter(r => r.target === undefined).every(r => evaluateRule(level, p, i, r).ok !== false);
      p[i] = null; return valid;
    }));
    const order = level.people.map((_, i) => i).sort((a, b) => unary[a].length - unary[b].length || level.people[b].rules.length - level.people[a].rules.length);
    function compatible() {
      return level.people.every((person, i) => p[i] === null || person.rules.every(r => evaluateRule(level, p, i, r).ok !== false));
    }
    function visit(depth) {
      if (answers.length >= limit) return;
      if (depth === order.length) { answers.push(p.slice()); return; }
      const i = order[depth];
      for (const s of unary[i]) {
        if (used.has(s)) continue;
        p[i] = s; used.add(s);
        if (compatible()) visit(depth + 1);
        used.delete(s); p[i] = null;
      }
    }
    visit(0);
    return answers;
  }
  function hint(level, state, tier = 1, personIndex) {
    const answers = solve(level);
    if (!answers.length || evaluate(level, state).won) return null;
    answers.sort((a, b) => b.filter((s, i) => s === state.placements[i]).length - a.filter((s, i) => s === state.placements[i]).length);
    const answer = answers[0];
    let person = personIndex;
    if (!Number.isInteger(person) || !level.people[person] || answer[person] === state.placements[person]) {
      const changed = level.people.map((_, i) => i).filter(i => answer[i] !== state.placements[i]);
      changed.sort((a, b) => new Set(answers.map(p => p[a])).size - new Set(answers.map(p => p[b])).size);
      person = changed[0];
    }
    const candidates = [...new Set(answers.map(p => p[person]))].sort((a, b) => a - b);
    const result = { tier: Math.max(1, Math.min(3, tier)), person, candidates, seat: answer[person], rule: level.people[person].rules[0] };
    state.hints++;
    return result;
  }
  // Derive the wishes from a valid seating, then discard that seating.
  // The original solver still finds hints and accepts alternate arrangements.
  function remix(source, seed, random) {
    const level = clone(source);
    level.seed = seed;
    const seats = level.seats.map((_,i) => i);
    for (let i = seats.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [seats[i],seats[j]] = [seats[j],seats[i]];
    }
    const assigned = seats.slice(0,level.people.length);
    const pick = list => list[Math.floor(random()*list.length)];
    level.people.forEach((person,i) => {
      const at = level.seats[assigned[i]];
      const fits = rule => evaluateRule(level,assigned,i,rule).ok;
      const local = ['front','back','window','aisle','quiet','fresh'].map(type => ({type})).filter(fits);
      const table = {type:'table',table:at.table};
      const rules = [local.length ? pick(local) : table];
      if (level.stage >= 3 && rules[0].type !== 'table' && random() < .6) rules.push(table);
      const target = (i + 1 + Math.floor(random()*(assigned.length-1))) % assigned.length;
      const relations = ['neighbor','apart','near','far','together','separate'].map(type => ({type,target})).filter(fits);
      rules.push(pick(relations));
      person.rules = rules;
    });
    return level;
  }
  function newProgress(levels) {
    return { version: VERSION, current: 0, stars: levels.map(() => 0), introSeen: false, state: createState(levels[0]) };
  }
  function markWin(progress, levels) {
    const level = levels[progress.current];
    const score = stars(level, progress.state);
    if (!score) return false;
    progress.stars[progress.current] = Math.max(score, progress.stars[progress.current]);
    return true;
  }
  function unlocked(progress) {
    if (progress.freeChoice) return progress.stars.length - 1;
    const first = progress.stars.indexOf(0);
    return first < 0 ? progress.stars.length - 1 : first;
  }
  function openLevel(progress, levels, id) {
    if (!Number.isInteger(id) || !levels[id] || id > unlocked(progress)) return false;
    progress.current = id; progress.state = createState(levels[id]); return true;
  }
  function save(progress) { return JSON.stringify(progress); }
  function restore(raw, levels) {
    const clean = newProgress(levels);
    if (!raw) return { progress: clean, recovered: false };
    try {
      const data = JSON.parse(raw);
      if (!data || data.version !== VERSION || !Array.isArray(data.stars) || data.stars.length !== levels.length || !data.stars.every(n => Number.isInteger(n) && n >= 0 && n <= 3)) throw new Error('progress');
      clean.stars = data.stars.slice();
      // Later victories cannot unlock a gap in the journey.
      const first = clean.stars.indexOf(0);
      if (first !== -1) clean.stars.fill(0, first + 1);
      clean.introSeen = data.introSeen === true;
      if (!Number.isInteger(data.current) || data.current < 0 || data.current > unlocked(clean)) throw new Error('current');
      const level = levels[data.current], state = data.state;
      if (!state || state.level !== level.id || state.seed !== level.seed || !validPlacements(level, state.placements) || !Number.isInteger(state.moves) || state.moves < 0 || state.moves > 100000 || !Number.isInteger(state.hints) || state.hints < 0 || state.hints > 100000 || !Array.isArray(state.history) || state.history.length > 128 || !state.history.every(p => validPlacements(level, p))) throw new Error('state');
      clean.current = data.current; clean.state = clone(state);
      return { progress: clean, recovered: false };
    } catch (_) { return { progress: newProgress(levels), recovered: true }; }
  }
  return { VERSION, remix, distance, createState, validPlacements, hazards, evaluateRule, evaluate, move, shiftPair, pairDestination, undo, restart, stars, solve, hint, newProgress, markWin, unlocked, openLevel, save, restore };
});
