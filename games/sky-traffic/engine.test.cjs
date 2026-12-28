'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const E = require('./engine.js');
const locales = require('./locales.js');

function scenario(count = 1) {
  const s = E.newCampaign(42); s.paused = false; s.planes = s.planes.slice(0, count);
  s.released = count; s.serial = count; s.wind = { x: 0, y: 0 };
  return s;
}
function runUntil(s, predicate, seconds = 600) {
  for (let n = 0; n < seconds * 10 && !predicate(s) && s.status === 'playing'; ++n) E.step(s, .1);
  return s;
}

// This controller uses the public player commands, observes real aircraft and
// waits for actual landings/handoffs. It neither alters the roster nor awards wins.
function flyCampaign(seed, saveDuringFlight = false) {
  let s = E.newCampaign(seed), saves = 0, commands = 0, steps = 0;
  s.paused = false;
  while (s.status !== 'won' && s.status !== 'lost' && steps++ < 18000) {
    if (s.status === 'shiftComplete') { assert.equal(E.advance(s), true); s.paused = false; }
    const committed = s.planes.some(p => p.phase === 'landing' || p.phase === 'takeoff' || p.phase === 'airborne' && !p.holding);
    if (!committed) {
      // Clear the approach-side holding circles before crossing from the other side.
      const sign = E.SHIFTS[s.shift].dir === 1 ? 1 : -1;
      const arrival = s.planes.filter(p => p.kind === 'arrival').sort((a, b) => sign * (a.hold - b.hold) || a.fuel - b.fuel)[0];
      if (arrival) { assert.ok(E.assignLanding(s, arrival.id, s.runways[arrival.hold % s.runways.length].id)); commands++; }
      else { const departure = s.planes.find(p => p.phase === 'queued'); if (departure && E.takeoff(s, departure.id)) commands++; }
    }
    E.step(s, .5);
    if (saveDuringFlight && steps % 137 === 0 && s.status === 'playing') {
      const snapshot = E.serialize(s), loaded = E.deserialize(snapshot);
      assert.ok(loaded, 'valid in-flight save must restore');
      assert.equal(loaded.paused, true); loaded.paused = false;
      assert.equal(E.serialize(loaded), snapshot); s = loaded; saves++;
    }
  }
  assert.equal(s.status, 'won', `seed ${seed}, shift ${s.shift + 1}: ${JSON.stringify(s.incident)}`);
  assert.equal(s.results.length, 6);
  assert.deepEqual(s.results.map(r => r.handled), [8, 10, 12, 14, 16, 18]);
  assert.equal(s.results.reduce((n, r) => n + r.handled, 0), 78);
  assert.ok(commands >= 78); assert.ok(steps > 1000);
  assert.ok(s.totalTime > 1200, 'campaign contains substantial live flight decisions');
  assert.ok(E.deserialize(E.serialize(s)), 'finished campaign saves');
  return { s, commands, saves };
}

