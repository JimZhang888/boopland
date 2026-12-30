/* All times are active seconds. A ball is playable from its centre crossing
   the near rim until it crosses the far rim. Nothing is queued by a tap. */
(() => {
  'use strict';
  // Wall depth, windup, flight to rim, window, double spacing, draft of shots.
  // n normal, l lob, c curl, f fast, b bounce
  const fixtures = [
    [4, .91, 2.06, 1.12, 1.62, 'nnnnln'],
    [4, .89, 2.02, 1.05, 1.53, 'nllnln'],
    [4, .87, 1.97, 1.00, 1.46, 'ncnlcn'],
    [4, .86, 1.96,  .96, 1.40, 'nlccnl'],
    [5, .86, 1.91,  .92, 1.38, 'lnfcnn'],
    [5, .85, 1.89,  .88, 1.32, 'nbnblc'],
    [5, .83, 1.85,  .86, 1.28, 'cbfcnl'],
    [5, .82, 1.83,  .83, 1.21, 'lfbfcl'],
    [6, .81, 1.8,   .79, 1.19, 'cbnffl'],
    [6, .78, 1.78,  .75, 1.14, 'bcflfb'],
    [6, .76, 1.74,  .71, 1.08, 'flfcfb'],
    [6, .74, 1.7,   .67, 1.02, 'fbflcc']
  ];
  const returnTime = .71;
  const edgeSeconds = .22, precision = .19;
  function random(s) {
    s.seed = (Math.imul(1664525, s.seed) + 1013904223) >>> 0;
    return s.seed / 4294967296;
  }
  function newWalls(s, soft = false) {
    // At match point the first return of a double can already win.
    if (s.score===5) {s.wall=[0,0];s.weak=-1;return;}
    const depth = soft ? 2 : fixtures[s.level][0];
    s.wall = [depth, depth];
    s.wall[random(s) < .5 ? 0 : 1]++;
    s.weak = -1;
  }
  function pitch(s, mode, side) {
    const [,wind, flight, span, gap, deck] = fixtures[s.level];
    s.mode = mode;
    s.since = s.time;
    s.side = side;
    const pair = mode === 'pair';
    const type = pair ? 'f' : deck[(s.turn + s.offset) % deck.length];
    const draw = wind + .18 * random(s);
    const lead = flight * ({ n:1, l:1.19, c:1.06, f:.78, b:1.03 })[type];
    const length = pair ? span * .77 : type === 'f' ? span * .9 : span;
    const ball = (from, duration, count, route) => ({
      from, open:from + duration, end:from + duration + length, count, type:route
    });
    const start = s.time + draw;
    s.balls = [ball(start, lead, pair ? 1 : 0, type)];
    if (pair) s.balls.push(ball(start + gap - .23, lead + .23, 2, s.level >= 6 ? 'c' : 'n'));
    s.turn++;
    // A cracked patch is a two-brick hit. Its position stays fixed for the shot.
    s.weak = s.score<5 && mode === 'rally' && s.level >= 3 && s.turn % (s.level < 8 ? 4 : 5) === 0
      ? (random(s) < .5 ? 0 : 1) : -1;
  }
  function make(level = 0, seed = Math.floor(Math.random()*4294967296)) {
    const s = {
      level, seed, time:0, score:0, misses:0, caught:0, centre:0, streak:0,
      best:0, interrupts:0, scarves:0, turn:0, lock:0, since:0, hit:null, event:null,
      fumble:-5, result:'', mode:'ready', side:0, ready:true, offset:0
    };
    s.offset = level ? Math.floor(random(s)*6) : 0;
    newWalls(s);
    pitch(s,'rally',s.wall[0] < s.wall[1] ? 0 : 1);
    s.balls = [{from:-2.4, open:-.56, end:.56, type:'n', count:0}];
    return s;
  }
  function can(s) {
    const ball = s.balls[0];
    return !!ball && !s.result && !s.hit && s.time >= s.lock && s.time >= ball.open && s.time < ball.end;
  }
  // This match lives in memory. Play three full doubles at the selected
  // fixture's speed without using the match's seed, stars or three-miss limit.
  function practice(level,seed) {
    const s=make(level,seed);
    s.drill=true;
    s.ready=false;
    s.wall=[0,0];
    pitch(s,'pair',s.side);
    return s;
  }
  function grade(p) {
    return Math.abs(p-.5)<=precision ? 'perfect' : p<.5 ? 'ahead' : 'behind';
  }
  function action(s, target) {
    if (s.drill) return target===s.side ? 'pair' : target===0 ? 'bear' : 'fox';
    if (s.mode === 'bare') return target === s.side ? 'scarf' : 'interrupt';
    if (s.wall[target]===0) return 'single';
    return s.weak === target ? 'crack' : 'wall';
  }
  function strike(s, target) {
    if (target !== 0 && target !== 1) return false;
    // A late input belongs to the ball that just passed the far rim. It
    // cannot score, but one such tap must not spoil the next catch.
    const e=s.event;
    if (e?.kind==='miss' && s.time-e.at<=edgeSeconds && e.grade==='dropped' && s.history?.length) {
      e.grade='late';
      s.history[s.history.length-1].grade='late';
      s.fumble=s.time;
      s.lock=s.time+.1;
      return false;
    }
    if (s.result) return false;
    if (!can(s)) {
      if (s.hit && s.time - s.hit.at < .32) return false;
      const b=s.balls[0];
      if(!b) return false;
      // Count empty swings on this pitch, including the windup. A fixed
      // tapping rhythm cannot wait out a cooldown. Never lock the next ball.
      const near=b.open-s.time<=edgeSeconds+1e-8;
      b.attempt=b.attempt?'mash':'early';
      s.lock=b.attempt==='mash'?b.end:Math.min(b.open+.07,s.time+(near?.1:.34));
      s.fumble = s.time;
      return false;
    }
    const ball = s.balls.shift();
    const p = (s.time-ball.open)/(ball.end-ball.open);
    const precise = grade(p)==='perfect';
    if (!s.ready) {
      s.caught++;
      if (precise) s.centre++;
      s.best = Math.max(s.best, ++s.streak);
    }
    const until = Math.min(s.time + returnTime, (s.balls[0]?.open ?? Infinity) - .04);
    s.hit = {target, at:s.time, until, kind:s.drill?'drill':action(s,target), p,
      precise:precise && !s.ready, first:s.ready, count:ball.count};
    // A centred opener sends a fissure across to the opposite wall.
    // Telegraph it during the return flight, even on the fastest court.
    if (!s.drill && s.mode==='pair' && ball.count===1 && precise && s.wall[1-target]>0) {
      s.weak=1-target;
    }
    s.ready = false;
    return true;
  }
  function settle(s,missed) {
    const h = s.hit;
    s.hit = null;
    const target = h?.target;
    const kind = h?.kind ?? 'miss';
    const mark={count:h?.count??missed?.count??0, p:h?.p??null,
      grade:h ? grade(h.p) : missed.attempt || 'dropped'};
    s.event = {kind, target:target ?? s.side, at:s.time, precise:!!h?.precise, ...mark};
    if(!h?.first) s.history=[...(s.history||[]).slice(-5),mark];
    if (!h) {
      s.streak = 0;
      s.misses++;
    } else if (kind === 'scarf') {
      s.scarves++;
      s.score = Math.min(6, s.score + 2);
    } else if (kind === 'interrupt') {
      s.interrupts++;
      s.score++;
    } else if (kind === 'single') {
      s.score++;
    } else if (!s.drill) {
      s.wall[target] = Math.max(0, s.wall[target] - (kind === 'crack' ? 2 : 1));
    }
    if (s.drill) {
      if (s.history.length===6) s.result='review';
      else if (!s.balls.length) pitch(s,'pair',1-s.side);
      return;
    }
    if (s.misses >= 3 || s.score >= 6) {
      s.result = s.misses === 3 ? 'lost' : 'won';
      s.balls = [];
      return;
    }
    if (s.balls.length) return;
    if (s.mode === 'bare') {
      const interrupted = kind === 'interrupt';
      newWalls(s, interrupted);
      pitch(s, interrupted ? 'rally' : 'pair', 1-s.side);
    } else if (s.wall.includes(0) && s.score!==5) {
      // Either rival may cover the breached wall. Show both intentions for
      // the entire windup and flight, and never swap after announcing them.
      const breach = s.wall.indexOf(0);
      const swap = s.level || s.score > 0 ? random(s) < .48 : false;
      pitch(s,'bare',swap ? 1-breach : breach);
    } else {
      const repeat = s.level < 2 ? .12 : .38;
      pitch(s,'rally',random(s) < repeat ? s.side : 1-s.side);
    }
  }
  function tick(s, seconds) {
    if (s.result || s.ready || !Number.isFinite(seconds) || seconds <= 0) return;
    const end = s.time + seconds;
    while (!s.result) {
      const next = s.hit ? s.hit.until : s.balls[0].end;
      if (next > end) {s.time = end; break;}
      s.time = next;
      settle(s,s.hit ? null : s.balls.shift());
    }
  }
  function rating(s) {
    return s.result !== 'won' ? 0 : s.misses ? 1 : s.centre * 2 < s.caught ? 2 : 3;
  }
  function valid(s) {
    const finite = n => Number.isFinite(n) && n>=0 && n<1e6;
    const one = n => n === 0 || n === 1;
    const bounded = (n,max) => Number.isInteger(n) && n >= 0 && n <= max;
    return !!s && !s.drill && bounded(s.level,fixtures.length-1) && one(s.side) &&
      (s.history===undefined || (Array.isArray(s.history) && s.history.length<=6 &&
        s.history.every(r=>r && (r.p===null || finite(r.p)&&r.p<=1) &&
          ['perfect','ahead','behind','early','late','mash','dropped'].includes(r.grade)))) &&
      bounded(s.seed,4294967295) && bounded(s.offset,5) && bounded(s.turn,500) &&
      ['time','since','centre','caught','streak','best','interrupts','scarves','lock'].every(k=>finite(s[k])) &&
      Number.isFinite(s.fumble) && bounded(s.misses,3) && bounded(s.score,6) &&
      Array.isArray(s.wall) && s.wall.length===2 && s.wall.every(w=>bounded(w,7)) &&
      ['rally','bare','pair'].includes(s.mode) && s.result === (s.score===6?'won':s.misses===3?'lost':'') &&
      Array.isArray(s.balls) && s.balls.length<=2 &&
      s.balls.every(b=>b && ['n','l','c','f','b'].includes(b.type) && Number.isFinite(b.from) &&
        b.from < b.open && b.open < b.end && b.end > s.time && finite(b.end)) &&
      (!s.hit || (s.hit.until > s.time && finite(s.hit.until) && one(s.hit.target) && finite(s.hit.at))) &&
      !!(s.hit || s.result || s.balls.length) && (!s.ready || s.time===0);
  }
  window.SnowMatch = Object.freeze({make, practice, grade, can, action, strike, tick, rating, valid, total:fixtures.length, returnTime});
})();
