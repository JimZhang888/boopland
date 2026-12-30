/* Caravan Trader — deterministic, DOM-free rules. Shared by browser and Node. */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.CaravanEngine = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const VERSION = 1;
  const GOODS = Object.freeze(['grain', 'wood', 'salt', 'tea', 'silk', 'spice']);
  const BASE = Object.freeze([20, 32, 40, 60, 85, 110]);
  const CITIES = Object.freeze(['willow', 'harvest', 'pine', 'dune', 'silkport', 'mist']);
  const POINTS = Object.freeze([[16, 64], [29, 27], [53, 15], [82, 29], [78, 76], [45, 81]].map(Object.freeze));
  const FACTORS = Object.freeze([
    [1.05, 1.15, .58, 1.25, .88, 1.40], [.58, .92, 1.40, 1.18, 1.25, 1.55],
    [1.20, .58, 1.15, .78, 1.45, 1.20], [1.45, 1.45, .80, 1.30, 1.15, .58],
    [1.10, 1.32, 1.25, 1.35, .58, .95], [.95, 1.12, 1.12, .58, 1.20, 1.35]
  ].map(Object.freeze));
  const MODES = Object.freeze({
    charter: Object.freeze({ wealth: 14000, orders: 3, visits: 6, turns: 40 }),
    guild: Object.freeze({ wealth: 26000, orders: 6, visits: 6, turns: 40 }),
    free: Object.freeze({ wealth: 0, orders: 0, visits: 0, turns: 0 })
  });
  const UPGRADES = Object.freeze({ wagon: Object.freeze([700, 1800, 3600]), guard: Object.freeze([350, 800, 1500]), scout: Object.freeze([500, 1200]) });
  const STYLES = Object.freeze(['careful', 'normal', 'swift']);
  const clone = value => JSON.parse(JSON.stringify(value));
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  const integer = (n, lo = 0, hi = Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(n) && n >= lo && n <= hi;
  function random(s) {
    let n = s.rng >>> 0;
    n ^= n << 13; n ^= n >>> 17; n ^= n << 5;
    s.rng = n >>> 0;
    return s.rng / 4294967296;
  }
  const draw = (s, n) => Math.floor(random(s) * n);
  const capacity = s => 30 + s.upgrades.wagon * 15;
  const goodsLoad = s => s.cargo.reduce((a, b) => a + b, 0);
  const load = s => goodsLoad(s) + (s.relay?.accepted ? s.relay.qty : 0);
  const season = s => Math.floor((s.day - 1) / 16) % 4;
  function log(s, key, data = {}) {
    s.log.unshift({ key, data, turn: s.turn, day: s.day });
    s.log.length = Math.min(20, s.log.length);
  }
  function newOrder(s, slot) {
    const otherCities = s.orders.filter((x, i) => i !== slot && x).map(x => x.city);
    const available = CITIES.map((_, i) => i).filter(i => !otherCities.includes(i));
    const city = available[draw(s, available.length)];
    const ranked = GOODS.map((_, i) => i).sort((a, b) => FACTORS[city][b] - FACTORS[city][a]);
    const good = ranked[draw(s, 3)], qty = 6 + draw(s, 8);
    return { id: s.nextOrder++, city, good, qty, reward: Math.round(BASE[good] * FACTORS[city][good] * qty * 1.22 + 90), due: s.turn + 9 + draw(s, 5) };
  }
  function create({ seed = 1, mode = 'charter' } = {}) {
    if (!Object.hasOwn(MODES, mode)) throw new Error('mode');
    const normalized = (Number(seed) >>> 0) || 1;
    const s = { version: VERSION, seed: normalized, rng: normalized, mode, status: 'active', turn: 0, day: 1,
      city: 0, cash: 1200, cargo: GOODS.map(() => 0), upgrades: { wagon: 0, guard: 0, scout: 0 },
      visited: [true, false, false, false, false, false], delivered: 0, distance: 0, relay: null,
      markets: [], orders: [], nextOrder: 1, log: [], lastEvent: null, award: null };
    for (let c = 0; c < 6; c++) s.markets.push({ cash: 50000, stock: GOODS.map((_, g) => Math.round(47 - FACTORS[c][g] * 13) + draw(s, 12)), noise: GOODS.map(() => 94 + draw(s, 13)) });
    for (let i = 0; i < 3; i++) s.orders.push(newOrder(s, i));
    log(s, 'started', { mode });
    return s;
  }
  // Unit prices use the marginal inventory, so splitting a transaction cannot improve it.
  function price(s, city, good, stock = s.markets[city].stock[good]) {
    const demand = clamp(1.20 - stock * .006, .72, 1.26);
    const seasonal = [[1.12, 1, 1, .92, 1, 1], [.92, 1.08, 1, 1, 1, 1.08], [1, .94, 1.10, 1, 1.10, 1], [1.10, 1.06, .94, 1.10, .94, 1]][season(s)][good];
    const mid = BASE[good] * FACTORS[city][good] * demand * seasonal * s.markets[city].noise[good] / 100;
    return { buy: Math.max(2, Math.ceil(mid * 1.07)), sell: Math.max(1, Math.floor(mid * .87)) };
  }
  function quote(s, good, qty, side = 'buy', city = s.city) {
    if (!integer(good, 0, 5) || !integer(city, 0, 5) || !integer(qty, 1, 120) || !['buy', 'sell'].includes(side)) return null;
    const stock = s.markets[city].stock[good];
    if ((side === 'buy' && qty > stock) || (side === 'sell' && stock + qty > 120)) return null;
    let total = 0;
    for (let i = 0; i < qty; i++) total += side === 'buy' ? price(s, city, good, stock - i).buy : price(s, city, good, stock + i + 1).sell;
    return total;
  }
  function maxTrade(s, good, side) {
    if (!integer(good, 0, 5) || !['buy', 'sell'].includes(side)) return 0;
    const max = side === 'buy' ? Math.min(capacity(s) - load(s), s.markets[s.city].stock[good]) : Math.min(s.cargo[good], 120 - s.markets[s.city].stock[good]);
    let qty = 0;
    for (let n = 1; n <= max; n++) {
      const cost = quote(s, good, n, side);
      if (cost > (side === 'buy' ? s.cash : s.markets[s.city].cash)) break;
      qty = n;
    }
    return qty;
  }
  function wealth(s) {
    return s.cash + s.cargo.reduce((sum, qty, good) => {
      // Mark every crate at sequential local bids, even when the warehouse is full.
      let value = 0;
      for (let i = 0; i < qty; i++) value += price(s, s.city, good, s.markets[s.city].stock[good] + i + 1).sell;
      return sum + value;
    }, 0);
  }
  function goals(s) {
    const target = MODES[s.mode], value = wealth(s), visits = s.visited.filter(Boolean).length;
    return { wealth: value, visits, orders: s.delivered, target, met: s.mode !== 'free' && value >= target.wealth && visits >= target.visits && s.delivered >= target.orders };
  }
  function route(s, to, style = 'normal') {
    if (!integer(to, 0, 5) || to === s.city || !STYLES.includes(style)) return null;
    const a = POINTS[s.city], b = POINTS[to];
    const distance = Math.max(1, Math.round(Math.hypot(a[0] - b[0], a[1] - b[1]) / 16));
    let days = Math.max(1, distance + 1 - s.upgrades.scout);
    let fee = Math.ceil((20 + distance * 17 + load(s)) * (1 - s.upgrades.scout * .10));
    let risk = 10 + distance * 3 - s.upgrades.guard * 4;
    if (style === 'careful') { days++; fee = Math.ceil(fee * 1.25); risk -= 10; }
    if (style === 'swift') { days = Math.max(1, days - 1); fee = Math.ceil(fee * 1.15); risk += 8; }
    risk = clamp(risk, 2, 36);
    return { to, style, distance, days, fee, risk, toll: Math.ceil(fee * .6) + 10,
      theft: Math.ceil(goodsLoad(s) * .15), emptyTheft: 25 + distance * 5,
      probabilities: { bandits: risk, storm: 12, toll: 10, find: 10, gift: 8, calm: 60 - risk } };
  }
  function refresh(s, days) {
    for (let c = 0; c < 6; c++) {
      const m = s.markets[c];
      m.cash = Math.min(1000000, m.cash + days * 200);
      for (let g = 0; g < 6; g++) {
        const production = FACTORS[c][g] < .9 ? 2 : 1;
        // A city's consumers prevent sales from permanently filling its warehouse.
        m.stock[g] = clamp(m.stock[g] + days * production - (m.stock[g] > 50 ? days * 2 : 0), 0, 90);
        m.noise[g] = clamp(m.noise[g] + draw(s, 9) - 4, 86, 114);
      }
    }
    for (let i = 0; i < s.orders.length; i++) if (s.turn > s.orders[i].due) {
      log(s, 'expired', { city: s.orders[i].city, good: s.orders[i].good });
      s.orders[i] = newOrder(s, i);
    }
    if (s.mode !== 'free' && s.turn >= 40) s.status = 'lastMarket';
  }
  function offerRelay(s, leg) {
    if (s.status !== 'active' || s.turn >= 1000000) return null;
    const city = (s.city + 1 + ((s.seed + s.delivered + 2 * leg) % 5)) % 6;
    const distance = route(s, city, 'normal').distance;
    const due = Math.min(s.turn + 2, s.mode === 'free' ? 1000000 : 40);
    return { city, leg, qty: 4 + 2 * leg, due, reward: 90 + leg * 115 + distance * 36, accepted: false };
  }
  function finishRelay(s) {
    const r = s.relay;
    if (!r) return;
    if (!r.accepted) { s.relay = null; return; }
    if (s.city === r.city) {
      s.cash += r.reward;
      log(s, 'freight', { city: r.city, money: r.reward });
      s.relay = r.leg === 1 ? offerRelay(s, 2) : null;
    } else if (s.turn >= r.due) {
      log(s, 'missed', { city: r.city });
      s.relay = null;
    }
  }
  function estimate(s, to, style) {
    const r = route(s, to, style);
    if (!r) return null;
    const freight = s.relay?.accepted && s.relay.city === to ? s.relay.reward : 0;
    return wealth({ ...s, city: to }) - wealth(s) - r.fee + freight;
  }
  function resolveEvent(s, r) {
    const roll = random(s) * 100;
    let event;
    if (roll < r.risk) {
      let lost = 0, money = 0;
      const before = goodsLoad(s);
      if (before) {
        lost = Math.min(before, Math.ceil(before * .15));
        for (let i = 0; i < lost; i++) {
          const goods = s.cargo.map((n, g) => n > 0 ? g : -1).filter(g => g >= 0);
          s.cargo[goods[draw(s, goods.length)]]--;
        }
      } else { money = Math.min(s.cash, r.emptyTheft); s.cash -= money; }
      event = { key: 'bandits', lost, money };
    } else if (roll < r.risk + 12) { s.day++; event = { key: 'storm', days: 1 }; }
    else if (roll < r.risk + 22) { const money = Math.min(s.cash, r.toll); s.cash -= money; event = { key: 'toll', money }; }
    else if (roll < r.risk + 32) {
      const good = draw(s, 6), qty = Math.min(3, capacity(s) - load(s));
      s.cargo[good] += qty; event = { key: 'find', good, qty };
    } else if (roll < r.risk + 40) { s.cash += 80; event = { key: 'gift', money: 80 }; }
    else event = { key: 'calm' };
    s.lastEvent = event;
    log(s, 'event_' + event.key, event);
    return event;
  }
  const reject = (state, code) => ({ ok: false, state, code });
  function act(state, action) {
    if (!action || typeof action.type !== 'string') return reject(state, 'invalid');
    if (action.type === 'continue') {
      if (!['won', 'lost'].includes(state.status)) return reject(state, 'notFinished');
      const s = clone(state);
      s.award = { mode: s.mode, status: s.status, wealth: wealth(s), turn: s.turn };
      s.mode = 'free'; s.status = 'active'; log(s, 'continued');
      return { ok: true, state: s, code: 'continued' };
    }
    if (['won', 'lost'].includes(state.status)) return reject(state, 'finished');
    const s = clone(state);
    const { type } = action;
    if (type === 'relay' || type === 'decline') {
      const r = s.relay;
      if (!r || r.accepted || s.status !== 'active') return reject(state, 'invalid');
      if (type === 'decline') s.relay = null;
      else {
        if (load(s) + r.qty > capacity(s)) return reject(state, 'capacity');
        r.accepted = true;
        log(s, 'packed', { city: r.city, qty: r.qty, due: r.due });
      }
      return { ok: true, state: s, code: type };
    }
    if (type === 'buy' || type === 'sell') {
      const { good, qty } = action;
      if (!integer(good, 0, 5) || !integer(qty, 1, 120)) return reject(state, 'invalid');
      if (type === 'buy' && qty + load(s) > capacity(s)) return reject(state, 'capacity');
      if (type === 'sell' && qty > s.cargo[good]) return reject(state, 'cargo');
      const total = quote(s, good, qty, type);
      if (total === null) return reject(state, 'stock');
      const market = s.markets[s.city];
      if (type === 'buy' && total > s.cash) return reject(state, 'money');
      if (type === 'sell' && total > market.cash) return reject(state, 'marketMoney');
      const direction = type === 'buy' ? 1 : -1;
      s.cash -= direction * total; market.cash += direction * total;
      s.cargo[good] += direction * qty; market.stock[good] -= direction * qty;
      log(s, type, { good, qty, money: total });
      return { ok: true, state: s, code: type, detail: { good, qty, money: total } };
    }
    if (type === 'upgrade') {
      const key = action.upgrade;
      if (!Object.hasOwn(UPGRADES, key)) return reject(state, 'invalid');
      const cost = UPGRADES[key][s.upgrades[key]];
      if (!cost) return reject(state, 'maxLevel');
      if (s.cash < cost) return reject(state, 'money');
      s.cash -= cost; s.upgrades[key]++; log(s, 'upgrade', { upgrade: key, money: cost });
      return { ok: true, state: s, code: 'upgrade', detail: { upgrade: key, money: cost } };
    }
    if (type === 'deliver') {
      const index = s.orders.findIndex(o => o.id === action.id);
      if (index === -1) return reject(state, 'invalid');
      const o = s.orders[index];
      if (o.city !== s.city) return reject(state, 'city');
      if (s.turn > o.due) return reject(state, 'expired');
      if (s.cargo[o.good] < o.qty) return reject(state, 'cargo');
      s.cargo[o.good] -= o.qty; s.cash += o.reward; s.delivered++;
      log(s, 'delivered', { city: o.city, good: o.good, qty: o.qty, money: o.reward });
      s.orders[index] = newOrder(s, index);
      if (!s.relay && s.delivered >= 3) s.relay = offerRelay(s, 1);
      return { ok: true, state: s, code: 'delivered', detail: { city: o.city, good: o.good, qty: o.qty, money: o.reward } };
    }
    if (type === 'settle') {
      if (s.mode === 'free' || (s.turn < 40 && !goals(s).met)) return reject(state, 'notReady');
      s.status = goals(s).met ? 'won' : 'lost'; log(s, s.status, { wealth: wealth(s) });
      return { ok: true, state: s, code: s.status };
    }
    if (!['travel', 'work'].includes(type)) return reject(state, 'invalid');
    if (s.status === 'lastMarket') return reject(state, 'lastMarket');
    if (s.turn >= 1000000 || s.day > 999990) return reject(state, 'limit');
    if (type === 'travel') {
      const r = route(s, action.to, action.style || 'normal');
      if (!r) return reject(state, 'invalid');
      if (s.cash < r.fee) return reject(state, 'money');
      s.cash -= r.fee; s.turn++; s.day += r.days; s.distance += r.distance;
      s.city = r.to; s.visited[s.city] = true;
      const event = resolveEvent(s, r);
      refresh(s, r.days + (event.key === 'storm' ? 1 : 0));
      finishRelay(s);
      log(s, 'travel', { city: s.city, money: r.fee, days: r.days + (event.key === 'storm' ? 1 : 0) });
      return { ok: true, state: s, code: 'travel', detail: { ...r, event } };
    }
    s.turn++; s.day += 2; s.cash += 65; s.lastEvent = { key: 'work' };
    refresh(s, 2); finishRelay(s); log(s, 'work', { money: 65, days: 2 });
    return { ok: true, state: s, code: 'work', detail: { money: 65, days: 2 } };
  }
  function validate(s) {
    if (!s || typeof s !== 'object' || s.version !== VERSION || !Object.hasOwn(MODES, s.mode)) return false;
    if (!integer(s.seed, 1, 4294967295) || !integer(s.rng, 1, 4294967295) || !integer(s.city, 0, 5)) return false;
    if (!integer(s.cash, 0, 1e12) || !integer(s.turn, 0, 1e6) || !integer(s.day, 1, 1e6) || s.day < s.turn + 1) return false;
    if (!['active', 'lastMarket', 'won', 'lost'].includes(s.status)) return false;
    if (s.mode !== 'free' && (s.turn > 40 || (s.status === 'lastMarket' && s.turn !== 40) || (s.status === 'active' && s.turn >= 40))) return false;
    if (s.mode === 'free' && s.status !== 'active') return false;
    if (!s.upgrades || Object.keys(UPGRADES).some(k => !integer(s.upgrades[k], 0, UPGRADES[k].length))) return false;
    if (!Array.isArray(s.cargo) || s.cargo.length !== 6 || s.cargo.some(x => !integer(x, 0, 75)) || load(s) > capacity(s)) return false;
    if (!Array.isArray(s.visited) || s.visited.length !== 6 || s.visited.some(x => typeof x !== 'boolean') || !s.visited[s.city]) return false;
    if (!integer(s.delivered, 0, 1e8) || !integer(s.distance, 0, 1e7) || !integer(s.nextOrder, 4, 1e9)) return false;
    if (!Array.isArray(s.markets) || s.markets.length !== 6 || s.markets.some(m => !m || !integer(m.cash, 0, 1e12) || !Array.isArray(m.stock) || m.stock.length !== 6 || m.stock.some(x => !integer(x, 0, 120)) || !Array.isArray(m.noise) || m.noise.length !== 6 || m.noise.some(x => !integer(x, 86, 114)))) return false;
    if (!Array.isArray(s.orders) || s.orders.length !== 3 || s.orders.some(o => !o || !integer(o.id, 1, s.nextOrder - 1) || !integer(o.city, 0, 5) || !integer(o.good, 0, 5) || !integer(o.qty, 6, 13) || !integer(o.reward, 1, 10000) || !integer(o.due, s.turn, s.turn + 13))) return false;
    if (new Set(s.orders.map(o => o.id)).size !== 3 || new Set(s.orders.map(o => o.city)).size !== 3) return false;
    const r = s.relay;
    if (r != null && (s.delivered < 3 || !integer(r.city, 0, 5) || r.city === s.city ||
        !integer(r.leg, 1, 2) || r.qty !== 4 + 2 * r.leg || typeof r.accepted !== 'boolean' ||
        !integer(r.due, s.turn + 1, Math.min(s.turn + 2, s.mode === 'free' ? 1000000 : 40)) ||
        !integer(r.reward, 241, 536))) return false;
    const logKeys = ['packed', 'freight', 'missed', 'started', 'expired', 'event_bandits', 'event_storm', 'event_toll', 'event_find', 'event_gift', 'event_calm', 'continued', 'buy', 'sell', 'upgrade', 'delivered', 'won', 'lost', 'travel', 'work'];
    if (!Array.isArray(s.log) || s.log.length > 20 || s.log.some(x => !x || !logKeys.includes(x.key) || !integer(x.turn, 0, s.turn) || !integer(x.day, 1, s.day) || !x.data || typeof x.data !== 'object' || Object.values(x.data).some(v => !(typeof v === 'string' && v.length < 50) && !(Number.isFinite(v) && v >= 0 && v <= 1e12)))) return false;
    if (s.lastEvent !== null && (!s.lastEvent || !['bandits', 'storm', 'toll', 'find', 'gift', 'calm', 'work'].includes(s.lastEvent.key) || Object.entries(s.lastEvent).some(([k, v]) => k !== 'key' && !integer(v, 0, 1e6)))) return false;
    if (s.award !== null && (!s.award || !['charter', 'guild'].includes(s.award.mode) || !['won', 'lost'].includes(s.award.status) || !integer(s.award.wealth, 0, 1e12) || !integer(s.award.turn, 0, 40))) return false;
    if (s.status === 'won' && !goals(s).met) return false;
    if (s.status === 'lost' && (s.turn !== 40 || goals(s).met)) return false;
    return true;
  }
  function serialize(s) {
    if (!validate(s)) throw new Error('invalidSave');
    return JSON.stringify({ format: 'caravan-trader', version: VERSION, state: s });
  }
  function deserialize(text) {
    try {
      if (typeof text !== 'string' || text.length > 100000) return null;
      const value = JSON.parse(text);
      if (value.format !== 'caravan-trader' || value.version !== VERSION || !validate(value.state)) return null;
      // Copy known fields only. No imported prototype or arbitrary object is executed.
      const result = clone(value.state);
      const keys = Object.keys(create());
      const manifest = result.manifest;
      for (const k of Object.keys(result)) if (!keys.includes(k)) delete result[k];
      if (Array.isArray(manifest?.ids) && manifest.ids.length<=3 && STYLES.includes(manifest.style)) {
        const ids=[...new Set(manifest.ids.filter(id=>result.orders.some(o=>o.id===id)))];
        if (ids.length) result.manifest={ids,style:manifest.style};
      }
      return result;
    } catch { return null; }
  }
  return Object.freeze({ VERSION, GOODS, BASE, CITIES, POINTS, FACTORS, MODES, UPGRADES, STYLES,
    create, act, route, estimate, price, quote, maxTrade, load, capacity, season, wealth, goals, validate, serialize, deserialize });
});
