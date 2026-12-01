'use strict';
const E = require('./engine.js');

// This player uses only normal controls and legal reward / forge / building actions.
// It does not grant damage, health, essence, kills, waves, or victory.
function pilot(s) {
  let target = null, priority = -Infinity;
  for (const e of s.enemies) {
    const nearWall = e.y + e.speed * 5;
    const score = nearWall + (e.kind === 'boss' ? -15 : 25);
    if (score > priority) { target = e; priority = score; }
  }
  if (!target) return { aimX: s.hero.x, aimY: 20, moveX: Math.sin(s.tick / 180) * .4 };
  const travel = Math.max(0, (s.hero.y - target.y) / 435);
  let aimX = target.x, aimY = target.y + target.speed * travel;
  if (target.kind === 'boss' && !target.freeze) {
    const c = E.chapter(s); aimX = 300 + Math.sin((target.age + travel * 120) / (c === 1 ? 170 : 290)) * (c === 1 ? 176 : 94);
  }
  let moveX = Math.max(-1, Math.min(1, (target.x - s.hero.x) / 110));
  const dangerous = s.bolts.find(b => b.y > 330 && Math.abs(b.x + b.vx * .5 - s.hero.x) < 22);
  if (dangerous) moveX = s.hero.x < dangerous.x ? -1 : 1;
  return { aimX, aimY, moveX, fire: true, pulse: s.enemies.length > 4 || target.kind === 'boss' };
}
function decide(s) {
  if (s.phase === 'reward') {
    const best = s.castle < s.maxCastle * .47 ? 2 : s.offers.findIndex(o => o.kind === 'orb' && ['mist', 'ember', 'frost', 'spark', 'thorn', 'bloom'].includes(o.type));
    E.chooseReward(s, best >= 0 ? best : 0);
  } else if (s.phase === 'base') {
    E.chooseBase(s, s.castle < s.maxCastle * .62 ? 'garden' : s.base.workshop === 0 ? 'workshop' : 'tower');
  } else if (s.phase === 'forge') {
    // Prefer the reliable freeze / blast combination, then the piercing lightning pair.
    for (const index of [0, 5, 3, 2, 1, 4]) E.fuse(s, index);
    while (s.equipped.length > 3) E.equip(s, s.equipped[s.equipped.length - 1]);
    const desired = s.inventory.slice().sort((a, b) => (b.mass + (['mist', 'voltaic', 'briar'].includes(b.type) ? 8 : 0)) - (a.mass + (['mist', 'voltaic', 'briar'].includes(a.type) ? 8 : 0))).slice(0, 3).map(o => o.type);
    for (const type of [...s.equipped]) if (!desired.includes(type) && s.equipped.length > 1) E.equip(s, type);
    for (const type of desired) if (!s.equipped.includes(type)) E.equip(s, type);
    E.startWave(s);
  }
}
function simulate(seed, { capture = false, maxTicks = 450000, onWave } = {}) {
  const s = E.createGame(seed), checkpoints = {}, waves = [];
  E.startWave(s);
  let count = 0;
  while (!['victory', 'defeat'].includes(s.phase) && count < maxTicks) {
    if (s.phase === 'battle') {
      E.step(s, pilot(s)); count++;
      if (capture && s.wave === 3 && s.waveTick === 2500) checkpoints.battle = E.serialize(s);
    } else {
      if (capture && !checkpoints[s.phase]) checkpoints[s.phase] = E.serialize(s);
      if (s.phase === 'reward') {
        const record = { wave: s.wave, seconds: +(s.waveTick / 120).toFixed(1), hp: +s.castle.toFixed(1), kills: s.stats.kills, essence: E.totalEssence(s) };
        waves.push(record); if (onWave) onWave(record);
      }
      decide(s);
    }
  }
  if (capture) checkpoints[s.phase] = E.serialize(s);
  return { state: s, checkpoints, waves, count, seconds: +(s.tick / 120).toFixed(1) };
}
module.exports = { pilot, decide, simulate };
if (require.main === module) {
  const seeds = process.argv.slice(2).map(Number);
  for (const seed of seeds.length ? seeds : [726031]) {
    const run = simulate(seed, { onWave: record => console.log(JSON.stringify(record)) });
    console.log(JSON.stringify({ seed, phase: run.state.phase, seconds: run.seconds, wall: run.state.castle, stats: run.state.stats, inventory: run.state.inventory }));
  }
}
