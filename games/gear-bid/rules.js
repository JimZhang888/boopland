// Each move settles the previous quote and posts a binding price for the next lot.
// Open orders can be valued by minimax, with profit already earned added outside the cache.
const rules = (() => {
  const start = ([orders, cash, limit, pairs = []]) => ({
    orders,
    cash,
    limit,
    pairs,
    held: [0, 0],
    bank: [0, 0],
    turn: 0,
    price: -1,
    index: 0,
    end: 0,
  });
  const net = (s) => s.cash[0] + s.bank[0] - s.cash[1] - s.bank[1];
  function settle(s, side) {
    if (s.price < 0) return s;
    const buyer = side === 1 ? s.turn : 1 - s.turn;
    const [reward, fee] = s.orders[s.index][buyer];
    let cash = s.cash.slice(),
      bank = s.bank.slice(),
      price = s.price;
    cash[buyer] -= price;
    cash[1 - buyer] += price;
    const built = cash[buyer] >= fee;
    const held = s.held.slice(),
      bit = s.pairs.length ? 1 << s.pairs[s.index] : 0;
    const bonus = built && held[buyer] & bit ? 5 : 0;
    if (built) {
      cash[buyer] -= fee;
      bank[buyer] += reward + bonus;
      held[buyer] ^= bit;
    }
    return { ...s, cash, bank, held, bonus, index: s.index + 1, buyer, built, paid: price };
  }
  const sides = (s) => (s.price < 0 ? [0] : [1, 2]);
  const cap = (s) => Math.min(6, ...s.cash);
  function moves(s) {
    if (s.end) return [];
    return sides(s).flatMap((a) => {
      const v = settle(s, a);
      if (v.index === s.orders.length || !cap(v)) return [a * 10];
      return Array.from({ length: cap(v) }, (_, i) => a * 10 + i + 1);
    });
  }
  function apply(s, m) {
    let u = settle(s, Math.floor(m / 10)),
      end = u.index === s.orders.length ? Math.sign(net(u)) || 2 : 0;
    return { ...u, turn: 1 - s.turn, price: m % 10, end };
  }
  // A quote is binding only on confirmation. Explore one response, then
  // price the following lot from the other side of the trade.
  function quoteTrial(s, move, reply, counter) {
    if (![1, 2].includes(reply) || !moves(s).includes(move)) return null;
    const order = apply(s, move);
    if (order.end) return null;
    const account = settle(order, reply);
    const limit = account.index === s.orders.length ? -1 : cap(account);
    if (limit === 0) counter = 0;
    const valid = limit >= 0 && Number.isInteger(counter) && counter >= (limit ? 1 : 0) && counter <= limit;
    const price = valid ? counter : null;
    const results = valid
      ? [1, 2].map((side) => settle(apply(order, reply * 10 + price), side))
      : [];
    return { account, limit, price, results };
  }
  const memo = new WeakMap();
  function evalTurn(s) {
    if (s.end) return [null, 0];
    if (!memo.has(s.orders)) memo.set(s.orders, new Map());
    const cache = memo.get(s.orders),
      key = [s.turn, s.index, ...s.cash, ...s.held, s.price].join('/');
    if (cache.has(key)) return cache.get(key);
    let val = -Infinity,
      move;
    for (const m of moves(s)) {
      let u = apply(s, m),
        reward = (net(u) - net(s)) * (s.turn ? -1 : 1) - evalTurn(u)[1];
      if (reward > val) {
        val = reward;
        move = m;
      }
    }
    const out = [move, val];
    cache.set(key, out);
    return out;
  }
  const best = (s) => net(s) + (s.turn ? -1 : 1) * evalTurn(s)[1];
  return {
    start,
    moves,
    apply,
    net,
    settle,
    quoteTrial,
    cap,
    best,
    quality: best,
    hint: (s) => evalTurn(s)[0],
    stars: (s) => (net(s) >= s.limit ? 3 : net(s) >= s.limit / 2 ? 2 : 1),
  };
})();

