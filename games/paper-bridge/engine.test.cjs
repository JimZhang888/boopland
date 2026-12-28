'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const E = require('./engine.js');
const edge = (type, ax, ay, bx, by) => ({ type, a: { x: ax, y: ay }, b: { x: bx, y: by } });
function run(level, design, frame = 1 / 60) {
  const sim = E.createSimulation(level, design);
  for (let n = 0; n < 16000 && sim.status === 'running'; n++) E.advance(sim, frame);
  return sim;
}
for (const [i, level] of E.LEVELS.entries()) {
  test(`crossing ${i + 1}: legal, affordable reference bridge carries the actual vehicle`, () => {
    const design = E.example(level), accepted = [];
    for (const member of design) {
      assert.equal(E.validate(level, accepted, member), null);
      accepted.push(member);
    }
    assert.equal(E.connected(level, design), true);
    const sim = run(level, design);
    assert.equal(sim.status, 'won'); assert.equal(sim.broken, 0);
    assert.equal(sim.completed, 1);
    assert.equal(sim.progress, 1);
    assert.ok(sim.car.x > level.right + 60);
    assert.ok(sim.maxStress > 0.1 && sim.maxStress < 1);
    for (const n of sim.nodes) {
      assert.ok(Number.isFinite(n.x) && Number.isFinite(n.y));
      if (n.fixed) { assert.equal(n.x, n.ox); assert.equal(n.y, n.oy); }
    }
  });
}
test('a connected but unbraced deck collapses; connectivity alone cannot win', () => {
  const level = E.LEVELS[0], design = E.example(level).filter(e => e.type === 'road');
  assert.equal(E.connected(level, design), true);
  const sim = run(level, design);
  assert.equal(sim.status, 'lost'); assert.ok(sim.broken > 0); assert.equal(E.stars(level, design, sim), 0);
});

test('every route starts with exactly its original heaviest vehicle', () => {
  const tonnes = [
    3, 3.3, 3, 3.6, 6, 4.2, 4.2, 5, 7, 4.5, 5.5, 8, 5, 6, 9, 7, 10, 12,
    13, 13, 13, 14, 9, 14, 14, 16, 16, 17, 18, 20, 7, 8, 8, 10, 9, 12,
    8, 9, 9, 10, 11, 12, 10, 10, 11, 11, 12, 11, 11, 11, 11, 14, 15, 13
  ];
  assert.deepEqual(E.LEVELS.map(l => l.mass), tonnes);
  E.LEVELS.forEach((l, i) => assert.deepEqual(E.testLoads(l), [tonnes[i]]));
});

test('crossing 8: one five-tonne vehicle carries all the load and finishes the test', () => {
  const level = E.LEVELS[7], design = E.example(level);
  const sim = E.createSimulation(level, design), car = sim.car;
  assert.deepEqual(sim.loads, [5]);
  while (car.x < 480 && sim.status === 'running') E.advance(sim, E.DT);
  assert.equal(sim.status, 'running');
  assert.equal(sim.completed, 0);
  assert.equal(E.stars(level, design, sim), 0);
  assert.ok(Math.abs(sim.nodes.reduce((n, p) => n + p.load, 0) - 5) < 1e-8);
  assert.ok(Math.abs(sim.progress - .5) < .01);
  sim.paused = true;
  const frozen = JSON.stringify(sim); E.advance(sim, .1);
  assert.equal(JSON.stringify(sim), frozen);
  sim.paused = false;
  while (sim.status === 'running') E.advance(sim, E.DT);
  assert.equal(sim.car, car);
  assert.equal(sim.status, 'won');
  assert.equal(sim.completed, 1);
  assert.equal(sim.progress, 1);
  assert.ok(sim.time < 12);
  assert.equal(E.stars(level, design, sim), 3);
});

test('a weak third-chapter bridge fails on the single twelve-tonne crossing', () => {
  const level = E.LEVELS[17];
  const design = E.example(level).filter(e => !(e.type === 'rope' && e.b.x === 480));
  const sim = run(level, design);
  assert.equal(sim.status, 'lost'); assert.equal(sim.completed, 0);
  assert.deepEqual(sim.loads, [12]); assert.ok(sim.broken > 0);
  assert.equal(E.stars(level, design, sim), 0);
});

