const Rules = (() => {
  // Numbers 0..4 denote light sword, heavy sword, shield, charge and potion.
  // Effects are simultaneous. Healing is capped before damage.
  const levels = [
    [[7, 10], [0, 3, 1, 4, 2, 2, 0, 2, 3], '0'],
    [[7, 10], [0, 3, 1, 4, 2, 2, 0, 2, 3], '1'],
    [[4, 12], [3, 0, 4, 2, 1, 1, 2, 4, 1], '0'],
    [[4, 12], [3, 0, 4, 2, 1, 1, 2, 4, 1], '1'],
    [[5, 10], [0, 2, 3, 4, 1, 4, 1, 1, 1], '0'],
    [[5, 10], [0, 2, 3, 4, 1, 4, 1, 1, 1], '1'],
    [[8, 12], [3, 4, 0, 0, 0, 4, 2, 0, 1, 3, 4], '01'],
    [[8, 12], [3, 4, 0, 0, 0, 4, 2, 0, 1, 3, 4], '10'],
    [[8, 8], [4, 1, 3, 4, 0, 2, 2, 3, 4, 0, 4], '01'],
    [[8, 8], [4, 1, 3, 4, 0, 2, 2, 3, 4, 0, 4], '10'],
    [[6, 11], [1, 0, 2, 0, 3, 3, 0, 3, 4, 4, 2], '01'],
    [[6, 11], [1, 0, 2, 0, 3, 3, 0, 3, 4, 4, 2], '10'],
    [[5, 10], [2, 4, 0, 1, 1, 1, 4, 2, 0, 4, 2, 3, 2], '001'],
    [[5, 10], [2, 4, 0, 1, 1, 1, 4, 2, 0, 4, 2, 3, 2], '110'],
    [[4, 11], [2, 1, 0, 1, 4, 1, 0, 4, 0, 3, 0, 1, 0], '0110'],
    [[4, 11], [2, 1, 0, 1, 4, 1, 0, 4, 0, 3, 0, 1, 0], '1001'],
    [[6, 12], [0, 3, 4, 0, 0, 1, 2, 2, 0, 3, 0], '0', true],
    [[6, 12], [0, 3, 4, 0, 0, 1, 2, 2, 0, 3, 0], '1', true],
    [[5, 10], [3, 0, 4, 0, 0, 2, 1, 0, 4, 1, 4], '01', true],
    [[5, 10], [3, 0, 4, 0, 0, 2, 1, 0, 4, 1, 4], '10', true],
    [[8, 10], [2, 4, 1, 2, 0, 2, 4, 2, 3, 4, 3, 0, 0], '001', true],
    [[8, 10], [2, 4, 1, 2, 0, 2, 4, 2, 3, 4, 3, 0, 0], '110', true],
    [[4, 11], [0, 1, 2, 0, 0, 2, 2, 4, 3, 3, 0, 4, 4], '0110', true],
    [[4, 11], [0, 1, 2, 0, 0, 2, 2, 4, 3, 3, 0, 4, 4], '1001', true],
    // Paired seals: same deal, opposite opening side and a different required carry.
    [[5, 10], [0, 3, 4, 1, 2, 4, 0, 0, 1], '0110', false, 0],
    [[5, 10], [0, 3, 4, 1, 2, 4, 0, 0, 1], '110', false, 4],
    [[5, 12], [4, 3, 1, 2, 3, 1, 3, 4, 0], '01', false, 1],
    [[5, 12], [4, 3, 1, 2, 3, 1, 3, 4, 0], '10', false, 0],
    [[4, 11], [2, 0, 3, 1, 2, 4, 1, 2, 0, 2, 0], '0100', false, 2],
    [[4, 11], [2, 0, 3, 1, 2, 4, 1, 2, 0, 2, 0], '1011', false, 4],
    [[5, 10], [4, 1, 2, 1, 3, 0, 1, 2, 4, 0, 1], '1011', false, 3],
    [[5, 10], [4, 1, 2, 1, 3, 0, 1, 2, 4, 0, 1], '01', false, 0],
    [[6, 9], [4, 3, 2, 2, 0, 1, 3, 1, 1, 4, 3, 3, 0], '0110', false, 4],
    [[6, 9], [4, 3, 2, 2, 0, 1, 3, 1, 1, 4, 3, 3, 0], '10', false, 3],
    [[4, 12], [3, 1, 2, 1, 4, 4, 1, 0, 3, 2, 4, 3, 0], '10', false, 0],
    [[4, 12], [3, 1, 2, 1, 4, 4, 1, 0, 3, 2, 4, 3, 0], '01', false, 3],
  ];
  function preview(s, i) {
    let remaining = [0, 1, 2].filter((x) => x !== i),
      side = +s.pattern[s.round % s.pattern.length] ^ Number(s.switchSide && s.deck[i] < 2);
    let j = remaining[side],
      left = remaining[1 - side];
    return { j, left, cards: [s.deck[i], s.deck[j]] };
  }
  function play(s, i) {
    let { cards, left } = preview(s, i),
      hp = s.hp.slice(),
      boost = s.boost.slice(),
      delta = [0, 0],
      hits = [0, 0];
    cards.forEach((card, k) => {
      if (card === 4) hp[k] = Math.min(12, hp[k] + 3);
      if (card === 3) boost[k] = true;
      if (card < 2) {
        let block = cards[1 - k] === 2;
        hits[block ? k : 1 - k] += block ? 2 : (card ? 5 : 3) * (boost[k] ? 2 : 1);
        boost[k] = false;
      }
    });
    hp = hp.map((v, k) => Math.max(0, v - hits[k]));
    delta = hp.map((v, k) => v - s.hp[k]);
    return {
      ...s,
      hp,
      boost,
      deck: [s.deck[left], ...s.deck.slice(3)],
      round: s.round + 1,
      last: { cards, delta, hits },
    };
  }
  function outcome(s) {
    if (!s.hp[0]) return -1;
    if (!s.hp[1]) return s.seal == null || s.deck[0] === s.seal ? 1 : -1;
    return s.deck.length < 3 ? -1 : 0;
  }
  function paths(s) {
    let r = outcome(s);
    if (r) return r > 0 ? [[]] : [];
    return [0, 1, 2].flatMap((i) => paths(play(s, i)).map((p) => [i, ...p]));
  }
  function start([hp, deck, pattern, switchSide = false, seal]) {
    return { hp, deck, pattern, switchSide, seal, round: 0, boost: [false, false] };
  }
  return { levels, preview, play, start, outcome, paths };
})();
if (typeof module !== 'undefined') module.exports = Rules;
