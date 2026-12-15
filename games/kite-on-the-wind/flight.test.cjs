// Run with: node flight.test.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const flight = vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'flight.js'), 'utf8') + '; KiteFlight');

function pilot(s) {
  const gap = flight.courses[s.section].height - s.altitude;
  const correction = Math.max(-.24, Math.min(.26, gap * .036 - s.speed * .023));
  const desired = .5 + correction - (Math.abs(flight.wind(s.section, s.legTime)) - .43) * .22;
  if (s.tension < desired - .02) return 1;
  if (s.tension > desired + .02) return -1;
  return 0;
}

function simulate(s, control, stop = s => Boolean(s.outcome)) {
  for (let step = 0; step < 60 * 60; step++) {
    flight.advance(s, control(s));
    if (stop(s)) return;
    assert.equal(s.outcome, null, 'flight ended before the expected checkpoint');
  }
  assert.fail('expected checkpoint was not reached within one simulated minute');
}

for (const section of [null, 0, 1, 2]) {
  const first = flight.launch(section);
  simulate(first, pilot);
  assert.equal(first.outcome, 'finish');
  assert.equal(first.passed, section === null ? 3 : 1);
  const repeat = flight.launch(section);
  simulate(repeat, pilot);
  assert.deepEqual(first, repeat);
}

for (const [action, ending] of [[1, 'snap'], [-1, 'ground']]) {
  const lost = flight.launch();
  simulate(lost, () => action);
  assert.equal(lost.outcome, ending);
  const frozen = JSON.stringify(lost);
  flight.advance(lost, -action);
  assert.equal(JSON.stringify(lost), frozen, 'settled flights must stay settled');

  const rescued = flight.launch();
  simulate(rescued, () => action, s => action === 1 ? s.strain >= 1.2 : s.tension < .16);
  assert.equal(rescued.outcome, null);
  simulate(rescued, pilot);
  assert.equal(rescued.outcome, 'finish');
  assert.equal(rescued.passed, 3);
  console.log(ending, lost.elapsed.toFixed(2) + ' s', 'recovery passed');
}

const missed = flight.launch();
simulate(missed, () => 0, s => s.notice === 'missed');
assert.deepEqual([missed.passed, missed.section, missed.legTime], [0, 0, 0]);
simulate(missed, pilot);
assert.equal(missed.outcome, 'finish');
assert(flight.wind(2, 0) > 0 && flight.wind(2, 5) < 0);
assert(flight.wind(1, 3) - flight.wind(1, 0) > .5);
console.log('Full route, all practices, repeatability, recoveries and missed gate passed.');

// New routes, including pressure-dependent tricks, with at most five
// corrections per second. No direct changes to altitude, speed or tension.
function coursePilot(s, gold) {
  const g = s.leg;
  const remain = flight.remaining(s);
  const need = s.trick ? '' : g.need;
  const sign = need === 'rise' ? 1 : need === 'dive' ? -1 : 0;
  const bias = Math.max(0, Math.min(1, (3.75 - remain) / 1.15));
  const air = flight.wind(g.pattern, s.legTime + .45);
  const model = flight.rigs[s.rig];
  const gust = ((Math.abs(air) - .43) * 9 + Math.min(0, air) * 2.6) * model.gust;
  const error = (gold && g.fork || g.height) - s.altitude - sign * model.kick * .55;
  const desired = .5 + Math.max(-.22, Math.min(.29, (error - s.speed * .62) * .046 - gust / 24));
  const aim = need ? desired * (1 - bias) + (.5 + sign * .14) * bias : desired;
  const action = s.tension < aim - .028 ? 1 : s.tension > aim + .028 ? -1 : 0;
  if (remain <= 2.60001 && flight.ready(s)) flight.stunt(s);
  return action;
}
function fly(s, gold = false, count = 6) {
  let input = 0;
  for (let i = 0; i < count * 900 && !s.outcome && s.passed < count; i++) {
    if (!(i % 12)) input = coursePilot(s, gold);
    flight.advance(s, input);
    assert.equal(s.misses, 0, 'miss at route ' + s.level + ', leg ' + s.section);
  }
  return s;
}
for (const [id, legs] of flight.routes.entries()) {
  for (let rig = 0; rig < flight.rigs.length; rig++) {
    for (const gold of [false, true]) {
      const s = fly(flight.launch(null, id + 1, rig), gold);
      assert.equal(s.outcome, 'finish');
      assert.equal(s.chain, legs.length);
      assert.equal(s.gold, gold ? legs.filter(g => g.fork).length : 0);
      const frozen = JSON.stringify(s);
      flight.stunt(s);
      flight.advance(s, 1);
      assert.equal(JSON.stringify(s), frozen);
    }
    for (const leg of legs.keys()) {
      const s = fly(flight.launch(leg, id + 1, rig));
      assert.equal(s.outcome, 'finish');
      assert.equal(s.passed, 1);
      assert.equal(flight.next(s), null);
    }
  }
}
const tricks = flight.launch(null, 7);
flight.stunt(tricks);
assert.equal(tricks.notice, 'early');
simulate(tricks, () => 0, s => s.misses === 1);
assert.equal(tricks.notice, 'noTrick');
assert.equal(tricks.altitude, tricks.leg.launch);
const infinite = fly(flight.launch(null, -1, 0, 91), false, 20);
assert.equal(infinite.passed, 20);
assert.deepEqual(infinite, fly(flight.launch(null, -1, 0, 91), false, 20));
assert.notDeepEqual(infinite.leg, flight.launch(null, -1, 0, 11).leg);
console.log('All challenge routes, four rigs, gold forks, single legs, required tricks and seeded endless passed.');