test('the thirtieth bridge faces twenty tonnes immediately and needs the left brace', () => {
  const level = E.LEVELS[29], design = E.example(level);
  const sim = run(level, design);
  assert.deepEqual(sim.loads, [20]);
  assert.equal(sim.status, 'won'); assert.equal(sim.completed, 1);
  assert.equal(E.stars(level, design, sim), 3);
  const weak = design.filter(e => !(e.type === 'wood' && e.a.x === 120 && e.b.x === 160));
  const failed = run(level, weak);
  assert.equal(failed.completed, 0); assert.equal(failed.status, 'lost');
  assert.ok(failed.broken > 0); assert.equal(E.stars(level, weak, failed), 0);
});

test('rescue bridges need a patch and carry the full vehicle after the repair', () => {
  assert.equal(E.REPAIRS.length, 45);
  for (const level of E.REPAIRS) {
    const id = 'route ' + (level.index + 1);
    assert.equal(level.mass, E.LEVELS[level.index].mass, id);
    assert.equal(run(level, level.parts).status, 'lost', id);
    const plan = E.planConnection(level, level.parts, level.patch);
    assert.equal(plan.error, null, id);
    const sim = run(level, plan.design);
    assert.equal(sim.status, 'won', id);
    assert.equal(sim.broken, 0, id);
    assert.equal(sim.completed, 1, id);
  }
});

test('wind applies lateral force, reverses direction and remains deterministic', () => {
  const level = E.LEVELS[29], design = E.example(level);
  const windy = E.createSimulation(level, design), calm = E.createSimulation({ ...level, wind: 0 }, design);
  for (let i = 0; i < 360; i++) { E.advance(windy, E.DT); E.advance(calm, E.DT); }
  assert.ok(windy.nodes.some((n,i) => Math.abs(n.x - calm.nodes[i].x) > .01));
  const gusts = Array.from({ length: 200 }, (_,i) => E.windAt(level, i / 10));
  assert.ok(gusts.some(g => g > 0) && gusts.some(g => g < 0));
  assert.ok(gusts.every(g => Math.abs(g) <= level.wind));
  const results = [30,60,144].map(fps => run(level, design, 1 / fps));
  assert.ok(results.every(s => s.status === 'won' && s.completed === 1 && s.broken === 0));
  assert.ok(Math.max(...results.map(s => s.time)) - Math.min(...results.map(s => s.time)) < E.DT * 1.1);
  assert.ok(Math.max(...results.map(s => s.maxStress)) - Math.min(...results.map(s => s.maxStress)) < 1e-8);
});

