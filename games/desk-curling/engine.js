(() => {
  'use strict';
  const rink = { left: 27, right: 833, top: 26, bottom: 378, startX: 112, centerY: 202, targetX: 657, radius: 18 };
  const base = 400;
  const radians = Math.PI / 180;
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const distanceForPower = power => 0.085 * power * power + 0.3 * power;
  function launchPoint(stones) {
    // A soft shot or a rebound can leave a cap on the launch mark.
    const spacing = 2 * rink.radius + 4;
    const spots = [0, -1, 1, -2, 2, -3, 3, -4, 4].map(offset => rink.centerY + offset * spacing);
    for (const x of [rink.startX, rink.startX - 4 * rink.radius]) {
      const y = spots.find(y => stones.every(stone => stone.removed ||
        Math.hypot(stone.x - x, stone.y - y) >= 2 * rink.radius));
      if (y !== undefined) return { x, y };
    }
  }

  function createStone(team, angle, power, origin) {
    const speed = Math.sqrt(2 * base * distanceForPower(power));
    return { team, x: origin.x, y: origin.y, vx: Math.cos(angle * radians) * speed,
      vy: Math.sin(angle * radians) * speed, spin: 0, removed: false };
  }

  function collide(a, b) {
    const dx = b.x - a.x, dy = b.y - a.y;
    const separation = Math.hypot(dx, dy);
    const overlap = 2 * rink.radius - separation;
    if (overlap <= 0) return;
    const nx = separation ? dx / separation : 1, ny = separation ? dy / separation : 0;
    a.x -= nx * overlap / 2;
    a.y -= ny * overlap / 2;
    b.x += nx * overlap / 2;
    b.y += ny * overlap / 2;
    const approaching = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
    if (approaching <= 0) return;
    const impulse = approaching * 0.90;
    a.vx -= impulse * nx;
    a.vy -= impulse * ny;
    b.vx += impulse * nx;
    b.vy += impulse * ny;
    return impulse;
  }

  function step(stones, dt, friction = base, trace) {
    for (const stone of stones) {
      if (stone.removed) continue;
      const speed = Math.hypot(stone.vx, stone.vy);
      if (speed) {
        const nextSpeed = Math.max(0, speed - friction * dt);
        const distance = (speed + nextSpeed) * 0.5 * Math.min(dt, speed / friction);
        stone.x += stone.vx / speed * distance;
        stone.y += stone.vy / speed * distance;
        if (trace) trace.travel[stones.indexOf(stone)] += distance;
        stone.spin += distance * (stone.team === 0 ? 0.4 : -0.4);
        stone.vx *= nextSpeed / speed;
        stone.vy *= nextSpeed / speed;
      }
      checkEdge(stone, stones, trace);
    }
    for (let i = 0; i < stones.length; i++) {
      if (stones[i].removed) continue;
      for (let j = i + 1; j < stones.length; j++) if (!stones[j].removed) {
        const impulse = collide(stones[i], stones[j]);
        if (trace && impulse) trace.hits.push({ i, j, tick:trace.tick, impulse, x:(stones[i].x + stones[j].x)/2, y:(stones[i].y + stones[j].y)/2 });
      }
    }
    for (const stone of stones) checkEdge(stone, stones, trace);
    return stones.some(stone => !stone.removed && (stone.vx || stone.vy));
  }

  function outside(stone) {
    return stone.x < rink.left || stone.x > rink.right || stone.y < rink.top || stone.y > rink.bottom;
  }

  function measure(stones) {
    const distance = stone => Math.hypot(stone.x - rink.targetX, stone.y - rink.centerY);
    const inPlay = stones.filter(stone => !stone.removed);
    const nearest = Math.min(...inPlay.map(distance));
    const leaders = inPlay.filter(stone => distance(stone) <= nearest + 0.001);
    const winner = leaders.length && leaders.every(stone => stone.team === leaders[0].team)
      ? leaders[0].team : null;
    return { leaders, winner };
  }


  const hz = 240;
  const surfaces = [400, 340, 460];
  const distance = (s, x = rink.targetX, y = rink.centerY) => s.removed ? Infinity : Math.hypot(s.x-x,s.y-y);
  const travel = (power, friction) => distanceForPower(power) * base / friction;
  function checkEdge(s, stones, trace) {
    if (s.removed) return;
    if (trace && Math.min(s.x-rink.left, rink.right-s.x, s.y-rink.top, rink.bottom-s.y) <= rink.radius) {
      const id = stones.indexOf(s);
      if (trace.travel[id]>0 && !trace.edges.has(id)) trace.edges.set(id, {tick:trace.tick, x:s.x, y:s.y});
    }
    if (outside(s)) s.removed = true;
  }

  // Use the very same discrete path for AI searches, replay and live shots.
  function shoot(before, team, angle, power, friction, record = false) {
    const stones = before.map(s => ({...s}));
    stones.push(createStone(team, angle, power, launchPoint(stones)));
    const frames = [];
    const trace = record ? {tick:0, hits:[], edges:new Map(), travel:stones.map(()=>0)} : null;
    for (let tick = 0; ; tick++) {
      if (trace) {
        trace.tick = tick + 1;
        frames.push(stones.map(s => s.removed ? null : [s.x,s.y,s.spin,Math.hypot(s.vx,s.vy)]));
      }
      if (!step(stones, 1/hz, friction, trace)) break;
    }
    return {team, angle, power, friction, frames, trace, stones};
  }

  // Ray swept by the incoming disc. Stop the preview at first contact.
  function guide(stones, angle, power, friction) {
    const from = launchPoint(stones);
    const ux = Math.cos(angle*radians), uy = Math.sin(angle*radians);
    const range = travel(power, friction);
    const edge = Math.min((rink.right-from.x)/ux, uy ? ((uy>0 ? rink.bottom : rink.top)-from.y)/uy : Infinity);
    let length = Math.min(edge, range), type = range > edge ? 'out' : 'stop';
    let hit;
    for (const s of stones) {
      if (s.removed) continue;
      const x = s.x-from.x, y = s.y-from.y;
      const dot = x*ux + y*uy;
      const d = 36**2 - (x*uy-y*ux)**2;
      if (dot <= 0 || d <= 0) continue;
      const contact = Math.max(0, dot-Math.sqrt(d));
      if (contact < length) { length = contact; type = 'hit'; hit = s; }
    }
    return { type, length, hit, x:from.x+length*ux, y:from.y+length*uy, range };
  }

  // Coordinates are grid units from the printed cross. All setups use legal, resting caps.
  function setup(sun, moon) {
    return [sun,moon].flatMap((list,team) => list.map(([x,y]) =>
      createStone(team,0,0,{x:657+x,y:202+y})));
  }
  function drill(surface, x, y, radius, sun=[], moon=[], rule='land') {
    return {surface,x:657+x,y:202+y,radius,initial:setup(sun,moon),rule};
  }
  const train = [
    drill(0,0,0,26),
    drill(0,-125,-82,24),
    drill(1,48,94,22),
    drill(2,-74,162,14,[],[],'edge'),
    drill(0,0,0,30,[[-114,0]],[],'raise'),
    drill(1,0,0,40,[],[[22,0]],'clear'),
    drill(2,0,0,23,[],[[-153,30]],'clean'),
    drill(0,0,0,28,[[-152,0],[-70,0]],[],'chain'),
    drill(1,-63,-83,26,[],[[-146,-14]],'bank')
  ];
  function puzzle(surface, count, sun, moon, rule='count') {
    return {surface,count,initial:setup(sun,moon),rule};
  }
  const puzzleBook = [
    puzzle(0,1,[],[[42,0],[-66,59]]),
    puzzle(0,2,[[0,-53]],[[0,22],[72,44]]),
    puzzle(1,1,[],[[15,0],[-130,82]],'clear'),
    puzzle(2,2,[[-75,0]],[[59,-56],[-24,73]]),
    puzzle(0,2,[[28,32]],[[28,-55],[-116,11]],'clean'),
    puzzle(1,3,[[40,44],[56,-41]],[[0,0],[-108,-65]]),
    puzzle(2,2,[[-126,0],[30,-62]],[[12,0],[68,67]],'chain'),
    puzzle(0,2,[[0,51],[-132,-16]],[[9,-6],[39,79]],'clear'),
    puzzle(1,3,[[10,44],[-69,0]],[[51,-46],[69,62]]),
    puzzle(2,2,[[-68,5],[50,-24]],[[8,0],[70,55],[-139,-49]],'chain'),
    puzzle(0,3,[[48,-17],[-31,63]],[[3,3],[-102,31],[62,67]]),
    puzzle(1,3,[[-57,-2],[13,52]],[[0,0],[68,-69],[95,28]],'chain')
  ];
  // Mark the target by identity, even when an unnumbered cap ends up closer.
  const relay = [
    [0,672,202,32,[[379,202],[463,202]],[]],
    [1,712,114,32,[[344,155],[422,145]],[]],
    [2,707,70,32,[[355,152],[416,142]],[]],
    [0,699,170,32,[[365,199],[433,193]],[]],
    [1,779,133,27,[[363,215],[419,209]],[[275,157]]],
    [2,633,119,27,[[378,178],[460,164]],[[290,233]]],
    [0,698,209,27,[[367,147],[423,147],[493,156]],[[279,96]]],
    [1,761,177,27,[[393,222],[451,220],[516,214]],[[305,270]]],
    [2,674,137,27,[[342,212],[422,215],[509,194]],[[254,153]]],
    [0,678,289,27,[[347,194],[433,212],[505,233]],[[259,244],[489,174]]],
    [1,722,139,25,[[356,143],[432,128],[498,124]],[[268,96],[482,182]]],
    [2,600,119,25,[[342,223],[431,205],[481,181]],[[254,281],[465,124]]],
    [0,711,141,25,[[401,199],[477,202],[537,187],[627,160]],[[313,145],[611,216]]],
    [1,725,201,25,[[337,240],[401,252],[494,264],[565,251]],[[249,287],[549,192]]],
    [2,658,284,25,[[352,207],[440,206],[516,220],[599,253]],[[264,154],[583,313]]]
  ].map(([surface,x,y,radius,chain,blocks])=>({
    surface,x,y,radius,rule:'relay',length:chain.length,
    initial:[chain,blocks].flatMap((caps,team)=>caps.map(([x,y])=>createStone(team,0,0,{x,y})))
  }));
  function relayProgress(level,shot,tick=Infinity) {
    const last=shot.stones.length-1;
    let n=0;
    for(const hit of shot.trace.hits) {
      if(hit.tick>tick || n===level.length) break;
      const from=n ? n-1 : last;
      if(hit.i!==Math.min(n,from) || hit.j!==Math.max(n,from)) break;
      n++;
    }
    return n;
  }
  const books = {train, puzzle:puzzleBook};
  function judge(level, shot) {
    const {stones, trace} = shot;
    const last = stones.length-1;
    const target = level.rule==='relay' ? level.length-1 : level.rule === 'raise' || (level.rule==='chain' && !level.count) ? last-1 : last;
    const miss = distance(stones[target],level.x,level.y);
    const limit = Math.min(...stones.filter(s=>s.team===1).map(s=>distance(s)));
    const counted = stones.filter(s=>s.team===0 && distance(s)<=103 && distance(s)+.001<limit);
    const knocked = stones.filter(s=>s.team===1 && s.removed).length;
    const touched = trace.edges.has(last) && !stones[last].removed;
    const hits = trace.hits.length;
    const checks = {edge:touched,clear:knocked>0,clean:hits===0,chain:hits>=2,bank:hits>=1,raise:hits>=1};
    const extra = level.rule==='relay' ? relayProgress(level,shot)===level.length : checks[level.rule] ?? true;
    const success = extra && (level.count ? counted.length >= level.count : miss<=level.radius);
    return {success, miss, counted, extra, knocked, hits, touched};
  }

  function choose(stones, team, level, friction, random = Math.random) {
    const from = launchPoint(stones);
    const center = Math.round(Math.atan2(202-from.y,657-from.x)/radians * 2)/2;
    const weight = Math.round((Math.sqrt(.09 + .34 * distance(from)*friction/base)-.3)/.17);
    const angles = new Set([center]);
    const foes = stones.filter(s=>!s.removed && s.team!==team);
    if (level===2) {
      angles.add(center-4); angles.add(center+4);
      for (const s of foes) {
        const dir = Math.round(Math.atan2(s.y-from.y,s.x-from.x)/radians*2)/2;
        for (const delta of [-2,-1,0,1,2]) angles.add(dir+delta);
      }
    }
    const powers = level===0 ? [weight] : level===1 ? [weight,98] : [weight-4,weight-1,weight,weight+1,weight+5,95,100];
    let best = -Infinity, choice;
    for (const a of angles) for (const p of powers) {
      const jitter = scale => Math.round((random()-.5)*2*scale);
      const angle = clamp(a+jitter([11,6,1][level])/2,-35,35);
      const power = clamp(p+jitter([6,5,1][level]),20,100);
      const result = shoot(stones,team,angle,power,friction).stones;
      let own = 800, other = 800, close = 0, cuts = 0;
      result.forEach((s,i) => {
        if (s.team===team) {
          own = Math.min(own,distance(s));
          close += Math.max(0,95-distance(s));
        } else {
          other = Math.min(other,distance(s));
          if (s.removed && !stones[i].removed) cuts++;
        }
      });
      const verdict = Math.abs(own-other)<=.001 ? 0 : own<other ? 1 : -1;
      let value = verdict*600 - own*2 + Math.min(other,130)*.32 +
        cuts*(level===1 ? 90 : 10) + close*.17 + random()*3;
      // As penultimate thrower, prefer a position that can withstand a direct reply.
      if (level===2 && stones.length===4 && verdict>0) {
        const reply = shoot(result,1-team,center,weight,friction).stones;
        if (measure(reply).winner===team) value+=190;
      }
      if (value>best) { best=value; choice={angle,power}; }
    }
    return choice;
  }

  function settle(mode, points, winner, stage) {
    const tally = points.slice();
    if (winner!==null) tally[winner]++;
    const series = mode==='cup' && Math.max(...tally)>=2;
    return {tally, series, champion:series && tally[0]===2 && stage===2,
      advance:series && tally[0]===2 && stage<2, lost:series && tally[1]===2};
  }

  window.DeskCurling = { rink, clamp, launchPoint, createStone, step, measure, distance,
    surfaces, travel, hz, guide, shoot, books, relay, relayProgress, judge, choose, settle };
})();
