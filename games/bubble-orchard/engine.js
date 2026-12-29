/* Bubble Orchard — deterministic rules shared by browsers and node:test. */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.BubbleOrchard = api;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';
  const R = 18, WIDTH = 360, HEIGHT = 540, TOP = 24;
  const DY = Math.sqrt(3) * R, COLS = 10, ROWS = 14, LOSS_ROW = 13;
  const DANGER_Y = TOP + LOSS_ROW * DY + R;
  const SHOOTER = Object.freeze({ x: WIDTH / 2, y: 501 });
  const MAX_ANGLE = 1.32;
  const LEVELS = Object.freeze(Array.from({ length: 24 }, (_, i) => Object.freeze({
    level: i + 1, season: Math.floor(i / 6), rows: [4, 6, 7, 8][Math.floor(i / 6)] + (i % 6 >= 3 ? 1 : 0),
    colors: [3, 4, 5, 6][Math.floor(i / 6)],
    descent: [10, 10, 9, 9][Math.floor(i / 6)] - (i % 6 === 5 ? 1 : 0),
    par: 12 + Math.floor(i / 6) * 7 + i % 6,
    seed: (0x25babc + (i + 1) * 2654435761) >>> 0
  })));
  const copy = value => JSON.parse(JSON.stringify(value));
  const emptyGrid = () => Array.from({ length: ROWS }, () => Array(COLS).fill(-1));
  const rowLength = (r, phase = 0) => COLS - ((r + phase) & 1);
  const validCell = (r, c, phase = 0) => Number.isInteger(r) && Number.isInteger(c) && r >= 0 && r < ROWS && c >= 0 && c < rowLength(r, phase);
  const center = (r, c, phase = 0) => ({ x: R + c * R * 2 + ((r + phase) & 1) * R, y: TOP + r * DY });
  function neighbors(r, c, phase = 0) {
    const offset = ((r + phase) & 1) ? 0 : -1;
    return [[r, c - 1], [r, c + 1], [r - 1, c + offset], [r - 1, c + offset + 1],
      [r + 1, c + offset], [r + 1, c + offset + 1]]
      .filter(([nr, nc]) => validCell(nr, nc, phase));
  }
  function cells(grid, phase = 0) {
    const result = [];
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < rowLength(r, phase); c++) {
      if (grid[r][c] >= 0) result.push({ r, c, color: grid[r][c] });
    }
    return result;
  }
  function cluster(grid, r, c, phase = 0, sameColor = true) {
    if (!validCell(r, c, phase) || grid[r][c] < 0) return [];
    const color = grid[r][c], found = [], visited = new Set([r * COLS + c]);
    const todo = [[r, c]];
    while (todo.length) {
      const [nr, nc] = todo.pop();
      found.push({ r: nr, c: nc, color: grid[nr][nc] });
      for (const [ar, ac] of neighbors(nr, nc, phase)) {
        const id = ar * COLS + ac;
        if (!visited.has(id) && grid[ar][ac] >= 0 && (!sameColor || grid[ar][ac] === color)) {
          visited.add(id); todo.push([ar, ac]);
        }
      }
    }
    return found;
  }
  function floating(grid, phase = 0) {
    const supported = new Set(), todo = [];
    for (let c = 0; c < rowLength(0, phase); c++) if (grid[0][c] >= 0) {
      supported.add(c); todo.push([0, c]);
    }
    while (todo.length) {
      const [r, c] = todo.pop();
      for (const [nr, nc] of neighbors(r, c, phase)) {
        const id = nr * COLS + nc;
        if (grid[nr][nc] >= 0 && !supported.has(id)) { supported.add(id); todo.push([nr, nc]); }
      }
    }
    return cells(grid, phase).filter(p => !supported.has(p.r * COLS + p.c));
  }
  function settle(grid, phase, cell, color, exchange = null) {
    if (!cell || !validCell(cell.r, cell.c, phase) || grid[cell.r][cell.c] !== -1 || !Number.isInteger(color) || color < 0 || color > 5) return null;
    if (cell.r !== 0 && !neighbors(cell.r, cell.c, phase).some(([r, c]) => grid[r][c] >= 0)) return null;
    const next = grid.map(row => row.slice());
    if (exchange) {
      if (!neighbors(cell.r, cell.c, phase).some(([r,c])=>r===exchange.r && c===exchange.c) ||
          next[exchange.r][exchange.c] < 0 || next[exchange.r][exchange.c] === color) return null;
      next[cell.r][cell.c] = next[exchange.r][exchange.c];
      next[exchange.r][exchange.c] = color;
    } else next[cell.r][cell.c] = color;
    // Resolve both differently coloured roots before detaching unsupported
    // fruit. Removing one group early can turn the other into a false drop.
    const matched = [];
    for (const p of exchange ? [cell,exchange] : [cell]) {
      const group = cluster(next, p.r, p.c, phase);
      if (group.length >= 3) matched.push(...group);
    }
    for (const p of matched) next[p.r][p.c] = -1;
    const dropped = matched.length ? floating(next, phase) : [];
    for (const p of dropped) next[p.r][p.c] = -1;
    return { grid: next, matched, dropped };
  }
  function nextRandom(state) {
    let x = state.rng >>> 0;
    x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
    state.rng = x >>> 0 || 0x193a4f;
    return state.rng / 4294967296;
  }
  function config(state) {
    if (state.mode === 'campaign') return LEVELS[state.level - 1];
    return { rows: Math.min(8, 4 + Math.floor((state.wave - 1) / 3)), colors: Math.min(6, 3 + Math.floor((state.wave - 1) / 3)),
      descent: Math.max(5, 9 - Math.floor((state.wave - 1) / 3)), par: 18, season: (state.wave - 1) % 4 };
  }
  function pickColor(state) {
    const palette = [...new Set(cells(state.grid, state.phase).map(p => p.color))].sort();
    return palette.length ? palette[Math.floor(nextRandom(state) * palette.length)] : 0;
  }
  function grow(state) {
    const cfg = config(state), grid = emptyGrid();
    for (let r = 0; r < cfg.rows; r++) for (let c = 0; c < rowLength(r, state.phase); c++) {
      let color = Math.floor(nextRandom(state) * cfg.colors);
      const parents = neighbors(r, c, state.phase).filter(([nr, nc]) => nr < r && grid[nr][nc] >= 0);
      if (parents.length && nextRandom(state) < 0.24) {
        const [pr, pc] = parents[Math.floor(nextRandom(state) * parents.length)]; color = grid[pr][pc];
      } else if (c > 0 && nextRandom(state) < 0.28) color = grid[r][c - 1];
      grid[r][c] = color;
      if (r === cfg.rows - 1 && (c + state.level + state.wave) % 5 === 0) grid[r][c] = -1;
    }
    state.grid = grid; state.graft = false;
    state.current = pickColor(state); state.next = pickColor(state);
  }
  function createGame(options = {}) {
    const mode = options.mode === 'endless' ? 'endless' : 'campaign';
    const level = Number.isInteger(options.level) ? Math.max(1, Math.min(24, options.level)) : 1;
    const seed = (Number.isInteger(options.seed) ? options.seed : mode === 'campaign' ? LEVELS[level - 1].seed : 0x157ab25) >>> 0 || 1;
    const state = { version: 1, mode, level, wave: 1, seed, rng: seed, phase: 0, grid: emptyGrid(), status: 'playing',
      current: 0, next: 0, score: 0, shots: 0, turnShots: 0, removed: 0, fallen: 0, undos: 2, history: null };
    grow(state);
    return state;
  }
  function traceShot(state, requestedAngle) {
    if (!Number.isFinite(requestedAngle)) return null;
    const angle = Math.max(-MAX_ANGLE, Math.min(MAX_ANGLE, requestedAngle));
    let vx = Math.sin(angle), vy = -Math.cos(angle), x = SHOOTER.x, y = SHOOTER.y;
    const points = [{ x, y }], bubbles = cells(state.grid, state.phase);
    let bounces = 0;
    for (let step = 0; step < 20; step++) {
      const topT = (TOP - y) / vy;
      const wallT = Math.abs(vx) < 1e-10 ? Infinity : ((vx > 0 ? WIDTH - R : R) - x) / vx;
      let t = topT, hit = 'ceiling', target = null;
      if (wallT >= -1e-8 && wallT < t) { t = Math.max(0, wallT); hit = 'wall'; }
      for (const p of bubbles) {
        const q = center(p.r, p.c, state.phase), dx = x - q.x, dy = y - q.y;
        const b = dx * vx + dy * vy, c = dx * dx + dy * dy - 4 * R * R;
        const discriminant = b * b - c;
        if (discriminant < -1e-8) continue;
        const contact = -b - Math.sqrt(Math.max(0, discriminant));
        if (contact >= -1e-7 && contact <= t + 1e-7) { t = Math.max(0, contact); hit = 'bubble'; target = p; }
      }
      x += vx * t; y += vy * t;
      points.push({ x, y });
      if (hit === 'wall') { vx = -vx; bounces++; continue; }
      const candidates = hit === 'ceiling'
        ? Array.from({ length: rowLength(0, state.phase) }, (_, c) => [0, c])
        : neighbors(target.r, target.c, state.phase);
      const options = candidates.filter(([r, c]) => state.grid[r][c] < 0)
        .map(([r, c]) => { const p = center(r, c, state.phase); return { r, c, distance: Math.hypot(p.x - x, p.y - y) }; })
        .filter(p => p.distance <= 2 * R + 0.01)
        .sort((a, b) => a.distance - b.distance || b.r - a.r || a.c - b.c);
      const cell = options.length ? { r: options[0].r, c: options[0].c } : null;
      return { angle, points, hit, target, cell, bounces };
    }
    return null;
  }
  function descend(state) {
    const next = emptyGrid(), oldPhase = state.phase;
    state.phase ^= 1;
    for (const p of cells(state.grid, oldPhase)) if (p.r + 1 < ROWS) next[p.r + 1][p.c] = p.color;
    const palette = [...new Set(cells(state.grid, oldPhase).map(p => p.color))].sort();
    for (let c = 0; c < rowLength(0, state.phase); c++) {
      next[0][c] = c > 0 && nextRandom(state) < 0.55 ? next[0][c - 1] : palette[Math.floor(nextRandom(state) * palette.length)] ?? 0;
    }
    state.grid = next;
    state.turnShots = 0;
  }
  function snapshot(state) {
    const next = copy(state); next.history = null; return next;
  }
  function shoot(state, angle, graft = false) {
    if (state.status !== 'playing') return { state, accepted: false };
    const trace = traceShot(state, angle);
    if (!trace || !trace.cell) return { state, accepted: false, trace };
    const exchange = graft && state.graft && trace.target && trace.target.color !== state.current ? trace.target : null;
    const result = settle(state.grid, state.phase, trace.cell, state.current, exchange);
    if (!result) return { state, accepted: false, trace };
    const next = snapshot(state);
    next.history = snapshot(state);
    // Store one graft per successful bank shot. A graft cannot recharge itself.
    if (exchange) next.graft=false;
    else if (trace.bounces && result.matched.length) next.graft=true;
    next.grid = result.grid; next.shots++; next.turnShots++;
    next.removed += result.matched.length; next.fallen += result.dropped.length;
    next.score += result.matched.length * 10 + result.dropped.length * 20;
    let descended = false;
    // A final harvest wins before a scheduled descent or danger-line check.
    if (!cells(next.grid, next.phase).length) { next.status = 'won'; next.score += 150; }
    else {
      if (cells(next.grid, next.phase).some(p => p.r >= LOSS_ROW)) next.status = 'lost';
      else if (next.turnShots >= config(next).descent) { descend(next); descended = true; }
      if (cells(next.grid, next.phase).some(p => p.r >= LOSS_ROW)) next.status = 'lost';
      const available = new Set(cells(next.grid, next.phase).map(p => p.color));
      next.current = available.has(state.next) ? state.next : pickColor(next);
      next.next = pickColor(next);
    }
    return { state: next, accepted: true, trace, grafted:!!exchange, matched: result.matched, dropped: result.dropped, descended };
  }
  function swap(state) {
    if (state.status !== 'playing') return state;
    const next = copy(state); [next.current, next.next] = [next.next, next.current]; return next;
  }
  function pause(state, paused = true) {
    if (paused && state.status === 'playing') return { ...state, status: 'paused' };
    if (!paused && state.status === 'paused') return { ...state, status: 'playing' };
    return state;
  }
  function undo(state) {
    if (!state.history || state.undos <= 0 || state.status === 'won' || state.status === 'paused') return state;
    const next = snapshot(state.history); next.undos = state.undos - 1; next.status = 'playing'; return next;
  }
  function restart(state) { return createGame({ mode: state.mode, level: state.level, seed: state.seed }); }
  function advance(state) {
    if (state.status !== 'won') return state;
    if (state.mode === 'campaign') return state.level < 24 ? createGame({ level: state.level + 1 }) : state;
    const next = snapshot(state);
    next.wave++; next.phase = 0; next.status = 'playing'; next.shots = 0; next.turnShots = 0; next.undos = 2;
    grow(next); return next;
  }
  function stars(state) { return state.status === 'won' ? state.shots <= config(state).par ? 3 : state.shots <= config(state).par * 1.6 ? 2 : 1 : 0; }
  function restore(value) {
    try {
      const data = typeof value === 'string' ? JSON.parse(value) : copy(value);
      function valid(s, history = false) {
        if (!s || s.version !== 1 || !['campaign', 'endless'].includes(s.mode) || !['playing', 'paused', 'won', 'lost'].includes(s.status)) return false;
        if (s.graft!==undefined && typeof s.graft!=='boolean') return false;
        const integer = (k, low, high) => Number.isSafeInteger(s[k]) && s[k] >= low && s[k] <= high;
        if (!integer('level', 1, 24) || !integer('wave', 1, 100000) || !integer('phase', 0, 1) || !integer('seed', 1, 0xffffffff) || !integer('rng', 1, 0xffffffff)) return false;
        if (!['score', 'shots', 'removed', 'fallen'].every(k => integer(k, 0, 1000000000)) || !integer('turnShots', 0, config(s).descent) || !integer('undos', 0, 2)) return false;
        if (!integer('current', 0, config(s).colors - 1) || !integer('next', 0, config(s).colors - 1)) return false;
        if (!Array.isArray(s.grid) || s.grid.length !== ROWS) return false;
        for (let r = 0; r < ROWS; r++) {
          if (!Array.isArray(s.grid[r]) || s.grid[r].length !== COLS) return false;
          for (let c = 0; c < COLS; c++) if (!Number.isInteger(s.grid[r][c]) || s.grid[r][c] < -1 || s.grid[r][c] >= config(s).colors || (!validCell(r, c, s.phase) && s.grid[r][c] !== -1)) return false;
        }
        const list = cells(s.grid, s.phase), danger = list.some(p => p.r >= LOSS_ROW);
        if ((s.status === 'won') !== (list.length === 0) || (s.status === 'lost') !== danger || floating(s.grid, s.phase).length) return false;
        if (history) return !s.history && s.status === 'playing';
        return !s.history || (valid(s.history, true) && s.history.mode === s.mode && s.history.level === s.level && s.history.wave === s.wave && s.history.shots + 1 === s.shots);
      }
      return valid(data) ? data : null;
    } catch { return null; }
  }
  return Object.freeze({ R, WIDTH, HEIGHT, TOP, DY, COLS, ROWS, LOSS_ROW, DANGER_Y, SHOOTER, MAX_ANGLE, LEVELS,
    emptyGrid, rowLength, validCell, center, neighbors, cells, cluster, floating, settle, config,
    createGame, traceShot, shoot, swap, pause, undo, restart, advance, stars, restore });
});
