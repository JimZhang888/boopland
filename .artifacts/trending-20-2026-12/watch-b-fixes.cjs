'use strict';
const fs=require('node:fs'),path=require('node:path'),U=require('./review-b-utils.cjs');
async function main(){for(;;){const r=JSON.parse(fs.readFileSync(U.reportPath,'utf8')),ready=[];for(const game of r.games){const f=(game.findings||[]).find(f=>f.confirmed&&f.resolution!=='verified_fixed');if(!f)continue;try{const d=JSON.parse(fs.readFileSync(path.join(U.root,'games',game.slug,'delivery.json'),'utf8'));if(/^complete/.test(d.status)&&U.hash(path.join(U.root,'games',game.slug,'engine.js'))!==f.sourceEngineSha256)ready.push({slug:game.slug,delivery:d});}catch{}}if(ready.length){console.log(JSON.stringify(ready,null,2));return;}await new Promise(resolve=>setTimeout(resolve,45000));}}
main().catch(e=>{console.error(e);process.exitCode=1;});
