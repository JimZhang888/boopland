/* Fixed 120 Hz match clock. Controllers only send edges. */
(function (root) {
  'use strict';
  const dt = 1 / 120;
  const limit = 6, reach = .68, windup = .12, hit = .145, active = .09, stun = 1.12, risk = .32;
  // first move, feints, reaction to a visible paw, chance of freezing, extra habit
  const cats = [
    [.92, [], .55, .25, 'nap'],
    [.38, [], .17, .12, 'rush'],
    [.7, [.26], .32, .16, 'fake'],
    [1.8, [], .48, .12, 'wait'],
    [.51, [.32,.28], .23, .1, 'double'],
    [.58, [], .38, .14, 'ambush'],
    [.5, [.44], .29, .1, 'deep'],
    [.28, [.22], .44, .08, 'alternate'],
    [.42, [.33,.42], .27, .04, 'watch']
  ];

  class Rival {
    constructor(id, difficulty, rand) {
      this.rand = rand;
      const [delay, feints, reaction, sleep, habit] = cats[id];
      this.habit = habit;
      this.next = delay + rand() * (habit === 'wait' ? .95 : .32);
      this.plan = feints.slice();
      if (habit === 'alternate' && rand() < .5) this.plan = [];
      if (habit === 'watch') this.plan.length = Math.floor(rand() * 3);
      this.reaction = reaction;
      this.sleep = sleep;
      this.speed = difficulty;
      this.seen = false;
      this.tries = 0;
      this.move = Infinity;
      this.release = Infinity;
      this.pull = .45 - id * .022 + (rand() - .5) * .18 - difficulty * .05;
      this.predict = habit === 'ambush' ? .75 + rand() * .65 : Infinity;
    }
    // Read only poses already shown on the table. No access to input,
    // pending press, private tug cue time or player's planned actions.
    think({at, turn, paw, slap, stunned, live, tug}) {
      if (tug) {
        if (live >= this.pull) return true;
        return false;
      }
      const random = this.rand;
      if (turn === 1) {
        if (at >= this.release) {
          this.release = Infinity;
          this.next = at + .31 + random() * .42;
          return false;
        }
        if (stunned && !this.sawMiss) {
          this.sawMiss = true;
          this.plan = [];
          this.next = Math.min(this.next, at + .17 + random() * .2);
        }
        if (at >= this.next) {
          this.next = Infinity;
          if (this.plan.length) this.release = at + this.plan.shift();
          return true;
        }
        // Sometimes dodge a telegraphed swipe. React only after seeing it.
        if (slap > .12 && slap < hit && paw > 0 && paw < .62 &&
            !this.dodged && ['deep','watch'].includes(this.habit)) {
          this.dodged = true;
          this.release = at;
        }
        return;
      }
      if (!paw) this.seen = false;
      if (paw > .025 && !this.seen && !stunned && !slap) {
        this.seen = true;
        const count = this.tries++;
        if (random() > this.sleep) {
          let delay = this.reaction + random() * .18 - .06 - this.speed * .04;
          if (count && this.habit === 'watch') delay -= .08;
          if (this.habit === 'alternate' && count % 2 === 0) delay -= .19;
          this.move = at + Math.max(.14, delay);
        }
      }
      if (at >= this.move || at >= this.predict) {
        this.move = this.predict = Infinity;
        if (this.habit === 'watch' && paw < .15 && random() < .72) return;
        return true;
      }
      if (slap || stunned) return false;
    }
  }
  class Match {
    constructor({turn=0, score=[0,0], id=0, level=0, rand=Math.random}={}) {
      this.turn = turn;
      this.score = score.slice();
      this.id = id;
      this.rand = rand;
      this.level = level;
      this.reset();
    }
    reset() {
      this.phase = 'ready';
      this.down = [false,false];
      this.at = this.age = this.paw = this.prep = this.slap = this.stun = this.rest = 0;
      this.reaching = false;
      this.reversed = this.cancelled = false;
      this.recover = 0;
      this.trick = null;
      this.winner = null;
      this.reason = '';
      this.brain = this.id < 0 ? null : new Rival(this.id, this.level, this.rand);
      this.fx = [];
    }
    get done() { return this.score.some(n => n >= 3); }
    get live() { return this.age - this.signal; }
    get canReverse() {
      return this.phase==='play' && !this.reversed && !this.reaching && this.paw>.035;
    }
    get canCancel() {
      return this.phase==='play' && !this.cancelled && this.slap>0 && this.slap<hit;
    }
    press(i, down) {
      if ((this.phase === 'point') || this.down[i] === down) return;
      this.down[i] = down;
      if (this.phase === 'tug') {
        if (down && this.times[i] === Infinity && this.age >= .3) {
          this.times[i] = this.live;
          this.fx.push('tap');
        }
        return;
      }
      if (this.phase === 'ready' && down) this.phase = 'play';
      if (i === this.turn) {
        if (!down) {
          if (this.reaching) this.rest = .1;
          this.reaching = false;
          this.prep = 0;
        } else if (this.canReverse) {
          // Recommit at the current visible extension, not the old high point.
          this.reversed = this.reaching = true;
          this.prep = windup + this.paw * reach;
          this.rest = 0;
          this.trick = {key:'reverse',until:this.at+.42};
          this.fx.push('reach');
        } else if (!this.paw && !this.rest) {
          this.reaching = true;
          this.fx.push('reach');
        }
      } else if (down && this.canCancel) {
        this.cancelled = true;
        this.slap = 0;
        this.recover = .34;
        this.trick = {key:'check',until:this.at+.34};
      } else if (down && !this.stun && !this.slap && !this.recover) {
        this.slap = .00001;
        this.fx.push('swat');
      }
    }
    point(i, reason) {
      this.phase = 'point';
      this.age = 0;
      this.winner = i;
      this.reason = reason;
      if (i !== null) this.score[i]++;
      this.fx.push(reason);
    }
    lock() {
      this.phase = 'tug';
      this.age = 0;
      this.signal = .98 + this.rand() * .72;
      this.times = [Infinity,Infinity];
      this.fx.push('lock');
    }
    tick() {
      if (this.phase === 'ready') return;
      this.age += dt;
      if (this.phase === 'point') {
        if (this.age >= 1.58 && !this.done) {
          if (this.winner !== null) this.turn ^= 1;
          this.reset();
          this.phase = 'play';
        }
        return;
      }
      if (this.brain) {
        const edge = this.brain.think({
          at:this.at, turn:this.turn, paw:this.paw, slap:this.slap,
          stunned:this.stun > 0, tug:this.phase === 'tug', live:this.phase === 'tug' && this.live >= 0 ? this.live : -1
        });
        if (edge !== undefined) this.press(1, edge);
      }
      if (this.phase === 'tug') {
        const [a,b] = this.times;
        if (this.live >= 0 && this.live < dt) this.fx.push('go');
        if (this.live < 0) return;
        if (a < 0 || b < 0) {
          if (a < 0 && b < 0) return this.point(null, 'tie');
          return this.point(a < 0 ? 1 : 0, 'early');
        }
        if (this.live >= Math.min(a,b) + .05 || this.live >= .8) {
          if (a === b || Math.abs(a-b) < .045) return this.point(null,'tie');
          this.point(a < b ? 0 : 1,'pull');
        }
        return;
      }
      this.at += dt;
      this.rest = Math.max(0,this.rest - dt);
      this.recover = Math.max(0,this.recover - dt);
      if (this.trick && this.at>=this.trick.until) this.trick=null;
      this.stun = Math.max(0,this.stun - dt);
      if (this.reaching) {
        this.prep += dt;
        if (this.prep > windup) this.paw = Math.min(1,this.paw + dt / reach);
      } else {
        this.paw = Math.max(0,this.paw - dt / .32);
        // Holding again during return queues the next reach at home.
        if (this.down[this.turn] && !this.paw && !this.rest) this.reaching = true;
      }
      if (this.slap) {
        this.slap += dt;
        if (this.slap >= hit && this.paw >= risk) {
          if (this.paw >= .86) return this.lock();
          return this.point(1-this.turn,'caught');
        }
        if (this.slap >= hit + active) {
          this.slap = 0;
          this.stun = stun;
          this.fx.push('miss');
        }
      }
      if (this.prep >= .895) return this.point(this.turn,'steal');
      if (this.at >= limit) this.point(1-this.turn,'time');
    }
  }
  const api = {Match, dt, limit, stun, windup, hit, risk};
  if (typeof module !== 'undefined') module.exports = api;
  else root.PawsGame = api;
})(globalThis);
