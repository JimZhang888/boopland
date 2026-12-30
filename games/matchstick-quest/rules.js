// Masks start at the top and run clockwise. The crossbar is bit 6.
(function (root) {
  const masks = [63, 6, 91, 79, 102, 109, 125, 7, 127, 111];
  const cache = new Map();
  const encode = (source, target) => source * 32 + target;
  const decode = (m) => [m >> 5, m % 32];
  function shifts(digits, lock = -1) {
    const key = digits.join('') + ':' + lock;
    if (cache.has(key)) return cache.get(key);
    const sources = [],
      targets = [],
      options = [];
    digits.forEach((number, col) => {
      if (col === lock) return;
      const mask = masks[number];
      for (let bar = 0; bar < 7; bar++) {
        const value = masks.indexOf(mask ^ (1 << bar));
        if (value >= 0) (mask & (1 << bar) ? sources : targets).push([col, bar, value]);
      }
    });
    for (const [i, b, x] of sources)
      for (const [j, c, y] of targets)
        if (i !== j) {
          const values = digits.slice();
          values[i] = x;
          values[j] = y;
          options.push({ m: encode(i * 7 + b, j * 7 + c), values });
        }
    cache.set(key, options);
    return options;
  }
  // Row: hearts, boss HP, initial shield, sword, then one intent per beat.
  // Tens digit selects double blow, armor, a sealed stat or exact finish.
  const intent = (n) => ({
    attack: n % 10,
    double: Math.floor(n / 10) === 1,
    armor: Math.floor(n / 10) === 2 ? 2 : 0,
    lock: n >= 30 && n < 60 ? Math.floor(n / 10) - 3 : -1,
    exact: n >= 60 && n < 70,
    mirror: n >= 70 && n < 80,
  });
  function begin(row) {
    // A relay has two attack strips. The second has no starting equipment.
    if (Array.isArray(row[0])) return { ...begin(row[0]), relay: row, phase: 0, spent: 0 };
    return { row, hp: row[0], foe: row[1], shield: row[2], sword: row[3], turn: 0, end: 0 };
  }
  const incoming = (s) => intent(s.row[4 + s.turn] ?? 0);
  const values = (s) => [incoming(s).attack, s.shield, s.sword];
  const options = (s) => (s.end ? [] : shifts(values(s), incoming(s).lock));
  const moves = (s) => options(s).map((o) => o.m);
  function play(s, m) {
    const option = options(s).find((o) => o.m === m);
    if (!option) throw Error('Illegal transfer');
    const [atk, block, sword] = option.values,
      rule = incoming(s),
      hit = atk * (rule.double ? 2 : 1);
    const hurt = Math.max(0, hit - block),
      hp = Math.max(0, s.hp - hurt),
      shield = Math.max(0, block - hit);
    const strike = hp ? Math.max(0, sword - rule.armor) : 0,
      foe = Math.max(0, s.foe - strike);
    let result = { ...s, turn: s.turn + 1, last: atk, hp, shield, sword, foe, end: 0 };
    // Mirror turns in custom encounters swap equipment only after
    // damage is resolved. The new sword is the unused part of the shield.
    if (rule.mirror && hp && foe) [result.shield, result.sword] = [sword, shield];
    if (!hp) result.error = 'hit';
    else if (rule.exact && strike > s.foe) result.error = 'over';
    else if (!foe && s.phase === 0) {
      const [life, ...strip] = s.relay[1];
      result = {
        ...begin([hp, life, shield, sword, ...strip]),
        relay: s.relay,
        phase: 1,
        spent: result.turn,
      };
      if (!options(result).length) result.error = 'stuck';
    } else if (!foe) result.end = 1;
    else if (result.turn + 4 === s.row.length) result.error = 'escape';
    else if (!options(result).length) result.error = 'stuck';
    if (result.error) result.end = -1;
    return result;
  }
  const budget = (s) => (s.relay ? s.relay[0].length + s.relay[1].length - 5 : s.row.length - 4);
  const elapsed = (s) => (s.spent || 0) + s.turn;
  const value = (s) => s.hp * 100 + budget(s) - elapsed(s);
  function solve(s) {
    const memo = new Map();
    function visit(at) {
      if (at.end) return at.end > 0 ? { line: [], score: value(at), ways: 1 } : null;
      const k = [at.hp, at.foe, at.sword, at.shield, at.turn, at.phase, at.spent].join();
      if (memo.has(k)) return memo.get(k);
      let best = null,
        ways = 0;
      for (const m of moves(at)) {
        const child = visit(play(at, m));
        if (child) {
          ways += child.ways;
          if (!best || best.score < child.score) best = { line: [m, ...child.line], score: child.score };
        }
      }
      if (best) best.ways = ways;
      memo.set(k, best);
      return best;
    }
    return visit(s);
  }
  const api = {
    masks,
    encode,
    decode,
    intent,
    incoming,
    values,
    options,
    begin,
    moves,
    play,
    solve,
    budget,
    elapsed,
    value,
  };
  if (typeof module !== 'undefined') module.exports = api;
  else root.MatchQuest = api;
})(globalThis);
