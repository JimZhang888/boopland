(function (root) {
  'use strict';
  const VERSION = 1;
  const weather = ['calm', 'thorns', 'mist', 'wind', 'night'];
  function random(s) { s.seed = (Math.imul(1664525, s.seed) + 1013904223) >>> 0; return s.seed / 4294967296; }
  function integer(s, min, max) { return min + Math.floor(random(s) * (max - min + 1)); }
  function note(s, key, values = {}) { s.message = { key, values }; }
  function heal(s, n) { const amount = Math.min(n, s.maxHp - s.hp); s.hp += amount; return amount; }
  function resolved(s) { return s.tiles.filter(t => t.done && !['camp', 'boss'].includes(t.type)).length; }
  function score(s) { return s.cleared * 100 + s.explored * 10 + s.gold + (s.status === 'won' ? s.hp * 5 + 200 : 0); }
  const roles = ['scout', 'herbalist', 'keeper', 'classic'];
  const relics = [['wick', 'shell', 'amber'], ['echo', 'prism', 'scale']];
  const journey = s => s.version === 2 && s.role !== 'classic';
  const has = (s, key) => s.relics?.includes(key);
  const goal = s => s.route === 'spire' ? 5 : 4;
  const danger = t => ['enemy', 'trap'].includes(t.type);
  const armor = s => s.armor + (has(s, 'scale') ? Math.min(3, Math.floor(s.gold / 35)) : 0);
  const strength = s => s.attack + (has(s, 'shell') ? Math.min(3, Math.floor(s.potions / 2)) : 0);
  const thornCost = s => Math.max(1, 5 + (s.weather === 'thorns' ? 2 : 0) - armor(s));
  function fuel(s, n) { if (journey(s)) s.light = Math.min(8, s.light + n); }
  function start(origin, role = 'scout') {
    if (!roles.includes(role)) throw Error('Unknown role');
    const s = create(origin);
    Object.assign(s, { version: 2, origin: origin >>> 0, role, moves: [], relics: [], routes: [] });
    if (journey(s)) {
      s.seed = s.origin;
      s.light = 5;
      s.route = 'woods';
      if (role === 'keeper') s.armor++;
      map(s);
      note(s, 'first');
    }
    return s;
  }
  // Each rune joins one hazard and one supply. The odd tile is known.
  function pair(s) {
    const pools = [[], []];
    for (const [index, tile] of s.tiles.entries()) {
      if (!tile.open) pools[+danger(tile)].push(index);
    }
    for (const pool of pools) {
      for (let i = pool.length - 1; i > 0; i--) {
        const j = integer(s, 0, i);
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
    }
    let id = 0;
    while (pools.every(p => p.length)) {
      const a = pools[0].pop(), b = pools[1].pop();
      Object.assign(s.tiles[a], { twin: b, rune: id });
      Object.assign(s.tiles[b], { twin: a, rune: id++ });
    }
    for (const i of pools.flat()) s.tiles[i].known = true;
    s.scan = s.role === 'scout';
  }
  function clue(s, i) {
    const t = s.tiles[i], other = s.tiles[t.twin];
    if (t.open || t.known) return [t.type];
    return other ? [t.type, other.type].sort() : ['fog'];
  }
  function fogCost(s, i) {
    const tile = s.tiles[i];
    const dark = s.light ? 0 : 4;
    return { dark, risk: tile.known ? 0 : 2, damage: dark + (!tile.known && danger(tile) ? 2 : 0) };
  }
  function map(s) {
    const types = ['enemy', 'enemy', 'chest', 'spring', 'trap', 'event', 'merchant'];
    if (journey(s)) {
      // Isolate map RNG from events and previous path lengths.
      s.seed = (s.origin ^ Math.imul(s.floor, 0x9e3779b1) ^ (s.route === 'spire' ? 0x85ebca6b : 0)) >>> 0;
      if (s.route === 'brook') types[4] = 'spring';
      if (s.route === 'spire') types[6] = 'enemy';
    }
    for (let i = types.length - 1; i > 0; i--) { const j = integer(s, 0, i); [types[i], types[j]] = [types[j], types[i]]; }
    s.weather = weather[s.floor - 1]; s.focus = 1; s.pending = null;
    s.tiles = Array.from({ length: 9 }, (_, i) => {
      const type = i === 4 ? 'camp' : i === 1 ? 'boss' : types.pop();
      return { type, open: type === 'camp' || type === 'boss', done: false, variant: integer(s, 0, 3), reward: integer(s, 8, 14) + (s.weather === 'wind' ? 4 : 0) };
    });
    if (journey(s)) {
      pair(s);
      if (has(s, 'echo')) s.focus++;
    }
  }
  function create(seed = Date.now()) {
    const s = { version: VERSION, seed: seed >>> 0, floor: 1, cleared: 0, hp: 30, maxHp: 30, attack: 4, armor: 1, gold: 0, potions: 1, focus: 1, explored: 0, turns: 0, status: 'playing', pending: null, message: null };
    map(s); note(s, 'welcome'); return s;
  }
  function enemy(s, tile) {
    const boss = tile.type === 'boss';
    const high = s.route === 'spire';
    const extra = journey(s) && boss ? 3 * s.floor + (high ? 7 : 0) - 4 * Math.max(0, resolved(s) - goal(s)) : 0;
    return { hp: extra + (boss ? 13 + s.floor * 5 : 4 + s.floor * 3 + tile.variant) + (s.weather === 'mist' ? 3 : 0), attack: 2 + (journey(s) && boss ? (high ? 2 : 1) : 0) + s.floor + (boss ? 1 : 0) + (s.weather === 'night' ? 1 : 0), gold: boss ? 12 + s.floor * 3 : 5 + s.floor * 2 };
  }
  function combat(s, tile, power = false) {
    const e = enemy(s, tile), attack = strength(s) + (power ? 3 : 0);
    const rounds = Math.ceil(e.hp / attack);
    const block = has(s, 'prism') && s.light >= 3 ? 3 : 0;
    return { ...e, rounds, damage: Math.max(0, (rounds - 1) * Math.max(1, e.attack - armor(s)) - block) };
  }
  function finishTile(s, tile) { tile.done = true; s.pending = null; s.turns++; if (tile.type !== 'camp') s.explored++; }
  function check(s) { if (s.hp <= 0) { s.hp = 0; s.status = 'lost'; s.pending = null; note(s, 'lost'); } return s; }
  function select(s, index) {
    if (s.status !== 'playing' || !Number.isInteger(index) || !s.tiles[index] || s.tiles[index].done) return false;
    const tile = s.tiles[index];
    if (tile.type === 'boss' && resolved(s) < goal(s)) { note(s, 'locked', { n: goal(s) - resolved(s) }); return false; }
    s.pending = index;
    if (journey(s) && !tile.open) return true;
    tile.open = true;
    if (tile.type === 'chest') { s.gold += tile.reward; finishTile(s, tile); note(s, 'foundGold', { n: tile.reward }); }
    return true;
  }
  function stars(s) { return s.routes?.slice(0, s.cleared - 1).filter(r => r === 'spire').length || 0; }
  function endings(s) {
    return ['home', ...(s.light >= 5 && s.potions >= 2 ? ['beacon'] : []), ...(stars(s) >= 3 ? ['sky'] : [])];
  }
  function choices(s) {
    if (s.status === 'relic') return relics[s.relics.length].slice();
    if (s.status === 'route') return ['brook', 'spire'];
    if (s.status === 'ending') return endings(s);
    if (s.status === 'upgrade') return ['blade', 'shield', 'vitality'];
    const tile = s.tiles[s.pending]; if (!tile || s.pending === null || s.status !== 'playing') return [];
    if (!tile.open) {
      const carry = journey(s) && tile.known && s.focus>0 && s.tiles[tile.twin]?.done;
      return ['open', ...(s.scan && !tile.known ? ['scan'] : carry ? ['relay'] : []), 'back'];
    }
    if (journey(s) && tile.type === 'camp') return ['rest', 'refill', 'back'];
    return { enemy: ['fight', 'power', 'back'], boss: ['fight', 'power', 'back'], camp: ['rest', 'back'], spring: ['drink', 'bottle'], trap: ['risk', 'careful'], event: ['accept', 'leave'], merchant: ['buyPotion', 'buyBlade', 'leave'] }[tile.type] || [];
  }
  function cost(s, action) { if (action === 'buyPotion') return 7; if (action === 'buyBlade') return 10; if (action === 'accept' && s.tiles[s.pending]?.variant === 1) return 8; return 0; }
  function can(s, action) { return !(action === 'refill' && s.light === 8) && choices(s).includes(action) && s.gold >= cost(s, action) && !(action === 'power' && !s.focus) && !(action === 'rest' && s.hp === s.maxHp); }
  function uncover(s, tile, scan, relay) {
    const hit = fogCost(s, s.pending);
    if (tile.twin !== undefined) s.tiles[tile.twin].known = true;
    tile.known = true;
    if (scan) {
      s.scan = false;
      note(s, 'scanned');
      return;
    }
    if (relay) {
      // A completed twin anchors the crossing. Pay the same focus reserve
      // used by Power Strike, without spending light or changing map rolls.
      s.focus--;
      hit.damage=0;
    } else if (s.light) s.light--;
    s.hp -= hit.damage;
    tile.open = true;
    note(s, 'unveiled', { n: hit.damage });
    if (s.hp <= 0) { check(s); return; }
    if (tile.type === 'chest') {
      const n = tile.reward + (has(s, 'amber') ? 4 : 0);
      if (has(s, 'amber')) fuel(s, 1);
      s.gold += n;
      finishTile(s, tile);
      note(s, 'foundGold', { n });
    }
  }
  function act(s, action) {
    if (!can(s, action)) return false;
    if (s.status === 'ending') {
      s.ending = action;
      s.status = 'won';
      return true;
    }
    if (s.status === 'relic') {
      s.relics.push(action);
      s.status = 'route';
      return true;
    }
    if (s.status === 'route') {
      s.route = action;
      s.routes.push(action);
      fuel(s, action === 'brook' ? 5 : 4);
      s.floor++;
      s.status = 'playing';
      map(s);
      note(s, 'first');
      return true;
    }
    if (s.status === 'upgrade') {
      if (action === 'blade') s.attack += 2;
      if (action === 'shield') s.armor += 1;
      if (action === 'vitality') s.maxHp += 6;
      const n = heal(s, action === 'vitality' ? 14 : 6);
      if (journey(s)) {
        s.status = [1, 3].includes(s.floor) ? 'relic' : 'route';
        note(s, 'healed', { n });
        return true;
      }
      s.floor++; s.status = 'playing'; map(s); note(s, 'newFloor', { n }); return true;
    }
    if (action === 'back') { s.pending = null; return true; }
    const tile = s.tiles[s.pending];
    if (action === 'open' || action === 'scan' || action === 'relay') {
      uncover(s, tile, action === 'scan', action === 'relay');
      return true;
    }
    if (action === 'fight' || action === 'power') {
      const hit = combat(s, tile, action === 'power'); if (action === 'power') s.focus--;
      s.hp -= hit.damage; finishTile(s, tile);
      if (s.hp > 0) {
        if (s.role === 'keeper' && tile.type === 'enemy') fuel(s, 1);
        s.gold += hit.gold; note(s, 'battleWon', { n: hit.damage, g: hit.gold });
        if (tile.type === 'boss') { s.cleared++; s.pending = null; s.status = s.floor === 5 ? (journey(s) ? 'ending' : 'won') : 'upgrade'; }
      }
    } else {
      const price = cost(s, action); s.gold -= price;
      if (action === 'refill') { fuel(s, 2); note(s, 'refilled'); }
      if (action === 'rest' && has(s, 'wick')) fuel(s, 2);
      if (action === 'bottle' && s.role === 'herbalist') s.potions++;
      if (action === 'rest' || action === 'drink') note(s, 'healed', { n: heal(s, action === 'rest' ? 7 : 16) });
      if (action === 'bottle' || action === 'buyPotion') { s.potions++; note(s, action === 'bottle' && s.role === 'herbalist' ? 'twoBottles' : 'gotPotion'); }
      if (action === 'buyBlade') { s.attack++; note(s, 'attackUp'); }
      if (action === 'risk') { const n = thornCost(s); s.hp -= n; s.gold += 15; note(s, 'riskResult', { n }); }
      if (action === 'careful') { s.gold += 4; note(s, 'foundGold', { n: 4 }); }
      if (action === 'accept') {
        if (tile.variant === 0) { s.hp -= 4; s.attack++; note(s, 'shrineResult'); }
        if (tile.variant === 1) { s.armor++; note(s, 'armorUp'); }
        if (tile.variant === 2) { if (random(s) < .6) note(s, 'healed', { n: heal(s, 10) }); else { s.hp -= 4; note(s, 'badMushroom'); } }
        if (tile.variant === 3) { s.gold += 8; note(s, 'foundGold', { n: 8 }); }
      }
      if (action === 'leave') note(s, 'leftEvent');
      finishTile(s, tile);
    }
    check(s); return true;
  }
  function potion(s) {
    if (s.status !== 'playing' || s.hp >= s.maxHp || s.potions < 1) return false;
    if (s.role === 'herbalist') fuel(s, 1);
    s.potions--; note(s, 'healed', { n: heal(s, 12) }); return true;
  }
  // The journal contains only committed actions. Browsing the board costs
  // nothing and is represented by a single pending index in the save.
  function command(s, key, index = s.pending) {
    if (key === 'back') return act(s, key);
    if (key === 'select') {
      const revealed = !s.tiles[index]?.open;
      if (!select(s, index)) return false;
      if (!revealed || journey(s)) return true;
    } else if (key === 'potion') {
      if (!potion(s)) return false;
      index = null;
    } else if (!act(s, key)) return false;
    if (s.version === 2) s.moves.push([index, key]);
    return true;
  }
  function replay(run, visit) {
    if (!roles.includes(run.role) || !Number.isInteger(run.origin) || run.origin !== (run.origin >>> 0) ||
        !Array.isArray(run.moves) || run.moves.length > 130) return null;
    const s = start(run.origin, run.role);
    visit?.(s);
    for (const move of run.moves) {
      if (!Array.isArray(move) || move.length !== 2) return null;
      const [index, key] = move;
      if (index !== null && !Number.isInteger(index)) return null;
      if (typeof key !== 'string' || key === 'back') return null;
      if (key === 'select') {
        if (journey(s) || s.tiles[index]?.open) return null;
      } else if (index !== null && !select(s, index)) return null;
      if (!command(s, key, index) || s.moves.length === 0) return null;
      visit?.(s, key, index);
    }
    return s;
  }
  function restore(raw) {
    try {
      const s = JSON.parse(raw);
      if (s?.version === 2) {
        const copy = replay(s);
        if (!copy || copy.moves.length !== s.moves.length) return null;
        copy.pending = null;
        if (s.pending !== null && (!select(copy, s.pending) || copy.pending !== s.pending)) return null;
        if (s.message?.key === 'locked' && copy.status === 'playing') select(copy, 1);
        return JSON.stringify(copy) === JSON.stringify(s) ? copy : null;
      }
      if (!s || s.version !== VERSION || !['playing', 'upgrade', 'won', 'lost'].includes(s.status)) return null;
      const limits = { seed: [0, 4294967295], floor: [1, 5], cleared: [0, 5], hp: [0, 200], maxHp: [1, 200], attack: [1, 100], armor: [0, 100], gold: [0, 10000], potions: [0, 100], focus: [0, 1], explored: [0, 40], turns: [0, 45] };
      for (const [key, [min, max]] of Object.entries(limits)) if (!Number.isInteger(s[key]) || s[key] < min || s[key] > max) return null;
      if (s.hp > s.maxHp || s.weather !== weather[s.floor - 1] || (s.status === 'playing' && !s.hp)) return null;
      if (!Array.isArray(s.tiles) || s.tiles.length !== 9 || s.tiles[4].type !== 'camp' || s.tiles[1].type !== 'boss') return null;
      for (const t of s.tiles) if (!['camp', 'boss', 'enemy', 'chest', 'spring', 'trap', 'event', 'merchant'].includes(t.type) || typeof t.open !== 'boolean' || typeof t.done !== 'boolean' || !Number.isInteger(t.variant) || t.variant < 0 || t.variant > 3 || !Number.isInteger(t.reward) || t.reward < 8 || t.reward > 18) return null;
      if (s.pending !== null && (!Number.isInteger(s.pending) || s.pending < 0 || s.pending > 8 || !s.tiles[s.pending].open || s.tiles[s.pending].done)) return null;
      if (!s.message || typeof s.message.key !== 'string' || !s.message.values || typeof s.message.values !== 'object') return null;
      if (s.tiles.map(t => t.type).sort().join() !== 'boss,camp,chest,enemy,enemy,event,merchant,spring,trap' ||
          s.tiles.some(t => (t.done && !t.open) || (t.type === 'chest' && t.open && !t.done)) ||
          !s.tiles[1].open || !s.tiles[4].open ||
          (s.status === 'lost') !== (s.hp === 0) ||
          (s.status === 'won' && s.floor !== 5) || (s.status === 'upgrade' && s.floor === 5) ||
          s.cleared !== s.floor - 1 + Number(['won','upgrade'].includes(s.status)) ||
          (s.status !== 'playing' && s.pending !== null) ||
          (s.pending === 1 && resolved(s) < 4) ||
          (s.tiles[1].done && resolved(s) < 4) ||
          (s.status !== 'lost' && s.tiles[1].done !== (s.status !== 'playing')) ||
          ['role','route','relics','moves','routes'].some(k => Object.hasOwn(s,k)) ||
          !/^(welcome|locked|foundGold|healed|gotPotion|attackUp|armorUp|riskResult|shrineResult|badMushroom|leftEvent|battleWon|newFloor|lost)$/.test(s.message.key) ||
          Object.values(s.message.values).some(n => !Number.isInteger(n))) return null;
      return s;
    } catch { return null; }
  }
  const api = { roles, journey, start, command, replay, clue, goal, stars, endings, strength, armor, thornCost, fogCost, create, select, act, potion, choices, can, combat, enemy, resolved, score, restore };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.NineGrid = api;
})(typeof window !== 'undefined' ? window : globalThis);
