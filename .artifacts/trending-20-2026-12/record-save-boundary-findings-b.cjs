'use strict';
const fs=require('node:fs'),path=require('node:path'),U=require('./review-b-utils.cjs');
const boundary=JSON.parse(fs.readFileSync(path.join(__dirname,'save-boundary-results-b.json'),'utf8'));
const descriptions={
 'night-guestbook':{id:'night-save-array-command-id',severity:'P2',impact:'A checksummed command log with method [ask] restores, spends one check, but the public word remains unread because array identity never equals the UI string. Plan arrays also persist.',fix:'Require typeof action.plan/method === string before Object.hasOwn, including canonical replay. Reject malformed saved commands rather than coercing their keys.'},
 'stack-village':{id:'stack-save-array-card-type',severity:'P2',impact:'A card with type [meadow] restores but is invisible to ordinary count(state, meadow), causing inconsistent inventory/recipe interpretation.',fix:'Require each card.type to be a primitive string before TYPES own-key lookup; use the same boundary guard for any similarly saved recipe IDs.'},
 'sky-traffic':{id:'sky-save-array-aircraft-type',severity:'P3',impact:'Aircraft type [swift] survives deserialization. Motion currently remains finite because lookup coerces the array, but the documented strict type contract is violated and string-based render/selection can disagree.',fix:'Require typeof p.type === string before Object.hasOwn(TYPES,p.type). Keep finite numeric checks.'},
 'paper-beast-lineage':{id:'beast-save-array-skill-id',severity:'P2',impact:'A camp archive skill [sunrise] passes restore. A normal startBattle then produces a state which cannot restore because cloning changes array identity; UI string skill selection also cannot identify it.',fix:'Require every saved skill ID to be a primitive string before own-key lookup, in archive, active unit skills, and pending rewards. Keep provenance and uniqueness validation.'}
};
for(const [slug,d]of Object.entries(descriptions)){
 const old=JSON.parse(fs.readFileSync(U.reportPath,'utf8')).games.find(g=>g.slug===slug),examples=boundary.findings.filter(f=>f.slug===slug);
 if(!examples.length)continue;
 const finding={...d,confirmed:true,resolution:'open',scope:'Malformed locally constructed save only; not observed from normal UI play',reproCommand:'node .artifacts/trending-20-2026-12/independent-save-boundaries-b.cjs',examples:examples.map(e=>({name:e.name,effect:e.effect,file:'save-boundary-repros/'+e.reproStateFile})),sourceEngineSha256:boundary.hashes[slug]};
 U.record(slug,{status:'issues_found',findings:[...(old.findings||[]).filter(f=>f.id!==finding.id),finding],focusedSaveBoundaryCheck:{checks:boundary.checks.filter(c=>c.slug===slug).length,resultFile:'save-boundary-results-b.json'}});
}
console.log(JSON.parse(fs.readFileSync(U.reportPath,'utf8')).summary);
