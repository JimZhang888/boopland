/* Pure game rules. A classic script also usable by the Node test runner. */
(() => {
  'use strict';
  const DIRECTIONS = Object.freeze({ up: { x: 0, y: -1 }, right: { x: 1, y: 0 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 } });
  const SPEEDS = Object.freeze({ slow: 200, normal: 140, fast: 95, rush: 180 });
  class PaperSnake {
    constructor(random = Math.random, size = 20) {
      this.random = random;
      this.size = Math.max(4, Math.floor(size));
      this.speed = 'normal';
      this.reset();
    }
    reset() {
      const center = Math.floor(this.size / 2);
      this.snake = [{ x: center, y: center }, { x: center - 1, y: center }, { x: center - 2, y: center }];
      this.direction = 'right';
      this.queue = [];
      this.score = 0;
      this.elapsed = 0;
      this.status = 'ready';
      this.reason = null;
      this.partner = null;
      this.food = this.placeFood();
    }
    start(speed = this.speed) {
      this.speed = Object.hasOwn(SPEEDS, speed) ? speed : 'normal';
      this.reset();
      this.status = 'playing';
    }
    placeFood(awayFrom = null) {
      const occupied = new Set(this.snake.map(p => p.y * this.size + p.x));
      const free = [];
      if (awayFrom) occupied.add(awayFrom.y * this.size + awayFrom.x);
      for (let y = 0; y < this.size; y++) for (let x = 0; x < this.size; x++) {
        if (!occupied.has(y * this.size + x)) free.push({ x, y });
      }
      if (!free.length) return null;
      // Make both approaches matter. On a crowded board use any free cell.
      const distant = awayFrom && free.filter(p =>
        Math.abs(p.x - awayFrom.x) + Math.abs(p.y - awayFrom.y) >= this.size / 2);
      const choices = distant?.length ? distant : free;
      return choices[Math.min(choices.length - 1, Math.max(0, Math.floor(this.random() * choices.length)))];
    }
    turn(next) {
      if (this.status !== 'playing' || !Object.hasOwn(DIRECTIONS, next) || this.queue.length >= 2) return false;
      const previous = this.queue.at(-1) || this.direction;
      const a = DIRECTIONS[previous], b = DIRECTIONS[next];
      if (previous === next || (a.x + b.x === 0 && a.y + b.y === 0)) return false;
      this.queue.push(next);
      return true;
    }
    pause() {
      if (this.status !== 'playing') return;
      this.status = 'paused';
      this.queue = [];
      this.elapsed = 0;
    }
    resume() {
      if (this.status === 'paused') { this.status = 'playing'; this.elapsed = 0; }
    }
    step() {
      if (this.status !== 'playing') return null;
      this.direction = this.queue.shift() || this.direction;
      const vector = DIRECTIONS[this.direction], head = this.snake[0];
      const next = { x: head.x + vector.x, y: head.y + vector.y };
      const second = this.partner && next.x === this.partner.x && next.y === this.partner.y;
      const eats = second || (this.food && next.x === this.food.x && next.y === this.food.y);
      // The tail leaves its cell in this same step unless an apple is eaten.
      const body = eats ? this.snake : this.snake.slice(0, -1);
      const wall = next.x < 0 || next.y < 0 || next.x >= this.size || next.y >= this.size;
      if (wall || body.some(p => p.x === next.x && p.y === next.y)) {
        this.status = 'over';
        this.reason = wall ? 'wall' : 'self';
        return 'over';
      }
      this.snake.unshift(next);
      if (!eats) { this.snake.pop(); return 'move'; }
      this.score += 10;
      if (this.partner) {
        // Keep the uneaten apple where it was. No free reroll by picking
        // the easy side of a pair, and both still cost one growth step.
        if (!second) this.food = this.partner;
        this.partner = null;
      } else {
        this.food = this.placeFood();
        if (this.food && this.speed === 'rush' && this.score % 30 === 20) {
          this.partner = this.placeFood(this.food);
        }
      }
      if (!this.food) { this.status = 'won'; return 'won'; }
      return 'eat';
    }
    advance(delta) {
      if (this.status !== 'playing' || !Number.isFinite(delta) || delta <= 0) return [];
      // Discard long stalls instead of racing through several unseen moves.
      const interval = this.speed === 'rush' ? Math.max(75, SPEEDS.rush - this.score / 2) : SPEEDS[this.speed];
      this.elapsed += Math.min(delta, interval);
      if (this.elapsed < interval) return [];
      this.elapsed -= interval;
      return [this.step()];
    }
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = { PaperSnake, DIRECTIONS, SPEEDS };
  else window.PaperSnake = PaperSnake;
})();
