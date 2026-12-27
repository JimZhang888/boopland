const { test } = require('node:test');
const assert = require('node:assert/strict');
const E = require('./engine.js');
const maps = require('./levels.js');

// Push-state BFS with its own transitions. It returns a legal walking route, not
// a fixture copied from the engine. Reachable-player regions collapse duplicates.
function solve(rows, limit = 200000) {
  const width = Math.max(...rows.map(row => row.length));
  const floor = new Set(), goals = new Set(), initialBoxes = [], tunnels = new Set(), bells = new Set(), gates = new Set();
  let initialPlayer;
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    const cell = y * width + x;
    if (ch === '#') return;
    floor.add(cell);
    if (ch === 'o') tunnels.add(cell);
    if (ch === '!') bells.add(cell);
    if (ch === '=') gates.add(cell);
    if ('.*+'.includes(ch)) goals.add(cell);
    if ('$*'.includes(ch)) initialBoxes.push(cell);
    if ('@+'.includes(ch)) initialPlayer = cell;
  }));
  const tiles = rows.join("");
  const pads = [...floor].filter(p => tiles[p] === 'f');
  const exit = p => p === pads[0] ? pads[1] : p === pads[1] ? pads[0] : p;
  const offsets = [{ d: -width, s: 'U' }, { d: 1, s: 'R' }, { d: width, s: 'D' }, { d: -1, s: 'L' }];
  const safe = new Set(goals), reverse = [...goals];
  for (let i = 0; i < reverse.length; i++) for (const { d } of offsets) {
    const next = exit(reverse[i]) + d;
    if (floor.has(next) && !tunnels.has(next) && floor.has(next + d) && !safe.has(next)) { safe.add(next); reverse.push(next); }
  }
  function walk(player, boxes, opened) {
    const paths = new Map([[player, '']]), queue = [player];
    for (let i = 0; i < queue.length; i++) for (const { d, s } of offsets) {
      const next = queue[i] + d;
      if (floor.has(next) && (opened || !gates.has(next)) && !boxes.includes(next) && !paths.has(next)) { paths.set(next, paths.get(queue[i]) + s); queue.push(next); }
    }
    return paths;
  }
  const queue = [{ boxes: initialBoxes, player: initialPlayer, route: '', pushes: 0, opened: false }], seen = new Set();
  for (let i = 0; i < queue.length && i < limit; i++) {
    const node = queue[i];
    if (node.boxes.every(box => goals.has(box))) return { route: node.route, pushes: node.pushes, states: i + 1 };
    const paths = walk(node.player, node.boxes, node.opened);
    const key = [...node.boxes].sort((a, b) => a - b).join(',') + '|' + Math.min(...paths.keys()) + '|' + node.opened;
    if (seen.has(key)) continue;
    seen.add(key);
    for (const box of node.boxes) for (const { d, s } of offsets) {
      let next = box + d;
      function free(p) {
        const arrow = '^>v<'.indexOf(tiles[p]);
        return floor.has(p) && !tunnels.has(p) && (arrow < 0 || offsets[arrow].d === d)
          && (node.opened || !gates.has(p)) && !node.boxes.includes(p) && !node.boxes.includes(exit(p));
      }
      if (!free(next)) continue;
      while (tiles[next] === '~' && free(next + d)) next += d;
      next = exit(next);
      if (!paths.has(box - d) || !safe.has(next) || (!node.opened && gates.has(next)) || node.boxes.includes(next)) continue;
      queue.push({ boxes: node.boxes.map(cell => cell === box ? next : cell), player: box, route: node.route + paths.get(box - d) + s, pushes: node.pushes + 1, opened: node.opened || bells.has(next) });
    }
  }
  return null;
}

