// Public-information coach and computer players. No deal seed or opponents' hands.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./engine.js'));
  else root.HeartsStrategy = factory(root.HeartsEngine);
})(globalThis, E => {
  'use strict';
  const { rank, suit, points } = E;
  const best = (cards, value) => cards.reduce((a, b) => value(b) > value(a) ? b : a);
  const inSuit = (hand, s) => hand.filter(c => suit(c) === s);
  function readTable(completed, trick = []) {
    const voids = [[], [], [], []], seen = new Set();
    for (const plays of [...completed.map(row => row.plays), trick]) {
      for (const {card, player} of plays) {
        seen.add(card);
        const led = suit(plays[0].card);
        if (suit(card) !== led && !voids[player].includes(led)) voids[player].push(led);
      }
    }
    const live = E.SUITS.map(s => Array.from({length:13}, (_, i) => s + (i + 2)).filter(c => !seen.has(c)));
    return {voids, seen, live};
  }
  function passInfo(hand, chosen) {
    const left = hand.filter(c => !chosen.includes(c));
    const empty = E.SUITS.filter(s => !inSuit(left, s).length);
    const guards = left.filter(c => suit(c) === 'S' && rank(c) < 12).length;
    const high = left.filter(c => rank(c) >= 13).length;
    const danger = left.some(c => suit(c) === 'S' && rank(c) >= 12);
    return {guards, empty, high, danger};
  }
  // Evaluate triples together, including the cost of an isolated high card.
  function planPass(hand, moon = false) {
    const counts = E.SUITS.map(s => inSuit(hand, s).length);
    const weight = card => {
      const r = rank(card), s = suit(card);
      if (moon) return 15 - r + (s === 'H' && r < 10 ? 3 : 0) - (card === 'S12' ? 5 : 0);
      if (s === 'S') return r >= 12 ? (card === 'S12' ? 28 : 21) : -4;
      if (s === 'H') return r > 9 ? r + 4 : r - 5;
      return r - (r <= 5 ? 6 : 0);
    };
    const values = hand.map(weight), indices = hand.map(c => E.SUITS.indexOf(suit(c)));
    let choice, score = -Infinity;
    for (let a = 0; a < hand.length - 2; a++) {
      for (let b = a + 1; b < hand.length - 1; b++) {
        for (let c = b + 1; c < hand.length; c++) {
          const left = counts.slice();
          left[indices[a]]--; left[indices[b]]--; left[indices[c]]--;
          let val = values[a] + values[b] + values[c];
          for (const s of [0, 1]) {
            if (counts[s] && !left[s]) val += moon ? 3 : 16;
            else if (left[s] === 1) val += 1;
          }
          if (val > score) { score = val; choice = [hand[a], hand[b], hand[c]]; }
        }
      }
    }
    return choice;
  }
  function botPass(hand, level) {
    if (level === 0) return hand.slice().sort((a,b) => rank(b) - rank(a)).slice(0,3);
    if (level === 1) return E.choosePass(hand);
    const moon = hand.includes('H14') && hand.filter(c => rank(c) >= 12).length >= 6;
    return planPass(hand, moon);
  }
  function advise(state, player, moon) {
    const hand = state.hands[player], cards = E.legalCards(state, player);
    if (cards.length === 1) return {card:cards[0], why:'forced'};
    const {trick, completed, roundPoints} = state;
    const {seen, live, voids} = readTable(completed, trick);
    const higher = card => live[E.SUITS.indexOf(suit(card))].filter(c => !hand.includes(c) && rank(c) > rank(card)).length;
    const safeLead = card => higher(card) > 0;
    const top = cards.filter(c => !safeLead(c));
    const penalty = trick.reduce((n, p) => n + points(p.card), 0);
    const queen = !seen.has('S12') && !hand.includes('S12');
    const threat = roundPoints.findIndex((n,p) => p !== player && n >= 13 && n < 26 && roundPoints.every(k => !k || k === n) && roundPoints.filter(Boolean).length === 1);
    const low = list => best(list, c => -rank(c));
    const high = list => best(list, rank);
    const risk = c => points(c)*20 + rank(c) + (queen && suit(c)==='S' && rank(c)>12 ? 28 : 0);
    if (!trick.length) {
      if (moon) {
        const winning = top.length ? top : cards;
        return {card:best(winning, c => rank(c) + (suit(c)==='H' ? 8 : 0)), why:'holdLead'};
      }
      const spades = cards.filter(c => suit(c)==='S' && rank(c)<12);
      if (queen && spades.length && threat < 0) return {card:low(spades), why:'drawQueen'};
      const value = c => {
        const s = suit(c);
        const length = inSuit(hand, s).length;
        const danger = voids.filter((v,i) => i !== player && v.includes(s)).length;
        return (safeLead(c) ? 18 : 0) - rank(c) + (length === 1 ? 4 : 0)
          - danger*2 - points(c)*2 - (s==='S' && !seen.has('S12') ? 9 : 0);
      };
      return {card:best(cards, value), why:'lowLead'};
    }
    const led = suit(trick[0].card), winner = E.trickWinner(trick);
    const highest = rank(trick.find(p => p.player === winner).card);
    const follow = suit(cards[0]) === led;
    if (!follow) {
      const safe = cards.filter(c => !points(c));
      if (moon) return {card:low(safe.length ? safe : cards), why:'keepHigh'};
      if (winner === threat && safe.length) return {card:high(safe), why:'noFeed'};
      return {card:best(cards, risk), why:'shed'};
    }
    const above = cards.filter(c => rank(c) > highest), below = cards.filter(c => rank(c) < highest);
    if (moon) {
      if (above.length && (penalty || led === 'H' || top.some(c => above.includes(c)))) {
        return {card:trick.length === 3 ? low(above) : high(above), why:'holdLead'};
      }
      return {card:low(cards), why:'keepHigh'};
    }
    if (threat === winner && penalty > 0 && above.length) return {card:high(above), why:'block'};
    if (below.includes('S12')) return {card:'S12', why:'under'};
    const free = cards.filter(c => !points(c));
    if ((!completed.length || (trick.length === 3 && !penalty)) && free.length)
      return {card:high(free), why:'freeHigh'};
    if (below.length) return {card:high(below), why:'under'};
    return {card:low(free.length ? free : cards), why:'lowest'};
  }
  function bot(state, level) {
    const p = state.turn;
    if (level === 0) return best(E.legalCards(state), c => -rank(c));
    if (level === 1) return E.choosePlay(state);
    const hand = state.hands[p], taken = state.roundPoints[p];
    const control = hand.filter(c => rank(c) >= 12).length;
    const moon = state.roundPoints.every((n,i) => i===p || !n) &&
      (taken >= 18 || taken >= 13 && control*2 >= hand.length ||
       hand.includes('H14') && control >= 5 && hand.includes('S12'));
    return advise(state, p, moon).card;
  }
  function action(state, cards, level) {
    return {type:'pass', cards, others:state.hands.slice(1).map(hand => botPass(hand, level))};
  }
  return Object.freeze({readTable, passInfo, planPass, botPass, advise, bot, action});
});
