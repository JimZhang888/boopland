(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.CardShop = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const VERSION = 1;
  const SETS = Object.freeze([
    { id: 0, cost: 6, price: 13, unlock: 1, color: '#b7c7ac' },
    { id: 1, cost: 8, price: 17, unlock: 1, color: '#afc7cd' },
    { id: 2, cost: 10, price: 21, unlock: 4, color: '#dfc99e' },
    { id: 3, cost: 12, price: 25, unlock: 7, color: '#c7bad3' }
  ]);
  const RARITIES = Object.freeze([0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 2, 3]);
  const CARDS = Object.freeze(Array.from({ length: 48 }, (_, id) => Object.freeze({ id, set: Math.floor(id / 12), motif: id % 12, rarity: RARITIES[id % 12] })));
  const UPGRADE_COSTS = Object.freeze({ shelves: [75, 140, 220], table: [110, 190], display: [95, 170] });
  const INITIAL_STOCK = [12, 8, 0, 0];
  const zero = () => [0, 0, 0, 0];
  const sum = a => a.reduce((x, y) => x + y, 0);
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const integer = (v, lo, hi = 10000000) => Number.isSafeInteger(v) && v >= lo && v <= hi;
  const active = s => s.phase === 'prep' || s.phase === 'trade' || s.phase === 'closing';
  const unlocked = (s, set) => integer(set, 0, 3) && s.day >= SETS[set].unlock;
  const capacity = s => 6 + s.upgrades.shelves * 4;
  const totalStock = s => sum(s.stock);
  const unique = s => s.cards.filter(n => n > 0).length;
  const setUnique = (s, set) => s.cards.slice(set * 12, set * 12 + 12).filter(n => n > 0).length;
  const netWorth = s => s.cash + sum(s.stock.map((n, i) => n * SETS[i].cost)) - s.debt;
  const fee = s => 16 + s.day * 2 + s.upgrades.table * 3;
  function hash(n) { n = Math.imul(n ^ (n >>> 16), 0x45d9f3b); n = Math.imul(n ^ (n >>> 16), 0x45d9f3b); return (n ^ (n >>> 16)) >>> 0; }
  function random(s) { let n = s.rng; n ^= n << 13; n ^= n >>> 17; n ^= n << 5; s.rng = n >>> 0; return s.rng / 4294967296; }
  function trend(s, day = s.day) { const count = day < 4 ? 2 : day < 7 ? 3 : 4; return hash(s.seed + day * 7919) % count; }
  function market(s) { return (s.day - 1) % 7; }
  function cost(s, set) { return SETS[set].cost + (market(s) === 2 ? 1 : market(s) === 5 ? -1 : 0); }
  function newDaily() { return { revenue: 0, sold: 0, missed: 0, opened: 0 }; }
  function create(seed = 20261201, goal = 'shop') {
    seed = (Number(seed) >>> 0) || 1;
    return {
      version: VERSION, seed, rng: seed, goal: goal === 'album' ? 'album' : 'shop', day: 1,
      shift: 0, phase: 'prep', cash: 240, debt: 0, reputation: 55,
      stock: INITIAL_STOCK.slice(), shelf: [6, 6, 0, 0], prices: SETS.map(x => x.price),
      cards: Array(48).fill(0), ink: 0, showcase: -1,
      upgrades: { shelves: 0, table: 0, display: 0 }, rescues: 0,
      queue: [], guest: 0, daily: newDaily(), history: [], lastPack: [], outcome: null,
      ledger: { bought: zero(), sold: zero(), opened: zero(), returned: zero(),
        saleIncome: 0, duplicateIncome: 0, returnIncome: 0, aidIncome: 0,
        stockSpend: 0, upgradeSpend: 0, fees: 0, repaid: 0,
        crafted: 0, duplicatesSold: 0, duplicatesRecycled: 0, inkGained: 0, inkSpent: 0 }
    };
  }
  function currentGuest(s) { return s.phase === 'trade' ? s.queue[s.guest] : null; }
  function demand(s, set, price = s.prices[set], guest = currentGuest(s)) {
    if (!guest || !unlocked(s, set) || price > guest.budget || price < 1) return 0;
    const fair = SETS[set].price;
    let p = 0.88 + (guest.set === set ? 0.19 : -0.24) + (trend(s) === set ? 0.08 : 0)
      + (s.reputation - 55) * 0.002 + s.upgrades.display * 0.045
      - (price / fair - 1) * guest.sensitivity;
    if (s.showcase >= 0 && CARDS[s.showcase].set === set) p += 0.03 * (CARDS[s.showcase].rarity + 1);
    return clamp(p, 0.03, 0.98);
  }
  function objectives(s) {
    const business = netWorth(s) >= 850 && sum(s.ledger.sold) >= 160;
    const collection = unique(s) >= 36 && SETS.every(x => setUnique(s, x.id) >= 7) && netWorth(s) >= 180;
    return { business, collection, won: s.goal === 'shop' ? business : collection, wealth: netWorth(s), sold: sum(s.ledger.sold), unique: unique(s) };
  }
  function upgradeCost(s, key) { return UPGRADE_COSTS[key]?.[s.upgrades[key]] ?? null; }
  function craftCost(s, card) { return Math.max(2, [4, 8, 14, 24][CARDS[card].rarity] - s.upgrades.display); }
  function duplicateValue(s) { return s.cards.reduce((n, count, id) => n + Math.max(0, count - 1) * [1, 2, 4, 8][CARDS[id].rarity], 0); }
  function canRescue(s) { return active(s) && s.rescues < 2 && s.cash < 30 && totalStock(s) < 4; }
  function rescue(s, amount = 100) { s.cash += amount; s.debt += amount; s.ledger.aidIncome += amount; s.rescues++; s.reputation = Math.max(0, s.reputation - 8); }
  function drawCard(s, set, slot) {
    const roll = random(s);
    let motif;
    if (slot === 0) motif = Math.floor(roll * 7);
    else if (slot === 1) motif = roll < 0.48 ? Math.floor(random(s) * 7) : 7 + Math.floor(random(s) * 3);
    else motif = roll < 0.38 ? Math.floor(random(s) * 7) : roll < 0.75 ? 7 + Math.floor(random(s) * 3) : roll < 0.95 ? 10 : 11;
    return set * 12 + motif;
  }
  function act(s, type, arg = {}) {
    const fail = error => ({ ok: false, error });
    const set = arg.set;
    if (type === 'buy') {
      if (!active(s)) return fail('phase');
      if (!unlocked(s, set)) return fail('locked');
      if (!integer(arg.count, 1, 24)) return fail('invalid');
      const price = cost(s, set) * arg.count;
      if (s.cash < price) return fail('cash');
      if (totalStock(s) + arg.count > 200) return fail('storage');
      s.cash -= price; s.ledger.stockSpend += price; s.stock[set] += arg.count; s.ledger.bought[set] += arg.count;
      return { ok: true, count: arg.count, amount: price };
    }
    if (type === 'fill') {
      if (!active(s)) return fail('phase');
      if (!unlocked(s, set)) return fail('locked');
      s.shelf[set] = Math.min(s.stock[set], capacity(s));
      return { ok: true };
    }
    if (type === 'price') {
      if (!active(s)) return fail('phase');
      if (!unlocked(s, set)) return fail('locked');
      if (!integer(arg.price, 1, SETS[set].price * 4)) return fail('invalid');
      s.prices[set] = arg.price; return { ok: true };
    }
    if (type === 'return') {
      if (!active(s)) return fail('phase');
      if (!unlocked(s, set) || !integer(arg.count, 1, 24)) return fail('invalid');
      if (s.stock[set] < arg.count) return fail('stock');
      const amount = Math.floor(SETS[set].cost / 2) * arg.count;
      s.stock[set] -= arg.count; s.shelf[set] = Math.min(s.shelf[set], s.stock[set]); s.ledger.returned[set] += arg.count;
      s.cash += amount; s.ledger.returnIncome += amount; return { ok: true, amount };
    }
    if (type === 'open') {
      if (!active(s)) return fail('phase');
      if (!unlocked(s, set)) return fail('locked');
      if (s.stock[set] < 1) return fail('stock');
      s.stock[set]--; s.shelf[set] = Math.min(s.shelf[set], s.stock[set]); s.ledger.opened[set]++; s.daily.opened++;
      const cards = [0, 1, 2].map(slot => drawCard(s, set, slot));
      const fresh = cards.map(id => { const first = s.cards[id] === 0; s.cards[id]++; return first; });
      s.lastPack = cards; return { ok: true, cards, fresh };
    }
    if (type === 'duplicates') {
      if (!active(s)) return fail('phase');
      if (arg.mode !== 'sell' && arg.mode !== 'recycle') return fail('invalid');
      const value = duplicateValue(s);
      if (!value) return fail('duplicates');
      let count = 0;
      s.cards = s.cards.map(n => { count += Math.max(0, n - 1); return Math.min(n, 1); });
      if (arg.mode === 'sell') { s.cash += value; s.ledger.duplicateIncome += value; s.ledger.duplicatesSold += count; }
      else { s.ink += value; s.ledger.inkGained += value; s.ledger.duplicatesRecycled += count; }
      return { ok: true, amount: value, count };
    }
    if (type === 'craft') {
      if (!active(s)) return fail('phase');
      if (!integer(arg.card, 0, 47) || !unlocked(s, CARDS[arg.card].set)) return fail('locked');
      if (s.cards[arg.card]) return fail('owned');
      const amount = craftCost(s, arg.card);
      if (s.ink < amount) return fail('ink');
      s.ink -= amount; s.ledger.inkSpent += amount; s.cards[arg.card]++; s.ledger.crafted++; return { ok: true, card: arg.card, amount };
    }
    if (type === 'showcase') {
      if (!active(s)) return fail('phase');
      if (!integer(arg.card, 0, 47) || !s.cards[arg.card]) return fail('stock');
      s.showcase = arg.card; return { ok: true };
    }
    if (type === 'upgrade') {
      if (s.phase !== 'prep') return fail('prep');
      const amount = upgradeCost(s, arg.key);
      if (amount === null) return fail('max');
      if (s.cash < amount) return fail('cash');
      s.cash -= amount; s.ledger.upgradeSpend += amount; s.upgrades[arg.key]++; return { ok: true, amount };
    }
    if (type === 'rescue') {
      if (!canRescue(s)) return fail('rescue');
      rescue(s); return { ok: true, amount: 100 };
    }
    if (type === 'repay') {
      if (!active(s)) return fail('phase');
      const amount = Math.min(s.debt, s.cash);
      if (!amount) return fail('debt');
      s.cash -= amount; s.debt -= amount; s.ledger.repaid += amount; return { ok: true, amount };
    }
    if (type === 'start') {
      if (s.phase !== 'prep' || s.shift >= 3) return fail('phase');
      const count = 4 + s.upgrades.table + (market(s) === 6 ? 1 : 0);
      const available = SETS.filter(x => unlocked(s, x.id));
      s.queue = Array.from({ length: count }, (_, id) => {
        const preferred = random(s) < 0.60 ? trend(s) : available[Math.floor(random(s) * available.length)].id;
        const kind = Math.floor(random(s) * 3);
        return { id, set: preferred, kind, budget: Math.round(SETS[preferred].price * [1.0, 1.35, 1.8][kind]),
          sensitivity: [1.45, 1.05, 0.7][kind], quantity: random(s) < 0.3 ? 2 : 1, face: Math.floor(random(s) * 6) };
      });
      s.guest = 0; s.phase = 'trade'; return { ok: true };
    }
    if (type === 'serve' || type === 'skip') {
      const guest = currentGuest(s);
      if (!guest) return fail('phase');
      if (type === 'serve' && (!unlocked(s, set) || s.shelf[set] === 0)) return fail('shelf');
      let sold = 0, amount = 0;
      const probability = type === 'serve' ? demand(s, set) : 0;
      if (random(s) < probability) {
        sold = Math.min(s.shelf[set], guest.quantity, Math.floor(guest.budget / s.prices[set]));
        amount = sold * s.prices[set]; s.stock[set] -= sold; s.shelf[set] -= sold;
        s.cash += amount; s.ledger.saleIncome += amount; s.ledger.sold[set] += sold; s.daily.revenue += amount; s.daily.sold += sold;
        s.reputation = Math.min(100, s.reputation + 1);
      } else { s.daily.missed++; s.reputation = Math.max(0, s.reputation - 1); }
      s.guest++;
      if (s.guest === s.queue.length) { s.shift++; s.phase = s.shift === 3 ? 'closing' : 'prep'; s.queue = []; s.guest = 0; }
      return { ok: true, sold, amount, probability, set };
    }
    if (type === 'close') {
      if (s.phase !== 'closing' || s.history.some(r => r.day === s.day)) return fail('phase');
      const rent = fee(s);
      let aid = 0;
      if (s.cash < rent && s.rescues < 2) { aid = rent - s.cash + 60; rescue(s, aid); }
      const paid = Math.min(rent, s.cash);
      s.cash -= paid; s.ledger.fees += paid;
      s.history.push({ day: s.day, ...s.daily, fee: paid, due: rent, aid, cash: s.cash, unique: unique(s) });
      if (paid < rent) { s.phase = 'ended'; s.outcome = 'bankrupt'; }
      else if (s.day === 14) { s.phase = 'ended'; s.outcome = objectives(s).won ? 'win' : 'goals'; }
      else s.phase = 'summary';
      return { ok: true, report: s.history[s.history.length - 1] };
    }
    if (type === 'next') {
      if (s.phase !== 'summary' || s.day >= 14) return fail('phase');
      s.day++; s.shift = 0; s.phase = 'prep'; s.daily = newDaily(); s.lastPack = []; return { ok: true };
    }
    return fail('invalid');
  }
  function valid(s) {
    if (!s || typeof s !== 'object' || s.version !== VERSION || !integer(s.seed, 1, 4294967295) || !integer(s.rng, 1, 4294967295)) return false;
    if (!['shop', 'album'].includes(s.goal) || !integer(s.day, 1, 14) || !integer(s.shift, 0, 3) || !['prep', 'trade', 'closing', 'summary', 'ended'].includes(s.phase)) return false;
    if (!integer(s.cash, 0) || !integer(s.debt, 0) || !integer(s.ink, 0) || !integer(s.reputation, 0, 100) || !integer(s.rescues, 0, 2)) return false;
    const arr = (a, length, max = 1000000) => Array.isArray(a) && a.length === length && a.every(v => integer(v, 0, max));
    if (!arr(s.stock, 4, 200) || totalStock(s) > 200 || !arr(s.shelf, 4, 18) || !arr(s.prices, 4, 100) || !arr(s.cards, 48, 10000)) return false;
    if (!s.upgrades || !Object.keys(UPGRADE_COSTS).every(k => integer(s.upgrades[k], 0, UPGRADE_COSTS[k].length))) return false;
    if (!integer(s.showcase, -1, 47) || (s.showcase >= 0 && !s.cards[s.showcase])) return false;
    if (!s.shelf.every((n, i) => n <= s.stock[i] && n <= capacity(s)) || !s.prices.every((n, i) => n >= 1 && n <= SETS[i].price * 4)) return false;
    const l = s.ledger;
    if (!l || !['bought', 'sold', 'opened', 'returned'].every(k => arr(l[k], 4))) return false;
    const moneyKeys = ['saleIncome', 'duplicateIncome', 'returnIncome', 'aidIncome', 'stockSpend', 'upgradeSpend', 'fees', 'repaid', 'crafted', 'duplicatesSold', 'duplicatesRecycled', 'inkGained', 'inkSpent'];
    if (!moneyKeys.every(k => integer(l[k], 0))) return false;
    if (!s.stock.every((n, i) => n === INITIAL_STOCK[i] + l.bought[i] - l.sold[i] - l.opened[i] - l.returned[i])) return false;
    if (s.cash !== 240 + l.saleIncome + l.duplicateIncome + l.returnIncome + l.aidIncome - l.stockSpend - l.upgradeSpend - l.fees - l.repaid) return false;
    if (s.debt !== l.aidIncome - l.repaid || s.ink !== l.inkGained - l.inkSpent || sum(s.cards) !== sum(l.opened) * 3 + l.crafted - l.duplicatesSold - l.duplicatesRecycled) return false;
    if (!s.daily || !['revenue', 'sold', 'missed', 'opened'].every(k => integer(s.daily[k], 0))) return false;
    if (!Array.isArray(s.history) || s.history.length > 14 || !s.history.every((r, i) => r.day === i + 1 && ['day', 'revenue', 'sold', 'missed', 'opened', 'fee', 'due', 'aid', 'cash', 'unique'].every(k => integer(r[k], 0)))) return false;
    if (s.history.length !== s.day - (['summary', 'ended'].includes(s.phase) ? 0 : 1)) return false;
    if (s.ledger.fees !== sum(s.history.map(r => r.fee))) return false;
    if (!Array.isArray(s.lastPack) || ![0, 3].includes(s.lastPack.length) || !s.lastPack.every(id => integer(id, 0, 47) && s.cards[id] > 0)) return false;
    if (!Array.isArray(s.queue) || !integer(s.guest, 0, 7) || s.queue.length > 7) return false;
    if (!s.queue.every((g, i) => g.id === i && integer(g.set, 0, 3) && unlocked(s, g.set) && integer(g.kind, 0, 2) && integer(g.budget, 1, 100) && [1.45, 1.05, 0.7].includes(g.sensitivity) && integer(g.quantity, 1, 2) && integer(g.face, 0, 5))) return false;
    if (s.phase === 'trade' ? (s.queue.length < 4 || s.guest >= s.queue.length || s.shift >= 3) : (s.queue.length !== 0 || s.guest !== 0)) return false;
    if (s.phase === 'prep' && s.shift >= 3) return false;
    if (['closing', 'summary', 'ended'].includes(s.phase) && s.shift !== 3) return false;
    if (s.phase === 'ended' ? !['win', 'goals', 'bankrupt'].includes(s.outcome) : s.outcome !== null) return false;
    if (s.outcome === 'win' && (s.day !== 14 || !objectives(s).won)) return false;
    if (s.outcome === 'goals' && (s.day !== 14 || objectives(s).won)) return false;
    return true;
  }
  function checksum(text) { let h = 2166136261; for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619); return (h >>> 0).toString(16); }
  function save(s) { if (!valid(s)) throw new Error('Invalid game state'); const payload = JSON.stringify(s); return JSON.stringify({ version: VERSION, payload, checksum: checksum(payload) }); }
  function load(text) {
    try { if (typeof text !== 'string' || text.length > 200000) return null; const data = JSON.parse(text); if (data.version !== VERSION || typeof data.payload !== 'string' || data.checksum !== checksum(data.payload)) return null; const s = JSON.parse(data.payload); return valid(s) ? s : null; } catch { return null; }
  }
  return Object.freeze({ VERSION, SETS, CARDS, UPGRADE_COSTS, create, act, valid, save, load, trend, market, cost, capacity, fee, unlocked, currentGuest, demand, unique, setUnique, netWorth, totalStock, objectives, upgradeCost, craftCost, duplicateValue, canRescue });
});
