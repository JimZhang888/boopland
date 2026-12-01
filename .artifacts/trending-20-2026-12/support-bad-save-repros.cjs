'use strict';
const fs=require('node:fs'),path=require('node:path'),U=require('./review-b-utils.cjs');
const out=[];fs.mkdirSync(path.join(__dirname,'support-save-repros'),{recursive:true});
{
 const E=require(path.join(U.root,'games/room-drafts/engine.js'));let s=E.newGame(1);s=E.action(s,{type:'door',dir:0}).state;
 for(const type of ['toString','constructor','__proto__',['pantry']]){
  const bad=JSON.parse(JSON.stringify(s));bad.pending.cards[0].type=type;const raw=E.serialize(bad),restored=E.restore(raw);let consequence;
  try{if(restored){const result=E.action(restored,{type:'choose',index:0});consequence={accepted:result.ok,steps:result.state.steps,keys:result.state.keys,finite:Number.isFinite(result.state.steps)&&Number.isFinite(result.state.keys),mapType:result.state.map[result.state.pos].type};}}catch(e){consequence={exception:e.message};}
  const filename='room-drafts-'+out.length+'.json';fs.writeFileSync(path.join(__dirname,'support-save-repros',filename),raw);out.push({slug:'room-drafts',field:'pending.cards[0].type',type,restored:!!restored,consequence,repro:filename});
 }
}
{
 const E=require(path.join(U.root,'games/summit-journal/engine.js'));const s=E.newGame(1);E.leaveCamp(s,'balanced');for(const pack of ['toString','constructor','__proto__',['balanced'],[['balanced']]]){
  const bad=JSON.parse(JSON.stringify(s));bad.checkpoint.pack=pack;const raw=E.serialize(bad),restored=E.load(raw);let consequence;
  try{if(restored){E.rescue(restored);consequence={pack:restored.checkpoint.pack,phase:restored.phase,inventory:restored.inventory,primitiveString:typeof restored.checkpoint.pack==='string'};}}catch(e){consequence={exception:e.message};}
  const filename='summit-journal-'+out.length+'.json';fs.writeFileSync(path.join(__dirname,'support-save-repros',filename),raw);out.push({slug:'summit-journal',field:'checkpoint.pack',pack,restored:!!restored,consequence,repro:filename});
 }
}
fs.writeFileSync(path.join(__dirname,'support-bad-save-results.json'),JSON.stringify(out,null,2));console.log(JSON.stringify(out,null,2));
