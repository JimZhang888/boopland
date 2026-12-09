'use strict';
const fs=require('node:fs'),path=require('node:path'),E=require('./engine.js');
const levels=[
  {n:5,walls:[6,7,12],start:[20],goals:[4],par:2},
  {n:5,walls:[2,12,18],start:[20],goals:[13],par:4}
];
levels[1].par=E.search(levels[1]).route?.length;
if(!levels[1].par)throw new Error('Tutorial cannot be solved');
for(let i=2;i<48;i++){
  const ch=Math.floor(i/12),n=[5,6,6,7][ch],count=ch<2?2:3;
  const min=[3+Math.floor(i/3),7+Math.floor((i-12)/3),10+Math.floor((i-24)/3),13+Math.floor((i-36)/3)][ch];
  const level=E.generate(20261209+i*7919,n,count,min,min+2);levels.push(level);
}
fs.writeFileSync(path.join(__dirname,'levels.js'),'(function(root){const levels='+JSON.stringify(levels)+';if(typeof module==="object"&&module.exports)module.exports=levels;else root.GlidePostLevels=levels;})(typeof window==="object"?window:globalThis);\n');
console.log(JSON.stringify(levels.map((l,i)=>({level:i+1,n:l.n,couriers:l.start.length,par:l.par}))));
