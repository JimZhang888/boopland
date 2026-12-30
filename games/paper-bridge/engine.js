(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PaperBridge = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const WIDTH = 960, HEIGHT = 560, GRID = 40, DECK = 320, DT = 1 / 120, MAX_MEMBERS = 180;
  const MATERIALS = Object.freeze({
    road: { cost: 60, max: 90, stiffness: 22000, strength: 6000, weight: 0.8 },
    wood: { cost: 36, max: 130, stiffness: 35000, strength: 7200, weight: 0.45 },
    rope: { cost: 20, max: 360, stiffness: 24000, strength: 5000, weight: 0.15 }
  });
  const LEVELS = [
    { left: 320, right: 640, budget: 1600, limits: { road: 4, wood: 12, rope: 0 }, mass: 3, speed: 52, anchors: [], style: 'truss', height: -80 },
    { left: 280, right: 680, budget: 2050, limits: { road: 5, wood: 15, rope: 0 }, mass: 3.3, speed: 55, anchors: [], style: 'truss', height: -80 },
    { left: 280, right: 680, budget: 1350, limits: { road: 5, wood: 4, rope: 6 }, mass: 3, speed: 55, anchors: [[280, 160], [680, 160]], style: 'cable' },
    { left: 240, right: 720, budget: 2450, limits: { road: 6, wood: 18, rope: 2 }, mass: 3.6, speed: 58, anchors: [[440, 400], [520, 400]], style: 'truss', height: 80 },
    { left: 280, right: 680, budget: 2450, limits: { road: 5, wood: 15, rope: 4 }, mass: 6, speed: 48, anchors: [[480, 120]], style: 'hybrid', height: 80 },
    { left: 240, right: 720, budget: 1750, limits: { road: 6, wood: 4, rope: 8 }, mass: 4.2, speed: 56, anchors: [[240, 160], [720, 160]], style: 'cable' },
    { left: 280, right: 680, budget: 2000, limits: { road: 5, wood: 14, rope: 0 }, mass: 4.2, speed: 58, anchors: [], style: 'truss', height: -80 },
    { left: 240, right: 720, budget: 1670, limits: { road: 6, wood: 2, rope: 6 }, mass: 5, speed: 60, wind: 12, anchors: [[240, 160], [720, 160]], style: 'cable' },
    { left: 240, right: 720, budget: 3100, limits: { road: 6, wood: 17, rope: 5 }, mass: 7, speed: 56, anchors: [[480, 120]], style: 'hybrid', height: 80 },
    { left: 200, right: 760, budget: 2840, limits: { road: 7, wood: 20, rope: 0 }, mass: 4.5, speed: 60, wind: 18, anchors: [[480, 240]], style: 'truss', height: -80 },
    { left: 200, right: 760, budget: 1850, limits: { road: 7, wood: 2, rope: 6 }, mass: 5.5, speed: 60, wind: 22, anchors: [[200, 160], [760, 160]], style: 'cable' },
    { left: 240, right: 720, budget: 3100, limits: { road: 6, wood: 17, rope: 5 }, mass: 8, speed: 60, wind: 24, anchors: [[480, 120]], style: 'hybrid', height: 80 },
    { left: 160, right: 800, budget: 3250, limits: { road: 8, wood: 23, rope: 0 }, mass: 5, speed: 64, wind: 28, anchors: [[440, 400], [520, 400]], style: 'truss', height: 80 },
    { left: 160, right: 800, budget: 2400, limits: { road: 8, wood: 0, rope: 8 }, mass: 6, speed: 62, wind: 32, anchors: [[160, 160], [800, 160]], style: 'cable' },
    { left: 200, right: 760, budget: 3700, limits: { road: 7, wood: 20, rope: 6 }, mass: 9, speed: 60, wind: 36, anchors: [[480, 120]], style: 'hybrid', height: 80 },
    { left: 160, right: 800, budget: 2380, limits: { road: 8, wood: 0, rope: 8 }, mass: 7, speed: 64, wind: 40, anchors: [[160, 160], [800, 160]], style: 'cable' },
    { left: 200, right: 760, budget: 3700, limits: { road: 7, wood: 20, rope: 6 }, mass: 10, speed: 62, wind: 44, anchors: [[480, 120]], style: 'hybrid', height: 80 },
    { left: 160, right: 800, budget: 4300, limits: { road: 8, wood: 23, rope: 7 }, mass: 12, speed: 64, wind: 48, anchors: [[480, 120]], style: 'hybrid', height: 80 },
    { left: 240, right: 720, budget: 2420, limits: { road: 6, wood: 17, rope: 0 }, mass: 13, speed: 62, wind: 50, anchors: [[440, 400], [520, 400]], style: 'truss', height: 80 },
    { left: 160, right: 800, budget: 4200, limits: { road: 8, wood: 23, rope: 7 }, mass: 13, speed: 64, wind: 54, anchors: [[400, 120], [560, 120]], style: 'hybrid', height: 80 },
    { left: 120, right: 840, budget: 4930, limits: { road: 9, wood: 26, rope: 8 }, mass: 13, speed: 66, wind: 56, anchors: [[480, 120]], style: 'hybrid', height: 80 },
    { left: 200, right: 760, budget: 3720, limits: { road: 7, wood: 20, rope: 6 }, mass: 14, speed: 64, wind: 58, anchors: [[400, 120]], style: 'hybrid', height: 80 },
    { left: 160, right: 800, budget: 2400, limits: { road: 8, wood: 0, rope: 8 }, mass: 9, speed: 66, wind: 60, anchors: [[160, 160], [800, 160]], style: 'cable' },
    { left: 120, right: 840, budget: 4760, limits: { road: 9, wood: 26, rope: 8 }, mass: 14, speed: 68, wind: 62, anchors: [[400, 120], [560, 120]], style: 'hybrid', height: 80 },
    { left: 200, right: 760, budget: 2840, limits: { road: 7, wood: 20, rope: 0 }, mass: 14, speed: 64, wind: 64, anchors: [[480, 240]], style: 'truss', height: -80 },
    { left: 160, right: 800, budget: 4300, limits: { road: 8, wood: 23, rope: 7 }, mass: 16, speed: 66, wind: 66, anchors: [[480, 120]], style: 'hybrid', height: 80 },
    { left: 120, right: 840, budget: 4760, limits: { road: 9, wood: 26, rope: 8 }, mass: 16, speed: 68, wind: 68, anchors: [[320, 120], [640, 120]], style: 'hybrid', height: 80 },
    { left: 200, right: 760, budget: 3720, limits: { road: 7, wood: 20, rope: 6 }, mass: 17, speed: 66, wind: 70, anchors: [[560, 120]], style: 'hybrid', height: 80 },
    { left: 120, right: 840, budget: 4930, limits: { road: 9, wood: 26, rope: 8 }, mass: 18, speed: 68, wind: 72, anchors: [[480, 120]], style: 'hybrid', height: 80 },
    { left: 120, right: 840, budget: 4760, limits: { road: 9, wood: 26, rope: 8 }, mass: 20, speed: 70, wind: 76, anchors: [[400, 120], [560, 120]], style: 'hybrid', height: 80 }
  ];

  // New routes are composed from independently anchored bays. In each bay
  // a hatched cut-out removes part of the working grid, including through-lines.
  // A/V: timber above/below. S/L/R: central or offset hanging fan. P: rock
  // shoes. X: twin suspension. H: alternating compression and suspension.
  const routes = [
    // bays, vehicle tonnes, crosswind, hanging freight [deck joint, tonnes], front axle share
    ['P4', 7, 12, [], .5],
    ['S5', 8, 18, [], .5],
    ['A3 V3', 8, 24, [], .5],
    ['P3 S4', 10, 26, [], .5],
    ['V4 A3', 9, 30, [], .5],
    ['H6', 12, 35, [], .5],
    ['L4', 8, 20, [[1,3]], .5],
    ['P5', 9, 27, [[3,4]], .5],
    ['S3 V3', 9, 30, [[2,3],[4,2]], .5],
    ['X7', 10, 38, [[3,3],[5,3]], .5],
    ['A3 P4', 11, 40, [[2,2],[5,3]], .5],
    ['H4 R4', 12, 44, [[1,3],[6,2]], .5],
    ['R5', 10, 26, [], .72],
    ['V3 S3', 10, 32, [], .24],
    ['H7', 11, 44, [], .78],
    ['L4 A4', 11, 46, [], .3],
    ['P3 V3 P3', 12, 50, [], .72],
    ['X8', 11, 52, [], .22],
    ['S3 H4', 11, 36, [[1,3],[5,2]], .7],
    ['P4 A4', 11, 42, [[2,4],[6,2]], .26],
    ['V3 R5', 11, 52, [[1,2],[6,4]], .76],
    ['H4 H5', 14, 60, [[2,3],[5,3],[8,3]], .25],
    ['L3 P3 R3', 15, 64, [[1,3],[4,4],[8,3]], .7],
    ['A3 H3 V3', 13, 70, [[2,2],[4,4],[7,2]], .32]
  ];
  function route([spec, mass, wind, freight, share], district) {
    const bays = spec.split(' '), road = bays.reduce((n,b)=>n+Number(b[1]),0);
    const left = 480-road*40, right = 960-left;
    const anchors = [], zones = [], braces = [];
    let x=left;
    for(const bay of bays) {
      const kind=bay[0], n=Number(bay[1]), end=x+n*80, mid=(x+end)/2;
      if(x!==left) anchors.push([x,DECK]);
      const clear=(a,b,high)=>zones.push({x:a+9, w:b-a-18, y:high?64:346, h:high?220:110});
      const brace=(ax,ay,bx,by,type='wood')=>braces.push({type,a:{x:ax,y:ay},b:{x:bx,y:by}});
      if(kind==='A'||kind==='V'){
        const y=kind==='A'?240:400;
        clear(x,end,y>DECK);
        for(let j=x;j<end;j+=80){
          brace(j,DECK,j+40,y); brace(j+40,y,j+80,DECK);
          if(j+80<end) brace(j+40,y,j+120,y);
        }
      } else {
        if(kind!=='H') clear(x,end,kind==='P');
        for(let j=1;j<n;j++){
          const deck=x+80*j, low=kind==='P'||(kind==='H'&&j%2===1);
          const ax=kind==='P'?Math.min(x+Math.ceil(j/2)*160-40,end-80):
            kind==='H'?deck:kind==='X'?(deck<=mid?x+120:end-120):
            mid+(kind==='L'?-80:kind==='R'?80:0);
          const ay=low?400:kind==='H'?200:160;
          if(!anchors.some(a=>a[0]===ax&&a[1]===ay)) anchors.push([ax,ay]);
          brace(ax,ay,deck,DECK,low?'wood':'rope');
          if(kind==='H')clear(deck-40,deck+40,low);
        }
      }
      x=end;
    }
    const counts = { road, wood:0, rope:0 };
    let price=road*120;
    for(const e of braces){counts[e.type]++;price+=cost(e);}
    if(counts.wood)counts.wood+=2;
    if(counts.rope)counts.rope++;
    return {left,right,anchors,zones,braces,limits:counts,budget:Math.ceil(price/8.4)*10,
      mass,wind,speed:72,style:'route',district,share,
      freight:freight.map(([i,weight])=>({x:left+80*i,weight}))};
  }
  function daily(day) {
    // Each date uses an independently saved reverse route, with a different
    // wind and weight distribution. Use calendar days, independent of DST.
    const seed=Math.floor(Date.parse(day+'T00:00:00Z')/86400000);
    const index=((seed*7)%24+24)%24, source=LEVELS[30+index];
    const mirror=p=>({x:960-p.x,y:p.y});
    return {...source, day, index:30+index, wind:source.wind+7,
      share:source.share===.5 ? .65 : 1-source.share,
      anchors:source.anchors.map(([x,y])=>[960-x,y]),
      zones:source.zones.map(z=>({...z,x:960-z.x-z.w})),
      freight:source.freight.map(f=>({...f,x:960-f.x})),
      braces:source.braces.map(e=>({...e,a:mirror(e.a),b:mirror(e.b)}))};
  }
  function obstructed(level,a,b) {
    return level.zones?.some(z=>{
      let lo=0, hi=1;
      for(const axis of ['x','y']){
        const start=z[axis], end=start+(axis==='x'?z.w:z.h), d=b[axis]-a[axis];
        if(!d){ if(a[axis]<start||a[axis]>end)return false; continue; }
        const p=(start-a[axis])/d,q=(end-a[axis])/d;
        lo=Math.max(lo,Math.min(p,q));hi=Math.min(hi,Math.max(p,q));
      }
      return lo<=hi;
    })||false;
  }
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const same = (a, b) => a.x === b.x && a.y === b.y;
  const snap = p => ({ x: Math.round(p.x / GRID) * GRID, y: Math.round(p.y / GRID) * GRID });
  const freeLevel = level => ({ ...level, sandbox: true, budget: Infinity, limits: { road: Infinity, wood: Infinity, rope: Infinity } });
  // Keep the public load-list format for callers inspecting a route.
  const testLoads = level => [level.mass];
  const windAt = (level, time) => (level.wind || 0) * (Math.sin(time * 1.7) * .65 + Math.sin(time * .61) * .35);
  const newCar = level => ({ x: level.left - 90, y: DECK - 13, vy: 0, angle: 0, air: 0, progress: 0, contacts: [] });
  const anchors = level => [{ x: level.left, y: DECK }, { x: level.right, y: DECK }, ...level.anchors.map(([x, y]) => ({ x, y }))];
  const allowedPoint = (level, p) => p && Number.isFinite(p.x) && Number.isFinite(p.y) && p.x >= level.left && p.x <= level.right && p.y >= 80 && p.y <= 440 && !((p.x === level.left || p.x === level.right) && p.y > DECK && !anchors(level).some(a => same(a, p)));
  const cost = edge => Math.ceil(distance(edge.a, edge.b) / GRID * MATERIALS[edge.type].cost);
  function usage(edges) {
    const counts = { road: 0, wood: 0, rope: 0 };
    let spent = 0;
    edges.forEach(edge => { counts[edge.type]++; spent += cost(edge); });
    return { spent, counts };
  }
  routes.forEach((data,i)=>LEVELS.push(route(data,Math.floor(i/6))));
  function validate(level, edges, edge) {
    if (!edge || !edge.a || !edge.b) return 'invalid';
    const material = typeof edge.type==='string' && Object.hasOwn(MATERIALS, edge.type) ? MATERIALS[edge.type] : null;
    if (!material || ![edge.a.x, edge.a.y, edge.b.x, edge.b.y].every(Number.isFinite)) return 'invalid';
    const length = distance(edge.a, edge.b);
    if (length < 16) return 'short';
    if (length > material.max + 0.01) return 'long';
    for (const p of [edge.a, edge.b]) {
      if (!allowedPoint(level, p)) return 'bounds';
    }
    if (obstructed(level,edge.a,edge.b)) return 'blocked';
    if (edge.type === 'road' && Math.abs(edge.a.y - edge.b.y) > Math.abs(edge.a.x - edge.b.x) * 0.55) return 'slope';
    if (edges.some(e => (same(e.a, edge.a) && same(e.b, edge.b)) || (same(e.a, edge.b) && same(e.b, edge.a)))) return 'duplicate';
    // Collinear overlap would create invisible double-strength members.
    if (edges.some(e => {
      const dx = edge.b.x - edge.a.x, dy = edge.b.y - edge.a.y;
      const cross = p => (p.x - edge.a.x) * dy - (p.y - edge.a.y) * dx;
      if (Math.abs(cross(e.a)) > 0.1 || Math.abs(cross(e.b)) > 0.1) return false;
      const project = p => ((p.x - edge.a.x) * dx + (p.y - edge.a.y) * dy) / (length * length);
      const lo = Math.min(project(e.a), project(e.b)), hi = Math.max(project(e.a), project(e.b));
      return Math.min(1, hi) - Math.max(0, lo) > 0.01;
    })) return 'overlap';
    if (edges.length >= MAX_MEMBERS) return 'capacity';
    const used = usage(edges);
    if (used.counts[edge.type] >= level.limits[edge.type]) return 'stock';
    if (used.spent + cost(edge) > level.budget) return 'budget';
    return null;
  }
  // Only a point on the open segment is a joint. A nearby point or a crossing
  // between two member interiors must not bend or weld the stroke.
  function insideSegment(a, b, p) {
    const dx = b.x - a.x, dy = b.y - a.y;
    return Math.abs((p.x - a.x) * dy - (p.y - a.y) * dx) < 1e-7 &&
      (p.x - a.x) * (p.x - b.x) + (p.y - a.y) * (p.y - b.y) < 0;
  }
  function cutAt(edge, joints) {
    const { a, b, type } = edge;
    const cuts = joints.filter(p => insideSegment(a, b, p));
    if (!cuts.length) return [edge];
    cuts.sort((p, q) => distance(a, p) - distance(a, q));
    const result = [];
    let start = a;
    for (const end of cuts) {
      if (!same(start, end)) result.push({ type, a: start, b: end });
      start = end;
    }
    result.push({ ...edge, a: start });
    return result;
  }
  // Apply length limits only between required joints.
  function divideSpan(level, edge) {
    const length = distance(edge.a, edge.b), max = MATERIALS[edge.type].max;
    if (length <= max + .01) return [edge];
    let pieces = null;
    if (edge.type === 'road' && [edge.a, edge.b].every(p => p.x % GRID === 0 && p.y % GRID === 0) && Math.abs(edge.b.y - edge.a.y) <= Math.abs(edge.b.x - edge.a.x) * .5) {
      // A ramp needs two horizontal squares for each vertical square. Keep a
      // possible final one-square piece flat instead of rounding it into a cliff.
      const pairs = Math.floor(Math.abs(edge.b.x - edge.a.x) / (GRID * 2));
      const rise = (edge.b.y - edge.a.y) / GRID, direction = Math.sign(edge.b.x - edge.a.x);
      const points = [edge.a];
      for (let i = 1; i <= pairs; i++) points.push({ x: edge.a.x + direction * GRID * 2 * i, y: edge.a.y + Math.round(rise * i / pairs) * GRID });
      if (!same(points[points.length - 1], edge.b)) points.push(edge.b);
      pieces = points.slice(1).map((b, i) => ({ type: edge.type, a: { ...points[i] }, b: { ...b } }));
    }
    for (let count = Math.ceil(length / max); !pieces && count <= Math.ceil(length / 16); count++) {
      const points = [edge.a];
      for (let i = 1; i < count; i++) {
        const p = snap({ x: edge.a.x + (edge.b.x - edge.a.x) * i / count, y: edge.a.y + (edge.b.y - edge.a.y) * i / count });
        if (!same(p, points[points.length - 1]) && !same(p, edge.b)) points.push(p);
      }
      points.push(edge.b);
      const candidate = points.slice(1).map((b, i) => ({ type: edge.type, a: { ...points[i] }, b: { ...b } }));
      if (candidate.every(e => allowedPoint(level, e.a) && allowedPoint(level, e.b) && distance(e.a, e.b) >= 16 && distance(e.a, e.b) <= max + .01 && (e.type !== 'road' || Math.abs(e.a.y - e.b.y) <= Math.abs(e.a.x - e.b.x) * .55))) { pieces = candidate; break; }
    }
    // Remember which joints exist solely because of a material length limit.
    if (pieces) for (let i = 0; i < pieces.length - 1; i++) pieces[i].autoEnd = true;
    return pieces;
  }
  // A brace can be built after its beam. Split the beam at the new endpoint,
  // retiring only redundant automatic joints immediately beside the cut.
  function attachEnds(edges, ends, protectedPoints) {
    if (!edges.some(e => ends.some(p => insideSegment(e.a, e.b, p)))) return edges;
    const joints = protectedPoints.concat(edges.flatMap(e => [e.a, e.b]));
    const result = [];
    for (const edge of edges) {
      const parts = cutAt(edge, ends);
      for (const part of parts) {
        const prev = result.at(-1);
        if (prev?.autoEnd && prev.type === part.type && same(prev.b, part.a) &&
            ends.some(p => same(prev.a, p) || same(part.b, p)) &&
            insideSegment(prev.a, part.b, prev.b) &&
            distance(prev.a, part.b) <= MATERIALS[part.type].max + .01 &&
            joints.filter(p => same(p, prev.b)).length === 2) {
          result[result.length - 1] = { ...part, a: prev.a };
        } else result.push(part);
      }
    }
    return result;
  }
  // Older bridges can contain a continuous run that only looks connected.
  // Allow a deliberate retrace to replace it only when it covers the entire
  // stroke in the same material and there is an actual missing joint.
  function beforeRetrace(level, edges, stroke) {
    const { a, b, type } = stroke;
    const onLine = p => same(p, a) || same(p, b) || insideSegment(a, b, p);
    const run = edges.filter(e => e.type === type && onLine(e.a) && onLine(e.b));
    if (!run.length || Math.abs(run.reduce((total, e) => total + distance(e.a, e.b), 0) - distance(a, b)) > 1e-7) return edges;
    const rest = edges.filter(e => !run.includes(e));
    const joints = anchors(level).concat(rest.flatMap(e => [e.a, e.b]));
    return run.some(e => joints.some(p => insideSegment(e.a, e.b, p))) ? rest : edges;
  }
  // The preview and the editor use the same complete transaction. Never
  // change the old bridge if a split would exceed stock, budget or capacity.
  function planEdit(level, edges, strokes, ends) {
    const fail = error => ({ error, pieces: [] });
    const fixed = anchors(level);
    const base = attachEnds(edges, ends, fixed.concat(strokes.flatMap(e => [e.a, e.b])));
    if (level.parts && base !== edges) return fail('onePatch');
    const joints = fixed.concat(base.flatMap(e => [e.a, e.b]), strokes.flatMap(e => [e.a, e.b]));
    const pieces = [];
    for (const stroke of strokes) {
      if (!allowedPoint(level, stroke.a) || !allowedPoint(level, stroke.b)) return fail('bounds');
      for (const span of cutAt(stroke, joints)) {
        const parts = divideSpan(level, span);
        if (!parts) return fail(stroke.type === 'road' ? 'slope' : 'short');
        // Grid rounding on a ramp can also put a joint on the final path.
        for (const part of parts) pieces.push(...(parts.length > 1 ? cutAt(part, joints) : [part]));
      }
    }
    if (level.parts && (edges.length !== level.parts.length || pieces.length !== 1)) return fail('onePatch');
    const design = base === edges ? edges.slice() : [];
    for (const piece of base === edges ? pieces : base.concat(pieces)) {
      const error = validate(level, design, piece);
      if (error) return fail(error);
      design.push(piece);
    }
    return { error: null, pieces, design, base };
  }
  function planConnection(level, edges, edge) {
    if (!edge || typeof edge.type !== 'string' || !Object.hasOwn(MATERIALS, edge.type) || !edge.a || !edge.b) return { error: 'invalid', pieces: [] };
    const stroke = { type: edge.type, a: { ...edge.a }, b: { ...edge.b } };
    const input = level.parts ? edges : beforeRetrace(level, edges, stroke);
    const plan = planEdit(level, input, [stroke], [stroke.a, stroke.b]);
    if (!plan.error) plan.cost = plan.base === edges ? usage(plan.pieces).spent : usage(plan.design).spent - usage(edges).spent;
    return plan;
  }
  // Copy only missing members. New endpoints must form real joints, and
  // the entire edit must fit the same budget, stock and zones as a stroke.
  function mirrorPlan(level, edges) {
    if (level.parts) return {error:'onePatch'};
    const reflect = p => ({x:level.left+level.right-p.x, y:p.y});
    const strokes = [];
    for (const e of edges) {
      const a = reflect(e.a), b = reflect(e.b);
      if (edges.some(other => other.type === e.type &&
        ((same(other.a,a) && same(other.b,b)) || (same(other.b,a) && same(other.a,b))))) continue;
      strokes.push({type:e.type, a, b});
    }
    if (!strokes.length) return null;
    const edit = planEdit(level, edges, strokes, strokes.flatMap(e => [e.a,e.b]));
    if (!edit.error) edit.cost = usage(edit.design).spent - usage(edges).spent;
    return edit;
  }
  // Move a whole joint atomically: all incident members remain connected.
  function moveNode(level, edges, from, to) {
    if (anchors(level).some(a => same(a, from))) return { error: 'fixed' };
    if (!edges.some(e => same(e.a, from) || same(e.b, from))) return { error: 'invalid' };
    const fixed = [], moved = [];
    for (const e of edges) {
      if (same(e.a, from)) moved.push({ type: e.type, a: to, b: e.b });
      else if (same(e.b, from)) moved.push({ type: e.type, a: e.a, b: to });
      else fixed.push(e);
    }
    const { error, design } = planEdit(level, fixed, moved, [to]);
    return error ? { error } : { design, error: null };
  }
  function example(level) {
    const edges = [], add = (type, x1, y1, x2, y2) => edges.push({ type, a: { x: x1, y: y1 }, b: { x: x2, y: y2 } });
    const n = (level.right - level.left) / 80;
    for (let i = 0; i < n; i++) add('road', level.left + i * 80, DECK, level.left + (i + 1) * 80, DECK);
    if (level.braces) return edges.concat(level.braces.map(e=>({type:e.type,a:{...e.a},b:{...e.b}})));
    if (level.style !== 'cable') {
      for (let i = 0; i < n; i++) {
        const x = level.left + i * 80, y = DECK + level.height;
        add('wood', x, DECK, x + 40, y);
        add('wood', x + 40, y, x + 80, DECK);
        if (i < n - 1) add('wood', x + 40, y, x + 120, y);
      }
    }
    if (level.style === 'cable') {
      for (let i = 1; i < n; i++) {
        const x = level.left + i * 80;
        const tower = level.anchors[x <= (level.left + level.right) / 2 ? 0 : 1];
        add('rope', tower[0], tower[1], x, DECK);
        if (x === (level.left + level.right) / 2) add('rope', level.anchors[1][0], level.anchors[1][1], x, DECK);
      }
    }
    if (level.style === 'hybrid') for (let i = 1; i < n; i++) {
      const x = level.left + i * 80;
      const tower = level.anchors.filter(a => a[1] < DECK).reduce((near, a) => Math.hypot(a[0] - x, a[1] - DECK) < Math.hypot(near[0] - x, near[1] - DECK) ? a : near);
      add('rope', ...tower, x, DECK);
    }
    return edges;
  }
  // Each rescue must fail without its missing member, even with a fresh bridge.
  const faults=[[0,4],[1,5],[5,6],[6,5],[7,6],[9,16],[10,7],[12,17],[13,8],[15,8],[17,34],[18,12],[20,16],[21,16],[22,8],[24,7],[25,8],[26,36],[27,7],[28,9],[29,9],[30,4],[31,5],[32,6],[33,7],[34,7],[35,6],[36,4],[37,5],[38,6],[39,7],[40,7],[41,8],[42,5],[43,6],[44,7],[45,8],[46,9],[47,8],[48,7],[49,8],[50,8],[51,9],[52,9],[53,9]];
  const REPAIRS = faults.map(([index, missing]) => {
    const original = LEVELS[index], parts = example(original), [patch] = parts.splice(missing, 1);
    return { ...original, index, parts, patch };
  });
  function guide(level) {
    const target=example(level);
    if(level.left===280 && level.style==='hybrid' && level.mass===6) target.pop();
    return target;
  }
  function repair(level,design) {
    const target=guide(level);
    const matches=(e,f)=> e.type===f.type && ((same(e.a,f.a)&&same(e.b,f.b))||(same(e.a,f.b)&&same(e.b,f.a)));
    const extra=design.filter(e=>!target.some(f=>matches(e,f)));
    const missing=target.filter(e=>!design.some(f=>matches(e,f)));
    if(!missing.length&&!extra.length)return null;
    const remove=extra.length>0 && (!missing.length||validate(level,design,missing[0])!==null);
    const edge=remove?extra.at(-1):missing[0];
    return {edge,remove,count:missing.length+extra.length};
  }
  function connected(level, edges) {
    const start = `${level.left},${DECK}`, goal = `${level.right},${DECK}`, graph = new Map();
    for (const e of edges.filter(e => e.type === 'road')) {
      const a = `${e.a.x},${e.a.y}`, b = `${e.b.x},${e.b.y}`;
      if (!graph.has(a)) graph.set(a, []);
      if (!graph.has(b)) graph.set(b, []);
      graph.get(a).push(b); graph.get(b).push(a);
    }
    const seen = new Set([start]), queue = [start];
    while (queue.length) for (const next of graph.get(queue.shift()) || []) if (!seen.has(next)) { seen.add(next); queue.push(next); }
    return seen.has(goal);
  }
  function createSimulation(level, design) {
    const nodes = [], lookup = new Map();
    const fixed = anchors(level);
    function node(p) {
      const key = `${p.x},${p.y}`;
      if (!lookup.has(key)) {
        lookup.set(key, nodes.length);
        nodes.push({ x: p.x, y: p.y, ox: p.x, oy: p.y, px: p.x, py: p.y, vx: 0, vy: 0, fixed: fixed.some(a => same(a, p)), mass: 0.35, load: 0 });
      }
      return lookup.get(key);
    }
    const edges = design.map(e => {
      const a = node(e.a), b = node(e.b), material = MATERIALS[e.type];
      const length = distance(e.a, e.b), mass = material.weight * length / GRID / 2;
      nodes[a].mass += mass; nodes[b].mass += mass;
      return { a, b, type: e.type, length, lambda: 0, stress: 0, peak: 0, damage: 0, broken: false };
    });
    // Attach freight to a material coordinate, even on a ramp. A sagging
    // road must not shed its payload by moving outside a collision tolerance.
    const freight=(level.freight||[]).map(f=>{
      const edge=edges.find(e=>e.type==='road'&&(nodes[e.a].x-f.x)*(nodes[e.b].x-f.x)<=0);
      const t=edge?(f.x-nodes[edge.a].x)/(nodes[edge.b].x-nodes[edge.a].x):0;
      return {...f,edge,t};
    });
    return { level, nodes, edges, freight, time: 0, completed: 0, loads: testLoads(level), progress: 0, wind: 0,
      firstBreak:null, critical:null, accumulator: 0, status: 'running', reason: null, broken: 0, maxStress: 0, paused: false, car: newCar(level), particles: [] };
  }
  function surface(sim, x, nearY) {
    const { level, nodes } = sim;
    if (x <= level.left || x >= level.right) return { y: DECK, edge: null, t: 0 };
    let result = null;
    sim.edges.forEach(edge => {
      if (edge.type !== 'road' || edge.broken) return;
      const a = nodes[edge.a], b = nodes[edge.b], dx = b.x - a.x;
      if (Math.abs(dx) < 3) return;
      const t = (x - a.x) / dx;
      if (t < -0.015 || t > 1.015) return;
      const y = a.y + (b.y - a.y) * t;
      if (Math.abs(y - nearY) < 38 && (!result || Math.abs(y - nearY) < Math.abs(result.y - nearY))) result = { y, edge, t: Math.max(0, Math.min(1, t)) };
    });
    return result;
  }
  function step(sim) {
    const { nodes, edges, car, level } = sim;
    const dt = DT, gravity = 260;
    sim.time += dt;
    sim.wind = windAt(level, sim.time);
    nodes.forEach(n => { n.load = 0; });
    for (const {edge,t,weight} of sim.freight) {
      if(edge&&!edge.broken){
        nodes[edge.a].load+=weight*(1-t);
        nodes[edge.b].load+=weight*t;
      }
    }
    for (const [index,hit] of car.contacts.entries()) {
      const fraction=index===1?(level.share??.5):1-(level.share??.5);
      if (hit?.edge && !hit.edge.broken) {
        nodes[hit.edge.a].load += level.mass * fraction * (1 - hit.t);
        nodes[hit.edge.b].load += level.mass * fraction * hit.t;
      }
    }
    nodes.forEach(n => {
      n.px = n.x; n.py = n.y;
      if (n.fixed) return;
      n.vx *= 0.992; n.vy *= 0.992;
      n.vx += sim.wind * dt;
      n.vy += gravity * (1 + n.load / n.mass) * dt;
      n.x += n.vx * dt; n.y += n.vy * dt;
    });
    edges.forEach(e => { e.lambda = 0; });
    // XPBD: rods resist both compression and tension; a slack rope exerts no push.
    for (let iteration = 0; iteration < 16; iteration++) {
      for (const e of edges) {
        if (e.broken) continue;
        const a = nodes[e.a], b = nodes[e.b], dx = b.x - a.x, dy = b.y - a.y;
        const len = Math.hypot(dx, dy) || 0.001;
        const c = len - e.length;
        if (e.type === 'rope' && c <= 0 && e.lambda === 0) continue;
        const wa = a.fixed ? 0 : 1 / a.mass, wb = b.fixed ? 0 : 1 / b.mass;
        if (wa + wb === 0) continue;
        const alpha = 1 / (MATERIALS[e.type].stiffness * dt * dt);
        let dl = (-c - alpha * e.lambda) / (wa + wb + alpha);
        if (e.type === 'rope' && e.lambda + dl > 0) dl = -e.lambda;
        e.lambda += dl;
        a.x -= wa * dl * dx / len; a.y -= wa * dl * dy / len;
        b.x += wb * dl * dx / len; b.y += wb * dl * dy / len;
      }
    }
    nodes.forEach(n => {
      if (n.fixed) { n.x = n.ox; n.y = n.oy; return; }
      n.vx = (n.x - n.px) / dt; n.vy = (n.y - n.py) / dt;
    });
    for (const e of edges) {
      if (e.broken) continue;
      const force = Math.abs(e.lambda) / (dt * dt);
      const ratio = force / MATERIALS[e.type].strength;
      e.stress += (ratio - e.stress) * 0.08;
      e.peak = Math.max(e.peak, e.stress);
      if(e.stress>sim.maxStress){
        sim.maxStress=e.stress;
        sim.critical={index:edges.indexOf(e),x:car.x,stress:e.stress};
      }
      e.damage = ratio > 1 ? e.damage + dt * (ratio - 0.85) : Math.max(0, e.damage - dt * 0.5);
      if (e.damage > 0.13 || distance(nodes[e.a], nodes[e.b]) > e.length * 1.22) {
        e.broken = true; sim.broken++; e.brokeAt=sim.time;
        if(!sim.firstBreak)sim.firstBreak={index:edges.indexOf(e),x:car.x,stress:e.stress};
      }
    }
    if (sim.time > 0.65) car.x += level.speed * dt * (car.air > 0.2 ? 0.6 : 1);
    const left = surface(sim, car.x - 20, car.y + 13), right = surface(sim, car.x + 20, car.y + 13);
    car.contacts = [left, right];
    if (left && right && Math.abs(left.y - right.y) < 32) {
      car.y = (left.y + right.y) / 2 - 13;
      car.angle += (Math.atan2(right.y - left.y, 40) - car.angle) * 0.2;
      car.vy = 0; car.air = 0;
    } else {
      car.vy += gravity * dt; car.y += car.vy * dt; car.air += dt;
      car.angle += dt * 0.7;
    }
    car.progress = Math.max(0, Math.min(1, (car.x - level.left) / (level.right - level.left)));
    sim.progress = car.progress;
    if (car.y > 485 || car.air > 0.7 || sim.time > 24) {
      sim.status = 'lost'; sim.reason = sim.broken ? 'broken' : 'fall';
    } else if (car.x > level.right + 65 && car.air < 0.05) {
      sim.completed = 1;
      sim.status = 'won';
    }
  }
  function advance(sim, seconds) {
    if (sim.paused || sim.status !== 'running') return sim;
    sim.accumulator += Math.max(0, Math.min(seconds, 0.1));
    while (sim.accumulator >= DT && sim.status === 'running') { step(sim); sim.accumulator -= DT; }
    return sim;
  }
  function stars(level, edges, sim) {
    if (level.sandbox || sim.status !== 'won') return 0;
    return 1 + (sim.broken === 0 ? 1 : 0) + (usage(edges).spent <= level.budget * 0.85 ? 1 : 0);
  }
  function sanitizeDesign(level, value) {
    if (!Array.isArray(value) || value.length > MAX_MEMBERS) return [];
    const result = [];
    for (const e of value) {
      if (!e || !e.a || !e.b || validate(level, result, e)) return [];
      const member = { type: e.type, a: { x: e.a.x, y: e.a.y }, b: { x: e.b.x, y: e.b.y } };
      if (e.autoEnd === true) member.autoEnd = true;
      result.push(member);
    }
    return result;
  }
  return { WIDTH, HEIGHT, GRID, DECK, DT, MAX_MEMBERS, MATERIALS, guide, repair, daily, obstructed, LEVELS, REPAIRS, snap, freeLevel, testLoads, windAt, anchors, allowedPoint, cost, usage, validate, planConnection, mirrorPlan, moveNode, example, connected, createSimulation, advance, stars, sanitizeDesign, distance };
});
