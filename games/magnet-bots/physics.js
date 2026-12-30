// Motion is constrained to the guide rail. Positions and forces use arc length,
// independent of screen size. A move = one pulse of the clock, with retained velocity.
const MagnetRail = (() => {
  'use strict';
  const HZ = 120, PULSE = 72, STEP = 1 / HZ, MAX = 330, SOFT = 59;
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(x, hi));
  function force(d) {
    // Softened inverse square field. The sign reverses at the pole, no singularity.
    const q = SOFT * SOFT + d*d;
    return 2280 * SOFT * SOFT * d / (q * Math.sqrt(q));
  }
  function initial(l) {
    return {s:l.start, v:0, mask:l.mask, time:0, stars:0, flips:0, end:'', hits:0};
  }
  function phase(g,t) {
    return g[1] + t * g[2] / PULSE;
  }
  function open(g,t) {
    return Math.abs(Math.sin(phase(g,t))) < 0.68;
  }
  function begin(a,i) {
    if (i >= 0) {
      a.mask ^= 1 << i;
      a.flips++;
    }
  }
  function step(l,a) {
    if (a.end) return;
    let f = 0;
    for (let i=0;i<l.m.length;i++) {
      f += (a.mask & (1<<i) ? -1 : 1) * force(l.m[i]-a.s);
    }
    a.v = clamp((a.v + f*STEP) * 0.993, -MAX, MAX);
    const old = a.s;
    let next = old + a.v*STEP;
    // Sweep against the gate at its actual crossing time, including reverse motion.
    for (const gate of l.gates) {
      const d = gate[0]-old;
      if (next === old || (d > 0 ? next < gate[0] : next > gate[0])) continue;
      const t = d / (next-old);
      if (t >= 0 && t <= 1 && !open(gate,a.time+t)) {
        next = gate[0] - Math.sign(a.v)*0.001;
        a.v *= -0.57;
        a.hits++;
        break;
      }
    }
    if (next <= 0) {
      next = 0;
      a.v = Math.abs(a.v) * 0.35;
    }
    a.s = Math.min(next,l.length);
    for(let i=0;i<l.stars.length;i++) {
      const d = l.stars[i];
      if (d + 8 >= Math.min(old,a.s) && d - 8 <= Math.max(old,a.s)) a.stars |= 1 << i;
    }
    a.time++;
    if (a.s >= l.length) a.end = a.stars === (1<<l.stars.length)-1 ? 'win' : 'miss';
    else if (a.time >= l.limit*PULSE) a.end = 'empty';
  }
  function move(l,state,i) {
    const a = {...state};
    for(let k=0;k<PULSE && !a.end;k++){
      if(k===(l.delay||0))begin(a,i);
      step(l,a);
    }
    return a;
  }
  function replay(l,path) {
    let a = initial(l);
    for (const i of path) {
      if(a.end || !Number.isInteger(i) || i < -1 || i >= l.m.length) return null;
      a = move(l,a,i);
    }
    return a;
  }
  // Exact iterative deepening by switch count, then by pulses. No state rounding.
  function solve(l,state=initial(l)) {
    const n = l.limit - state.time/PULSE;
    let best = null;
    function visit(a,free,path) {
      if (best && path.length >= best.length) return;
      if (a.end === 'win') {best = path; return;}
      if (a.end || l.length-a.s > MAX*STEP*(l.limit*PULSE-a.time)) return;
      for(let i=-1;i<(free ? l.m.length : 0);i++) {
        const b = move(l,a,i);
        visit(b,free-(i>=0),path.concat(i));
      }
    }
    for(let k=0;k<=n && !best;k++) visit(state,k,[]);
    return best;
  }
  return {HZ,PULSE,MAX,step,initial,move,begin,force,phase,open,solve,replay};
})();
if (typeof module !== 'undefined') module.exports = MagnetRail;
