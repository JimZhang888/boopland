(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./engine.js'), require('./routes.js'));
  else root.RabbitJournal = factory(root.RabbitMerge, root.RabbitRoutes);
})(globalThis, function (engine, routes) {
  'use strict';

  const integer = (n, max = 999999999) => Number.isSafeInteger(n) && n >= 0 && n <= max;
  const number = (n, min, max) => Number.isFinite(n) && n >= min && n <= max;
  const list = (a, max) => Array.isArray(a) && a.length <= max;
  const fields = ['time','accumulator','score','drops','merges','supplied','combo','bestCombo','highest',
    'royals','current','next','cooldown','danger','lastMerge','nextId','hit','done','streak','finalAt'];
  const bodyFields = ['id','level','x','y','vx','vy','angle','rx','ry','age','load','loadImpulse','mergeWait','cascade'];
  function profile(data, oldBest) {
    const stats = { counts: [], best: {}, clears: {}, daily: {} };
    for (let i = 0; i < 10; i++) {
      const n = data?.counts?.[i];
      stats.counts.push(integer(n) ? n : 0);
    }
    for (let i = 0; i < 4; i++) {
      const n = data?.best?.['free' + i];
      stats.best['free' + i] = integer(n) ? n : 0;
    }
    if (integer(oldBest)) stats.best.free0 = Math.max(stats.best.free0, oldBest);
    for (let i = 0; i < routes.count; i++) {
      const id = 'q' + i, n = data?.clears?.[id], high = data?.best?.[id];
      if (integer(n, routes.route(id).deck.length) && n) stats.clears[id] = n;
      if (integer(high)) stats.best[id] = high;
    }
    for (const key of Object.keys(data?.daily || {}).filter(k => /^\d{8}$/.test(k)).sort().slice(-31)) {
      if (integer(data.daily[key])) stats.daily[key] = data.daily[key];
    }
    return stats;
  }

  function snapshot(g, history) {
    return { v: 1, id: g.route.id, day: g.route.day, history,
      state: fields.map(key => g[key]), bodies: g.rabbits.map(r => bodyFields.map(key => r[key])) };
  }
  // Only reconstruct whitelisted fields. Validate counts and conserved mass before re-entering physics.
  function restore(data) {
    try {
      if (data?.v !== 1 || typeof data.id !== 'string' || !list(data.bodies, 128) ||
          !list(data.state, fields.length) || data.id === 'daily' && !/^\d{8}$/.test(String(data.day))) return;
      const route = routes.route(data.id, Number(data.day));
      const g = engine.createGame(Math.random, route);
      fields.forEach((key,i) => g[key] = data.state[i]);
      if (!['drops','score','merges','supplied','combo','bestCombo','royals','nextId','streak','done'].every(k => integer(g[k])) ||
          !g.drops || typeof g.hit !== 'boolean' || g.nextId !== g.drops + g.merges - g.royals + 1 ||
          g.drops - g.merges - g.royals !== data.bodies.length || g.supplied < g.drops || g.supplied > g.drops * 8 ||
          !integer(g.current,3) || !integer(g.next,3) || !integer(g.highest,9) ||
          !number(g.time,0,1e8) || !number(g.accumulator,-1e-7,.01) || !number(g.cooldown,0,engine.DROP_DELAY) ||
          !number(g.danger,0,engine.DANGER_TIME) || !number(g.lastMerge,-10,g.time) ||
          !number(g.finalAt,0,g.time+4) || g.done > Math.max(0,route.orders.length-1) ||
          g.combo > g.bestCombo || g.bestCombo > g.merges || g.streak > g.drops ||
          !!g.finalAt !== (g.drops === route.deck.length) ||
          route.deck.length && (g.drops > route.deck.length || g.current !== (route.deck[g.drops] ?? 0) ||
          g.next !== (route.deck[g.drops+1] ?? 0) ||
          g.supplied !== route.deck.slice(0,g.drops).reduce((s,n)=>s+2**n,0))) return;
      const ids = new Set();
      for (const row of data.bodies) {
        if (!list(row,bodyFields.length) || !integer(row[1],g.highest)) return;
        const r = { mass: (engine.RADII[row[1]] / engine.RADII[0]) ** 2 };
        bodyFields.forEach((key,i) => r[key] = row[i]);
        const head = engine.HEADS[r.level];
        if (!integer(r.id,g.nextId-1) || !r.id || ids.has(r.id) || !number(r.x,22,418) || !number(r.y,-580,548) ||
            !number(r.vx,-4000,4000) || !number(r.vy,-4000,4000) || !number(r.angle,-.45,.45) ||
            !number(r.rx,head.rx,head.rx*1.1) || !number(r.ry,head.ry*.81,head.ry) ||
            !number(r.age,0,g.time) || !number(r.load,0,101) || !number(r.loadImpulse,0,1e8) ||
            !number(r.mergeWait,0,.12) || !integer(r.cascade,10)) return;
        ids.add(r.id);
        g.rabbits.push(r);
      }
      if (g.rabbits.reduce((s,b)=>s+2**b.level,g.royals*1024) !== g.supplied) return;
      const h = data.history;
      if (!list(h,40) || !h.length || h.at(-1).n !== g.drops || !h.every((step,i) =>
        step.n === g.drops-h.length+1+i && integer(step.level,3) && (step.vx===undefined||number(step.vx,-340,340)) && number(step.x,22,418) && integer(step.score) &&
        list(step.before,128) && step.before.every(a => list(a,6) && a.length === 6 && integer(a[0],9) &&
          number(a[1],0,440) && number(a[2],-580,580) && number(a[3],1,150) && number(a[4],1,150) && number(a[5],-.5,.5)) &&
        list(step.results,128) && step.results.every(a => list(a,4) && a.length === 4 && integer(a[0],9) &&
          integer(a[1]) && integer(a[2],10) && integer(a[3],6)))) return;
      g.mode = 'playing';
      return { game:g, history:h, aim:engine.aimX(g, data.aim ?? h.at(-1).x) };
    } catch { return; }
  }

  function logDrop(g, history, rabbit) {
    if (history.length >= 40) history.shift();
    history.push({ n:g.drops, x:rabbit.x, ...(rabbit.vx?{vx:rabbit.vx}:{}), level:rabbit.level, score:g.score, results:[],
      before:g.rabbits.filter(b => b !== rabbit).map(b => [b.level,b.x,b.y,b.rx,b.ry,b.angle]) });
  }
  function scene(route, step) {
    return { route, velocity:step.vx||0, current:step.level, mode:'playing', rabbits:step.before.map(([level,x,y,rx,ry,angle]) =>
      ({ level,x,y,rx,ry,angle,age:10 })) };
  }
  return { profile, snapshot, restore, logDrop, scene };
});
