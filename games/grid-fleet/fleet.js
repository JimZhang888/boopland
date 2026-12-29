// Pure rules. A player (including the computer) sees only the public board and their reports.
const GridFleet = (() => {
  'use strict';
  const shapes = {
    jade: ['####'], blue: ['###'], olive: ['##'],
    elbow: ['##','#.'], hook: ['###','#..'], tee: ['###','.#.'],
    step: ['.##','##.']
  };
  const pick = (list, random) => list[Math.floor(random() * list.length)];

  function rotations(rows) {
    const result = [];
    let cells = rows.flatMap((row,y) => [...row].flatMap((v,x) => v === '#' ? [[x,y]] : []));
    for (let r=0; r<4; r++) {
      cells.sort(([x,y],[a,b]) => y-b || x-a);
      const anchor = cells[0][0];
      const offsets = cells.map(([x,y]) => [x-anchor,y]);
      if (!result.some(o => JSON.stringify(o) === JSON.stringify(offsets))) result.push(offsets);
      const bottom = Math.max(...cells.map(c => c[1]));
      cells = cells.map(([x,y]) => [bottom-y,x]);
    }
    return result;
  }

  function board(size, names, rocks) {
    const blocked = new Set(rocks);
    const inside = c => Number.isInteger(c) && c>=0 && c<size*size;
    const water = Array.from({length:size*size}, (_,i)=>i).filter(c=> !blocked.has(c));
    const forms = names.map(name => rotations(shapes[name]));
    const lengths = Object.freeze(forms.map(f => f[0].length));
    function offsets(i,r) { return forms[i]?.[Number(r)] || []; }
    function footprint(i,bow,r) {
      if (!inside(bow)) return [];
      const body = [];
      for (const [dx,dy] of offsets(i,r)) {
        const x = bow%size + dx, c = bow+dx+dy*size;
        if (x<0 || x>=size || !inside(c)) return [];
        body.push(c);
      }
      return body;
    }
    const rotation = s => s.r ?? Number(s.vertical);
    const body = (s,i) => footprint(i,s.bow,rotation(s));
    function placement(fleet,i,bow,r) {
      const cells = footprint(i,bow,r);
      if (!cells.length) return 'edge';
      if (cells.some(c => blocked.has(c))) return 'rock';
      return fleet.some((s,j)=>j!==i && s && body(s,j).some(c=>cells.includes(c))) ? 'overlap' : 'ok';
    }
    const options = forms.map((f,i) => water.flatMap(bow=> f.flatMap((_,r)=>{
      const cells = footprint(i,bow,r);
      return cells.length && cells.every(c=>!blocked.has(c)) ? [{bow,r,cells}] : [];
    })));
    function valid(fleet) {
      return Array.isArray(fleet) && fleet.length === names.length &&
        names.every((_,i)=> {
          const s = fleet[i];
          return !!s && (Number.isInteger(s.r) || (s.r===undefined && typeof s.vertical==='boolean')) &&
            placement(fleet,i,s.bow,rotation(s))==='ok';
        });
    }
    function randomFleet(random=Math.random) {
      const used = new Set();
      return options.map(list=>{
        const {bow,r,cells} = pick(list.filter(p=>p.cells.every(c=>!used.has(c))),random);
        cells.forEach(c=>used.add(c));
        return {bow,r,vertical:!!r};
      });
    }
    // A turn clockwise can slide the anchor away from a blocked edge.
    function rotate(fleet,i) {
      const s = fleet[i], r = (rotation(s)+1)%forms[i].length;
      const dist = p => Math.abs(p.bow%size-s.bow%size) + Math.abs(Math.floor(p.bow/size)-Math.floor(s.bow/size));
      const next = options[i].filter(p=>p.r===r && placement(fleet,i,p.bow,r)==='ok')
        .sort((a,b)=>dist(a)-dist(b))[0];
      return next ? {bow:next.bow,r} : null;
    }
    const neighbors = c => [c-1,c+1,c-size,c+size].filter(x=>inside(x) && Math.abs(x%size-c%size)<=1);
    function chooseShot(history,random=Math.random,skill=1) {
      const marked = new Set(history.map(p=>p.cell));
      const open = water.filter(c=>!marked.has(c));
      if (!skill) return pick(open,random);
      const done = history.filter(p=>p.kind==='sunk');
      const sunk = new Set(done.flatMap(p=>p.sunkCells));
      const hits = new Set(history.filter(p=>p.kind==='hit' && !sunk.has(p.cell)).map(p=>p.cell));
      const scores = new Map();
      const add = (c,n)=>scores.set(c,(scores.get(c)||0)+n);
      if (skill===2) {
        const unavailable = new Set([...marked].filter(c=>!hits.has(c)));
        options.forEach((list,i)=>{
          if (done.some(p=>same(p.sunkCells,i))) return;
          for (const {cells} of list) {
            if (cells.some(c=>unavailable.has(c))) continue;
            const count = cells.filter(c=>hits.has(c)).length;
            for (const c of cells) if (!marked.has(c)) add(c, count ? 40*count*count : 1);
          }
        });
      } else {
        for (const c of hits) {
          for (const next of neighbors(c)) {
            if (marked.has(next) || blocked.has(next)) continue;
            const opposite = 2*c-next;
            add(next, neighbors(c).includes(opposite) && hits.has(opposite) ? 3 : 1);
          }
        }
      }
      const best = Math.max(...scores.values());
      return pick(scores.size ? open.filter(c=>scores.get(c)===best) : open,random);
    }
    function same(cells,i) {
      return options[i].some(p=>p.cells.length===cells.length && p.cells.every(c=>cells.includes(c)));
    }

    // Local feasibility only. Another ship might account for any open hit.
    function fits(history,i,lines) {
      const excluded = new Set(history.flatMap(p=>p.sunkCells || (p.kind==='miss'?[p.cell]:[])));
      const known = new Set(history.map(p=>p.cell));
      if (history.some(p=>p.sunkCells && same(p.sunkCells,i))) return [];
      return options[i].filter(({cells})=>{
        if (cells.some(c=>excluded.has(c)) || cells.every(c=>known.has(c))) return false;
        if (!lines) return true;
        const rows=lines.rows.slice(),cols=lines.cols.slice();
        for (const c of cells) {
          if (known.has(c)) continue;
          if (--rows[Math.floor(c/size)]<0 || --cols[c%size]<0) return false;
        }
        return true;
      });
    }

    function createMatch(home,away,solo=false) {
      if (!valid(home) || !valid(away)) throw new Error('Invalid fleet placement');
      const charts = [away,home].map(f=>f.map(body));
      const logs = [[],[]];
      let turn=0, winner=null;
      function play(side,cell) {
        if (winner!==null || side!==turn || !inside(cell) || blocked.has(cell)) return null;
        const log = logs[side];
        if (log.some(p=>p.cell===cell)) return null;
        const ship = charts[side].find(cells=>cells.includes(cell));
        const report = {cell,kind:ship?'hit':'miss'};
        if (ship && ship.every(c=>c===cell || log.some(p=>p.cell===c))) {
          report.kind='sunk';
          report.sunkCells=Object.freeze(ship.slice());
        }
        log.push(Object.freeze(report));
        if (log.filter(p=>p.kind==='sunk').length===names.length) winner=side;
        else if (!solo) turn=1-side;
        return report;
      }
      return Object.freeze({
        get winner(){return winner;}, get turn(){return turn;},
        history(side){return logs[side].slice();},
        play, fire(cell){return play(0,cell);},
        reply(random=Math.random,skill=1){
          if (turn!==1 || winner!==null) return null;
          return play(1,chooseShot(logs[1].slice(),random,skill));
        }
      });
    }
    return Object.freeze({size,names,rocks,water,forms,lengths,offsets,footprint,body,placement,options,
      valid,randomFleet,rotate,same,fits,chooseShot,createMatch});
  }

  const boards = [
    board(8,['jade','blue','olive'],[]),
    board(6,['blue','elbow','olive'],[8,27]),
    board(8,['hook','jade','elbow','olive'],[9,14,26,29,34,37,49,54]),
    board(9,['tee','step','blue','elbow','olive'],[4,12,14,27,35,37,43,45,53,66,68,76])
  ];
  // Chart, pieces [anchor, rotation], public opening moves.
  const puzzles = [
    [1,[[13,1],[28,2],[10,1]],[33,19,34,25,10,30,3,0,1,7,20]],
    [1,[[23,1],[11,2],[28,1]],[23,16,11,4,13,21,18]],
    [1,[[13,1],[6,0],[3,0]],[3,24,10]],
    [0,[[34,0],[58,0],[30,1]],[30,38,37,58,35,13,16,4,5,46,21]],
    [0,[[11,0],[26,0],[8,1]],[11,13,27,44,17,55,0]],
    [0,[[28,1],[33,1],[59,0]],[36,43,47]],
    [2,[[35,3],[7,1],[39,2],[56,0]],[47,43,46,52,51,31,35,11,60,25,21,40,44]],
    [2,[[41,1],[59,0],[38,0],[55,1]],[41,42,46,61,59,45,3,32,22]],
    [2,[[10,0],[2,0],[19,3],[40,1]],[5,10,4,42,45]],
    [3,[[15,3],[11,1],[73,0],[1,2],[61,0]],[74,20,25,75,15,24,1,11,64,34,60,77,23,50]],
    [3,[[56,1],[23,0],[48,0],[61,3],[2,0]],[31,50,64,65,24,49,55,78,63,36]],
    [3,[[29,0],[40,1],[54,0],[47,1],[79,0]],[80,40,29,56,63,0]]
  ];
  function remaining(b,fleet,history) {
    const n=b.size, rows=Array(n).fill(0), cols=rows.slice();
    const known=new Set(history.map(p=>p.cell));
    for (const c of fleet.flatMap(b.body)) if (!known.has(c)) {
      rows[Math.floor(c/n)]++;
      cols[c%n]++;
    }
    return {rows,cols};
  }
  // Build a fresh chart with a proof of a no-guess route. The simulated
  // solver only uses public information. When it stalls, add a water clue
  // to the opening, never a free hit or a solution marker for the player.
  function practice(level,seed) {
    const [map]=puzzles[level], b=boards[map], n=b.size;
    const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    const fleet=b.randomFleet(random).map(({bow,r})=>({bow,r}));
    const trial=b.createMatch(fleet,fleet,true), known=[];
    const hull=fleet.flatMap(b.body);
    const clue=cell=>{known.push(cell);trial.fire(cell);};
    for (let k=0; k<3-level%3; k++) clue(pick(hull.filter(c=>!known.includes(c)),random));
    while (trial.winner===null) {
      const log=trial.history(0), seen=new Set(log.map(h=>h.cell));
      const lines=remaining(b,fleet,log);
      const open=new Set(), sure=new Set();
      for (const i of b.names.keys()) {
        const fits=b.fits(log,i,lines);
        for (const p of fits) for (const c of p.cells) if (!seen.has(c)) open.add(c);
        for (const c of fits[0]?.cells || []) {
          if (!seen.has(c) && fits.every(p=>p.cells.includes(c))) sure.add(c);
        }
      }
      let narrow=null, gap=Infinity;
      for (let axis=0; axis<2; axis++) for (let i=0; i<n; i++) {
        const need=(axis ? lines.cols : lines.rows)[i];
        if (!need) continue;
        const cells=[...open].filter(c=>(axis ? c%n : Math.floor(c/n))===i);
        if (cells.length===need) cells.forEach(c=>sure.add(c));
        else if (cells.length-need<gap) { narrow=cells;gap=cells.length-need; }
      }
      if (sure.size) {
        for (const c of sure) trial.fire(c);
      } else {
        // A line with the least slack needs the fewest extra clues.
        clue(pick(narrow.filter(c=>!hull.includes(c)),random));
      }
    }
    return {fleet,known};
  }
  // Medals are independent of the current fleet, shot transcript and pencil notes.
  function records(raw) {
    const valid = (n,max)=>Number.isInteger(n) && n>=0 && n<max;
    const played=valid(raw?.played,1e8)?raw.played:0;
    const wins=valid(raw?.wins,played+1)?raw.wins:0;
    const stars=puzzles.map((_,i)=>valid(raw?.stars?.[i],3)?raw.stars[i]:0);
    return {played,wins,stars};
  }
  function notes(raw,board) {
    return [0,1].map(i=>Array.isArray(raw?.[i])
      ? [...new Set(raw[i].slice(0,board.size**2).filter(c=>board.water.includes(c)))] : []);
  }
  return Object.freeze({...boards[0],boards,puzzles,remaining,practice,records,notes});
})();
