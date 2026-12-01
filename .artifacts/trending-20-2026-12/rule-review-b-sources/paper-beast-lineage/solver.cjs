'use strict';
// Independent legal-action policy for campaign verification; never edits game state.
const E = require('./engine.js');
function turn(s) {
  let actions = 0;
  for (const actor of s.battle.units.filter(u => u.team === 'ally')) {
    let guard = 0;
    while (s.phase === 'battle' && actor.hp > 0 && actor.ap > 0 && guard++ < 8) {
      let best = null;
      const enemies = s.battle.units.filter(u => u.team === 'enemy' && u.hp > 0);
      for (const k of actor.skills) {
        const sk = E.SKILLS[k];
        for (const target of s.battle.units.filter(u => u.hp > 0)) {
          if (E.canUse(s, actor.id, k, target.x, target.y)) continue;
          let value = 0;
          if (sk.type === 'hit') {
            value = enemies.filter(u => E.dist(u, target) <= (sk.area || 0)).reduce((n, u) => n + Math.min(u.hp, actor.attack + sk.power) + (u.hp <= actor.attack + sk.power ? 4 : 0), 0) / sk.cost;
            if (sk.stun) value += 2;
          }
          if (sk.type === 'heal') value = Math.min(target.maxHp - target.hp, sk.power + actor.heal) / sk.cost * (target.hp < 12 ? 1.15 : 0.45);
          if (value > 0 && (!best || value > best.value)) best = { type: 'skill', k, x: target.x, y: target.y, value };
        }
      }
      if (!best || best.value < 3) {
        const oldDist = Math.min(...enemies.map(u => E.dist(actor, u)));
        let place = null;
        for (let y = 0; y < E.H; y++) for (let x = 0; x < E.W; x++) {
          const route = E.pathTo(s.battle, actor, x, y, actor.speed);
          if (!route || !route.cost) continue;
          const d = Math.min(...enemies.map(u => E.dist({ x, y }, u)));
          const danger = s.battle.intents.filter(i => i.tiles.some(t => t.x === x && t.y === y)).length;
          const score = oldDist - d - danger * 0.45 - (s.battle.map[y][x] === 'i' ? 0.6 : 0);
          if (score > 0 && (!place || score > place.value)) place = { type: 'move', x, y, value: score };
        }
        if (place && (!best || place.value + 2 > best.value)) best = place;
      }
      if (!best) break;
      const r = best.type === 'move' ? E.move(s, actor.id, best.x, best.y) : E.useSkill(s, actor.id, best.k, best.x, best.y);
      if (!r.ok) throw Error('Solver chose an illegal action: ' + JSON.stringify(best) + ' ' + r.error);
      actions++;
    }
  }
  if (s.phase === 'battle') E.endTurn(s);
  return actions;
}
function advance(s) {
  if (s.phase === 'camp') return E.startBattle(s);
  if (s.phase === 'breed') return E.breed(s, s.generation % 3 + 1);
  if (s.phase === 'reward') {
    let best = null;
    for (const id of s.roster) for (const k of s.rewards) {
      const b = E.beastById(s, id), sk = E.SKILLS[k]; if (b.skills.includes(k)) continue;
      const score = (sk.type === 'hit' ? 10 + sk.range - sk.cost : sk.type === 'heal' ? 7 : 2) - b.skills.length;
      if (!best || score > best.score) best = { id, k, score };
    }
    return E.chooseReward(s, best.id, best.k);
  }
  if (s.phase === 'battle') return turn(s);
}
function campaign(seed, restoreEveryStep = false) {
  let s = E.newGame(seed), steps = 0, actions = 0;
  while (!['victory', 'defeat'].includes(s.phase) && steps++ < 500) {
    const result = advance(s); if (typeof result === 'number') actions += result;
    if (restoreEveryStep) { const restored = E.restore(E.serialize(s)); if (!restored) throw Error('Restore failed at ' + s.phase + ' ' + s.cleared); s = restored; }
  }
  return { state: s, steps, actions };
}
module.exports = { turn, advance, campaign };
if (require.main === module) {
  for (const seed of [1, 17, 20261201, 42]) {
    const { state: s, steps, actions } = campaign(seed, true);
    console.log(JSON.stringify({ seed, phase: s.phase, cleared: s.cleared, steps, actions, rounds: s.history.map(h => h.rounds) }));
  }
}