test('free construction keeps the full load and wind challenge without earning budget stars', () => {
  const level = E.freeLevel(E.LEVELS[17]), design = E.example(level), sim = run(level, design);
  assert.equal(sim.status, 'won'); assert.equal(sim.completed, 1);
  assert.deepEqual(sim.loads, [12]); assert.equal(level.wind, 48);
  assert.equal(E.stars(level, design, sim), 0);
});
test('every crossing has an achievable three-star design, including the heavy delivery', () => {
  for (const [i, level] of E.LEVELS.entries()) {
    const design = E.example(level);
    // The heavy crossing's generous guide includes a redundant safety cable.
    // Omitting that cable demonstrates the optional economy challenge.
    if (i === 4) design.pop();
    const sim = run(level, design);
    assert.equal(E.stars(level, design, sim), 3, `crossing ${i + 1}`);
  }
});
test('missing road pieces prevent a continuous crossing even with a complete timber frame', () => {
  const level = E.LEVELS[0], design = E.example(level).filter((_, i) => i !== 2);
  assert.equal(E.connected(level, design), false);
  assert.equal(run(level, design).status, 'lost');
});
test('a vehicle load changes member stress and does not mutate the editor design', () => {
  const level = E.LEVELS[0], design = E.example(level), original = JSON.stringify(design);
  const empty = run({ ...level, mass: 0 }, design), loaded = run(level, design);
  assert.ok(loaded.maxStress > empty.maxStress * 1.1);
  assert.equal(JSON.stringify(design), original);
});
test('ropes are unilateral constraints: a slack rope cannot push its endpoints apart', () => {
  const sim = E.createSimulation(E.LEVELS[2], [edge('rope', 280, 160, 360, 320)]);
  sim.nodes[1].x = 300; sim.nodes[1].y = 200;
  E.advance(sim, E.DT);
  assert.equal(sim.edges[0].lambda, 0);
  assert.equal(sim.edges[0].stress, 0);
  assert.equal(sim.nodes[1].x, 300);
  assert.ok(sim.nodes[1].y > 200);
});
test('timber pushes back under compression, unlike a rope', () => {
  const sim = E.createSimulation(E.LEVELS[0], [edge('wood', 320, 320, 360, 240)]);
  sim.nodes[1].x = 325; sim.nodes[1].y = 300;
  E.advance(sim, E.DT);
  assert.ok(sim.edges[0].lambda > 0);
  assert.ok(E.distance(sim.nodes[0], sim.nodes[1]) > Math.hypot(5, 20));
});
test('excessive weight breaks a bridge that can carry the normal car', () => {
  const level = { ...E.LEVELS[0], mass: 45 };
  const sim = run(level, E.example(level));
  assert.equal(sim.status, 'lost'); assert.ok(sim.broken > 0);
});
test('fixed-step outcomes are consistent at 30, 60 and 144 FPS', () => {
  const level = E.LEVELS[1], design = E.example(level);
  const results = [30, 60, 144].map(fps => run(level, design, 1 / fps));
  assert.ok(results.every(s => s.status === 'won' && s.broken === 0));
  assert.ok(Math.max(...results.map(s => s.time)) - Math.min(...results.map(s => s.time)) < E.DT * 1.1);
});
test('pause and completed simulations do not advance', () => {
  const level = E.LEVELS[0], sim = E.createSimulation(level, E.example(level));
  sim.paused = true; E.advance(sim, 1); assert.equal(sim.time, 0);
  sim.paused = false; E.advance(sim, 1 / 60); assert.ok(sim.time > 0);
  sim.status = 'lost'; const before = JSON.stringify(sim); E.advance(sim, 1 / 60); assert.equal(JSON.stringify(sim), before);
});
test('a long inactive frame is capped rather than skipping the crossing', () => {
  const sim = E.createSimulation(E.LEVELS[0], E.example(E.LEVELS[0]));
  E.advance(sim, 3600); assert.ok(sim.time <= 0.11); assert.equal(sim.status, 'running');
});
test('material limits, maximum lengths, slope, bounds and budget are enforced', () => {
  const l = E.LEVELS[0], deck = edge('road', 320, 320, 400, 320);
  assert.equal(E.validate(l, [], edge('road', 320, 320, 480, 320)), 'long');
  assert.equal(E.validate(l, [], edge('road', 320, 320, 360, 280)), 'slope');
  assert.equal(E.validate(l, [], edge('wood', 280, 320, 320, 320)), 'bounds');
  assert.equal(E.validate(l, [], edge('wood', 320, 320, 321, 240)), null);
  assert.equal(E.validate(l, [], edge('rope', 320, 320, 360, 240)), 'stock');
  assert.equal(E.validate({ ...l, budget: 119 }, [], deck), 'budget');
  const full = E.example(l).filter(e => e.type === 'road');
  assert.equal(E.validate(l, full, edge('road', 320, 280, 400, 280)), 'stock');
});
test('duplicates and partial overlap are rejected; endpoint joins are allowed', () => {
  const l = E.LEVELS[0], first = edge('road', 320, 320, 400, 320);
  assert.equal(E.validate(l, [first], edge('wood', 400, 320, 320, 320)), 'duplicate');
  assert.equal(E.validate(l, [first], edge('road', 360, 320, 440, 320)), 'overlap');
  assert.equal(E.validate(l, [first], edge('road', 400, 320, 480, 320)), null);
});

