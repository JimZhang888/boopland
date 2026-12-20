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
  return { open, key };
});
