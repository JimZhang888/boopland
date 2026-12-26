/* All geometry lives in court space. X = lane 0…4, h = height above the rim.
   A shot owns its trajectory, contact times and landing. Drawing never integrates
   physics and changing the aspect ratio never changes the scoring envelope. */
'use strict';
const Court = (() => {
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  const margin = 1.1, width = 4 + margin * 2;
  const xRatio = x => (x + margin) / width;
  // L and R refer to parts of the rim, C is a straight shot. A small letter
  // means a flat arc. ~ enables the side boards. < > * place a low or twin star.
  const book = [
    [2,'R2 C'],
    [2,'L2 R2> C'],
    [2,'C r2 L2 L2'],
    [2,'L2 C R2 R2 C'],
    [0,'R2> R2> L2 C L2'],
    [2,'R2 C L2 L2> R2 R2<'],
    [2,'L1 L1 R2> C R1>'],
    [1,'R3 L1 l2< R2< R1'],
    [2,'r1 R1 l2 L1 r2 C'],
    [3,'l3 R2< c R1 l1> L2>'],
    [0,'R4 l2> R1 L3< c r2'],
    [2,'L1 r2 R1> L3 l1 R4 L2'],
    [2,'R2 R2~ L2< L2~> C'],
    [1,'L2~ R3 L1 R3~> L2 C'],
    [0,'L3~ r2 R3~ l1 L2~ R2>'],
    [2,'R3~ L3 l2~ R3 R2~ c L2>'],
    [4,'R4~> L2~ r3 R2~ L3 l1~ C'],
    [1,'r2 R3~< L2 L3~ R2> r3~ L2'],
    [2,'R2* L2> C L2* R2>'],
    [0,'R4* l2> l2 C R3* r1 L2>'],
    [3,'R2~* l2> r2 L2* c L1 L1> C R2*'],
    [2,'L2* r1> R3* l3 R2< R2~ L3*'],
    [4,'L4* r2> R2* c L2 C R3~* l2 R3 L2>'],
    [2,'r2> L3* L3~ R3* l2> L2~* R2> r1> L4*']
  ];
  const arc = (x, d, len, high, board, duration) => {
    if (x === 0 || x === 4) d = Math.abs(d) * (x === 0 ? 1 : -1) * (board ? -1 : 1);
    const dx = board ? d * len : clamp(x + d * len, 0, 4) - x;
    const end = x + dx;
    const wall = end < 0 ? -.5 : end > 4 ? 4.5 : null;
    return {x, dx, high, duration, wall, to:wall == null ? end : 2 * wall - end};
  };
  function point(a, t) {
    const raw = a.x + a.dx * t;
    const x = raw < -.5 ? -1 - raw : raw > 4.5 ? 9 - raw : raw;
    return {x, h:a.drop ? a.high * (1 - t * t) : a.high * (4 * t * (1 - t))};
  }
  function stage(id, mirror = false, lap = 0) {
    const [start, line] = book[id];
    const chapter = Math.floor(id/6);
    const half = [.156,.15,.145,.139][chapter];
    const speed = [1.91,1.75,1.62,1.52][chapter] - Math.min(.23,lap * .025);
    const goals = [];
    let x = mirror ? 4 - start : start;
    const opening = x;
    const beats = line.split(' ');
    for (const word of beats) {
      const len = +word[1] || 2;
      const low = word[0].toLowerCase() === word[0];
      const high = low ? .63 : 1;
      const board = word.includes('~');
      const d = ('LCR'.indexOf(word[0].toUpperCase()) - 1) * (mirror ? -1 : 1);
      const duration = speed * (low ? .83 : 1) + Math.max(0,len-2)*.1;
      const a = arc(x,d,len,high,board,duration);
      const times = word.includes('*') ? [.24,.66] : [word.includes('<') ? .23 : word.includes('>') ? .77 : .5];
      for (let i = 0; i < times.length; i++) {
        goals.push({...point(a,times[i]), from:x, len, high, board, duration, twin:i === 1});
      }
      x = a.to;
    }
    return {id, mirror, lap, chapter, half, speed, goals, opening, par:beats.length,
      limit:beats.length + (lap ? 1 : id < 6 ? 3 : 2)};
  }
  function fresh(level) {
    return {flight:{x:level.opening,to:level.opening,dx:0,high:Math.abs(level.goals[0].x-level.opening)<.4 ? .54 : .84,drop:true,duration:level.speed*.82,hits:[]},
      t:0, hoop:xRatio(level.opening)-(level.id===0?(level.mirror?-1:1)*level.half*.65:0), score:0, jumps:0, chain:0, peak:0, used:false, outcome:''};
  }
  const center = (level, x) => clamp(x, level.half + .012, 1-level.half-.012);
  function zone(level, landing, hoop) {
    const q = (xRatio(landing) - hoop) / level.half;
    return Math.abs(q) > 1.000001 ? null : Math.abs(q) <= 1/3 + 1e-7 ? 0 : Math.sign(q);
  }
  // Locate the first swept contact in a fixed grid, independent of frame rate.
  // The radii are the sum of the ball and the solid core of a star.
  function contact(a, goal, after) {
    for (let i = after; i <= 240; ++i) {
      const p = point(a,i/240);
      if (((p.x-goal.x)/.32)**2 + ((p.h-goal.h)/.135)**2 <= 1) return i;
    }
    return null;
  }
  function predict(level, x, score, dir) {
    const g = level.goals[score];
    if (!g || dir == null) return null;
    // Off-route balls can always be passed back to the intended takeoff lane.
    const gap = Math.abs(g.from - x);
    const a = arc(x,dir,gap || g.len,g.high,!gap && g.board,g.duration);
    a.hits = [];
    let tick = 0;
    for (let i = score; i < level.goals.length; ++i) {
      tick = contact(a,level.goals[i],tick);
      if (tick == null) break;
      a.hits.push({i, t:tick/240});
      if (!level.goals[i+1]?.twin) break;
      ++tick;
    }
    // On a recovery arc the ball may pass through the next, still inactive
    // target. Keep that target as a preview until the ball has passed it.
    const next = level.goals[score+a.hits.length];
    if (a.hits.length && next) {
      for (let i=240; i>tick; --i) {
        const p = point(a,i/240);
        if (((p.x-next.x)/.36)**2 + ((p.h-next.h)/.15)**2 <= 1) {
          a.reveal = i/240;
          break;
        }
      }
    }
    return a;
  }
  function landingScore(s) {
    const hits = s.flight.hits;
    return hits.length ? hits[hits.length-1].i + 1 : s.score;
  }
  const preview = (level,s) => predict(level, s.flight.to, landingScore(s), zone(level,s.flight.to,s.hoop));
  // Search only when using the one rescue. A rewind to the immediately
  // preceding shot could leave fewer bounces than the shortest route.
  function recoverable(level,s) {
    const left = level.limit - s.jumps;
    const queue = [[s.flight.to,landingScore(s),0]];
    const seen = new Set();
    for (const [x,n,spent] of queue) {
      if (n === level.goals.length) return true;
      const state = n * 5 + x;
      if (spent >= left || seen.has(state)) continue;
      seen.add(state);
      for (const d of [-1,0,1]) {
        const hoop = center(level,xRatio(x)-d*level.half*2/3);
        if (zone(level,x,hoop)!==d) continue;
        const a = predict(level,x,n,d);
        queue.push([a.to,n+a.hits.length,spent+1]);
      }
    }
    return false;
  }
  function advance(level,s,seconds,emit) {
    while (seconds > 1e-9 && !s.outcome) {
      const a = s.flight, prev = s.t;
      const dt = Math.min(seconds,(1-prev)*a.duration);
      seconds -= dt;
      s.t = Math.min(1,prev + dt/a.duration);
      if (a.wall != null) {
        const w = (a.wall - a.x)/a.dx;
        if (prev < w && s.t >= w) emit('bank',point(a,w));
      }
      for (const hit of a.hits) if (s.t >= hit.t && s.score === hit.i) {
        ++s.score;
        ++s.chain;
        s.peak = Math.max(s.chain,s.peak);
        emit('star',level.goals[hit.i]);
      }
      if (s.t < 1-1e-9) break;
      s.t = 1;
      const dir = zone(level,a.to,s.hoop);
      if (dir == null) s.outcome = s.hoop < xRatio(a.to) ? 'right' : 'left';
      else if (s.score === level.goals.length) s.outcome = 'won';
      else if (s.jumps === level.limit) s.outcome = 'empty';
      if (s.outcome) {
        emit(s.outcome,{x:a.to,h:0});
        break;
      }
      emit('catch',{x:a.to,h:0});
      const next = predict(level,a.to,s.score,dir);
      if (!next.hits.length) s.chain = 0;
      ++s.jumps;
      s.flight = next;
      s.t = 0;
      emit('launch',next);
    }
  }
  return {count:book.length, stage, recoverable, fresh, point, center, zone, predict, preview, advance,
    landingScore, xRatio, clamp, width};
})();
