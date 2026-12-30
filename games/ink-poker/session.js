/* Only successful game actions cross the save boundary. View choices stay local. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./engine.js'));
  else root.InkSession = factory(root.InkPoker);
})(globalThis, function (E) {
  'use strict';
  const key = 'boopland-ink-poker-v1';
  const suitOrder = (a, b) => E.SUITS.indexOf(a.suit) - E.SUITS.indexOf(b.suit);
  const rankOrder = (a, b) => b.rank - a.rank;

  function open(storage, seed = 'INK-' + new Date().toISOString().slice(0, 10)) {
    let state, notice = '', saved = false, selected = [], bySuit = false;
    try {
      const raw = storage.getItem(key);
      state = E.deserialize(raw);
      saved = !!state;
      if (raw && !saved) notice = 'restoreError';
    } catch {
      notice = 'savedError';
    }
    state ??= E.newGame(seed);

    function save() {
      try {
        storage.setItem(key, E.serialize(state));
        notice = '';
        saved = true;
      } catch {
        notice = 'savedError';
      }
    }
    function toggle(id) {
      if (state.phase !== 'play' || !state.hand.includes(id)) return false;
      if (selected.includes(id)) selected = selected.filter(x => x !== id);
      else if (selected.length < 5) selected.push(id);
      else return false;
      return true;
    }
    function commit(action, ...args) {
      const result = action(state, ...args);
      if (result.ok) {
        if (action === E.play || action === E.discard || action === E.next) selected = [];
        save();
      }
      return result;
    }
    return {
      get state() { return state; },
      get selected() { return selected.slice(); },
      get saved() { return saved; },
      get notice() { return notice; },
      get bySuit() { return bySuit; },
      get hand() {
        return E.cardsFor(state, state.hand).sort((a, b) => bySuit
          ? suitOrder(a, b) || rankOrder(a, b) : rankOrder(a, b) || suitOrder(a, b));
      },
      get proof() { return E.preview(state, selected); },
      clear() { selected = []; },
      sort() { bySuit = !bySuit; },
      restart(seed) {
        selected = [];
        state = E.newGame(seed);
        save();
      },
      toggle, commit, save
    };
  }
  // Proof two visible hands without committing a play or inspecting the
  // order of the draw pile. The second hand inherits the first hand's type.
  function planHands(s,a,b) {
    const first=E.preview(s,a);
    if(!first.ok || s.handsLeft<2 || !Array.isArray(b))return {first};
    const after={...s,hand:s.hand.filter(id=>!a.includes(id)),previous:first.type,
      score:s.score+first.score,played:s.played+1,handsLeft:s.handsLeft-1};
    if(after.score>=E.target(s))return {first,done:true};
    const second=E.preview(after,b);
    if(!second.ok)return {first,second};
    const total=after.score+second.score;
    const proof={first,second,total};
    if(b.length===5 || !s.draw.length)return proof;
    const pool=new Set(s.draw);
    const extra=s.deck.filter(c=>pool.has(c.id));
    const draws=Math.min(extra.length,E.limits(s).size-after.hand.length);
    if(draws<1)return proof;
    let better=0;
    for(const {id} of extra){
      const next=E.preview({...after,hand:[...after.hand,id]},[...b,id]);
      if(next.ok && next.score>second.score)better++;
    }
    // Probability at least one of the replacement cards can improve B
    // by itself. Combinations of two unseen cards are excluded.
    let missed=1;
    for(let i=0;i<draws;i++)missed*=Math.max(0,extra.length-better-i)/(extra.length-i);
    return {...proof,draws,better,count:extra.length,probability:1-missed};
  }
  return { open, key, planHands };
});