if (require.main === module) {

test('click walking takes a shortest detour without moving crates and stays undoable', () => {
  const state = E.create(E.parse(maps[0].rows)), initial = E.create(state.level);
  const target = 3 * state.level.width + 4, route = E.walkPath(state, target);
  assert.equal(route.length, 4, 'Must go around the crate between cat and destination');
  assert.deepEqual(state, initial, 'Planning does not change the board or history');
  for (const direction of route) {
    const result = E.move(state, direction);
    assert.equal(result.moved, true); assert.equal(result.pushed, false);
  }
  assert.equal(state.player, target); assert.equal(state.moves, 4); assert.equal(state.pushes, 0);
  assert.deepEqual(E.replay(state.level, E.serialize(state)), state);
  while (state.history.length) E.undo(state);
  assert.deepEqual(state, initial);
});

test('click walking rejects walls, crates and isolated destinations', () => {
  const state = E.create(E.parse(['########', '#@ $ . #', '########']));
  assert.equal(E.walkPath(state, 0), null);
  assert.equal(E.walkPath(state, -1), null);
  assert.equal(E.walkPath(state, state.boxes[0]), null);
  assert.equal(E.walkPath(state, 13), null, 'Cannot push a crate to reach a tile');
  assert.deepEqual(E.walkPath(state, state.player), []);
  assert.equal(state.moves, 0); assert.equal(state.pushes, 0);
  state.won = true; assert.equal(E.walkPath(state, 10), null);
});

test('click walking uses cat tunnels and respects closed and opened gates', () => {
  const tunnel = E.create(E.parse(['#########', '#@ o  $.#', '#########']));
  const path = E.walkPath(tunnel, 14);
  assert.equal(path.length, 4);
  for (const direction of path) assert.equal(E.move(tunnel, direction).moved, true);
  assert.equal(tunnel.player, 14);
  const bell = E.create(E.parse(maps[18].rows)), target = 2 * bell.level.width + 6;
  assert.equal(E.walkPath(bell, target), null, 'Closed gate cuts off the other room');
  for (const direction of ['left', 'down', 'right']) E.move(bell, direction);
  assert.equal(bell.gateOpen, true);
  assert.equal(E.walkPath(bell, target), null, 'The crate still blocks the open doorway');
  for (let i = 0; i < 3; i++) E.move(bell, 'right');
  const boxes = [...bell.boxes], route = E.walkPath(bell, target);
  assert.ok(route.length > 1);
  for (const direction of route) assert.equal(E.move(bell, direction).pushed, false);
  assert.equal(bell.player, target); assert.deepEqual(bell.boxes, boxes);
  for (let i = 0; i < route.length + 4; i++) E.undo(bell);
  assert.equal(bell.gateOpen, false); assert.equal(E.walkPath(bell, target), null);
});
test('walls and multiple crates block movement without consuming moves', () => {
  const state = E.create(E.parse(['########', '#@ $$..#', '########']));
  assert.equal(E.move(state, 'up').moved, false);
  assert.equal(E.move(state, 'left').moved, false);
  assert.equal(state.moves, 0);
  assert.equal(E.move(state, 'right').moved, true);
  assert.equal(E.move(state, 'right').moved, false);
  assert.equal(state.moves, 1);
  assert.equal(state.pushes, 0);
});

test('a push completes the room, freezes movement, and can be undone exactly', () => {
  const state = E.create(E.parse(['#####', '#@$.#', '#####']));
  const original = { player: state.player, boxes: [...state.boxes] };
  assert.equal(E.move(state, 'right').won, true);
  assert.equal(E.placed(state), 1);
  assert.equal(E.move(state, 'left').moved, false);
  assert.equal(state.moves, 1);
  assert.equal(state.pushes, 1);
  assert.equal(E.undo(state), true);
  assert.deepEqual({ player: state.player, boxes: state.boxes }, original);
  assert.equal(state.won, false);
  assert.equal(state.moves, 0);
  assert.equal(state.pushes, 0);
  assert.equal(E.undo(state), false);
});

test('empty walking, pushing and undo preserve crate identity and counters', () => {
  const level = E.parse(maps[2].rows), state = E.create(level);
  for (const direction of ['left', 'left', 'up', 'right', 'right', 'right', 'down']) E.move(state, direction);
  const text = E.serialize(state), restored = E.replay(level, text);
  assert.deepEqual(restored, state);
  while (state.history.length) E.undo(state);
  assert.deepEqual(state, E.create(level));
});

test('invalid or corrupt saved routes safely restart the room', () => {
  const level = E.parse(maps[0].rows), fresh = E.create(level);
  for (const route of [null, {}, 'xyz', 'U'.repeat(20001), 'LLLL', 'RRR']) assert.deepEqual(E.replay(level, route), fresh);
  assert.equal(E.replay(level, 'RR').won, true);
});

test('a crate against an unreachable edge is a deadlock, restored by undo', () => {
  const state = E.create(E.parse(['#######', '#     #', '# $@ .#', '#     #', '#######']));
  assert.equal(E.deadlocked(state), false);
  E.move(state, 'left');
  assert.equal(E.deadlocked(state), true);
  E.undo(state);
  assert.equal(E.deadlocked(state), false);
});

test('a blocked 2 × 2 crate group is detected even on otherwise safe floor', () => {
  const state = E.create(E.parse(['########', '# .... #', '# $$   #', '# $$ @ #', '#      #', '#      #', '########']));
  assert.equal(E.deadlocked(state), true);
});

test('board boundaries never wrap a row or allow out-of-range moves', () => {
  const level = E.parse(['@ $', ' . ', '###']);
  assert.equal(E.neighbor(level, 2, 'right'), -1);
  assert.equal(E.neighbor(level, 0, 'left'), -1);
  assert.equal(E.neighbor(level, 0, 'up'), -1);
});

test('invalid map data is rejected', () => {
  assert.throws(() => E.parse(['###', '#@#', '###']));
  assert.throws(() => E.parse(['######', '#@@$.#', '######']));
  assert.throws(() => E.parse(['#####', '#@x.#', '# $ #', '#####']));
});

test('cat flaps admit the cat but never a crate', () => {
  const walk = E.create(E.parse(['#######', '#@o $.#', '#######']));
  assert.equal(E.move(walk, 'right').moved, true);
  const blocked = E.create(E.parse(['#######', '#@$o .#', '#######']));
  assert.equal(E.move(blocked, 'right').moved, false);
  assert.equal(blocked.moves, 0);
});

test('bells latch gates only for crates; undo and replay restore the latch', () => {
  const level = E.parse(maps[18].rows), state = E.create(level);
  const gate = [...level.gates][0];
  assert.equal(E.passable(state, gate), false);
  for (const direction of ['left', 'down', 'right']) E.move(state, direction);
  assert.equal(state.gateOpen, true);
  assert.equal(E.passable(state, gate), true);
  assert.deepEqual(E.replay(level, E.serialize(state)), state);
  E.move(state, 'right'); assert.equal(state.gateOpen, true, 'Removing crate from bell leaves gates open');
  E.undo(state); E.undo(state); assert.equal(state.gateOpen, false);
  assert.equal(E.passable(state, gate), false);
  const catOnly = E.create(E.parse(['########', '#@! =$.#', '########']));
  E.move(catOnly, 'right'); assert.equal(catOnly.gateOpen, false);
  E.move(catOnly, 'right'); assert.equal(E.move(catOnly, 'right').moved, false);
});

test('advanced bell puzzles require the mechanism or reward it with fewer pushes', () => {
  for (let index = 18; index < 24; index++) {
    const noBell = solve(maps[index].rows.map(row => row.replaceAll('!', ' ')));
    assert.ok(!noBell || noBell.pushes > maps[index].par, 'Bell must matter in level ' + (index + 1));
  }
});

test('secret passage is essential and the settled crate must move in level 21', () => {
  assert.equal(solve(maps[12].rows.map(row => row.replaceAll('o', '#'))), null);
  const level = E.parse(maps[20].rows), state = E.create(level), settled = state.boxes.findIndex(box => level.goals.has(box));
  const directions = { U: 'up', R: 'right', D: 'down', L: 'left' }; let borrowed = false;
  for (const letter of solve(maps[20].rows).route) { E.move(state, directions[letter]); if (!level.goals.has(state.boxes[settled])) borrowed = true; }
  assert.equal(borrowed, true); assert.equal(state.won, true);
});

test('an ice push can stop behind another crate, ring a bell, and rewind', () => {
  const board = E.parse(['##########','#@$~~$ ..#','##########']);
  const s=E.create(board);
  assert.ok(E.move(s,'right').pushed);
  assert.deepEqual(s.boxes,[14,15]); assert.equal(s.pushes,1);
  assert.equal(E.move(s,'right').pushed,false);
  while(E.undo(s)) {}
  assert.deepEqual(s,E.create(board));
  const bell = E.create(E.parse(['##########','#@$~~!= .#','##########']));
  assert.ok(E.move(bell,'right').opened);
  assert.ok(E.undo(bell));assert.equal(bell.gateOpen,false);
});

test('arrows restrict only crate entry, including a slide', () => {
  const blocked=E.create(E.parse(['########','#@$< . #','########']));
  assert.equal(E.move(blocked,'right').moved,false);
  const slide=E.create(E.parse(['########','#@$~< .#','########']));
  E.move(slide,'right');assert.deepEqual(slide.boxes,[11]);
  const walk=E.create(E.parse(['########','#@< $. #','########']));
  assert.equal(E.move(walk,'right').moved,true);
  const turn=E.create(E.parse(['#######','#  .  #','#@$>  #','#     #','#######']));
  for(const d of ['right','down','right','up']) E.move(turn,d);
  assert(turn.won);
});

test('warning predicts a deadlock before pushing and leaves the board unchanged', () => {
  const s=E.replay(E.parse(maps[0].rows),'URD');
  assert.deepEqual(E.risks(s),[{direction:'down',to:38}]);
  assert.equal(E.serialize(s),'URD');
  E.move(s,'down'); assert(E.deadlocked(s)); assert(E.solve(s).dead);
  E.undo(s); assert(E.solve(s).route);
  assert.equal(E.solve(s,0).limit,true);
});

test('only crates use the linked mats, including from ice, and undo restores the entry', () => {
  const state = E.create(E.parse(['#########', '#@$~f f.#', '#########']));
  const first = E.move(state,'right');
  assert.equal(first.teleported,true);
  assert.equal(first.via,13);
  assert.equal(state.player,11);
  assert.deepEqual(state.boxes,[15]);
  assert.deepEqual(E.replay(state.level,'R'),state);
  E.undo(state);
  assert.deepEqual(state,E.create(state.level));
  assert.ok(E.replay(state.level,'RRRRR').won);
  const walk = E.create(E.parse(['########', '#@f $f.#', '########']));
  E.move(walk,'right');
  assert.equal(walk.player,10);
  assert.throws(()=>E.parse(['######','#@$f.#','######']));
});

test('a blocked exit rejects a push and stops a slide before entry', () => {
  const state = E.create(E.parse(['###########','#@$f    ..#','#  $   f  #','#         #','###########']));
  E.move(state,'right');
  for (const step of ['down','down','right']) E.move(state,step);
  assert.equal(E.move(state,'up').moved,false);
  assert.equal(state.pushes,1);
  const ice = E.create(E.parse(['############','#@$f    f..#','#  ~       #','#  $       #','#          #','############']));
  E.move(ice,'right');
  assert.equal(E.landing(ice,39,'up'),27);
  const draft = '     '+'     '+'@$f f'+'    .'+'     ';
  const room = E.custom(draft);
  assert.ok(room.par);
  const route = solve(room.rows).route;
  assert.equal(E.importRoom('CAT1-'+btoa(draft)+'-'+route).rival.pushes,room.par);
});

test('the opening requires switching sides, ringing the bell and clearing the fish exit', () => {
  assert.deepEqual(maps.slice(2,6).map(m=>m.par),[5,7,9,12]);
  assert.equal(solve(maps[2].rows.map(r=>r.replaceAll('o','#'))),null);
  assert.equal(solve(maps[3].rows.map(r=>r.replaceAll('!',' '))),null);
  assert.ok(maps.slice(2).every(m=>m.par>=5));
  for (const m of maps.filter(m=>m.rows.join('').includes('f'))) {
    assert.equal(solve(m.rows.map(r=>r.replaceAll('f',' '))),null,m.id);
  }
});

test('each distinct daily layout has an independently proven optimum', () => {
  const layouts=new Set(maps.map(m=>m.rows.join('/')));
  for (let i=0;i<365;i++) {
    const m=maps.daily(i), key=m.rows.join('/');
    assert(!layouts.has(key)); layouts.add(key);
    const answer=solve(m.rows);
    assert.equal(answer.pushes,m.par);
    const level=E.parse(m.rows);
    assert.equal(E.solve(E.create(level)).pushes,m.par);
    assert(E.replay(level,answer.route).won);
    assert.deepEqual(maps.daily(i+365).rows,m.rows);
  }
});

for (const [index, map] of maps.entries()) test(`level ${index + 1}: ${map.id} is solvable and undoable`, () => {
  const solution = solve(map.rows);
  assert.ok(solution, 'Every shipped level must have a proven solution.');
  const level = E.parse(map.rows), state = E.create(level);
  const directions = { U: 'up', R: 'right', D: 'down', L: 'left' };
  const hint = E.solve(state);
  assert.equal(hint.pushes,solution.pushes);
  assert.ok(E.replay(level,hint.route).won);
  for (const letter of solution.route) {
    assert.ok(!E.risks(state).some(r => r.direction === directions[letter]));
    assert.equal(E.move(state, directions[letter]).moved, true);
    assert.equal(E.deadlocked(state), false, 'A solvable route must not trigger a false deadlock.');
  }
  assert.equal(state.won, true);
  assert.equal(E.placed(state), level.goals.size);
  assert.equal(state.pushes, solution.pushes);
  assert.equal(solution.pushes, map.par, 'Three-bloom target must equal independently searched minimum pushes.');
  assert.deepEqual(E.replay(level, solution.route), state);
  while (state.history.length) E.undo(state);
  assert.deepEqual(state, E.create(level));
  console.log(`  # ${map.id}: ${solution.route.length} steps, ${solution.pushes} pushes, ${solution.states} solver states`);
});

}
module.exports = { solve };