test('free build accepts off-grid joints and all materials without stock or budget limits', () => {
  const level = E.freeLevel(E.LEVELS[0]);
  const design = [edge('road', 320, 320, 391, 311), edge('wood', 391, 311, 357, 251), edge('rope', 357, 251, 500, 302)];
  assert.deepEqual(E.sanitizeDesign(level, design), design);
  assert.equal(E.validate(level, [], edge('rope', 320, 320, 607, 161)), null);
  assert.equal(E.validate({ ...level, budget: 1 }, [], design[0]), 'budget');
  assert.equal(E.sanitizeDesign(E.LEVELS[0], design).length, 0);
  const expensive = E.example(E.LEVELS[0]).concat([edge('rope', 320, 320, 567, 117), edge('rope', 567, 117, 640, 320)]);
  assert.ok(E.usage(expensive).spent > E.LEVELS[0].budget);
  assert.deepEqual(E.sanitizeDesign(level, expensive), expensive);
  assert.equal(E.stars(level, expensive, { status: 'won', broken: 0 }), 0);
});

test('free construction retains geometry and simulation safety limits', () => {
  const level = E.freeLevel(E.LEVELS[0]);
  assert.equal(E.validate(level, [], edge('wood', 320, 320, 325, 320)), 'short');
  assert.equal(E.validate(level, [], edge('wood', 320, 320, 640, 320)), 'long');
  assert.equal(E.validate(level, [], edge('road', 320, 320, 321, 250)), 'slope');
  assert.equal(E.validate(level, [], edge('wood', 320, 320, 280, 280)), 'bounds');
  assert.deepEqual(E.sanitizeDesign(level, Array(E.MAX_MEMBERS + 1).fill(edge('wood', 320, 320, 360, 240))), []);
});

test('moving a joint keeps every attached member connected and can be serialized', () => {
  const level = E.freeLevel(E.LEVELS[0]), design = E.example(level), before = JSON.stringify(design);
  const from = { x: 360, y: 240 }, to = { x: 365, y: 245 };
  const moved = E.moveNode(level, design, from, to);
  assert.equal(moved.error, null);
  assert.equal(JSON.stringify(design), before);
  const endpoints = moved.design.flatMap(e => [e.a, e.b]);
  assert.equal(endpoints.filter(p => p.x === from.x && p.y === from.y).length, 0);
  assert.equal(endpoints.filter(p => p.x === to.x && p.y === to.y).length, 3);
  assert.deepEqual(E.sanitizeDesign(level, JSON.parse(JSON.stringify(moved.design))), moved.design);
  assert.equal(run(level, moved.design).status, 'won');
});

test('invalid joint moves are atomic and fixed anchors cannot be moved', () => {
  const level = E.LEVELS[0], design = E.example(level), before = JSON.stringify(design);
  assert.equal(E.moveNode(level, design, { x: 320, y: 320 }, { x: 330, y: 310 }).error, 'fixed');
  assert.equal(E.moveNode(level, design, { x: 360, y: 240 }, { x: 600, y: 40 }).error, 'bounds');
  assert.equal(E.moveNode(level, design, { x: 360, y: 240 }, { x: 320, y: 320 }).error, 'short');
  assert.equal(JSON.stringify(design), before);
});

test('a custom off-grid bridge carries the vehicle without a prescribed shape', () => {
  const level = E.freeLevel(E.LEVELS[0]);
  const design = E.example(level).map(e => ({ type: e.type, a: { ...e.a, y: e.a.y === 240 ? 247 : e.a.y }, b: { ...e.b, y: e.b.y === 240 ? 247 : e.b.y } }));
  assert.deepEqual(E.sanitizeDesign(level, design), design);
  assert.equal(run(level, design).status, 'won');
});
test('costs track lengths and removal refunds the full member cost', () => {
  const design = E.example(E.LEVELS[0]), all = E.usage(design), removed = design.pop(), after = E.usage(design);
  assert.equal(all.spent - after.spent, E.cost(removed));
  assert.equal(all.counts[removed.type] - after.counts[removed.type], 1);
  assert.equal(E.cost(edge('road', 320, 320, 400, 320)), 120);
});

test('one bank-to-bank stroke creates a connected deck of discrete standard-length members', () => {
  for (const level of E.LEVELS) {
    const planned = E.planConnection(level, [], edge('road', level.left, E.DECK, level.right, E.DECK));
    assert.equal(planned.error, null);
    assert.equal(planned.pieces.length, level.limits.road);
    assert.equal(E.connected(level, planned.pieces), true);
    assert.deepEqual(E.sanitizeDesign(level, planned.pieces), planned.pieces);
    for (const piece of planned.pieces) {
      assert.ok(E.distance(piece.a, piece.b) <= E.MATERIALS.road.max);
      for (const p of [piece.a, piece.b]) { assert.equal(p.x % E.GRID, 0); assert.equal(p.y % E.GRID, 0); }
    }
  }
});

