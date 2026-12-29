'use strict';
// Run with Node to curate the static level book after rule changes.
const S = require('../engine.js'), rand = S.rng(895722), fs = require('node:fs');
const campaign = [
  '1: 0:0 :1 2:2 | 00 11',
  '1:0 2:2 01:1 0:2 | 01 10 22',
  '0:12 2:0 1:2 12:01 | 10 12 02',
];
function firstSteps(level) {
  return S.replay(level).moves.map((m,i) => m.blocked ? -1 : m.gain);
}
function diverse(level, result) {
  const {route} = result;
  return new Set(route).size >= Math.min(3, level.seeds.length-1) && !/(.)\1\1/.test(route) &&
    firstSteps(level).filter(score => score >= 0).length > 1 &&
    level.seeds.every((pair,i) => !i || String(pair) !== String(level.seeds[i-1])) &&
    level.field.every(pair => pair[0].length + pair[1].length >= 1) &&
    level.field.reduce((a, p) => a + p.flat().length, 0) <= 18;
}

for (let i = 3; i < 48; i++) {
  let pool = [];
  const chapter = Math.floor(i / 12), off = i % 12;
  const steps = 3 + Math.floor(i / 10);
  for (let k = 0; k < 2000 && pool.length < 5; k++) {
    const level = S.generate(rand, steps, chapter === 0 || (chapter === 1 && off < 4) ? 1 : 2, chapter < 2 ? 3 : 4);
    const result = S.solve(level), start = firstSteps(level);
    if (!diverse(level, result) || result.best < steps * 1.6 || result.ways > (i < 12 ? 3 : 1)) continue;
    if (chapter && (result.count < 3 || result.count > 4**steps * .62)) continue;
    const route = S.replay(level, result.route);
    if (chapter >= 2 && route.baskets < 1) continue;
    if (chapter === 1 && route.peak < 3) continue;
    if (chapter === 3 && route.peak < 3 && route.baskets < 2) continue;
    const tricky = start[result.route[0]-1] < Math.max(...start);
    pool.push({ level, value: result.best + route.baskets + route.peak + (chapter && off%3 && tricky ? 6 : 0) });
  }
  if (!pool.length) throw Error(i);
  campaign.push(S.encode(pool.sort((a,b) => b.value - a.value)[0].level));
}
const pairs = [['012:12 01:201 12:010 20:21 | 00 12 01 22', 2, 1, 0]];
for(let i = 1; i < 12; i++){
  const size = 4 + Math.floor(i/4);
  for(let k = 0; k < 3000; k++) {
    const a = S.generate(rand, size, 2, i > 5 ? 4 : 3), ar = S.solve(a);
    if (!diverse(a, ar) || ar.ways !== 1 || ar.count < 3 || ar.best < size*1.65) continue;
    const index = size - 1 - rand(size-2), side = (i + 1)%2;
    let value = -1;
    for(let v=0;v<(i > 5 ? 4 : 3);v++){
      if(a.seeds[index][side] === v) continue;
      const b = S.modified(a, index, side, v), br = S.solve(b);
      if (br.ways !== 1 || br.count < 2 || br.best < size*1.45 || ar.route[0] === br.route[0] || !diverse(b, br)) continue;
      value = v;
      break;
    }
    if(value<0) continue;
    pairs.push([S.encode(a), index, side, value]);
    break;
  }
  if (pairs.length !== i+1) throw Error('pair '+i);
}
// In every rotation puzzle the best unrestricted strategy would re-use a
// plot immediately. Retain multiple finishes but only one maximum route.
const rotation=[],random=S.rng(301138);
for(let i=0;i<36;i++){
  const steps=3+Math.floor(i/8);
  for(let k=0;k<5000;k++){
    const level=S.generate(random,steps,i<8?1:2,i<12?3:4);
    const run=S.solve({...level,rotation:true});
    if(run.count<2||run.ways!==1||run.best<steps*1.3||!diverse(level,run))continue;
    const base=S.solve(level);
    if(base.best<=run.best||i>=12&&!S.replay(level,run.route).baskets)continue;
    if(i>=20&&i%3===0&&(firstSteps(level)[run.route[0]-1]===Math.max(...firstSteps(level))))continue;
    const code=S.encode(level);
    if(rotation.includes(code)||campaign.includes(code))continue;
    rotation.push(code);break;
  }
  if(rotation.length!==i+1)throw Error('rotation '+i);
}
fs.writeFileSync(require('node:path').join(__dirname, '../levels.js'),
  '// Built by tests/build-levels.cjs. Each A/B pair edits exactly one seed end.\n' +
  'const Gardens = {\n  campaign: [\n    ' + campaign.map(s => JSON.stringify(s)).join(',\n    ') +
  '\n  ],\n  pairs: [\n    ' + pairs.map(s => JSON.stringify(s)).join(',\n    ') +
  '\n  ],\n  rotation: [\n    ' + rotation.map(s => JSON.stringify(s)).join(',\n    ') +
  '\n  ]\n};\nif (typeof module === "object") module.exports = Gardens;\n');
