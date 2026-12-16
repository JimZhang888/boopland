/* The same rules drive the pocket guide, deal compiler and verification. */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./engine'));
  else root.PaperGuide = factory(root.Klondike);
})(globalThis, function (E) {
  'use strict';
  const draw = {type:'draw'};
  const T = (index, at) => ({zone:'tableau', index, at});
  const F = index => ({zone:'foundation', index});
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  const key = s => [s.stock, s.waste, s.foundations.map(p => p.length),
    ...s.tableau.map(p => p.faceUp + ':' + p.cards)].join('|');
  const hidden = s => s.tableau.reduce((n,p) => n+p.faceUp, 0);

  // A letter records the moving card. 0..6 are columns and 7 is its own home.
  function encode(s, a) {
    if (a.type === 'draw') return '.';
    return alphabet[E.sourceCards(s,a.from)[0]] + (a.to.zone === 'foundation' ? 7 : a.to.index);
  }
  function verify(seed, mode, proof) {
    let s = E.create(seed,mode);
    const route = new Map();
    for (const token of proof.match(/\.|[A-Za-z][0-7]/g) || []) {
      const a = token === '.' ? draw : E.legalMoves(s).find(m => encode(s,m) === token);
      if (!a) throw Error('Illegal certificate ' + seed);
      route.set(key(s),a);
      s = E.apply(s,a);
      if (!s || !E.validate(s)) throw Error('Invalid position ' + seed);
    }
    if (!/^(?:\.|[A-Za-z][0-7])+$/.test(proof) || !E.isWon(s) || route.size !== s.moves) throw Error('Incomplete certificate ' + seed);
    return route;
  }

  // Empty-column permutations have no strategic effect. A split is useful
  // when it frees a card for home or creates a landing place for a new card.
  function reason(s, a) {
    if (a.type === 'draw') return s.stock.length ? 'turn' : 'cycle';
    const {from:f,to} = a;
    if (f.zone === 'foundation') return 'borrow';
    if (f.zone === 'tableau' && f.at && f.at === s.tableau[f.index].faceUp) return 'reveal';
    if (to.zone === 'foundation') return 'home';
    if (f.zone === 'waste') return s.draw === 3 ? 'shift' : 'uncover';
    return f.at === 0 ? 'space' : 'split';
  }
  function choices(s) {
    const moves = [];
    function source(from,card,single) {
      const home = single && s.foundations[E.suit(card)].length+1 === E.rank(card);
      const pile = from.zone === 'tableau' && s.tableau[from.index];
      const uncover = pile && from.at === pile.faceUp && from.at > 0;
      const waste = from.zone === 'waste';
      if (home && from.zone !== 'foundation') moves.push({type:'move',from,to:F(E.suit(card)),score: (E.rank(card)<=2?180:62)+(uncover?90:0)+(waste?22:0)});
      let gap = false;
      for (let i=0;i<7;i++) {
        const target = s.tableau[i].cards.at(-1);
        if (target == null) {
          if (E.rank(card)!==13 || gap || from.at===0) continue;
          gap = true;
        } else if (E.rank(target)!==E.rank(card)+1 || E.red(target)===E.red(card)) continue;
        if (pile && from.index===i) continue;
        let score = 0;
        if (uncover) score = 120 + pile.faceUp;
        else if (waste) score = 60;
        else if (pile && from.at===0) score = 48;
        else if (pile) {
          const freed = pile.cards[from.at-1];
          if (s.foundations[E.suit(freed)].length+1===E.rank(freed)) score = 52;
        } else score = -8;
        moves.push({type:'move',from,to:T(i),score});
      }
    }
    if (s.waste.length) source({zone:'waste'},s.waste.at(-1),true);
    s.tableau.forEach((p,i) => {
      for(let j=p.faceUp;j<p.cards.length;j++) source(T(i,j),p.cards[j],j===p.cards.length-1);
    });
    s.foundations.forEach((p,i) => { if(p.length) source(F(i),p.at(-1),true); });
    if (s.stock.length || s.waste.length) moves.push({...draw,score:14});
    return moves.sort((a,b) => b.score-a.score);
  }

  // Bounded depth-first search. A miss is never a proof of impossibility.
  function solve(start, budget, goal, maxDepth=200, simple=false) {
    let left=budget;
    const seen=new Set(), path=[];
    function visit(s) {
      const id=key(s);
      if (E.isWon(s) || goal?.has(id)) return true;
      if (seen.has(id) || path.length>=maxDepth || --left<0) return false;
      seen.add(id);
      for (const a of choices(s)) {
        if (simple && a.score<=0 || left<0) break;
        path.push([id,a]);
        if (visit(E.apply(s,a))) return true;
        path.pop();
      }
      return false;
    }
    return visit(start) ? new Map(path) : null;
  }

  // After recycling, a partially depleted three-card packet can change
  // alignment. Check the remainder AND a fresh pass, including a short packet.
  function inspect(s, history=[]) {
    if (s.status!=='playing') return {};
    const seen = new Set(history.slice(-80).map(key));
    let repeat, later, p=s;
    for(let i=0; i<=2*(s.stock.length+s.waste.length)+2; i++) {
      for(const a of choices(p)) {
        if (a.type==='draw' || i && a.from.zone!=='waste') continue;
        const next = E.apply(p,a);
        if (seen.has(key(next))) { repeat ||= i ? draw : a; continue; }
        if (i) return {action:draw, turns:i};
        if (a.score>0) return {action:a};
        later ||= a;
      }
      if (p.passes > s.passes && !p.stock.length || !p.stock.length && !p.waste.length) break;
      p=E.apply(p,draw);
    }
    return later ? {action:later} : repeat ? {action:repeat,loop:true} : {stuck:true};
  }

  // Sweep only safe tableau tops. Do not change waste packet alignment.
  // If no backs remain, simulate a full finish; offer it only on proof.
  function sweep(s) {
    if(s.status!=='playing') return [];
    const open = !hidden(s);
    let p=s, idle=0;
    const result=[], safe=[];
    while (p.status==='playing') {
      const a=choices(p).find(a=>a.to?.zone==='foundation' && (open || a.from.zone==='tableau' && safeTop(p,a)));
      if(!a && (!open || (!p.stock.length && !p.waste.length) || ++idle>2*(p.stock.length+p.waste.length)+2)) break;
      if(a) idle=0;
      result.push(a||draw);
      p=E.apply(p,a||draw);
    }
    if(E.isWon(p) || !open) return result;
    p=s;
    for (;;) {
      const a=choices(p).find(a=>a.to?.zone==='foundation' && a.from.zone==='tableau' && safeTop(p,a));
      if(!a) return safe;
      safe.push(a); p=E.apply(p,a);
    }
  }
  function safeTop(s,a) {
    const c=E.sourceCards(s,a.from)[0];
    return E.rank(c)<=2 || s.foundations.every((p,i)=>i%2===E.suit(c)%2 || p.length>=E.rank(c)-1);
  }
  function day(date = new Date()) {
    return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
  }
  function dailyIndex(stamp, length) {
    const n=Date.parse(stamp+'T00:00:00Z')/86400000;
    return (n%length+length)%length;
  }
  return {day,dailyIndex,key,hidden,encode,verify,choices,reason,solve,inspect,sweep};
});