test('crossing 7: one stroke picks up all five truss peaks in either direction and carries the 4.2-tonne van', () => {
  const level = E.LEVELS[6], guide = E.guide(level);
  const base = guide.filter(e => e.a.y !== 240 || e.b.y !== 240);
  for (const [start, end] of [[320, 640], [640, 320]]) {
    const plan = E.planConnection(level, base, edge('wood', start, 240, end, 240));
    assert.equal(plan.error, null);
    const peaks = [start, ...plan.pieces.map(e => e.b.x)];
    assert.deepEqual(peaks, start < end ? [320,400,480,560,640] : [640,560,480,400,320]);
    const bridge = base.concat(plan.pieces);
    assert.deepEqual(E.usage(bridge), E.usage(guide));
    const sim = run(level, bridge);
    assert.equal(sim.completed, 1);
    assert.equal(sim.broken, 0);
    assert.equal(E.stars(level, bridge, sim), 3);
  }
});

test('adding braces after the beam removes only unused automatic joints, even after saving', () => {
  const level = E.LEVELS[6], guide = E.guide(level);
  const deck = guide.filter(e => e.type === 'road');
  const braces = guide.filter(e => e.type === 'wood' && e.a.y !== e.b.y);
  for (const order of [braces, braces.slice().reverse(), braces.slice(4).concat(braces.slice(0,4))]) {
    let design = E.planConnection(level, deck, edge('wood', 320, 240, 640, 240)).design;
    for (const brace of order) {
      const saved = JSON.stringify(design);
      const plan = E.planConnection(level, design, brace);
      assert.equal(plan.error, null);
      assert.equal(JSON.stringify(design), saved);
      assert.equal(plan.cost, E.usage(plan.design).spent - E.usage(design).spent);
      design = E.sanitizeDesign(level, JSON.parse(JSON.stringify(plan.design)));
    }
    assert.equal(E.repair(level, design), null);
    assert.equal(E.stars(level, design, run(level, design)), 3);
  }
  const manual = [edge('wood',320,240,440,240), edge('wood',440,240,520,240)];
  const attached = E.planConnection(level, manual, edge('wood',400,240,360,320));
  assert.deepEqual(attached.base.map(e => e.b.x), [400,440,520]);
});

test('retrace fixes the old crossing 7 without silently changing a save or adding a second beam', () => {
  const level = E.freeLevel(E.LEVELS[6]);
  const base = E.guide(level).filter(e => e.a.y !== 240 || e.b.y !== 240);
  const old = base.concat(edge('wood',320,240,440,240), edge('wood',440,240,520,240), edge('wood',520,240,640,240));
  const posts = [edge('wood',440,240,440,320),edge('wood',520,240,520,320)];
  for (const design of [old, old.concat(posts)]) {
    const saved = JSON.stringify(design);
    assert.deepEqual(E.sanitizeDesign(level, design), design);
    assert.equal(run(level, design).status, 'lost');
    const stroke = edge('wood',640,240,320,240);
    const plan = E.planConnection(level, design, stroke);
    assert.equal(plan.error, null);
    assert.equal(plan.cost, 0);
    assert.equal(plan.pieces.length, design === old ? 4 : 6);
    const sim = run(level, plan.design);
    assert.equal(sim.completed, 1);
    assert.equal(sim.broken, 0);
    assert.equal(JSON.stringify(design), saved);
    assert.equal(E.planConnection(level, plan.design, stroke).error, 'duplicate');
    assert.ok(E.planConnection(level, design, { ...stroke, type: 'rope' }).error);
    assert.ok(E.planConnection(level, design, edge('wood',280,240,640,240)).error);
  }
});

