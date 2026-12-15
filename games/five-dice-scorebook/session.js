(() => {
  'use strict';
  const {Book,lines,points} = FiveDiceScorebook;
  const {advice,tape,validSeed,puzzles,solver} = DiceStrategy;
  const maskOf = book => book.held.reduce((m,v,i) => m + (v ? 1 << i : 0),0);
  const check = ok => { if (!ok) throw Error('Invalid scorebook'); };
  function setHold(book, mask) {
    if (!Number.isInteger(mask) || mask < 0 || mask > 31) return false;
    if (!book.rolls || book.rolls === 3) return mask === maskOf(book);
    for (let i = 0; i < 5; i++) if ((mask ^ maskOf(book)) & (1 << i)) book.toggle(i);
    return true;
  }
  function throwDice(book, row, log) {
    const mask = maskOf(book);
    if (!book.roll(row)) return false;
    log.push({mask,dice:[...book.dice]});
    return true;
  }
  function entry(book, rolls, line, zero) {
    if (!book.write(line,zero)) return null;
    return {rolls,line,zero,n:book.entries.get(line),total:book.total};
  }

  class Session {
    constructor(mode = 'solo', code = '', draws) {
      check(['solo','seed','fox','owl','task'].includes(mode));
      this.mode = mode;
      this.code = code;
      if (mode === 'seed') check(validSeed(code));
      else if (mode === 'task') {
        check(Number.isInteger(code) && puzzles[code]);
        this.task = puzzles[code];
      } else check(code === '');
      this.book = new Book();
      this.rolls = [];
      this.history = [];
      this.rival = mode === 'fox' || mode === 'owl' ? new Book() : null;
      if (this.task) {
        this.rows = tape(this.task.seed,this.length);
        this.budget = this.task.budget;
        this.solve = solver(this.task,this.rows);
        for (const [i,line] of lines.entries()) if (!this.task.lines.includes(i)) this.book.entries.set(line,0);
      } else if (mode === 'seed') this.rows = tape(code);
      else if (draws !== undefined) {
        check(Array.isArray(draws) && draws.length === 8 && draws.every(round =>
          Array.isArray(round) && round.length === 3 && round.every(row =>
            Array.isArray(row) && row.length === 5 && row.every(n => Number.isInteger(n) && n>=1 && n<=6))));
        this.rows = draws;
      } else this.rows = tape();
    }
    get length() { return this.task?.lines.length ?? 8; }
    get open() { return this.available(this.book); }
    available(book) { return lines.reduce((m,line,i) => m + (book.entries.has(line) ? 0 : 1 << i),0); }
    get mask() { return maskOf(this.book); }
    get left() { return Math.min(3-this.book.rolls,this.budget ?? 3); }
    get canRoll() { return this.book.canRoll && (!this.book.rolls || this.left > 0); }
    get cleared() { return !!this.task && this.book.done && this.book.total >= this.task.target && this.history.every(h => h.n > 0); }
    get next() { return this.rows[this.history.length]?.[this.book.rolls]; }
    reserved(line) { return this.task?.last === lines.indexOf(line) && this.history.length < this.length-1; }
    hold(m) { return !!this.left && !!this.book.rolls && setHold(this.book,m); }
    roll() {
      if (!this.canRoll) return false;
      if (this.task && this.book.rolls) this.budget--;
      return throwDice(this.book,this.next,this.rolls);
    }
    // Decisions have no access to the tape. Reveal a row only after a hold
    // is fixed. Each rival plays on its own sheet, at the same positions.
    respond(round) {
      const book = this.rival;
      const log = [];
      const open = this.available(book);
      for (let r = 0; r < 3; r++) {
        throwDice(book,round[r],log);
        const {best} = advice(open,book.dice,2-r,0,this.mode === 'fox');
        if (best.i !== undefined) return entry(book,log,lines[best.i],false);
        setHold(book,best.mask);
      }
    }
    write(line,zero = false) {
      if (this.reserved(line)) return false;
      const h = entry(this.book,this.rolls,line,zero);
      if (!h) return false;
      if (this.rival) h.rival = this.respond(this.rows[this.history.length]);
      this.history.push(h);
      this.rolls = [];
      return true;
    }
    plan() {
      if (this.history.some(h => !h.n)) return {value:-Infinity};
      const move = this.solve(this.open,this.budget,this.book.dice,this.book.rolls);
      return {...move, value:this.book.total + move.value};
    }
    pack() {
      const masks = rolls => rolls.map(r => r.mask);
      return {mode:this.mode,code:this.code,draws:this.task || this.mode==='seed' ? undefined : this.rows,
        log:this.history.map(h => [masks(h.rolls),h.line,h.zero]), live:masks(this.rolls), mask:this.mask};
    }
    // Derive points, remaining attempts, opponent and outcomes from legal
    // actions. No cached total or unvalidated text is loaded into the UI.
    static unpack(data) {
      check(data && typeof data.mode === 'string' && data.code !== undefined);
      if (data.mode !== 'seed' && data.mode !== 'task') check(data.draws);
      const game = new Session(data.mode,data.code,data.draws);
      function play(masks) {
        check(Array.isArray(masks) && masks.length <= 3);
        for (const m of masks) {
          check(setHold(game.book,m));
          check(game.roll());
        }
      }
      check(Array.isArray(data.log) && data.log.length <= game.length);
      for (const row of data.log) {
        check(Array.isArray(row) && typeof row[2] === 'boolean');
        play(row[0]);
        check(game.write(row[1],row[2]));
      }
      play(data.live);
      check(game.mask === data.mask || game.hold(data.mask));
      return game;
    }
  }
  globalThis.DiceSession = Session;
})();
