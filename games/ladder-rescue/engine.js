/* Deterministic rules only: no DOM, storage, clocks, random globals or timers. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.LadderRescue = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const TICK_MS = 100, HOLE_TICKS = 78, TRAP_TICKS = 38, PLAYER_PERIOD = 2;
  const ACTIONS = ['left', 'right', 'up', 'down', 'digLeft', 'digRight', 'wait'];
  const key = (x, y) => x + ',' + y;
  const same = (a, b) => a.x === b.x && a.y === b.y;
  const holeAt = (s, x, y) => s.holes.find(h => h.x === x && h.y === y);
  function tile(s, x, y, ignoreHoles = false) {
    if (x < 0 || y < 0 || y >= s.level.map.length || x >= s.level.map[0].length) return '#';
    return !ignoreHoles && holeAt(s, x, y) ? '.' : s.level.map[y][x];
  }
  const solid = ch => ch === '#' || ch === 'B' || ch === 'M' || ch === 'F';
  const open = (s, x, y, ignoreHoles = false) => !solid(tile(s, x, y, ignoreHoles));
  function supported(s, p, ignoreHoles = false) {
    return solid(tile(s, p.x, p.y + 1, ignoreHoles)) ||
      (!ignoreHoles && s.guards.some(g => g.trapped > 0 && g.x === p.x && g.y === p.y + 1));
  }
  function mode(s, p, ignoreHoles = false) {
    if (!ignoreHoles && holeAt(s, p.x, p.y)) return 'hole';
    if (!ignoreHoles && p.climbGrace > 0 && holeAt(s, p.x, p.y + 1)) return 'ground';
    const t = tile(s, p.x, p.y, ignoreHoles);
    if (t === 'H') return 'ladder';
    if (t === '-') return 'bar';
    return supported(s, p, ignoreHoles) ? 'ground' : 'fall';
  }
  // A single physical movement, also used by guard navigation. Gravity takes priority.
  function destination(s, p, action, ignoreHoles = false) {
    const m = mode(s, p, ignoreHoles), next = { x: p.x, y: p.y };
    if (m === 'fall') { if (open(s, p.x, p.y + 1, ignoreHoles)) next.y++; return next; }
    if (m === 'hole') {
      if (action === 'up' && open(s, p.x, p.y - 1, ignoreHoles)) {
        next.y--;
        next.climbGrace = 4;
      }
      return next;
    }
    if ((action === 'left' || action === 'right') && open(s, p.x + (action === 'left' ? -1 : 1), p.y, ignoreHoles)) next.x += action === 'left' ? -1 : 1;
    if (action === 'up' && (m === 'ladder' || tile(s, p.x, p.y - 1, ignoreHoles) === 'H') && open(s, p.x, p.y - 1, ignoreHoles)) next.y--;
    if (action === 'down' && (m === 'ladder' || m === 'bar' || tile(s, p.x, p.y + 1, ignoreHoles) === 'H') && open(s, p.x, p.y + 1, ignoreHoles)) next.y++;
    return next;
  }
  function createState(level) {
    if (!level || !Array.isArray(level.map) || !level.map.length) throw new TypeError('Invalid level');
    return {
      level, tick: 0, status: 'running', reason: '', gold: level.gold.map(p => key(p.x, p.y)), holes: [],
      player: { ...level.start, cooldown: 0, shield: 0, climbGrace: 0 },
      guards: level.guards.map((p, i) => ({ ...p, home: { ...p }, cooldown: level.grace + i * 4, trapped: 0, immune: 0, respawn: 0 })),
      gate: 0, blue: false, digs: 0, rescues: 0, event: ''
    };
  }
  function copy(s) {
    return { ...s, player: { climbGrace: 0, ...s.player }, guards: s.guards.map(g => ({ ...g, home: { ...g.home } })), holes: s.holes.map(h => ({ ...h })), gold: [...s.gold], event: '' };
  }
  function route(s, from, target, ignoreHoles = false) {
    // After climbing out, the player can step sideways on the lip that normally causes a fall.
    const nodeKey = p => key(p.x,p.y) + (p.climbGrace ? '+' : '');
    const queue = [{ x: from.x, y: from.y, climbGrace:from.climbGrace, parent: -1, action: '' }], seen = new Set([nodeKey(from)]);
    for (let i = 0; i < queue.length; i++) {
      const cur = queue[i];
      if (same(cur, target)) {
        const path = []; let cursor = i;
        while (queue[cursor].parent >= 0) { path.push(queue[cursor].action); cursor = queue[cursor].parent; }
        return path.reverse();
      }
      const actions = mode(s,cur,ignoreHoles)==='fall' ? ['wait'] : ['left','right','up','down'];
      for (const a of actions) {
        const n = destination(s, cur, a, ignoreHoles), k = nodeKey(n);
        if (!seen.has(k)) { seen.add(k); queue.push({ ...n, parent: i, action: a }); }
      }
    }
    return null;
  }
  // Guards plan against the immutable map. Cache only that static first step.
  const turns = new WeakMap();
  function firstTurn(s,g,target) {
    if (!Object.isFrozen(s.level.map)) return route(s,g,target,true)?.[0];
    if (!turns.has(s.level)) turns.set(s.level,new Map());
    const memo=turns.get(s.level), id=(g.x+g.y*23)*400+target.x+target.y*23;
    if (!memo.has(id)) memo.set(id,route(s,g,target,true)?.[0]);
    return memo.get(id);
  }
  function hunting(s, g, i) {
    const d = Math.abs(g.x - s.player.x) + Math.abs(g.y - s.player.y);
    return !s.level.patrols?.[i] || d <= (s.gate ? 7 : 4);
  }
  function guardAction(s, g, i) {
    if (!hunting(s,g,i)) {
      const end = s.level.patrols[i];
      if (same(g,end)) g.returning = true;
      if (same(g,g.home)) g.returning = false;
      return firstTurn(s,g,g.returning ? g.home : end) || 'wait';
    }
    // Guards plan on the original masonry, so a freshly dug pit can fool them.
    const turn = firstTurn(s,g,s.player);
    if (turn) return turn;
    if (g.y === s.player.y) return g.x < s.player.x ? 'right' : 'left';
    return 'wait';
  }
  const gateDuration = s => (s.level.windowTicks || 0) + (s.blue ? 25 : 0);
  const unlocked = s => !s.gold.length && (!s.level.plate || s.gate > 0);
  function collect(s) {
    if (s.level.blue && !s.blue && same(s.player,s.level.blue)) {
      s.blue = true; s.event = 'blue';
      if (s.gate) s.gate += 25;
    }
    if (s.level.plate && same(s.player,s.level.plate)) {
      if (!s.gate) s.event = 'switch';
      s.gate = gateDuration(s);
    }
    const at = key(s.player.x, s.player.y), i = s.gold.indexOf(at);
    if (i >= 0) { s.gold.splice(i, 1); s.event = s.gold.length ? 'gold' : unlocked(s) ? 'exitOpen' : 'needPlate'; }
  }
  function danger(s) {
    return s.guards.some(g => !g.trapped && !g.respawn && same(g, s.player));
  }
  function lose(s, reason) { s.status = 'lost'; s.reason = reason; s.event = reason; }
  function dig(s, direction) {
    const p = s.player, x = p.x + direction, y = p.y + 1;
    if (mode(s, p) === 'fall' || mode(s, p) === 'hole' || !supported(s, p)) return false;
    if (tile(s, x, y) !== 'B' || tile(s, x, y - 1) !== '.') return false;
    s.holes.push({ x, y, left: HOLE_TICKS }); s.digs++; s.event = 'dig'; return true;
  }
  function step(state, input = 'wait') {
    if (state.status !== 'running') return state;
    const s = copy(state), action = ACTIONS.includes(input) ? input : 'wait';
    s.tick++;
    if (s.gate && --s.gate === 0) s.event = 'timeout';
    if (s.player.shield > 0) s.player.shield--;
    if (s.player.climbGrace > 0) s.player.climbGrace--;
    for (const h of s.holes) h.left--;
    const closing = s.holes.filter(h => h.left <= 0);
    for (const h of closing) {
      if (same(h, s.player)) lose(s, 'buried');
      for (const g of s.guards) if (same(h, g) && !g.respawn) {
        g.x = g.home.x; g.y = g.home.y; g.trapped = 0; g.respawn = 18; g.cooldown = 0; g.immune = 0;
      }
    }
    s.holes = s.holes.filter(h => h.left > 0);
    if (s.status !== 'running') return s;
    const previous = { ...s.player };
    s.player.cooldown = Math.max(0, s.player.cooldown - 1);
    if (mode(s, s.player) === 'fall') Object.assign(s.player, destination(s, s.player, 'wait'));
    else if (s.player.cooldown === 0) {
      if (action === 'digLeft' || action === 'digRight') {
        if (dig(s, action === 'digLeft' ? -1 : 1)) s.player.cooldown = 4; else s.event = 'blocked';
      } else {
        const p = destination(s, s.player, action);
        if (!same(p, s.player)) {
          const floor = tile(s,p.x,p.y+1);
          Object.assign(s.player, p);
          s.player.cooldown = floor === 'M' ? 4 : floor === 'F' ? 1 : PLAYER_PERIOD;
        }
      }
    }
    collect(s);
    if (!s.player.shield && danger(s)) lose(s, 'caught');
    for (let i = 0; i < s.guards.length && s.status === 'running'; i++) {
      const g = s.guards[i], old = { x: g.x, y: g.y };
      if (g.respawn > 0) { g.respawn--; continue; }
      if (g.immune > 0) g.immune--;
      if (g.trapped > 0) {
        g.trapped--;
        if (g.trapped === 0) {
          if (open(s, g.x, g.y - 1)) { g.y--; g.immune = 7; g.cooldown = 0; }
          else g.trapped = 1;
        }
      } else if (holeAt(s, g.x, g.y)) {
        g.trapped = TRAP_TICKS; s.event = 'trapped';
      } else {
        g.cooldown = Math.max(0, g.cooldown - 1);
        let n = old;
        if (mode(s, g) === 'fall' && !(g.immune && holeAt(s, g.x, g.y + 1))) n = destination(s, g, 'wait');
        else if (g.cooldown === 0) {
          n = g.immune && holeAt(s, g.x, g.y + 1) ? { x: g.x + (s.player.x >= g.x ? 1 : -1), y: g.y } : destination(s, g, guardAction(s, g, i));
          if (!open(s, n.x, n.y)) n = old;
          const floor = tile(s,n.x,n.y+1);
          g.cooldown = s.level.guardPeriod + (i % 2) + (floor==='M'?2:floor==='F'?-1:0);
        }
        Object.assign(g, n);
        if (holeAt(s, g.x, g.y) && !g.immune) { g.trapped = TRAP_TICKS; s.event = 'trapped'; }
      }
      if (!s.player.shield && !g.trapped && !g.respawn && (same(g, s.player) || (same(old, s.player) && same(g, previous)))) lose(s, 'caught');
    }
    if (s.status === 'running' && unlocked(s) && same(s.player, s.level.exit)) { s.status = 'won'; s.event = 'won'; }
    return s;
  }
  const restart = s => createState(s.level);
  function rescue(s) {
    if (s.status !== 'lost') return s;
    const n = createState(s.level);
    n.blue=s.blue; n.gold = [...s.gold]; n.tick = s.tick; n.digs = s.digs; n.rescues = s.rescues + 1; n.player.shield = 35; n.event = 'rescued';
    return n;
  }
  function hint(s) {
    const targets = s.gold.length ? s.gold.map(k => { const [x, y] = k.split(',').map(Number); return { x, y }; }) : [unlocked(s) ? s.level.exit : s.level.plate];
    let best = null;
    for (const t of targets) {
      const p = route(s, s.player, t);
      if (p && (!best || p.length < best.path.length)) best = { target: t, path: p };
    }
    // Forecast the suggested exit route at the current cooldown, including mud,
    // fast boards and refill. A late route is redirected to the dial.
    if (best && !s.gold.length && s.level.plate && s.gate) {
      let probe = {...s, guards:[]};
      for(const action of best.path){
        while(probe.status==='running' && probe.player.cooldown>1 && mode(probe,probe.player)!=='fall')probe=step(probe);
        probe=step(probe,action);
      }
      if(probe.status!=='won'){
        const path=route(s,s.player,s.level.plate);
        if(path)return {target:s.level.plate,path};
      }
    }
    return best;
  }
  function snapshot(s) {
    return JSON.parse(JSON.stringify({ version: 1, level: s.level.id, tick: s.tick, status: s.status, reason: s.reason, gold: s.gold, gate: s.gate, blue: s.blue, holes: s.holes, player: s.player, guards: s.guards, digs: s.digs, rescues: s.rescues }));
  }
  function restore(data, levels) {
    try {
      if (!data || data.version !== 1 || !Number.isInteger(data.level)) return null;
      const level = levels.find(l => l.id === data.level); if (!level) return null;
      const s = createState(level), integer = (v, max = 10000000) => Number.isInteger(v) && v >= 0 && v <= max;
      const point = p => p && integer(p.x, level.map[0].length - 2) && p.x > 0 && integer(p.y, level.map.length - 1) && p.y > 0;
      if (!integer(data.tick) || !integer(data.digs) || !integer(data.rescues) || !['running', 'won', 'lost'].includes(data.status) || !['', 'caught', 'buried'].includes(data.reason)) return null;
      if (!Array.isArray(data.gold) || new Set(data.gold).size !== data.gold.length || data.gold.some(k => !s.gold.includes(k))) return null;
      if (!Array.isArray(data.holes) || data.holes.length > 24 || new Set(data.holes.map(h => h && key(h.x, h.y))).size !== data.holes.length) return null;
      if (data.holes.some(h => !point(h) || level.map[h.y][h.x] !== 'B' || !integer(h.left, HOLE_TICKS) || h.left === 0)) return null;
      s.holes = data.holes.map(h => ({ x: h.x, y: h.y, left: h.left }));
      if (data.blue !== undefined && typeof data.blue !== 'boolean') return null;
      s.blue = data.blue || false;
      if (s.blue && !level.blue || data.gate !== undefined && !integer(data.gate,gateDuration(s))) return null;
      s.gate = data.gate || 0;
      if ((data.status==='lost') !== !!data.reason) return null;
      const buried = data.status === 'lost' && data.reason === 'buried' && point(data.player) && level.map[data.player.y][data.player.x] === 'B';
      if (data.reason==='buried' && !buried) return null;
      if (!point(data.player) || (!open(s, data.player.x, data.player.y) && !buried) || !integer(data.player.cooldown, 4) || !integer(data.player.shield, 35) || (data.player.climbGrace !== undefined && !integer(data.player.climbGrace,4))) return null;
      if (!Array.isArray(data.guards) || data.guards.length !== level.guards.length) return null;
      for (let i = 0; i < data.guards.length; i++) {
        const g = data.guards[i];
        if (!point(g) || !open(s, g.x, g.y) || !integer(g.cooldown, level.grace + 30) || !integer(g.trapped, TRAP_TICKS) || !integer(g.immune, 7) || !integer(g.respawn, 18)) return null;
        if (g.trapped && !holeAt(s, g.x, g.y)) return null;
      }
      s.player = { x: data.player.x, y: data.player.y, cooldown: data.player.cooldown, shield: data.player.shield, climbGrace: data.player.climbGrace || 0 };
      s.guards = data.guards.map((g, i) => ({ x: g.x, y: g.y, cooldown: g.cooldown, trapped: g.trapped, immune: g.immune, respawn: g.respawn, ...(g.returning!==undefined ? {returning: g.returning===true} : {}), home: { ...level.guards[i] } }));
      s.tick = data.tick; s.digs = data.digs; s.rescues = data.rescues; s.gold = [...data.gold]; s.status = data.status; s.reason = data.reason;
      if (s.status === 'won' && (!unlocked(s) || !same(s.player, level.exit))) return null;
      if (s.reason === 'caught' && (!danger(s) || s.player.shield)) return null;
      if (s.status !== 'lost' && !s.player.shield && danger(s)) return null;
      return s;
    } catch { return null; }
  }
  return Object.freeze({ gateDuration, unlocked, hunting, TICK_MS, HOLE_TICKS, TRAP_TICKS, PLAYER_PERIOD, ACTIONS, createState, step, restart, rescue, tile, solid, mode, destination, route, hint, snapshot, restore });
});
