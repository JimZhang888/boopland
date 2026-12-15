/* Exact rational arithmetic: fractional solutions must never depend on rounding. */
(() => {
  'use strict';
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
  function fraction(n, d = 1) {
    if (d === 0) return null;
    const divisor = gcd(n, d) || 1;
    return { n: n / divisor * Math.sign(d) || 0, d: Math.abs(d) / divisor };
  }
  function calculate(a, b, operator) {
    switch (operator) {
      case '+': return fraction(a.n * b.d + b.n * a.d, a.d * b.d);
      case '-': return fraction(a.n * b.d - b.n * a.d, a.d * b.d);
      case '*': return fraction(a.n * b.n, a.d * b.d);
      case '/': return b.n === 0 ? null : fraction(a.n * b.d, a.d * b.n);
      default: return null;
    }
  }
  const format = value => value.d === 1 ? String(value.n) : `${value.n}/${value.d}`;
  const isTwentyFour = value => value.n === 24 * value.d;
  const symbol = operator => ({ '+': '+', '-': '−', '*': '×', '/': '÷' })[operator];
  const operand = value => value.n < 0 || value.d !== 1 ? `(${format(value)})` : format(value);
  const stepText = (a, b, operator, result) => `${operand(a)} ${symbol(operator)} ${operand(b)} = ${format(result)}`;
  const makeCards = numbers => numbers.map((number, index) => ({ id: index + 1, value: fraction(number), expression: String(number) }));

  function combine(cards, firstId, secondId, operator) {
    if (firstId === secondId) return null;
    const first = cards.find(card => card.id === firstId);
    const second = cards.find(card => card.id === secondId);
    if (!first || !second) return null;
    const value = calculate(first.value, second.value, operator);
    if (!value) return null;
    const result = {
      id: Math.max(...cards.map(card => card.id)) + 1,
      value,
      tree: branch(first, second, operator),
      expression: `(${first.expression} ${symbol(operator)} ${second.expression})`
    };
    return {
      cards: [...cards.filter(card => card.id !== firstId && card.id !== secondId), result],
      result,
      step: { firstId, secondId, operator, text: stepText(first.value, second.value, operator, value) }
    };
  }

  function solve(cards) {
    const deadEnds = new Set();
    function search(current) {
      if (current.length === 1) return isTwentyFour(current[0].value) ? [] : null;
      const key = current.map(card => format(card.value)).sort().join('|');
      if (deadEnds.has(key)) return null;
      for (let i = 0; i < current.length; i++) {
        for (let j = i + 1; j < current.length; j++) {
          const a = current[i].id;
          const b = current[j].id;
          for (const [first, second, operator] of [[a, b, '+'], [a, b, '*'], [a, b, '-'], [b, a, '-'], [a, b, '/'], [b, a, '/']]) {
            const next = combine(current, first, second, operator);
            if (!next) continue;
            const tail = search(next.cards);
            if (tail !== null) return [next.step, ...tail];
          }
        }
      }
      deadEnds.add(key);
      return null;
    }
    return search(cards);
  }

  function newPuzzle(previous = [], random = Math.random) {
    const signature = numbers => [...numbers].sort((a, b) => a - b).join(',');
    const old = signature(previous);
    // Bound generation time even if an injected random source repeats an unsolvable hand.
    for (let attempt = 0; attempt < 100; attempt++) {
      const numbers = Array.from({ length: 4 }, () => 1 + Math.floor(random() * 13));
      if (signature(numbers) !== old && solve(makeCards(numbers))) return numbers;
    }
    return signature([2, 3, 4, 6]) === old ? [3, 3, 8, 8] : [2, 3, 4, 6];
  }
  // A leaf is its number. Ignore the order and grouping of like sums/products,
  // without equating e.g. two different subtractions that give the same value.
  const routeKey = card => card.tree?.key || card.expression;
  function branch(first, second, op) {
    const commutes = op === '+' || op === '*';
    const parts = [first, second].flatMap(card =>
      commutes && card.tree?.op === op ? card.tree.parts : [routeKey(card)]);
    if (commutes) parts.sort();
    return { op, parts, key: '(' + parts.join(op) + ')' };
  }

  function replay(numbers, moves) {
    if (!Array.isArray(moves) || moves.length > 3) return null;
    let cards = makeCards(numbers);
    const history = [];
    for (const m of moves) {
      if (!Array.isArray(m) || m.length !== 3) return null;
      const next = combine(cards, m[0], m[1], m[2]);
      if (!next) return null;
      history.push({ cards, step: next.step, result: next.result });
      cards = next.cards;
    }
    return { cards, history };
  }

  function routes(cards) {
    const found = new Map();
    function visit(hand, steps, cost) {
      if (hand.length === 1) {
        if (!isTwentyFour(hand[0].value)) return;
        const key = routeKey(hand[0]);
        if (!found.has(key) || cost < found.get(key).cost)
          found.set(key, {key, steps, cost, expression: hand[0].expression.slice(1,-1)});
        return;
      }
      for (const a of hand) for (const b of hand) {
        if (a === b) continue;
        for (const op of (a.id < b.id ? '+*-/' : '-/')) {
          const next = combine(hand, a.id, b.id, op);
          if (!next) continue;
          const v = next.result.value;
          const weight = (v.d !== 1 ? 1000 : 0) + (v.n < 0 ? 100 : 0) +
            (op === '/' ? 20 : op === '-' ? 5 : 0) + Math.abs(v.n) / (100 * v.d);
          visit(next.cards, [...steps, next.step], cost + weight);
        }
      }
    }
    visit(cards, [], 0);
    return [...found.values()].sort((a,b) => a.cost - b.cost);
  }

  // Same local date, same five hands on any device. No server clock required.
  function daily(day, levels) {
    let seed = 2166136261;
    for (const c of day) seed = Math.imul(seed ^ c.charCodeAt(0), 16777619);
    return levels.map(group => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return group[Math.floor(seed / 4294967296 * group.length)];
    });
  }

  const api = Object.freeze({ fraction, calculate, format, isTwentyFour, symbol, operand, makeCards, combine, solve, newPuzzle, routes, routeKey, replay, daily });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else window.TwentyFour = api;
})();
