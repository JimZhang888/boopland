(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./data.js'));
  else root.RelicEngine = factory(root.RelicData);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (D) {
  'use strict';
  const VERSION = 1, DEFAULT_SEED = 41830;
  const clone = x => JSON.parse(JSON.stringify(x));
  const itemAt = id => Number.isInteger(id) && id >= 0 && id < 30 ? D.items[id] : null;
  function rng(seed) { let n = seed >>> 0 || DEFAULT_SEED; return () => { n ^= n << 13; n ^= n >>> 17; n ^= n << 5; return (n >>> 0) / 4294967296; }; }
  function tray(seed, index) {
    const c = D.cases[index]; if (!c) return [];
    const random = rng((seed + 104729 * (index + 1)) >>> 0);
    const ids = D.items.filter(x => x.family === c.family).map(x => x.id);
    const other = D.items.filter(x => x.family !== c.family);
    ids.push(other[Math.floor(random() * other.length)].id);
    for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
    return ids;
  }
  function create(seed = DEFAULT_SEED) {
    seed = Number.isInteger(seed) ? seed >>> 0 : DEFAULT_SEED;
    return { version: VERSION, seed, index: 0, status: 'playing', trust: 6, mistakes: 0,
      observations: {}, identities: {}, records: [], hints: Array(24).fill(0), notes: '',
      selected: tray(seed, 0)[0], activeTool: null, feedback: null, ending: null };
  }
  function expected(req, records) { return req.ref === undefined ? req.value : itemAt(records[req.ref]?.item)?.[req.key]; }
  function meets(item, req, records) {
    const value = expected(req, records);
    if (value === undefined) return false;
    return req.op === 'eq' ? item[req.key] === value : req.op === 'lt' ? item[req.key] < value : item[req.key] > value;
  }
  function mismatch(c, item, records) {
    const failures = [];
    if (item.family !== c.family) failures.push('family');
    c.requirements.forEach((r, i) => { if (!meets(item, r, records)) failures.push(i); });
    return failures;
  }
  function solutions(index, records) {
    const c = D.cases[index]; return c ? D.items.filter(x => !mismatch(c, x, records).length).map(x => x.id) : [];
  }
  function hint(state) {
    const c = D.cases[state.index]; if (!c) return null;
    const level = state.hints[state.index];
    return { level, family: c.family, tools: c.tools.slice(),
      requirements: c.requirements.map(r => ({ ...r, resolved: expected(r, state.records) })),
      candidates: level >= 3 ? solutions(state.index, state.records) : [] };
  }
  function pairSums(state, ids) {
    if(state.status!=='playing'||!Array.isArray(ids)||ids.length!==3||new Set(ids).size!==3)return null;
    const slots=tray(state.seed,state.index);
    if(![0,1,2].every(i=>slots.includes(ids[i])))return null;
    return ids.map((id,i)=>itemAt(id).mass+itemAt(ids[(i+1)%3]).mass);
  }
  function act(old, action) {
    const s = clone(old), c = D.cases[s.index];
    if (!action || typeof action.type !== 'string') return s;
    if (action.type === 'restart') return create(action.seed === undefined ? s.seed : action.seed);
    if (action.type === 'notes') { s.notes = String(action.text || '').slice(0, 4000); return s; }
    if (action.type === 'retry' && s.status === 'lost') {
      s.index = Math.floor(s.index / 4) * 4; s.records = s.records.slice(0, s.index);
      s.trust = 6; s.status = 'playing'; s.selected = tray(s.seed, s.index)[0]; s.feedback = null; s.activeTool = null; return s;
    }
    if (action.type === 'next' && s.status === 'receipt') {
      s.index++; s.status = s.index === 24 ? 'ending' : 'playing';
      s.selected = tray(s.seed, s.index)[0] ?? null; s.feedback = null; s.activeTool = null; return s;
    }
    if (action.type === 'finish' && s.status === 'ending' && ['harbor', 'archive'].includes(action.choice)) {
      s.ending = action.choice; s.status = 'won'; return s;
    }
    if (s.status !== 'playing') return s;
    if (action.type === 'hint') { s.hints[s.index] = Math.min(3, s.hints[s.index] + 1); return s; }
    if (action.type==='balance') {
      const sums=pairSums(s,action.ids),weights=action.weights;
      if(!sums||!Array.isArray(weights)||weights.length!==3||
        !sums.every((sum,i)=>Number.isInteger(weights[i])&&sum===weights[i]+weights[(i+1)%3]))return s;
      for(const id of action.ids)s.observations[id]=[...new Set([...(s.observations[id]||[]),'scale'])];
      if(action.ids.includes(s.selected)){
        s.activeTool='scale';s.feedback={kind:'observation',item:s.selected,tool:'scale'};
      }
      return s;
    }
    if (!tray(s.seed, s.index).includes(action.item)) return s;
    const item = itemAt(action.item); s.selected = item.id;
    if (action.type === 'select') { s.feedback = null; s.activeTool = null; }
    if (action.type === 'inspect' && D.tools.includes(action.tool)) {
      s.observations[item.id] = [...new Set([...(s.observations[item.id] || []), action.tool])];
      s.activeTool = action.tool; s.feedback = { kind: 'observation', item: item.id, tool: action.tool };
    }
    if (action.type === 'identify' && itemAt(action.identity)) {
      s.identities[item.id] = action.identity; s.feedback = { kind: 'identified', item: item.id };
    }
    if (action.type === 'submit') {
      const missing = c.tools.filter(t => !(s.observations[item.id] || []).includes(t));
      if (missing.length) { s.feedback = { kind: 'missing', tools: missing }; return s; }
      if (s.identities[item.id] === undefined) { s.feedback = { kind: 'unidentified' }; return s; }
      const failed = mismatch(c, item, s.records);
      if (s.identities[item.id] !== item.id || failed.length) {
        s.trust--; s.mistakes++; s.feedback = { kind: s.identities[item.id] !== item.id ? 'identity' : 'wrong', item: item.id, failed };
        if (s.trust === 0) s.status = 'lost';
      } else {
        s.records.push({ case: s.index, item: item.id }); s.status = 'receipt'; s.feedback = { kind: 'success', item: item.id };
      }
    }
    return s;
  }
  function serialize(s) { return JSON.stringify(s); }
  function restore(raw) {
    const fallback = () => ({ state: create(), recovered: raw != null && raw !== '' });
    if (!raw) return fallback();
    try {
      if (typeof raw !== 'string' || raw.length > 60000) return fallback();
      const x = JSON.parse(raw);
      const integer = (n, a, b) => Number.isInteger(n) && n >= a && n <= b;
      const plain = o => o && typeof o === 'object' && !Array.isArray(o);
      if (!plain(x) || x.version !== VERSION || !integer(x.seed, 0, 4294967295) || !integer(x.index, 0, 24) ||
        !['playing', 'receipt', 'lost', 'ending', 'won'].includes(x.status) || !integer(x.trust, 0, 6) ||
        !integer(x.mistakes, 0, 100000) || typeof x.notes !== 'string' || x.notes.length > 4000 ||
        !plain(x.observations) || !plain(x.identities) || !Array.isArray(x.records) || !Array.isArray(x.hints) ||
        x.hints.length !== 24 || x.hints.some(n => !integer(n, 0, 3))) return fallback();
      if ((x.status === 'lost') !== (x.trust === 0) || (x.index === 24) !== ['ending', 'won'].includes(x.status)) return fallback();
      if ((x.status === 'won' && !['harbor', 'archive'].includes(x.ending)) || (x.status !== 'won' && x.ending !== null)) return fallback();
      if (x.records.length !== x.index + (x.status === 'receipt' ? 1 : 0)) return fallback();
      for (const [id, list] of Object.entries(x.observations)) {
        if (!/^\d+$/.test(id) || !itemAt(Number(id)) || !Array.isArray(list) || list.length > 4 || new Set(list).size !== list.length || list.some(t => !D.tools.includes(t))) return fallback();
      }
      for (const [id, identity] of Object.entries(x.identities)) if (!/^\d+$/.test(id) || !itemAt(Number(id)) || !itemAt(identity)) return fallback();
      for (let i = 0; i < x.records.length; i++) {
        const r = x.records[i], item = itemAt(r?.item);
        if (!item || r.case !== i || mismatch(D.cases[i], item, x.records.slice(0, i)).length ||
          D.cases[i].tools.some(t => !x.observations[item.id]?.includes(t))) return fallback();
      }
      if (x.index < 24 ? !tray(x.seed, x.index).includes(x.selected) : x.selected!==null) return fallback();
      if (x.status==='receipt' && x.selected!==x.records.at(-1).item) return fallback();
      if (x.mistakes%6!==(6-x.trust)%6 || (x.status==='lost'&&x.mistakes===0)) return fallback();
      const clean = create(x.seed);
      for (const key of ['index','status','trust','mistakes','notes','hints','records','observations','identities','selected','ending']) clean[key] = clone(x[key]);
      clean.activeTool = D.tools.includes(x.activeTool) && x.observations[x.selected]?.includes(x.activeTool) ? x.activeTool : null;
      clean.feedback = x.status === 'receipt' ? { kind: 'success', item: x.records.at(-1).item } : null;
      return { state: clean, recovered: false };
    } catch { return fallback(); }
  }
  return Object.freeze({ VERSION, create, tray, act, expected, meets, mismatch, solutions, hint, pairSums, serialize, restore });
});
