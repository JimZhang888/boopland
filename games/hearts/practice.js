// All puzzles start from legal deals. Replaying the opening fixes the
// information set, leader, heart lock and previous penalties together.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./engine.js'),require('./strategy.js'));
  else root.HeartsPractice = factory(root.HeartsEngine, root.HeartsStrategy);
})(globalThis,(E,S) => {
  'use strict';
  const season = [
    {seed:3, offset:1, level:0, test:s => s.result.delta[0] <= 6},
    {seed:14, offset:3, level:1, test:s => !s.result.raw[0] && !s.result.delta[0]},
    {seed:26, offset:2, level:1, test:s => s.result.delta[0] <= 3 && s.completed.filter(t => t.winner === 0).length >= 3},
    {seed:40, offset:0, level:2, test:s => s.completed.some(t => t.winner === 1 && t.plays.some(p => p.card === 'S12'))},
    {seed:37, offset:1, level:2, test:s => s.result.delta[0] <= 4 && s.result.raw.filter(Boolean).length >= 3},
    {seed:9, offset:3, level:2, test:s => s.result.moon === 0}
  ];
  const lessons = [
    {seed:871, start:11, test:season[1].test},
    {seed:1291, start:10, test:season[1].test},
    {seed:2975, start:10, test:s => s.result.moon === -1},
    {seed:2623, start:9, test:season[5].test}
  ];
  function respond(s,level=1) {
    while (s.phase === 'collect' || s.phase === 'play' && s.turn !== 0) {
      if (s.phase === 'collect') E.collect(s);
      else E.play(s, s.turn, S.bot(s,level));
    }
  }
  function puzzle(index, moves = []) {
    const spec = lessons[index], s = E.create(spec.seed);
    E.apply(s, S.action(s,S.planPass(s.hands[0]),1));
    respond(s);
    while (s.completed.length < spec.start) {
      E.play(s,0,S.advise(s,0,false).card);
      respond(s);
    }
    for (const card of moves) {
      E.play(s,0,card);
      respond(s);
    }
    return s;
  }
  function solve(index, s) {
    if (s.result) return lessons[index].test(s) ? [] : null;
    for (const card of E.legalCards(s)) {
      const next = JSON.parse(JSON.stringify(s));
      E.play(next,0,card);
      respond(next);
      const tail = solve(index,next);
      if (tail) return [card,...tail];
    }
    return null;
  }
  // Compare a follow or discard against the actual replies. Never expose a
  // future play or a hidden card. A different lead could change legal replies.
  function alternatives(tricks, i, hand) {
    const row = tricks[i], pos = row.plays.findIndex(p => p.player === 0);
    if (!pos) return [];
    const completed = tricks.slice(0,i), trick = row.plays.slice(0,pos);
    const original = tricks.slice(i).map(t => t.plays.find(p => !p.player).card).concat(hand);
    return E.sort(E.legalCards({hands:[original],phase:'play',turn:0,completed,trick})).map(card => {
      const plays = row.plays.map(p => p.player ? p : {player:0,card});
      return {card,winner:E.trickWinner(plays),points:plays.reduce((n,p) => n+E.points(p.card),0)};
    });
  }
  // Reconstruct the post-pass hands from an entirely finished round. Replay
  // only through the last actual card before the chosen decision. From there
  // every bot follows the new lead and recalculates its own legal response.
  function branch(tricks,index,choices=[],level=1) {
    if(tricks.length!==13 || !Number.isInteger(index) || index<0 || index>=13)
      throw Error('A full hand is required');
    const s=E.create(0);
    s.hands=[0,1,2,3].map(p=>E.sort(tricks.map(t=>t.plays.find(m=>m.player===p).card)));
    if(new Set(s.hands.flat()).size!==52)throw Error('Duplicate card');
    s.phase='play';
    s.turn=s.hands.findIndex(h=>h.includes('C2'));
    for(let n=0;n<=index;n++) {
      for(const {player,card} of tricks[n].plays) {
        if(n===index && player===0)break;
        E.play(s,player,card);
      }
      if(n<index)E.collect(s);
    }
    for(const card of choices) {
      E.play(s,0,card);
      respond(s,level);
    }
    return s;
  }
  return Object.freeze({season, lessons, puzzle, solve, alternatives, branch});
});
