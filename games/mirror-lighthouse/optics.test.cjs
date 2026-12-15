// Run with: node --test games/mirror-lighthouse/optics.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, 'optics.js'), 'utf8');
const { maps, trace, hint, daily, remaining:cost } = vm.runInNewContext(source + '\nMirrorOptics');

function distance(a, b) {
  let diff = a ^ b;
  let flips = 0;
  while (diff) {
    diff &= diff - 1;
    flips++;
  }
  return flips;
}

// The first ten entries are the original hand-traced solutions.
// Coordinates name the pieces to turn once from the printed starting layout.
const solutions = [
  ['D5'],
  ['B3', 'E3', 'E5'],
  ['C2', 'C5', 'E5', 'E3'],
  ['C4', 'F4'],
  ['D4', 'D2', 'F2', 'B4', 'B1'],
  ['B2', 'B1', 'D1', 'B6'],
  ['C2','B3','C3','B4','C4','C5'],
  ['D1','F1','B2','D2','B4'],
  ['C2','D2','C3','E5','D6','E6'],
  ['C3','B4','C4','A5','B5'],
  // Frozen regression routes for the expanded campaign.
  ["C4","F4"],
  ["B3","D4","D6"],
  ["C3","F4","F5"],
  ["E4","E1","D1","D3"],
  ["B6","B4","D6","F1","E1"],
  ["E1","D1"],
  ["A2","A3","D6"],
  ["B5","B4","F5"],
  ["C1","C4","D5","D4"],
  ["E2","C4","C6","B6"],
  ["B1","E5"],
  ["C3","C6","F3"],
  ["D2","B3","B6","A6"],
  ["B5","B6","C6","F5"],
  ["B5","B3","A3","F3","D3"],
  ["E3","E2","E1"],
  ["A2","A3","B3","C3"],
  ["B5","B6","D4","D3"],
  ["E6","E5","E1","D1","D2"],
  ["D2","C3","E3","A5","A6"],
  ["E3","D1","F3","C1"],
  ["C1","B1","B6","F2"],
  ["C2","E3","D6","D4","A4"],
  ["F6","E6","E5","E3","F3"],
  ["B3","A3","B4","C4","A5","C6"],
  ["B6","F2","C5","E2","F1","E4"],
  ["E2","F3","B5","B6"],
  ["F3","C4","D6","C6","E4"],
  ["C2","F2","C5","C6","D6","E5"],
  ["B6","C6","C5","D5","F5","C1"],
  ["E2","F3","E5","B3","C5","B2"],
  ["B1","C1","D4","E4","C6","E5","F5"]
];

for (const [i, map] of maps.entries()) {
  test('Chart ' + (i + 1) + ' lights its targets together and offers a valid next turn from every layout', () => {
    const start = map.start;
    const stateBeforePlay = trace(map, start);
    assert.equal(stateBeforePlay.lit.size, 0);
    let solved = start;
    for (const pos of solutions[i]) {
      const x = pos.charCodeAt(0) - 65;
      const y = Number(pos.slice(1)) - 1;
      const mirror = map.cells[y * map.width + x];
      assert.notEqual(mirror.index, undefined);
      solved ^= 1 << mirror.index;
    }
    const finished = trace(map, solved);
    assert.equal(finished.complete, true);
    for (const target of map.targets) assert(finished.lit.has(target.id));

    const states = 1 << map.optics.length;
    const winners = [];
    const isolatedTargets = new Set();
    for (let mask = 0; mask < states; mask++) {
      const ray = trace(map, mask);
      assert(ray.states <= 4 * map.width * map.height);
      assert.equal(ray.complete, map.targets.every(target => ray.lit.has(target.id)));
      if (ray.complete) winners.push(mask);
      if (ray.lit.size === 1) isolatedTargets.add([...ray.lit][0]);
    }
    assert.equal(isolatedTargets.size, map.targets.length);
    const remaining = mask => Math.min(...winners.map(win => distance(win, mask)));
    for (let mask = 0; mask < states; mask++) {
      const next = hint(map, mask);
      if (winners.includes(mask)) assert.equal(next, null);
      else {
        assert(next && (map.optics[next.index] === next || map.pairs.includes(next)));
        assert.equal(remaining(mask ^ (1 << next.index)), remaining(mask) - 1);
      }
    }
    assert.equal(cost(map,start),remaining(start));
    assert.equal(map.start, start);
    assert.deepEqual(trace(map, start), stateBeforePlay);
  });
}

