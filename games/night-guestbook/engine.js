(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.NightGuestbook = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const VERSION = 2;
  const ROUTES = ['canal', 'ridge', 'garden', 'market'];
  const SEALS = ['reed', 'pine', 'leaf', 'bell'];
  const TRACES = ['mud', 'chalk', 'pollen', 'thread'];
  const WORDS = ['dawn', 'bridge', 'kettle', 'moss'];
  const ROLES = ['woodworker', 'baker', 'lamplighter', 'weaver', 'gardener', 'scribe'];
  const PLANS = Object.freeze({ balanced: { beds: 3, checks: 7, heat: 0 }, study: { beds: 2, checks: 10, heat: 0 }, cots: { beds: 4, checks: 6, heat: 1 } });
  const COSTS = Object.freeze({ ask: 1, register: 2 });
  function rng(seed) { let x = seed >>> 0; return () => { x += 0x6D2B79F5; let t = Math.imul(x ^ x >>> 15, 1 | x); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const clone = value => JSON.parse(JSON.stringify(value));
  function shuffle(a, random) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function expectedWord(seed, night, route) { return WORDS[(route + night + (seed % 4)) % 4]; }
  function legacyNight(seed, night) {
    const random = rng((seed ^ Math.imul(night, 2654435761)) >>> 0);
    const kinds = shuffle(['traveler', 'traveler', 'neighbor', 'neighbor', 'neighbor'], random);
    const echoSlots = shuffle([0, 1, 2, 3, 4], random).slice(0, night % 2 === 0 ? 1 : 2);
    const routeStart = Math.floor(random() * 4);
    // A separate, seed-shuffled wardrobe gives every visitor a distinct outfit
    // across the fifty visits, without encoding the visitor's hidden identity.
    const wardrobe = shuffle(Array.from({ length: 60 }, (_, i) => i), rng((seed ^ 0x7e57a11) >>> 0));
    return Array.from({ length: 5 }, (_, i) => {
      const route = (routeStart + i) % 4, kind = kinds[i];
      const human = !echoSlots.includes(i);
      const fault = human ? null : ['seal', 'trace', kind === 'neighbor' ? 'word' : 'serial'][Math.floor(random() * 3)];
      const serial = String(100 + Math.floor(random() * 900));
      const word = expectedWord(seed, night, route);
      const outfit = wardrobe[(night - 1) * 5 + i];
      return {
        id: `n${night}g${i}`, number: (night - 1) * 5 + i + 1,
        name: ((night - 1) * 5 + i) % 10, suffix: Math.floor((night - 1) / 2),
        route, kind, role: ROLES[(night + i + Math.floor(random() * 3)) % ROLES.length],
        style: { coat: outfit % 5, hat: Math.floor(outfit / 5) % 4, hair: Math.floor(outfit / 20), bag: i % 3 },
        seal: fault === 'seal' ? SEALS[(route + 1 + Math.floor(random() * 3)) % 4] : SEALS[route],
        trace: fault === 'trace' ? TRACES[(route + 1 + Math.floor(random() * 3)) % 4] : TRACES[route],
        ticket: fault === 'serial' ? String(Number(serial) === 999 ? 998 : Number(serial) + 1) : serial,
        serial, word: fault === 'word' ? WORDS[(WORDS.indexOf(word) + 1) % 4] : word,
        human, fault
      };
    });
  }
  // Entries on the left page are the original observations, including mistakes.
  // Later letters quote the ink on that page, never a hidden answer.
  function relayValue(rule, a, b) {
    if (rule === 'seal' || rule === 'trace') return a[rule];
    if (rule === 'ticket') return a.ticket;
    return String(rule === 'sum' ? +a.ticket + +b.ticket : Math.abs(+a.ticket - +b.ticket));
  }
  function makeNight(seed, night, version = VERSION) {
    if (version === 1) return legacyNight(seed, night);
    const book = [];
    for (let n=1; n<=night; n++) {
      const rand = rng((seed ^ Math.imul(0xaf4133,n)) >>> 0);
      const batch = legacyNight(seed,n);
      const faces=shuffle(Array.from({length:12},(_,i)=>i),rng(seed^0x19394));
      // Three provisioners guarantee at least one real heat gift, even with two echoes.
      // Choose roles before, and independently of, echo slots.
      const jobs=rng(seed ^ Math.imul(0x3ae71,n));
      const need=shuffle(['woodworker','baker','gardener'],jobs)
        .filter(role=>!batch.some(g=>g.role===role));
      const reserves=shuffle(batch.filter(g=>!['woodworker','baker','gardener'].includes(g.role)),jobs);
      while(reserves.length>2) reserves.pop().role=need.pop();
      const order = () => shuffle([0,1,2,3,4],rand);
      const lead = order()[0], letters = order().slice(0,n === 1 ? 0 : Math.min(5,1+Math.floor(n/2)));
      if(n>1 && !letters.includes(lead)) letters[0]=lead;
      const count = n===1 ? 2 : (n===4 || n===8) && rand()<.3 ? 0 : rand()<.5 ? 1 : 2;
      const echoes = order().slice(0,count);
      const sideNames = shuffle(Array.from({length:40},(_,i)=>i),rng(seed ^ 0xb4cb2));
      let side=4*(n-1);
      batch.forEach((g,i)=>{
        const face=faces[(g.number-1)%12];
        g.style={hair:Math.floor(face/4),hat:face%4,coat:(face+Math.floor((g.number-1)/12))%5,bag:i%3};
        g.lead = i === lead;
        g.name = g.lead ? 40+n-1 : sideNames[side++];
        g.human = !echoes.includes(i);
        g.seal = SEALS[g.route]; g.trace = TRACES[g.route]; g.ticket = g.serial;
        g.word = expectedWord(seed,n,g.route);
        const required = ['seal','trace',g.kind === 'neighbor'?'word':'serial'];
        if (letters.includes(i)) {
          const a = g.lead ? book.slice(-5).find(item=>item.lead) : book[Math.floor(rand()*book.length)];
          const rules = ['seal','trace','ticket','sum','gap'];
          const rule = g.lead ? rules[Math.min(4,Math.floor((n-2)/2))] : rules[Math.floor(rand()*Math.min(5,n-1))];
          const pair = rule==='sum'||rule==='gap';
          const pool = book.filter(item=>item.number!==a.number);
          const b = pair ? pool[Math.floor(rand()*pool.length)] : null;
          g.relay = {rule, a:a.number, b:b?.number || null, claim:relayValue(rule,a,b)};
          required.push('relay');
        }
        const double = n>=3 && (n===3 || n===7 || rand()<.42);
        const faults = g.human ? [] : shuffle(required,rand).slice(0,double ? 2 : 1);
        const other = (list,key)=>list[(list.indexOf(key)+1+Math.floor(rand()*3))%4];
        for (const key of faults) {
          if(key==='serial') g.ticket=String(+g.serial===999 ? 998 : +g.serial+1);
          else if(key==='relay') {
            const r=g.relay;
            r.claim = r.rule==='seal' ? other(SEALS,r.claim) : r.rule==='trace' ? other(TRACES,r.claim) :
              String(+r.claim + (+r.claim===({ticket:999,sum:1998,gap:899}[r.rule]) ? -1 : 1));
          } else g[key]=other({seal:SEALS,trace:TRACES,word:WORDS}[key],g[key]);
        }
        g.fault=faults[0]||null;
      });
      if(n===night) return batch;
      book.push(...batch);
    }
  }
  function base(seed,version) {
    return { version, seed: seed >>> 0, phase: 'prepare', night: 1, selected: 0,
      warmth: 9, trust: 6, saved: 0, mistakes: 0, carry: 0, checks: 0, beds: 0, used: 0,
      plan: null, borrowed: false, guests: makeNight(seed >>> 0, 1,version), marks:{}, pages:0, exact:0, inspected: {}, decisions: {},
      reports: [], ending: null, log: [] };
  }
  function create(seed = 1, version = VERSION) { return base(Number.isInteger(seed) && seed >= 0 && seed <= 0xffffffff ? seed : 1,version === 1 ? 1 : VERSION); }
  function proof(state, guest) {
    const facts = [
      { key: 'seal', actual: guest.seal, expected: SEALS[guest.route], method: 'visible' },
      { key: 'trace', actual: guest.trace, expected: TRACES[guest.route], method: 'visible' },
      guest.kind === 'neighbor'
        ? { key: 'word', actual: guest.word, expected: expectedWord(state.seed, state.night, guest.route), method: 'ask' }
        : { key: 'serial', actual: guest.ticket, expected: guest.serial, method: 'register' }
    ];
    if (guest.relay) {
      const {rule,a,b,claim}=guest.relay;
      const source = number => {
        if(!number) return null;
        const n=Math.ceil(number/5), i=(number-1)%5;
        return state.reports?.[n-1]?.records[i] || makeNight(state.seed,n)[i];
      };
      facts.push({key:'relay',actual:claim,expected:relayValue(rule,source(a),source(b)),method:'archive'});
    }
    return facts.map(f => ({ ...f, matches: f.actual === f.expected }));
  }
  function publicGuest(state, index) {
    const guest = state.guests[index]; if (!guest) return null;
    const { human, fault, serial, word, ...visible } = guest;
    const checked = state.inspected[guest.id] || [];
    return { ...visible, serial: checked.includes('register') ? serial : null, word: checked.includes('ask') ? word : null,
      marks: (state.marks[guest.id]||[]).slice(), checked: checked.slice(), decision: state.decisions[guest.id] || null,
      expected: { seal: SEALS[guest.route], trace: TRACES[guest.route], word: expectedWord(state.seed, state.night, guest.route) } };
  }
  const validIndex = (s, i) => Number.isInteger(i) && i >= 0 && i < s.guests.length;
  function canPair(s,i){
    if(s.version===1||s.phase!=='receiving'||s.pair||!s.checks||!validIndex(s,i))return false;
    const g=s.guests[i], method=g.kind==='neighbor'?'ask':'register';
    return !s.decisions[g.id]&&!s.inspected[g.id]?.includes(method);
  }
  function perform(state, action) {
    if (!action || typeof action !== 'object' || Array.isArray(action)) return { ok: false, error: 'invalid' };
    const s = state;
    if (action.type === 'select') {
      if (!['prepare', 'receiving'].includes(s.phase) || !validIndex(s, action.index)) return { ok: false, error: 'phase' };
      if (s.selected === action.index) return { ok: true, changed: false };
      s.selected = action.index;
    } else if (action.type === 'start') {
      if (s.phase !== 'prepare' || typeof action.plan !== 'string' || !Object.hasOwn(PLANS, action.plan)) return { ok: false, error: 'phase' };
      s.plan = action.plan; s.beds = PLANS[action.plan].beds;
      s.checks = PLANS[action.plan].checks + s.carry; s.carry = 0; s.phase = 'receiving';
    } else if (action.type === 'inspect') {
      if (s.phase !== 'receiving' || !validIndex(s, action.index) || typeof action.method !== 'string' || !Object.hasOwn(COSTS, action.method)) return { ok: false, error: 'phase' };
      const id = s.guests[action.index].id;
      if (s.decisions[id]) return { ok: false, error: 'decided' };
      const checked = s.inspected[id] || [];
      if (checked.includes(action.method)) return { ok: true, changed: false };
      if (s.checks < COSTS[action.method]) return { ok: false, error: 'budget' };
      s.checks -= COSTS[action.method]; s.inspected[id] = [...checked, action.method];
    } else if(action.type==='pair'){
      const {a,b}=action;
      if(a===b||!canPair(s,a)||!canPair(s,b))return {ok:false,error:'invalid'};
      // Only the combined discrepancy count is public. Neither dossier is
      // signed off by this test, and visible or archival clues do not count.
      const errors=[a,b].filter(i=>!proof(s,s.guests[i])[2].matches).length;
      s.pair={a,b,errors};s.checks--;
    } else if (action.type === 'mark') {
      if (s.version===1 || s.phase!=='receiving' || !validIndex(s,action.index)) return {ok:false,error:'phase'};
      const g=s.guests[action.index], {key}=action;
      if(s.decisions[g.id]) return {ok:false,error:'decided'};
      const fact=proof(s,g).find(f=>f.key===key);
      if(!fact || (COSTS[fact.method] && !s.inspected[g.id]?.includes(fact.method))) return {ok:false,error:'invalid'};
      const marks=s.marks[g.id]||[];
      s.marks[g.id]=marks.includes(key)?marks.filter(k=>k!==key):[...marks,key];
      if(!s.marks[g.id].length)delete s.marks[g.id];
    } else if (action.type === 'decide') {
      if (s.phase !== 'receiving' || !validIndex(s, action.index) || typeof action.choice !== 'string' || !['admit', 'leave'].includes(action.choice)) return { ok: false, error: 'phase' };
      const id = s.guests[action.index].id;
      if (s.decisions[id]) return { ok: s.decisions[id] === action.choice, changed: false, error: s.decisions[id] === action.choice ? undefined : 'decided' };
      if (action.choice === 'admit' && s.used >= s.beds) return { ok: false, error: 'beds' };
      s.decisions[id] = action.choice; if (action.choice === 'admit') s.used++;
    } else if (action.type === 'oil') {
      if (s.phase !== 'receiving' || s.borrowed) return { ok: false, error: 'phase' };
      if (s.warmth <= 2) return { ok: false, error: 'warmth' };
      s.warmth -= 2; s.checks += 3; s.borrowed = true;
    } else if (action.type === 'settle') {
      if (s.phase !== 'receiving' || Object.keys(s.decisions).length !== 5) return { ok: false, error: 'unfinished' };
      const before = { warmth: s.warmth, trust: s.trust }, records = [];
      let good = 0, echoes = 0, gifts = 0, support = 0, extraChecks = 0;
      for (const guest of s.guests) {
        const decision = s.decisions[guest.id];
        if (decision === 'admit') {
          if (guest.human) {
            good++;
            if (guest.role === 'woodworker') gifts += 3;
            if (guest.role === 'baker') gifts += 2;
            if (guest.role === 'gardener') gifts += 1;
            if (guest.role === 'lamplighter') extraChecks += 2;
            if (['weaver', 'scribe'].includes(guest.role)) support++;
          } else echoes++;
        }
        const facts=proof(s,guest), marks=s.marks[guest.id]||[];
        const checked=s.inspected[guest.id]||[];
        const exact=facts.every(f=>marks.includes(f.key)===!f.matches) && (!guest.human || checked.includes(facts[2].method));
        if(exact) s.exact++;
        records.push({id:guest.id,number:guest.number,name:guest.name,human:guest.human,decision,role:guest.role,
          route:guest.route,seal:guest.seal,trace:guest.trace,ticket:guest.ticket,lead:guest.lead||false,relay:guest.relay||null,
          checked, marks, exact, facts});

      }
      const heating = 2 + (s.night % 3 === 0 ? 1 : 0) + PLANS[s.plan].heat;
      const cost = heating + s.used + echoes * 3;
      s.warmth = Math.min(18, Math.max(0, s.warmth + 3 + gifts - cost));
      s.trust = Math.min(12, Math.max(0, s.trust + support + (good >= 2 ? 1 : good === 0 ? -1 : 0) - echoes * 3));
      s.saved += good; s.mistakes += echoes;
      s.carry = Math.min(3, Math.min(2, s.checks) + extraChecks);
      const report = { night: s.night, good, echoes, gifts, support, heating, cost, provision: 3,
        carry: s.carry, before, after: { warmth: s.warmth, trust: s.trust }, records };
      const courier=records.find(r=>r.lead);
      report.page=!!courier && courier.exact && courier.human===(courier.decision==='admit');
      if(report.page) s.pages++;
      s.reports.push(report);
      if (s.warmth === 0 || s.trust === 0) s.ending = 'closed';
      else if (s.night === 10) s.ending = s.saved >= 25 && s.mistakes <= 1 ? 'beacon' : s.saved >= 18 ? 'shelter' : 'quiet';
      if (s.ending && s.ending!=='closed' && s.pages===10) s.ending=s.exact===50 && !s.mistakes && s.saved>=25 ? 'atlas' : 'home';
      s.phase = s.ending ? 'ended' : 'review';
    } else if (action.type === 'next') {
      if (s.phase !== 'review') return { ok: false, error: 'phase' };
      delete s.pair;
      s.night++; s.guests = makeNight(s.seed, s.night,s.version); s.marks={}; s.inspected = {}; s.decisions = {};
      s.selected = 0; s.used = 0; s.beds = 0; s.checks = 0; s.plan = null; s.borrowed = false; s.phase = 'prepare';
    } else return { ok: false, error: 'invalid' };
    return { ok: true, changed: true };
  }
  function canonical(action) {
    if (!action || typeof action !== 'object' || Array.isArray(action)) return null;
    const type = action.type;
    // Enum IDs must be primitive strings. Object-key lookup otherwise coerces
    // arrays such as ['ask'] while the recorded evidence still contains an array.
    if (typeof type !== 'string') return null;
    if (type === 'start') return { type, plan: action.plan };
    if (type === 'inspect') return { type, index: action.index, method: action.method };
    if (type === 'decide') return { type, index: action.index, choice: action.choice };
    if (type === 'pair') return {type,a:action.a,b:action.b};
    if (type === 'mark') return {type,index:action.index,key:action.key};
    if (type === 'select') return { type, index: action.index };
    if (['oil', 'settle', 'next'].includes(type)) return { type };
    return null;
  }
  function act(state, action) {
    const cmd = canonical(action); if (!cmd) return { ok: false, error: 'invalid' };
    const result = perform(state, cmd);
    if (result.ok && result.changed) {
      // Browsing and erasable pencil marks must not grow a save without bound.
      if(cmd.type==='select') {
        const prev=state.log.findLastIndex(c=>c.type==='select'||c.type==='next');
        if(state.log[prev]?.type==='select') state.log.splice(prev,1);
        if(cmd.index===0) return result;
      }
      if (cmd.type==='mark') {
        const start=state.log.findLastIndex(c=>c.type==='start');
        const prev=state.log.findLastIndex(c=>c.type==='mark'&&c.index===cmd.index&&c.key===cmd.key);
        if(prev>start) {state.log.splice(prev,1); return result;}
      }
      state.log.push(cmd);
    }
    return result;
  }
  function checksum(text) { let h = 2166136261; for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619); return (h >>> 0).toString(16); }
  function serialize(state) {
    const data = { v: state.version, seed: state.seed, log: state.log };
    return JSON.stringify({ ...data, check: checksum(JSON.stringify(data)) });
  }
  function deserialize(text) {
    try {
      if (typeof text !== 'string' || text.length > 200000) return null;
      const data = JSON.parse(text);
      if (!data || ![1, VERSION].includes(data.v) || !Number.isInteger(data.seed) || data.seed < 0 || data.seed > 0xffffffff || !Array.isArray(data.log) || data.log.length > 2000) return null;
      if (data.check !== checksum(JSON.stringify({ v: data.v, seed: data.seed, log: data.log }))) return null;
      const s = create(data.seed,data.v);
      for (const cmd of data.log) {
        const clean = canonical(cmd);
        if (!clean || JSON.stringify(clean) !== JSON.stringify(cmd)) return null;
        const result = act(s, clean);
        if (!result.ok || !result.changed) return null;
      }
      return s;
    } catch { return null; }
  }
  return Object.freeze({ VERSION, ROUTES, SEALS, TRACES, WORDS, ROLES, PLANS, COSTS, create, act, canPair, publicGuest, proof, relayValue, makeNight, expectedWord, serialize, deserialize });
});
