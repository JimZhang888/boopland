(() => {
  'use strict';
  const DESTINATIONS = [
    { name: '青禾站', color: 'green', icon: 'leaf' },
    { name: '晴空站', color: 'blue', icon: 'cloud' },
    { name: '日落站', color: 'coral', icon: 'sun' }
  ];
  const MODES = { easy: { duration: 90, interval: 2.65, speed: .068 }, rush: { duration: 60, interval: 1.9, speed: .105 } };
  const TAGS = { plain: '', plus: '+1', minus: '−1', fast: 'ϟ', relay: '① +1', flip: '⇢' };
  const GOLD = .72, FAST = .58, EXIT = 1.12;
  const routes = [
    // Three tags in belt order for every batch. Each final station appears once.
    ['plain plain plain', 'plain plain plain', 'plain plain plain'],
    ['plus plain plain', 'plain plus plus', 'plus plus plain', 'plus plus plus'],
    ['fast plain plain', 'minus fast plain', 'fast minus minus', 'minus minus fast'],
    ['relay plain plain', 'plus relay plain', 'relay relay plus', 'relay plain relay', 'relay plus relay'],
    ['fast plus minus', 'minus relay fast', 'relay plus minus', 'fast relay plus', 'minus fast relay'],
    ['relay fast minus', 'plus relay fast', 'fast minus plus', 'minus relay relay', 'fast relay fast', 'relay minus plus']
  ];
  const LEVELS = routes.map((waves, i) => ({
    waves, duration: [15, 14, 13, 14, 12, 10][i], quota: waves.length * 3 - (i === 0 ? 1 : 2),
    task: ['late', 'banked', 'express', 'late', 'express', 'banked'][i],
    goal: [3, 180, 3, 6, 4, 450][i], seed: [11, 26, 42, 78, 118, 223][i]
  }));
  const dayKey = (date = new Date()) => date.getFullYear() * 10000 + (date.getMonth()+1) * 100 + date.getDate();
  function seeded(seed) {
    return () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
  }
  function shuffled(list, random) {
    const a = list.slice();
    for (let i = a.length-1; i; --i) {
      const j = Math.floor(random() * (i+1));
      [a[i],a[j]] = [a[j],a[i]];
    }
    return a;
  }
  function daily(seed) {
    const random = seeded(seed);
    const waves = routes.map(pool => pool[Math.floor(random() * pool.length)]);
    const [task, goal] = [['late', 5], ['banked', 300], ['late', 8]][seed % 3];
    return { waves, duration: 12, quota: 16, task, goal, seed };
  }
  function target(label, tag, stamped = false) {
    const offset = tag === 'minus' ? -1 : tag === 'plus' || (tag === 'relay' && stamped) ? 1 : 0;
    return (label + 3 + offset) % 3;
  }
  function deck(config) {
    const random = seeded(config.seed);
    return config.waves.map((line, index) => {
      const labels = shuffled([0,1,2], random);
      const parcels = line.split(' ').map((tag,i) => ({
        label: (labels[i] + (tag === 'minus' ? 1 : ['plus','relay'].includes(tag) ? 2 : 0)) % 3,
        tag, x: .40 - .20*i
      }));
      // A route always refers to FINAL deliveries. Relay stamps may be prepared early.
      const order = index ? shuffled(labels,random) : labels;
      return { parcels, order };
    });
  }
  function practice(tag) {
    return Array.from({length: 6}, (_,i) => ({
      label: (i * 2 + 2) % 3, tag: tag === 'mix' ? ['plain','plus','minus','fast','relay','flip'][i] : tag,
      redirected: i%2===1
    }));
  }
  class SortingGame {
    constructor(random = Math.random) { this.random = random; this.reset('easy'); }
    reset(mode, options = {}) {
      this.mode = mode;
      this.options = options;
      this.training = mode === 'practice';
      this.classic = Object.hasOwn(MODES,mode);
      this.challenge = !this.classic && !this.training;
      this.config = this.training ? { duration: 0 } : this.classic ? MODES[mode] :
        mode === 'daily' ? daily(options.day || dayKey()) : LEVELS[options.level || 0];
      this.status = 'ready';
      this.remaining = this.config.duration;
      this.score = this.combo = this.maxCombo = this.delivered = this.errors = 0;
      this.lives = 5;
      this.parcels = [];
      this.selected = null;
      this.nextId = 1;
      this.spawnClock = 0;
      this.events = [];
      this.log = [];
      this.wave = this.link = this.chains = this.pot = this.banked = this.late = this.express = this.stake = 0;
      this.broken = false;
      this.order = [];
      this.plan = this.training ? options.drill || practice(options.tag || 'mix') : this.classic ? [] : deck(this.config);
    }
    get multiplier() { return Math.min(3, 1 + Math.floor(this.combo / 5)); }
    get current() { return this.parcels.find(p => p.id === this.selected); }
    get medals() {
      if (!this.challenge || this.status !== 'ended' || this.reason !== 'clear') return 0;
      return 1 | (this.chains === this.plan.length ? 2 : 0) | (this[this.config.task] >= this.config.goal ? 4 : 0);
    }
    start() {
      this.reset(this.mode, this.options);
      this.status = 'running';
      if (this.classic) {
        this.spawn(.15);
        this.spawnClock = -this.config.interval * .35;
      } else this.nextWave();
    }
    nextWave() {
      if (this.wave >= this.plan.length) {
        if (this.challenge) this.cash();
        this.finish(this.training || this.delivered >= this.config.quota ? 'clear' : 'quota');
        return;
      }
      this.remaining = this.config.duration;
      this.link = 0;
      this.broken = false;
      const batch = this.plan[this.wave++];
      if (this.training) this.spawn(batch.tag==='flip' && batch.redirected ? .78 : .36,batch);
      else {
        this.order = batch.order;
        for (const spec of batch.parcels) this.spawn(spec.x,spec);
        this.chooseNext();
      }
    }
    spawn(x = -.1, spec = {}) {
      const label = spec.label ?? Math.min(2, Math.floor(this.random() * 3));
      const tag = spec.tag || (this.mode==='rush' && this.nextId%3===0 ? 'flip' : 'plain');
      const stamped = !!spec.stamped, redirected = tag==='flip' && (spec.redirected ?? x>=GOLD);
      const p = { id: this.nextId++, label, tag, stamped, redirected, x, origin:x,
        destination: target(label,redirected ? 'plus' : tag,stamped) };
      this.parcels.push(p);
      if (!this.selected) this.selected = p.id;
      return p;
    }
    select(id) { if (this.status === 'running' && this.parcels.some(p => p.id === id)) this.selected = id; }
    pause() { if (this.status === 'running') this.status = 'paused'; }
    resume() { if (this.status === 'paused') this.status = 'running'; }
    chooseNext() { this.selected = this.parcels.reduce((a,p) => !a || p.x > a.x ? p : a,null)?.id ?? null; }
    cash() {
      if (!this.pot || this.status !== 'running') return false;
      this.events.push({type:'cash', points:this.pot});
      this.score += this.pot;
      this.banked += this.pot;
      this.pot = this.stake = 0;
      return true;
    }
    breakLink() {
      if (!this.challenge || this.broken) return;
      this.events.push({type:'break', points:this.pot});
      this.pot = this.stake = 0;
      this.broken = true;
    }
    sort(destination, id = this.selected, pickedEarly = false) {
      if (this.status !== 'running' || ![0,1,2].includes(destination)) return false;
      let p = this.parcels.find(item => item.id === id);
      if (!p) return false;
      // A package picked up before the gold line keeps its old address
      // for that gesture. Waiting with it in hand cannot earn a late bonus.
      if (pickedEarly && p.tag==='flip' && p.redirected) p = {...p,destination:p.label,redirected:false};
      if (p.destination !== destination) {
        this.mistake('wrong',p,destination);
        if (this.training) return true;
      } else if (p.tag === 'relay' && !p.stamped) {
        p.stamped = true;
        p.destination = target(p.label,p.tag,true);
        this.selected = p.id;
        this.events.push({type:'stamp', parcel:{...p}, destination});
        return true;
      } else {
        this.combo++;
        this.maxCombo = Math.max(this.combo,this.maxCombo);
        this.delivered++;
        const late = p.x >= GOLD && (p.tag!=='flip' || p.redirected), express = p.tag === 'fast' && p.x < FAST && !this.training;
        if (late) this.late++;
        if (express) this.express++;
        const points = (10 + (late ? 5 : express ? 12 : 0)) * this.multiplier;
        this.score += points;
        this.events.push({type:'correct', parcel:p, destination, points, combo:this.combo, late, express});
        if (this.challenge && !this.broken) {
          if (this.order[this.link] !== destination) this.breakLink();
          else if (++this.link === 3) {
            this.chains++;
            const bonus = ++this.stake * 30;
            this.pot += bonus;
            this.events.push({type:'chain',points:bonus});
          }
        }
      }
      this.remove(p);
      return true;
    }
    remove(p) {
      this.parcels = this.parcels.filter(item => item !== p);
      if (this.selected === p.id) this.chooseNext();
      if (!this.classic && !this.parcels.length && this.status === 'running') this.nextWave();
    }
    mistake(type, p, destination) {
      this.combo = 0;
      this.errors++;
      if (!this.training) this.lives--;
      const event = { type, parcel:{...p}, destination, wave:this.wave };
      this.events.push(event);
      if (this.log.length < 12) this.log.push(event);
      this.breakLink();
      if (this.lives <= 0) this.finish('lives');
    }
    tick(dt) {
      if (this.status !== 'running' || this.training || !Number.isFinite(dt) || dt <= 0) return;
      const step = Math.min(dt,.1,this.remaining);
      this.remaining = Math.max(0,this.remaining-step);
      if (this.remaining < 1e-8) this.remaining = 0;
      const progress = 1 - this.remaining / this.config.duration;
      this.spawnClock += step;
      for (const p of [...this.parcels]) {
        p.x += this.classic ? step*this.config.speed*(1+progress*.4) : step*EXIT/this.config.duration;
        if (p.tag==='flip' && !p.redirected && p.x>=GOLD) {
          p.redirected = true;
          p.destination = target(p.label,'plus');
          this.events.push({type:'redirect',parcel:{...p}});
        }
        if (p.x > EXIT || (this.challenge && !this.remaining)) {
          this.mistake('missed',p);
          this.remove(p);
          if (this.status !== 'running') return;
        }
      }
      if (!this.classic) return;
      const interval = this.config.interval/(1+progress*.4);
      while (this.spawnClock >= interval && this.remaining > 0) {
        this.spawnClock -= interval;
        this.spawn();
      }
      if (!this.remaining) this.finish('time');
    }
    finish(reason) {
      if (this.status === 'ended') return;
      this.status = 'ended';
      this.reason = reason;
      this.events.push({type:'finished',reason});
    }
    takeEvents() { return this.events.splice(0); }
  }
  window.ParcelGame = { SortingGame, DESTINATIONS, MODES, LEVELS, TAGS, GOLD, FAST, EXIT, dayKey, target, deck, daily };
})();
