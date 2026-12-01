'use strict';
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'../..');
const plan=JSON.parse(fs.readFileSync(path.join(__dirname,'plan.json'),'utf8'));
const complete=d=>/^(complete|completed)$/i.test(d?.status||d?.state||'')||d?.complete===true||d?.completed===true;
function ready(){
 const report=JSON.parse(fs.readFileSync(path.join(__dirname,'rule-review-b.json'),'utf8'));
 return plan.games.filter(g=>g.number>=11).flatMap(g=>{
  const status=report.games.find(x=>x.slug===g.slug)?.status;if(status!=='pending_delivery')return [];
  try{const f=path.join(root,'games',g.slug,'delivery.json');const d=JSON.parse(fs.readFileSync(f,'utf8'));return complete(d)?[{number:g.number,slug:g.slug,delivery:d}]:[];}catch{return [];}
 });
}
async function main(){for(;;){const found=ready();if(found.length){console.log(JSON.stringify({ready:found},null,2));return;}await new Promise(r=>setTimeout(r,45000));}}
main().catch(e=>{console.error(e);process.exitCode=1;});
