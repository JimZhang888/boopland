// Quantities are per pan. Gold is kept as integer centigrams.
(function (root) {
  'use strict';
  const clamp = (n, low = 0, high = 1) => Math.max(low, Math.min(high, n));
  const thresholds = [0, 1, 3, 5, 8];
  const layers = [
    [1, 1, 1],
    [1.18, 0.75, 1.3],
    [1.4, 1.25, 1.12],
    [0.74, 0.9, 0.68],
    [0.92, 0.84, 0.87]
  ];
  function random(seed) {
    return function () {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  // The next draw is fixed until the pan is finished, including across restarts.
  function fresh(state, zone) {
    const seed = Math.floor(Math.random() * 0xffffffff),
      roll = random(seed);
    const visit = state.visits[zone];
    const first = 3 + 3 * zone;
    const group = [first, first + 1, first + 2];
    const lowest = Math.min(...group.map((id) => state.stars[id]));
    const choices = group.filter((id) => state.stars[id] === lowest);
    const item = visit < 3 ? group[visit] : choices[Math.floor(roll() * choices.length)];
    return {
      seed,
      item,
      crab: visit === 1 || (visit > 2 && roll() < 0.23),
      clean: 0,
      loose: 0,
      water: 100,
      finesse: 0,
      bonus: 0,
      best: false,
      novel: false
    };
  }

  function finds(pan) {
    const roll = random(pan.seed),
      angle = roll() * Math.PI * 2;
    const pieces = [0, 0, 1, 0, 1, pan.item];
    if (pan.crab) pieces.splice(4, 0, 2);
    return pieces.map((id, i) => {
      const a = angle + (i * 2 * Math.PI) / (pieces.length - 1);
      const radius = i === pieces.length - 1 ? 0 : 0.38 + roll() * 0.13;
      return {
        id,
        x: Math.cos(a) * radius,
        y: Math.sin(a) * radius,
        at: [10, 24, 42, 58, 73, 82, 95][i === pieces.length - 1 ? 6 : i],
        gold: id === 0 ? 3 + Math.floor(roll() * 9) : id === 1 ? 34 + Math.floor(roll() * 88) : 0
      };
    });
  }

  function initial() {
    const state = {
      v: 1,
      zone: 0,
      visits: Array(5).fill(0),
      pans: Array(thresholds.length).fill(null),
      grams: 0,
      stars: Array(18).fill(0),
      shelf: Array(18).fill(null),
      count: Array(18).fill(0),
      best: 0,
      sound: true
    };
    state.pans[0] = fresh(state, 0);
    return state;
  }
  const valid = (n) => Number.isSafeInteger(n) && n >= 0 && n < 1e12;
  const int = (n) => (valid(n) ? n : 0);
  const total = (s) => s.visits.reduce((a, b) => a + b, 0);
  const unlocked = (s, z) => valid(z) && thresholds[z] <= total(s);
  function restore(data) {
    const s = initial();
    if (!data || typeof data !== 'object' || data.v !== 1) return s;
    s.sound = data.sound !== false;
    s.grams = int(data.grams);
    s.best = int(data.best);
    s.visits = s.visits.map((_, i) => int(data.visits?.[i]));
    s.zone = unlocked(s, data.zone) ? data.zone : 0;
    s.count = s.count.map((_, i) => int(data.count?.[i]));
    s.stars = s.stars.map((_, id) => (s.count[id] && id >= 3 ? clamp(int(data.stars?.[id]), 1, 3) : 0));
    const shelf = Array.isArray(data.shelf) ? data.shelf : [];
    s.shelf = s.shelf.map((_, i) => {
      const id = shelf[i];
      return valid(id) && s.count[id] && shelf.indexOf(id) === i ? id : null;
    });
    s.count.forEach((n, id) => {
      if (n && !s.shelf.includes(id)) s.shelf[s.shelf.indexOf(null)] = id;
    });
    s.pans = thresholds.map((_, z) => {
      const p = data.pans?.[z];
      if (
        !p ||
        !valid(p.seed) ||
        !valid(p.item) ||
        Math.floor((p.item - 3) / 3) !== z ||
        !['clean', 'loose', 'water', 'finesse'].every(
          (k) => Number.isFinite(p[k]) && p[k] >= 0 && p[k] <= 100
        )
      ) {
        return z === s.zone ? fresh(s, z) : null;
      }
      return {
        seed: p.seed,
        item: p.item,
        crab: !!p.crab,
        clean: p.clean,
        loose: Math.min(100 - p.clean, p.loose),
        water: p.water,
        finesse: p.finesse,
        bonus: int(p.bonus),
        best: !!p.best,
        novel: !!p.novel
      };
    });
    return s;
  }

  const goals = [45, 80], lowWater = 14;
  const bands = [
    { slope: 0.52, rough: 1.02, inner: 0.62, outer: 1.0575 },
    { slope: 0.46, rough: 0.90, inner: 0.56, outer: 0.9375 }
  ];
  const band = (z) => bands[z === 4 ? 1 : 0];
  function onTarget(p, z, radius) {
    const { inner, outer } = band(z);
    return p.water > lowWater && radius > inner && radius < outer;
  }
  function rating(p) {
    return p.finesse >= goals[1] ? 3 : p.finesse >= goals[0] ? 2 : 1;
  }
  function finish(s, p, pieces) {
    p.clean = 100;
    p.loose = 0;
    p.bonus = Math.round(p.finesse * 0.68);
    p.novel = !s.count[p.item];
    let gold = p.bonus;
    for (const f of pieces) {
      gold += f.gold;
      if (!s.count[f.id]++) s.shelf[s.shelf.indexOf(null)] = f.id;
    }
    s.stars[p.item] = Math.max(s.stars[p.item], rating(p));
    s.visits[s.zone]++;
    s.grams += gold;
    p.best = gold > s.best;
    s.best = Math.max(s.best, gold);
  }

  // Input distances are measured in pan radii. Motion loosens the top layer.
  // Only suspended sand can escape. A steady slope carries it over the lip.
  function swirl(f, z, angle, radius) {
    const {inner, outer} = band(z);
    if (radius < .16 || radius >= outer) f.turn = 0;
    else if (radius < inner && f.r < inner) f.turn = clamp((f.turn || 0) + angle, -Math.PI, Math.PI);
    const ready = Math.abs(f.turn) >= Math.PI && radius > inner;
    if (ready) f.turn = 0;
    return ready;
  }
  function wash(state, pieces, distance, arc, radius, reversal, seconds, whirl = false) {
    const z = state.zone,
      p = state.pans[z];
    const result = { spill: 0, gentle: false, gained: [] };
    if (p.clean >= 100 || p.water <= 0) return result;
    const before = p.clean;
    const layer = before < 35 ? 0 : before < 72 ? 1 : 2;
    const range = band(z);
    const slope = clamp((radius - range.slope) * 3.2);
    const strength = layers[z][layer] * (0.64 + 0.36 * clamp(p.water / 30));
    const spin = Math.min(arc, distance * 3);
    const contact = 1 - 0.69 * clamp((radius - 0.72) * 3.5);
    const agitation =
      contact * (distance * 4.4 + spin * 1.85 + (reversal ? (z === 1 ? 10 : 4.6) : 0)) * strength;
    p.loose = Math.min(100 - p.clean, 38, p.loose + agitation);
    const rough = clamp((radius - range.rough) * 4);
    const rinse = whirl && onTarget(p, z, radius);
    const effort = (rinse ? 13 : 0) + 1.9 * distance + spin * 0.79 + slope * (distance * 3.2 + seconds * 27);
    result.spill = Math.min(p.loose, effort, p.water * 4);
    result.gentle = onTarget(p, z, radius);
    if (result.gentle) p.finesse = Math.min(100, p.finesse + result.spill);
    p.clean += result.spill;
    p.loose -= result.spill;
    const waterCost =
      (result.spill * (0.39 + slope * 0.2 + rough * 0.74) +
        distance * 0.38 +
        (result.spill ? seconds * slope * (2.3 + rough * 6) : 0)) *
      [1, 0.93, 2.35, 0.63, 1.18][z];
    p.water = clamp(p.water - waterCost * (rinse ? .52 : 1) + (z === 3 ? distance * 0.72 : 0), 0, 100);
    if (p.water < 0.05) p.water = 0;
    result.gained = pieces.filter((f) => f.at > before && f.at <= p.clean);
    // Let the last few grains drain with the current instead of stalling at 99%.
    if (p.clean >= 99) finish(state, p, pieces);
    return result;
  }
  const api = { random, thresholds, fresh, finds, initial, total, restore, unlocked, wash, clamp,
    rating, swirl, goals, lowWater, band, onTarget };
  if (typeof module === 'object') module.exports = api;
  else root.Prospect = api;
})(globalThis);
