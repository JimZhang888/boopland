(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.AkariEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const EMPTY = 0, LAMP = 1, NOTE = 2;
  function parse(rows, id = 'board') {
    if (!Array.isArray(rows) || !rows.length || typeof rows[0] !== 'string') throw new Error('Invalid grid');
    const h = rows.length, w = rows[0].length;
    if (!w || rows.some(row => typeof row !== 'string' || row.length !== w || /[^.#0-4]/.test(row))) throw new Error('Invalid grid');
    const cells = rows.join('').split('');
    const white = [], clues = [], rays = {}, neighbors = {};
    cells.forEach((cell, i) => {
      const y = Math.floor(i / w), x = i % w;
      neighbors[i] = [[x - 1,y],[x + 1,y],[x,y - 1],[x,y + 1]]
        .filter(([a,b]) => a >= 0 && a < w && b >= 0 && b < h).map(([a,b]) => b * w + a);
      if (cell !== '.') {
        if (cell !== '#') clues.push({index:i, target:Number(cell)});
        return;
      }
      white.push(i); rays[i] = [i];
      for (const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
        for (let a=x+dx,b=y+dy; a>=0 && a<w && b>=0 && b<h; a+=dx,b+=dy) {
          const j=b*w+a;
          if (cells[j] !== '.') break;
          rays[i].push(j);
        }
      }
    });
    if (!white.length) throw new Error('No white cells');
    return {id,rows:rows.slice(),w,h,cells,white,clues,rays,neighbors};
  }
  function validCells(level, cells) {
    return Array.isArray(cells) && cells.length === level.cells.length && Array.from(cells).every((v,i) =>
      Number.isInteger(v) && v >= EMPTY && v <= NOTE && (level.cells[i] === '.' || v === EMPTY));
  }
  function analyze(level, cells) {
    if (!validCells(level,cells)) throw new Error('Invalid board state');
    const lit = Array(cells.length).fill(false), conflicts = new Set();
    let lampCount = 0;
    for (const i of level.white) if (cells[i] === LAMP) {
      lampCount++;
      for (const j of level.rays[i]) {
        lit[j] = true;
        if (j !== i && cells[j] === LAMP) { conflicts.add(i); conflicts.add(j); }
      }
    }
    const clues = level.clues.map(({index,target}) => {
      const count = level.neighbors[index].filter(j => cells[j] === LAMP).length;
      return {index,target,count,exact:count === target,over:count > target};
    });
    const dark = level.white.filter(i => !lit[i]);
    const hasErrors = conflicts.size > 0 || clues.some(clue => clue.over);
    return {lit,conflicts:[...conflicts],clues,dark,hasErrors,lampCount,
      litCount:level.white.length-dark.length,whiteCount:level.white.length,
      solved:!hasErrors && !dark.length && clues.every(clue => clue.exact)};
  }
  function validateSolution(level, solution) {
    if (!Array.isArray(solution) || new Set(solution).size !== solution.length || solution.some(i => !Number.isInteger(i) || level.cells[i] !== '.')) return false;
    const cells = Array(level.cells.length).fill(EMPTY);
    solution.forEach(i => { cells[i] = LAMP; });
    return analyze(level,cells).solved;
  }
  function createState(level) { return {id:level.id,cells:Array(level.cells.length).fill(EMPTY),history:[],moves:0,hints:0,seconds:0}; }
  function setCell(level,state,index,value) {
    if (!Number.isInteger(index) || level.cells[index] !== '.' || ![EMPTY,LAMP,NOTE].includes(value) || state.cells[index] === value) return state;
    const cells = state.cells.slice(); cells[index] = value;
    const previous = {cells:state.cells.slice(),moves:state.moves};
    return {...state,cells,history:[...state.history,previous].slice(-200),moves:state.moves+1};
  }
  // Rotate around a numbered wall in compass order, skipping pencil
  // marks. Each changed square still counts, with one undo for the ring.
  function orbits(level,cells,index) {
    if (!Number.isInteger(index) || !level.clues.some(c=>c.index===index && c.target>0)) return [];
    const ring=[...new Set([index-level.w,index+1,index+level.w,index-1])].filter(i=>
      level.neighbors[index].includes(i) && level.rays[i] && cells[i]!==NOTE);
    const count=ring.filter(i=>cells[i]===LAMP).length;
    if (!count || count===ring.length) return [];
    const options=[];
    for (const dir of [1,-1]) {
      const next=cells.slice();
      ring.forEach((i,k)=>{next[ring[(k+dir+ring.length)%ring.length]]=cells[i];});
      if (options.some(o=>ring.every(i=>o.cells[i]===next[i]))) continue;
      const add=ring.filter(i=>next[i]===LAMP && cells[i]!==LAMP);
      const drop=ring.filter(i=>next[i]!==LAMP && cells[i]===LAMP);
      // With only one gap both rotations fill it, so choose by departure.
      options.push({dir,add,drop,handles:count*2>ring.length?drop:add,cells:next});
    }
    return options;
  }
  function revolve(level,state,index,handle) {
    const plan=orbits(level,state.cells,index).find(o=>o.handles.includes(handle));
    if (!plan || analyze(level,state.cells).solved) return state;
    const previous={cells:state.cells.slice(),moves:state.moves};
    return {...state,cells:plan.cells,moves:state.moves+plan.add.length+plan.drop.length,
      history:[...state.history,previous].slice(-200)};
  }

  function toggle(level,state,index,mode = LAMP) {
    if (![LAMP,NOTE].includes(mode)) return state;
    return setCell(level,state,index,state.cells[index] === mode ? EMPTY : mode);
  }
  function undo(state) {
    if (!state.history.length) return state;
    const previous=state.history[state.history.length-1];
    return {...state,cells:previous.cells.slice(),moves:previous.moves,history:state.history.slice(0,-1)};
  }
  function restart(level) { return createState(level); }
  function hint(level,state,solution) {
    if (!validateSolution(level,solution)) throw new Error('Invalid solution');
    if (analyze(level,state.cells).solved) return {state,index:null,kind:'done'};
    const wanted = new Set(solution);
    let index = level.white.find(i => state.cells[i] === LAMP && !wanted.has(i));
    let kind = 'remove', value = EMPTY;
    if (index === undefined) { index=solution.find(i => state.cells[i] !== LAMP); kind='place'; value=LAMP; }
    if (index === undefined) return {state,index:null,kind:'done'};
    const next=setCell(level,state,index,value);
    return {state:{...next,hints:state.hints+1},index,kind};
  }
  function safeInt(value,max=1000000) { return Number.isInteger(value) && value>=0 && value<=max; }
  function restoreState(level, value) {
    const fresh=createState(level);
    if (!value || value.id !== level.id || !validCells(level,value.cells)) return fresh;
    const history=Array.isArray(value.history) ? value.history.slice(-200).filter(item => item && validCells(level,item.cells) && safeInt(item.moves)).map(item => ({cells:item.cells.slice(),moves:item.moves})) : [];
    return {...fresh,cells:value.cells.slice(),history,moves:safeInt(value.moves)?value.moves:0,
      hints:safeInt(value.hints)?value.hints:0,seconds:safeInt(value.seconds,31536000)?value.seconds:0};
  }
  function restoreSession(level,value){
    const s=restoreState(level,value);
    if(value?.trial && value.id===level.id && validCells(level,value.cells) &&
        value.trial.id===level.id && validCells(level,value.trial.cells) &&
        safeInt(value.trial.moves) && value.trial.moves<=s.moves){
      s.trial=restoreState(level,value.trial);
    }
    return s;
  }
  function restoreProgress(levels, raw) {
    let data;
    try { data=typeof raw === 'string' ? JSON.parse(raw) : raw; } catch { data=null; }
    const sessions=levels.map(level => createState(level));
    const base={version:1,current:0,completed:[],sessions};
    if (!data || data.version !== 1) return base;
    if (Array.isArray(data.sessions)) levels.forEach((level,i) => { sessions[i]=restoreSession(level,data.sessions[i]); });
    base.current=Number.isInteger(data.current) && data.current>=0 && data.current<levels.length ? data.current : 0;
    base.completed=Array.isArray(data.completed) ? [...new Set(data.completed.filter(id => levels.some(level => level.id === id)))] : [];
    return base;
  }
  return Object.freeze({EMPTY,LAMP,NOTE,parse,analyze,validCells,validateSolution,createState,setCell,toggle,orbits,revolve,undo,restart,hint,restoreState,restoreSession,restoreProgress});
});