test('short strokes share real joints and anchors but not nearby points or bare crossings', () => {
  const level = E.freeLevel(E.LEVELS[6]);
  const upright = edge('wood',400,200,400,280);
  const beam = edge('wood',360,240,440,240);
  const cross = E.planConnection(level, [upright], beam);
  assert.deepEqual(cross.design, [upright, beam]);
  assert.deepEqual(E.planConnection(level, [edge('wood',400,239,400,200)], beam).pieces, [beam]);
  const tee = edge('wood',400,200,400,240);
  for (const type of Object.keys(E.MATERIALS)) {
    const plan = E.planConnection(level, [tee], { ...beam, type });
    assert.deepEqual(plan.pieces, [edge(type,360,240,400,240), edge(type,400,240,440,240)]);
  }
  const tied = E.planConnection({ ...level, anchors: [[400,240]] }, [], edge('rope',320,160,480,320));
  assert.deepEqual(tied.pieces, [edge('rope',320,160,400,240), edge('rope',400,240,480,320)]);
  const move = E.moveNode(level, [beam,edge('wood',400,160,400,200)], {x:400,y:200}, {x:400,y:240});
  assert.equal(move.design.flatMap(e=>[e.a,e.b]).filter(p=>p.x===400&&p.y===240).length, 3);
});

test('new joints enforce stock, rounded costs, minimum length and locked repairs atomically', () => {
  const level = E.freeLevel(E.LEVELS[6]);
  const brace = edge('wood',400,240,400,320);
  const beam = edge('wood',360,240,440,240);
  const limits = {...level.limits, wood:2};
  for (const [existing, stroke] of [[brace,beam],[beam,brace]]) {
    const saved = JSON.stringify(existing);
    assert.deepEqual(E.planConnection({...level, limits}, [existing], stroke), {error:'stock',pieces:[]});
    assert.equal(JSON.stringify(existing), saved);
  }
  const diagonal = edge('wood',360,200,440,280);
  const plan = E.planConnection(level, [diagonal], brace);
  assert.equal(plan.cost, E.usage(plan.design).spent - E.cost(diagonal));
  assert.equal(E.planConnection({...level,budget:E.usage(plan.design).spent-1},[diagonal],brace).error,'budget');
  assert.equal(E.planConnection(level, [beam], edge('wood',365,240,365,320)).error, 'short');
  assert.equal(E.planConnection({...level,parts:[beam],patch:brace},[beam],brace).error,'onePatch');
});

test('all routes can be built with continuous decks and beams, before or after the braces', () => {
  for (const level of E.LEVELS) {
    const guide = E.guide(level);
    const deck = edge('road', level.left, E.DECK, level.right, E.DECK);
    const braces = guide.filter(e => e.type !== 'road' && e.a.y !== e.b.y);
    const beams = [];
    for (const e of guide.filter(e => e.type !== 'road' && e.a.y === e.b.y)) {
      const last = beams.at(-1);
      if (last && last.type === e.type && E.distance(last.b, e.a) === 0) last.b = e.b;
      else beams.push({ ...e });
    }
    for (const order of [[deck, ...beams, ...braces], [deck, ...braces, ...beams], [...braces, ...beams, deck]]) {
      let design = [];
      for (const stroke of order) {
        const plan = E.planConnection(level, design, stroke);
        assert.equal(plan.error, null);
        design = plan.design;
      }
      assert.deepEqual(E.usage(design), E.usage(guide));
      assert.equal(E.repair(level, design), null);
    }
  }
});

test('all drawable grid pairs split safely without length errors for every material', () => {
  const level = E.freeLevel(E.LEVELS[5]), points = [];
  for (let x = level.left; x <= level.right; x += E.GRID) for (let y = 80; y <= 440; y += E.GRID) {
    if (E.allowedPoint(level, { x, y })) points.push({ x, y });
  }
  for (const type of Object.keys(E.MATERIALS)) for (const a of points) for (const b of points) {
    if (a.x === b.x && a.y === b.y) continue;
    if (type === 'road' && Math.abs(a.y - b.y) > Math.abs(a.x - b.x) * .5) continue;
    const planned = E.planConnection(level, [], { type, a, b });
    assert.equal(planned.error, null, `${type}: ${JSON.stringify({ a, b })}`);
    assert.deepEqual(planned.pieces[0].a, a);
    assert.deepEqual(planned.pieces.at(-1).b, b);
    assert.deepEqual(E.sanitizeDesign(level, planned.pieces), planned.pieces);
    for (let i = 0; i < planned.pieces.length; i++) {
      const p = planned.pieces[i];
      for (const point of [p.a, p.b]) { assert.equal(point.x % E.GRID, 0); assert.equal(point.y % E.GRID, 0); }
      if (i) assert.deepEqual(p.a, planned.pieces[i - 1].b);
    }
  }
});

