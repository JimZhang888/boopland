/* Stacks start at the soil and run outwards. A route uses the four printed plot numbers. */
const Sprout = (() => {
  'use strict';
  function grow(field, pair, plot) {
    const merges = [0, 0], harvests = [false, false];
    const ends = field[plot].map((stack, side) => {
      let crop = pair[side], i = 0;
      while (stack[i] === crop) { crop++; i++; }
      merges[side] = i;
      harvests[side] = crop === 4;
      return crop === 4 ? stack.slice(i) : [crop, ...stack.slice(i)];
    });
    const blocked = Number(ends[0].length > 3) + 2 * Number(ends[1].length > 3);
    // Commit neither end on overflow, even if the opposite end earned a harvest.
    const next = blocked ? field : field.slice();
    if (!blocked) next[plot] = ends;
    return { field: next, merges, gain: blocked ? 0 : merges[0] + merges[1], harvests, blocked };
  }

  // A resting plot becomes available again as soon as a different plot is
  // planted. Derive this from the path so redo and recovery need no flags.
  const resting = (level, path, j) => level.rotation && Number(path.at(-1)) === j + 1;
  function replay(level, path = '') {
    let field = level.field, score = 0, peak = 0, doubles = 0, baskets = 0;
    if (typeof path !== 'string' || path.length > level.seeds.length || /[^1234]/.test(path)) return null;
    for (let i = 0; i < path.length; i++) {
      if (level.rotation && i && path[i] === path[i-1]) return null;
      const step = grow(field, level.seeds[i], path[i] - 1);
      if (step.blocked) return null;
      field = step.field;
      score += step.gain;
      peak = Math.max(peak, step.gain);
      if (step.merges.every(Boolean)) doubles++;
      baskets += step.harvests.filter(Boolean).length;
    }
    const seed = level.seeds[path.length];
    const moves = seed ? field.map((_, col) => resting(level,path,col)
      ? { field, blocked:4, merges:[0,0], harvests:[false,false], gain:0 }
      : grow(field,seed,col)) : [];
    return { field, path, score, peak, doubles, baskets, seed, moves, stuck: !!seed && moves.every(m => m.blocked) };
  }

  // At most 4^7 leaves. Hints always solve from the player's position.
  function solve(level, start = replay(level)) {
    const result = { best: -1, count: 0, ways: 0, route: '' };
    function visit(field, path, score) {
      const pair = level.seeds[path.length];
      if (!pair) {
        result.count++;
        if (score > result.best) {
          result.best = score;
          result.ways = 0;
          result.route = path;
        }
        if (score === result.best) result.ways++;
        return;
      }
      for (let j = 0; j < 4; j++) {
        if (resting(level,path,j)) continue;
        const move = grow(field, pair, j);
        if (!move.blocked) visit(move.field, path + (j + 1), score + move.gain);
      }
    }
    visit(start.field, start.path, start.score);
    return result;
  }
  // A legal seed can still force a later dead end. Search prefixes from the
  // player's last move backwards, retaining every decision we can keep.
  function branch(level, start, target = 0) {
    let prefix = start.path;
    for (;;) {
      const position = prefix === start.path ? start : replay(level,prefix);
      const solution = solve(level,position);
      if (solution.best >= target) {
        return {prefix, rewind:start.path.length-prefix.length, best:solution.best,
          plot:solution.route[prefix.length] ? Number(solution.route[prefix.length])-1 : -1};
      }
      if (!prefix) return null;
      prefix = prefix.slice(0,-1);
    }
  }
  function parse(record) {
    const [garden, list] = record.split(' | ');
    const field = garden.split(' ').map(pair => pair.split(':').map(stack => Array.from(stack, Number)));
    const seeds = list.split(' ').map(pair => Array.from(pair, Number));
    return { field, seeds };
  }
  function encode({field, seeds}) {
    return field.map(pair => pair.map(stack => stack.join('')).join(':')).join(' ') + ' | ' +
      seeds.map(pair => pair.join('')).join(' ');
  }
  function modified(level, index, side, crop) {
    const seeds = level.seeds.map(pair => pair.slice());
    seeds[index][side] = crop;
    return { field: level.field, seeds };
  }
  function rng(key) {
    let state = key | 0;
    return (max = 1) => {
      state = Math.imul(1664525, state) + 1013904223 | 0;
      return Math.floor((state >>> 0) * max / 4294967296);
    };
  }
  // Bias each seed toward one or both of the currently exposed crops.
  // Every generated garden has at least one complete route.
  function generate(rand, steps, depth, fruitCount) {
    function stack() {
      const s = [], n = Math.min(3, Math.max(0, depth + rand(3) - 1));
      for (let i = 0; i < n; i++) {
        const prev = s[i-1];
        let v = rand(fruitCount);
        if (i && (v === prev || rand(4) === 0)) v = (prev + 1) % fruitCount;
        s.push(v);
      }
      return s;
    }
    const field = Array.from({length: 4}, () => [stack(), stack()]);
    const seeds = [];
    let f = field;
    for (let i = 0; i < steps; i++) {
      const j = rand(4);
      const pair = f[j].map(s => s.length && (s.length === 3 || rand(10) < 6) ? s[0] : rand(fruitCount));
      seeds.push(pair);
      f = grow(f, pair, j).field;
    }
    return {field, seeds};
  }

  function daily(day) {
    const rand = rng(day);
    let candidate;
    for (let i = 0; i < 20; i++) {
      const level = generate(rand, 6, 2, 3);
      const result = solve(level);
      if (!candidate || result.best > candidate.result.best) candidate = { level, result };
      if (result.count > 4 && result.count < 450 && result.ways <= 3 && result.best >= 10) return level;
    }
    return candidate.level;
  }
  function stars(score, max) {
    return score === max ? 3 : score >= Math.ceil(max * .75) ? 2 : 1;
  }
  return { grow, replay, solve, branch, parse, encode, modified, rng, generate, daily, stars };
})();
if (typeof module === 'object') module.exports = Sprout;
