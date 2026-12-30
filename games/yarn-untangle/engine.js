(function (root) {
  'use strict';
  const SIZE = 1000, MARGIN = 65, GAP = 36, EPS = 0.00001;
  // A hint must clear the same movement threshold as a committed drag.
  // SVG-to-board conversion can leave tiny remainders at a home position.
  const MOVE_EPS = .2;
  const clone = nodes => nodes.map(p => ({ x: p.x, y: p.y }));
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const cross = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
  const onSegment = (a, b, p) => Math.abs(cross(a, b, p)) < EPS && p.x >= Math.min(a.x, b.x) - EPS && p.x <= Math.max(a.x, b.x) + EPS && p.y >= Math.min(a.y, b.y) - EPS && p.y <= Math.max(a.y, b.y) + EPS;
  function contact(a, b, c, d) {
    const abC = cross(a, b, c), abD = cross(a, b, d), cdA = cross(c, d, a), cdB = cross(c, d, b);
    if (abC * abD < 0 && cdA * cdB < 0) {
      const t = cdA / (cdA - cdB);
      return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
    }
    for (const [p, u, v] of [[c, a, b], [d, a, b], [a, c, d], [b, c, d]]) {
      if (onSegment(u, v, p)) return { x: p.x, y: p.y };
    }
    return null;
  }
  function analyze(level, nodes) {
    const crossings = [], crowded = [];
    const edges = level.edges;
    for (let i = 0; i < edges.length; i++) {
      for (let j = i + 1; j < edges.length; j++) {
        const a = edges[i], b = edges[j], shared = [a.a, a.b].find(id => id === b.a || id === b.b);
        if (shared !== undefined) {
          const p = nodes[shared], q = nodes[a.a === shared ? a.b : a.a], r = nodes[b.a === shared ? b.b : b.a];
          // Adjacent yarn segments may meet, but folding them over one another is still a knot.
          if (Math.abs(cross(p, q, r)) < EPS && (q.x - p.x) * (r.x - p.x) + (q.y - p.y) * (r.y - p.y) > EPS) {
            crossings.push({ x: (p.x + (distance(p, q) < distance(p, r) ? q.x : r.x)) / 2, y: (p.y + (distance(p, q) < distance(p, r) ? q.y : r.y)) / 2, edges: [i, j] });
          }
          continue;
        }
        const point = contact(nodes[a.a], nodes[a.b], nodes[b.a], nodes[b.b]);
        if (point) crossings.push({ ...point, edges: [i, j] });
      }
    }
    // Stacking nodes or shrinking a segment must never produce a false completion.
    for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
      if (distance(nodes[i], nodes[j]) < GAP) crowded.push([i, j]);
    }
    return { crossings, crowded, solved: crossings.length === 0 && crowded.length === 0 && (!level.pieces || validNodes(level,nodes)) };
  }
  function random(seed) {
    return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  const designs = [[2,2], [3,3], [3,3], [3,3,3], [4,4], [3,4,3], [4,4,4], [3,3,3,3], [4,4,4], [4,3,4,3], [4,4,4,4], [5,4,4,5]];
  const levels = designs.map((lengths, index) => {
    const solution = [], strands = [], edges = [];
    lengths.forEach((count, color) => {
      const strand = [];
      for (let i = 0; i < count; i++) {
        strand.push(solution.length);
        solution.push({ x: 140 + i * 720 / (count - 1), y: 220 + color * 560 / (lengths.length - 1) + (i % 2 ? 24 : -24) });
      }
      strands.push(strand);
      for (let i = 1; i < strand.length; i++) edges.push({ a: strand[i - 1], b: strand[i], color });
    });
    const level = { id: index + 1, strands, edges, solution };
    const rng = random(5849 + index * 217);
    const min = index === 0 ? 1 : Math.min(3 + index, 13), max = min + 5;
    let best = null, bestDifference = Infinity;
    for (let attempt = 0; attempt < 400; attempt++) {
      const nodes = clone(solution);
      for (let i = nodes.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [nodes[i], nodes[j]] = [nodes[j], nodes[i]]; }
      // A fixed, gentle jitter avoids collinear grids in the starting tangle.
      nodes.forEach(p => { p.x += (rng() - .5) * 42; p.y += (rng() - .5) * 42; });
      const result = analyze(level, nodes), n = result.crossings.length;
      const difference = n < min ? min - n : n > max ? n - max : 0;
      if (n > 0 && !result.crowded.length && difference < bestDifference) { best = nodes; bestDifference = difference; }
      if (bestDifference === 0) break;
    }
    level.initial = best;
    return level;
  });
  function classicHint(level, nodes) {
    let best = null, score = Infinity;
    const offsets = [[0,0], [0,-54], [0,54], [-54,0], [54,0], [-54,-54], [54,-54], [-54,54], [54,54]];
    for (let id = 0; id < nodes.length; id++) {
      const home = level.solution[id];
      // Disjoint home boxes preserve each strand's order while leaving room
      // around an occupied target. A hint should never ask the player to stack dots.
      if (Math.abs(nodes[id].x - home.x) <= 60 && Math.abs(nodes[id].y - home.y) <= 60) continue;
      for (const [dx, dy] of offsets) {
        const point = { x: home.x + dx, y: home.y + dy };
        if (nodes.some((p, i) => i !== id && distance(p, point) < GAP + 12)) continue;
        const next = clone(nodes); next[id] = point;
        const result = analyze(level, next);
        const cost = result.crossings.length + result.crowded.length * 3 + Math.hypot(dx, dy) / 1000;
        if (cost < score) { score = cost; best = { id, point }; }
      }
    }
    return best;
  }
  function spread(nodes) {
    const xs = nodes.map(p => p.x), ys = nodes.map(p => p.y);
    const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
    const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
    const scale = Math.min(1.16, 820 / Math.max(1, maxX - minX), 820 / Math.max(1, maxY - minY));
    return nodes.map(p => ({ x: 500 + (p.x - cx) * scale, y: 500 + (p.y - cy) * scale }));
  }
  const clamp = p => ({ x: Math.max(MARGIN, Math.min(SIZE - MARGIN, p.x)), y: Math.max(MARGIN, Math.min(SIZE - MARGIN, p.y)) });
  const inBounds = (level, nodes) => Array.isArray(nodes) && nodes.length === level.initial.length && nodes.every(p => p && Number.isFinite(p.x) && Number.isFinite(p.y) && p.x >= MARGIN && p.x <= SIZE - MARGIN && p.y >= MARGIN && p.y <= SIZE - MARGIN);

  // Read each pattern on a five-by-five sampler. A repeated first letter
  // closes a loop. Numbers count pins, sliding pieces, twins and opposite twins.
  const patterns = [
    // a b c d e     f g h i j     k l m n o     p q r s t     u v w x y
    ['age uoy',2,0,0,0], ['ace kmoyu',3,0,0,0], ['aku gmi eoy',3,0,0,0],
    ['agcie lqsny',3,0,0,0], ['aeoka uqsy',3,0,0,0], ['afquv chmsx ejoty',4,0,0,0],
    ['ake uwy',2,2,0,0], ['agce ko uy',2,3,0,0], ['ackfa eoy wu',2,3,0,0],
    ['aeoyu gqis',2,3,0,0], ['acgkf imoje puwyt',3,4,0,0], ['agkpu chmrw eijnty',4,4,0,0],
    ['ack uoy',1,0,1,0], ['aek qsyu',2,0,1,0], ['aflpu cioe qrx',2,0,2,0],
    ['acka eyne uqw',3,0,2,0], ['agkpv chmrw eio sty',3,0,2,0], ['acgfa ejide puwyt lmno',3,0,2,0],
    ['aku eoy cmw',2,0,0,1], ['afuq cge iony',2,0,0,1], ['acoka psyt',3,0,0,2],
    ['age oyuk lmns',3,0,0,2], ['abgf chmr deji puvxy',3,0,0,2], ['aceotywupka ginsqlg',4,0,0,2],
    ['age uy klrno',1,2,1,0], ['agkpu chmw eioy',3,3,0,1], ['aeoka uwy ghi',3,3,1,0],
    ['aflpu cmn ijo ysw',3,4,1,1], ['acgka edioe uqv ytx',3,4,2,0], ['aeoyuka ghinsqlg',3,4,1,1],
    ['acoka uqsy gh ej',3,2,1,1], ['afkuvq bhmrx dejoy',4,4,1,1], ['aceoyuka gmin',3,3,1,1],
    ['acgka ejide puwyt lmn',4,4,1,1], ['ginsqlg acejotywupkfa',5,5,1,2], ['abgkpu chimrx dejnoty',4,5,2,1]
  ];
  function sampler(index, seed) {
    const [layout, pins, rails, twins, mirrors] = patterns[index];
    const solution = [], edges = [], strands = [], rng = random(seed);
    const take = a => a.splice(Math.floor(rng() * a.length), 1)[0];
    layout.split(' ').forEach((word, color) => {
      const loop = word.endsWith(word[0]);
      const ids = Array.from(loop ? word.slice(0,-1) : word, letter => {
        const n = letter.charCodeAt(0) - 97;
        return solution.push({ x: 130 + 185 * (n % 5), y: 130 + 185 * Math.floor(n / 5) }) - 1;
      });
      strands.push(ids);
      ids.forEach((a,i) => {
        if (loop || i + 1 < ids.length) edges.push({ a, b: ids[(i+1) % ids.length], color });
      });
    });
    const pool = strands.flat(), pieces = [];
    for (let i = 0; i < pins; i++) pieces.push({ ids: [take(pool)], fixed:true });
    for (let i = 0; i < twins + mirrors; i++) {
      const a = take(pool);
      const options = pool.filter(b => !strands.some(s => s.includes(a) && s.includes(b)));
      const b = take(options.length ? options : pool.slice());
      pool.splice(pool.indexOf(b), 1);
      pieces.push({ ids:[a,b], sign:i < twins ? 1 : -1 });
    }
    while (pool.length) pieces.push({ids:[take(pool)]});
    const level = { id: index + 13, solution, strands, edges, pieces };
    const sliders = pieces.filter(g => !g.fixed);
    for (let n = 0; n < rails; n++) {
      const g = take(sliders);
      // Unit vectors make orthogonal projection work on both diagonal rails.
      const dirs = [[1,0],[0,1],[Math.SQRT1_2,Math.SQRT1_2],[Math.SQRT1_2,-Math.SQRT1_2]];
      const span = ([x,y]) => {
        const id = g.ids[0], p = solution[id];
        const end = f => move(level, solution, id, {x:p.x+x*f,y:p.y+y*f})[id];
        return distance(end(-1500),end(1500));
      };
      const options = dirs.filter(d => span(d) > 430);
      g.axis = take(options.length ? options : dirs);
    }
    let nodes = clone(solution);
    for (const g of pieces) {
      if (g.fixed) continue;
      const id = g.ids[0], p = solution[id];
      const choices = [];
      for (let j = 0; j < 36; j++) {
        const next = move(level,nodes,id,{ x:75 + rng()*850, y:75 + rng()*850 });
        if (distance(p,next[id]) < 150) continue;
        if (g.ids.some(i => next.some((q,k) => i !== k && distance(next[i],q) < 140))) continue;
        choices.push(next);
        if (choices.length === 2) break;
      }
      if (choices.length && (g.axis || g.sign || rng() < .74)) nodes = take(choices);
    }
    level.initial = nodes;
    return level;
  }
  const piece = (level,id) => level.pieces?.find(g => g.ids.includes(id)) || {ids:[id]};
  // Express every member relative to its home. Intersect the allowed
  // displacements before clamping so a partner can never drift at an edge.
  function move(level, nodes, id, point) {
    const group = piece(level,id), next = clone(nodes);
    if (group.fixed) return next;
    const base = level.solution;
    let dx = point.x - base[id].x, dy = point.y - base[id].y;
    let fx = 1, fy = 1;
    if (group.axis) {
      const [x,y] = group.axis, dot = x*dx + y*dy;
      dx = dot*x; dy = dot*y;
    }
    for (const i of group.ids) {
      const s = i === id ? 1 : group.sign;
      const {x,y} = base[i];
      if (dx) fx = Math.min(fx, (dx*s > 0 ? SIZE-MARGIN-x : x-MARGIN)/Math.abs(dx));
      if (dy) fy = Math.min(fy, (dy*s > 0 ? SIZE-MARGIN-y : y-MARGIN)/Math.abs(dy));
    }
    if (group.axis) fx = fy = Math.min(fx,fy);
    for (const i of group.ids) {
      const s = i === id ? 1 : group.sign;
      next[i] = clamp({x:base[i].x + s*fx*dx, y:base[i].y + s*fy*dy});
    }
    return next;
  }
  // A swap is two ordinary moves, committed together. Pins, tracks and
  // paired pieces keep their constraints even if both endpoints look free.
  function exchange(level, nodes, a, b) {
    if (a === b || !nodes[a] || !nodes[b] || distance(nodes[a],nodes[b]) < GAP) return null;
    for (const i of [a,b]) {
      const g = piece(level,i);
      if (g.fixed || g.axis || g.ids.length !== 1) return null;
    }
    const next = clone(nodes);
    [next[a], next[b]] = [next[b], next[a]];
    return next;
  }
  function validNodes(level, nodes) {
    if (!inBounds(level,nodes)) return false;
    return !level.pieces || level.pieces.every(g => {
      const id = g.ids[0];
      const projected = move(level,level.solution,id,nodes[id]);
      return g.ids.every(i => distance(nodes[i],projected[i]) < EPS);
    });
  }
  function railEnds(level,id) {
    const [x,y] = piece(level,id).axis, p = level.solution[id];
    return [-1500,1500].map(k => move(level,level.solution,id,{x:p.x+x*k,y:p.y+y*k})[id]);
  }


  // First seed for the album. The remaining eight are daily variations.
  const seeds = [[9243,9258,9270,9273,9277,9278,9294,9274,9257],
    [29302,29265,29324,29339,29284,29303,29251,29292,29290],
    [49297,49541,49673,49591,49679,49588,49754,49571,49776],
    [69675,69351,69388,69460,69677,69475,69304,69373,69664],
    [89442,89848,89242,89575,89281,89680,89290,89475,89723],
    [110444,109631,110203,111930,110563,110459,110570,110142,111817],
    [129243,129248,129253,129259,129282,129294,129299,129325,129260],
    [149285,149284,149261,149366,149367,149252,149331,149292,149287],
    [169546,169584,169532,169553,169497,169516,169463,169339,169428],
    [189708,189365,189285,189458,189650,189798,189638,189431,189419],
    [209880,210179,209675,209480,209500,209411,210102,209347,209954],
    [230387,232025,232691,232698,232000,231574,231038,231843,232589],
    [249251,249271,249287,249317,249322,249338,249354,249240,249311],
    [269253,269288,269362,269370,269401,269319,269256,269383,269384],
    [289303,289450,289350,289494,289396,289502,289386,289486,289357],
    [310089,310119,312950,312024,311880,312173,310367,311402,309388],
    [329479,329330,329532,329883,329504,330282,329447,330333,329608],
    [351335,354118,351732,353419,350554,353958,351300,350857,353785],
    [369253,369255,369266,369281,369277,369283,369287,369242,369247],
    [389298,389337,389280,389312,389315,389325,389247,389258,389278],
    [409336,409569,409273,409401,409403,409250,409270,409503,409573],
    [429390,429425,429704,429689,429789,429484,429775,429418,429526],
    [449447,450636,450296,450035,449889,449651,449900,449834,449485],
    [472505,470476,470729,473863,472945,473365,473865,474075,473075],
    [489393,489333,489386,489262,489413,489302,489303,489453,489459],
    [509266,509539,509371,509472,509264,509548,509416,509600,509611],
    [529392,529946,529276,529821,529526,529631,529918,529979,529726],
    [550207,549565,550657,549744,550250,550950,550993,550284,549545],
    [576068,572303,573421,573909,574840,576445,576329,576017,576301],
    [591115,594691,594074,591818,592753,591843,593674,593473,592746],
    [609991,609890,609569,609577,610139,609640,609674,609958,609935],
    [629745,629808,630280,629911,631160,631066,629925,631369,629941],
    [652451,656389,656487,654496,656371,656288,656549,654781,656273],
    [672611,670330,670042,670119,669655,672662,673440,673604,673557],
    [689478,692122,695329,695500,692813,694285,695006,692734,693794],
    [716083,716297,718388,717078,714920,718364,716675,717690,717301]];

  seeds.forEach(([seed],i) => levels.push(sampler(i,seed)));
  // Local civil day, independent of daylight-saving changes.
  const dayIndex = d => Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()) / 86400000;
  const dayKey = (day=dayIndex(new Date())) => new Date(day * 86400000).toISOString().slice(0,10);
  function daily(date = new Date()) {
    const day = dayIndex(date);
    const slot = ((day * 53) % 288 + 288) % 288;
    const i = slot % 36, l = sampler(i, seeds[i][1 + Math.floor(slot / 36)]);
    l.date = dayKey(day);
    l.id = l.date;
    l.pattern = i;
    return l;
  }

  function hint(level,nodes) {
    const res = analyze(level,nodes);
    if (res.solved) return null;
    const groups = level.pieces || nodes.map((_,id)=>({ids:[id]}));
    const conflicts = res.crossings.map(p=>p.edges.flatMap(e=>[level.edges[e].a, level.edges[e].b])).concat(res.crowded);
    // If a single handle could clear every current conflict, look for
    // a comfortable finishing move before rebuilding a reference pattern.
    for (const g of groups) {
      if (g.fixed || conflicts.some(c=>!g.ids.some(id=>c.includes(id)))) continue;
      const id = g.ids[0], p = nodes[id];
      let best, space = 0;
      for (let x = 95; x <= 905; x += 135) for (let y = 95; y <= 905; y += 135) {
        const next = move(level,nodes,id,{x,y});
        if (distance(next[id],p) <= MOVE_EPS || !analyze(level,next).solved) continue;
        const gap = Math.min(...g.ids.flatMap(i=>next.map((q,j)=>i===j?Infinity:distance(q,next[i]))));

        let clearance = 120;
        for (const e of level.edges) {
          const a = next[e.a], b = next[e.b], dx = b.x-a.x, dy = b.y-a.y;
          next.forEach((q,j)=>{
            if (e.a === j || e.b === j) return;
            const t = Math.min(1,Math.max(0,((q.x-a.x)*dx+(q.y-a.y)*dy)/(dx*dx+dy*dy)));
            clearance = Math.min(clearance,Math.hypot(q.x-a.x-t*dx,q.y-a.y-t*dy));
          });
        }
        const score = Math.min(190,gap) + clearance*2 - distance(next[id],p)*.08;
        if (score > space && gap >= GAP+12) {
          best = {id, point:next[id]}; space = score;
        }
      }
      if (best) return best;
    }
    if (!level.pieces) return classicHint(level,nodes);
    const candidates = [], pending = groups.filter(g=>!g.fixed && distance(nodes[g.ids[0]],level.solution[g.ids[0]])>MOVE_EPS);
    function consider(g,point,parking) {
      const id = g.ids[0], next = move(level,nodes,id,point);
      if (distance(nodes[id],next[id]) <= MOVE_EPS) return;
      if (g.ids.some(i=>next.some((q,j)=>i!==j && distance(q,next[i])<GAP+12))) return;
      if (parking && g.ids.some(i=>level.solution.some(q=>distance(q,next[i])<GAP+12))) return;
      const r = analyze(level,next);
      const score = r.crossings.length + 4*r.crowded.length + distance(nodes[id],next[id])/3000;
      candidates.push({id, point:next[id], score});
    }
    for (const g of pending) consider(g,level.solution[g.ids[0]],false);
    if (!candidates.length) {
      // Break a cycle of occupied homes by parking a blocker off every home.
      for (const g of pending) {
        if (!g.ids.some(i=>level.solution.some(q=>distance(nodes[i],q)<GAP+12))) continue;
        for (let x=85;x<=915;x+=80) for (let y=85;y<=915;y+=80) consider(g,{x,y},true);
      }
    }
    if (candidates.length) return candidates.sort((a,b)=>a.score-b.score)[0];
    const id = pending[0].ids[0];
    return {id, point:level.solution[id]};
  }
  const api = { levels, analyze, contact, clone, distance, hint, spread, clamp, validNodes, inBounds,
    SIZE, GAP, MOVE_EPS, piece, move, exchange, railEnds, daily, dayKey };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.YarnUntangle = Object.freeze(api);
})(typeof window !== 'undefined' ? window : globalThis);
