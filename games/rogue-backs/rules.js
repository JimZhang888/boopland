// The order of cards is persistent. Only the queue advances when the bell rings.
(function (root) {
  const FLANK = 6,
    RUSH = 7,
    ROCK = 8,
    BELL = 9,
    SWAP = 10,
    life = [1, 3, 2, 1, 4];
  const front = (id) => Math.floor(id / 10),
    back = (id) => id % 10;
  // An enemy is its species followed by its remaining life.
  const spawn = (k) => k * 10 + life[k];
  const damage = (queue) => queue.reduce((v, id) => v + (front(id) === 3 ? 2 : 1), 0);
  function begin(row) {
    const [hp, rounds, hand, queue, swaps, rush = 0, flank = false] = row;
    return {
      hp,
      rounds,
      hand,
      queue,
      swaps,
      rush,
      ...(flank ? { flank: true } : {}),
      played: 0,
      next: [],
      turn: 0,
      rock: true,
      end: 0,
      used: 0,
    };
  }
  function moves(s) {
    if (s.end) return [];
    let out = [];
    if (s.queue.length) {
      if (s.rock) out.push(ROCK);
      if (s.played < 2)
        s.hand.forEach((id, i) => {
          if (id >= 0) out.push(i);
        });
    }
    if (s.swaps)
      for (let i = 0; i < s.hand.length; i++)
        for (let j = i + 1; j < s.hand.length; j++)
          if (s.hand[i] >= 0 && s.hand[j] >= 0 && back(s.hand[i]) !== back(s.hand[j]))
            out.push(SWAP + 8 * i + j);
    if (s.rush && s.next.length) {
      out.push(RUSH);
      if (s.flank && s.queue.length >= 2) out.push(FLANK);
    }
    if (s.played || !s.rock) out.push(BELL);
    return out;
  }
  function strike(queue, type) {
    const list = queue.map((id) => ({ kind: front(id), hp: back(id) })),
      bursts = [];
    const deal = (enemy, n) => {
      if (enemy) enemy.hp -= n;
    };
    switch (type) {
      case -1:
        deal(list[0], 1);
        break;
      case 0:
        deal(list[0], 4);
        break;
      case 1:
        deal(list.at(-1), 4);
        break;
      case 2:
        list.forEach((v) => deal(v, 1));
        break;
      case 3:
        deal(list[0], 2);
        deal(list[1], 2);
        break;
      case 4:
        list.reverse();
        deal(list[0], 2);
        break;
      case 5:
        deal(
          list.reduce((a, b) => (a.hp >= b.hp ? a : b)),
          5,
        );
        break;
    }
    // Simultaneous blows resolve together. A bursting chestnut reaches the nearest
    // survivor in each direction, so two adjacent bombs can hit the same target.
    for (;;) {
      const dead = list.filter((v) => v.hp <= 0);
      if (!dead.length) break;
      const splash = [];
      for (let i = 0; i < list.length; i++)
        if (list[i].hp <= 0 && list[i].kind === 0) {
          bursts.push(i);
          for (const d of [-1, 1]) {
            let j = i + d;
            while (list[j]?.hp <= 0) j += d;
            if (list[j]) splash.push(list[j]);
          }
        }
      for (const v of dead) list.splice(list.indexOf(v), 1);
      for (const v of splash) deal(v, 3);
    }
    return { queue: list.map((v) => 10 * v.kind + v.hp), bursts };
  }
  function play(s, m) {
    if (!moves(s).includes(m)) throw Error('Illegal card');
    const a = { ...s };
    delete a.bursts;
    if (m >= SWAP) {
      const i = (m - SWAP) >> 3,
        j = (m - SWAP) % 8,
        x = s.hand[i],
        y = s.hand[j];
      a.hand = s.hand.slice();
      a.hand[i] = front(x) * 10 + back(y);
      a.hand[j] = front(y) * 10 + back(x);
      a.swaps--;
      return a;
    }
    if (m === BELL) {
      a.hp = Math.max(0, s.hp - damage(s.queue));
      if (!a.hp) return { ...a, end: -1, error: 'hurt' };
      a.queue = s.queue.map((id) => (id === 21 ? 22 : id)).concat(s.next);
      a.turn++;
      a.rock = true;
      a.next = [];
      a.played = 0;
    } else if (m === RUSH || m === FLANK) {
      // Bringing a debt forward never refunds a play or refreshes the stone.
      a.queue = s.queue.slice();
      a.queue.splice(m === FLANK ? 1 : 0, 0, s.next[0]);
      a.next = s.next.slice(1);
      a.rush--;
    } else {
      const rock = m === ROCK;
      Object.assign(a, strike(s.queue, rock ? -1 : front(s.hand[m])));
      if (rock) a.rock = false;
      else {
        a.hand = s.hand.slice();
        a.hand[m] = -1;
        a.next = s.next.concat(spawn(back(s.hand[m])));
        a.used++;
        a.played++;
      }
    }
    if (!a.queue.length && !a.next.length) a.end = 1;
    else if (
      a.turn >= a.rounds ||
      (a.turn === a.rounds - 1 && (a.next.length > a.rush || (!a.rock && !a.rush)))
    )
      a.error = 'time';
    else if (
      a.queue.length &&
      !a.rock &&
      (a.played === 2 || a.hand.every((id) => id < 0)) &&
      a.hp <= damage(a.queue)
    )
      a.error = 'hurt';
    if (a.error) a.end = -1;
    return a;
  }
  const value = (s) => s.hp * 100 + 10 * (s.hand.length - s.used) + s.rounds - s.turn - 1;
  function solve(s) {
    const memo = new Map();
    function visit(at) {
      if (at.end) return at.end > 0 ? { score: value(at), line: [] } : null;
      const key = [
        at.turn,
        at.hp,
        +at.rock,
        at.swaps,
        at.rush,
        at.played,
        at.hand.join(),
        at.next.join(),
        at.queue.join(),
      ].join('/');
      if (memo.has(key)) return memo.get(key);
      let best = null;
      for (const m of moves(at)) {
        if (m === BELL && at.queue.length && at.hp <= damage(at.queue)) continue;
        if (m >= SWAP && !at.queue.length) continue;
        const child = visit(play(at, m));
        if (
          child &&
          (!best ||
            child.score > best.score ||
            (best.score === child.score && child.line.length + 1 < best.line.length))
        )
          best = { score: child.score, line: [m, ...child.line] };
      }
      memo.set(key, best);
      return best;
    }
    return visit(s);
  }
  const api = {
    FLANK,
    RUSH,
    ROCK,
    BELL,
    SWAP,
    life,
    front,
    back,
    spawn,
    damage,
    begin,
    moves,
    strike,
    play,
    value,
    solve,
  };
  if (typeof module !== 'undefined') module.exports = api;
  else root.RogueBacks = api;
})(globalThis);