test('swept relative collision catches tunnelling, parallel motion and stationary endpoints', () => {
  assert.equal(E.sweptDistance({ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 50, y: -50 }, { x: 50, y: 50 }), 0);
  assert.equal(E.sweptDistance({ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 0, y: 20 }, { x: 100, y: 20 }), 20);
  assert.equal(E.segmentDistance({ x: 3, y: 4 }, { x: 3, y: 4 }, { x: 0, y: 0 }), 5);
  assert.equal(E.segmentDistance({ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 50, y: 0 }), 0);
});
test('large frame updates still detect intersecting aircraft', () => {
  const s = scenario(2), [a, b] = s.planes;
  Object.assign(a, { x: 260, y: 300, heading: 0, speed: 38, speedMode: 2, holding: false, route: [{ x: 700, y: 300 }] });
  Object.assign(b, { x: 340, y: 300, heading: Math.PI, speed: 38, speedMode: 2, holding: false, route: [{ x: 80, y: 300 }] });
  E.step(s, 3);
  assert.equal(s.status, 'lost'); assert.equal(s.incident.reason, 'collision');
  assert.ok(s.time < 1.2, 'collision must be detected before planes pass');
});
test('a long frame cannot skip across a restricted zone', () => {
  const s = scenario(), p = s.planes[0];
  s.zones = [{ x: 310, y: 300, r: 12 }];
  Object.assign(p, { x: 250, y: 300, heading: 0, speed: 38, speedMode: 2, route: [{ x: 700, y: 300 }], holding: false });
  E.step(s, 5); assert.equal(s.status, 'lost'); assert.equal(s.incident.reason, 'zone');
});
test('turning and acceleration obey aircraft limits, including wrapped angles', () => {
  for (const type of ['swift', 'heron']) {
    const s = scenario(), p = s.planes[0];
    Object.assign(p, { x: 300, y: 180, type, heading: 0, speed: E.TYPES[type].min, speedMode: 2, route: [{ x: 300, y: 600 }], holding: false });
    const oldSpeed = p.speed; E.step(s, .2);
    assert.ok(Math.abs(p.heading) <= E.TYPES[type].turn * .2 + 1e-8);
    assert.ok(p.speed - oldSpeed <= E.TYPES[type].accel * .2 + 1e-8);
    p.heading = Math.PI - .01; E.setRoute(s, p.id, [{ x: 100, y: p.y - 1 }]);
    const h = p.heading; E.step(s, .1);
    assert.ok(Math.abs(E.angle(p.heading - h)) <= E.TYPES[type].turn * .1 + 1e-8);
  }
});
test('waypoints are consumed in order, including several inside one sweep', () => {
  const s = scenario(), p = s.planes[0];
  Object.assign(p, { x: 100, y: 300, heading: 0, speed: 21 });
  assert.ok(E.setRoute(s, p.id, [{ x: 101, y: 300 }, { x: 110, y: 300 }, { x: 125, y: 300 }, { x: 250, y: 300 }]));
  E.step(s, .1); assert.equal(p.route.length, 1); assert.equal(p.route[0].x, 250);
  runUntil(s, () => p.route.length === 0, 35); assert.equal(p.route.length, 0);
  assert.notEqual(p.phase, 'done'); assert.equal(s.handled, 0);
});
test('route editing retains previous plan, releases reservations and clamps map coordinates', () => {
  const s = scenario(), p = s.planes[0];
  E.assignLanding(s, p.id, 'A'); const previous = JSON.stringify(p.route);
  p.reserved = true; s.runways[0].owner = p.id;
  assert.ok(E.setRoute(s, p.id, [{ x: -500, y: 999 }]));
  assert.deepEqual(p.route[0], { x: 25, y: 675, role: 'manual' });
  assert.equal(JSON.stringify(p.originalRoute.slice(1)), previous);
  assert.equal(s.runways[0].owner, null); assert.equal(p.reserved, false);
  assert.equal(E.setRoute(s, p.id, [{ x: NaN, y: 200 }]), false);
});
test('runway mutex rejects a second takeoff and wake cooldown survives release', () => {
  const s = scenario(2), [a, b] = s.planes;
  for (const p of [a, b]) Object.assign(p, { kind: 'departure', phase: 'queued', runway: 'A' });
  assert.ok(E.takeoff(s, a.id)); assert.equal(E.takeoff(s, b.id), false);
  assert.equal(s.runways[0].owner, a.id);
  runUntil(s, () => a.phase === 'airborne', 10);
  assert.equal(s.runways[0].owner, null); assert.ok(s.runways[0].cooldown > 7);
  assert.equal(E.takeoff(s, b.id), false);
  E.step(s, 8.1); assert.ok(E.takeoff(s, b.id));
});
test('final approach reserves a runway and refuses conflicting departure', () => {
  const s = scenario(2), [a, b] = s.planes;
  Object.assign(a, { x: 330, y: 240, heading: 0, speed: 21, runway: 'A', route: [{ x: 340, y: 240, role: 'approach' }, { x: 520, y: 240, role: 'land' }], holding: false });
  Object.assign(b, { kind: 'departure', phase: 'queued', runway: 'A', x: 600, y: 284 });
  E.step(s, .1); assert.equal(s.runways[0].owner, a.id); assert.equal(E.takeoff(s, b.id), false);
  runUntil(s, () => !E.aircraft(s, a.id), 30);
  assert.equal(s.handled, 1); assert.ok(s.runways[0].cooldown > 0);
});
test('occupied final approach goes around without stealing its runway', () => {
  const s = scenario(2), [a, b] = s.planes;
  Object.assign(a, { x: 330, y: 240, heading: 0, speed: 21, runway: 'A', route: [{ x: 340, y: 240, role: 'approach' }], holding: false });
  Object.assign(b, { kind: 'departure', phase: 'queued', runway: 'A' }); E.takeoff(s, b.id);
  E.step(s, .1); assert.equal(a.note, 'busy'); assert.equal(s.runways[0].owner, b.id); assert.equal(a.reserved, false);
});
test('bad alignment or excessive speed causes a go-around', () => {
  for (const patch of [{ heading: Math.PI / 2, speed: 21 }, { heading: 0, speed: 38, speedMode: 2 }]) {
    const s = scenario(), p = s.planes[0];
    Object.assign(p, { x: 511, y: 240, runway: 'A', reserved: true, holding: false, route: [{ x: 520, y: 240, role: 'land' }], ...patch });
    s.runways[0].owner = p.id; E.step(s, .05);
    assert.equal(p.note, 'alignment'); assert.equal(p.phase, 'airborne'); assert.equal(s.handled, 0);
  }
});
test('a collision during runway completion is atomic and the failed save stays valid', () => {
  const s = E.newCampaign(42), [a, b] = s.planes; s.paused = false;
  Object.assign(a, { x: 664.6, y: 240, heading: 0, speed: 24, phase: 'landing', runway: 'A', reserved: true, holding: false, route: [] });
  Object.assign(b, { x: 664.6, y: 240, heading: 0, speed: 21, holding: false, route: [{ x: 800, y: 240, role: 'manual' }] });
  s.runways[0].owner = a.id; E.step(s, .1);
  assert.equal(s.status, 'lost'); assert.equal(s.incident.reason, 'collision'); assert.equal(s.handled, 0);
  assert.ok(E.deserialize(E.serialize(s)), 'failed flight is not accidentally committed or removed');
});
test('wind chooses opposite runway ends and changes ground movement', () => {
  const s = scenario(); const p = s.planes[0];
  assert.equal(E.approach(s, 'A').threshold.x, 520);
  s.shift = 3; assert.equal(E.approach(s, 'A').threshold.x, 665); s.shift = 0;
  Object.assign(p, { x: 200, y: 300, heading: 0, route: [{ x: 600, y: 300 }], holding: false, speed: 21 });
  s.wind = { x: -5, y: 0 }; E.step(s, 1); assert.ok(Math.abs(p.x - 216) < 1e-6);
});
test('pause freezes physics, fuel, spawns and runway cooldown but permits planning', () => {
  const s = E.newCampaign(9), id = s.planes[0].id;
  const before = E.serialize(s); E.step(s, 10); assert.equal(E.serialize(s), before);
  assert.ok(E.assignLanding(s, id, 'A')); assert.ok(s.planes[0].route.length);
  const planned = E.serialize(s); E.step(s, 4); assert.equal(E.serialize(s), planned);
  s.paused = false; E.step(s, 1); assert.ok(s.time > .99); assert.ok(s.planes[0].fuel < 390);
});
test('fuel and boundary failures stop time and cannot be overwritten by commands', () => {
  for (const reason of ['fuel', 'boundary']) {
    const s = scenario(), p = s.planes[0];
    if (reason === 'fuel') p.fuel = .01;
    else Object.assign(p, { x: 891, y: 300, heading: 0, speed: 38, speedMode: 2, holding: false, route: [{ x: 990, y: 300 }] });
    E.step(s, .5); assert.equal(s.status, 'lost'); assert.equal(s.incident.reason, reason);
    const snapshot = E.serialize(s); E.step(s, 5); assert.equal(E.serialize(s), snapshot);
    assert.equal(E.assignLanding(s, p.id, 'A'), false);
  }
});
test('future conflict warning catches converging routes without declaring a crash', () => {
  const s = scenario(2), [a, b] = s.planes;
  Object.assign(a, { x: 200, y: 300, heading: 0, speed: 30 });
  Object.assign(b, { x: 400, y: 300, heading: Math.PI, speed: 30 });
  const w = E.predict(s); assert.equal(w.length, 1); assert.ok(w[0].seconds > 3 && w[0].seconds < 4); assert.equal(s.status, 'playing');
});
test('seeded rosters and restart are deterministic; restarting retains completed shifts', () => {
  const a = E.newCampaign(11), b = E.newCampaign(11);
  assert.deepEqual(a, b); a.paused = false; E.step(a, 20); E.restart(a); assert.deepEqual(a, b);
  assert.equal(E.advance(a), false);
  const { s } = flyCampaign(314159); const previous = s.results.slice(0, 5);
  E.restart(s); assert.equal(s.shift, 5); assert.equal(s.status, 'playing'); assert.deepEqual(s.results, previous); assert.equal(s.handled, 0); assert.ok(E.deserialize(E.serialize(s)));
});
test('safe save round trip and damaged, oversized or incoherent records are rejected', () => {
  const s = E.newCampaign(3); assert.deepEqual(E.deserialize(E.serialize(s)), s);
  for (const input of ['', 'nope', 'null', '{}', '[]', '{"version":1}', 'x'.repeat(350001)]) assert.equal(E.deserialize(input), null);
  const mutations = [
    d => d.version++, d => d.seed = 0, d => d.shift = 9, d => d.rate = 50, d => d.time = 'forever',
    d => d.planes[0].x = 1e40, d => d.planes[0].fuel = null, d => d.planes[0].type = '__proto__',
    d => d.planes[0].route = [{ x: 2 }], d => d.planes[1].id = d.planes[0].id,
    d => d.runways[0].owner = 'ghost', d => d.planes[0].reserved = true, d => d.wind.x = 80,
    d => d.zones.push({ x: 2, y: 5, r: 3 }), d => d.results.push({}), d => d.status = 'won',
    d => d.handled = 8, d => d.planes[0].runway = 'B', d => d.planes[0].phase = 'takeoff'
  ];
  for (const mutate of mutations) { const d = JSON.parse(E.serialize(s)); mutate(d); assert.equal(E.deserialize(JSON.stringify(d)), null); }
});
test('all fourteen languages have complete, nonempty translations and consistent placeholders', () => {
  const keys = Object.keys(locales.en).sort();
  for (const [lang, dict] of Object.entries(locales)) {
    assert.deepEqual(Object.keys(dict).sort(), keys, lang);
    for (const key of keys) {
      assert.equal(typeof dict[key], 'string'); assert.ok(dict[key].trim(), `${lang}:${key}`);
      assert.deepEqual((dict[key].match(/\{\w+\}/g) || []).sort(), (locales.en[key].match(/\{\w+\}/g) || []).sort(), `${lang}:${key}`);
      if (!['zh-CN', 'zh-TW', 'ja'].includes(lang)) assert.ok(!/[\u3400-\u9fff]/.test(dict[key]), `${lang}:${key} contains untranslated Chinese`);
    }
  }
});
test('original audit fixtures reject single and double nested aircraft-type arrays', () => {
  for (const name of ['save-type-array.json', 'save-type-nested-array.json']) {
    const raw = fs.readFileSync(path.join(__dirname, 'fixtures', name), 'utf8');
    assert.equal(E.deserialize(raw), null, name);
    const valid = JSON.parse(raw); valid.planes[0].type = 'swift';
    assert.deepEqual(E.deserialize(E.serialize(valid)), valid, 'only the malformed type makes this fixture invalid');
  }
});
test('all saved text identifiers reject coercible containers and inherited names', () => {
  const active = E.newCampaign(42);
  E.assignLanding(active, active.planes[0].id, 'A');
  active.paused = false;
  runUntil(active, s => !!s.runways[0].owner, 60);
  assert.ok(active.runways[0].owner, 'fixture reaches real runway reservation');
  active.paused = true;
  const lost = E.newCampaign(42); lost.paused = false;
  runUntil(lost, s => s.status === 'lost', 430);
  assert.equal(lost.status, 'lost');
  const warning = E.newCampaign(42);
  Object.assign(warning.planes[0], { x: 200, y: 300, heading: 0, speed: 30 });
  Object.assign(warning.planes[1], { x: 400, y: 300, heading: Math.PI, speed: 30 });
  warning.warnings = E.predict(warning);
  assert.equal(warning.warnings.length, 1);
  const specs = [
    ['status', active, s => [s, 'status']],
    ['aircraft id', active, s => [s.planes[0], 'id']],
    ['aircraft kind', active, s => [s.planes[0], 'kind']],
    ['aircraft type', active, s => [s.planes[0], 'type']],
    ['aircraft phase', active, s => [s.planes[0], 'phase']],
    ['aircraft exit', active, s => [s.planes[0], 'exit']],
    ['aircraft runway', active, s => [s.planes[0], 'runway']],
    ['aircraft note', active, s => [s.planes[0], 'note']],
    ['runway id', active, s => [s.runways[0], 'id']],
    ['runway owner', active, s => [s.runways[0], 'owner']],
    ['waypoint role', active, s => [s.planes[0].route[0], 'role']],
    ['incident reason', lost, s => [s.incident, 'reason']],
    ['incident aircraft id', lost, s => [s.incident.ids, 0]],
    ['warning aircraft a', warning, s => [s.warnings[0], 'a']],
    ['warning aircraft b', warning, s => [s.warnings[0], 'b']]
  ];
  const inherited = ['__proto__', 'constructor', 'prototype', 'toString', 'valueOf', 'hasOwnProperty'];
  for (const [label, base, locate] of specs) {
    assert.ok(E.deserialize(E.serialize(base)), label + ': baseline is valid');
    const [record, key] = locate(base), id = record[key];
    assert.equal(typeof id, 'string', label);
    const bad = [[id], [[id]], [[[id]]], [], {}, { 0: id, length: 1 }, { value: id }, false, true, 0, 1,
      ...inherited, ...inherited.map(name => [[name]])];
    if (label !== 'aircraft runway') bad.push(null);
    for (const value of bad) {
      const d = JSON.parse(E.serialize(base)), [object, field] = locate(d); object[field] = value;
      assert.equal(E.deserialize(E.serialize(d)), null, `${label}: ${JSON.stringify(value)}`);
    }
  }
});
test('numeric shift and holding identifiers remain strict numbers; valid nullable and optional identifiers survive', () => {
  const s = E.newCampaign(42);
  for (const locate of [d => [d, 'shift'], d => [d, 'wave'], d => [d, 'serial'], d => [d.planes[0], 'hold'], d => [d.planes[0], 'speedMode']]) {
    const [record, key] = locate(s), value = record[key];
    for (const invalid of [String(value), [value], [[value]], null, false, {}, 'constructor', '__proto__']) {
      const d = JSON.parse(E.serialize(s)), [object, field] = locate(d); object[field] = invalid;
      assert.equal(E.deserialize(E.serialize(d)), null, `${key}: ${JSON.stringify(invalid)}`);
    }
  }
  for (const type of ['swift', 'heron']) {
    const d = JSON.parse(E.serialize(s)); d.planes[0].type = type;
    E.setRoute(d, d.planes[0].id, [{ x: 300, y: 200 }]);
    d.planes[0].route.push({ x: 400, y: 200 });
    const restored = E.deserialize(E.serialize(d));
    assert.deepEqual(restored, d);
    assert.equal(restored.planes[0].runway, null);
    assert.equal(restored.runways[0].owner, null);
    assert.equal(restored.planes[0].route[1].role, undefined);
    restored.paused = false; E.step(restored, 1);
    assert.ok(restored.time > .99 && Number.isFinite(restored.planes[0].x));
  }
  for (const role of ['', null, false, 0]) {
    const d = JSON.parse(E.serialize(s)); d.planes[0].route = [{ x: 300, y: 200, role }];
    assert.equal(E.deserialize(E.serialize(d)), null, 'present waypoint role must be a permitted string');
  }
});
test('six shifts complete through public commands for ten independent seeds', () => {
  for (const seed of [1, 42, 2026, 20261201, 17, 81, 314159, 10, 99, 1234]) flyCampaign(seed);
});
test('a full campaign still completes after repeated save/restore mid-flight', () => {
  const { saves } = flyCampaign(20261201, true); assert.ok(saves > 20);
});

