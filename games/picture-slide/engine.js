(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PictureSlide = api;
})(typeof window === 'undefined' ? globalThis : window, function () {
  'use strict';
  const SIZES = [3, 4, 5];

  function solved(size) {
    if (!SIZES.includes(size)) throw new RangeError('Unsupported board size');
    return Array.from({ length: size * size }, (_, i) => (i + 1) % (size * size));
  }

  function neighbors(index, size) {
    const row = Math.floor(index / size), col = index % size;
    return [row > 0 ? index - size : -1, col < size - 1 ? index + 1 : -1,
      row < size - 1 ? index + size : -1, col > 0 ? index - 1 : -1].filter(i => i >= 0);
  }

  function isSolved(tiles) {
    return tiles.every((tile, index) => tile === (index + 1) % tiles.length);
  }

  function distance(tiles, size) {
    return tiles.reduce((sum, tile, index) => tile === 0 ? sum : sum +
      Math.abs(Math.floor(index / size) - Math.floor((tile - 1) / size)) +
      Math.abs(index % size - (tile - 1) % size), 0);
  }

  // Two breadth-first waves meet at the shortest path, even on a hard 8-puzzle.
  function shortest(tiles, pins = []) {
    if (pins.some(i => tiles[i] !== i + 1)) return null;
    if (tiles.length !== 9 || new Set(tiles).size !== 9 || !tiles.includes(0)) return null;
    const start=tiles.join(''), goal=solved(3).join('');
    if(start===goal)return 0;
    const queues=[[start],[goal]],seen=[new Set([start]),new Set([goal])];
    for(let depth=1;queues[0].length && queues[1].length;depth++){
      const side=depth%2,next=[];
      for(const key of queues[side]){
        const at=key.indexOf('0');
        for(const i of neighbors(at,3)){
          if(pins.includes(i))continue;
          const a=key.split('');
          [a[i],a[at]]=[a[at],a[i]];
          const k=a.join('');
          if(seen[1-side].has(k))return depth;
          if(!seen[side].has(k)){seen[side].add(k);next.push(k);}
        }
      }
      queues[side]=next;
    }
    return null;
  }
  // Each layout leaves alternate paths around its pins. No free square is
  // a dead end, and the final gap always remains open.
  const layouts = {
    3: [[0],[2],[6]],
    4: [[0,6],[0,9],[0,10],[3,5],[3,9],[3,10],[5,6],[5,9],[5,12],[6,10],[6,12],[9,10],[10,12]],
    5: [[6,7,8],[6,7,11],[6,8,16],[6,11,16],[6,12,13],[6,12,18],[7,11,18],[7,12,17],
        [8,11,13],[8,12,16],[11,12,13],[11,13,18],[12,17,18],[13,16,17],[16,17,18]]
  };
  function create(size = 3, random = Math.random, pinned = false) {
    const tiles = solved(size);
    const pins = pinned ? (layouts[size][Math.floor(random() * layouts[size].length)] || layouts[size][0]).slice() : [];
    let blank = tiles.length - 1, previous = -1, par = 0;
    // Walk from the solution: every shuffle is reachable, on odd AND even grids.
    // A minimum Manhattan distance avoids accidentally generating a nearly solved game.
    const steps = { 3: 28, 4: 100, 5: 200 }[size], minimum = { 3: 8, 4: 22, 5: 42 }[size];
    for (let i = 0; i < steps || (i < steps * 5 && distance(tiles, size) < minimum); i++) {
      const options = neighbors(blank, size).filter(index => index !== previous && !pins.includes(index));
      const sample = random();
      const index = options[Math.min(options.length - 1, Math.max(0, Math.floor((Number.isFinite(sample) ? sample : 0) * options.length)))];
      [tiles[blank], tiles[index]] = [tiles[index], tiles[blank]];
      previous = blank; blank = index; par++;
    }
    if (isSolved(tiles)) {
      const index = neighbors(blank, size).find(i => !pins.includes(i));
      [tiles[blank], tiles[index]] = [tiles[index], tiles[blank]];
      blank = index; par++;
    }
    // Reversing this walk is always a solution within par.
    return { size, tiles, blank, par, pins, initial: tiles.slice(), history: [], moves: 0, won: false };
  }

  function move(state, index) {
    if (state.won || state.pins?.includes(index) || !Number.isInteger(index) || !neighbors(state.blank, state.size).includes(index)) return false;
    state.history.push(state.blank);
    [state.tiles[state.blank], state.tiles[index]] = [state.tiles[index], state.tiles[state.blank]];
    state.blank = index;
    state.moves++;
    state.won = isSolved(state.tiles);
    return true;
  }

  function lineStep({ blank, size, tiles, pins }, index) {
    if (!Number.isInteger(index) || index < 0 || index >= tiles.length || index === blank) return 0;
    const step = index % size === blank % size ? size :
      Math.floor(index / size) === Math.floor(blank / size) ? 1 : 0;
    if (!step) return 0;
    const direction = Math.sign(index - blank) * step;
    if (pins?.length) {
      for (let i = blank; i !== index; i += direction) if (pins.includes(i + direction)) return 0;
    }
    return direction;
  }

  function slideLine(state, index) {
    const step = lineStep(state, index);
    if (!step || state.won) return false;
    // Count and record each piece separately. Stop at a solution mid-slide.
    while (state.blank !== index && !state.won) move(state, state.blank + step);
    return true;
  }

  function undo(state) {
    if (!state.history.length || state.won) return false;
    const index = state.history.pop();
    [state.tiles[state.blank], state.tiles[index]] = [state.tiles[index], state.tiles[state.blank]];
    state.blank = index;
    // Count every slide, including undo, so records cannot be improved by rewinding.
    state.moves++;
    state.won = isSolved(state.tiles);
    return true;
  }

  function restart(state) {
    state.tiles = state.initial.slice();
    state.blank = state.tiles.indexOf(0);
    state.history = []; state.moves = 0; state.won = false;
  }

  function directionalIndex(state, direction) {
    // Arrows describe the numbered tile's travel direction, into the blank.
    const { blank, size } = state;
    const offset = { up: size, down: -size, left: 1, right: -1 }[direction];
    const index = blank + offset;
    return !state.pins?.includes(index) && neighbors(blank, size).includes(index) ? index : -1;
  }

  return Object.freeze({ SIZES, solved, neighbors, isSolved, distance, shortest, create, move, lineStep, slideLine, undo, restart, directionalIndex });
});
