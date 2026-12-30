// A contract reserves shields for its journey. Road work affects subsequent dispatches.
const rules = (() => {
  const start = ([days, supply, par, goal, storm, market = []]) => ({
    days,
    day: 0,
    supply,
    par,
    goal,
    storm,
    market,
    bonus: 0,
    jobs: [],
    cash: 0,
    road: 0,
    end: 0,
  });
  function plan(s, j) {
    const [type, qty, time, price] = s.days[s.day][j];
    const cost = Math.max(1, qty - (s.road >= 2 ? 1 : 0));
    const span = Math.max(1, time - (s.road > 0 ? 1 : 0));
    const due = s.day + span;
    const ok = due <= s.days.length;
    return { type, cost, due, price, ok };
  }
  // In the storm chapter, shields due tonight may pass straight to the outgoing party.
  function transfer(s) {
    return s.storm.length ? s.jobs.reduce((a, b) => a + (b.due === s.day + 1 ? b.cost : 0), 0) : 0;
  }
  function moves(s) {
    if (s.end) return [];
    let out = [];
    for (let m = 0; m < 8; m++) {
      const selected = [0, 1, 2].filter((i) => (m >> i) & 1).map((i) => plan(s, i));
      if (selected.every((a) => a.ok) && selected.reduce((z, w) => z + w.cost, 0) <= s.supply + transfer(s))
        out.push(m);
    }
    return out;
  }
  // The low three bits are today's actual loans. Upper bits hold a revisable
  // plan for tomorrow. No shields change hands until that day is confirmed.
  function withPlan(s) {
    const legal = moves(s);
    if (s.day + 1 >= s.days.length) return legal;
    return legal.flatMap(m => {
      const tomorrow = apply(s, m);
      return tomorrow.end ? [m] : moves(tomorrow).map(next => m | (next << 3));
    });
  }
  function award(need, home) {
    return need?.length && need.every((t) => home.some((job) => job.type === t)) ? 6 : 0;
  }
  function apply(s, m) {
    let { supply, cash, road } = s,
      day = s.day + 1;
    let jobs = s.jobs.slice();
    for (let j = 0; j < 3; j++)
      if ((m >> j) & 1) {
        let a = plan(s, j);
        supply -= a.cost;
        jobs.push(a);
      }
    const home = jobs.filter((v) => v.due === day);
    for (const a of home) {
      supply += a.cost + (a.type === 0 ? 1 : 0);
      if (a.type === 1) road = Math.min(2, road + 1);
      cash += a.price;
    }
    const bonus = award(s.market[s.day], home);
    cash += bonus;
    if (s.storm.includes(day)) supply = Math.max(0, supply - 1);
    jobs = jobs.filter((a) => a.due > day);
    const end = day >= s.days.length || (supply === 0 && !jobs.length) ? (cash >= s.goal ? 1 : -1) : 0;
    const out = { ...s, supply, cash, road, day, jobs, end, home, bonus };
    if (m >> 3) out.reserved = m >> 3;
    else delete out.reserved;
    return out;
  }
  const memo = new WeakMap();
  function best(s) {
    if (s.end) return { value: 0 };
    if (!memo.has(s.days)) memo.set(s.days, new Map());
    const cache = memo.get(s.days),
      key = JSON.stringify([s.day, s.supply, s.road, s.jobs]);
    if (cache.has(key)) return cache.get(key);
    let value = -1,
      move = 0;
    for (const m of moves(s)) {
      let v = apply(s, m),
        gain = v.cash - s.cash + best(v).value;
      if (gain > value) {
        value = gain;
        move = m;
      }
    }
    const out = { value, move };
    cache.set(key, out);
    return out;
  }
  return {
    quality: (s) => s.cash + best(s).value,
    award,
    start,
    moves: withPlan,
    dispatches: moves,
    apply,
    plan,
    transfer,
    best,
    hint: (s) => best(s).move,
    stars: (s) => (s.cash >= s.par ? 3 : s.cash * 2 >= s.par + s.goal ? 2 : 1),
  };
})();

