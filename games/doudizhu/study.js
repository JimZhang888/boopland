(function(root) {
  'use strict';
  const E = typeof module !== 'undefined' ? require('./engine.js') : root.Doudizhu;
  const ranks = '3456789TJQKA2xy';
  // All three hands are face up. No hidden deal can be sent to the study solver.
  const lessons = [
    [0,'3K','Q','7'],
    [0,'344','K','A'],
    [2,'3A','Q','2'],
    [1,'7A','8','Q','5'],
    [0,'3456778','58','89'],
    [0,'33345','9','Q'],
    [0,'3xy','Q','A','2222'],
    [0,'3333445','Q','AA'],
    [0,'3445566','K','Q','334455'],
    [0,'6667778899K','A','2','333444JJQQ'],
    [2,'493','55','58','4'],
    [0,'8432','76','63','9']
  ];
  function setup([landlord, ...sets]) {
    const counts = Array(15).fill(0);
    const [a,b,c,previous] = sets.map(s => E.sort([...s].map(letter => {
      const r = ranks.indexOf(letter);
      if (r < 0 || ++counts[r] > (r >= 13 ? 1 : 4)) throw new Error('Invalid lesson');
      return r >= 13 ? r + 39 : r * 4 + counts[r] - 1;
    })));
    const state = E.newGame(1,0);
    Object.assign(state, { hands:[a,b,c], phase:'playing', landlord, highBid:1, bottom:[],
      played:previous || [], playCounts:[2,2,2], openStudy:true });
    if (previous) state.trick = { ...E.classify(previous), cards:previous, player:2 };
    return state;
  }

  // Memoized team minimax. Winners choose the shortest forced win, defenders delay it.
  function solver() {
    const memo = new Map();
    function solve(s) {
      if (!s.openStudy) throw new Error('Open lessons only');
      if (s.phase === 'finished') return { landlord:s.winner === s.landlord, distance:0, options:[] };
      const t = s.trick;
      const key = [s.landlord, s.turn, s.passes, t?.player, t?.type, t?.size, t?.main,
        ...s.hands.map(h => h.join(','))].join('/');
      if (memo.has(key)) return memo.get(key);
      const options = E.moves(s.hands[s.turn],t).map(m => m.cards);
      if (t) options.push([]);
      const choices = options.map(cards => {
        const next = { ...s, hands:s.hands.slice(), played:[], history:[], last:[], playCounts:s.playCounts.slice() };
        if (!E.play(next,s.turn,cards)) throw new Error('Illegal lesson move');
        const child = solve(next);
        return { cards, landlord:child.landlord, distance:child.distance + 1,
          wins:child.landlord === (s.turn === s.landlord), child };
      }).sort((a,b) => Number(b.wins)-Number(a.wins) || (a.wins ? 1 : -1)*(a.distance-b.distance));
      const answer = { landlord:choices[0].landlord, distance:choices[0].distance, options:choices };
      memo.set(key,answer);
      return answer;
    }
    return solve;
  }

  const record = ({seed,first,history}) => ({version:1,seed,first,history:history.slice()});
  // Rotate a completed game at a decision point. Player zero always controls the actor.
  function branch(finished, step) {
    if (finished?.phase !== 'finished' || !Number.isInteger(step) || step < 0 || step >= finished.history.length) return null;
    const s = E.restore({...record(finished),history:finished.history.slice(0,step)});
    const actor = s.turn, rotate = p => p == null ? null : (p+3-actor)%3;
    const shift = list => list.slice(actor).concat(list.slice(0,actor));
    for (const key of ['hands','last','bids','playCounts']) s[key] = shift(s[key]);
    for (const key of ['first','turn','landlord','bidder']) s[key] = rotate(s[key]);
    if (s.trick) s.trick.player = rotate(s.trick.player);
    s.last.forEach(a => { if (a?.cards && a !== s.trick) a.player = rotate(a.player); });
    for (const a of s.history) a.player = rotate(a.player);
    return s;
  }
  const api = { lessons, setup, solver, record, branch };
  if (typeof module !== 'undefined') module.exports = api;
  else root.DDZStudy = api;
})(globalThis);
