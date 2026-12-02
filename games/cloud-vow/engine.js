(function (root) {
  'use strict';
  const enemies = {
    wisp: { hp: 86, attack: 13, xp: 65, reward: 1 },
    guardian: { hp: 168, attack: 21, xp: 100, reward: 2 },
    sovereign: { hp: 288, attack: 28, xp: 160, reward: 0 }
  };
  const costs = [0, 55, 100, 160];
  function create() {
    return { version: 1, phase: 0, zone: 'village', x: 43, y: 77, hp: 140, maxHp: 140,
      mp: 48, maxMp: 48, level: 1, xp: 0, potions: 3, herbs: [], companion: false,
      chest: false, sword: false, puzzle: [], runeSolved: false, battle: null,
      ending: null, victories: [], steps: 0, started: false, defeated: false };
  }
  function begin(s) { s.started = true; }
  function recruit(s) { if (s.phase === 0) { s.companion = true; s.phase = 1; return true; } return false; }
  function herb(s, id) {
    if (s.zone !== 'village' || s.phase < 1 || ![0, 1, 2].includes(id) || s.herbs.includes(id) || s.battle) return false;
    s.herbs.push(id); s.xp += 10; if (s.herbs.length === 3 && s.phase === 1) { s.phase = 2; s.potions += 1; } return true;
  }
  function chest(s) { if (s.chest || s.battle || s.zone !== 'village') return false; s.chest = true; s.potions += 2; return true; }
  function travel(s, zone) {
    if (s.battle || s.defeated || !['village', 'forest', 'altar'].includes(zone)) return false;
    if (zone === 'forest' && s.phase < 2 || zone === 'altar' && s.phase < 5) return false;
    s.zone = zone; s.x = 43; s.y = 77; return true;
  }
  function rest(s) { if (s.battle || s.zone !== 'village' || s.defeated) return false; s.hp = s.maxHp; s.mp = s.maxMp; return true; }
  function cultivate(s) {
    if (s.battle || s.defeated || s.level >= 4 || s.xp < costs[s.level]) return false;
    s.xp -= costs[s.level]; s.level++; s.maxHp += 30; s.maxMp += 12; s.hp = s.maxHp; s.mp = s.maxMp; return true;
  }
  function rune(s, value) {
    if (s.zone !== 'forest' || s.phase !== 3 || !['water', 'wood', 'fire'].includes(value) || s.battle) return 'locked';
    const sequence = ['water', 'wood', 'fire'];
    if (value !== sequence[s.puzzle.length]) { s.puzzle = []; return 'wrong'; }
    s.puzzle.push(value);
    if (s.puzzle.length === 3) { s.phase = 4; s.runeSolved = true; s.xp += 25; return 'solved'; }
    return 'right';
  }
  function startBattle(s, type) {
    const phase = { wisp: 2, guardian: 4, sovereign: 5 };
    if (!enemies[type] || s.battle || s.defeated || s.phase !== phase[type] || s.zone !== (type === 'sovereign' ? 'altar' : 'forest')) return false;
    s.battle = { type, hp: enemies[type].hp, maxHp: enemies[type].hp, round: 1, focus: 0, log: [], result: null }; return true;
  }
  function intent(s) { return s.battle && s.battle.round % 3 === 0 ? 'heavy' : 'normal'; }
  function potion(s) {
    if (s.defeated || s.potions < 1 || s.hp >= s.maxHp || s.battle?.result) return false;
    s.potions--; s.hp = Math.min(s.maxHp, s.hp + 80); return true;
  }
  function act(s, action) {
    const b = s.battle;
    if (!b || b.result || s.defeated || !['attack', 'skill', 'guard', 'potion', 'duet'].includes(action)) return { ok: false };
    if (action === 'skill' && s.mp < 12 || action === 'duet' && b.focus < 3 || action === 'potion' && (s.potions < 1 || s.hp >= s.maxHp)) return { ok: false };
    const events = []; let damage = 0;
    const power = 21 + (s.level - 1) * 7 + (s.sword ? 7 : 0);
    if (action === 'attack') { damage = power; s.mp = Math.min(s.maxMp, s.mp + 3); }
    if (action === 'skill') { damage = Math.round(power * 1.85); s.mp -= 12; }
    if (action === 'duet') { damage = power * 3; b.focus = 0; s.hp = Math.min(s.maxHp, s.hp + 30); }
    if (action === 'guard') { s.mp = Math.min(s.maxMp, s.mp + 16); events.push({ key: 'logGuard' }); }
    if (action === 'potion') { potion(s); events.push({ key: 'logPotion' }); }
    if (damage) { b.hp = Math.max(0, b.hp - damage); events.push({ key: action === 'duet' ? 'logDuet' : 'logHit', values: { n: damage } }); }
    if (action !== 'duet') b.focus = Math.min(3, b.focus + 1);
    if (b.hp === 0) {
      const enemy = enemies[b.type]; b.result = 'won'; s.xp += enemy.xp; s.potions += enemy.reward;
      s.victories.push(b.type); s.phase++; if (b.type === 'guardian') s.sword = true;
      s.hp = Math.min(s.maxHp, s.hp + 45); s.mp = Math.min(s.maxMp, s.mp + 20);
      events.push({ key: 'logWin', values: { n: enemy.xp } });
    } else {
      const heavy = intent(s) === 'heavy';
      let hit = enemies[b.type].attack + (b.round % 2) * 2;
      if (heavy) hit = Math.round(hit * 2.5);
      if (action === 'guard') hit = Math.ceil(hit * 0.25);
      s.hp = Math.max(0, s.hp - hit); events.push({ key: heavy ? 'logHeavy' : 'logEnemy', values: { n: hit } });
      if (s.hp === 0) { b.result = 'lost'; s.defeated = true; events.push({ key: 'logLost' }); }
      else if (s.companion && b.round % 2 === 0) { s.hp = Math.min(s.maxHp, s.hp + 16); events.push({ key: 'logHeal' }); }
      b.round++;
    }
    b.log = events; return { ok: true, events, damage, result: b.result };
  }
  function leaveBattle(s) {
    if (!s.battle?.result) return false;
    if (s.battle.result === 'lost') { s.defeated = false; s.zone = 'village'; s.hp = s.maxHp; s.mp = s.maxMp; s.x = 43; s.y = 77; s.potions = Math.max(s.potions, 2); }
    s.battle = null; return true;
  }
  function finish(s, ending) { if (s.phase !== 6 || s.battle || !['keep', 'free'].includes(ending)) return false; s.ending = ending; s.phase = 7; return true; }
  function restore(raw) {
    try {
      const s = typeof raw === 'string' ? JSON.parse(raw) : raw;
      if (!s || s.version !== 1) return null;
      const validInt = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
      if (!validInt(s.phase, 0, 7) || !validInt(s.level, 1, 4) || s.maxHp !== 140 + (s.level - 1) * 30 || s.maxMp !== 48 + (s.level - 1) * 12) return null;
      if (!validInt(s.hp, 0, s.maxHp) || !validInt(s.mp, 0, s.maxMp) || !validInt(s.xp, 0, 10000) || !validInt(s.potions, 0, 100) || !validInt(s.steps, 0, 1e9)) return null;
      if (!['village', 'forest', 'altar'].includes(s.zone) || !Number.isFinite(s.x) || !Number.isFinite(s.y) || s.x < 3 || s.x > 97 || s.y < 48 || s.y > 92) return null;
      if (!Array.isArray(s.herbs) || new Set(s.herbs).size !== s.herbs.length || s.herbs.some(h => ![0, 1, 2].includes(h))) return null;
      if (!Array.isArray(s.victories) || s.victories.some(v => !enemies[v]) || new Set(s.victories).size !== s.victories.length) return null;
      if (!Array.isArray(s.puzzle) || s.puzzle.length > 3 || s.puzzle.some((v, i) => v !== ['water', 'wood', 'fire'][i])) return null;
      if (['companion', 'chest', 'sword', 'runeSolved', 'started', 'defeated'].some(k => typeof s[k] !== 'boolean')) return null;
      if (s.phase >= 1 && !s.companion || s.phase >= 2 && s.herbs.length !== 3 || s.phase >= 4 && !s.runeSolved || s.phase >= 5 && !s.sword) return null;
      if (s.zone === 'forest' && s.phase < 2 || s.zone === 'altar' && s.phase < 5) return null;
      if (s.ending !== null && !['keep', 'free'].includes(s.ending) || s.phase === 7 && !s.ending || s.phase !== 7 && s.ending !== null) return null;
      if (s.battle) {
        const b = s.battle;
        if (!enemies[b.type] || b.maxHp !== enemies[b.type].hp || !validInt(b.hp, 0, b.maxHp) || !validInt(b.round, 1, 10000) || !validInt(b.focus, 0, 3) || !Array.isArray(b.log) || b.log.length > 8 || ![null, 'won', 'lost'].includes(b.result)) return null;
        if (b.result === 'won' && b.hp !== 0 || b.result === 'lost' && s.hp !== 0 || b.result === null && (b.hp === 0 || s.hp === 0)) return null;
        b.log = b.log.filter(e => e && typeof e.key === 'string' && /^log[A-Za-z]+$/.test(e.key)).map(e => ({key: e.key, values: {n: Number(e.values?.n) || 0}}));
      }
      return JSON.parse(JSON.stringify(s));
    } catch { return null; }
  }
  const api = { create, begin, recruit, herb, chest, travel, rest, cultivate, rune, startBattle, intent, potion, act, leaveBattle, finish, restore, costs, enemies };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.CloudVow = api;
})(typeof globalThis !== 'undefined' ? globalThis : window);
