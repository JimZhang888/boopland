(function (root) {
  'use strict';
  const DIRECTIONS = Object.freeze({ up: [0, -1], right: [1, 0], down: [0, 1], left: [-1, 0] });
  const LETTERS = Object.freeze({ up: 'U', right: 'R', down: 'D', left: 'L' });

  function parse(rows) {
    if (!Array.isArray(rows) || rows.length < 3) throw new Error('A board needs at least three rows.');
    const width = Math.max(...rows.map(row => row.length));
    const height = rows.length;
    const floors = new Set(), goals = new Set(), boxes = [], tunnels = new Set(), bells = new Set(), gates = new Set();
    const ice = new Set(), arrows = new Map(), pads = [];
    let player = -1;
    rows.forEach((row, y) => {
      for (let x = 0; x < width; x++) {
        const tile = row[x] || '#', position = y * width + x;
        if (!'# .$@*+o!=~^>v<f'.includes(tile)) throw new Error('Unknown tile: ' + tile);
        if (tile === '#') continue;
        floors.add(position);
        if (tile === 'f') pads.push(position);
        if (tile === '~') ice.add(position);
        if ('^>v<'.includes(tile)) arrows.set(position, Object.keys(DIRECTIONS)['^>v<'.indexOf(tile)]);
        if (tile === 'o') tunnels.add(position);
        if (tile === '!') bells.add(position);
        if (tile === '=') gates.add(position);
        if ('.*+'.includes(tile)) goals.add(position);
        if (tile === '$' || tile === '*') boxes.push(position);
        if (tile === '@' || tile === '+') {
          if (player !== -1) throw new Error('Only one cat is allowed.');
          player = position;
        }
      }
    });
    if (player < 0 || !boxes.length || goals.size !== boxes.length) throw new Error('Cat, boxes and matching goals are required.');
    if (pads.length && pads.length !== 2) throw new Error('Fish mats come in pairs.');
    const portals = new Map(pads.map((cell,i) => [cell,pads[1-i]]));
    const level = { width, height, floors, goals, boxes, player, tunnels, bells, gates, ice, arrows, portals };
    // Optimistic pushes: gates can be open, and a second box could stop a
    // slide on any ice cell. Distances remain admissible even in mixed rooms.
    const reverse = new Map([...floors].map(p => [p, []]));
    for (const p of floors) for (const d of Object.keys(DIRECTIONS)) {
      const next = neighbor(level, p, d);
      if (tunnels.has(p) || !floors.has(2 * p - next) || next < 0) continue;
      let dest = next;
      while (floors.has(dest) && !tunnels.has(dest) && (!arrows.has(dest) || arrows.get(dest) === d)) {
        reverse.get(portals.get(dest) ?? dest).push(p);
        if (!ice.has(dest)) break;
        dest = neighbor(level, dest, d);
      }
    }
    level.safe = new Set();
    level.dist = [...goals].map(goal => {
      const q = [goal], dist = new Map([[goal, 0]]);
      for (const pos of q) {
        level.safe.add(pos);
        for (const p of reverse.get(pos)) if (!dist.has(p)) {
          dist.set(p, dist.get(pos) + 1); q.push(p);
        }
      }
      return dist;
    });
    return level;
  }

  function neighbor(level, position, direction) {
    const vector = DIRECTIONS[direction];
    if (!vector || position < 0) return -1;
    const x = position % level.width + vector[0], y = Math.floor(position / level.width) + vector[1];
    return x >= 0 && x < level.width && y >= 0 && y < level.height ? y * level.width + x : -1;
  }

  function create(level) {
    return { level, player: level.player, boxes: [...level.boxes], moves: 0, pushes: 0, history: [], won: false, gateOpen: false };
  }

  function passable(state, position, crate = false) {
    const level = state.level;
    return level.floors.has(position) && (!level.gates.has(position) || state.gateOpen) && (!crate || !level.tunnels.has(position));
  }

  // Shortest walking route only: crates stay in place, including those on bells.
  function walkPath(state, target) {
    const boxes = new Set(state.boxes);
    if (state.won || !passable(state, target) || boxes.has(target)) return null;
    const previous = new Map([[state.player, null]]), queue = [state.player];
    for (let i = 0; i < queue.length; i++) {
      const cell = queue[i];
      if (cell === target) {
        const path = [];
        for (let step = previous.get(cell); step; step = previous.get(step.cell)) path.push(step.direction);
        return path.reverse();
      }
      for (const direction of Object.keys(DIRECTIONS)) {
        const next = neighbor(state.level, cell, direction);
        if (previous.has(next) || boxes.has(next) || !passable(state, next)) continue;
        previous.set(next, { cell, direction }); queue.push(next);
      }
    }
    return null;
  }

  function entry(state, box, direction) {
    const canEnter = p => passable(state, p, true) && !state.boxes.includes(p)
      && (!state.level.arrows.has(p) || state.level.arrows.get(p) === direction)
      && !state.boxes.includes(state.level.portals.get(p));
    let dest = neighbor(state.level, box, direction);
    if (!canEnter(dest)) return -1;
    while (state.level.ice.has(dest)) {
      const next = neighbor(state.level, dest, direction);
      if (!canEnter(next)) break;
      dest = next;
    }
    return dest;
  }

  function landing(state, box, direction) {
    const tile = entry(state, box, direction);
    return state.level.portals.get(tile) ?? tile;
  }

  // Each option walks around stationary crates, then makes exactly one legal push.
  function sides(state, box) {
    if (state.won || !state.boxes.includes(box)) return [];
    const result = [], directions = Object.keys(DIRECTIONS);
    for (const [i, direction] of directions.entries()) {
      const end = landing(state, box, direction);
      if (end < 0) continue;
      const behind = neighbor(state.level, box, directions[(i + 2) % 4]);
      const path = walkPath(state, behind);
      if (path) result.push({ box, direction, behind, path, end, arrow: neighbor(state.level, box, direction) });
    }
    return result;
  }

  function move(state, direction) {
    if (state.won || !DIRECTIONS[direction]) return { moved: false };
    const target = neighbor(state.level, state.player, direction);
    if (!passable(state, target)) return { moved: false };
    const box = state.boxes.indexOf(target);
    const via = box >= 0 ? entry(state, target, direction) : -1;
    const destination = state.level.portals.get(via) ?? via;
    if (box >= 0 && destination < 0) return { moved: false };
    const wasOpen = state.gateOpen;
    state.history.push({ player: state.player, box, from: target, direction, pushes: state.pushes, gateOpen: wasOpen });
    state.player = target;
    state.moves++;
    if (box >= 0) {
      state.boxes[box] = destination; state.pushes++;
      if (state.level.bells.has(destination)) state.gateOpen = true;
    }
    state.won = state.boxes.every(position => state.level.goals.has(position));
    return { moved: true, pushed: box >= 0, box, via, teleported: via !== destination, won: state.won, opened: !wasOpen && state.gateOpen, placed: box >= 0 && state.level.goals.has(destination) };
  }

  function undo(state) {
    const previous = state.history.pop();
    if (!previous) return false;
    state.player = previous.player;
    if (previous.box >= 0) state.boxes[previous.box] = previous.from;
    state.moves--;
    state.pushes = previous.pushes;
    state.gateOpen = previous.gateOpen;
    state.won = false;
    return true;
  }

  function deadlocked(state) {
    if (state.won) return false;
    if (state.boxes.some(position => !state.level.safe.has(position))) return true;
    const boxes = new Set(state.boxes);
    // A full 2 × 2 of walls/crates cannot move if it contains an off-goal crate.
    for (const position of state.boxes) {
      const x = position % state.level.width, y = Math.floor(position / state.level.width);
      for (const dx of [-1, 0]) for (const dy of [-1, 0]) {
        const square = [];
        for (const sx of [0, 1]) for (const sy of [0, 1]) {
          const px = x + dx + sx, py = y + dy + sy;
          square.push(px < 0 || py < 0 || px >= state.level.width || py >= state.level.height ? -1 : py * state.level.width + px);
        }
        if (square.every(p => !state.level.floors.has(p) || boxes.has(p)) && square.some(p => boxes.has(p) && !state.level.goals.has(p))) return true;
      }
    }
    return false;
  }

  function replay(level, text) {
    const state = create(level);
    if (typeof text !== 'string' || text.length > 20000 || /[^URDL]/.test(text)) return state;
    const names = { U: 'up', R: 'right', D: 'down', L: 'left' };
    for (const letter of text) if (!move(state, names[letter]).moved) return create(level);
    return state;
  }

  // Minimum-push A*. Each edge stores the shortest walk to one pushing stance.
  // Do not conflate a search budget with proof of a deadlock.
  function solve(state, limit = 18000) {
    const { level } = state, costs = new Map(), frontier = [], seen = new Map();
    const names = Object.keys(DIRECTIONS);
    function enqueue(player, boxes, gateOpen, route, pushes) {
      const key = boxes.slice().sort((a,b) => a-b).join(',');
      if (!costs.has(key)) {
        function assign(i, mask) {
          if (i === boxes.length) return 0;
          let best = Infinity;
          for (let j = 0; j < boxes.length; j++) {
            if ((mask & (1 << j)) || !level.dist[j].has(boxes[i])) continue;
            best = Math.min(best, level.dist[j].get(boxes[i]) + assign(i+1, mask | (1 << j)));
          }
          return best;
        }
        costs.set(key, assign(0, 0));
      }
      const h = costs.get(key);
      if (!Number.isFinite(h)) return;
      (frontier[pushes + h] ??= []).push({ player, boxes, gateOpen, level, key, route, pushes, h });
    }
    enqueue(state.player, state.boxes, state.gateOpen, '', 0);
    let visited = 0;
    while (true) {
      const bucket = frontier.find(list => list?.length);
      if (!bucket) return { dead: true, visited };
      const n = bucket.pop();
      if (!n.h) return { route: n.route, pushes: n.pushes, visited };
      if (++visited > limit) return { limit: true, visited };
      const paths = new Map([[n.player, '']]);
      let first = n.player;
      for (const [cell,path] of paths) {
        first = Math.min(first, cell);
        for (const d of names) {
          const p = neighbor(level, cell, d);
          if (!paths.has(p) && passable(n,p) && !n.boxes.includes(p)) paths.set(p,path+LETTERS[d]);
        }
      }
      const k = n.key+'|'+first+'|'+Number(n.gateOpen);
      if (seen.has(k) && seen.get(k) <= n.pushes) continue;
      seen.set(k,n.pushes);
      for (const box of n.boxes) for (const d of names) {
        const stance = 2*box - neighbor(level, box, d);
        if (!paths.has(stance)) continue;
        const to = landing(n,box,d);
        if (!level.safe.has(to)) continue;
        const boxes = n.boxes.map(b => b === box ? to : b);
        enqueue(box, boxes, n.gateOpen || level.bells.has(to), n.route+paths.get(stance)+LETTERS[d], n.pushes+1);
      }
    }
  }

  function risks(state) {
    if (state.won || deadlocked(state)) return [];
    const list = [];
    for (const direction of Object.keys(DIRECTIONS)) {
      const box = neighbor(state.level, state.player, direction);
      if (!state.boxes.includes(box)) continue;
      const to = landing(state,box,direction);
      if (to < 0) continue;
      const boxes = state.boxes.map(b => b === box ? to : b);
      if (deadlocked({...state,boxes})) list.push({direction, to});
    }
    return list;
  }

  const pattern = /^[# .@$*+o!=~^>v<f]{25}$/;
  function custom(text) {
    if (typeof text !== 'string' || !pattern.test(text) || !/[.$]/.test(text) ||
        (text.match(/[$*]/g)||[]).length > 3 || text.includes('!') !== text.includes('=')) return null;
    const rows = ['#######', ...text.match(/.{5}/g).map(s => '#' + s + '#'), '#######'];
    let level;
    try { level = parse(rows); } catch { return null; }
    if (level.boxes.every(b => level.goals.has(b))) return null;
    const answer = solve(create(level), 30000);
    return { id: 'made-' + text, chapter: 13, rows, par: answer.pushes, error: answer.limit ? 'tooHard' : 'noRoute', text };
  }
  function importRoom(code) {
    const match=typeof code==='string' && /^CAT1-([A-Za-z0-9+/]{34}==)(?:-([ULRD]{1,20000}))?$/.exec(code.trim());
    if(!match)return {error:'invalid'};
    const text=atob(match[1]);
    if(btoa(text)!==match[1])return {error:'invalid'};
    const room=custom(text);
    if(!room?.par)return {error:room?.error||'invalid'};
    const route=match[2],result=route&&replay(parse(room.rows),route);
    if(route&&(!result.won||api.serialize(result)!==route))return {error:'invalid'};
    return {room,rival:result?{id:room.id,pushes:result.pushes}:null};
  }
  const api = Object.freeze({ pattern, custom, importRoom, entry, landing, solve, risks, DIRECTIONS, LETTERS, parse, neighbor, create, move, undo, deadlocked, replay, passable, walkPath, sides,
    serialize: state => state.history.map(step => LETTERS[step.direction]).join(''),
    placed: state => state.boxes.filter(position => state.level.goals.has(position)).length
  });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CatSokoban = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