test('forecast is non-mutating, respects turning and matches the actual jump incident', () => {
  const s = E.newSortie('practice', 0);
  E.setRoute(s, 'C01', [{x:400, y:610}]);
  E.setRoute(s, 'C02', [{x:400, y:60}]);
  const before = E.serialize(s), forecast = E.simulate(s, true);
  assert.equal(E.serialize(s), before);
  assert.equal(forecast.issue.reason, 'collision');
  const alternative = E.deserialize(before);
  E.hold(alternative, 'C02');
  assert.equal(E.simulate(alternative,true).issue, null);
  E.simulate(s,false);
  assert.equal(s.status,'lost');
  assert.equal(forecast.issue.time, s.time);
  assert.deepEqual(E.sample(s),forecast.frames.at(-1));
  assert.ok(E.deserialize(E.serialize(s)));
});

test('every short flight clears both applicable goals with no close calls and valid saves', () => {
  for (const [mode,count] of [['theme',3],['practice',6],['daily',24]]) for (let index=0; index<count; index++) {
    let s = E.newSortie(mode,index);
    const initial = E.serialize(s);
    const {theme} = s.sortie;
    const order = s.planes.slice().sort((a,b)=>rank(a)-rank(b)).map(p=>p.id);
    function rank(p) { return p.kind==='departure' ? theme===1?-10:10 : p.hold*E.SHIFTS[s.shift].dir; }
    for (let i=0;i<order.length;i++) {
      const p = E.aircraft(s,order[i]);
      if (p.kind==='departure') {
        if (E.runway(s,p.runway).cooldown>0) E.simulate(s,false);
        assert.ok(E.takeoff(s,p.id));
      } else {
        const ring = E.rings(s)[p.hold];
        assert.ok(E.assignLanding(s,p.id,s.runways[(theme===1?i:p.hold)%s.runways.length].id,ring?[ring]:[]));
      }
      if (theme===0 && !i) {
        s.paused=false;
        const delay=mode==='theme'?15:[12,12,14,15,16,17,17,19][index/3];
        for(let j=0;j<delay;j++) E.step(s,1);
        s.paused=true;
      } else {
        E.simulate(s,false);
        if(theme===0 && s.status==='playing') E.simulate(s,false);
      }
      const loaded=E.deserialize(E.serialize(s)); assert.ok(loaded,mode+index);
      assert.deepEqual(loaded,s); s=loaded;
    }
    assert.equal(s.status,'won',mode+index); assert.equal(s.results[0].stars,3);
    assert.equal(s.handled, E.quota(s));
    const score = E.score(s);
    if(mode==='practice') assert.equal(score,null);
    else {
      assert.equal(score.bonus,240);assert.equal(score.safety,90);
      assert.equal(score.total,s.handled*100+330+Math.max(0,[105,135,210][theme]-Math.ceil(s.time)));
    }
    E.restart(s); assert.equal(E.serialize(s),initial);
  }
});

test('sortie gate, award and journal boundaries', () => {
  const s = E.newSortie('theme',0);
  for (const bad of [{theme:['0']},{mode:'bad'},{index:5},{lanes:3},{first:'departure'},{stamps:4}]) {
    const d=JSON.parse(E.serialize(s));Object.assign(d.sortie,bad);
    assert.equal(E.deserialize(E.serialize(d)),null);
  }
  for (const [near,points] of [[0,90],[1,60],[2,30],[3,0],[9,0]]) {
    s.nearMisses=near;assert.equal(E.score(s).safety,points);
  }
  s.handled=2;
  for (const [time,expected] of [[85,120],[85.001,0],[105,0]]) {
    s.time=time; assert.equal(E.score(s).bonus,expected);
  }
});
