/* Integer beats. A route names arrival beats in physical junction order, A to D.
   Cars occupy a junction only in the middle of that beat. Departure changes the
   entire pink route. Each linked switch advances every letter on its label. */
(() => {
  'use strict';
  const parse = s => [...s].map(c => +c - 1);
  const letters = 'ABCD';
  function street([cycle, span, start, outbound, inbound, buses, wires = '', flex = false]) {
    const n = buses.length;
    const controls = wires ? wires.split(' ') : [...letters.slice(0,n)];
    const shifts = controls.map(word => [...word].map(c => letters.indexOf(c)));
    if (flex) shifts.push([n]);
    const routes = [];
    for (let departure = 0; departure < (flex ? cycle : 1); departure++) {
      const fleet = [], ticks = [], cells = Array.from({length:n}, () => Array.from({length:cycle}, () => []));
      function add(kind, order, beats) {
        const id = fleet.length;
        const events = order.map(j => {
          const time = beats[j], slot = time % cycle;
          const e = {kind, id, j, time, slot};
          (ticks[time] ||= []).push(e);
          cells[j][slot].push(e);
          return e;
        });
        fleet.push({kind, id, events});
      }
      const forward = Array.from({length:n},(_,i)=>i);
      if (outbound) outbound.split(' ').forEach(s => add('car', forward, parse(s)));
      if (inbound) inbound.split(' ').forEach(s => add('van', forward.slice().reverse(), parse(s).map(v=>v+departure)));
      buses.forEach((s,j)=>parse(s).forEach(time => add('bus',[j],{[j]:time})));
      const allowed = cells.map(row => row.map((_,phase) => row.every((group,k) =>
        group.every(e => ((k-phase+cycle)%cycle < span) === (e.kind !== 'bus')))));
      routes.push({fleet,ticks,cells,allowed});
    }
    const initial = parse(start);
    const open = (state,j,time) => (time+cycle-state[j]) % cycle < span;
    const route = state => routes[state[n] || 0];
    const pass = (state,e) => open(state,e.j,e.time) === (e.kind !== 'bus');
    function inspect(state) {
      const schedule = route(state), waits = [];
      schedule.ticks.forEach(events => events.forEach(e => { if (!pass(state,e)) waits.push(e); }));
      return {...schedule, waits, first:waits[0]};
    }
    function move(state,key,amount=1) {
      const out = state.slice();
      for (const j of shifts[key]) out[j] = (state[j]+cycle+amount) % cycle;
      return out;
    }
    // Reverse breadth-first search from every no-stop plan, including tied
    // solutions. Missing distances are unreachable from a solvable plan.
    const encode = state => state.reduce((v,k)=>v*cycle+k,0);
    const distances = new Int16Array(cycle**initial.length).fill(-1);
    const queue = [];
    for (let code=0;code<distances.length;code++) {
      const s = initial.map((_,i)=>Math.floor(code / cycle**(initial.length-1-i)) % cycle);
      if (route(s).allowed.every((mask,j)=>mask[s[j]])) {
        distances[code] = 0;
        queue.push(s);
      }
    }
    const distance = s => distances[encode(s)];
    for(let k=0;k<queue.length;k++) {
      const s=queue[k];
      shifts.forEach((_,key)=>{
        const prev=move(s,key,-1), code=encode(prev);
        if (distances[code] < 0) {
          distances[code]=distance(s)+1;
          queue.push(prev);
        }
      });
    }
    const hint = s => shifts.findIndex((_,i)=>distance(move(s,i))===distance(s)-1);
    return {cycle,span,initial,n,controls,shifts,flex,open,pass,inspect,move,distance,hint,par:distance(initial)};
  }
  const puzzles = [
    [4,2,'14','12','',['3','4']],
    [4,2,'111','123 234','',['3','4','1']],
    [4,2,'211','','321 432',['1','4','3']],
    [4,2,'4123','1234 2345','',['34','4','12','2']],
    [4,2,"333","135","",["23","1","4"]],
    [5,2,"3224","","6421",["3","1","5","2"]],
    [5,3,"111","124 346","",["5","5","3"]],
    [6,3,"1153","1234 3456","",["56","6","2","13"]],
    [4,2,"323","135","531",["3","2","23"]],
    [5,3,"4241","1234","4321",["3","5","4","3"]],
    [6,3,"5665","1246","6421",["45","6","5","24"]],
    [6,4,"5266","1357 3579","6541",["4","1","23","6"]],
    [4,2,"4423","123","321",["4","34","2"],"",true],
    [5,3,"12322","1245","5421",["4","3","1","1"],"",true],
    [6,3,"46624","1234","7531",["2","1","5","2"],"",true],
    [6,4,"62435","1357 3579","4321",["5","16","3","5"],"",true],
    [4,2,"433","123 234","",["34","4","2"],"AB B C"],
    [5,3,"4433","1245","5421",["3","1","1","2"],"AB BC C D"],
    [5,2,"1543","1357","",["3","25","2","3"],"AB B CD DA"],
    [6,4,"5344","1357 3579","6541",["45","1","3","45"],"AB BC CD DA"],
    [4,2,"12234","1234","4321",["2","1","14","3"],"AB B CD D",true],
    [5,3,"45345","1245","4321",["2","5","1","3"],"AB BC CD D",true],
    [6,3,"55346","1234","7531",["34","5","1","15"],"AD BC C DC",true],
    [6,4,"53555","1357 3579","6541",["6","1","23","4"],"AB BC CD DA",true],
  ];
  window.GreenWave = {street,puzzles};
})();