test('a multi-piece stroke is atomic when stock, budget, overlap or capacity rejects a later segment', () => {
  const l = E.LEVELS[0], long = edge('road', 320, 320, 640, 320);
  for (const [level, expected] of [[{ ...l, budget: 479 }, 'budget'], [{ ...l, limits: { ...l.limits, road: 3 } }, 'stock']]) {
    assert.deepEqual(E.planConnection(level, [], long), { error: expected, pieces: [] });
  }
  const existing = [edge('road', 560, 320, 640, 320)], original = JSON.stringify(existing);
  assert.deepEqual(E.planConnection(E.freeLevel(l), existing, long), { error: 'duplicate', pieces: [] });
  assert.equal(JSON.stringify(existing), original);
  const atCapacity = Array(E.MAX_MEMBERS - 1).fill(edge('wood', 320, 320, 360, 240));
  assert.deepEqual(E.planConnection(E.freeLevel(l), atCapacity, long), { error: 'capacity', pieces: [] });
});

test('moving a joint can extend a member across several grid points without a length rejection', () => {
  const level = E.freeLevel(E.LEVELS[0]), design = [edge('wood', 320, 320, 400, 240)];
  const moved = E.moveNode(level, design, { x: 400, y: 240 }, { x: 640, y: 160 });
  assert.equal(moved.error, null);
  assert.ok(moved.design.length > 1);
  assert.deepEqual(E.sanitizeDesign(level, moved.design), moved.design);
  assert.deepEqual(design, [edge('wood', 320, 320, 400, 240)]);
});

