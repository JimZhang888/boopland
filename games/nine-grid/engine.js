(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.NineGrid = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const FLOORS = 5;
  const roles = ['scout', 'keeper', 'herbalist'];
  const buildings = ['kitchen', 'forge', 'well'];
  // A camp forks into two different biomes. Stage layout is independent of
  // how many actions the player took to get there.
  const routes = {
    moss:   { springs: 1, thorns: 1, need: 1 },
    brook:  { springs: 2, thorns: 1, need: 1 },
    ridge:  { springs: 1, thorns: 2, need: 2 },
    grove:  { springs: 2, thorns: 2, need: 2 },
    ruins:  { springs: 1, thorns: 3, need: 2 }
  };
  function forks(s) { return s.floor % 2 ? ['brook', 'ridge'] : ['grove', 'ruins']; }
  function random(seed) {
    let n = seed >>> 0;
    return () => { n += 0x6D2B79F5; let t = n; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function adjacent(a, b) { return Math.abs(a % 3 - b % 3) + Math.abs(Math.floor(a / 3) - Math.floor(b / 3)) === 1; }
  function note(s, key, values = {}) { s.message = { key, values }; s.log.unshift(s.message); s.log.length = Math.min(s.log.length, 30); }
  function monster(floor, kind) {
    const hp = kind === 3 ? 26 : 8 + kind * 3 + (floor - 1) * 2;
    return { kind, hp, maxHp: hp, atk: kind === 3 ? 7 : 3 + kind + Math.floor((floor - 1) / 2), round: 0 };
  }
  function makeFloor(s) {
    const types = ['supply', 'monster', 'chest', 'monster', 'supply', 'monster', 'chest'];
    if (s.floor > 1) for (let i = types.length - 1; i > 0; i--) { const j = Math.floor(s.rng() * (i + 1)); [types[i], types[j]] = [types[j], types[i]]; }
    if (s.role && s.floor > 1) {
      // Distinct permutations for the two forks, same random stream.
      if (['ridge','ruins'].includes(s.route)) types.reverse();
    }
    let cursor = 0, kind = 0;
    s.tiles = Array.from({ length: 9 }, (_, i) => {
      const type = i === 7 ? 'camp' : i === 1 ? 'exit' : types[cursor++];
      const tile = { type, cleared: type === 'camp', visited: type === 'camp' };
      if (type === 'monster') tile.enemy = monster(s.floor, [2, 0, 1][kind++]);
      return tile;
    });
    if (s.role) {
      const biome = routes[s.route];
      const pick = (type, n) => {
        const pool = s.tiles.filter(tile => tile.type === type);
        while (pool.length > n) pool.splice(s.floor === 1 ? 0 : Math.floor(s.rng() * pool.length), 1);
        return pool;
      };
      for (const tile of pick('supply', biome.springs)) tile.spring = true;
      for (const tile of pick('monster', biome.thorns)) {
        tile.thorn = true;
        tile.enemy.atk += 2;
      }
      s.runes = 0; s.need = biome.need; s.used = false; s.built = ''; s.charged = false;
    }
    s.pos = 7; s.previous = 7; s.rune = false; s.enemy = null; s.phase = 'explore';
  }
  function create(seed = Date.now()) {
    const s = { rng: random(seed), seed, floor: 1, hp: 32, maxHp: 32, food: 12, maxFood: 16, atk: 5, armor: 0, potions: 2, gold: 0, moves: 0, kills: 0, explored: 0, floorsCleared: 0, log: [], message: null };
    makeFloor(s); s.phase = 'ready'; note(s, 'welcome'); return s;
  }
  function start(s) { if (s.phase !== 'ready') return false; s.phase = 'explore'; note(s, 'started'); return true; }
  function expedition(s, role) {
    if (s.phase !== 'ready' || !roles.includes(role)) return false;
    Object.assign(s, {
      role, route: 'moss', path: ['moss'], camp: { kitchen: 0, forge: 0, well: 0 },
      food: 8, maxFood: 12, potions: 1, gold: 4, dew: 0, flowers: 0, ending: ''
    });
    makeFloor(s); note(s, 'firstStep'); return true;
  }
  function canMove(s, i) {
    if (s.phase !== 'explore' || !Number.isInteger(i) || i < 0 || i > 8) return false;
    return adjacent(s.pos, i) || (s.role === 'scout' && !s.used &&
      Math.abs(s.pos % 3 - i % 3) === 1 && Math.abs(Math.floor(s.pos / 3) - Math.floor(i / 3)) === 1);
  }
  function collectRune(s) {
    if (s.role) s.rune = ++s.runes >= s.need;
    else s.rune = true;
  }
  function canBrew(s) {
    return s.phase === 'explore' && s.role === 'herbalist' && !s.used && s.potions > 0 && s.dew < 1 + s.camp.well;
  }
  function brew(s) {
    if (!canBrew(s)) return false;
    s.used = true; s.potions--; s.dew++; note(s, 'brewed'); return true;
  }
  function damage(s, value, cause = 'counterLoss') { s.hp = Math.max(0, s.hp - value); if (!s.hp) { s.phase = 'lost'; s.cause = cause; note(s, 'lostMessage'); } }
  function travelCost(s) { s.moves++; if (s.food > 0) s.food--; else damage(s, 3, 'hungerLoss'); }
  function intent(s) { return s.enemy ? s.enemy.atk * (s.enemy.round % 3 === 2 ? 2 : 1) : 0; }
  function estimate(s, guarded = false) { return Math.max(1, intent(s) - s.armor - (guarded ? 3 : 0)); }
  function move(s, index) {
    if (!canMove(s, index)) return false;
    const tile = s.tiles[index];
    if (tile.type === 'exit' && !s.rune) { note(s, 'locked', s.role ? {n:s.need-s.runes} : {}); return false; }
    const previous = s.pos;
    if (!adjacent(previous, index)) s.used = true;
    travelCost(s);
    if (s.phase === 'lost') return true;
    s.previous = previous; s.pos = index;
    if (!tile.visited) { tile.visited = true; s.explored++; }
    if (tile.cleared) { note(s, 'walk'); return true; }
    if (tile.thorn && s.dew) {
      s.dew--; s.flowers++; tile.cleared = tile.bloom = true;
      collectRune(s); note(s, 'bloom'); return true;
    }
    if (tile.type === 'monster') { s.enemy = tile.enemy; s.phase = 'combat'; note(s, 'encounter', { kind: s.enemy.kind }); }
    if (tile.type === 'chest') { s.phase = 'treasure'; note(s, 'chestMessage'); }
    if (tile.type === 'supply') {
      const hp = Math.min(s.role ? 5 : 9, s.maxHp - s.hp), food = Math.min(s.role ? 3 : 5, s.maxFood - s.food);
      const water = tile.spring && s.dew < 1 + s.camp.well;
      if (water) s.dew++;
      s.hp += hp; s.food += food; tile.cleared = true;
      note(s, water ? 'springMessage' : tile.spring ? 'fullMessage' : 'supplyMessage', { hp, food });
    }
    if (tile.type === 'exit') {
      if (s.floor === FLOORS) { tile.enemy ||= guardian(s); s.enemy = tile.enemy;
        s.phase = s.flowers >= 4 ? 'offer' : 'combat'; note(s, s.phase === 'offer' ? 'offer' : 'guardianMessage'); }
      else { s.phase = 'stairs'; note(s, s.role ? 'rest' : 'stairsMessage'); }
    }
    return true;
  }
  function guardian(s) {
    const boss = monster(s.floor, 3);
    if (s.role) {
      const danger = s.path.filter(route => ['ruins', 'ridge'].includes(route)).length;
      boss.hp = boss.maxHp = 38 + danger * 3; boss.atk = 9;
    }
    return boss;
  }
  function finish(s, peace = false) {
    s.phase = 'won'; s.floorsCleared = FLOORS;
    if (s.role) s.ending = peace ? 'garden' : buildings.every(b => s.camp[b]) ? 'village' : 'home';
    note(s, peace ? 'gardenStory' : 'wonMessage');
  }
  function offer(s, peace) {
    if (s.phase !== 'offer') return false;
    if (peace) {
      s.tiles[s.pos].cleared = true;
      s.enemy = null; finish(s, true);
    } else { s.phase = 'combat'; note(s, s.phase === 'offer' ? 'offer' : 'guardianMessage'); }
    return true;
  }
  function power(s, guarded = false) {
    const bonus = s.role && !s.enemy.round ? 3 * s.camp.forge : 0;
    return bonus + (guarded ? Math.max(1, Math.floor(s.atk / 2)) : s.atk + (s.charged ? 4 : 0));
  }
  function fight(s, guarded = false) {
    if (s.phase !== 'combat') return false;
    const dealt = Math.min(s.enemy.hp, power(s, guarded));
    if (s.role === 'keeper') s.charged = guarded;
    s.enemy.hp -= dealt;
    if (!s.enemy.hp) {
      const boss = s.enemy.kind === 3, gold = boss ? 35 : (8 + s.enemy.kind * 4) * (s.tiles[s.pos].thorn ? 2 : 1);
      s.gold += gold; s.kills++; if (!boss) collectRune(s); s.tiles[s.pos].cleared = true; s.enemy = null;
      if (boss) finish(s);
      else { s.phase = 'explore'; note(s, s.role ? 'victory' : 'defeated', { gold }); }
      return true;
    }
    const received = estimate(s, guarded);
    s.enemy.round++; damage(s, received);
    if (s.phase !== 'lost') note(s, guarded ? 'guardMessage' : 'attackMessage', { dealt, received });
    return true;
  }
  function canLure(s) {
    return s.phase === 'combat' && !!s.role && s.enemy.kind !== 3 && s.enemy.round === 0;
  }
  function lure(s) {
    if (!canLure(s) || s.food < 2) return false;
    // Leave the tile intact. Crossing it again still requires a fight or a rescue.
    s.food -= 2; s.enemy = null; s.phase = 'explore';
    note(s, 'slipped'); return true;
  }
  function retreat(s) {
    if (s.phase !== 'combat') return false;
    const hit = Math.max(1, s.enemy.atk - s.armor), hungry = !s.food, before = s.hp;
    damage(s, hit, 'retreatLoss'); if (s.phase === 'lost') return true;
    travelCost(s); if (s.phase === 'lost') return true;
    s.pos = s.previous; s.enemy = null; s.phase = 'explore';
    note(s, hungry ? 'hungryRetreat' : 'retreatMessage', { hit: before - s.hp }); return true;
  }
  function loot(s, choice) {
    if (s.phase !== 'treasure' || !['blade', 'shield', 'flask'].includes(choice)) return false;
    if (choice === 'blade') s.atk++;
    if (choice === 'shield') s.armor++;
    if (choice === 'flask') { s.potions += s.role ? 1 : 2; s.gold += 15; }
    s.tiles[s.pos].cleared = true; s.phase = 'explore'; note(s, 'lootMessage', { choice }); return true;
  }
  function potion(s) {
    if (!['explore', 'combat', 'treasure', 'stairs'].includes(s.phase) || !s.potions || s.hp === s.maxHp) return false;
    const hp = Math.min(14, s.maxHp - s.hp); s.hp += hp; s.potions--; note(s, 'potionMessage', { hp }); return true;
  }
  function camp(s) {
    if (!s.role || s.phase !== 'stairs') return false;
    s.phase = 'camp'; note(s, 'campTip'); return true;
  }
  function price(s, b) { return 12 * (1 + s.camp[b]); }
  function canBuild(s, b) {
    return s.phase === 'camp' && !s.built && buildings.includes(b) && s.camp[b] < 2 && s.gold >= price(s, b);
  }
  function build(s, b) {
    if (!canBuild(s, b)) return false;
    s.gold -= price(s, b); s.camp[b]++; s.built = b;
    note(s, 'built', { choice: b }); return true;
  }
  function depart(s, route) {
    if (s.phase !== 'camp' || !forks(s).includes(route)) return false;
    s.floorsCleared++; s.floor++; s.route = route; s.path.push(route);
    s.hp = Math.min(s.maxHp, s.hp + 4 + 3 * s.camp.kitchen);
    s.food = Math.min(s.maxFood, s.food + 2 + 2 * s.camp.kitchen);
    s.dew = Math.min(1 + s.camp.well, s.dew + s.camp.well);
    makeFloor(s); note(s, 'nextMessage', { floor: s.floor }); return true;
  }
  function descend(s) {
    if (s.role || s.phase !== 'stairs') return false;
    s.floorsCleared++; s.floor++; s.hp = Math.min(s.maxHp, s.hp + 4); s.food = Math.min(s.maxFood, s.food + 4); makeFloor(s); note(s, 'nextMessage', { floor: s.floor }); return true;
  }
  function stay(s) { if (s.phase !== 'stairs') return false; s.phase = 'explore'; note(s, 'walk'); return true; }
  function score(s) { return (s.flowers || 0) * 24 + (s.ending === 'garden' ? 50 : 0) + s.gold + s.kills * 15 + s.explored * 5 + s.floorsCleared * 60 + (s.phase === 'won' ? s.hp * 2 : 0); }
  function applyCommand(state, command) {
    if (Number.isInteger(command)) {
      const previous = state.message;
      return move(state, command) || state.message !== previous;
    }
    if (roles.includes(command)) return expedition(state, command);
    if (buildings.includes(command)) return build(state, command);
    if (forks(state).includes(command)) return depart(state, command);
    switch (command) {
      case 'camp': return camp(state);
      case 'brew': return brew(state);
      case 'peace': case 'challenge': return offer(state, command === 'peace');
      case 'start': return start(state);
      case 'attack': return fight(state);
      case 'guard': return fight(state, true);
      case 'lure': return lure(state);
      case 'retreat': return retreat(state);
      case 'descend': return descend(state);
      case 'stay': return stay(state);
      case 'potion': return potion(state);
      case 'blade': case 'shield': case 'flask': return loot(state, command);
      default: return false;
    }
  }
  function restore(record) {
    if (![1,2].includes(record?.version) || !Number.isSafeInteger(record.seed) ||
        !Array.isArray(record.commands) || record.commands.length > 10000 ||
        (record.version === 1 && record.commands.length && record.commands[0] !== 'start')) return null;
    const state = create(record.seed);
    return record.commands.every(command => applyCommand(state, command)) ? state : null;
  }
  return { roles, buildings, routes, forks, guardian, power, canMove, canBrew, canLure, price, canBuild, create, start, adjacent, move, fight, retreat, loot, potion, descend, stay, intent, estimate, score, FLOORS, applyCommand, restore };
});
