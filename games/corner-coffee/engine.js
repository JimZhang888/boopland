(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.CornerCoffee = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  // All money is stored in tenths of a coin. Tuning lives here, separate from UI.
  const CONFIG = Object.freeze({ startingCash: 300, firstGuests: 6, maxGuests: 12, patience: 75000, minPatience: 55000, arrival: 14000, minArrival: 9500, extractionMs: 4000, wrongPenalty: 10000, delivery: 60, refill: 4 });
  const ITEMS = Object.freeze({ cup: 3, ice: 3, espresso: 20, water: 1, milk: 12, syrup: 8, lid: 2 });
  const RECIPES = Object.freeze([
    { id: 'americano', price: 120, parts: ['cup', 'espresso', 'water', 'lid'] },
    { id: 'latte', price: 160, parts: ['cup', 'ice', 'espresso', 'milk', 'lid'] },
    { id: 'caramel', price: 200, parts: ['cup', 'ice', 'espresso', 'milk', 'syrup', 'lid'] },
    { id: 'flatWhite', price: 170, parts: ['cup', 'espresso', 'milk', 'lid'], band: [46, 62], bonus: 20 },
    { id: 'icedBlack', price: 150, parts: ['cup', 'ice', 'espresso', 'water', 'lid'], band: [53, 63], bonus: 40 },
    { id: 'caramelShot', price: 180, parts: ['cup', 'espresso', 'syrup', 'lid'], band: [64, 70], bonus: 60 }
  ]);
  const SPECIALS = RECIPES.filter(recipe => recipe.band);
  const EXPRESS = Object.freeze({ patience: 24000, tip: 30 });
  const ROUTES = ['pairs', 'rush', 'gold'];
  const PAIR_MS = 6000, PAIR_TIP = 20;
  // First, second and third pairs of designs earn up to ¥3, ¥4 and ¥6.
  const FOAM = [30, 30, 40, 40, 60, 60];
  const stars = score => Number(score >= 60) + Number(score >= 80) + Number(score >= 92);
  const foamTip = (design, score) => Math.floor(FOAM[design] * stars(score) / 30) * 10;
  const newAlbum = () => FOAM.map(() => 0);
  const validFoam = flower => flower && integer(flower.design, 0, FOAM.length - 1) && integer(flower.score, 60, 100);
  const UPGRADES = Object.freeze({ grinder: 500, fridge: 800, seats: 1000 });
  const copy = value => JSON.parse(JSON.stringify(value));
  const integer = (n, min, max) => Number.isSafeInteger(n) && n >= min && n <= max;
  const number = (n, min, max) => Number.isFinite(n) && n >= min && n <= max;
  const result = (event, ok = false, values = {}) => ({ event, ok, ...values });
  const newBook = () => ({ pairs: 0, rush: 0, gold: 0 });
  const validCup = cup => cup && Array.isArray(cup.parts) && cup.parts[0] === 'cup' &&
    cup.parts.length <= 7 && new Set(cup.parts).size === cup.parts.length && cup.parts.every(k => Object.hasOwn(ITEMS, k)) &&
    number(cup.extraction, 0, 100) && typeof cup.extracting === 'boolean' && typeof cup.rejected === 'boolean' &&
    [null, 'good', 'weak', 'bitter'].includes(cup.quality) &&
    (cup.foam === undefined || (validFoam(cup.foam) && cup.parts.includes('milk') && cup.quality === 'good' && !cup.extracting));

  class Game {
    constructor(random = Math.random) {
      this.random = random;
      this.profile = { day: 1, cash: CONFIG.startingCash, totalServed: 0, special: SPECIALS[0].id, stamps: [], route: 'pairs', book: newBook(), upgrades: { grinder: false, fridge: false, seats: false } };
      this.profile.album = newAlbum();
      this.state = 'ready'; this.paused = false; this.shift = null;
    }
    get active() { return this.state === 'playing' && !this.paused; }
    chooseSpecial(id) {
      if (this.state === 'playing' || !SPECIALS.some(recipe => recipe.id === id)) return false;
      this.profile.special = id;
      return true;
    }
    get selected() { return this.shift?.orders.find(order => order.id === this.shift.selected) || null; }
    cupFor(order) {
      if (!order) return null;
      return order.id === this.shift.selected ? this.shift.cup : order.parked;
    }
    get machineOrder() { return this.shift?.orders.find(order => this.cupFor(order)?.extracting); }
    get cupsInUse() { return Number(!!this.shift?.cup) + (this.shift?.orders.filter(o => o.parked).length || 0); }
    // Share the verdict between the recipe, parked ticket and paired delivery.
    problem(order) {
      const cup = this.cupFor(order);
      if (!cup) return null;
      const parts = RECIPES[order.recipe].parts;
      const extra = cup.parts.find(item => !parts.includes(item));
      if (extra) return { kind:'extra', item:extra };
      if (cup.quality === 'weak' || cup.quality === 'bitter') return { kind:cup.quality, item:'espresso' };
      if (cup.parts.includes('lid')) {
        const missing = parts.find(item => !cup.parts.includes(item));
        if (missing) return { kind:'missing', item:missing };
        if (cup.quality !== 'good' || cup.rejected) return { kind:'remake' };
      }
      return null;
    }
    chooseRoute(route) {
      if (this.state === 'playing' || !ROUTES.includes(route)) return false;
      this.profile.route = route;
      return true;
    }
    routeGoal(route) { return Math.min(3, this.profile.book[route] + 1); }
    trained(route) { return this.shift?.route === route && this.profile.book[route] > 0; }
    shotBand(order) {
      const band = RECIPES[order?.recipe]?.band;
      if (!band || !this.trained('gold')) return band;
      const offsets = [-4, 0, 4];
      const offset = offsets[(Math.floor((order.id - 1) / 3) + this.profile.day) % offsets.length];
      const low = Math.min(72 - (band[1] - band[0]), Math.max(44, band[0] + offset));
      return [low, low + band[1] - band[0]];
    }
    shotBonus(recipe) { return recipe.bonus + (this.trained('gold') ? 20 : 0); }
    get zone() { return this.profile.upgrades.grinder ? [34, 82] : [44, 72]; }
    get target() { return Math.min(CONFIG.maxGuests, CONFIG.firstGuests + (this.profile.day - 1) * 2); }
    get interval() { return Math.max(CONFIG.minArrival, CONFIG.arrival - (this.profile.day - 1) * 900); }
    get patience() { return Math.max(CONFIG.minPatience, CONFIG.patience - (this.profile.day - 1) * 3500) + (this.profile.upgrades.seats ? 25000 : 0); }
    start() {
      if (this.state === 'playing') return false;
      this.state = 'playing'; this.paused = false;
      this.shift = { target: this.target, arrived: 0, elapsed: 0, nextArrival: this.interval, orders: [], selected: null, cup: null, stock: Object.fromEntries(Object.keys(ITEMS).map(key => [key, this.target + 4])), revenue: 0, tips: 0, cost: 0, delivery: 0, served: 0, missed: 0, mistakes: 0, waste: 0, perfect: 0 };
      Object.assign(this.shift, { route: this.profile.route, goal: this.routeGoal(this.profile.route), progress: 0, grant: 0, pair: null, artTips: 0, artCups: 0 });
      this.arrival(); return true;
    }
    get canCall() {
      const s = this.shift;
      const limit = this.trained('rush') ? 2 : 1;
      return this.active && s.orders.length > 0 && s.orders.length < 3 && s.arrived < s.target && s.orders.filter(order => order.express).length < limit;
    }
    callGuest() {
      if (!this.canCall) return result('inactive');
      this.spawn(true);
      return result('called', true);
    }
    arrival() {
      const together = this.trained('pairs') && !this.shift.orders.length;
      this.spawn();
      if (together) this.spawn();
    }
    spawn(express = false) {
      const s = this.shift;
      if (s.arrived >= s.target || s.orders.length >= 3) return;
      const id = ++s.arrived;
      const featured = this.profile.day === 1 ? id === 4 || id === s.target : id % 3 === 1;
      let recipe;
      if (featured) recipe = RECIPES.findIndex(r => r.id === this.profile.special);
      else if (this.profile.day === 1 && id <= 3) recipe = id - 1;
      else recipe = Math.min(2, Math.max(0, Math.floor(this.random() * 3)));
      const total = express ? EXPRESS.patience + (this.profile.upgrades.seats ? 25000 : 0) : this.patience;
      s.orders.push({ id, recipe, patience: total, total, express });
      s.nextArrival = this.interval;
    }
    pause(value = true) { if (this.state === 'playing') this.paused = Boolean(value); }
    accept(id) {
      if (!this.active) return result('inactive');
      const s = this.shift, next = s.orders.find(o => o.id === id);
      if (!next) return result('inactive');
      if (s.selected !== id) {
        // Old saves may contain a loose cup after its guest has left.
        if (this.selected && s.cup) this.selected.parked = s.cup;
        s.cup = next.parked || (!this.selected ? s.cup : null);
        delete next.parked;
        s.selected = id;
      }
      return result('accepted', true);
    }
    consume(item) {
      const s = this.shift;
      if (!s.stock[item]) return false;
      s.stock[item]--; s.cost += item === 'milk' && this.profile.upgrades.fridge ? 8 : ITEMS[item];
      return true;
    }
    add(item) {
      if (!this.active || !Object.hasOwn(ITEMS, item)) return result('inactive');
      if (!this.selected) return result('chooseOrder');
      const s = this.shift, cup = s.cup;
      if (item === 'cup') {
        if (cup) return result('hasCup');
        if (this.cupsInUse >= 2) return result('benchFull');
        if (!this.consume(item)) return result('emptyStock');
        s.cup = { parts: ['cup'], extraction: 0, extracting: false, quality: null, rejected: false };
        return result('added', true, { item });
      }
      if (!cup) return result('needCup');
      if (cup.extracting) return result('stopFirst');
      if (cup.parts.includes('lid')) return result('sealed');
      if (cup.parts.includes(item)) return result('alreadyAdded');
      if (item === 'espresso' && this.machineOrder) return result('stopFirst');
      if (!this.consume(item)) return result('emptyStock');
      cup.parts.push(item);
      if (item === 'espresso') { cup.extracting = true; return result('extracting', true); }
      return result(item === 'lid' ? 'lidded' : 'added', true, { item });
    }
    stopExtraction() {
      const cup = this.cupFor(this.machineOrder) || this.shift?.cup;
      if (!this.active || !cup?.extracting) return result('inactive');
      const [low, high] = this.zone;
      cup.extracting = false;
      cup.quality = cup.extraction >= low && cup.extraction <= high ? 'good' : cup.extraction < low ? 'weak' : 'bitter';
      return result(cup.quality, true);
    }
    get canPour() {
      const cup = this.shift?.cup;
      if (!this.active || !this.selected || this.machineOrder || !cup || cup.foam || cup.rejected ||
          cup.quality !== 'good' || !cup.parts.includes('milk') || cup.parts.includes('lid')) return false;
      const recipe = RECIPES[this.selected.recipe];
      return cup.parts.length === recipe.parts.length - 1 && cup.parts.every(k => recipe.parts.includes(k));
    }
    pour(design, score) {
      if (!this.canPour || !validFoam({ design, score })) return result('inactive');
      this.shift.cup.foam = { design, score };
      return result('poured', true, { tip: foamTip(design, score) });
    }
    discard() {
      if (!this.active || !this.shift.cup) return result('inactive');
      if (this.shift.pair?.id === this.shift.selected) this.shift.pair = null;
      this.shift.cup = null; this.shift.waste++; return result('discarded', true);
    }
    serve() {
      if (!this.active) return result('inactive');
      const s = this.shift, order = this.selected, cup = s.cup;
      if (!order) return result('chooseOrder');
      if (!cup?.parts.includes('lid')) return result('needLid');
      if (cup.rejected) return result('remake');
      const recipe = RECIPES[order.recipe];
      if (this.problem(order)) {
        if (s.pair?.id === order.id) s.pair = null;
        s.mistakes++; cup.rejected = true; order.patience = Math.max(0, order.patience - CONFIG.wrongPenalty);
        this.expire(); this.checkClose();
        return result('wrong');
      }
      const speedTip = order.patience / order.total >= .65 ? 20 : order.patience / order.total >= .3 ? 10 : 0;
      const band = this.shotBand(order);
      const signature = band && cup.extraction >= band[0] && cup.extraction <= band[1];
      const paired = s.pair?.id === order.id && s.elapsed <= s.pair.until;
      const waiting = s.orders.find(o => o.parked?.parts.includes('lid') && !this.problem(o));
      s.pair = !paired && waiting ? { id: waiting.id, until: s.elapsed + PAIR_MS } : null;
      let artTip = 0;
      if (cup.foam) {
        const { design, score } = cup.foam;
        artTip = foamTip(design, score);
        this.profile.album[design] = Math.max(this.profile.album[design], score);
        s.artTips += artTip;
        s.artCups++;
      }
      const tip = speedTip + (signature ? this.shotBonus(recipe) : 0) + (order.express ? EXPRESS.tip : 0) + (paired ? PAIR_TIP : 0) + artTip;
      if ({ pairs: paired, rush: order.express, gold: signature }[s.route]) s.progress = Math.min(s.goal, s.progress + 1);
      if (signature && !this.profile.stamps.includes(recipe.id)) this.profile.stamps.push(recipe.id);
      s.revenue += recipe.price; s.tips += tip; s.served++; if (speedTip === 20) s.perfect++;
      s.orders = s.orders.filter(o => o.id !== order.id); s.selected = null; s.cup = null;
      if (!s.orders.length) s.nextArrival = Math.min(s.nextArrival, 1300);
      this.checkClose();
      return result(paired ? 'paired' : signature ? 'signature' : 'served', true, { earned: recipe.price + tip, tip, artTip });
    }
    restock() {
      if (!this.active) return result('inactive');
      if (Object.values(this.shift.stock).every(n => n >= 4)) return result('stockEnough');
      for (const item of Object.keys(ITEMS)) this.shift.stock[item] += CONFIG.refill;
      this.shift.delivery += CONFIG.delivery; return result('restocked', true);
    }
    expire() {
      const s = this.shift, expired = s.orders.filter(o => o.patience <= 0);
      for (const o of expired) {
        if (this.cupFor(o)) s.waste++;
        if (o.id === s.selected) s.cup = null;
        if (o.id === s.pair?.id) s.pair = null;
      }
      s.missed += expired.length; s.orders = s.orders.filter(o => o.patience > 0);
      if (!this.selected) s.selected = null;
      if (!s.orders.length) s.nextArrival = Math.min(s.nextArrival, 1300);
      return expired.length;
    }
    tick(ms,flow=1) {
      if (!this.active || !number(ms, 0, 1000)) return [];
      const s = this.shift, events = []; s.elapsed += ms;
      for (const order of s.orders) order.patience = Math.max(0, order.patience - ms * (order.express || order.id === s.selected ? 1 : .65));
      const brewing = this.cupFor(this.machineOrder) || s.cup;
      if (brewing?.extracting) {
        // Flow controls the pump only. Guests and deliveries use wall time.
        const rate = Number.isFinite(flow) ? Math.min(1.5,Math.max(.5,flow)) : 1;
        brewing.extraction = Math.min(100, brewing.extraction + ms * rate / CONFIG.extractionMs * 100);
        if (brewing.extraction >= 100) events.push(this.stopExtraction());
      }
      if (s.pair && s.elapsed > s.pair.until) s.pair = null;
      if (this.expire()) events.push(result('left'));
      s.nextArrival = Math.max(0, s.nextArrival - ms);
      if (s.nextArrival === 0 && s.orders.length < 3 && s.arrived < s.target) { this.arrival(); events.push(result('arrived', true)); }
      this.checkClose(); return events;
    }
    checkClose() {
      const s = this.shift;
      if (s.arrived === s.target && !s.orders.length) this.close();
    }
    close() {
      if (this.state !== 'playing') return false;
      const s = this.shift;
      s.waste += this.cupsInUse;
      s.missed += s.orders.length + s.target - s.arrived; s.orders = []; s.selected = null;
      s.cup = null; s.pair = null;
      if (s.route && s.progress >= s.goal) {
        s.grant = 80 * s.goal;
        this.profile.book[s.route] = Math.max(this.profile.book[s.route], s.goal);
      }
      this.profile.cash += s.revenue + s.tips + s.grant - s.cost - s.delivery;
      this.profile.totalServed += s.served;
      this.state = 'closed'; this.paused = false; return true;
    }
    buy(key) {
      if (!['ready', 'closed'].includes(this.state) || !Object.hasOwn(UPGRADES, key) || this.profile.upgrades[key] || this.profile.cash < UPGRADES[key]) return false;
      this.profile.cash -= UPGRADES[key]; this.profile.upgrades[key] = true; return true;
    }
    nextDay() { if (this.state !== 'closed') return false; this.profile.day++; return this.start(); }
    snapshot() { return copy({ version: 1, profile: this.profile, state: this.state, shift: this.shift }); }
    static restore(raw, random = Math.random) {
      const game = new Game(random);
      try {
        const p = raw?.profile, s = raw?.shift;
        if (raw.version !== 1 || !p || !integer(p.day, 1, 100000) || !integer(p.cash, -100000000, 100000000) || !integer(p.totalServed, 0, 10000000) || !p.upgrades || !Object.keys(UPGRADES).every(k => typeof p.upgrades[k] === 'boolean') || !['ready', 'playing', 'closed'].includes(raw.state)) return game;
        if (raw.state !== 'ready') {
          if (!s || !integer(s.target, 6, 12) || !integer(s.arrived, 1, s.target) || !number(s.elapsed, 0, 86400000) || !number(s.nextArrival, 0, CONFIG.arrival)) return game;
          if (!['revenue', 'tips', 'cost', 'delivery', 'served', 'missed', 'mistakes', 'waste', 'perfect'].every(k => integer(s[k], 0, 10000000))) return game;
          if (!s.stock || !Object.keys(ITEMS).every(k => integer(s.stock[k], 0, 100000))) return game;
          if (!Array.isArray(s.orders) || s.orders.length > 3 || !s.orders.every(o =>
            integer(o.id, 1, s.arrived) && integer(o.recipe, 0, RECIPES.length - 1) &&
            (o.express === undefined || typeof o.express === 'boolean') &&
            number(o.total, o.express ? EXPRESS.patience : CONFIG.minPatience, CONFIG.patience + 25000) &&
            number(o.patience, 0, o.total)) || new Set(s.orders.map(o => o.id)).size !== s.orders.length) return game;
          if (s.selected !== null && !s.orders.some(o => o.id === s.selected)) return game;
          if (s.orders.some(o => o.parked && o.id === s.selected)) return game;
          const cups = [s.cup, ...s.orders.map(o => o.parked)].filter(Boolean);
          if (cups.length > 2 || cups.some(cup => !validCup(cup)) || cups.filter(cup => cup.extracting).length > 1) return game;
          if (s.route != null && (!ROUTES.includes(s.route) || !integer(s.goal, 1, 3) || !integer(s.progress, 0, s.goal))) return game;
          if (s.grant !== undefined && !integer(s.grant, 0, 240)) return game;
          if (!integer(s.artCups ?? 0, 0, s.served) || !integer(s.artTips ?? 0, 0, s.tips)) return game;
          if (s.pair && (!s.orders.some(o => o.id === s.pair.id) || !number(s.pair.until, s.elapsed, s.elapsed + PAIR_MS))) return game;
          if (s.served + s.missed + s.orders.length !== (raw.state === 'closed' ? s.target : s.arrived)) return game;
          if (raw.state === 'closed' && (s.orders.length || s.cup)) return game;
        }
        const specialIds = SPECIALS.map(recipe => recipe.id);
        const { special = specialIds[0], stamps = [] } = p;
        if (!specialIds.includes(special) || !Array.isArray(stamps) || stamps.length > specialIds.length || !stamps.every(id => specialIds.includes(id)) || new Set(stamps).size !== stamps.length) return game;
        const { route = 'pairs', book = newBook() } = p;
        if (!ROUTES.includes(route) || !book || !ROUTES.every(k => integer(book[k], 0, 3))) return game;
        const album = newAlbum().map((_, i) => integer(p.album?.[i], 0, 100) ? p.album[i] : 0);
        game.profile = { ...copy(p), special, stamps: stamps.slice(), route, book: copy(book), album }; game.state = raw.state;
        game.shift = raw.state === 'ready' ? null : { route: null, goal: 0, progress: 0, grant: 0, pair: null, ...copy(s), artCups: s.artCups ?? 0, artTips: s.artTips ?? 0 };
        game.paused = game.state === 'playing';
      } catch { return new Game(random); }
      return game;
    }
  }
  return { Game, CONFIG, ITEMS, RECIPES, SPECIALS, EXPRESS, UPGRADES, ROUTES, FOAM, stars, foamTip };
});
