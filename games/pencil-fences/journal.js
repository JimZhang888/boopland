'use strict';
// One history entry is one continuous stroke. The blue trial layer owns a
// temporary history so it can be dropped without destroying a pending redo.
function fieldJournal() {
  const key = 'boopland:pencil-fences:v2', old = 'boopland:pencil-fences:v1';
  const maps = new Map();
  const storage = window.BooplandFeed?.storage ?? window.BooplandProgress({
    levels:['fields'],
    merge(next,other) {
      const today=fieldDay();
      if(other.current===today && next.current>=36 && next.current!==today)next.current=today;
    }
  });
  let current = 0, available = true;
  const validNumber = n => Number.isSafeInteger(n) && n >= 0 && n < 1e10;
  const validId = id => Number.isInteger(id) && id >= 0 && (id < 36 || (id >= fieldDay()-90 && id <= fieldDay()+1));
  function get(id = current) {
    if (!maps.has(id)) {
      const def = id < 36 ? FenceMaps[id] : dailyField(id);
      const grid = PencilFences.build(def.clues);
      maps.set(id,{ grid, theme:def.theme, marks:grid.edges.map(()=>0), undo:[], redo:[], trial:null,
        elapsed:0, aids:0, done:false, best:0, practice:0, legacy:false });
    }
    return maps.get(id);
  }
  const pack = marks => marks.join('');
  const unpack = str => Array.from(str, Number);
  function load(id, data) {
    if (!validId(id) || !data || typeof data !== 'object') return;
    const field = get(id);
    const valid = v => typeof v === 'string' && v.length === field.marks.length && /^[012]+$/.test(v);
    const history = a => Array.isArray(a) ? a.slice(-200).filter(valid) : [];
    if (valid(data.marks)) {
      field.marks = unpack(data.marks);
      field.undo = history(data.undo);
      field.redo = history(data.redo);
      if (valid(data.trial?.base)) field.trial = {base:data.trial.base, undo:history(data.trial.undo), redo:history(data.trial.redo)};
    }
    for (const k of ['elapsed','aids','best','practice']) if (validNumber(data[k])) field[k] = data[k];
    field.legacy = data.legacy === true;
    field.done = data.done === true || PencilFences.inspect(field.grid,field.marks).solved;
  }
  function save(checkpoint=false) {
    const fields = {};
    for (const [id, f] of maps) {
      if (!(f.done || f.trial || f.elapsed || f.aids || f.undo.length || f.redo.length || f.marks.some(Boolean))) continue;
      const {grid,theme,marks,...stats} = f;
      fields[id] = {...stats, marks:pack(marks)};
    }
    try {
      if (checkpoint && storage.canCheckpoint?.(key)===false) return;
      storage.setItem(key, JSON.stringify({current, fields})); available=true;
    }
    catch { available=false; }
  }
  function change(f, before) {
    if (before === pack(f.marks)) return false;
    const h = f.trial || f;
    h.undo.push(before);
    if (h.undo.length>200) h.undo.shift();
    h.redo.length=0;
    return true;
  }
  function rewind(f, dir) {
    const h = f.trial || f;
    if (!h[dir].length) return;
    h[dir==='undo'?'redo':'undo'].push(pack(f.marks));
    f.marks=unpack(h[dir].pop());
  }
  function finishTrial(f, keep) {
    const {base}=f.trial;
    f.trial=null;
    if (keep) change(f,base);
    else f.marks=unpack(base);
  }
  function read(storageKey) {
    try { return JSON.parse(storage.getItem(storageKey)); }
    catch (e) { if (!(e instanceof SyntaxError)) available=false; return null; }
  }
  const saved = read(key);
  if (saved?.fields && typeof saved.fields === 'object') {
    for (const [id,data] of Object.entries(saved.fields)) load(Number(id),data);
    if (validId(saved.current)) current=saved.current;
  } else {
    const v1=read(old);
    if (Array.isArray(v1?.moves)) {
      v1.moves.slice(0,6).forEach((moves,i)=>{
        if (!Array.isArray(moves)) return;
        const f=get(i*6);
        for (const move of moves) {
          const before=pack(f.marks);
          if (move==='clear') f.marks.fill(0);
          else if (Array.isArray(move)) {
            const [id,v]=move;
            if (Number.isInteger(id) && id>=0 && id<f.marks.length && [0,1,2].includes(v)) f.marks[id]=v;
          }
          change(f,before);
        }
        f.done=PencilFences.inspect(f.grid,f.marks).solved;
        f.legacy=f.marks.some(Boolean) || !!f.undo.length;
      });
      if (Number.isInteger(v1.current) && v1.current>=0 && v1.current<6) current=v1.current*6;
      save();
    }
  }
  return {get, current, save, select(id){
      if(id>=36 && !maps.has(id))load(id,read(key)?.fields?.[id]);
      current=id;
    }, change, rewind, finishTrial, pack,
    get available(){return available;}};
}
