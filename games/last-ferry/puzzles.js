'use strict';

const FerryPuzzles = (() => {
  const items = {
    fisher: { weight: 55 }, post: { weight: 50 }, artist: { weight: 65 },
    trader: { weight: 75 }, smith: { weight: 60 }, lutist: { weight: 45 },
    tea: { weight: 40, cargo: true }, lantern: { weight: 35, cargo: true }
  };

  const levels = [
    crossing(130, ['fisher', 'artist', 'trader'], ['fisher', 'artist', 'trader'], []),
    crossing(105, ['fisher', 'post', 'tea', 'lantern'], ['fisher'], []),
    crossing(130, ['fisher', 'post', 'artist', 'trader'], ['fisher', 'post'], [['fisher', 'artist']]),
    crossing(125, ['lutist', 'post', 'artist', 'trader'], ['post'], [['lutist', 'post'], ['lutist', 'artist']]),
    crossing(110, ['fisher', 'post', 'smith', 'lutist', 'lantern'], ['fisher', 'post'], [['fisher', 'smith'], ['post', 'lutist']]),
    crossing(140, ['fisher', 'post', 'artist', 'trader', 'tea', 'lantern'], ['trader'], [['fisher', 'post'], ['fisher', 'artist']])
  ];


  // The original six docks keep their manifests and record indices.
  function crossing(capacity, pieces, rowers, pairs, options = {}) {
    const bit = id => 1 << pieces.indexOf(id);
    const mask = ids => ids.reduce((m,id) => m | bit(id), 0);
    const all = (1 << pieces.length) - 1;
    const people = mask(pieces.filter(id => !items[id].cargo));
    const weights = [0];
    for (let i=1; i<=all; i++) weights.push(weights[i & (i-1)] + items[pieces[Math.log2(i & -i)]].weight);
    const rules = [
      ...pairs.map(ids => ({kind:'alone', ids})),
      ...(options.rules || [])
    ].map(r => ({ ...r, a: bit(r.ids[0]), b: bit(r.ids[1]), c:r.ids[2] ? bit(r.ids[2]) : 0 }));
    const unsafe = [];
    for (let bank=0; bank<=all; bank++) {
      unsafe.push(rules.find(r => {
        if (!(bank & r.a)) return false;
        if (r.kind === 'alone') return (bank & people) === (r.a | r.b);
        if (r.kind === 'guard') return (bank & r.b) && !(bank & r.c);
        return !(bank & (r.b | r.c)); // watch: needs either companion
      }));
    }
    const returns = options.returns || rowers;
    return {
      capacity, pieces, rowers, pairs, all, weights, people, rules, unsafe, returns,
      pilots:mask(rowers), returnPilots:mask(returns), forbidden:pairs.map(mask),
      tides:options.tides || [capacity], oil:options.oil || 0
    };
  }

  // F fisher, P post, A artist, T trader, S smith, L lutist, C tea, B lantern.
  // AB: no pair alone, AB+C: if A and B meet C must be there, A>BC: B or C stays with A.
  function chart(roster, pilots, signs, tide, oil=0) {
    const names = code => [...code].map(c => Object.keys(items)['FPATSLCB'.indexOf(c)]);
    const [out, back=out] = pilots.split('/');
    const pairs = [], rules = [];
    for (const sign of signs.split(' ').filter(Boolean)) {
      if (sign.length === 2) pairs.push(names(sign));
      else rules.push({ kind: sign.includes('+') ? 'guard' : 'watch', ids:names(sign.replace(/[+>]/,'')) });
    }
    return crossing(tide[0],names(roster),names(out),pairs,{rules,returns:names(back),tides:tide,oil});
  }

  const routes = [
    ["FPAC","FP","C>PA",[120]],
    ["FPTB","FP","BT+P",[130]],
    ["PLASB","PL","B>LS PA",[110]],
    ["FTASC","FS","TC+F AS",[135]],
    ["ALFTB","LF","B>TA AT+L",[125]],
    ["FPASTC","FP","C>TA AS+P",[130]],
    ["FPTC","FP","",[115,75,125]],
    ["PLATC","PL","C>PT",[125,90,150]],
    ["LFPSC","LP","FL",[100,95,140,80]],
    ["TFPSB","FP","TB+S",[135,85,105]],
    ["AFPLCB","FL","AB+F C>LP",[140,95,115]],
    ["FPTASL","FP","TL+P FS",[135,90,105,130]],
    ["FPLA","FP/PL","",[120]],
    ["LFPST","FL/LP","ST+F",[135]],
    ["FPLBC","PF/FL","B>PL C>FL",[125,95,140]],
    ["FASLTC","SA/SL","TC+S LA",[150,105,130]],
    ["FPTLSB","FP/FL","B>ST PL+S",[130,95,125,115]],
    ["FPLTAS","LP/AP","TP+F SA+L",[150,115,140]],
    ["FPLT","FPL","",[130],9],
    ["FPLSC","FLP","C>LS",[130],11],
    ["PSTAL","LP/PS","TS+P",[140,90,110],16],
    ["ATPFLB","AT/AP","BT+P FA+L",[145,125,150],22],
    ["LSTAPC","LS/LT","CS+T AL+P",[125,95,150],20],
    ["SLPFAC","SL/SP","C>PA FL+S",[145,125,105],24]
  ];
  for (const entry of routes) levels.push(chart(...entry));

  const weight = (l,m) => l.weights[m];
  const dock = (l,s) => s.eastbound ? l.all ^ s.east : s.east;
  const pilots = (l,s) => s.eastbound ? l.pilots : l.returnPilots;
  const limit = (l,s) => l.tides[(s.turn ?? s.history?.length ?? 0) % l.tides.length];
  const cost = (l,s,m) => !l.oil || !m ? 0 : s.eastbound
    ? 2 + Number(weight(l,m)>120) : 1 + Number(weight(l,m)>50);

  function inspect(l,s,m) {
    if (!m) return { error:'empty' };
    if (!Number.isInteger(m) || m<0 || (m & dock(l,s)) !== m) return { error:'wrongShore' };
    const excess = weight(l,m) - limit(l,s);
    if (excess>0) return {error:'over',excess};
    if (!(m & pilots(l,s))) return {error:'noPilot'};
    const east = s.east ^ m;
    const unsafe = l.unsafe[l.all ^ east] || l.unsafe[east];
    if (unsafe) return {
      error: unsafe.kind, pair: unsafe.ids, bank:l.unsafe[l.all ^ east] ? 'west' : 'east'
    };
    const spent = (s.spent || 0) + cost(l,s,m);
    if (spent>l.oil) return {error:'dry'};
    return {east,eastbound:!s.eastbound,turn:(s.turn ?? s.history?.length ?? 0)+1,spent};
  }

  function newGame() {
    return {east:0,eastbound:true,selected:0,turn:0,spent:0,history:[]};
  }

  function sail(l,s) {
    const next = inspect(l,s,s.selected);
    if (next.error) return next;
    const {east,eastbound,selected,turn,spent} = s;
    s.history.push({east,eastbound,selected,turn,spent});
    Object.assign(s,next,{selected:0});
    return next;
  }

  function undo(s) {
    const prior = s.history.pop();
    if (prior) Object.assign(s,prior);
    return Boolean(prior);
  }

  // BFS in layers. For identical banks, direction and tide, earlier visits
  // dominate later visits only if they consumed no more oil.
  function shortest(l,start=newGame()) {
    const key = s => (s.east*2 + Number(s.eastbound))*l.tides.length + (s.turn||0)%l.tides.length;
    const seen = new Map([[key(start),start.spent || 0]]);
    let layer = [start];
    while (layer.length) {
      const nextLayer = new Map();
      let goal;
      for (const s of layer) {
        if (s.east === l.all) {
          if (!goal || goal.spent>s.spent) goal=s;
          continue;
        }
        if (goal) continue;
        const eligible = pilots(l,s);
        for (let m=dock(l,s); m; m=(m-1)&dock(l,s)) {
          if (!(m&eligible) || weight(l,m)>limit(l,s)) continue;
          const n=inspect(l,s,m);
          if (n.error) continue;
          const k = key(n);
          if (seen.get(k)<=n.spent) continue;
          seen.set(k,n.spent);
          nextLayer.set(k,{...n, parent:s, move:m});
        }
      }
      if (goal) {
        const path=[];
        while (goal!==start) { path.unshift(goal.move); goal=goal.parent; }
        return path;
      }
      layer = Array.from(nextLayer.values());
    }
    return null;
  }

  // A draft extends a live position. Never edit the real manifest or ledger,
  // even when a later crossing in the draft is invalid.
  function draft(l,start,moves){
    if(!Array.isArray(moves)||moves.length>5)return null;
    const s={...start,history:[]};
    for(const m of moves){
      if(s.east===l.all||inspect(l,s,m).error)return null;
      s.selected=m;
      sail(l,s);
    }
    return s;
  }
  function replay(l,moves) {
    if (!Array.isArray(moves)) return null;
    const s=newGame();
    for (const m of moves) {
      if (s.east===l.all) return null;
      s.selected=m;
      if (sail(l,s).error) return null;
    }
    return s;
  }

  // Use the local calendar date as a seed. Only publish a solved chart.
  function daily(date) {
    let seed = Number(date.replaceAll('-','')) || 1;
    const pick = str => str[(seed=seed*16807%2147483647)%str.length];
    for (let i=0; i<32; i++) {
      let crew = 'FPATSL', roster = '';
      while (roster.length<5) {
        const person = pick(crew);
        roster += person;
        crew = crew.replace(person,'');
      }
      const [a,b,c,d,e] = roster;
      const f = pick('CB');
      const rule = pick([f+'>'+c+e+' '+d+b+'+'+a, f+b+'+'+c+' '+d+a, d+a+'+'+e+' '+b+c]);
      const l = chart(roster+f, a+b+'/'+a+c, rule, [pick([125,135,145,155]),pick([90,105,120]),pick([115,135,150])],50);
      const route = shortest(l);
      if (!route || route.length<7 || route.length>13) continue;
      l.oil = replay(l,route).spent + pick([0,1,2]);
      return l;
    }
    return chart('PLTAFC','PL/PT','CL+T AP+F',[125,105,150],21);
  }

  return { items, levels, chart, daily, weight, dock, pilots, limit, cost, inspect, newGame, sail, undo, shortest, draft, replay };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = FerryPuzzles;
