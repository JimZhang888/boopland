/* Paper Klondike: deterministic, DOM-free rules, shared by the browser and Node. */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Klondike = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const VERSION = 1;
  const HISTORY_LIMIT = 500;
  const SUITS = Object.freeze(['spades', 'hearts', 'clubs', 'diamonds']);
  const rank = card => card % 13 + 1;
  const suit = card => Math.floor(card / 13);
  const red = card => suit(card) % 2 === 1;
  const integer = (n, lo, hi) => Number.isInteger(n) && n >= lo && n <= hi;
  const joins = (lower, upper) => rank(lower) === rank(upper) + 1 && red(lower) !== red(upper);

  function random(seed) {
    let value = seed >>> 0;
    return function () {
      value = (value + 0x6D2B79F5) >>> 0;
      let n = value;
      n = Math.imul(n ^ n >>> 15, n | 1);
      n ^= n + Math.imul(n ^ n >>> 7, n | 61);
      return ((n ^ n >>> 14) >>> 0) / 4294967296;
    };
  }

  function shuffle(seed) {
    const deck = Array.from({ length: 52 }, (_, i) => i);
    const rng = random(seed);
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    return deck;
  }

  function create(seed = 1, draw = 1) {
    if (!integer(seed, 0, 4294967295) || ![1, 3].includes(draw)) throw new TypeError('Invalid deal');
    const stock = shuffle(seed);
    const tableau = Array.from({ length: 7 }, (_, i) => ({ cards: [], faceUp: i }));
    for (let row = 0; row < 7; row++) {
      for (let col = row; col < 7; col++) tableau[col].cards.push(stock.pop());
    }
    return { version: VERSION, seed, draw, stock, waste: [], foundations: [[], [], [], []], tableau, moves: 0, passes: 0, status: 'playing' };
  }

  function clone(state) {
    return { version: VERSION, seed: state.seed, draw: state.draw, stock: [...state.stock], waste: [...state.waste],
      foundations: state.foundations.map(p => [...p]), tableau: state.tableau.map(p => ({ cards: [...p.cards], faceUp: p.faceUp })),
      moves: state.moves, passes: state.passes, status: state.status };
  }

  function isWon(state) { return state.foundations.every(p => p.length === 13); }

  function validate(state) {
    if (!state || state.version !== VERSION || !integer(state.seed, 0, 4294967295) || ![1, 3].includes(state.draw) ||
      !integer(state.moves, 0, 10000000) || !integer(state.passes, 0, 10000000) ||
      !['playing', 'won', 'lost'].includes(state.status) || !Array.isArray(state.stock) || !Array.isArray(state.waste) ||
      !Array.isArray(state.tableau) || state.tableau.length !== 7 || !Array.isArray(state.foundations) || state.foundations.length !== 4) return false;
    const all = [...state.stock, ...state.waste];
    for (let s = 0; s < 4; s++) {
      const pile = state.foundations[s];
      if (!Array.isArray(pile) || pile.length > 13 || pile.some((card, i) => card !== s * 13 + i)) return false;
      all.push(...pile);
    }
    for (const pile of state.tableau) {
      if (!pile || !Array.isArray(pile.cards) || !integer(pile.faceUp, 0, Math.max(0, pile.cards.length - 1))) return false;
      for (let i = pile.faceUp + 1; i < pile.cards.length; i++) if (!joins(pile.cards[i - 1], pile.cards[i])) return false;
      all.push(...pile.cards);
    }
    if (all.length !== 52 || new Set(all).size !== 52 || !all.every(c => integer(c, 0, 51))) return false;
    return isWon(state) ? state.status === 'won' : state.status !== 'won';
  }

  function sourceCards(state, from) {
    if (!from || typeof from !== 'object') return [];
    if (from.zone === 'waste') return state.waste.slice(-1);
    if (from.zone === 'foundation' && integer(from.index, 0, 3)) return state.foundations[from.index].slice(-1);
    if (from.zone === 'tableau' && integer(from.index, 0, 6)) {
      const pile = state.tableau[from.index];
      if (!integer(from.at, pile.faceUp, pile.cards.length - 1)) return [];
      const cards = pile.cards.slice(from.at);
      for (let i = 1; i < cards.length; i++) if (!joins(cards[i - 1], cards[i])) return [];
      return cards;
    }
    return [];
  }

  function canMove(state, from, to) {
    if (state.status !== 'playing' || !to || (from?.zone === to.zone && from.index === to.index)) return false;
    const cards = sourceCards(state, from);
    if (!cards.length) return false;
    const card = cards[0];
    if (to.zone === 'foundation' && integer(to.index, 0, 3)) {
      return cards.length === 1 && suit(card) === to.index && rank(card) === state.foundations[to.index].length + 1;
    }
    if (to.zone === 'tableau' && integer(to.index, 0, 6)) {
      const pile = state.tableau[to.index].cards;
      return pile.length ? joins(pile[pile.length - 1], card) : rank(card) === 13;
    }
    return false;
  }

  function moveUnchecked(state, from, to) {
    let cards;
    if (from.zone === 'tableau') {
      const pile = state.tableau[from.index];
      cards = pile.cards.splice(from.at);
      pile.faceUp = Math.min(pile.faceUp, Math.max(0, pile.cards.length - 1));
    } else cards = [(from.zone === 'waste' ? state.waste : state.foundations[from.index]).pop()];
    (to.zone === 'tableau' ? state.tableau[to.index].cards : state.foundations[to.index]).push(...cards);
  }

  function canCollect(state) {
    return state.status === 'playing' && !state.stock.length && !state.waste.length && state.tableau.every(p => p.faceUp === 0);
  }

  function apply(state, action) {
    if (!action || state.status !== 'playing') return null;
    if (action.type === 'move' && !canMove(state, action.from, action.to)) return null;
    if (action.type === 'draw' && !state.stock.length && !state.waste.length) return null;
    if (action.type === 'collect' && !canCollect(state)) return null;
    if (!['move', 'draw', 'collect', 'giveup'].includes(action.type)) return null;
    const next = clone(state);
    if (action.type === 'move') moveUnchecked(next, action.from, action.to);
    if (action.type === 'draw') {
      if (next.stock.length) {
        for (let i = 0; i < next.draw && next.stock.length; i++) next.waste.push(next.stock.pop());
      } else {
        next.stock = next.waste.reverse();
        next.waste = [];
        next.passes++;
      }
    }
    if (action.type === 'giveup') next.status = 'lost';
    if (action.type === 'collect') {
      // With every remaining card exposed, a legal tableau cannot cover an ace
      // with a higher card. Repeatedly taking the next rank therefore terminates.
      for (let count = 0; count < 52 && !isWon(next); count++) {
        let found = false;
        for (let i = 0; i < 7; i++) {
          const pile = next.tableau[i];
          if (!pile.cards.length) continue;
          const from = { zone: 'tableau', index: i, at: pile.cards.length - 1 };
          const to = { zone: 'foundation', index: suit(pile.cards[pile.cards.length - 1]) };
          if (canMove(next, from, to)) { moveUnchecked(next, from, to); found = true; break; }
        }
        if (!found) return null;
      }
      if (!isWon(next)) return null;
    }
    next.moves++;
    if (isWon(next)) next.status = 'won';
    return next;
  }

  function legalMoves(state) {
    if (state.status !== 'playing') return [];
    const sources = [];
    if (state.waste.length) sources.push({ zone: 'waste' });
    state.tableau.forEach((p, index) => {
      for (let at = p.faceUp; at < p.cards.length; at++) sources.push({ zone: 'tableau', index, at });
    });
    state.foundations.forEach((p, index) => { if (p.length) sources.push({ zone: 'foundation', index }); });
    const destinations = [0, 1, 2, 3].map(index => ({ zone: 'foundation', index }))
      .concat([0, 1, 2, 3, 4, 5, 6].map(index => ({ zone: 'tableau', index })));
    const moves = [];
    for (const from of sources) for (const to of destinations) if (canMove(state, from, to)) moves.push({ type: 'move', from, to });
    return moves;
  }

  function usefulScore(state, action) {
    const { from, to } = action;
    if (from.zone === 'foundation') return -20;
    let score = from.zone === 'waste' ? 35 : 0;
    if (from.zone === 'tableau') {
      if (from.at === state.tableau[from.index].faceUp && from.at > 0) score += 100;
      if (to.zone === 'tableau' && from.at === 0 && !state.tableau[to.index].cards.length) return -30;
    }
    if (to.zone === 'foundation') {
      const card = sourceCards(state, from)[0];
      const r = rank(card);
      const safe = r <= 2 || state.foundations.every((p, s) => s === suit(card) || p.length >= r - (s % 2 === suit(card) % 2 ? 2 : 1));
      score += safe ? 70 : 8;
    }
    return score;
  }

  function hint(state) {
    const moves = legalMoves(state).map(action => ({ action, score: usefulScore(state, action) })).sort((a, b) => b.score - a.score);
    if (moves.length && moves[0].score >= 0) return moves[0].action;
    if (state.status === 'playing' && (state.stock.length || state.waste.length)) return { type: 'draw' };
    return moves.length ? moves[0].action : null;
  }

  function createSession(seed = 1, draw = 1) { return { version: VERSION, present: create(seed, draw), history: [] }; }
  function act(session, action) {
    const present = apply(session.present, action);
    if (!present) return null;
    return { version: VERSION, present, history: [...session.history, session.present].slice(-HISTORY_LIMIT) };
  }
  function undo(session) {
    if (!session.history.length) return null;
    return { version: VERSION, present: clone(session.history[session.history.length - 1]), history: session.history.slice(0, -1) };
  }
  function restart(session) { return createSession(session.present.seed, session.present.draw); }
  function serialize(session) { return JSON.stringify(session); }
  function restore(data) {
    try {
      if (typeof data === 'string' && data.length > 2000000) return null;
      const input = typeof data === 'string' ? JSON.parse(data) : data;
      if (!input || input.version !== VERSION || !validate(input.present) || !Array.isArray(input.history) || input.history.length > HISTORY_LIMIT) return null;
      let moves = -1;
      for (const state of input.history) {
        if (!validate(state) || state.status !== 'playing' || state.seed !== input.present.seed || state.draw !== input.present.draw || state.moves <= moves || state.moves >= input.present.moves) return null;
        moves = state.moves;
      }
      return { version: VERSION, present: clone(input.present), history: input.history.map(clone) };
    } catch { return null; }
  }
  // In this side puzzle each suit starts at ten. Only a pile's top card can leave.
  const finishes = [1114,481,704,789,3353,1685,1465,14651,818,3158,1001,14826,6502,2468,3268,35335,12470,7950,1875,37522,35329,36572,33887,39879];
  function finishDeal(i) {
    const deck=shuffle(finishes[i]).filter(c=>rank(c)>10);
    return { piles:Array.from({length:4},(_,j)=>deck.slice(3*j,3*j+3)), tray:null, ends:[10,10,10,10] };
  }
  function finishMove(s,col) {
    const card=s.piles[col]?.at(-1);
    if(card==null)return null;
    const home=c=>rank(c)===s.ends[suit(c)]+1;
    if(!home(card) && s.tray!=null)return null;
    const n={piles:s.piles.map(a=>a.slice()),tray:s.tray,ends:s.ends.slice()};
    n.piles[col].pop();
    if(!home(card))n.tray=card;
    else{
      n.ends[suit(card)]++;
      if(n.tray!=null && rank(n.tray)===n.ends[suit(n.tray)]+1){
        n.ends[suit(n.tray)]++;
        n.tray=null;
      }
    }
    return n;
  }
  return Object.freeze({ finishes, finishDeal, finishMove, VERSION, HISTORY_LIMIT, SUITS, rank, suit, red, random, shuffle, create, clone, validate, isWon,
    sourceCards, canMove, apply, canCollect, legalMoves, hint, createSession, act, undo, restart, serialize, restore });
});
