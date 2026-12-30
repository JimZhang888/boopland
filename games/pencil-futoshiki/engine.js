(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Futoshiki = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const VERSION = 1;
  const HISTORY_LIMIT = 160;
  const bit = n => 1 << (n - 1);
  const popcount = mask => { let n = 0; for (; mask; mask &= mask - 1) n++; return n; };
  const numbers = (mask, n) => Array.from({ length: n }, (_, i) => i + 1).filter(v => mask & bit(v));
  const integer = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;

  function validPuzzle(p) {
    if (!p || typeof p.id !== 'string' || !integer(p.size, 4, 6)) return false;
    const n = p.size, len = n * n;
    if (!Array.isArray(p.givens) || p.givens.length !== len || !p.givens.every(v => integer(v, 0, n))) return false;
    if (!Array.isArray(p.inequalities)) return false;
    const seen = new Set();
    return p.inequalities.every(e => {
      if (!e || !integer(e.a, 0, len - 1) || !integer(e.b, 0, len - 1) || !['<', '>'].includes(e.op)) return false;
      const adjacent = (e.b === e.a + 1 && Math.floor(e.a / n) === Math.floor(e.b / n)) || e.b === e.a + n;
      const key = `${e.a}:${e.b}`;
      if (!adjacent || seen.has(key)) return false;
      seen.add(key); return true;
    });
  }

  function conflicts(p, values) {
    if (!validPuzzle(p) || !Array.isArray(values) || values.length !== p.size * p.size) return [{ type: 'invalid', cells: [] }];
    const n = p.size, result = [];
    for (let i = 0; i < values.length; i++) {
      if (!integer(values[i], 0, n)) result.push({ type: 'invalid', cells: [i] });
      if (p.givens[i] && values[i] !== p.givens[i]) result.push({ type: 'given', cells: [i] });
    }
    for (let axis = 0; axis < 2; axis++) for (let group = 0; group < n; group++) {
      const groups = new Map();
      for (let k = 0; k < n; k++) {
        const i = axis ? k * n + group : group * n + k, v = values[i];
        if (v) groups.set(v, [...(groups.get(v) || []), i]);
      }
      for (const cells of groups.values()) if (cells.length > 1) result.push({ type: axis ? 'column' : 'row', cells });
    }
    for (const e of p.inequalities) {
      const a = values[e.a], b = values[e.b];
      if (a && b && (e.op === '<' ? a >= b : a <= b)) result.push({ type: 'inequality', cells: [e.a, e.b] });
    }
    return result;
  }

  // Arc consistency plus row/column hidden singles. No DOM, storage, clock or randomness.
  function domains(p, values) {
    if (conflicts(p, values).length) return null;
    const n = p.size, full = (1 << n) - 1;
    const d = values.map(v => v ? bit(v) : full);
    const units = [];
    for (let r = 0; r < n; r++) {
      units.push(Array.from({ length: n }, (_, c) => r * n + c));
      units.push(Array.from({ length: n }, (_, c) => c * n + r));
    }
    let changed = true;
    while (changed) {
      changed = false;
      for (const unit of units) {
        let singles = 0;
        for (const i of unit) if (popcount(d[i]) === 1) {
          if (singles & d[i]) return null;
          singles |= d[i];
        }
        for (const i of unit) if (popcount(d[i]) > 1) {
          const next = d[i] & ~singles;
          if (!next) return null;
          if (next !== d[i]) { d[i] = next; changed = true; }
        }
        for (let v = 1; v <= n; v++) {
          const possible = unit.filter(i => d[i] & bit(v));
          if (!possible.length) return null;
          if (possible.length === 1 && d[possible[0]] !== bit(v)) { d[possible[0]] = bit(v); changed = true; }
        }
      }
      for (const e of p.inequalities) {
        const left = numbers(d[e.a], n), right = numbers(d[e.b], n);
        let a = 0, b = 0;
        for (const x of left) for (const y of right) if (e.op === '<' ? x < y : x > y) { a |= bit(x); b |= bit(y); }
        if (!a || !b) return null;
        if (a !== d[e.a] || b !== d[e.b]) { d[e.a] = a; d[e.b] = b; changed = true; }
      }
    }
    return d;
  }

  function solve(p, values = p.givens, limit = 2) {
    if (!validPuzzle(p) || !integer(limit, 1, 1000)) return [];
    const found = [], n = p.size;
    function search(board) {
      if (found.length >= limit) return;
      const d = domains(p, board);
      if (!d) return;
      let choice = -1, smallest = n + 1;
      for (let i = 0; i < d.length; i++) {
        const count = popcount(d[i]);
        if (count > 1 && count < smallest) { choice = i; smallest = count; }
      }
      const next = d.map(mask => popcount(mask) === 1 ? numbers(mask, n)[0] : 0);
      if (choice === -1) {
        if (!conflicts(p, next).length) found.push(next);
        return;
      }
      for (const value of numbers(d[choice], n)) { const branch = next.slice(); branch[choice] = value; search(branch); if (found.length >= limit) return; }
    }
    search(values.slice());
    return found;
  }

  // Local pencil candidates intentionally do not expose the solved board.
  function candidates(p, values, index) {
    if (!integer(index, 0, p.size * p.size - 1) || p.givens[index] || values[index]) return [];
    const n = p.size, row = Math.floor(index / n), col = index % n;
    return Array.from({ length: n }, (_, i) => i + 1).filter(v => {
      for (let k = 0; k < n; k++) if (values[row * n + k] === v || values[k * n + col] === v) return false;
      return p.inequalities.every(e => {
        if (e.a !== index && e.b !== index) return true;
        const a = e.a === index ? v : values[e.a], b = e.b === index ? v : values[e.b];
        if (a && b) return e.op === '<' ? a < b : a > b;
        // An empty neighbor must still have a value in the 1…n range.
        if (a) return e.op === '<' ? a < n : a > 1;
        return e.op === '<' ? b > 1 : b < n;
      });
    });
  }

  function isComplete(p, values) { return values.length === p.size * p.size && values.every(v => integer(v, 1, p.size)) && conflicts(p, values).length === 0; }
  function createState(p) {
    if (!validPuzzle(p) || conflicts(p, p.givens).length) throw new Error('Invalid puzzle');
    return { version: VERSION, puzzleId: p.id, values: p.givens.slice(), notes: p.givens.map(() => 0), history: [], hints: 0, elapsedMs: 0 };
  }
  function snapshot(s) { return { values: s.values.slice(), notes: s.notes.slice() }; }
  function commit(s, values, notes, extra = {}) {
    if (values.every((v, i) => v === s.values[i]) && notes.every((v, i) => v === s.notes[i])) return s;
    return { ...s, ...extra, values, notes, history: [...s.history, snapshot(s)].slice(-HISTORY_LIMIT) };
  }
  function enter(p, s, index, value, note = false) {
    if (!integer(index, 0, p.size * p.size - 1) || !integer(value, 0, p.size) || p.givens[index]) return s;
    const values = s.values.slice(), notes = s.notes.slice();
    if (note && value) {
      if (values[index]) return s;
      notes[index] ^= bit(value);
    } else { values[index] = value; notes[index] = 0; }
    return commit(s, values, notes);
  }
  // Share the clock, undo history and hint count. Only the working cells
  // and pencil marks differ between the two hypotheses.
  function fork(p,s,action='open') {
    if (isComplete(p,s.values)) return s;
    if (!s.alternate) return action==='open' ? {...s,alternate:{...snapshot(s),side:'A'}} : s;
    if (action==='keep') { const copy={...s};delete copy.alternate;return copy; }
    if (action!=='swap') return s;
    const branch=s.alternate;
    return {...commit(s,branch.values.slice(),branch.notes.slice()),
      alternate:{...snapshot(s),side:branch.side==='A'?'B':'A'}};
  }
  function fillNotes(p, s) {
    const notes = s.values.map((v, i) => v ? 0 : candidates(p, s.values, i).reduce((mask, x) => mask | bit(x), 0));
    return commit(s, s.values.slice(), notes);
  }
  function undo(p, s) {
    if (!s.history.length) return s;
    const previous = s.history[s.history.length - 1];
    return { ...s, values: previous.values.slice(), notes: previous.notes.slice(), history: s.history.slice(0, -1) };
  }
  // A path is stored in increasing order, including vertical turns. A distant
  // filled square can tighten a bound even if its immediate neighbour is empty.
  function explain(p, values, index) {
    const n = p.size, b = values.slice();
    b[index] = 0;
    const all = numbers((1 << n) - 1,n);
    const row = all.filter(v => !b.slice(index-index%n,index-index%n+n).includes(v));
    const col = row.filter(v => !b.some((x,i) => x === v && i%n === index%n));
    const near = candidates(p,b,index);
    const edges = p.inequalities.map(e => e.op === '<' ? [e.a,e.b] : [e.b,e.a]);
    function reach(i, dir, path) {
      let best = {bound:b[i] || (dir ? n : 1), path};
      for (const edge of edges) {
        const next = edge[dir];
        if (edge[1-dir] !== i || path.includes(next)) continue;
        const item = reach(next,dir,[...path,next]);
        const bound = item.bound + (dir ? -1 : 1);
        if ((dir ? bound < best.bound : bound > best.bound) ||
            (bound === best.bound && item.path.length > best.path.length)) best = {bound,path:item.path};
      }
      return best;
    }
    const low = reach(index,0,[index]), high = reach(index,1,[index]);
    const chain = [...low.path.reverse(),...high.path.slice(1)];
    const left = near.filter(x => x >= low.bound && x <= high.bound);
    return {index, all, row, col, near, chain, min:low.bound, max:high.bound, left};
  }

  const solutions = new WeakMap();
  function answer(p) {
    if (!solutions.has(p)) solutions.set(p,solve(p,p.givens,1)[0]);
    return solutions.get(p);
  }
  function suggest(p, s, preferred = -1) {
    const solution = answer(p), b = s.values, n = p.size;
    if (!solution || isComplete(p,b)) return null;
    const wrong = b.findIndex((v,i) => v && v !== solution[i]);
    if (wrong >= 0) {
      const i = b[preferred] && b[preferred] !== solution[preferred] ? preferred : wrong;
      const issue = conflicts(p,b).find(c => c.cells.includes(i));
      return {kind:'repair',index:i,value:solution[i],focus:issue?.cells || [i],cause:issue?.type || 'deadend'};
    }
    const info = b.map((v,i) => v ? null : explain(p,b,i));
    const pool = info.filter(Boolean).sort((a,b) => (b.index === preferred) - (a.index === preferred));
    const pack = (step,kind,focus=[]) => ({...step,kind,focus,index:step.index,value:solution[step.index]});
    const only = pool.find(x => x.left.length === 1);
    if (only) return pack(only,only.near.length === 1 ? 'single' : 'chain',only.chain);
    for (const x of pool) for (const axis of ['row','column']) {
      const i=x.index, line = Array.from({length:n},(_,k) => axis === 'row' ? i-i%n+k : i%n+n*k);
      for (const v of x.left) if (line.every(j => j === i || !info[j]?.left.includes(v))) return pack(x,'only'+axis,line);
    }
    // Puzzle uniqueness is checked offline. All other surviving candidates
    // here fail a full search. Prefer a binary fork with a short contradiction.
    pool.sort((x,y) => x.left.length-y.left.length);
    return pack(pool[0],'branch',pool[0].chain);
  }
  function hint(p,s,preferred=-1) {
    const step = suggest(p,s,preferred);
    if (!step) return { state:s,kind:'none',index:-1,value:0 };
    const {index,value,kind}=step;
    const next=enter(p,s,index,value);
    return {state:{...next,hints:Math.min(1000000,s.hints+1)},kind,index,value};
  }
  // Follow forced singles from an assumed number. If propagation stalls, show
  // the smallest remaining fork and verify every branch before ruling it out.
  function refute(p,values,index,value) {
    const b=values.slice(), path=[[index,value]];
    b[index]=value;
    while(b.includes(0)){
      const options=b.flatMap((x,i)=>x?[]:[explain(p,b,i)]).sort((x,y)=>x.left.length-y.left.length);
      const first=options[0];
      if(first.left.length!==1) {
        const impossible=first.left.every(v=>{
          const branch=b.slice();
          branch[first.index]=v;
          return !solve(p,branch,1).length;
        });
        return impossible ? {path,index:first.index,options:first.left} : null;
      }
      b[first.index]=first.left[0];
      path.push([first.index,first.left[0]]);
    }
    return null;
  }
  function writeNotes(p,s,index,list) {
    if (!integer(index,0,s.values.length-1) || s.values[index]) return s;
    const notes=s.notes.slice();
    notes[index]=list.reduce((m,x)=>m|bit(x),0);
    return commit(s,s.values.slice(),notes);
  }
  function rewind(p,s,frame) {
    const checked=restore(p,{...s,values:frame.values,notes:frame.notes,history:[]});
    return checked ? commit(s,checked.values,checked.notes) : s;
  }

  // Day is a local calendar ordinal (UTC arithmetic avoids DST drift).
  function daily(deck,day) {
    const source=deck[(day % deck.length + deck.length)%deck.length], n=source.size;
    const variant=Math.floor(day/deck.length)&15;
    function map(i) {
      let r=Math.floor(i/n), c=i%n;
      if (variant&1) [r,c]=[c,r];
      return (variant&2 ? n-1-r : r)*n + (variant&4 ? n-1-c : c);
    }
    const givens=[];
    source.givens.forEach((x,i)=>{ givens[map(i)]=x && variant&8 ? n+1-x : x; });
    const inequalities=source.inequalities.map(e=>{
      const a=map(e.a), b=map(e.b);
      let less=e.op==='<';
      if(a>b) less=!less;
      if(variant&8) less=!less;
      return {a:Math.min(a,b),b:Math.max(a,b),op:less?'<':'>'};
    });
    return {id:'day-'+day,day,size:n,givens,inequalities};
  }

  function check(p, s) {
    const issues = conflicts(p, s.values);
    if (issues.length) return { status: 'conflict', issues };
    if (isComplete(p, s.values)) return { status: 'complete', issues: [] };
    return { status: solve(p, s.values, 1).length ? 'incomplete' : 'deadend', issues: [] };
  }
  function serialize(s) { return JSON.stringify(s); }
  function restore(p, raw) {
    try {
      const s = typeof raw === 'string' ? JSON.parse(raw) : raw, n = p.size, len = n * n, full = (1 << n) - 1;
      const validFrame = f => f && Array.isArray(f.values) && f.values.length === len && f.values.every((v, i) => integer(v, 0, n) && (!p.givens[i] || v === p.givens[i])) && Array.isArray(f.notes) && f.notes.length === len && f.notes.every((v, i) => integer(v, 0, full) && (!f.values[i] || v === 0));
      if (!s || s.version !== VERSION || s.puzzleId !== p.id || !validFrame(s) || !Array.isArray(s.history) || s.history.length > HISTORY_LIMIT || !s.history.every(validFrame) || !integer(s.hints, 0, 1000000) || !Number.isFinite(s.elapsedMs) || s.elapsedMs < 0 || s.elapsedMs > 31536000000) return null;
      const alternate=validFrame(s.alternate) && !isComplete(p,s.alternate.values) && ['A','B'].includes(s.alternate.side)
        ? {alternate:{...snapshot(s.alternate), side:s.alternate.side}} : {};
      return { version: VERSION, puzzleId: p.id, ...alternate, ...snapshot(s), history: s.history.map(snapshot), hints: s.hints, elapsedMs: s.elapsedMs };
    } catch { return null; }
  }
  return Object.freeze({ VERSION, HISTORY_LIMIT, bit, numbers, domains, explain, suggest, refute, writeNotes, rewind, daily, validPuzzle, conflicts, candidates, solve, isComplete, createState, enter, fork, fillNotes, undo, hint, check, serialize, restore });
});
