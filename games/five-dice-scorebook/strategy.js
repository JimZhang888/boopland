(() => {
  'use strict';
  const {lines, points} = FiveDiceScorebook;
  const range = n => Array.from({length:n}, (_, i) => i);
  const slots = range(5), categories = range(8);
  const heldDice = (dice, mask) => dice.filter((_, i) => mask & (1 << i));
  const merge = (dice, mask, row) => row.map((face,i) => mask & (1 << i) ? dice[i] : face);
  const key = dice => dice.slice().sort().join('');
  const scores = dice => Object.values(points(dice));
  const openLines = open => categories.filter(i => open & (1 << i));

  // For a random throw the identities of equal dice do not matter. Aggregate
  // all permutations into a weighted edge from a kept multiset to a hand.
  let graph;
  function build() {
    const hands = [], keeps = [], indices = new Map(), ids = new Map();
    function visit(dice) {
      if (dice.length === 5) {
        indices.set(key(dice), hands.length);
        hands.push({dice, score:scores(dice)});
        return;
      }
      ids.set(key(dice), keeps.length);
      keeps.push(dice);
      for (let f = dice.at(-1) || 1; f <= 6; f++) visit([...dice,f]);
    }
    visit([]);
    const edges = keeps.map(dice => {
      const counts = new Map();
      const weight = 6 ** (5 - dice.length);
      for (let n = 0; n < weight; n++) {
        const next = dice.slice();
        for (let j = n; next.length < 5; j = Math.floor(j/6)) next.push(1+j%6);
        const id = indices.get(key(next));
        counts.set(id, (counts.get(id) || 0) + 1);
      }
      return [...counts].map(([id, count]) => ({id, p:count / weight}));
    });
    for (const h of hands) h.actions = [...new Set(range(31).map(m => ids.get(key(heldDice(h.dice,m)))))];
    graph = {hands, ids, edges};
  }
  function mean(edges, values) {
    let sum = 0;
    for (const edge of edges) sum += values[edge.id] * edge.p;
    return sum;
  }
  // Bellman recursion over remaining lines and remaining rolls. The short
  // horizon opponent deliberately assigns no value to the next round.
  const cache = new Map();
  function table(open, greedy = false) {
    if (!open) return {value:0};
    const id = open + (greedy ? 256 : 0);
    if (cache.has(id)) return cache.get(id);
    if (!graph) build();
    const {hands, edges} = graph;
    const free = openLines(open);
    const future = categories.map(i => !greedy && free.includes(i) ? table(open ^ (1 << i)).value : 0);
    let values = hands.map(h => {
      let best = 0;
      for (const i of free) best = Math.max(best, h.score[i] + future[i]);
      return best;
    });
    const stop = values, roll = [null];
    for (let left = 1; left <= 2; left++) {
      const trials = edges.map(e => mean(e, values));
      roll.push(trials);
      values = hands.map((h,j) => {
        let v = stop[j];
        for (const a of h.actions) v = Math.max(v, trials[a]);
        return v;
      });
    }
    const result = {future, roll, value:mean(edges[0],values)};
    cache.set(id, result);
    return result;
  }
  function advice(open, dice, left, mask = 0, greedy = false) {
    const {future,roll} = table(open,greedy);
    const score = scores(dice);
    const writes = openLines(open).map(i => ({i, n:score[i], value:score[i]+future[i]}))
      .sort((a,b) => b.value-a.value || b.n-a.n);
    const trials = [];
    let current;
    if (left) {
      const used = new Set();
      for (let m = 0; m < 31; m++) {
        const id = graph.ids.get(key(heldDice(dice,m)));
        const trial = {mask:m, id, value:roll[left][id]};
        if (m === mask) current = trial;
        if (!used.has(id)) trials.push(trial);
        used.add(id);
      }
      trials.sort((a,b) => b.value-a.value);
    }
    const best = trials[0]?.value > writes[0].value + 1e-8 ? trials[0] : writes[0];
    return {best,writes,trials,current};
  }
  function odds(dice, mask, i) {
    if (mask === 31) return +(scores(dice)[i] > 0);
    if (!graph) build();
    const id = graph.ids.get(key(heldDice(dice,mask)));
    return mean(graph.edges[id],graph.hands.map(h => +(h.score[i] > 0)));
  }

  // Fixed, published throws for open-information endgames. Each column
  // belongs to a die, including on a reroll after it was released.
  const puzzles = [
    {lines:[0,3], budget:1, seed:'INK-26', target:38, max:42},
    {lines:[1,2], budget:1, seed:'INK-42', target:29, max:34},
    {lines:[5,7], budget:2, seed:'INK-60', target:45, max:47},
    {lines:[3,4], budget:2, seed:'INK-80', target:70, max:70},
    {lines:[2,6], budget:2, seed:'INK-2', target:62, max:68},
    {lines:[0,1,2], budget:2, seed:'INK-120', target:42, max:47},
    {lines:[5,3,7], budget:2, seed:'INK-143', target:80, max:84, last:7},
    {lines:[0,5,6], budget:3, seed:'INK-162', target:83, max:83, last:5},
    {lines:[1,2,3,4], budget:3, seed:'INK-188', target:93, max:98, last:3},
    {lines:[0,1,5,7], budget:3, seed:'INK-366', target:78, max:80, last:0},
    {lines:[2,4,5,6], budget:4, seed:'INK-239', target:133, max:133, last:6},
    {lines:[3,4,5,6], budget:4, seed:'INK-254', target:145, max:145, last:4}
  ];
  const validSeed = s => typeof s === 'string' && /^[A-Z0-9-]{1,16}$/.test(s);
  function tape(seed, turns = 8) {
    let state = 2166136261;
    if (seed) {
      for (const c of seed) state = Math.imul(state ^ c.charCodeAt(0),16777619);
    }
    function draw() {
      if (!seed) {
        if (!globalThis.crypto?.getRandomValues) return 1 + Math.floor(Math.random()*6);
        const b = new Uint8Array(1);
        do { crypto.getRandomValues(b); } while (b[0] >= 252);
        return b[0] % 6 + 1;
      }
      state = (state + 0x6D2B79F5) | 0;
      let x = Math.imul(state ^ state >>> 15, 1 | state);
      x ^= x + Math.imul(x ^ x >>> 7, 61 | x);
      return 1 + Math.floor(((x ^ x >>> 14) >>> 0) / 4294967296 * 6);
    }
    return range(turns).map(() => range(3).map(() => slots.map(draw)));
  }
  function solver(task, rows) {
    const memo = new Map();
    function solve(open, budget, dice = null, turns = 0) {
      if (!open) return {value:0};
      const free = openLines(open);
      const round = task.lines.length - free.length;
      const id = [open,budget,turns,dice?.join('')].join('/');
      if (memo.has(id)) return memo.get(id);
      if (!turns) {
        const v = solve(open,budget,rows[round][0],1);
        memo.set(id,v);
        return v;
      }
      const score = scores(dice);
      let best = {value:-Infinity};
      for (const i of free) {
        if (!score[i] || (task.last === i && free.length > 1)) continue;
        const value = score[i] + solve(open ^ (1 << i), budget).value;
        if (value > best.value) best = {i,value};
      }
      if (turns < 3 && budget > 0) {
        const seen = new Set();
        for (let mask = 0; mask < 31; mask++) {
          const next = merge(dice,mask,rows[round][turns]);
          if (seen.has(next.join(''))) continue;
          seen.add(next.join(''));
          const value = solve(open,budget-1,next,turns+1).value;
          if (value > best.value) best = {mask,value};
        }
      }
      memo.set(id,best);
      return best;
    }
    return solve;
  }
  // Counterfactual for review only. Keep the final hands exactly as played.
  // Prefer the fewest changed entries when several assignments tie.
  function reassign(history) {
    const cache = new Map();
    function visit(open,j) {
      if (j === history.length) return {score:0,changes:0,rows:[]};
      if (cache.has(open)) return cache.get(open);
      const turn = history[j], values = points(turn.rolls.at(-1).dice);
      let best;
      for (const i of openLines(open)) {
        const line = lines[i], n = values[line];
        const next = visit(open ^ (1 << i), j+1);
        const score = next.score + n;
        const changes = next.changes + +(turn.line !== line);
        if (!best || score > best.score || (score === best.score && changes < best.changes)) {
          best = {score,changes,rows:[{line,n},...next.rows]};
        }
      }
      cache.set(open,best);
      return best;
    }
    return visit(255,0);
  }
  // Open practice. All three rolls are on the page, and moving one
  // column changes three hands without creating or discarding any dice.
  const reels = [
    [243,0,2,3], [349,1,3,5], [516,2,3,4],
    [1666,1,2,5], [2246,0,4,3], [2268,2,3,5],
    [2615,0,4,5], [2959,1,5,3], [4604,2,4,5],
    [4749,0,3,5], [4980,4,3,5], [5065,2,1,4],
    [11823,0,5,4], [33468,6,3,4], [33614,5,4,3],
    [36787,6,3,5], [177683,6,4,5], [178028,3,5,4]
  ].map(([seed,...aims])=>({rows:tape('ROT-'+seed,1)[0],aims}));
  function align({rows,aims},offsets) {
    return aims.map((i,row)=>{
      const dice=slots.map(c=>rows[(row+3-offsets[c])%3][c]);
      const line=lines[i];
      const met=points(dice)[line]>=(i<3?(i+4)*3:1);
      return {line,dice,met};
    });
  }
  globalThis.DiceStrategy = Object.freeze({reels,align,reassign,advice,odds,tape,validSeed,solver,merge,puzzles,openLines,heldDice,table});
})();
