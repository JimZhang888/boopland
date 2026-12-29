/* A positive count ends palm up. A negative count needs a turn of the hand.
   Each group of five or fewer comes from the SAME scatter, one toss per count. */
(() => {
  'use strict';
  const levels = [
    [[1], 2600], [[2], 2500], [[3], 2650], [[4], 2800],
    [[2, 2], 2450], [[3, 1], 2350], [[1, 2, 2], 2300], [[2, 3], 2250],
    [[-1], 2800], [[-2, 1], 2650], [[1, -3], 2650], [[-2, -2], 2450],
    [[1, 1, 1, 1, 1], 1820], [[-1, 2, -2], 2220], [[4, -1], 2250], [[1, -4], 2450]
  ];
  const match = [0, 1, 2, 3, 9];
  const total = levels.length;
  const empty = (level = 0, turn = 0) => ({
    level, turn, step: 0, phase: 'ready', removed: [], picks: [], flipped: false,
    ms: 0, points: [0, 0], award: 0, perfect: false, clean: true, reason: ''
  });
  const newBook = (start = 0) => ({
    mode: 'tour', sound: true, tour: empty(start), slow: empty(), duo: empty(),
    records: Array(total).fill(0), medals: 0, duelBest: 0
  });
  function spec(mode, game) {
    const [sequence, duration] = levels[game.level];
    const current = sequence[game.step];
    const slow = mode === 'slow';
    const length = slow ? Math.round(duration * 1.52) : duration;
    const opening = slow ? .705 : game.level < 4 ? .735 : game.level < 12 ? .755 : .775;
    const ideal = opening + .52 * (1 - opening);
    return {
      sequence, count: Math.abs(current), back: current < 0, length, opening, ideal,
      player: game.turn % 2, final: mode === 'duo' ? game.turn === match.length * 2 - 1 : game.step === sequence.length - 1
    };
  }
  function launch(g) {
    g.phase = 'air';
    g.ms = 0;
    g.picks = [];
    g.flipped = g.perfect = false;
    g.reason = '';
    g.award = 0;
  }
  function miss(g, why) {
    g.phase = 'miss';
    g.reason = why;
    g.clean = false;
    return why;
  }
  function advance(book, delta) {
    const g = book[book.mode];
    if (g.phase !== 'air') return;
    const { length } = spec(book.mode, g);
    g.ms = Math.min(g.ms + Math.max(0, delta), length);
    if (g.ms >= length) return miss(g, 'late');
  }
  // Visit discs in the order crossed even when a quick swipe produces
  // only two events. Tangent passes count; empty space never picks a stone.
  function crossed(a,b,discs) {
    const dx=b.x-a.x,dy=b.y-a.y,d2=dx*dx+dy*dy;
    if (!d2) return [];
    const hits=[];
    for(const {i,x,y,r} of discs) {
      const u=((x-a.x)*dx+(y-a.y)*dy)/d2;
      const t=Math.max(0,Math.min(1,u));
      const gap=(a.x+dx*t-x)**2+(a.y+dy*t-y)**2;
      if(gap<=r*r) hits.push({i,t});
    }
    return hits.sort((a,b)=>a.t-b.t).map(h=>h.i);
  }
  function take(book, index) {
    const g = book[book.mode];
    if (g.phase !== 'air' || !inRange(index, 4) || g.picks.includes(index) || g.removed.includes(index)) return;
    const { count } = spec(book.mode, g);
    g.picks.push(index);
    if (g.picks.length > count) return miss(g, 'extra');
    return 'pick';
  }
  function flip(book) {
    const g = book[book.mode];
    const { back, count } = spec(book.mode, g);
    if (!back || g.phase !== 'air' || g.flipped || g.picks.length !== count) return;
    g.flipped = true;
    return 'flip';
  }
  function land(book) {
    const mode = book.mode, g = book[mode];
    const { count, back, length, opening, ideal, player, final } = spec(mode, g);
    const t = g.ms / length;
    if (t < opening) return miss(g, 'early');
    if (g.picks.length < count) return miss(g, 'short');
    if (back && !g.flipped) return miss(g, 'unturned');
    const error = Math.abs(t - ideal) / (1 - opening);
    g.perfect = error <= .16;
    g.clean &&= g.perfect;
    g.award = 100 + count * 25 + (back ? 50 : 0) + Math.max(0, 100 - Math.round(error * 190));
    g.points[player] += g.award;
    g.phase = 'hit';
    if (mode === 'tour' && final) {
      book.records[g.level] = Math.max(book.records[g.level], g.points[0]);
      if (g.clean) book.medals |= 1 << g.level;
    }
    return 'hit';
  }
  // Only a deliberate toss starts a clock. Handoffs and level changes leave it stopped.
  function press(book) {
    const mode = book.mode, g = book[mode];
    const { final } = spec(mode, g);
    if (g.phase === 'air') return land(book);
    if (mode === 'duo' && g.phase !== 'ready') {
      const turn = final ? 0 : g.turn + 1;
      book.duo = empty(match[Math.floor(turn / 2)], turn);
      if (!final) book.duo.points = [...g.points];
      return 'ready';
    }
    if (g.phase === 'hit') {
      if (final) {
        book[mode] = empty((g.level + 1) % total);
        return 'ready';
      }
      g.removed.push(...g.picks);
      g.step++;
    }
    launch(g);
    return 'toss';
  }
  const inRange = (v, max) => Number.isInteger(v) && v >= 0 && v <= max;
  function valid(mode, g) {
    if (!g || !inRange(g.level, total - 1) || !inRange(g.step, levels[g.level][0].length - 1) ||
        !inRange(g.turn, mode === 'duo' ? match.length * 2 - 1 : 0) ||
        (mode === 'duo' && (g.level !== match[g.turn >> 1] || g.step !== 0)) ||
        !['ready','air','miss','hit'].includes(g.phase) ||
        !Array.isArray(g.points) || g.points.length !== 2 || !g.points.every(v => inRange(v, 3000)) ||
        !Array.isArray(g.picks) || !Array.isArray(g.removed) || !inRange(g.award, 350) ||
        ![g.clean, g.perfect, g.flipped].every(v => typeof v === 'boolean')) return false;
    const { count, length, opening, sequence, back } = spec(mode, g);
    const stones = [...g.picks, ...g.removed];
    if (stones.some(v => !inRange(v, 4)) || new Set(stones).size !== stones.length ||
        g.removed.length !== sequence.slice(0, g.step).reduce((n, v) => n + Math.abs(v), 0) ||
        !Number.isFinite(g.ms) || g.ms < 0 || g.ms > length || (g.flipped && !back)) return false;
    if (g.phase === 'miss') return ['early','short','extra','late','unturned'].includes(g.reason);
    if (g.phase === 'hit') return g.picks.length === count && g.ms >= opening * length && (!back || g.flipped);
    return g.phase === 'air' ? g.picks.length <= count && g.ms < length : !stones.length && !g.ms;
  }
  function restore(saved) {
    const book = newBook();
    if (!saved || typeof saved !== 'object') return book;
    for (const mode of ['tour','slow','duo']) {
      if (valid(mode, saved[mode])) book[mode] = saved[mode];
      if (saved.mode === mode) book.mode = mode;
    }
    if (Array.isArray(saved.records)) book.records = book.records.map((v,i) => inRange(saved.records[i], 3000) ? saved.records[i] : v);
    if (inRange(saved.medals, 65535)) book.medals = saved.medals;
    if (inRange(saved.duelBest, 3000)) book.duelBest = saved.duelBest;
    book.sound = saved.sound !== false;
    return book;
  }
  window.Pebbles = { levels, total, match, empty, newBook, spec, advance, crossed, take, flip, press, restore };
})();