(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MazeMuncher = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const WIDTH = 23, HEIGHT = 23, TUNNEL_Y = 11, LEVELS = 12, STEP = 20;
  const DIRS = Object.freeze({ up: [0, -1], left: [-1, 0], down: [0, 1], right: [1, 0] });
  const ORDER = ['up', 'left', 'down', 'right'];
  const OPPOSITE = { up: 'down', down: 'up', left: 'right', right: 'left' };
  const index = (x, y) => y * WIDTH + x;
  const same = (a, b) => a.x === b.x && a.y === b.y;
  function random(seed) {
    let value = seed >>> 0;
    return () => { value = (Math.imul(value, 1664525) + 1013904223) >>> 0; return value / 4294967296; };
  }
  function roll(state) {
    state.rng = (Math.imul(state.rng, 1664525) + 1013904223) >>> 0;
    return state.rng / 4294967296;
  }
  function buildLevel(seed, level) {
    if (!Number.isInteger(level) || level < 1 || level > LEVELS) throw new RangeError('Invalid level');
    const rnd = random((seed ^ Math.imul(level, 2654435761)) >>> 0);
    const grid = Array.from({ length: HEIGHT }, () => Array(WIDTH).fill('#'));
    const stack = [{ x: 11, y: 21 }];
    grid[21][11] = ' ';
    while (stack.length) {
      const a = stack[stack.length - 1];
      const candidates = ORDER.map(d => ({ x: a.x + DIRS[d][0] * 2, y: a.y + DIRS[d][1] * 2 }))
        .filter(b => b.x > 0 && b.x < WIDTH - 1 && b.y > 0 && b.y < HEIGHT - 1 && grid[b.y][b.x] === '#');
      if (!candidates.length) { stack.pop(); continue; }
      const b = candidates[Math.floor(rnd() * candidates.length)];
      grid[(a.y + b.y) / 2][(a.x + b.x) / 2] = ' ';
      grid[b.y][b.x] = ' ';
      stack.push(b);
    }
    // Braid the spanning maze: every dead end gains an exit, then add a few loops.
    for (let y = 1; y < HEIGHT - 1; y += 2) for (let x = 1; x < WIDTH - 1; x += 2) {
      const valid = ORDER.filter(d => x + DIRS[d][0] * 2 > 0 && x + DIRS[d][0] * 2 < WIDTH - 1 &&
        y + DIRS[d][1] * 2 > 0 && y + DIRS[d][1] * 2 < HEIGHT - 1);
      const closed = valid.filter(d => grid[y + DIRS[d][1]][x + DIRS[d][0]] === '#');
      if (closed.length && (valid.length - closed.length <= 1 || rnd() < .16)) {
        const d = closed[Math.floor(rnd() * closed.length)];
        grid[y + DIRS[d][1]][x + DIRS[d][0]] = ' ';
      }
    }
    grid[TUNNEL_Y][0] = grid[TUNNEL_Y][WIDTH - 1] = ' ';
    const homes = [{ x: 9, y: 11 }, { x: 11, y: 9 }, { x: 13, y: 11 }, { x: 11, y: 13 }];
    const spawn = { x: 11, y: 21 };
    const pellets = grid.flatMap(row => row.map(c => c === ' ' ? 1 : 0));
    [spawn, ...homes].forEach(p => { pellets[index(p.x, p.y)] = 0; });
    for (const [x, y] of [[1, 1], [21, 1], [1, 21], [21, 21]]) pellets[index(x, y)] = 2;
    return { grid: grid.map(row => row.join('')), spawn, homes, pellets, total: pellets.filter(Boolean).length };
  }
  function walkable(map, x, y) {
    return Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0 && x < WIDTH && y < HEIGHT && map.grid[y][x] !== '#';
  }
  function nextCell(map, x, y, dir) {
    if (!ORDER.includes(dir) || !walkable(map, x, y)) return null;
    let nx = x + DIRS[dir][0], ny = y + DIRS[dir][1];
    if (y === TUNNEL_Y && ny === TUNNEL_Y) {
      if (nx < 0) nx = WIDTH - 1;
      if (nx >= WIDTH) nx = 0;
    }
    return walkable(map, nx, ny) ? { x: nx, y: ny } : null;
  }
  function neighbors(map, cell) {
    return ORDER.map(dir => ({ dir, cell: nextCell(map, cell.x, cell.y, dir) })).filter(item => item.cell);
  }
  function distances(map, target) {
    const result = Array(WIDTH * HEIGHT).fill(Infinity);
    if (!walkable(map, target.x, target.y)) return result;
    const queue = [target]; result[index(target.x, target.y)] = 0;
    for (let cursor = 0; cursor < queue.length; cursor++) {
      const a = queue[cursor], distance = result[index(a.x, a.y)] + 1;
      for (const { cell } of neighbors(map, a)) if (result[index(cell.x, cell.y)] === Infinity) {
        result[index(cell.x, cell.y)] = distance; queue.push(cell);
      }
    }
    return result;
  }
  function pathCells(map, from, target, d = distances(map, target)) {
    let current = { x: from.x, y: from.y };
    if (!Number.isFinite(d[index(current.x, current.y)])) return null;
    const cells = [current];
    while (!same(current, target)) {
      const found = neighbors(map, current).find(n => d[index(n.cell.x, n.cell.y)] < d[index(current.x, current.y)]);
      if (!found) return null;
      current = found.cell;
      cells.push({ ...current, dir: found.dir });
    }
    return cells;
  }
  function shortestPath(map, from, target) {
    const cells = pathCells(map, from, target);
    return cells && cells.slice(1).map(cell => cell.dir);
  }
  function actor(cell, dir) { return { x: cell.x, y: cell.y, dir, to: null, progress: 0 }; }
  function resetActors(state) {
    state.player = actor(state.map.spawn, 'left');
    state.queued = null;
    state.lure = null;
    state.path = null;
    state.invincibleMs = 2600;
    state.powerMs = 0; state.chain = 0;
    state.enemies = state.map.homes.map((home, id) => ({ ...actor(home, ORDER[id]), id,
      mode: 'hunt', releaseMs: 1600 + id * 1400 }));
  }
  function installLevel(state, level) {
    state.level = level;
    state.bait = true;
    state.map = buildLevel(state.seed, level);
    state.pellets = state.map.pellets.slice();
    state.remaining = state.map.total;
    state.levelMs = 0; state.remainder = 0;
    resetActors(state);
  }
  function createGame(seed = 20261201, firstLevel = 1) {
    const state = { version: 1, seed: seed >>> 0, rng: seed >>> 0, phase: 'ready', score: 0,
      lives: 4, totalMs: 0, captures: 0, remainder: 0 };
    installLevel(state, firstLevel);
    return state;
  }
  function start(state) { if (state.phase === 'ready' || state.phase === 'paused') state.phase = 'playing'; }
  function pause(state) { if (state.phase === 'playing') { state.phase = 'paused'; state.remainder = 0; } }
  function queueTurn(state, dir) {
    if (!ORDER.includes(dir) || state.phase !== 'playing') return;
    if (state.path?.length === 1 && !nextCell(state.map, state.player.x, state.player.y, dir)) return;
    state.path = null;
    state.queued = dir;
  }
  function setDestination(state, target) {
    const { map, player } = state;
    if (!target || !walkable(map, target.x, target.y)) return false;
    const d = distances(map, target);
    const back = d[index(player.x, player.y)] + player.progress;
    if (!Number.isFinite(back)) return false;
    // Between two centres, compare both ways out, including the fractional step.
    if (player.to && back < d[index(player.to.x, player.to.y)] + (1 - player.progress)) reverse(player);
    const cells = pathCells(map, player.to || player, target, d);
    if (player.to) cells.unshift({ x: player.x, y: player.y });
    state.queued = null;
    state.path = cells;
    return true;
  }
  function walkTo(state, target) {
    return state.phase === 'playing' && setDestination(state, target);
  }
  function nextLevel(state) {
    if (state.phase !== 'clear' || state.level >= LEVELS) return false;
    if (state.level % 2 === 0) state.lives = Math.min(6, state.lives + 1);
    installLevel(state, state.level + 1); state.phase = 'playing';
    return true;
  }
  function restart(state) { return createGame(state.seed); }
  function playerSpeed(state) { return 5.2 + (state.level - 1) * .045; }
  function enemySpeed(state, enemy) {
    if (enemy.mode === 'return') return 8;
    return (3.55 + (state.level - 1) * .105) * (state.powerMs > 0 ? .63 : 1);
  }
  function position(a) {
    if (!a.to) return { x: a.x, y: a.y };
    let dx = a.to.x - a.x;
    if (dx > WIDTH / 2) dx -= WIDTH;
    if (dx < -WIDTH / 2) dx += WIDTH;
    return { x: (a.x + dx * a.progress + WIDTH) % WIDTH, y: a.y + (a.to.y - a.y) * a.progress };
  }
  function nearestCell(map, target, margin = 1) {
    let best = null, distance = Infinity;
    for (let y = margin; y < HEIGHT - margin; y++) for (let x = margin; x < WIDTH - margin; x++) if (walkable(map, x, y)) {
      const d = Math.abs(x - target.x) + Math.abs(y - target.y);
      if (d < distance) { distance = d; best = { x, y }; }
    }
    return best;
  }
  function project(state, count) {
    let result = { x: state.player.x, y: state.player.y };
    for (let i = 0; i < count; i++) {
      const next = nextCell(state.map, result.x, result.y, state.player.dir);
      if (!next) break;
      result = next;
    }
    return result;
  }
  const corners = [{ x: 1, y: 1 }, { x: 21, y: 1 }, { x: 21, y: 21 }, { x: 1, y: 21 }];
  function dropLure(state) {
    if (state.phase !== 'playing' || !state.bait || state.lure || state.powerMs) return false;
    const { x, y } = state.player;
    state.bait = false;
    state.lure = { x, y, ms: 4000 };
    return true;
  }
  function distracted(state, enemy) {
    return !!state.lure && !enemy.releaseMs && enemy.mode === 'hunt' && (enemy.id === 1 || enemy.id === 2);
  }
  function enemyTarget(state, enemy) {
    if (enemy.mode === 'return') return state.map.homes[enemy.id];
    if (distracted(state, enemy)) return { x: state.lure.x, y: state.lure.y };
    if (state.levelMs % 26000 < 5500) return corners[enemy.id];
    if (enemy.id === 0) return { x: state.player.x, y: state.player.y };
    if (enemy.id === 1) return project(state, 4);
    const d = distances(state.map, state.player);
    if (enemy.id === 2) {
      if (d[index(enemy.x, enemy.y)] < 4) return { x: state.player.x, y: state.player.y };
      const ahead = project(state, 3), delta = DIRS[state.player.dir] || [1, 0];
      const side = state.level % 2 ? 1 : -1;
      return nearestCell(state.map, { x: ahead.x + delta[1] * 3 * side, y: ahead.y - delta[0] * 3 * side });
    }
    if (d[index(enemy.x, enemy.y)] <= 6) return corners.reduce((a, b) => d[index(a.x, a.y)] > d[index(b.x, b.y)] ? a : b);
    return { x: state.player.x, y: state.player.y };
  }
  function enemyDirection(state, enemy) {
    const target = state.powerMs > 0 && enemy.mode !== 'return' ? state.player : enemyTarget(state, enemy);
    const d = distances(state.map, target);
    let choices = neighbors(state.map, enemy);
    const forward = choices.filter(n => n.dir !== OPPOSITE[enemy.dir]);
    if (forward.length && enemy.mode !== 'return') choices = forward;
    const flee = state.powerMs > 0 && enemy.mode !== 'return';
    let best = flee ? -Infinity : Infinity, ties = [];
    for (const choice of choices) {
      const value = d[index(choice.cell.x, choice.cell.y)];
      if ((flee && value > best) || (!flee && value < best)) { best = value; ties = [choice]; }
      else if (value === best) ties.push(choice);
    }
    return ties.length ? ties[Math.floor(roll(state) * ties.length)].dir : null;
  }
  function reverse(a) {
    if (a.to && a.progress <= 1e-9) {
      a.to = null; a.progress = 0;
    } else if (a.to) {
      const old = { x: a.x, y: a.y }; a.x = a.to.x; a.y = a.to.y;
      a.to = old; a.progress = 1 - a.progress;
    }
    a.dir = OPPOSITE[a.dir];
  }
  function collect(state, events) {
    const i = index(state.player.x, state.player.y), value = state.pellets[i];
    if (!value) return;
    state.pellets[i] = 0; state.remaining--; state.score += value === 2 ? 50 : 10;
    if (!state.bait && (state.map.total - state.remaining) % 64 === 0) {
      state.bait = true;
      events.push('recharge');
    }
    if (value === 2) {
      state.lure = null;
      state.powerMs = 8600 - (state.level - 1) * 150; state.chain = 0;
      state.enemies.filter(e => e.mode === 'hunt' && !e.releaseMs).forEach(reverse);
      events.push('power');
    }
    if (!state.remaining) {
      state.path = null;
      state.score += state.lives * 100;
      state.phase = state.level === LEVELS ? 'won' : 'clear';
      events.push(state.phase);
    }
  }
  function moveActor(state, a, amount, choose, onArrival) {
    let guard = 0;
    while (amount > 1e-9 && state.phase === 'playing' && guard++ < 8) {
      if (!a.to) {
        const dir = choose();
        if (!dir) return;
        const to = nextCell(state.map, a.x, a.y, dir);
        if (!to) return;
        a.dir = dir; a.to = to; a.progress = 0;
      }
      const moved = Math.min(amount, 1 - a.progress);
      a.progress += moved; amount -= moved;
      if (a.progress >= 1 - 1e-9) {
        a.x = a.to.x; a.y = a.to.y; a.to = null; a.progress = 0;
        if (onArrival && onArrival() === false) return;
      }
    }
  }
  function collide(state, events) {
    if (state.phase !== 'playing') return;
    const p = position(state.player);
    for (const enemy of state.enemies) {
      if (enemy.mode === 'return' || enemy.releaseMs > 0) continue;
      const e = position(enemy);
      const dx = Math.min(Math.abs(e.x - p.x), WIDTH - Math.abs(e.x - p.x));
      if (dx * dx + (e.y - p.y) ** 2 > .62 ** 2) continue;
      if (state.powerMs > 0) {
        enemy.mode = 'return'; state.score += 200 * 2 ** Math.min(state.chain++, 3); state.captures++;
        events.push('capture');
      } else if (state.invincibleMs <= 0) {
        state.lives--;
        if (state.lives <= 0) { state.path = null; state.phase = 'lost'; events.push('lost'); }
        else { resetActors(state); events.push('hit'); }
        return; // A contact cluster is one hit, never several lost lives.
      }
    }
  }
  function tick(state, events) {
    if (state.lure && (state.lure.ms -= STEP) <= 0) state.lure = null;
    state.totalMs += STEP; state.levelMs += STEP;
    state.powerMs = Math.max(0, state.powerMs - STEP);
    state.invincibleMs = Math.max(0, state.invincibleMs - STEP);
    moveActor(state, state.player, playerSpeed(state) * STEP / 1000, () => {
      // The first cell is the current one. Keep it alone to wait at the destination.
      if (state.path) return state.path[1]?.dir;
      if (state.queued && nextCell(state.map, state.player.x, state.player.y, state.queued)) {
        state.player.dir = state.queued; state.queued = null;
      }
      return state.player.dir;
    }, () => {
      if (state.path) state.path.shift();
      collect(state, events);
    });
    if (state.phase !== 'playing') return;
    for (const enemy of state.enemies) {
      if (enemy.releaseMs > 0) { enemy.releaseMs = Math.max(0, enemy.releaseMs - STEP); continue; }
      if (enemy.mode === 'return' && !enemy.to && same(enemy, state.map.homes[enemy.id])) {
        enemy.mode = 'hunt'; enemy.releaseMs = 1800; continue;
      }
      moveActor(state, enemy, enemySpeed(state, enemy) * STEP / 1000, () => enemyDirection(state, enemy), () => {
        if (enemy.mode === 'return' && same(enemy, state.map.homes[enemy.id])) {
          enemy.mode = 'hunt'; enemy.releaseMs = 1800; return false;
        }
      });
    }
    collide(state, events);
  }
  function advance(state, milliseconds) {
    const events = [];
    if (state.phase !== 'playing' || !Number.isFinite(milliseconds) || milliseconds <= 0) return events;
    state.remainder += Math.min(milliseconds, 60000);
    while (state.remainder >= STEP && state.phase === 'playing') {
      state.remainder -= STEP; tick(state, events);
    }
    if (state.phase !== 'playing') state.remainder = 0;
    return events;
  }
  function escapePath(state) {
    const d = distances(state.map, state.player);
    let target = null, best = Infinity;
    state.pellets.forEach((value, i) => {
      if (value === 2 && d[i] < best) { best = d[i]; target = { x: i % WIDTH, y: Math.floor(i / WIDTH) }; }
    });
    if (!target) target = { x: state.player.x < WIDTH / 2 ? 0 : WIDTH - 1, y: TUNNEL_Y };
    return pathCells(state.map, state.player, target);
  }
  function serialize(state) {
    const { map, path, ...data } = state;
    if (path) {
      const { x, y } = path[path.length - 1];
      data.destination = { x, y };
    }
    return JSON.stringify(data);
  }
  function restore(raw) {
    try {
      if (typeof raw !== 'string' || raw.length > 200000) return null;
      const data = JSON.parse(raw);
      const integer = (n, min, max) => Number.isInteger(n) && n >= min && n <= max;
      const number = (n, min, max) => Number.isFinite(n) && n >= min && n <= max;
      if (!data || data.version !== 1 || !integer(data.seed, 0, 4294967295) || !integer(data.rng, 0, 4294967295) ||
        !integer(data.level, 1, LEVELS) || !integer(data.lives, 0, 6) || !integer(data.score, 0, 100000000) ||
        !integer(data.captures, 0, 1000000) || !integer(data.totalMs, 0, 1000000000) ||
        !integer(data.levelMs, 0, data.totalMs) || !number(data.powerMs, 0, 8600) ||
        !number(data.invincibleMs, 0, 2600) || !integer(data.chain, 0, 1000000) ||
        !number(data.remainder, 0, STEP) || !['ready', 'playing', 'paused', 'clear', 'lost', 'won'].includes(data.phase) ||
        (data.queued !== null && !ORDER.includes(data.queued))) return null;
      const state = createGame(data.seed); installLevel(state, data.level);
      if (data.bait !== undefined && typeof data.bait !== 'boolean') return null;
      state.bait = data.bait ?? true;
      if (data.lure != null) {
        const { x, y, ms } = data.lure;
        if (data.powerMs || !walkable(state.map, x, y) || !integer(ms, 1, 4000)) return null;
        state.lure = { x, y, ms };
      }
      if (!Array.isArray(data.pellets) || data.pellets.length !== WIDTH * HEIGHT || data.pellets.some((value, i) =>
        value !== 0 && value !== state.map.pellets[i])) return null;
      const remaining = data.pellets.filter(Boolean).length;
      if (remaining !== data.remaining || (data.phase === 'lost') !== (data.lives === 0) ||
        (['clear', 'won'].includes(data.phase)) !== (remaining === 0) ||
        (data.phase === 'won' && data.level !== LEVELS) || (data.phase === 'clear' && data.level === LEVELS)) return null;
      function validActor(a) {
        if (!a || !walkable(state.map, a.x, a.y) || !ORDER.includes(a.dir) || !number(a.progress, 0, 1 - Number.EPSILON)) return false;
        if (!a.to) return a.to === null && a.progress === 0;
        const next = nextCell(state.map, a.x, a.y, a.dir);
        return next && same(next, a.to);
      }
      if (!validActor(data.player) || !Array.isArray(data.enemies) || data.enemies.length !== 4 ||
        data.enemies.some((a, id) => !validActor(a) || a.id !== id || !['hunt', 'return'].includes(a.mode) ||
          !number(a.releaseMs, 0, 10000))) return null;
      const copyActor = a => ({ x: a.x, y: a.y, dir: a.dir, to: a.to ? { x: a.to.x, y: a.to.y } : null, progress: a.progress });
      for (const key of ['rng', 'phase', 'score', 'lives', 'totalMs', 'levelMs', 'captures', 'remaining', 'queued', 'powerMs', 'chain', 'invincibleMs']) state[key] = data[key];
      state.player = copyActor(data.player);
      if (data.destination !== undefined && (state.queued || !['playing', 'paused'].includes(state.phase) ||
        !setDestination(state, data.destination))) return null;
      state.enemies = data.enemies.map(a => ({ ...copyActor(a), id: a.id, mode: a.mode, releaseMs: a.releaseMs }));
      state.pellets = data.pellets.slice(); state.remainder = 0;
      if (state.phase === 'playing') state.phase = 'paused';
      return state;
    } catch { return null; }
  }
  return Object.freeze({ WIDTH, HEIGHT, TUNNEL_Y, LEVELS, STEP, DIRS, index, buildLevel, walkable, nextCell,
    neighbors, distances, shortestPath, nearestCell, createGame, start, pause, queueTurn, walkTo, nextLevel, restart,
    playerSpeed, enemySpeed, position, enemyTarget, enemyDirection, dropLure, distracted, advance, escapePath, serialize, restore });
});
