'use strict';
// All positions are in the same vertical coordinate system. Horizontal position
// is a time along the route, independent of the shape of the viewport.
const Tide = (() => {
  const hz = 120, small = 17, full = 47, roof = 48, bed = 368;
  // [seconds to swim, elevation from top, inner radius]. Pairs of rows
  // form waves. Repeated rhythms deliberately change their last note.
  const charts = [
    [
      [1.85,150,97],[2,240,98],[2.1,287,94],
      [2.15,177,89],[2,133,92],[2,237,94],
      [2,292,91],[2.2,158,42],[1.95,223,96],
      [2,277,90],[2.15,144,42],[1.9,178,87],
      [2,268,92],[2.1,187,86],[2.15,123,42]
    ],[
      [1.95,173,90],[1.9,244,96],[2.05,135,42],
      [1.95,214,85],[1.9,288,94],[2.2,193,42],
      [2,128,84],[1.95,206,86],[2,287,84],
      [2.25,173,42],[1.95,226,86],[1.95,293,86],
      [2.25,145,41],[1.9,211,79],[1.9,283,94],
      [2.1,186,41],[1.85,130,82],[2.1,244,82]
    ],[
      [1.8,187,86],[1.7,129,81],[2.1,244,42],
      [2,304,80],[2.2,146,85],[1.85,114,41],
      [2,222,81],[1.95,267,42],[2,165,83],
      [1.9,121,86],[2,211,42],[1.85,289,90],
      [2,216,78],[1.8,157,42],[1.75,124,77],
      [2.1,257,86],[1.8,297,42],[2.2,140,86]
    ],[
      [2,153,41],[1.8,206,81],[1.7,273,82],
      [2.15,138,41],[1.7,195,76],[1.75,287,89],
      [2.2,111,40],[1.8,173,76],[1.65,236,81],
      [2.05,110,40],[1.95,227,77],[1.7,294,83],
      [2.3,129,39],[1.7,191,82],[1.65,257,76],
      [2.15,139,40],[1.8,213,77],[2,274,42]
    ],[
      [1.85,182,76],[1.45,155,72],[2.1,246,40],
      [2,294,74],[1.55,266,77],[2.1,135,40],
      [1.9,180,71],[1.45,211,72],[1.9,126,39],
      [2,227,78],[1.45,255,74],[1.95,171,40],
      [2,290,74],[1.5,267,75],[2.2,122,39],
      [1.9,181,71],[1.45,215,70],[2.05,296,40]
    ],[
      [2,177,40],[2,194,40],[1.8,267,82],
      [2.2,151,40],[1.95,128,39],[2,241,81],
      [2,297,73],[2,217,39],[1.8,203,38],
      [2,117,72],[2,182,39],[2,235,40],
      [2,302,79],[2.1,175,40],[1.85,130,39],
      [2,239,75],[1.95,273,40],[2.1,174,39]
    ],[
      [1.9,137,75],[2.25,299,77],[2.15,135,39],
      [2.35,298,40],[2.15,141,76],[1.8,103,73],
      [2.2,268,75],[2.15,133,38],[2.2,283,76],
      [2.2,123,39],[2.25,277,39],[1.9,304,75],
      [2.25,119,73],[2.3,284,40],[2.1,154,71],
      [2.25,302,39],[2.3,112,39],[2.25,258,71]
    ],[
      [2,166,71],[1.65,111,40],[1.85,215,76],[1.65,263,75],
      [2.1,143,39],[1.7,197,39],[1.65,279,70],[1.8,211,73],
      [2,108,38],[1.8,184,74],[1.6,236,72],[1.7,285,39],
      [2.15,151,38],[1.65,108,69],[1.95,201,39],[1.85,287,74],
      [2.2,130,38],[1.6,183,69],[1.65,258,72],[2,147,38]
    ],[
      [1.85,160,72],[1.35,131,69],[1.45,177,68],[2.1,281,39],
      [2,237,38],[1.4,192,69],[1.45,139,70],[2.15,253,38],
      [2,159,38],[1.4,134,68],[1.5,219,70],[1.9,287,37],
      [2.1,176,70],[1.45,203,38],[1.4,245,69],[1.95,154,37],
      [2,212,38],[1.5,289,70],[1.4,238,69],[2,125,37]
    ],[
      [2,160,39],[1.75,121,38],[1.85,184,39],[2.1,288,75],
      [2.1,185,38],[1.85,228,38],[1.8,289,37],[2.2,137,73],
      [2,177,37],[1.85,137,38],[1.8,218,38],[1.8,277,68],
      [2.15,132,37],[1.8,214,38],[1.75,165,38],[2,268,69],
      [2,182,37],[1.85,207,38],[1.9,112,37],[2.2,264,38]
    ],[
      [2,126,68],[1.65,216,68],[1.75,292,37],[1.45,255,68],
      [2.1,108,37],[1.55,153,68],[1.55,229,37],[1.65,164,37],
      [2.2,299,37],[1.65,191,68],[1.6,135,37],[1.65,215,69],
      [1.95,284,37],[1.45,215,68],[1.85,112,36],[2.1,258,37],
      [2.1,145,37],[1.35,182,67],[1.8,289,37],[2.2,125,36]
    ],[
      [2,142,37],[1.6,217,68],[1.45,256,65],[1.9,116,36],
      [2.15,263,37],[1.65,310,36],[2.1,142,67],[1.55,109,36],
      [2,225,36],[1.65,277,37],[1.6,189,66],[1.7,137,36],
      [2.25,295,37],[1.4,235,66],[1.45,182,66],[1.85,104,36],
      [2.25,277,36],[1.6,221,36],[1.75,108,67],[2.2,272,36],
      [2.25,118,36],[1.45,180,68],[1.85,273,36],[2.2,126,36]
    ]
  ].map((route,i) => {
    let tick = 0;
    return route.map(([seconds, y, gap], n) => ({
      tick: tick += Math.round(hz*seconds), y, gap,
      narrow: gap < full, end: (n+1) % (i<7 ? 3 : 4) === 0
    }));
  });

  // Each four-hoop phrase is one checkpoint. Heights, widths and time
  // intervals belong together. Only the lead-in is adjusted at a join.
  const phrases = [
    [[160,74],[109,41,1.75],[217,76,1.9],[270,40,1.65]],
    [[223,72],[269,70,1.4],[138,40,2.05],[204,41,1.8]],
    [[135,40],[225,78,1.9],[290,75,1.55],[147,40,2.15]],
    [[246,41],[194,69,1.55],[113,39,1.85],[224,75,2.05]],
    [[190,72],[117,40,1.75],[161,40,1.65],[298,74,2.1]],
    [[118,73],[177,69,1.4],[245,40,1.7],[180,39,1.85]],
    [[258,74],[142,40,1.95],[177,71,1.45],[283,40,2]],
    [[146,39],[201,40,1.65],[128,69,1.55],[259,39,2.1]],
    [[176,41],[253,70,1.65],[306,40,1.7],[141,69,2.2]],
    [[287,70],[158,41,2.1],[211,39,1.8],[121,40,1.85]],
    [[167,71],[287,39,2.05],[237,66,1.35],[121,39,1.95]],
    [[229,40],[117,39,2.05],[177,70,1.45],[238,39,1.65]]
  ];
  // Six opening patterns × six responses. A number always reproduces the
  // same route, including after refresh. Feed selection still uses charts.
  const tides=Array.from({length:36},(_,n)=>{
    const a=n%6,b=Math.floor(n/6);
    const order=[a,6+(a+b)%6,(a+1+b%3)%6,6+(a+b+3+b%3)%6,(a+4+b%2)%6];
    let tick=0,previous=278;
    return order.flatMap((id,part)=>phrases[id].map(([y,gap,seconds],i)=>{
      const lead=Math.abs(y-previous)>130?2.2:1.9;
      const travel=seconds??(part?lead:2);
      previous=y;
      tick+=Math.round(hz*travel);
      return {tick,y,gap,narrow:gap<full,end:i===3};
    }));
  });

  const checkpoint = ({tick,y,v,r}) => ({tick,y,v,r});
  function start() {
    return {tick:0,y:278,v:0,r:28,passed:0,stars:0,checkpoint:0,bank:0,
      misses:0,release:null,ghost:null,phase:'ready',
      entry:{tick:0,y:278,v:0,r:28},trace:[],echo:[]};
  }

  function canLoop(s,route) {
    const e=s.entry;
    return !!e && e.tick===(route[s.passed-1]?.tick||0) && [e.y,e.v,e.r].every(Number.isFinite)
      && e.y>=roof && e.y<=bed && Math.abs(e.v)<=170 && e.r>=small && e.r<=full;
  }

  function retry(s,route,practice=false) {
    // In practice, replay the exact approach from the previous plane.
    // Keep momentum, size and the failed line, with no change to the flag.
    if (practice && canLoop(s,route)) {
      Object.assign(s,checkpoint(s.entry),{echo:s.trace||[],trace:[],phase:'swim',release:null});
      return;
    }
    s.trace=[]; s.echo=[];
    const p = route[s.checkpoint-1];
    s.tick = p?.tick || 0;
    s.y = p?.y ?? 278;
    s.v = 0;
    s.r = small;
    s.passed = s.checkpoint;
    s.stars = s.bank;
    s.entry = checkpoint(s);
    s.release = null;
    s.phase = 'swim';
  }

  const dragUp = Math.exp(-1/hz/.28), dragDown = Math.exp(-1/hz/.5);
  // Exact integration of drag for a constant input. Radius changes on its
  // own clock. Releasing never truncates the velocity of a rising fish.
  function move(s, held) {
    const limit = held ? -168 : 119, tau = held ? .28 : .5;
    const v = limit + (s.v-limit)*(held ? dragUp : dragDown);
    s.y += limit/hz + (s.v-v)*tau;
    s.v = v;
    if (s.y < roof || s.y > bed) {
      s.y = Math.max(roof,Math.min(bed,s.y));
      s.v = 0;
    }
    s.r = held ? Math.min(full,s.r+(full-small)/(.43*hz)) : Math.max(small,s.r-(full-small)/(.135*hz));
    s.tick++;
  }

  // The hoop is a plane, viewed obliquely. Only the two inner lips at the
  // centre line count. Fins, spines, pennants and the foreground arc are soft.
  const fits = (s,g) => Math.abs(s.y-g.y)+s.r <= g.gap;
  function correction(s,g) {
    const offset=s.y-g.y;
    // First check whether even a fully deflated fish would have missed.
    if(offset>g.gap-small)return s.v<0?'liftSoon':'letGoLater';
    if(offset<small-g.gap)return 'high';
    return 'large';
  }
  const bullseye = g => g.narrow ? 12 : 24;
  function step(s,route,held) {
    const g = route[s.passed];
    move(s,held);
    if (s.tick%12===0 || s.tick===g.tick) (s.trace??=[]).push({tick:s.tick,y:s.y});
    if (s.tick < g.tick) return;
    const offset = s.y-g.y;
    if (!fits(s,g)) {
      s.misses++;
      s.phase = 'miss';
      s.ghost = s.release;
      return 'miss';
    }
    const star = Math.abs(offset)<=bullseye(g);
    if (star) s.stars++;
    s.passed++;
    s.entry = checkpoint(s);
    s.trace = []; s.echo = [];
    if (s.ghost && s.tick >= s.ghost.tick) s.ghost = null;
    if (g.end) {
      s.checkpoint = s.passed;
      s.bank = s.stars;
      s.release = null;
    }
    if (s.passed===route.length) s.phase = 'win';
    return star ? 'star' : 'pass';
  }

  function rating(s,route) {
    return s.stars>=route.length*.75 && !s.misses ? 3 : s.stars>=route.length/2 ? 2 : 1;
  }
  function forecast(s,g) {
    const p = {tick:s.tick,y:s.y,v:s.v,r:s.r};
    const dots = [];
    const limit = Math.min(g.tick,s.tick+hz);
    while (p.tick<limit) {
      move(p,false);
      if ((p.tick-s.tick)%8===0) dots.push({tick:p.tick,y:p.y});
    }
    return {dots, reaches:p.tick===g.tick, fits:fits(p,g), end:p};
  }
  // Leave enough room for a press to reverse a descent. The cue is advisory,
  // and doesn't apply an impulse or correct the player's height.
  function climb(s,g) {
    const d=Math.max(0,(g.tick-s.tick)/hz-.22);
    return s.y-168*d+(s.v+168)*.28*(1-Math.exp(-d/.28))>g.y-40;
  }
  return {hz,small,full,roof,bed,charts,tides,start,retry,canLoop,move,step,fits,bullseye,rating,forecast,climb,correction};
})();