test('a deck drawn in one stroke supports an independently braced bridge under the real car', () => {
  const l = E.LEVELS[0], planned = E.planConnection(l, [], edge('road', 320, 320, 640, 320));
  const bridge = planned.pieces.concat(E.example(l).filter(e => e.type !== 'road'));
  assert.equal(run(l, bridge).status, 'won');
  assert.equal(run(l, planned.pieces).status, 'lost');
});
test('save validation rejects malformed, over-budget, duplicate and non-finite designs', () => {
  const l = E.LEVELS[0], valid = E.example(l);
  assert.deepEqual(E.sanitizeDesign(l, valid), valid);
  for (const invalid of [null, {}, [null], [{ a: {}, b: {}, type: 'metal' }], [edge('constructor', 320, 320, 400, 320)], [edge('__proto__', 320, 320, 400, 320)], [edge('road', Infinity, 320, 400, 320)], [...valid, valid[0]], Array(100).fill(valid[0])]) assert.deepEqual(E.sanitizeDesign(l, invalid), []);
});
test('star rating independently rewards arrival, intact members and budget savings', () => {
  const l = E.LEVELS[0], design = E.example(l);
  assert.equal(E.stars(l, design, { status: 'won', broken: 0 }), 3);
  assert.equal(E.stars(l, design, { status: 'won', broken: 1 }), 2);
  assert.equal(E.stars({ ...l, budget: 1400 }, design, { status: 'won', broken: 0 }), 2);
});
test('all UI messages have eight complete nonempty translations and matching interpolation tokens', () => {
  let dictionaries;
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'translations.js'), 'utf8'), { BooplandI18n: { register: (_, value) => { dictionaries = value; } } });
  assert.equal(Object.keys(dictionaries).length, 14);
  const reference = dictionaries['zh-CN'];
  for (const [language, dict] of Object.entries(dictionaries)) {
    for (let i=0;i<E.LEVELS.length;i++) assert.ok(dict[`level${i}`], `${language}.level${i}`);
    for (let i=0;i<Math.ceil(E.LEVELS.length/6);i++) assert.ok(dict[`chapterGroup${i}`], `${language}.chapterGroup${i}`);
    assert.deepEqual(Object.keys(dict), Object.keys(reference));
    for (const [key, value] of Object.entries(dict)) {
      assert.ok(typeof value === 'string' && value.length > 0, `${language}.${key}`);
      assert.deepEqual((value.match(/\{\w+\}/g) || []).sort(), (reference[key].match(/\{\w+\}/g) || []).sort(), `${language}.${key}`);
    }
  }
});
test('lobby entry is unique, localized and points at existing static resources', () => {
  const root = path.resolve(__dirname, '../..'), context = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(root, 'gamelist.js'), 'utf8'), context);
  const entries = context.window.GAME_LIST.filter(e => e.path === './games/paper-bridge/index.html');
  assert.equal(entries.length, 1); assert.equal(Object.keys(entries[0].locales).length, 13);
  assert.ok(fs.existsSync(path.join(root, entries[0].cover)));
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  for (const match of html.matchAll(/(?:src|href)="([^"#?]+)"/g)) assert.ok(fs.existsSync(path.resolve(__dirname, match[1])), match[1]);
  assert.match(html, /href="\.\.\/\.\.\/games\.html"/);
  assert.equal((html.match(/src="\.\.\/\.\.\/analytics\.js"/g) || []).length, 1);
  assert.ok(!/type="module"|https?:\/\//.test(html));
});


test('all 24 calendar variations have reversible, legal, intact three-star crossings', () => {
  const seen = new Set();
  for (let n=1;n<=24;n++) {
    const day='2026-12-'+String(n).padStart(2,'0'), l=E.daily(day);
    assert.deepEqual(E.daily(day),l);
    seen.add(l.index);
    const d=E.guide(l);
    assert.deepEqual(E.sanitizeDesign(l,d),d);
    const sim=run(l,d);
    assert.equal(E.stars(l,d,sim),3);
    assert.equal(sim.completed,1);
    assert.deepEqual(sim.loads, [E.LEVELS[l.index].mass]);
    assert.ok(sim.maxStress<1);
  }
  assert.equal(seen.size,24);
});
test('a cut-out rejects a through member with two outside endpoints and atomic overdraws',()=>{
  const l=E.freeLevel(E.LEVELS[35]), e=edge('rope',l.left,160,l.left+160,160);
  assert.equal(E.obstructed(l,e.a,e.a),false);
  assert.equal(E.obstructed(l,e.b,e.b),false);
  assert.equal(E.validate(l,[],e),'blocked');
  assert.equal(E.planConnection(l,[],edge('wood',l.left,160,l.right,160)).error,'blocked');
  assert.deepEqual(E.sanitizeDesign(l,[e]),[]);
});
test('repair converges from conflicting pieces and maintains a legal bridge at every step',()=>{
  for(const l of E.LEVELS){
    const d=E.guide(l);
    let a=[{...d[0],type:'wood'}];
    if(!l.limits.wood)a=d.slice(1,3);
    for(let step=0;step<60;step++){
      const hint=E.repair(l,a);
      if(!hint)break;
      if(hint.remove)a=a.filter(e=>e!==hint.edge);
      else {assert.equal(E.validate(l,a,hint.edge),null);a.push(hint.edge);}
    }
    assert.equal(E.repair(l,a),null);
    assert.equal(E.stars(l,a,run(l,a)),3);
  }
});
test('a broken member keeps its first detection and the diagnostic is separate from later peaks',()=>{
  const l=E.LEVELS[0], d=E.guide(l).slice(0,4), s=E.createSimulation(l,d);
  while(s.status==='running'&&!s.firstBreak)E.advance(s,E.DT);
  assert.ok(s.edges[s.firstBreak.index].broken);
  const marker=JSON.stringify(s.firstBreak);
  while(s.status==='running')E.advance(s,E.DT);
  assert.equal(JSON.stringify(s.firstBreak),marker);
  assert.equal(s.critical.stress,s.maxStress);
  assert.equal(s.status,'lost');
});
test('static freight, asymmetric axles and crosswind have independent effects in the final route',()=>{
  const l=E.LEVELS[53], d=E.guide(l);
  const full=run(l,d);
  for(const modification of [{share:.5},{freight:[]},{wind:0}]) {
    const variant=run({...l,...modification},d);
    assert.ok(variant.edges.some((e,i)=>Math.abs(e.peak-full.edges[i].peak)>.01));
  }
  assert.equal(full.freight.length,3);
  assert.deepEqual(full.loads, [13]);
  assert.equal(full.firstBreak,null);
});
