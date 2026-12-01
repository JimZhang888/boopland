// Reproducible offline authoring tool. Runtime never generates or fetches levels.
const fs = require('node:fs');
const path = require('node:path');
const E = require('../engine.js');
let seed = 0x50c7e715;
const random = () => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return (seed >>> 0) / 4294967296; };
const int = n => Math.floor(random() * n);
const bins = Array.from({length: 26}, () => []);
const signatures = new Set();
function candidate() {
  const vehicles = [{id:'X',axis:'h',lane:2,length:2,position:int(3)}];
  const used = new Set([2*6+vehicles[0].position,2*6+vehicles[0].position+1]);
  const desired = 10 + int(5);
  for (let j=0;j<120 && vehicles.length<desired;j++) {
    const axis = int(2) ? 'h' : 'v', length = random()<0.24 ? 3 : 2, lane=int(6), position=int(7-length);
    if(axis==='h'&&lane===2) continue;
    const cells=Array.from({length},(_,k)=>axis==='h'?lane*6+position+k:(position+k)*6+lane);
    if(cells.some(c=>used.has(c))) continue;
    cells.forEach(c=>used.add(c));
    vehicles.push({id:String.fromCharCode(64+vehicles.length),axis,lane,length,position});
  }
  return {vehicles};
}
const wanted = [3,4,4,5,5,6,7,7,8,8,9,10,10,11,11,12,13,14,14,15,16,17,18,19,20,20,21,22,23,23];
let attempts=0;
while(attempts++ < 30000) {
  const level=candidate();
  const result=E.solve(level,undefined,{limit:60000});
  if(!result.solvable) continue;
  const n=result.moves.length;
  if(n<3||n>25||bins[n].length>=3) continue;
  const signature=JSON.stringify(level.vehicles);
  if(signatures.has(signature))continue;
  signatures.add(signature);
  bins[n].push({...level,optimal:n,solution:result.moves,searchStates:result.explored});
  if(attempts%100===0)console.log('attempt',attempts,'found',bins.map((b,i)=>b.length?`${i}:${b.length}`:'').filter(Boolean).join(' '));
  if(wanted.every(n=>bins[n].length>=wanted.filter(x=>x===n).length))break;
}
console.log('attempts',attempts,'bins',bins.map((b,i)=>b.length?`${i}:${b.length}`:'').filter(Boolean).join(' '));
const selected=[];
for(const n of wanted){if(!bins[n].length)throw new Error(`Missing difficulty ${n}`);selected.push(bins[n].shift());}
// A sparse opening teaches the two axes before introducing crowded layouts.
const opening={vehicles:[
  {id:'X',axis:'h',lane:2,length:2,position:0},
  {id:'A',axis:'v',lane:2,length:2,position:1},
  {id:'B',axis:'v',lane:4,length:2,position:2},
  {id:'C',axis:'h',lane:5,length:3,position:2}
]};
const openingSolution=E.solve(opening);
selected[0]={...opening,optimal:openingSolution.moves.length,solution:openingSolution.moves,searchStates:openingSolution.explored};
selected.forEach((l,i)=>{l.id=`p${String(i+1).padStart(2,'0')}`;l.chapter=Math.floor(i/6);});
fs.writeFileSync(path.join(__dirname,'../levels.js'),`/* 30 authored boards, seeded source: 0x50c7e715. One slide = one move, including exit. */\n(function(root){\n  const levels = ${JSON.stringify(selected,null,2)};\n  if(typeof module==='object'&&module.exports)module.exports=levels;else root.PocketTrafficLevels=levels;\n})(typeof globalThis!=='undefined'?globalThis:this);\n`);
