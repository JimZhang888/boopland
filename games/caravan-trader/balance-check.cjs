/* A deterministic planning player, using only public quotes (never future RNG).
   It produces a real legal-action victory witness from a fresh start. */
'use strict';
const E = require('./engine.js');
const copy = x => JSON.parse(JSON.stringify(x));
function simulate(seed, mode = 'charter') {
  let s = E.create({ seed, mode });
  const actions = [];
  const act = action => { const r = E.act(s, action); if (!r.ok) throw new Error(JSON.stringify(action) + ':' + r.code); s = r.state; actions.push(action); };
  function deliver() { for (const o of [...s.orders]) if (o.city === s.city && s.cargo[o.good] >= o.qty) act({ type: 'deliver', id: o.id }); }
  function plan(to, fulfill) {
    const candidate = copy(s), quantities = Array(6).fill(0), cap = E.capacity(s);
    const quoteRoute = E.route({ ...s, cargo: [cap, 0, 0, 0, 0, 0] }, to, 'careful');
    const expected = copy(s); expected.day += quoteRoute.days;
    for (let g = 0; g < 6; g++) { const stock = expected.markets[to].stock[g]; expected.markets[to].stock[g] = Math.max(0, Math.min(90, stock + quoteRoute.days * (E.FACTORS[to][g] < .9 ? 2 : 1) - (stock > 50 ? quoteRoute.days * 2 : 0))); }
    let budget = candidate.cash - quoteRoute.fee - 30, crates = E.load(s), value = 0, spent = 0;
    const order = s.orders.find(o => o.city === to && o.due >= s.turn + 1);
    if (fulfill) {
      if (!order) return null;
      const n = Math.max(0, order.qty + Math.ceil(cap * .15) - s.cargo[order.good]), cost = n ? E.quote(s, order.good, n, 'buy') : 0;
      if (n + crates > cap || cost === null || cost > budget) return null;
      quantities[order.good] = n; budget -= cost; spent += cost; crates += n;
    }
    while (crates < cap) {
      let best = null;
      for (let g = 0; g < 6; g++) {
        if (quantities[g] >= s.markets[s.city].stock[g]) continue;
        const cost = E.price(s, s.city, g, s.markets[s.city].stock[g] - quantities[g]).buy;
        const sold = Math.max(0, s.cargo[g] + quantities[g] - (fulfill && order.good === g ? order.qty : 0));
        const resale = E.price(expected, to, g, expected.markets[to].stock[g] + sold + 1).sell;
        if (cost <= budget && resale > cost && (!best || resale - cost > best.profit)) best = { g, cost, profit: resale - cost };
      }
      if (!best) break;
      quantities[best.g]++; budget -= best.cost; spent += best.cost; crates++;
    }
    for (let g = 0; g < 6; g++) {
      const n = s.cargo[g] + quantities[g] - (fulfill && order.good === g ? order.qty : 0);
      for (let i = 0; i < n; i++) value += E.price(expected, to, g, expected.markets[to].stock[g] + i + 1).sell;
    }
    if (fulfill) value += order.reward;
    const fee = E.route({ ...s, cargo: quantities.map((q, g) => q + s.cargo[g]) }, to, 'careful').fee;
    const progress = E.goals(s);
    const bonus = (!s.visited[to] && s.cash > 2000 ? 500 : 0) + (fulfill && progress.orders < progress.target.orders ? 900 : 0);
    return { to, quantities, score: value * .97 - spent - fee + bonus };
  }
  while (s.turn < 40) {
    deliver();
    for (let g = 0; g < 6; g++) { const n = E.maxTrade(s, g, 'sell'); if (n) act({ type: 'sell', good: g, qty: n }); }
    if (s.turn < 24) {
      const wagon = E.UPGRADES.wagon[s.upgrades.wagon];
      if (wagon && s.cash > wagon + (s.upgrades.wagon + 1) * 1600) act({ type: 'upgrade', upgrade: 'wagon' });
      if (s.upgrades.guard < 2 && s.cash > 5500 + s.upgrades.guard * 3000) act({ type: 'upgrade', upgrade: 'guard' });
      if (s.upgrades.scout < 1 && s.cash > 6000) act({ type: 'upgrade', upgrade: 'scout' });
    }
    let best = null;
    for (let to = 0; to < 6; to++) if (to !== s.city) for (const fulfill of [false, true]) {
      const p = plan(to, fulfill); if (p && (!best || p.score > best.score)) best = p;
    }
    if (!best || best.score < -200) { act({ type: 'work' }); continue; }
    for (let g = 0; g < 6; g++) if (best.quantities[g]) act({ type: 'buy', good: g, qty: best.quantities[g] });
    if (s.cash < E.route(s, best.to, 'careful').fee) throw new Error('planner failed to reserve fare');
    act({ type: 'travel', to: best.to, style: 'careful' });
  }
  deliver(); act({ type: 'settle' });
  return { seed, mode, status: s.status, wealth: E.wealth(s), delivered: s.delivered, visits: s.visited.filter(Boolean).length, actions, state: s };
}
if (require.main === module) {
  const results = [];
  for (const mode of ['charter', 'guild']) for (const seed of [1, 7, 27, 2026, 8675309]) { const r = simulate(seed, mode); results.push({ seed, mode, status: r.status, wealth: r.wealth, orders: r.delivered, visits: r.visits, actions: r.actions.length }); }
  console.log(JSON.stringify(results, null, 2));
}
module.exports = { simulate };
