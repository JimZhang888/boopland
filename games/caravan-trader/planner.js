/* Market suggestions use public, current quotes. They never sample the journey RNG. */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./engine.js'));
  else root.CaravanPlanner = factory(root.CaravanEngine);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (E) {
  'use strict';
  const cities = E.CITIES.map((_, i) => i);
  const goods = E.GOODS.map((_, i) => i);
  const loaded = (s, good, qty) => {
    const cargo = [...s.cargo];
    cargo[good] += qty;
    return { ...s, cargo };
  };

  // Price an entire purchase and resale, including the fare for the loaded wagon.
  function preview(s, good, qty, to, style) {
    const cost = E.quote(s, good, qty);
    const route = E.route(loaded(s, good, qty), to, style);
    if (!route || cost === null || E.load(s) + qty > E.capacity(s) || cost > s.cash) return null;
    const sale = E.quote(s, good, qty, 'sell', to);
    const feasible = sale !== null && sale <= s.markets[to].cash;
    return { to, cost, fee: route.fee, canLeave: cost + route.fee <= s.cash,
      profit: feasible ? sale - cost - route.fee : null };
  }

  // Keep the suggested purchase affordable even with a full wagon. Manual trades
  // can still spend the reserve, e.g. for local deliveries or the final market.
  function purchase(s, good, style, pinned = null, limit = 20) {
    const max = Math.min(E.maxTrade(s, good, 'buy'), limit);
    let best = null;
    if (s.status === 'active') {
      for (const to of cities) {
        if (to === s.city || (pinned !== null && to !== pinned)) continue;
        for (let qty = max; qty > 0; qty--) {
          const deal = preview(s, good, qty, to, style);
          if (!deal?.canLeave || deal.profit === null) continue;
          if (!best || deal.profit > best.profit) best = { ...deal, good, qty };
          break;
        }
      }
    }
    return best;
  }

  // Consolidate orders before pricing. Crates already on the wagon can
  // satisfy just one order each. Only purchases are real transactions.
  function bundle(s, ids, style='normal') {
    const reject = code => ({ok:false,code,state:s});
    if (!Array.isArray(ids) || !ids.length || ids.length>s.orders.length ||
        new Set(ids).size!==ids.length || !E.STYLES.includes(style)) return reject('invalid');
    if (s.status!=='active') return reject('finished');
    const stops=ids.map(id=>s.orders.find(o=>o.id===id));
    if (stops.includes(undefined)) return reject('invalid');
    const purchases=[], legs=[];
    let packed=s;
    for (const good of goods) {
      const qty=stops.reduce((n,o)=>n+(o.good===good?o.qty:0),0)-s.cargo[good];
      if (qty<=0) continue;
      const buy=E.act(packed,{type:'buy',good,qty});
      if (!buy.ok) return reject(buy.code);
      packed=buy.state;
      purchases.push(buy.detail);
    }
    // Dry run using public fares only. A route is a suggestion, never a
    // promise of safe passage or a look ahead into the next random event.
    const trip={...packed,cargo:[...packed.cargo]};
    for (const stop of stops) {
      const leg=E.route(trip,stop.city,style);
      if (leg) {
        if (++trip.turn>stop.due || trip.turn>(s.mode==='free'?1000000:40)) return reject('bundleLate');
        if (trip.cash<leg.fee) return reject('reserve');
        trip.cash-=leg.fee;
        trip.city=stop.city;
        const r=trip.relay;
        if (r?.accepted && r.city===stop.city && trip.turn<=r.due) trip.cash+=r.reward;
        if (r && (trip.turn>=r.due || r.city===stop.city)) trip.relay=null;
      }
      trip.cash+=stop.reward;
      trip.cargo[stop.good]-=stop.qty;
      legs.push({stop,leg,cash:trip.cash});
    }
    const state={...packed,manifest:{ids:ids.slice(),style}};
    return {ok:true,state,legs,purchases,cost:s.cash-packed.cash,cash:trip.cash};
  }

  function routeForLoad(s, style) {
    if (s.relay?.accepted) return s.relay.city;
    const order = s.orders.find(o => o.city !== s.city && o.due > s.turn && s.cargo[o.good] >= o.qty);
    if (order) return order.city;
    const options = cities.filter(to => to !== s.city);
    const reachable = options.filter(to => E.route(s, to, style).fee <= s.cash);
    return (reachable.length ? reachable : options)
      .sort((a, b) => E.estimate(s, b, style) - E.estimate(s, a, style))[0];
  }

  function localOrder(s) {
    return s.orders.find(o => o.city === s.city && o.qty <= s.cargo[o.good]);
  }

  function pick(s, style) {
    const delivery = localOrder(s);
    const held = goods.filter(g => s.cargo[g] > 0);
    // On reload, do not suggest immediately selling the load just bought here.
    const lastBuy = s.log[0]?.key === 'buy' ? s.log[0].data.good : null;
    if (!delivery && held.includes(lastBuy) && s.status === 'active') {
      return { good: lastBuy, side: 'buy', qty: Math.max(1, Math.min(5, E.maxTrade(s, lastBuy, 'buy'))),
        to: routeForLoad(s, style) };
    }
    if (held.length) {
      const good = delivery?.good ?? held.sort((a, b) =>
        E.maxTrade(s, b, 'sell') - E.maxTrade(s, a, 'sell'))[0];
      return { good, side: 'sell', qty: E.maxTrade(s, good, 'sell') || 1, to: routeForLoad(s, style) };
    }
    // The first example takes the short route from Willow Bay to Harvest Vale.
    if (s.turn === 0 && s.city === 0 && s.log[0]?.key === 'started') {
      const opening = purchase(s, 2, style, 1);
      if (opening?.profit > 0) return { good: 2, qty: opening.qty, to: 1, side: 'buy' };
    }
    const local = goods.filter(g => E.FACTORS[s.city][g] < 0.9);
    const deals = local.map(g => purchase(s, g, style, s.relay?.accepted ? s.relay.city : null))
      .filter(Boolean).sort((a, b) => b.profit - a.profit);
    const deal = deals[0];
    const good = deal?.good ?? local[0];
    return { good, side: 'buy', qty: deal?.qty ?? (Math.min(5, E.maxTrade(s, good, 'buy')) || 1),
      to: deal?.to ?? routeForLoad(s, style) };
  }
  // A complete one-product trip has a known cost basis. Mixed loads, intervening
  // actions and partial sales show the sale total only, never an invented margin.
  function tripProfit(s, good, qty) {
    const [travel, event, purchase] = s.log;
    if (travel?.key !== 'travel' || !event?.key.startsWith('event_') || purchase?.key !== 'buy' ||
        purchase.data.good !== good || s.cargo[good] !== qty || E.load(s) !== qty) return null;
    const { lost = 0, qty: found = 0, money = 0 } = event.data;
    if (qty !== purchase.data.qty - lost + found) return null;
    const sale = E.quote(s, good, qty, 'sell');
    if (sale === null || sale > s.markets[s.city].cash) return null;
    const change = event.key === 'event_gift' ? money : -money;
    const net = sale + change - travel.data.money - purchase.data.money;
    return Number.isFinite(net) ? net : null;
  }
  return Object.freeze({ pick, purchase, bundle, preview, routeForLoad, localOrder, tripProfit });
});
