/* Small deterministic model, usable in a browser or in Node verification. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.DetectiveEngine = api;
})(typeof window === 'object' ? window : globalThis, () => {
  const integer = (v, max) => Number.isInteger(v) && v >= 0 && v < max;
  const unique = (list, max) => Array.isArray(list) ? [...new Set(list.filter(v => integer(v, max)))] : [];
  const startOrder = d => d?.order.join() === '2,0,1' ? [1,2,0] : [2,0,1];
  const fresh = d => ({found:[],links:[],witness:null,evidence:null,tab:'witnesses',actor:null,order:startOrder(d),solved:false,hints:0,errors:0,proof:[],value:null,verified:false,star:false});
  const ready = s => s.found.length === 6 && s.links.length === 2;
  function restore(raw, definition) {
    const s = fresh(definition);
    if (!raw || typeof raw !== 'object') return s;
    s.found = unique(raw.found, 6);
    s.links = unique(raw.links, definition.pairs.length).filter(i => s.found.includes(definition.pairs[i].e));
    if (Array.isArray(raw.pencil) && raw.pencil.length === 18) {
      const marks = Array.from(raw.pencil,(v,i) => s.found.includes(i % 6) && integer(v,3) ? v : 0);
      if (marks.some(Boolean)) s.pencil = marks;
    }
    s.witness = integer(raw.witness, 3) ? raw.witness : null;
    s.evidence = s.found.includes(raw.evidence) ? raw.evidence : null;
    s.tab = ['witnesses','evidence','links'].includes(raw.tab) ? raw.tab : 'witnesses';
    s.actor = integer(raw.actor, 3) ? raw.actor : null;
    if (unique(raw.order, 3).length === 3 && raw.order.length === 3) s.order = raw.order.slice();
    s.hints = Number.isSafeInteger(raw.hints) && raw.hints >= 0 ? raw.hints : 0;
    s.errors = Number.isSafeInteger(raw.errors) && raw.errors >= 0 ? raw.errors : 0;
    if (definition.proof && ready(s)) {
      s.proof = unique(raw.proof,6).slice(0,2);
      s.value = integer(raw.value,3) ? raw.value : null;
      s.verified = raw.verified === true && check(s,definition)==='verified';
    }
    s.solved = (!definition.proof || s.verified) && raw.solved === true && ready(s) && s.actor === definition.actor && s.order.every((id,i) => id === definition.order[i]);
    s.star = s.solved && !s.hints && !s.errors && raw.star===true;
    return s;
  }
  function check(s,d) {
    if (!ready(s) || !d.proof || s.proof.length!==2 || !integer(s.value,3)) return 'needProof';
    if (!d.proof.every(id=>s.proof.includes(id))) return 'wrongProof';
    return s.value===d.answer ? 'verified' : 'wrongValue';
  }
  function collect(s, id) {
    if (!integer(id,6)) return false;
    if (!s.found.includes(id)) s.found.push(id);
    s.evidence = id;
    s.tab = 'evidence';
    return true;
  }
  // Personal hypotheses have no access to the case definition or verdict.
  function annotate(s, id) {
    if (!integer(id,18) || !s.found.includes(id % 6)) return false;
    s.pencil ??= Array(18).fill(0);
    s.pencil[id] = (s.pencil[id] + 1) % 3;
    s.witness = Math.floor(id / 6);
    s.evidence = id % 6;
    if (!s.pencil.some(Boolean)) delete s.pencil;
    return true;
  }
  function challenge(s, definition) {
    if (!integer(s.witness,3) || !s.found.includes(s.evidence)) return 'incomplete';
    const match = definition.pairs.findIndex(p => p.w === s.witness && p.e === s.evidence);
    if (match < 0) return 'wrongPair';
    if (s.links.includes(match)) return 'alreadyLinked';
    if (s.pencil) {
      s.pencil[6*s.witness+s.evidence]=0;
      if (!s.pencil.some(Boolean)) delete s.pencil;
    }
    s.links.push(match);
    s.witness = null;
    s.evidence = null;
    s.tab = 'links';
    return 'linkFound';
  }
  function move(s, index, direction) {
    if (!integer(index,3) || ![-1,1].includes(direction) || !integer(index + direction,3)) return false;
    [s.order[index], s.order[index + direction]] = [s.order[index + direction], s.order[index]];
    s.solved = false;
    return true;
  }
  function solve(s, definition) {
    if (!ready(s) || !integer(s.actor,3)) return 'incomplete';
    if (definition.proof && (!s.verified || check(s,definition)!=='verified')) return 'needProof';
    if (s.actor !== definition.actor) return 'wrongActor';
    if (!s.order.every((id,i) => id === definition.order[i])) return 'wrongOrder';
    s.solved = true;
    s.star = !s.hints && !s.errors;
    return 'solved';
  }
  return Object.freeze({fresh,restore,ready,collect,annotate,challenge,move,solve,check,startOrder});
});
