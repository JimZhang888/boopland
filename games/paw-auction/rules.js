const Rules = (() => {
  // The computer commits here, before a card is offered to the human.
  // No unrevealed player action is accepted as input.
  const levels = [
    [5, 0],
    [5, 1],
    [5, 2],
    [7, 1],
    [7, 2],
    [7, 3],
    [9, 2],
    [9, 3],
  ];
  function shuffle(a, rng) {
    let b = a.slice();
    for (let i = b.length - 1; i > 0; i--) {
      let j = Math.floor(rng() * (i + 1));
      [b[i], b[j]] = [b[j], b[i]];
    }
    return b;
  }
  // Score each bid against policies inferred only from previously revealed bids.
  // The prize strip and both remaining sets are public. A tied pot follows a
  // rollout to the next fish, and is split if the last turn also ties.
  function readBid({ a, b, pot, prizes, log, score }, rng) {
    const policies = [
      (h) => h[0],
      (h) => h.at(-1),
      (h) => h[h.length >> 1],
      (h, p) => h.find((x) => x > p) || h[0],
      (h, p) => h.find((x) => x >= p) || h[0],
      (h, p, f) => h[f.filter((x) => x < p).length],
      (h, p, f) => h[Math.min(h.length - 1, 1 + f.filter((x) => x < p).length)],
      (h, p) => h.reduce((v, x) => (Math.abs(x - p) < Math.abs(v - p) ? x : v)),
    ];
    const without = (h, x) => h.filter((v) => v !== x);
    let weight = policies.map(() => 1);
    let past = prizes.slice().sort((x, y) => x - y);
    log.forEach(([x, , value], i) => {
      weight = policies.map((fn, k) => weight[k] * 0.72 + Number(fn(past, value, prizes.slice(i + 1)) === x));
      past = without(past, x);
    });
    const guesses = weight.map((w) => w ** 3);
    const total = guesses.reduce((sum, x) => sum + x, 0);
    function margin(x, y, money) {
      return x === y ? 0 : x < y ? money : -money;
    }
    function simulate(fn, first) {
      let me = b,
        them = a,
        value = pot,
        diff = 0;
      for (let i = log.length; i < prizes.length; i++) {
        const future = prizes.slice(i + 1);
        let x = fn(them, value, future);
        let y = i === log.length ? first : me[future.filter((v) => v < value).length];
        diff += margin(x, y, value);
        value = (x === y ? value : 0) + (prizes[i + 1] || 0);
        me = without(me, y);
        them = without(them, x);
      }
      // A reader protects a winning line and takes risks when behind.
      // Only public scores and simulated bids enter this calculation.
      const finalLead = score[1] - score[0] + diff;
      return diff + Math.sign(finalLead) * Math.max(0, 5 - a.length) * 2;
    }
    let best = -Infinity,
      chosen = 0;
    b.forEach((v, i) => {
      const score =
        policies.reduce((z, fn, k) => z + (simulate(fn, v) * guesses[k]) / total, 0) + rng() * 2.5;
      if (score > best) {
        best = score;
        chosen = i;
      }
    });
    return chosen;
  }
  function commit(s, rng = Math.random) {
    if (s.hot || !s.a.length) return { ...s, bid: null, range: [] };
    let { b, a, pot, prizes, log, style } = s,
      n = b.length,
      max = prizes.length;
    let rank = prizes.slice(log.length + 1).filter((x) => x < pot).length;
    let index = rank,
      noise = rng();
    if (style === 0 && n > 1) {
      if (noise < 0.23) index++;
      else if (noise > 0.86) index--;
    }
    if (style === 1) index += noise < 0.65 ? 1 : 0;
    if (style === 2) {
      if (pot < max * 0.55 && noise < 0.74) index--;
      if (pot >= max * 0.55) {
        let over = b.findIndex((v) => v > pot);
        index = over < 0 ? n - 1 : over;
        if (noise < 0.32) index++;
      }
    }
    if (style === 3) index = readBid(s, rng);
    if (style && rng() < (style === 3 ? 0.16 : 0.35)) index += rng() < 0.5 ? 1 : -1;
    let bid = b[Math.min(n - 1, Math.max(0, index))],
      alt = shuffle(
        b.filter((x) => x !== bid),
        rng,
      )[0];
    return { ...s, bid, range: alt ? [bid, alt].sort((a, b) => a - b) : [bid] };
  }
  function start([n, style], hot = false, rng = Math.random) {
    let a = Array.from({ length: n }, (_, i) => i + 1),
      prizes = shuffle(a, rng);
    return commit({ a, b: a.slice(), prizes, score: [0, 0], pot: prizes[0], log: [], style, hot, relay: hot }, rng);
  }
  function reveal(s, x, y, rng = Math.random) {
    if (!s.hot) y = s.bid;
    if (!s.a.includes(x) || !s.b.includes(y)) return s;
    let score = s.score.slice(),
      pot = s.pot,
      last = s.a.length === 1;
    if (x !== y) {
      score[+(x < y)] += pot;
      pot = 0;
    } else if (last) {
      score = score.map((v) => v + pot / 2);
      pot = 0;
    }
    let log = s.log.concat([[x, y, s.pot]]);
    return commit(
      {
        ...s,
        a: s.a.filter((k) => k !== x),
        b: s.b.filter((k) => k !== y),
        score,
        pot: pot + (s.prizes[log.length] || 0),
        log,
      },
      rng,
    );
  }
  // On new local tables the second bidder keeps the device after reveal.
  // Old saves have no relay flag and retain their original turn order.
  const orangeFirst = s => s.hot && s.relay && s.log.length % 2 === 1;
  const orangeTurn = (s, turn) => orangeFirst(s) ? turn !== 2 : turn === 2;
  return { levels, start, commit, reveal, orangeFirst, orangeTurn };
})();
if (typeof module !== 'undefined') module.exports = Rules;
