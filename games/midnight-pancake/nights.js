(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./engine.js'));
  else root.PancakeNights = factory(root.MidnightPancake);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (E) {
  'use strict';
  const rush = mask => ({ mask, type:'rush', face:2 });
  const gold = mask => ({ mask, type:'gold', face:3 });
  const duo = (mask, second) => ({ mask, second, type:'duo', face:5 });
  const nights = [
    [60, 3, 18, [3, 5, 9, 17]],
    [66, 4, 30, [rush(9), 7, 17, rush(13), 5, 19]],
    [72, 5, 44, [gold(7), 19, 13, gold(25), 11, gold(23)]],
    [80, 6, 64, [duo(3,5), 13, 21, rush(9), duo(9,17), 7, 23, 15]],
    [90, 8, 96, [rush(11), duo(5,9), gold(29), 23, 27, rush(15), duo(17,3), 13, gold(31), duo(9,5)]]
  ].map(([seconds, quota, target, tickets]) => ({
    seconds, quota, target, tickets, portions:tickets.length + tickets.filter(i => i.second).length
  }));
  const gear = { tea:48, heat:62, ladle:36 };
  const fresh = () => ({ night:0, bank:48, tools:[], stamps:0, served:0, lost:0 });
  const cost = plan => plan.quantity * (plan.rich ? 8 : 5);
  const toolCost = plan => gear[plan.tool] || 0;
  const validPlan = (profile, plan) => {
    const config = nights[profile.night];
    return config && plan && Number.isInteger(plan.quantity) && plan.quantity >= 0 &&
      plan.quantity <= config.portions + 3 && typeof plan.rich === 'boolean' &&
      (plan.tool === '' || (typeof plan.tool === 'string' && Object.hasOwn(gear,plan.tool) && !profile.tools.includes(plan.tool))) &&
      cost(plan) + toolCost(plan) <= profile.bank;
  };
  function suggest(profile) {
    return { quantity:Math.min(nights[profile.night].portions, Math.floor(profile.bank / 5)), rich:false, tool:'' };
  }
  class Shift extends E.Game {
    constructor(profile, plan) {
      super();
      if (!validPlan(profile, plan)) throw Error('Invalid plan');
      this.profile = profile;
      this.config = nights[profile.night];
      this.plan = { quantity:plan.quantity, rich:plan.rich, tool:plan.tool };
      this.tools = profile.tools.concat(plan.tool || []);
      this.thermostat = this.tools.includes('heat');
      this.stock = plan.quantity;
      this.refills = 0;
      this.refunds = 0;
      this.bonus = 0;
      this.seals = 0;
      this.wrong = 0;
      this.log = [];
      this.start();
      this.nextAt = [0, 3200, 7400];
    }
    get remaining() { return Math.max(0, this.config.seconds * 1000 - this.elapsed); }
    get phase() { return Math.min(2, Math.floor(this.elapsed / (this.config.seconds * 1000 / 3))); }
    get expenses() { return cost(this.plan) + this.refills * 11 - this.refunds * 5; }
    get profit() { return this.coins - this.expenses; }
    get passed() { return this.state === 'finished' && this.served >= this.config.quota && this.profit >= this.config.target; }
    get stamped() {
      return this.passed && this.served === this.config.tickets.length && !this.waste && !this.wrong &&
        this.seals === this.config.tickets.filter(i => i.type).length;
    }
    get next() {
      if (!this.passed) return this.profile;
      return { night:this.profile.night + 1, tools:this.tools, bank:this.profile.bank + this.profit - toolCost(this.plan),
        stamps:this.profile.stamps + Number(this.stamped), served:this.profile.served + this.served,
        lost:this.profile.lost + this.waste + this.stock };
    }
    spawn(slot) {
      if (this.nextId > this.config.tickets.length) return;
      const id = this.nextId++, recipe = this.config.tickets[id - 1];
      const customer = typeof recipe === 'number' ? { mask:recipe, face:[0,1,4,0,4,1][(id-1)%6] } : recipe;
      const patience = (customer.type === 'rush' ? 16 - this.profile.night :
        customer.second ? 32 : 42 - 4 * this.profile.night - this.phase * 3) * 1000 +
        (this.tools.includes('tea') ? 8000 : 0);
      this.orders[slot] = { ...customer, id, patience, total:patience };
    }
    action() {
      const result = super.action();
      if (result.event === 'pour') {
        if (this.stock) this.stock--;
        else { this.refills++; result.refill = true; }
      }
      return result;
    }
    pairReady(order) {
      const [a,b] = this.pans;
      return a.stage === 'wrapped' && b.stage === 'wrapped' &&
        ((a.ingredients === order.mask && b.ingredients === order.second) ||
         (a.ingredients === order.second && b.ingredients === order.mask));
    }
    serve(slot) {
      const order = this.orders[slot];
      if (!this.active || !Number.isInteger(slot) || !order || order.patience <= 0)
        return { ok:false, event:'inactive' };
      // Two different recipes, one customer. Validate both before consuming either.
      if (order.second && !this.pairReady(order)) return { ok:false, event:'needPair' };
      let extra = 0, bothPerfect = false;
      if (order.second) {
        const other = this.pans[1-this.selected];
        extra = 8 + E.countBits(other.ingredients)*2 + (other.perfect ? 2 : 0);
        bothPerfect = this.pan.perfect && other.perfect;
        if (other.perfect) this.perfects++;
        this.pans[1-this.selected] = E.emptyPan();
        order.mask = this.pan.ingredients;
      }
      const result = super.serve(slot);
      if (result.event === 'wrongOrder') this.wrong++;
      if (!result.ok) return result;
      const seal = order.type && (order.type !== 'gold' || result.perfect);
      if (seal) this.seals++;
      const bonus = (seal ? 8 : 0) + (this.plan.rich && (order.second ? bothPerfect : result.perfect) ? 6 : 0);
      this.bonus += bonus;
      this.coins += extra + bonus;
      result.earned += extra + bonus;
      result.seal = seal;
      this.closeIfDone();
      return result;
    }
    closeIfDone() {
      if (this.closed) return;
      if (this.state !== 'finished' && this.served + this.missed < this.config.tickets.length) return;
      this.closed = true;
      this.state = 'finished';
      this.missed = this.config.tickets.length - this.served;
      this.waste += this.pans.filter(p => !['empty','burnt'].includes(p.stage)).length;
      this.recover();
    }
    recover() { if (this.tools.includes('ladle')) this.refunds = Math.min(2, this.waste); }
    step() {
      const events = super.tick(50);
      this.recover();
      this.closeIfDone();
      return events;
    }
    input(command, arg = null) {
      if (!this.active || !['action','ingredient','select','serve','discard','shiftHeat'].includes(command))
        return { ok:false, event:'inactive' };
      const result = this[command](arg);
      if (result === true || result.ok || result.event === 'wrongOrder') {
        this.log.push([this.elapsed, command, arg]);
        this.recover();
      }
      return result;
    }
    snapshot() { return { plan:this.plan, log:this.log, elapsed:this.elapsed }; }
  }
  function ending(p) {
    return p.stamps === nights.length ? 'artisan' : p.bank >= 680 ? 'shop' : 'neighbors';
  }
  // Rebuild funds, tickets, timers and unlocks from actions, never from saved totals.
  function restore(record) {
    let profile = fresh(), current = null;
    const history = [];
    if (!record || record.v !== 1 || !Array.isArray(record.turns) || record.turns.length > nights.length)
      throw Error('Invalid ledger');
    for (const turn of record.turns) {
      if (current || !turn || !Array.isArray(turn.log) || turn.log.length > 4096 ||
          !Number.isInteger(turn.elapsed) || turn.elapsed % 50 || turn.elapsed < 0 ||
          turn.elapsed > nights[profile.night].seconds * 1000) throw Error('Invalid night');
      const g = new Shift(profile, turn.plan);
      function advance(ms) {
        if (!Number.isInteger(ms) || ms % 50 || ms < g.elapsed || ms > turn.elapsed) throw Error('Invalid time');
        while (g.elapsed < ms && g.active) g.step();
        if (ms !== g.elapsed) throw Error('After close');
      }
      for (const [ms, command, arg] of turn.log) {
        advance(ms);
        const length = g.log.length;
        g.input(command, arg);
        if (length === g.log.length) throw Error('Invalid input');
      }
      advance(turn.elapsed);
      if (g.passed) { profile = g.next; history.push(g.snapshot()); }
      else { current = g; g.pause(true); }
    }
    return { profile, history, current };
  }
  return { nights, gear, fresh, cost, toolCost, suggest, validPlan, Shift, ending, restore };
});
