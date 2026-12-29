/* The simulation has no wall clock or DOM dependencies. All times in seconds. */
(() => {
  'use strict';
  // N: neighbour, F: fork, L: long pass, R: rebound, T: return for gold, ?: shuffle.
  // From an outer hole a fork feeds the centre, so both branches stay adjacent.
  const courses = [
    [4, 0, 'NNNNNNN', 1.00],
    [6, 0, 'FNFNFNNN', .94],
    [6, 4, 'NNFNNNFNN', .88],
    [6, 0, 'NLNNLNLNN', .88],
    [11, 0,'FNFNLNLNFN', .82],
    [8, 5, 'NLNFTNLNFLN', .78],
    [7, 0, 'NRNTRNNRTN', .86],
    [11, 7,'FNRTNFRLTFR', .79],
    [8, 5, 'NRLTRNNRTLN', .74],
    [13, 0,'FNF?R?LT?FNN', .70],
    [11, 7,'NL?RF?L?TF?RN', .66],
    [16, 8,'F?R?LTF?RL?F?TN', .62]
  ].map(([goal, chain, route, pace]) => ({goal, chain, route, pace}));
  const speeds = [.78, 1, 1.24], clocks = [30, 45, 60];
  const modes = ['practice','stages','arcade'];
  const moveTime = .152;
  const clamp = (n,min,max) => Math.max(min,Math.min(max,n));
  function rand(s) {
    s.seed = (Math.imul(s.seed,1664525) + 1013904223) >>> 0;
    return s.seed / 4294967296;
  }
  function create(options, seed = Math.floor(Math.random()*4294967296)) {
    const {mode,level,speed,clock} = options;
    const s = {mode,level,speed,clock,seed, left:clocks[clock], phase:'ready',
      pos:1, from:1, move:0, queued:-1, t:0, n:0, total:0, combo:0, best:0,
      score:0, hits:0, misses:0, result:'', gain:0, win:false, stars:0};
    next(s);
    s.phase='ready';
    return s;
  }
  function next(s) {
    s.phase='wind'; s.t=0; s.move=0; s.from=s.pos; s.queued=-1;
    s.early=0; s.flash=0; s.gain=0; s.result=''; s.bad=-1;
    const course = courses[s.level], fixed = s.mode==='stages';
    s.guided = s.mode==='practice' || (fixed && !s.level && s.n===0);
    let type = fixed ? course.route[s.n] :
      s.mode==='practice' ? 'NNFNTLNRFTLN'[s.n%12] : (s.n<2?'N':s.n===2?'F':'?');
    if (type==='?') {
      const r=rand(s);
      type = r<.28?'F':r<.48?'R':r<.8?'L':r<.93&&s.mode==='arcade'?'T':'N';
    }
    s.type=type;
    s.side = !s.n && type==='N' ? 2 : rand(s)<.5?0:2;
    // The lock delay and the time after lock vary independently.
    const pace = (fixed?course.pace:s.mode==='practice'?1:Math.max(.56, .9-s.n*.022))/speeds[s.speed];
    s.wind=clamp((.85+rand(s)*.71)*pace, .50, 1.85);
    if (!s.n) s.wind = Math.max(s.wind, 1.12);
    s.lock=clamp((.91+rand(s)*.28)*pace, .46,1.5);
    s.flight=clamp((.88+rand(s)*.22)*pace + (type==='L'||type==='R' ? .16 : 0),.55,1.43);
    s.anchor=s.pos;
    aim(s);
  }
  function aim(s) {
    const a=s.anchor, middle=a===1;
    s.fork=s.type==='F' && middle;
    s.target=s.type==='R'?a : middle?s.side : s.type==='L'?2-a:1;
  }
  // The first catch is checked at the instant of impact. The second half
  // offers the ordinary streak at the green hole or two nuts back at gold.
  const returnTime = s => [.56,.49,.42][s.speed];
  const returning = s => s.type==='T' && s.phase==='fly' && s.t>=s.flight;
  const buffer = s => Math.min(.205, s.wind*.28);
  const tracking = s => s.phase==='wind' && s.t < s.wind-buffer(s);
  const waiting = s => s.phase==='lock' && s.guided && s.pos===s.anchor && s.t===0;
  const active = s => ['wind','lock','fly','react'].includes(s.phase);
  function start(s) {
    if (s.phase==='ready') s.phase='wind';
  }
  function move(s,to) {
    if (to===s.pos || to<0 || to>2) return;
    if (Math.abs(to-s.pos)!==1) {
      s.flash=.42; s.bad=1; return;
    }
    if (s.move>0 || (s.phase==='wind' && !tracking(s))) {
      s.queued=to; return;
    }
    s.from=s.pos; s.pos=to; s.move=moveTime; s.queued=-1;
    if (s.phase==='wind') {
      s.early++; s.flash=.5; s.bad=-1;
      s.anchor=to; aim(s);
      if (s.early>=2 && !s.guided) settle(s,'drop');
    }
  }
  function tap(s,to) {
    if (s.phase==='ready') return start(s);
    if (s.phase==='wind'||s.phase==='lock'||s.phase==='fly') {
      if (to===s.pos) s.queued=-1;
      else move(s,to);
    }
  }
  function settle(s,result) {
    s.phase='react'; s.result=result; s.t=0;
    s.queued=-1; s.flash=0; s.n++;
    if (result==='catch'||result==='double') {
      s.gain=result==='double'?2:1; s.total+=s.gain;
      s.combo=result==='double'?0:s.combo+1;
      s.best=Math.max(s.best,s.combo);
      s.score+=s.gain*10+clamp(s.combo-1,0,10)*2;
    } else {
      if (result==='hit') s.hits++;
      else s.misses++;
      s.combo=0;
    }
  }
  function finishTurn(s) {
    if (s.mode==='arcade' && s.left<=0) {
      s.phase='end'; return;
    }
    if (s.mode==='stages') {
      const c=courses[s.level];
      if (s.n===c.route.length) {
        s.win=s.total>=c.goal && s.best>=c.chain;
        if (s.win) s.stars=Math.max(1,3-s.hits-s.misses);
        s.phase='end'; return;
      }
    }
    next(s);
  }
  // A tap commits the logical hop immediately. The second hop waits for the
  // first dive animation. When the clock hits zero the live swing still counts.
  function step(s,dt) {
    if (s.mode==='arcade') s.left=Math.max(0,s.left-dt);
    s.flash=Math.max(0,s.flash-dt);
    s.move=Math.max(0,s.move-dt);
    if (!s.move && s.queued!==-1 && (s.phase!=='wind' || tracking(s))) {
      const to=s.queued; s.queued=-1; move(s,to);
    }
    if (waiting(s)) return;
    s.t+=dt;
    switch(s.phase) {
      case 'wind':
        if (s.t>=s.wind) {
          s.phase='lock'; s.t=0;
          if (s.queued!==-1 && !s.move) move(s,s.queued);
        }
        break;
      case 'lock':
        if (s.t>=s.lock) {
          if (s.pos===s.anchor) settle(s,'hit');
          else {s.phase='fly'; s.t=0;}
        }
        break;
      case 'fly':
        if (s.t>=s.flight) {
          if (s.type==='T') {
            if (s.t-dt<s.flight && s.pos!==s.target) settle(s,'miss');
            else if (s.t>=s.flight+returnTime(s))
              settle(s,s.pos===s.target?'catch':s.pos===s.anchor?'double':'miss');
          } else settle(s,s.pos===s.target?'catch':s.fork&&s.pos===2-s.target?'double':'miss');
        }
        break;
      case 'react':
        if (s.t >= (s.gain ? .54 : s.result==='hit' ? 1.05 : .83)) finishTurn(s);
        break;
    }
  }
  function tick(s,dt) {
    while(dt>0 && active(s)) {
      const d=Math.min(dt,1/120);
      step(s,d); dt-=d;
    }
  }
  function validConfig(o) {
    return o && modes.includes(o.mode) &&
      [[o.level,courses.length],[o.speed,3],[o.clock,3]].every(([n,max])=>Number.isInteger(n)&&n>=0&&n<max);
  }
  function restore(data) {
    if (!validConfig(data)||!active(data)) return null;
    const s=create(data,1);
    for (const k of Object.keys(s)) {
      const v=data[k];
      if (typeof v!==typeof s[k] || (typeof v==='number'&&!Number.isFinite(v))) return null;
      s[k]=v;
    }
    const whole=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
    if (![s.anchor,s.pos,s.from,s.target].every(v=>whole(v,0,2)) ||
      ![0,2].includes(s.side)||!whole(s.queued,-1,2)||!whole(s.bad,-1,2)||
      !['N','F','L','R','T'].includes(s.type) || s.t<0||s.t>2||s.left<0||s.left>clocks[s.clock]||
      ![s.wind,s.lock,s.flight].every(v=>v>=.45&&v<=1.9) || s.move<0||s.move>moveTime ||
      ![s.n,s.total,s.combo,s.best,s.hits,s.misses,s.score,s.gain,s.early].every(v=>whole(v,0,1e8)) ||
      s.best<s.combo||s.best>s.n||s.total>s.n*2||s.score>s.n*30||s.gain>2||
      (s.phase==='react' ? !s.n||!['catch','double','miss','hit','drop'].includes(s.result) : !!s.result) ||
      (s.mode==='stages' && s.n-(s.phase==='react'?1:0)>=courses[s.level].route.length)) return null;
    aim(s);
    return s;
  }
  globalThis.MoleRun={courses,clocks,modes,moveTime,create,start,tracking,waiting,returning,returnTime,tap,tick,active,restore,validConfig};
})();
