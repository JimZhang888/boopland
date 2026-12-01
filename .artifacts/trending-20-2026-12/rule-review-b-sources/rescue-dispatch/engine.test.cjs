'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const E = require('./engine.js');
function act(s, a) { const r = E.apply(s, a); assert.equal(r.ok, true, `${a.type}: ${r.reason}`); return r.state; }
function start(seed = 91) { return act(E.createGame(seed), { type: 'start' }); }
function ticks(s, n) { for (let i = 0; i < n; i++) s = act(s, { type: 'advance' }); return s; }
function subsets(ids) {
  const list = [];
  for (let n = 1; n < 1 << ids.length; n++) list.push(ids.filter((_, i) => n & 1 << i));
  return list;
}
// Independent policy: only public actions, no state writes or victory shortcuts.
function manage(s) {
  for (const hero of E.HEROES.slice(3)) {
    if (s.day >= hero.unlock && !s.heroes.find(h => h.id === hero.id).hired && s.funds >= hero.cost) s = act(s, { type: 'recruit', hero: hero.id });
  }
  for (const [upgrade, cost] of [['bikes', 10], ['beds', 8]]) {
    if (!s.upgrades[upgrade] && s.funds >= cost) s = act(s, { type: 'upgrade', upgrade });
  }
  const plan = [['aya', 'care'], ['basil', 'repair'], ['cleo', 'reach'], ['aya', 'care'], ['basil', 'repair'], ['cleo', 'reach'], ['dara', 'care'], ['dara', 'repair'], ['emi', 'reach'], ['finn', 'care']];
  const used = {};
  for (const [hero, skill] of plan) {
    const key = `${hero}/${skill}`, target = used[key] = (used[key] || 0) + 1;
    const h = s.heroes.find(h => h.id === hero);
    if (h.hired && !h.busy && h.training[E.SKILLS.indexOf(skill)] < target && s.funds >= E.trainingCost(h) + (s.day < 4 ? 12 : 0)) s = act(s, { type: 'train', hero, skill });
  }
  return s;
}
function autoCampaign(seed, checkpoint = false, stopAtDay = 0) {
  let s = start(seed), moves = 0;
  while (['playing', 'night'].includes(s.phase) && moves++ < 1000) {
    if (s.day === stopAtDay) return s;
    s = manage(s);
    if (s.phase === 'night') { s = act(s, { type: 'nextDay' }); continue; }
    for (;;) {
      const candidates = [];
      const teams = subsets(s.heroes.filter(h => h.hired && !h.busy).map(h => h.id));
      for (const t of s.tasks.filter(t => t.status === 'waiting')) {
        for (const team of teams) {
          const p = E.preview(s, t.id, team);
          if (p.ok && p.chance === 100) candidates.push({ task: t.id, team, score: t.due * 1000 + team.length * 100 + p.effort * 2 + team.reduce((n, id) => n + s.heroes.find(h => h.id === id).fatigue, 0) });
        }
      }
      candidates.sort((a, b) => a.score - b.score);
      if (!candidates.length) break;
      s = act(s, { type: 'dispatch', ...candidates[0] });
    }
    s = act(s, { type: 'advance' });
    assert.equal(E.validate(s), true, `valid day ${s.day}, tick ${s.tick}`);
    if (checkpoint) { const saved = E.restore(E.serialize(s)); assert.deepEqual(saved, s); s = saved; }
  }
  return s;
}
test('dispatch locks each volunteer until return, and duplicate team entries are rejected', () => {
  let s = start();
  assert.equal(E.preview(s, 'd1-0', ['aya', 'aya']).reason, 'invalid');
  s = act(s, { type: 'dispatch', task: 'd1-0', team: ['aya'] });
  assert.equal(E.apply(s, { type: 'dispatch', task: 'd1-1', team: ['aya'] }).reason, 'busy');
  assert.equal(E.apply(s, { type: 'train', hero: 'aya', skill: 'care' }).reason, 'busy');
  s = ticks(s, 3);
  assert.equal(s.tasks[0].status, 'success');
  assert.equal(s.heroes[0].busy, 'd1-0');
  s = ticks(s, 1);
  assert.equal(s.heroes[0].busy, null);
});
test('finish deadline is inclusive; unopened and late calls reject without mutations', () => {
  let s = start();
  assert.equal(E.preview(s, 'd1-2', ['cleo']).reason, 'notOpen');
  assert.deepEqual(E.preview(s, 'd1-2', ['cleo']).totals, [1, 1, 4]);
  assert.equal(E.preview(s, 'd1-2', ['cleo']).finishAt, 3);
  s = ticks(s, 3);
  assert.equal(E.preview(s, 'd1-0', ['aya']).finishAt, 6);
  assert.equal(E.preview(s, 'd1-0', ['aya']).ok, true);
  s = ticks(s, 1);
  const before = JSON.stringify(s);
  assert.equal(E.apply(s, { type: 'dispatch', task: 'd1-0', team: ['aya'] }).reason, 'tooLate');
  assert.equal(JSON.stringify(s), before);
  s = ticks(s, 3);
  assert.equal(s.tasks[0].status, 'missed');
  assert.equal(s.trust, 56);
});
test('visible skill ratios and specialities determine success chance', () => {
  const s = start();
  assert.equal(E.preview(s, 'd1-0', ['aya']).chance, 100);
  assert.equal(E.preview(s, 'd1-0', ['basil']).chance, 0);
  assert.equal(E.preview(s, 'd1-0', ['cleo']).chance, 6);
  const p = E.preview(s, 'd1-1', ['aya', 'basil']);
  assert.deepEqual(p.totals, [5, 5, 2]);
  assert.deepEqual(p.traits, ['medic', 'tools']);
  let bad = act(s, { type: 'dispatch', task: 'd1-0', team: ['basil'] });
  bad = ticks(bad, 3);
  assert.equal(bad.tasks[0].status, 'failed');
  assert.equal(bad.funds, 8);
  assert.equal(bad.trust, 55);
});
test('missions finish by arrival time, including simultaneous outcomes in task order', () => {
  let s = start();
  s = act(s, { type: 'dispatch', task: 'd1-1', team: ['basil'] });
  s = act(s, { type: 'dispatch', task: 'd1-0', team: ['aya'] });
  s = ticks(s, 1);
  s = act(s, { type: 'dispatch', task: 'd1-2', team: ['cleo'] });
  s = ticks(s, 2);
  assert.equal(s.tasks[1].status, 'active');
  assert.deepEqual(s.log.filter(l => l.key === 'missionSuccess').map(l => l.values.kind), [s.tasks[0].kind, s.tasks[2].kind]);
  s = ticks(s, 1);
  assert.equal(s.tasks[1].status, 'success');
});
test('fatigue is charged once, no recovery during travel, beds improve idle recovery', () => {
  let s = start();
  s = act(s, { type: 'dispatch', task: 'd1-0', team: ['aya'] });
  assert.equal(s.heroes[0].fatigue, 4);
  s = ticks(s, 4);
  assert.equal(s.heroes[0].fatigue, 4);
  s = ticks(s, 1);
  assert.equal(s.heroes[0].fatigue, 3);
  s = act(s, { type: 'upgrade', upgrade: 'beds' });
  s = ticks(s, 1);
  assert.equal(s.heroes[0].fatigue, 1);
  assert.deepEqual(E.heroStats({ id: 'aya', training: [0, 0, 0], fatigue: 6 }), [3, 0, 0]);
  assert.deepEqual(E.heroStats({ id: 'aya', training: [0, 0, 0], fatigue: 9 }), [2, 0, 0]);
});
test('exhausted volunteers cannot leave; idle recovery removes skill penalties', () => {
  let s = start();
  s = act(s, { type: 'dispatch', task: 'd1-0', team: ['aya'] });
  s = ticks(s, 4);
  s = act(s, { type: 'dispatch', task: 'd1-3', team: ['aya'] });
  s = ticks(s, 6);
  assert.equal(s.heroes[0].fatigue, 9);
  assert.equal(E.preview(s, 'd1-5', ['aya']).reason, 'tired');
  assert.deepEqual(E.heroStats(s.heroes[0]), [2, 0, 0]);
  s = ticks(s, 4);
  assert.equal(s.heroes[0].fatigue, 5);
  assert.deepEqual(E.heroStats(s.heroes[0]), [4, 0, 1]);
});
test('recruiting, funds, training caps and one-time upgrades have consequences', () => {
  let s = start();
  assert.equal(E.apply(s, { type: 'recruit', hero: 'dara' }).reason, 'locked');
  s = act(s, { type: 'train', hero: 'aya', skill: 'care' });
  assert.equal(s.funds, 3);
  assert.deepEqual(E.heroStats(s.heroes[0]), [5, 0, 1]);
  assert.equal(E.apply(s, { type: 'upgrade', upgrade: 'beds' }).reason, 'funds');
  const complete = autoCampaign(44);
  assert.ok(complete.heroes.every(h => h.hired));
  assert.equal(E.apply(complete, { type: 'recruit', hero: 'dara' }).reason, 'notPlaying');
});
test('training respects per-skill and lifetime caps, upgrades and recruitment are one-time', () => {
  let s = autoCampaign(42, false, 6);
  assert.equal(E.apply(s, { type: 'train', hero: 'aya', skill: 'care' }).reason, 'maxTraining');
  assert.equal(E.apply(s, { type: 'recruit', hero: 'dara' }).reason, 'unavailable');
  assert.equal(E.apply(s, { type: 'upgrade', upgrade: 'bikes' }).reason, 'unavailable');
  s = act(s, { type: 'train', hero: 'aya', skill: 'repair' });
  s = act(s, { type: 'train', hero: 'aya', skill: 'reach' });
  assert.equal(E.apply(s, { type: 'train', hero: 'aya', skill: 'reach' }).reason, 'maxTraining');
});
test('commands are immutable and idempotent across reloads; stale UI clicks reject', () => {
  const first = start(), original = JSON.stringify(first);
  const a = { type: 'dispatch', task: 'd1-0', team: ['aya'], token: 'dispatch-1', revision: first.revision };
  const s = act(first, a);
  assert.equal(JSON.stringify(first), original);
  const loaded = E.restore(E.serialize(s));
  assert.equal(E.apply(loaded, a).reason, 'duplicate');
  assert.equal(E.apply(s, { type: 'advance', revision: first.revision }).reason, 'stale');
  assert.equal(E.apply(s, { type: 'dispatch', task: 'd1-0', team: ['cleo'] }).reason, 'unavailable');
});
test('save round trip, structural corruption, malformed data and independent restart', () => {
  const s = ticks(start(88), 2), raw = E.serialize(s);
  assert.deepEqual(E.restore(raw), s);
  for (const broken of [null, '', '{}', 'not json', raw.slice(1), raw.replace('waiting', 'victory'), JSON.stringify({ version: 999 })]) assert.equal(E.restore(broken), null);
  for (const field of ['day', 'trust', 'tick']) {
    const damaged = structuredClone(s); damaged[field] = 999;
    assert.equal(E.validate(damaged), false);
    assert.throws(() => E.serialize(damaged));
  }
  const damaged = structuredClone(s); damaged.heroes[0].busy = 'd1-2';
  assert.equal(E.validate(damaged), false);
  const terminal = structuredClone(s); terminal.phase = 'won';
  assert.equal(E.validate(terminal), false);
  const impossible = structuredClone(s); impossible.phase = 'lost';
  assert.equal(E.validate(impossible), false);
  const fresh = E.createGame(88);
  assert.equal(fresh.phase, 'ready'); assert.equal(fresh.day, 1); assert.equal(fresh.tick, 0);
  assert.equal(fresh.trust, 60); assert.equal(fresh.history.length, 0); assert.equal(fresh.heroes[0].fatigue, 0);
  assert.notDeepEqual(fresh, s);
});
test('overnight recovery and supplies apply exactly once; extra next-day submissions reject', () => {
  let s = autoCampaign(7, false, 2);
  assert.equal(s.tick, 0); assert.equal(s.history.length, 1);
  assert.ok(s.heroes.every(h => h.fatigue === 0));
  assert.equal(E.apply(s, { type: 'nextDay' }).reason, 'notPlaying');
  const funds = s.funds;
  s = act(s, { type: 'advance' });
  assert.equal(s.funds, funds);
});
test('seeded risky results are preserved exactly through saving and repeated simulations', () => {
  function risky(seed, save) {
    let s = start(seed);
    s = act(s, { type: 'dispatch', task: 'd1-0', team: ['cleo'] });
    s = ticks(s, 2);
    if (save) s = E.restore(E.serialize(s));
    return ticks(s, 1);
  }
  const outcomes = new Set();
  for (let seed = 1; seed <= 100; seed++) {
    const s = risky(seed, true);
    assert.deepEqual(s, risky(seed, false));
    outcomes.add(s.tasks[0].status);
  }
  assert.deepEqual([...outcomes].sort(), ['failed', 'success']);
});
test('neglect reaches a real loss and terminal states reject further commands', () => {
  let s = start();
  for (let i = 0; i < 200 && s.phase !== 'lost'; i++) s = act(s, { type: s.phase === 'night' ? 'nextDay' : 'advance' });
  assert.equal(s.phase, 'lost'); assert.equal(s.trust, 0);
  assert.equal(E.apply(s, { type: 'advance' }).ok, false);
});
test('final cooperation needs all three preparations and at least three volunteers', () => {
  let s = start(1);
  // Use the same independent management/dispatch policy, recording the final day.
  while (s.day < 8) {
    s = manage(s);
    if (s.phase === 'night') { s = act(s, { type: 'nextDay' }); continue; }
    for (const t of s.tasks) {
      const choices = subsets(s.heroes.filter(h => h.hired && !h.busy).map(h => h.id)).map(team => ({ team, p: E.preview(s, t.id, team) })).filter(x => x.p.ok && x.p.chance === 100).sort((a, b) => a.team.length - b.team.length);
      if (choices.length) s = act(s, { type: 'dispatch', task: t.id, team: choices[0].team });
    }
    s = act(s, { type: 'advance' });
  }
  s = ticks(s, 10);
  assert.equal(E.preview(s, 'd8-5', ['aya']).reason, 'minTeam');
  assert.equal(E.preview(s, 'd8-5', ['aya', 'basil', 'cleo']).reason, 'dependencies');
  s = ticks(s, 8); assert.equal(s.phase, 'lost');
});
test('32 seeded eight-day campaigns win using only legal actions; checkpointed play matches', () => {
  for (let seed = 1; seed <= 32; seed++) {
    const s = autoCampaign(seed);
    assert.equal(s.phase, 'won', `seed ${seed}: ${JSON.stringify(s.history)}`);
    assert.equal(s.day, 8); assert.equal(s.history.length, 8);
    assert.equal(s.tasks[5].status, 'success');
    assert.ok(s.history.reduce((n, d) => n + d.successes, 0) >= 40);
  }
  assert.deepEqual(autoCampaign(20261201, true), autoCampaign(20261201));
});
module.exports = { autoCampaign };
