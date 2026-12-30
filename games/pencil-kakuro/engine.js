/* Pure Kakuro rules and state. No DOM, storage, clock, or network dependencies. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PencilKakuro = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const ALL = 511;
  const bit = digit => 1 << (digit - 1);
  const digits = mask => Array.from({ length: 9 }, (_, i) => i + 1).filter(d => mask & bit(d));
  const combinationsCache = new Map();

  function combinations(count, sum, used = 0) {
    const key = count + ':' + sum;
    if (!combinationsCache.has(key)) {
      const found = [];
      function visit(start, left, remaining, mask) {
        if (!left) { if (!remaining) found.push(mask); return; }
        if (remaining < left * (2 * start + left - 1) / 2 || remaining > left * (19 - left) / 2) return;
        for (let d = start; d <= 10 - left; d++) visit(d + 1, left - 1, remaining - d, mask | bit(d));
      }
      if (count >= 0 && count <= 9) visit(1, count, sum, 0);
      combinationsCache.set(key, found);
    }
    return combinationsCache.get(key).filter(mask => !(mask & used));
  }

  function topology(layout) {
    if (!Array.isArray(layout) || layout.length < 3 || layout.length > 10) throw new Error('Invalid layout');
    const height = layout.length, width = layout[0].length;
    if (width < 3 || width > 10 || layout.some(row => row.length !== width || /[^#.1-9]/.test(row))) throw new Error('Invalid rows');
    if (/[^#]/.test(layout[0]) || layout.some(row => row[0] !== '#')) throw new Error('Clues need a top and left border');
    const white = [], memberships = Array.from({ length: width * height }, () => []);
    const clues = Array.from({ length: width * height }, () => ({})), runs = [];
    const isWhite = i => i >= 0 && i < width * height && layout[Math.floor(i / width)][i % width] !== '#';
    for (let i = 0; i < width * height; i++) if (isWhite(i)) white.push(i);
    for (const i of white) for (const [direction, step] of [['across', 1], ['down', width]]) {
      if (isWhite(i - step)) continue;
      const cells = [];
      for (let j = i; isWhite(j) && (direction === 'down' || Math.floor(j / width) === Math.floor(i / width)); j += step) cells.push(j);
      if (cells.length < 2 || cells.length > 9) throw new Error('Each run needs 2–9 cells');
      const id = runs.length;
      runs.push({ id, direction, cells, clue: i - step, sum: 0 });
      clues[i - step][direction] = id;
      cells.forEach(cell => memberships[cell].push(id));
    }
    if (!white.length || white.some(i => memberships[i].length !== 2)) throw new Error('Every white cell needs two runs');
    return { width, height, white, memberships, clues, runs };
  }

  function buildPuzzle(record) {
    const p = { ...topology(record.layout), id: record.id, difficulty: record.difficulty };
    p.solution = record.layout.join('').split('').map(c => c === '#' ? 0 : Number(c));
    if (p.white.some(i => !Number.isInteger(p.solution[i]) || p.solution[i] < 1 || p.solution[i] > 9)) throw new Error('A source solution is required');
    p.runs.forEach(run => {
      const vals = run.cells.map(i => p.solution[i]);
      if (new Set(vals).size !== vals.length) throw new Error('Repeated source digit');
      run.sum = vals.reduce((sum, d) => sum + d, 0);
    });
    return p;
  }

  function validValues(p, values) {
    return Array.isArray(values) && values.length === p.width * p.height && values.every((d, i) =>
      Number.isInteger(d) && d >= 0 && d <= 9 && (p.memberships[i].length === 2 || d === 0));
  }

  function runInfo(run, values) {
    let sum = 0, used = 0, repeated = false;
    const empty = [];
    for (const i of run.cells) {
      const d = values[i];
      if (!d) { empty.push(i); continue; }
      if (!Number.isInteger(d) || d < 1 || d > 9 || (used & bit(d))) repeated = true;
      used |= bit(d); sum += d;
    }
    const combos = repeated ? [] : combinations(empty.length, run.sum - sum, used);
    let mask = 0;
    combos.forEach(m => { mask |= m; });
    return { sum, remaining: run.sum - sum, empty, repeated, possible: combos.length > 0, mask, combos };
  }

  function candidates(p, values, cell) {
    if (!p.white.includes(cell) || values[cell] || !validValues(p, values)) return [];
    return digits(p.memberships[cell].reduce((mask, id) => mask & runInfo(p.runs[id], values).mask, ALL));
  }

  function conflicts(p, values) {
    if (!validValues(p, values)) return { cells: [...p.white], runs: p.runs.map(r => r.id), invalid: true };
    const badRuns = p.runs.filter(run => !runInfo(run, values).possible).map(run => run.id);
    const cells = new Set(badRuns.flatMap(id => p.runs[id].cells));
    // Two individually feasible runs can still disagree at their intersection.
    for (const cell of p.white) if (!values[cell] && !candidates(p, values, cell).length) cells.add(cell);
    return { cells: [...cells], runs: badRuns, invalid: false };
  }

  function isComplete(p, values) {
    return validValues(p, values) && p.white.every(i => values[i] > 0) && p.runs.every(run => {
      const numbers = run.cells.map(i => values[i]);
      return new Set(numbers).size === numbers.length && numbers.reduce((a, b) => a + b, 0) === run.sum;
    });
  }

  // Search uses run sum combinations + cell MRV. It does not read p.solution.
  function solve(p, input, limit = 2, maxNodes = 250000) {
    const initial = input || Array(p.width * p.height).fill(0);
    if (!validValues(p, initial) || !Number.isInteger(limit) || limit < 1) return { solutions: [], nodes: 0, exhausted: false };
    let nodes = 0, exhausted = false;
    const solutions = [];
    function visit(values) {
      if (solutions.length >= limit || exhausted) return;
      if (++nodes > maxNodes) { exhausted = true; return; }
      const work = values.slice();
      let choice, allowed;
      for (;;) {
        let forced = false;
        choice = -1; allowed = null;
        const info = p.runs.map(run => runInfo(run, work));
        if (info.some(r => !r.possible)) return;
        for (const cell of p.white) if (!work[cell]) {
          const ds = digits(p.memberships[cell].reduce((mask, id) => mask & info[id].mask, ALL));
          if (!ds.length) return;
          if (ds.length === 1) { work[cell] = ds[0]; forced = true; break; }
          if (!allowed || ds.length < allowed.length) { choice = cell; allowed = ds; }
        }
        if (!forced) break;
      }
      if (choice < 0) { if (isComplete(p, work)) solutions.push(work); return; }
      for (const digit of allowed) {
        const next = work.slice(); next[choice] = digit; visit(next);
        if (solutions.length >= limit || exhausted) break;
      }
    }
    visit(initial);
    return { solutions, nodes, exhausted };
  }

  function newGame(p) {
    return { version: 1, puzzleId: p.id, values: Array(p.width * p.height).fill(0), notes: Array(p.width * p.height).fill(0),
      history: [], selected: p.white[0], noteMode: false, elapsed: 0, hintsUsed: 0, status: 'playing' };
  }
  const snapshot = state => ({ selected:state.selected, values: state.values.slice(), notes: state.notes.slice(), hintsUsed: state.hintsUsed });
  function changed(p, state, values, notes, extra = {}) {
    return { ...state, values, notes, history: [...state.history.slice(-199), snapshot(state)], ...extra,
      status: isComplete(p, values) ? 'solved' : 'playing' };
  }
  function setValue(p, state, cell, value) {
    if (state.status !== 'playing' || !p.white.includes(cell) || !Number.isInteger(value) || value < 0 || value > 9) return state;
    if (state.values[cell] === value && (!state.notes[cell] || value)) return state;
    const values = state.values.slice(), notes = state.notes.slice(); values[cell] = value; notes[cell] = 0;
    return changed(p, state, values, notes, { selected: cell });
  }
  function toggleNote(p, state, cell, digit) {
    if (state.status !== 'playing' || !p.white.includes(cell) || state.values[cell] || !Number.isInteger(digit) || digit < 1 || digit > 9) return state;
    const notes = state.notes.slice(); notes[cell] ^= bit(digit);
    return changed(p, state, state.values.slice(), notes, { selected: cell });
  }
  function writeCandidates(p, state, cell) {
    if (state.status !== 'playing' || !p.white.includes(cell) || state.values[cell]) return state;
    const mask = candidates(p, state.values, cell).reduce((m, d) => m | bit(d), 0);
    return writeMask(p,state,cell,mask);
  }
  function writeMask(p,state,cell,mask) {
    if (state.status !== 'playing' || !p.white.includes(cell) || state.values[cell] ||
        !Number.isInteger(mask) || mask<0 || mask>ALL || state.notes[cell] === mask) return state;
    const notes = state.notes.slice(); notes[cell] = mask;
    return changed(p, state, state.values.slice(), notes);
  }
  function placeRun(p,state,id,digits){
    const run=p.runs[id];
    if(state.status!=='playing'||!Number.isInteger(id)||!run||
        !Array.isArray(digits)||digits.length!==run.cells.length)return state;
    const values=state.values.slice(), notes=state.notes.slice();
    const affected=new Set();
    for(const [k,i] of run.cells.entries()){
      const d=digits[k];
      if(!Number.isInteger(d)||d<1||d>9||(values[i]&&values[i]!==d))return state;
      if(!values[i]){
        values[i]=d;notes[i]=0;
        for(const clue of p.memberships[i])affected.add(clue);
      }
    }
    if(!affected.size||[...affected].some(j=>!runInfo(p.runs[j],values).possible))return state;
    return changed(p,state,values,notes);
  }
  function undo(p, state) {
    if (!state.history.length || state.status === 'revealed') return state;
    const prev = state.history[state.history.length - 1];
    return { ...state, ...snapshot(prev), history: state.history.slice(0, -1), status: isComplete(p, prev.values) ? 'solved' : 'playing' };
  }
  function surrender(p, state) {
    if (state.status !== 'playing') return state;
    return { ...state, values: p.solution.slice(), notes: Array(state.notes.length).fill(0), history: [], status: 'revealed' };
  }

  // Match an unordered sum set to actual squares. Only visit each suffix once.
  function support(info, domains, include = 0, exclude = 0) {
    const allowed = info.empty.map(() => 0), sets = [];
    for (const combo of info.combos) {
      if ((combo & include) !== include || combo & exclude) continue;
      const memo = new Map();
      function fits(pos, mask) {
        if (!mask) return true;
        if (memo.has(mask)) return memo.get(mask);
        let ok = false;
        for (let choice = mask & domains[info.empty[pos]]; choice; choice &= choice - 1) {
          const b = choice & -choice;
          if (fits(pos + 1, mask ^ b)) { allowed[pos] |= b; ok = true; }
        }
        memo.set(mask, ok);
        return ok;
      }
      if (fits(0, combo)) sets.push(combo);
    }
    return { allowed, sets };
  }
  function local(p, values) {
    const info = p.runs.map(run => runInfo(run, values));
    const domains = values.map((v,i) => v ? bit(v) : p.memberships[i].reduce((m,id) => m & info[id].mask, ALL));
    return { info, domains };
  }
  // Repeat positional filtering until a digit is forced or a run loses all placements.
  function propagate(p, info, input, stopAtSingle) {
    const domains = input.slice(), trace = [];
    let changed = true;
    while (changed) {
      changed = false;
      for (const run of p.runs) {
        const r = info[run.id];
        const { allowed, sets } = support(r, domains);
        if (!sets.length) return { fail: run.id, trace };
        for (const [j, cell] of r.empty.entries()) {
          const from = domains[cell], to = allowed[j];
          if (from === to) continue;
          trace.push({ id: run.id, cell, from, to, sets, before: r.empty.map(i => domains[i]) });
          changed = true; domains[cell] = to;
          if (stopAtSingle && !(to & (to - 1))) return { cell, trace, domains };
        }
      }
    }
    return { domains, trace };
  }
  function getHint(p, state, selected = state.selected) {
    if (state.status !== 'playing') return null;
    const wrong = p.white.filter(i => state.values[i] && state.values[i] !== p.solution[i]);
    const blanks = p.white.filter(i => !state.values[i]);
    if (!wrong.length && !blanks.length) return null;
    let cell, kind, trace = [], trials = [], value;
    const values = state.values.slice();
    if (wrong.length) {
      cell = wrong.includes(selected) ? selected : wrong[0]; kind = 'correction';
      values[cell] = 0; value = p.solution[cell];
    } else {
      const {info, domains} = local(p, values);
      const order = blanks.sort((a,b) => Number(b === selected) - Number(a === selected));
      cell = order.find(i => !(domains[i] & (domains[i]-1)));
      if (cell !== undefined) { kind = 'single'; value = digits(domains[cell])[0]; }
      else {
        const chain = propagate(p, info, domains, true);
        trace = chain.trace;
        if (chain.cell !== undefined) {
          cell = chain.cell; kind = 'chain'; value = digits(chain.domains[cell])[0];
        } else {
          // Contradiction proof on the smallest remaining domain, without consulting the answer.
          order.sort((a,b) => digits(chain.domains[a]).length - digits(chain.domains[b]).length);
          cell = order[0]; kind = 'trial';
          for (const d of digits(chain.domains[cell])) {
            const assumed = chain.domains.slice(); assumed[cell] = bit(d);
            const test = propagate(p, info, assumed, false);
            if (test.fail !== undefined) trials.push({ digit:d, fail:test.fail, trace:test.trace });
            else {
              const v = values.slice(); v[cell] = d;
              const search = solve(p,v,1);
              if (search.exhausted) return null;
              if (!search.solutions.length) trials.push({ digit:d, nodes:search.nodes });
              else value = d;
            }
          }
        }
      }
    }
    const runs = p.memberships[cell].map(id => ({ id, digits: digits(runInfo(p.runs[id], values).mask) }));
    return { cell, kind, value, candidates: candidates(p, values, cell), runs, trace, trials };
  }

  function nextCell(p, state, mode) {
    if (!mode || state.status !== 'playing') return state.selected;
    const list = mode === 'down' ? p.white.slice().sort((a,b)=>a%p.width-b%p.width || a-b) : p.white;
    const start = list.indexOf(state.selected);
    for (let n=1;n<list.length;n++) {
      const i = list[(start+n)%list.length];
      if (!state.values[i]) return i;
    }
    return state.selected;
  }
  function checkpoint(state) {
    return { ...snapshot(state), selected: state.selected, noteMode: state.noteMode };
  }
  function rewind(p,state,mark) {
    if (state.status !== 'playing' || !mark) return state;
    return changed(p,state,mark.values.slice(),mark.notes.slice(),{ selected:mark.selected, noteMode:mark.noteMode });
  }
  function dailyId(date) {
    const serial = Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000);
    return 'daily-' + serial;
  }
  function dailyPuzzle(id,deck) {
    if (typeof id !== 'string' || !/^daily-\d{1,6}$/.test(id)) return null;
    const day = Number(id.slice(6));
    const source = deck[day % deck.length];
    return buildPuzzle({...source,id});
  }
  function applyHint(p, state, hint) {
    if (!hint || state.status !== 'playing' || !p.white.includes(hint.cell) || hint.value !== p.solution[hint.cell]) return state;
    const next = setValue(p, state, hint.cell, hint.value);
    return next === state ? state : { ...next, hintsUsed: state.hintsUsed + 1 };
  }

  function restore(p, raw) {
    try {
      const data = typeof raw === 'string' ? JSON.parse(raw) : raw;
      if (!data || data.version !== 1 || data.puzzleId !== p.id || !validValues(p, data.values)) return null;
      const goodNotes = (notes, values) => Array.isArray(notes) && notes.length === values.length && notes.every((m, i) =>
        Number.isInteger(m) && m >= 0 && m <= ALL && (p.memberships[i].length === 2 && !values[i] || m === 0));
      const goodCount = n => Number.isInteger(n) && n >= 0 && n <= 100000;
      if (!goodNotes(data.notes, data.values) || !goodCount(data.hintsUsed) || !Number.isFinite(data.elapsed) || data.elapsed < 0 || data.elapsed > 2592000 ||
        !['playing', 'solved', 'revealed'].includes(data.status)) return null;
      if (data.status === 'revealed' && !p.white.every(i => data.values[i] === p.solution[i])) return null;
      const history = Array.isArray(data.history) ? data.history.slice(-200).filter(item => item && validValues(p, item.values) && goodNotes(item.notes, item.values) && goodCount(item.hintsUsed)).map(item=>({...snapshot(item),selected:p.white.includes(item.selected)?item.selected:p.white[0]})) : [];
      return { ...newGame(p), values: data.values.slice(), notes: data.notes.slice(), history: data.status === 'revealed' ? [] : history,
        selected: p.white.includes(data.selected) ? data.selected : p.white[0], noteMode: data.noteMode === true,
        elapsed: data.elapsed, hintsUsed: data.hintsUsed, status: data.status === 'revealed' ? 'revealed' : isComplete(p, data.values) ? 'solved' : 'playing' };
    } catch { return null; }
  }
  return Object.freeze({ ALL, bit, digits, combinations, topology, buildPuzzle, validValues, runInfo, candidates, conflicts, isComplete, solve,
    local, support, nextCell, checkpoint, rewind, dailyId, dailyPuzzle, newGame, setValue, toggleNote, writeCandidates, writeMask, placeRun, undo, surrender, getHint, applyHint, restore });
});
