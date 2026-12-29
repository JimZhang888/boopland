/* Pure rules; a classic browser script with a Node export for verification. */
(() => {
  'use strict';
  const LEVELS = Object.freeze({
    easy: Object.freeze({ size: 8, mines: 10 }),
    normal: Object.freeze({ size: 10, mines: 18 }),
    hard: Object.freeze({ size: 12, mines: 28 })
  });

  const reserves={
    easy:[3,2,2,3,3,3,3,4,1,6,5,5,3,5,5,1,1,6,3,3,3,3,3,5,1,5,3,3,3,3,3,1,1,2,2,2,2,2,2,2,2,1,1,1,1,1,1,2,2,1,1,1,1,3,3,2,2,3,3,3,3,8,30,6],
    normal:[5,2,2,2,4,4,4,4,4,5,6,1,4,9,7,7,7,1,1,7,4,1,1,1,1,1,1,1,1,4,6,1,1,1,1,1,1,1,6,4,7,11,9,9,9,9,9,9,9,7,4,11,11,11,11,19,19,9,9,9,4,9,3,9,9,9,9,9,9,4,3,3,3,3,3,3,9,2,3,5,1,18,3,17,2,10,9,9,9,5,2,1,1,1,4,4,4,4,4,2],
    hard:[11,1,1,1,1,1,5,5,5,6,6,2,1,10,10,7,8,8,8,7,7,8,8,5,6,8,8,8,8,8,8,8,8,8,10,2,1,2,2,2,2,2,1,1,1,1,2,2,8,8,1,1,1,1,1,1,1,1,1,10,1,1,1,1,1,1,1,1,1,1,1,7,6,2,2,2,6,8,1,1,1,2,2,3,5,20,6,2,2,2,20,27,4,4,2,5,5,4,4,4,2,2,2,4,4,4,4,1,1,2,2,2,26,20,20,12,12,8,8,1,5,2,2,2,2,2,2,2,2,2,2,1,6,1,1,1,5,5,6,14,12,5,5,1]
  };
  class Game {
    constructor(level = 'easy', random = Math.random) {
      this.random = random;
      this.reset(level);
    }
    reset(level = this.level) {
      this.level = Object.hasOwn(LEVELS, level) ? level : 'easy';
      Object.assign(this, LEVELS[this.level]);
      this.cells = Array.from({ length: this.size ** 2 }, () => ({ mine: false, adjacent: 0, open: false, flag: false }));
      this.status = 'ready';
      this.opened = 0;
      this.flags = 0;
      this.exploded = -1;
    }
    neighbors(index) {
      const row = Math.floor(index / this.size), col = index % this.size, result = [];
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const y = row + dy, x = col + dx;
        if ((dx || dy) && x >= 0 && x < this.size && y >= 0 && y < this.size) result.push(y * this.size + x);
      }
      return result;
    }
    valid(index) { return Number.isInteger(index) && index >= 0 && index < this.cells.length; }
    get finished() { return this.status === 'won' || this.status === 'lost'; }
    get totalSafe() { return this.cells.length - this.mines; }
    // Generate against a shadow board. Only visible numbers justify deductions.
    // Keep the daily stream and its original single-number proof unchanged.
    logicalStart(random) {
      const center = (this.size / 2) * (this.size + 1);
      const trial = new Game(this.level, random);
      for (let attempt = 0; attempt < 256; attempt++) {
        trial.reset();
        trial.plant(center);
        trial.uncover([center]);
        if (trial.finished) continue;
        const opening = trial.cells.map(cell => ({ ...cell }));
        const count = trial.opened;
        if (!trial.solveByLogic(false)) continue;
        this.reset();
        this.cells = opening;
        this.opened = count;
        this.status = 'playing';
        return true;
      }
      return false;
    }
    // Compare unresolved clue sets A and B. If A is contained in B the
    // remaining mines in B minus A have to sit entirely in the difference.
    constraint(i) {
      const cell=this.cells[i];
      if (!cell?.open || !cell.adjacent) return null;
      const near=this.neighbors(i);
      const unknown=near.filter(j=>!this.cells[j].flag&&!this.cells[j].open);
      const left=cell.adjacent-near.filter(j=>this.cells[j].flag).length;
      return left>0 && left<=unknown.length ? {left,unknown} : null;
    }
    difference(a,b) {
      if (!a || !b || a.unknown.length===b.unknown.length) return null;
      if (a.unknown.length>b.unknown.length) [a,b]=[b,a];
      if (!a.unknown.every(j=>b.unknown.includes(j))) return null;
      const rest=b.unknown.filter(j=>!a.unknown.includes(j)),left=b.left-a.left;
      return left>=0 && left<=rest.length ? {rest,left} : null;
    }
    subsetStep() {
      const frontier=this.cells.map((_,i)=>this.constraint(i)).filter(Boolean);
      for (const [i,a] of frontier.entries()) for (let j=i+1;j<frontier.length;j++) {
        const diff=this.difference(a,frontier[j]);
        if (!diff) continue;
        const {rest,left}=diff;
        if (!left) { this.uncover(rest); return true; }
        if (left===rest.length && left+this.flags<=this.mines) {
          rest.forEach(j=>this.toggleFlag(j)); return true;
        }
      }
      return false;
    }
    solveByLogic(subsets=true) {
      let changed;
      do {
        changed = false;
        for (let i = 0; i < this.cells.length && !this.finished; i++) {
          const cell = this.cells[i];
          if (!cell.open || !cell.adjacent) continue;
          const near = this.neighbors(i);
          const missing = cell.adjacent - near.filter(j => this.cells[j].flag).length;
          const closed = near.filter(j => !this.cells[j].flag && !this.cells[j].open);
          if (!closed.length) continue;
          if (missing === 0) this.uncover(closed);
          else if (missing === closed.length && missing+this.flags<=this.mines) closed.forEach(j => this.toggleFlag(j));
          else continue;
          changed = true;
        }
        if (!this.finished && !changed && subsets) changed=this.subsetStep();
      } while (changed && !this.finished);
      return this.status === 'won';
    }
    plantChecked(first) {
      const trial=new Game(this.level,this.random);
      for (let attempt=0;attempt<21;attempt++) {
        if (attempt===20) {
          // A prechecked seed for this exact opening bounds work even if
          // the supplied random source keeps giving the same blocked board.
          let seed=reserves[this.level][first];
          trial.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
        }
        trial.reset();
        trial.plant(first);
        trial.uncover([first]);
        if (trial.finished || !trial.solveByLogic(this.level!=='easy')) continue;
        // Only transfer the layout, never solved cells or inferred flags.
        trial.cells.forEach((c,i)=>{
          this.cells[i].mine=c.mine;
          this.cells[i].adjacent=c.adjacent;
        });
        this.status='playing';
        return true;
      }
      return false;
    }
    plant(first) {
      // The first tile and its complete neighborhood are always safe.
      const protectedCells = new Set([first, ...this.neighbors(first)]);
      const candidates = this.cells.map((_, i) => i).filter(i => !protectedCells.has(i));
      for (let i = candidates.length - 1; i > 0; i--) {
        const j = Math.floor(this.random() * (i + 1));
        [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
      }
      candidates.slice(0, this.mines).forEach(i => { this.cells[i].mine = true; });
      this.cells.forEach((cell, i) => { cell.adjacent = this.neighbors(i).filter(j => this.cells[j].mine).length; });
      this.status = 'playing';
    }
    toggleFlag(index) {
      if (!this.valid(index) || this.finished) return false;
      const cell = this.cells[index];
      if (cell.open || (!cell.flag && this.flags >= this.mines)) return false;
      cell.flag = !cell.flag;
      this.flags += cell.flag ? 1 : -1;
      return true;
    }
    reveal(index) {
      if (!this.valid(index) || this.finished) return false;
      const cell = this.cells[index];
      if (cell.open || cell.flag) return false;
      if (this.status === 'ready' && !this.plantChecked(index)) return false;
      this.uncover([index]);
      return true;
    }
    chord(index) {
      if (!this.valid(index) || this.status !== 'playing') return false;
      const cell = this.cells[index], around = this.neighbors(index);
      if (!cell.open || !cell.adjacent || around.filter(i => this.cells[i].flag).length !== cell.adjacent) return false;
      const closed = around.filter(i => !this.cells[i].open && !this.cells[i].flag);
      if (!closed.length) return false;
      this.uncover(closed);
      return true;
    }
    uncover(indices) {
      const queue = [...indices];
      while (queue.length && this.status === 'playing') {
        const index = queue.pop(), cell = this.cells[index];
        if (cell.open || cell.flag) continue;
        cell.open = true;
        if (cell.mine) {
          this.exploded = index;
          this.status = 'lost';
          return;
        }
        this.opened++;
        if (!cell.adjacent) queue.push(...this.neighbors(index).filter(i => !this.cells[i].open && !this.cells[i].flag));
      }
      if (this.opened === this.totalSafe) {
        this.status = 'won';
        this.cells.forEach(cell => { if (cell.mine) cell.flag = true; });
        this.flags = this.mines;
      }
    }
  }
  const api = Object.freeze({ Game, LEVELS });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else window.PencilMines = api;
})();
