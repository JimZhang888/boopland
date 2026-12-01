/* Deterministic authoring tool. Emits static level data; never runs in the game. */
const fs = require('node:fs');
const E = require('./engine.js');
function random(seed) { return () => { seed |= 0; seed = seed + 0x6d2b79f5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const scenes = [
  [[0,0],[1,0],[3,0],[4,0],[0,1],[1,1],[3,1],[4,1]],
  [[0,0],[1,0],[3,0],[4,0],[0,1],[1,1],[3,1],[4,1]],
  [[0,0],[1,0],[2,0],[0,1],[2,1],[0,2],[1,2],[2,2]],
  [[0,0],[1,0],[2,0],[3,0],[0,1],[1,1],[2,1],[3,1]]
];
const sizes = [[3,4,5,5,6,6,7,8],[5,5,6,6,7,7,8,8],[6,6,7,7,8,8,8,8],[7,7,8,8,8,8,8,8]];
const levels = [];
for (let id = 0; id < 32; id++) {
  const scene = Math.floor(id / 8), stage = id % 8, seed = 719021 + id * 1823, rng = random(seed);
  const seats = scenes[scene].map(([x,y], i) => ({ x,y,table: scene === 2 ? (y === 0 ? 'A' : 'B') : x < (scene === 3 ? 2 : 2) ? 'A' : 'B', window: scene === 2 ? x === 0 || x === 2 : x === 0 || x === (scene === 3 ? 3 : 4), aisle: scene === 2 ? x === 1 || y === 1 : scene === 3 ? x === 1 || x === 2 : x === 1 || x === 3, noise: (id >= 6) && i === [2,7,6,0][scene], scent: (id >= 12) && i === [7,0,2,7][scene] }));
  const n = sizes[scene][stage];
  let witness = seats.map((_, i) => i);
  for (let j = witness.length - 1; j > 0; j--) { const k = Math.floor(rng() * (j+1)); [witness[j],witness[k]] = [witness[k],witness[j]]; }
  witness = witness.slice(0, n);
  const people = Array.from({length:n}, (_, i) => ({ name:i, noisy: id >= 7 && i === (id + 2) % n, scented: id >= 13 && i === (id + 4) % n, rules:[] }));
  const level = { id, scene, stage, seed, par:n+4, seats, people };
  const types = id < 2 ? ['window','aisle'] : id < 4 ? ['window','aisle','neighbor','apart'] : id < 6 ? ['window','aisle','neighbor','apart','near','far'] : id < 8 ? ['window','aisle','neighbor','apart','near','far','quiet'] : id < 12 ? ['window','aisle','neighbor','apart','together','separate','table','quiet'] : ['window','aisle','front','back','neighbor','apart','near','far','together','separate','table','quiet','fresh'];
  const candidates = people.map((p,i) => {
    const list=[];
    for (const type of types) {
      if (['neighbor','apart','near','far','together','separate'].includes(type)) {
        for(let target=0;target<n;target++) if(target!==i) list.push({type,target});
      } else if(type==='table') { list.push({type,table:'A'},{type,table:'B'}); }
      else list.push({type});
    }
    return list.filter(r => E.evaluateRule(level,witness,i,r).ok).sort(() => rng()-.5);
  });
  // Each chapter introduces specific mechanics through an authored rule palette.
  const featured = id===0 ? 'window' : id===1 ? 'aisle' : id===2 ? 'neighbor' : id===3 ? 'apart' : id===4 ? 'near' : id===5 ? 'far' : id===6 || id===7 ? 'quiet' : id===8 ? 'together' : id===9 ? 'separate' : id===10 ? 'table' : id===11 ? 'together' : id===12 || id===13 ? 'fresh' : id===14 ? 'front' : id===15 ? 'back' : ['far','quiet','fresh','neighbor','together','separate','near','table'][stage];
  const fi = candidates.findIndex(list => list.some(r=>r.type===featured));
  if(fi>=0) people[fi].rules.push(candidates[fi].find(r=>r.type===featured));
  for(let i=0;i<n;i++) if(!people[i].rules.length) {
    // Early lessons use simple spatial anchors; later guests form a relation chain.
    people[i].rules.push(candidates[i].find(r => id < 2 ? ['window','aisle'].includes(r.type) : r.target !== undefined) || candidates[i][0]);
  }
  let count = E.solve(level).length;
  const goal = id < 2 ? 2000 : id < 6 ? 40 : id < 16 ? 8 : id < 24 ? 3 : 1;
  while(count > goal) {
    let best=null;
    for(let i=0;i<n;i++) {
      if(people[i].rules.length >= 3) continue;
      for(const rule of candidates[i]) {
        if(people[i].rules.some(r=>r.type===rule.type)) continue;
        people[i].rules.push(rule);
        const next=E.solve(level).length;
        people[i].rules.pop();
        if(next<count && (!best || next<best.count)) best={i,rule,count:next};
      }
    }
    if(!best) break;
    people[best.i].rules.push(best.rule); count=best.count;
  }
  if(!count) throw Error('unsolvable ' + id);
  console.log(`${id+1}: ${n} guests, ${people.reduce((a,p)=>a+p.rules.length,0)} wishes, ${count} solutions`);
  levels.push(level);
}
fs.writeFileSync(__dirname + '/levels.js', '/* 32 fixed, original seating puzzles. Generated once by author-levels.cjs. */\n(function(root){\nconst levels = ' + JSON.stringify(levels) + ';\nif(typeof module === "object" && module.exports) module.exports=levels; else root.SeatHarmonyLevels=levels;\n})(typeof globalThis !== "undefined" ? globalThis : this);\n');