test('The atoll starts with a closed route and draws its returning beam', () => {
  const map = maps[5];
  const ray = trace(map, map.start);
  assert(ray.repeats > 0);
  assert(ray.segments.some(([fromX, fromY, toX, toY]) =>
    fromX === 1 && fromY === 2 && toX === 1 && toY === 3));
  assert.equal(ray.complete, false);
});


// Independent fixed-point check. Flood the chart with the barrier shut,
// then flood it afresh with the barrier removed iff the buoy was reached.
// This exercises queue ordering, shared mirrors, tunnel exits and cycles.
function flood(map, mask, opened = false) {
  const pending = [[map.source, map.source.direction]];
  const visited = new Set(), lit = new Set();
  let buoy = false;
  while (pending.length) {
    const [from, dir] = pending.pop();
    const x = from.x + [0,1,0,-1][dir], y = from.y + [-1,0,1,0][dir];
    if (x < 0 || y < 0 || x >= 6 || y >= 6) continue;
    const c = map.cells[x + y*6], k = c.id*4 + dir;
    if (visited.has(k)) continue;
    visited.add(k);
    if (c.kind === 'T') lit.add(c.id);
    if (c.kind === 'o') buoy = true;
    if (c.kind === 'p') pending.push([map.cells.find(p=>p.kind==='p' && p!==c), dir]);
    if ('.osz'.includes(c.kind) || (opened && c.kind==='G')) pending.push([c,dir]);
    if (c.index !== undefined) {
      const flipped = ((mask >> c.index) & 1) !== Number('\\zb'.includes(map.optics[c.index].kind));
      const down = '\\zb'.includes(c.kind) !== Boolean(flipped);
      pending.push([c, (down ? [3,2,1,0] : [1,0,3,2])[dir]]);
    }
  }
  return buoy && !opened ? flood(map,mask,true) : {lit,buoy};
}
function verify(map) {
  assert.equal(map.cells.length,36);
  const wins=[], costs=[];
  let repeats=0;
  for (let m=0;m<1<<map.optics.length;m++) {
    const ray=trace(map,m), expected=flood(map,m);
    assert.deepEqual([...ray.lit].sort(),[...expected.lit].sort());
    assert.equal(ray.open,expected.buoy);
    assert(ray.states<=144 && ray.segments.length<=289);
    if (ray.repeats) repeats++;
    if (ray.complete) wins.push(m);
  }
  assert(wins.length>0);
  for (let m=0;m<1<<map.optics.length;m++) {
    costs[m]=Math.min(...wins.map(w=>distance(w,m)));
    assert.equal(cost(map,m),costs[m]);
  }
  for (const [m,n] of costs.entries()) {
    if (n) assert.equal(costs[m ^ (1<<hint(map,m).index)],n-1);
    else assert.equal(hint(map,m),null);
  }
  return {states:costs.length, wins:wins.length, repeats, par:costs[map.start]};
}
test('Campaign fixed points match independent flood and optimal costs', () => {
  assert.equal(maps.length,42);
  const stats=maps.map(verify);
  console.log('Campaign',JSON.stringify(stats));
});
test('Local daily schedule is deterministic, solvable and never pre-lit', () => {
  const checked=new Map();
  for (let i=0;i<366;i++) {
    const date=new Date(Date.UTC(2026,11,16+i)).toISOString().slice(0,10);
    const m=daily(date), key=m.cells.map(c=>c.kind).join('');
    if (i<12) assert.deepEqual(m,daily(date));
    assert.equal(trace(m,m.start).lit.size,0);
    assert(cost(m,m.start)>=4 && cost(m,m.start)<=m.optics.length);
    if (!checked.has(key)) checked.set(key,verify(m));
  }
  assert.equal(checked.size,48);
  console.log('Daily layouts',checked.size,'masks',[...checked.values()].reduce((n,s)=>n+s.states,0));
});
