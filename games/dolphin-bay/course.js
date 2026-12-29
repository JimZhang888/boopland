// Time is measured in beats. Only the clock rate changes with difficulty.
// The route, the dotted forecast and the live jump share one ballistic model.
const BayCourse = (() => {
  const gravity = 820, pace = 184, idle = 13;
  const depth = t => idle + 97 * Math.sin(Math.PI * Math.min(1, t / .8) / 2);
  function jump(d) {
    const height = 40 + 110 * Math.pow(Math.max(0, (d - idle) / 97), 1.23);
    const velocity = Math.sqrt(2 * gravity * height);
    const breach = d * 1.65 / velocity;
    const peak = velocity / gravity;
    return {d, height, velocity, breach, peak, duration: breach + peak * 2};
  }
  function altitude(j, elapsed) {
    if (elapsed < j.breach) {
      const u = elapsed / j.breach;
      return j.d * (u * (.35 + .65 * u) - 1);
    }
    const f = elapsed - j.breach;
    return f * (j.velocity - .5 * gravity * f);
  }

  // Single notes from shallow to deep, chords, and submerged pickups.
  const notes = {
    a:[.115, [1]], b:[.245, [1]], c:[.39, [1]], d:[.54, [1]], e:[.72, [1]],
    f:[.44, [.52, 1.48]], g:[.68, [.49, 1.51]], h:[.73, [.34, 1, 1.66]],
    i:[.51, [1], true], j:[.71, [.55,1.45], true], k:[.73,[.36,1,1.64],true],
    l:[.32, [.43,1.57]], m:[.55, [.47]], n:[.67, [1.55]], o:[.7,[.43,.96]]
  };
  // Pattern, required rings, tempo and ring size. Spaces mark a longer glide.
  const routes = [
    ['cccc', 2,.81,46], ['cbdcb', 3,.84,44], ['cdbe c', 3,.86,43],
    ['cff cf',5,.87,42], ['dab gbd',5,.89,41], ['egb fcg',6,.91,40],
    ['cic idi',6,.90,40], ['igj bjf',8,.92,40], ['baa ebbl',6,.94,38],
    ['dbi agl fd',8,.95,38], ['hbg hec g',9,.96,37], ['jal fjc hi',11,.97,36],
    ['mob amf da',7,1,36], ['iag moj lc',9,1,35], ['koc bhb k',12,1.01,35],
    ['lbi nfj aog',12,1.03,34], ['ebj lok gfbi',16,1.04,33], ['koa gjl ibh ok',21,1.06,33]
  ];
  function create(index) {
    const endless = index === -1;
    const [pattern, goal, tempo, radius] = endless ? ['cpb f', Infinity, .91,41] : routes[index];
    const s = {index, endless, goal, tempo, radius, t:0, y:-idle, held:false,
      steps:[], rings:[], cursor:0, count:0, taken:0, misses:0, chain:0, longest:0, close:0,
      score:0, lives:3, flight:null, dive:0, finished:false, recovery:0, phase:0};
    add(s, pattern);
    return s;
  }
  function add(s, pattern) {
    for (const key of pattern) {
      if (key === ' ') {s.cursor += .27; continue}
      if(key==='p'){fork(s);continue}
      const [hold, times, submerged] = notes[key];
      const j = jump(depth(hold)), start = s.cursor, release = start + hold;
      const end = release + j.duration;
      // A quick double in Moon Sea leads straight into a tucked descent.
      const tuck = key==='o' ? release+j.breach+.85*j.peak : 0;
      const beat = {start, hold, release, j, end, tuck};
      s.steps.push(beat);
      function ring(at, y) {
        s.rings.push({at, y, r:s.radius, status:0, order:s.count++, beat});
      }
      if (submerged) ring(start + hold * .72, -depth(hold * .72));
      for (const p of times) {
        const t = j.breach + p * j.peak;
        ring(release + t, altitude(j,t));
      }
      s.cursor = tuck ? release+j.breach+1.55*j.peak : end + (s.index >= 0 && s.index < 4 ? .34 : .23);
    }
  }
  // A shared crossing counts exactly once. The first gate chooses a
  // single long dive, or two short jumps with a new takeoff between gates.
  function fork(s){
    const start=s.cursor;
    const make=(offset,hold)=>{
      const j=jump(depth(hold)),release=start+offset+hold;
      return {start:start+offset,hold,release,end:release+j.duration,j,tuck:0};
    };
    const beat=make(0,.72),short=[make(0,.145),make(1.26,.145)];
    beat.split={short,side:null};
    s.steps.push(beat);
    for(const [i,offset] of [.59,1.82].entries()){
      const at=start+offset,quick=short[i];
      const y=i===0?-depth(offset):altitude(beat.j,at-beat.release);
      const altY=altitude(quick.j,at-quick.release);
      s.rings.push({at,y,altY,r:Math.min(36,s.radius),status:0,order:s.count++,beat});
    }
    s.cursor=Math.max(beat.end,short[1].end)+.23;
  }
  function guidance(s){
    if(!s.endless)return s.steps;
    return s.steps.flatMap(b=>{
      if(!b.split||b.split.side==='deep')return b;
      const {short,side}=b.split;
      return side==='quick'?short:[short[0],b,short[1]];
    });
  }
  function press(s) {
    s.held = true;
    if (!s.flight && !s.dive) s.dive = .0001;
  }
  function release(s) {
    s.held = false;
    if (s.flight || !s.dive) return;
    let d = depth(s.dive);
    // A first tap still gets a friendly launch. Ease toward the first crest.
    const tutorial = s.index === 0 && s.t < .72 && !s.taken;
    if (tutorial) d = Math.max(d, depth(.36));
    const j = jump(d);
    if (tutorial && s.t < .36) j.delay = .36 - s.t;
    s.flight = {j, elapsed:0, from:-s.y, tuck:0, extra:0};
    s.dive = 0;
  }
  function advance(s, dt, event) {
    if (s.finished) return;
    if (s.endless && s.cursor < s.t + 10) {
      const pool = ['gad','ibi','lbe','mcf','ajg','han','efa','lic','bkh','jml','kag','hoj'];
      const choice = Math.floor(Math.random() * Math.min(12,5+s.phase));
      s.radius = Math.max(32,40 - Math.floor(s.phase / 2));
      add(s,pool[choice]+(s.phase%2===1?' p ':' '));
      s.phase++;
    }
    s.t += dt;
    const f = s.flight;
    if (f) {
      const j = f.j;
      f.elapsed += dt;
      const air = f.elapsed - (j.delay || 0);
      if (air < 0) {
        s.y = -f.from - (j.d - f.from) * Math.sin(f.elapsed / j.delay * Math.PI / 2);
      } else {
        if (air > j.breach && air - dt <= j.breach) event('up');
        if (air > j.breach + j.peak * .85 && s.held) f.tuck += gravity * 1.5 * dt;
        f.extra += f.tuck * dt;
        s.y = altitude(j, air) - f.extra;
        if (air > j.breach && s.y <= 0) {
          s.y = 0;
          s.flight = null;
          s.recovery = .085;
          event('down');
        }
      }
    } else {
      if (s.held) s.dive += dt;
      s.recovery = Math.max(0,s.recovery-dt);
      s.y = -depth(s.dive) + idle * (s.recovery / .085) ** 2;
    }
    for (const r of s.rings) {
      if (r.status) continue;
      const dx = (r.at - s.t) * pace;
      if (dx > 25) break;
      const split=r.beat.split;
      const quick=split&&(split.side==='quick'||(!split.side&&Math.abs(s.y-r.altY)<Math.abs(s.y-r.y)));
      const dist = Math.hypot((s.y - (quick?r.altY:r.y)) / r.r, dx / 23);
      if(dist<(r.best??Infinity)){
        r.best=dist;
        if(split)r.side=quick?'quick':'deep';
      }
      // Wait for closest approach, so a centered pass earns its bonus.
      if (dx <= 0 && (dist > r.best || dx < -22 || dist < .08)) {
        if(split){
          split.side=r.side;
          if(r.side==='quick')r.y=r.altY;
        }
        r.when = s.t;
        r.status = r.best <= 1 ? 1 : -1;
        if (r.status > 0) {
          r.perfect = r.best < .39;
          s.close += +r.perfect;
          s.taken++;
          s.chain++;
          s.longest = Math.max(s.chain,s.longest);
          r.points = 100 + (r.perfect ? 50 : 0) + 10 * Math.min(10,s.chain-1);
          s.score += r.points;
          if (s.endless && s.chain % 8 === 0 && s.lives < 3) {s.lives++; r.heart = true}
          event('hit',r);
        } else {
          s.misses++;
          s.chain = 0;
          if (s.endless) s.lives--;
          event('miss',r);
        }
        if ((!s.endless && s.count === s.taken+s.misses) || s.lives === 0) s.finished = true;
      }
    }
    if (s.endless) {
      s.tempo = Math.min(1.21,.91 + s.t * .002);
      while (s.rings[0].at < s.t-3) s.rings.shift();
      while (s.steps[0].end < s.t-3) s.steps.shift();
    }
  }
  const stars = s => s.taken < s.goal ? 0 : !s.misses ? 3 : s.taken >= Math.ceil((s.goal + s.count)/2) ? 2 : 1;
  return {create,press,release,advance,stars,pace,guidance,depth,altitude,jump,routes};
})();
