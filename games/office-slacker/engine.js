(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.OfficeSlacker = api;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';
  const SHIFT = 60000, TARGET = 800;
  // Intervals are measured on the same clock as the visible cursor, in milliseconds.
  const TASKS = [
    { id:'bubble', beats:[[700,1500],[700,1500]], period:2200, points:80, pose:0 },
    { id:'stretch', beats:[[3000,Infinity]], period:3600, points:60, pose:2 },
    { id:'snack', beats:[[120,720],[120,720],[120,720]], period:1200, points:65, pose:1 },
    { id:'brew', beats:[[1500,2350],[1500,2350]], period:3000, points:90, pose:3 },
    { id:'fold', beats:[[400,1050],[1400,2200],[400,1050]], period:2600, points:105, pose:4 },
    { id:'flight', beats:[[300,Infinity]], period:1300, points:85, pose:5 }
  ];
  const desks = [[0,1,2],[2,3,1],[4,5,0]];
  function seeded(seed) {
    return () => { seed = (Math.imul(seed,1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  }
  function dayKey(date = new Date()) {
    return [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-');
  }
  function daily(date) {
    const seed = Number(date.replace(/-/g,'')) ^ 0x756adc9;
    const dice = seeded(seed);
    dice(); dice();
    return { date, seed, desk: Math.floor(dice()*3), offset: Math.floor(dice()*3),
      target: 1100 + 100*Math.floor(dice()*3), need: 2 + Math.floor(dice()*2) };
  }
  class Game {
    constructor(random = Math.random) { this.random = random; this.reset(); }
    reset(desk = 0, date = '') {
      this.plan = date ? daily(date) : { desk: desks[desk] ? desk : 0, offset:0, target:TARGET, need:0 };
      this.roll = date ? seeded(this.plan.seed) : this.random;
      this.state = 'ready'; this.paused = false; this.held = false;
      this.elapsed = 0; this.score = 0; this.strikes = 0; this.suspicion = 0;
      this.slackTime = 0; this.chain = 0; this.dodges = 0; this.caughtFor = 0;
      this.phase = 'safe'; this.phaseTime = 0; this.duration = 4500;
      this.route = []; this.bag = []; this.visitCaught = false; this.riskTime = 0;
      this.energy = 100; this.tiredTime = 0;
      this.beat = 0; this.tasks = 0; this.runs = 0; this.peak = 0;
      this.watchHeld = 0; this.lastRelease = -Infinity;
      this.taskScore = 0; this.riskScore = 0; this.perfects = 0;
      this.deferred = null;
      this.log = []; this.flash = null; this.done = [];
    }
    taskAt(ahead=0) {
      let n=this.tasks+ahead;
      if(this.deferred) {
        if(n===this.deferred.start) n++;
        else if(n===this.deferred.start+1) n--;
      }
      return TASKS[desks[this.plan.desk][(n+this.plan.offset)%3]];
    }
    get canSwap() {
      return this.state==='playing' && !this.paused && !this.held && !this.caughtFor &&
        !this.warning && !this.watching && !this.deferred;
    }
    swap() {
      if(!this.canSwap) return false;
      this.deferred={start:this.tasks,beat:this.beat};
      this.beat=0;
      return true;
    }
    get task() { return this.taskAt(); }
    get target() { return this.plan.target; }
    get won() {
      return this.state === 'finished' && this.score >= this.target &&
        (!this.plan.date || (this.peak >= this.plan.need && this.tasks >= 3));
    }
    get multiplier() { return Math.min(3, 1 + Math.floor(this.chain / 1500) * .5); }
    get watching() { return this.phase === 'watch'; }
    get warning() { return this.phase === 'approach' || this.phase === 'turn'; }
    get slacking() { return this.held && this.caughtFor <= 0 && !this.paused && this.state === 'playing'; }
    get remaining() { return Math.max(0, SHIFT - this.elapsed); }
    get left() { return Math.max(0,this.duration-this.phaseTime); }
    get meter() {
      const {id, beats, period} = this.task, [lo,hi] = beats[this.beat];
      const ms = id === 'flight' ? (this.warning ? this.riskTime : 0)
        : id === 'bubble' ? this.chain % period : this.chain;
      return { lo,hi,ms,period,hit: ms>=lo && ms<=hi };
    }
    sample() { const n = this.roll(); return Number.isFinite(n) ? Math.max(0, Math.min(.999999, n)) : .5; }
    start(desk, date) { this.reset(desk,date); this.state = 'playing'; }
    notify(key, data = {}) { this.flash = { key, data, until:this.elapsed+1250 }; }
    collect() {
      const task = this.task;
      if (++this.beat < task.beats.length) { this.notify('stepOK',{n:this.beat}); return; }
      this.beat = 0;
      this.tasks++; this.done.push(task.id);
      if(this.deferred) {
        if(this.tasks===this.deferred.start+1) this.beat=this.deferred.beat;
        else this.deferred=null;
      }
      this.taskScore += task.points; this.score += task.points;
      if (this.plan.desk === 0) this.energy = Math.min(100, this.energy+35);
      this.notify('taskOK',{name:task.id,n:task.points});
    }
    hold(value, manual = true) {
      const active = !!value && this.state === 'playing' && !this.paused && this.caughtFor <= 0;
      if (this.slacking && !active && manual) {
        if (this.warning || this.watching) this.lastRelease = this.elapsed;
        if (!this.watching && this.task.id !== 'flight') {
          const m = this.meter;
          if (m.hit) this.collect();
          else if (this.chain>70) this.notify(m.ms<m.lo?'early':'late');
        }
      }
      this.held = active;
      if (!active) this.chain = 0;
    }
    pause(value = true) {
      if (this.state === 'playing') { this.hold(false,false); this.paused = value; }
    }
    nextVisit() {
      if (!this.bag.length) {
        this.bag = ['inspect', 'coffee', 'double'];
        for (let i = this.bag.length - 1; i > 0; i--) {
          const j = Math.floor(this.sample() * (i + 1));
          [this.bag[i], this.bag[j]] = [this.bag[j], this.bag[i]];
        }
      }
      const kind = this.bag.pop(), fast = this.elapsed / SHIFT;
      const watch = () => ['watch', 1700 + this.sample() * 700];
      this.route = [['approach', 1300 - fast * 300]];
      if (kind === 'coffee') this.route.push(['fake', 1600]);
      else this.route.push(watch());
      this.route.push(['leave', 700]);
      if (kind === 'double') this.route.push(['turn', 1050 - fast * 150], watch(), ['leave', 700]);
      this.route.push(['safe', 3400 + this.sample() * 1500 - fast * 600]);
    }
    settleCheck(events) {
      if (!this.visitCaught) {
        this.dodges++; events.push('dodge');
        // A short red overlap is forgiven for the precision bonus, never for suspicion.
        const risk = this.riskTime >= 300;
        const perfect = risk && this.watchHeld <= 120 &&
          this.lastRelease >= this.watchAt-450 && this.lastRelease <= this.watchAt+120;
        this.runs = risk ? this.runs+1 : 0;
        this.peak = Math.max(this.peak,this.runs);
        let bonus = 0;
        if (risk) {
          bonus = Math.min(50,20+Math.floor(this.riskTime/100)*2)
            + Math.min(4,this.runs-1)*(this.plan.desk===2 ? 24 : 12);
          if (perfect) { bonus+=25; this.perfects++; }
          this.riskScore += bonus; this.score += bonus;
          const flight=this.task.id==='flight' ? this.task.points : 0;
          if (flight) this.collect();
          this.notify(perfect?'perfect':'runOK',{n:this.runs,p:bonus,flight});
        }
        this.log.push({ at:this.watchAt, cue:this.cue, held:this.watchHeld, bonus, perfect });
      }
    }
    advance(events) {
      if (this.phase === 'safe') this.nextVisit();
      const previous = this.phase;
      if (previous === 'watch') this.settleCheck(events);
      [this.phase, this.duration] = this.route.shift();
      this.phaseTime = 0;
      if (this.warning) {
        this.riskTime=0; this.lastRelease=-Infinity; this.visitCaught=false; this.cue=this.phase;
      }
      if (this.watching) { this.watchAt=this.elapsed; this.watchHeld=0; }
      if (this.phase === 'fake' && this.plan.desk===1) this.energy=100;
      events.push(this.phase);
    }
    finish(reason, events) { this.state = reason; this.held = false; this.chain = 0; events.push(reason); }
    step(dt, events) {
      this.elapsed += dt; this.phaseTime += dt;
      this.caughtFor = Math.max(0, this.caughtFor - dt);
      if (this.slacking) {
        const coffee = this.plan.desk===1 && this.phase==='fake';
        const fresh = coffee ? dt : Math.min(dt,this.energy/.014);
        if (!coffee) this.energy = Math.max(0,this.energy - dt*.014);
        this.tiredTime += dt-fresh;
        this.slackTime += dt;
        if (this.warning) this.riskTime += dt;
        if (this.watching) this.watchHeld += dt;
        // Split exactly at multiplier thresholds and at exhaustion.
        const span = Math.min(dt,1500-this.chain%1500), rate=this.multiplier;
        this.chain += dt;
        const weighted = ms => Math.min(ms,fresh)+Math.max(0,ms-fresh)*.35;
        this.score += .02*(coffee?2:1)*(weighted(span)*rate+(weighted(dt)-weighted(span))*this.multiplier);
      } else this.energy = Math.min(100,this.energy + dt*.026);
      if (this.watching && this.slacking) this.suspicion = Math.min(100,this.suspicion+dt*.09);
      else this.suspicion = Math.max(0,this.suspicion-dt*.045);
      if (this.suspicion >= 100) {
        this.strikes++; this.runs=0; this.score = Math.max(0,this.score-100);
        this.log.push({ at:this.elapsed, cue:this.cue, held:this.watchHeld, caught:true });
        this.suspicion=0; this.caughtFor=1400; this.visitCaught=true;
        this.hold(false,false); events.push('caught');
        if (this.strikes>=3) { this.finish('fired',events); return; }
      }
      if (this.phaseTime+1e-7>=this.duration) this.advance(events);
      if (this.elapsed>=SHIFT) this.finish('finished',events);
    }
    tick(delta) {
      const events = [];
      if (this.state!=='playing' || this.paused || !Number.isFinite(delta) || delta<=0) return events;
      // Clamp stalls. Split ordinary frames at exact cue boundaries for repeatable dailies.
      const dt = Math.min(delta,80,this.remaining), first = delta>80 ? dt : Math.min(dt,this.left);
      this.step(first,events);
      if (dt>first && this.state==='playing') this.step(dt-first,events);
      return events;
    }
  }
  function cleanBest(value) { return Number.isFinite(value) && value >= 0 ? Math.min(999999, Math.floor(value)) : 0; }
  const badges = ['graduate','clean','triple','precise','allTasks','tour','dailyWin','master'];
  function cleanBook(raw, legacy = 0) {
    const safe = raw && typeof raw==='object' && !Array.isArray(raw) ? raw : {};
    const picks = (items,list) => list.filter(id=>Array.isArray(items) && items.includes(id));
    return {
      best: Math.max(cleanBest(legacy),cleanBest(safe.best)), wins:cleanBest(safe.wins),
      deskBest:[0,1,2].map(i=>cleanBest(safe.deskBest?.[i])),
      stamps:picks(safe.stamps,[0,1,2]), badges:picks(safe.badges,badges),
      tasks:picks(safe.tasks,TASKS.map(x=>x.id)), peak:cleanBest(safe.peak),
      date:typeof safe.date==='string' && /^\d{4}-\d\d-\d\d$/.test(safe.date) ? safe.date : '',
      dailyBest:cleanBest(safe.dailyBest), cleared:safe.cleared===true
    };
  }
  function record(book,g) {
    const b=cleanBook(book), score=Math.floor(g.score);
    b.best=Math.max(b.best,score); b.peak=Math.max(b.peak,g.peak);
    b.deskBest[g.plan.desk]=Math.max(b.deskBest[g.plan.desk],score);
    if (g.plan.date) {
      if (b.date!==g.plan.date) { b.date=g.plan.date; b.dailyBest=0; b.cleared=false; }
      b.dailyBest=Math.max(b.dailyBest,score); b.cleared ||= g.won;
    }
    if (g.won) {
      b.wins++;
      if (g.tasks>=3 && !b.stamps.includes(g.plan.desk)) b.stamps.push(g.plan.desk);
    }
    b.tasks=[...new Set([...b.tasks,...g.done])];
    const earned=[g.won,g.won&&!g.strikes,g.peak>=3,g.perfects>=3,b.tasks.length===6,
      b.stamps.length===3,g.won&&g.plan.date,g.won&&!g.strikes&&score>=2000&&g.tasks>=3];
    b.badges=badges.filter((id,i)=>earned[i]||b.badges.includes(id));
    return b;
  }
  return Object.freeze({Game,SHIFT,TARGET,cleanBest,cleanBook,record,badges,TASKS,dayKey,daily});
});
