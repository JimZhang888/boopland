/* Each pair of roof ends can meet when the intervening strip is tucked away. */
const FoldCatPuzzle = (() => {
  'use strict';
  const designs = [
    { size: [5, 3], folds: ['x2'], route: '11 31 41' },
    { size: [5, 3], folds: ['x2'], route: '02 12 32 31 21' },
    { size: [5, 4], folds: ['x1', 'y2'], route: '00 20 21 22 32 42 41 31 33 43' },
    { size: [5, 4], folds: ['x1', 'x3'], route: '02 22 21 41 40 30 31' },
    { size: [5, 5], folds: ['x2', 'y2'], route: '03 13 33 31 21 22 12 11 01 00' },
    { size: [6, 5], folds: ['x2', 'y2', 'x3'], route: '00 10 40 41 51 53 43 33 23 22 32' }
  ];
  designs.push(
    {size:[6,5],folds:['x1','y2','x4'],route:'00 20 21 23 33 53 54 44 43 42 32'},
    {size:[6,5],folds:['x2','y1','x4'],route:'04 14 34 33 53 52 50 40 41 31 21'},
    {size:[6,6],folds:['x1','y2','x4'],route:'05 25 24 23 21 31 51 50 40 41 42 32 22'},
    {size:[6,6],folds:['x2','y3','x4'],route:'00 10 30 31 32 34 35 55 54 44 43 33 23'}
  );
  // A paw opens a second route through the original ten pages.
  '31:A 32:A 20:B 22:B 33:B 40:B 20:C 31:C 25:BC 33:AC'.split(' ').forEach((nook,i) => designs[i].nook = nook);
  designs.push(
    {size: [6,5],folds: ['x2','y2','x4'],route: '04 14 34 54 53 33 32 22 12 13 03 01 00',bridges: '14:B',nook: '22:C'},
    {size: [6,5],folds: ['y1','x2','y3'],route: '50 52 54 44 34 32 31 30 20 22 12 13 03 04',bridges: '32:B',nook: '31:B'},
    {size: [6,5],folds: ['x1','x3','y2'],route: '54 53 43 41 21 23 33 34 24 14 13 12 11 01 03',bridges: '24:A',nook: '12:B'},
    {size: [6,5],folds: ['x2','y1','x4','y3'],route: '00 01 02 12 32 30 20 21 22 24 34 44 54 53',bridges: '22:C',nook: '21:CD'},
    {size: [6,6],folds: ['x1','y2','x4'],route: '05 04 24 23 03 01 11 12 13 14 15 25 35 55 54',bridges: '35:A',key: '12',lock: '54',nook: '25:B'},
    {size: [6,6],folds: ['y2','y4','x3'],route: '55 53 43 23 25 35 45 44 34 24 14 04 03 02 12 13 15',bridges: '03:A',key: '34',lock: '15',nook: '35:AB'},
    {size: [6,5],folds: ['x1','y1','y3','x4'],route: '24 22 02 04 14 13 12 10 20 21 31 41 51 50 30',bridges: '31:A',key: '13',lock: '30',nook: '50:BC'},
    {size: [7,5],folds: ['y3','x2','x4','y1'],route: '64 54 34 24 14 12 10 20 30 32 42 41 51 52 62 63',bridges: '54:B',key: '24',lock: '63',nook: '62:BD'},
    {size: [6,6],folds: ['x1','y2','x4','y4'],route: '02 03 05 25 35 45 43 53 54 44 34 33 31 41 51',bridges: '33:C 35:a',nook: '41:BD'},
    {size: [6,6],folds: ['y2','x1','y4','x4'],route: '50 51 52 32 33 23 03 05 15 25 35 45 43 42 41 40',bridges: '43:A 35:c',key: '15',lock: '40',nook: '52:BC'},
    {size: [7,6],folds: ['x2','x4','y1','y4'],route: '05 15 35 33 43 45 55 65 63 62 61 60 50 30 10 11 21',bridges: '30:C 55:a',key: '61',lock: '21',nook: '65:B'},
    {size: [7,6],folds: ['x2','y1','y3','x5'],route: '60 62 64 65 45 35 25 24 22 12 14 34 32 31 30 40',bridges: '45:A 35:c',key: '31',lock: '40',nook: '14:AB'},
    {size: [7,6],folds: ['y2','x2','x4','y4'],route: '00 10 30 40 41 43 33 35 25 15 13 03 01 11 21 23 24 34',bridges: '10:C 11:a',key: '25',lock: '34',nook: '03:BC'},
    {size: [7,6],folds: ['x1','y1','x5','y4'],route: '35 33 32 22 20 30 31 41 51 52 53 43 45 65 64 63 62 60 50',bridges: '62:A 52:d',key: '64',lock: '50',nook: '33:AC'}
  );
  const directions = {
    N: { dx: 0, dy: -1, back: 'S' }, E: { dx: 1, dy: 0, back: 'W' },
    S: { dx: 0, dy: 1, back: 'N' }, W: { dx: -1, dy: 0, back: 'E' }
  };

  function makePage({ size, folds, route }) {
    const nodes = route.split(' ');
    const paths = new Map(nodes.map(node => [node, new Set()]));
    for (let i = 1; i < nodes.length; i++) {
      const from = nodes[i - 1], to = nodes[i];
      const dx = Math.sign(to[0] - from[0]), dy = Math.sign(to[1] - from[1]);
      const direction = Object.keys(directions).find(key => directions[key].dx === dx && directions[key].dy === dy);
      paths.get(from).add(direction);
      paths.get(to).add(directions[direction].back);
    }
    return {
      width: size[0], height: size[1], start: nodes[0], goal: nodes[nodes.length - 1], paths,
      folds: folds.map(token => ({ axis: token[0], at: Number(token[1]) }))
    };
  }

  function onStrip(fold, pos) {
    return Number(pos[fold.axis === 'x' ? 0 : 1]) === fold.at;
  }

  // A bridge only accepts a new crossing when its ribbon matches. Once
  // standing on a bridge the cat can still leave by either connected end.
  function obstacle(page, state, to) {
    if (to === page.lock && !state.key) return 'lock';
    const bridge = page.bridges.find(b => b.at === to);
    if (bridge && !matches(state.mask, bridge)) return bridge;
    return null;
  }
  function matches(mask, trigger) {
    return (mask & trigger.bits) === trigger.need;
  }
  function ahead(page, state) {
    if (state.pos === page.goal) return null;
    for (const dir of page.paths.get(state.pos)) {
      const { dx, dy, back } = directions[dir];
      if (state.heading === back) continue;
      let x = Number(state.pos[0]), y = Number(state.pos[1]);
      while (true) {
        x += dx;
        y += dy;
        if (x < 0 || x >= page.width || y < 0 || y >= page.height) break;
        const to = String(x) + y;
        if (page.folds.some((f, i) => (state.mask & (1 << i)) && onStrip(f, to))) continue;
        if (page.paths.get(to)?.has(back)) return { pos: to, heading: dir, stop: obstacle(page,state,to) };
        break;
      }
    }
    return null;
  }
  function visit(page, state) {
    return {...state,
      key: state.key || page.key === state.pos,
      cat: state.cat || (page.nook?.at === state.pos && matches(state.mask,page.nook))
    };
  }
  function walk(page, start) {
    const frames = [visit(page,start)], seen = new Set();
    for (;;) {
      const s = frames[frames.length - 1];
      const step = ahead(page,s);
      if (!step || step.stop) return frames;
      const key = s.pos + s.heading;
      if (seen.has(key)) throw Error('Loop on page ' + page.start);
      seen.add(key);
      frames.push(visit(page, {...s,pos:step.pos,heading:step.heading}));
    }
  }
  function enter(page) {
    return walk(page, {pos:page.start, heading:null, mask:0, key:false, cat:false});
  }
  function turn(page, state, id) {
    if (state.pos === page.goal || !page.folds[id] || onStrip(page.folds[id],state.pos)) return null;
    return walk(page,{...state,mask:state.mask ^ (1<<id)});
  }
  function relay(page, state, a, b) {
    if (a === b || !Number.isInteger(a) || !Number.isInteger(b)) return null;
    const one = turn(page, state, a);
    if (!one) return null;
    // The second strip is tested where the cat actually stops after the first.
    const two = turn(page, one.at(-1), b);
    return two ? { one, two } : null;
  }
  const signature = s => s.pos + '/' + s.heading + '/' + s.mask + '/' + +s.key + '/' + +s.cat;
  // Every edge costs one fold (or unfold), regardless of the walk length.
  // Ties prefer a crossing over moving an unrelated strip.
  function solve(page, start, rescue = false) {
    const queue = [{s:start, moves:[]}], seen = new Set();
    for (let i = 0; i < queue.length; i++) {
      const {s,moves} = queue[i];
      const k = signature(s);
      if (seen.has(k)) continue;
      seen.add(k);
      if (s.pos === page.goal && (!rescue || s.cat)) return moves;
      const wait = [];
      page.folds.forEach((_,id) => {
        const path = turn(page,s,id);
        if (path) (path.length > 1 ? queue : wait).push({s:path.at(-1),moves:moves.concat(id)});
      });
      queue.push(...wait);
    }
    return null;
  }
  // Uppercase is a tucked strip, lowercase an open strip.
  function trigger(token) {
    const [at,letters=''] = token.split(':');
    let bits = 0, need = 0;
    for (const ch of letters) {
      const bit = 1 << (ch.toUpperCase().charCodeAt(0) - 65);
      bits |= bit;
      if (ch === ch.toUpperCase()) need |= bit;
    }
    return {at,letters,bits,need};
  }
  function compile({size,folds,route,nook,bridges='',key,lock}) {
    const page = makePage({size,folds,route});
    page.nook = nook && trigger(nook);
    page.bridges = bridges ? bridges.split(' ').map(trigger) : [];
    page.key = key;
    page.lock = lock;
    return page;
  }
  const pages = designs.map(compile);
  return { pages, relay, onStrip, enter, turn, solve, matches, ahead, signature, compile, trigger };
})();
