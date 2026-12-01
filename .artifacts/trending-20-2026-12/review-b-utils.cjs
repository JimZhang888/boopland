'use strict';
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const root=path.resolve(__dirname,'../..');
const reportPath=path.join(__dirname,'rule-review-b.json');
const allowed=new Set(JSON.parse(fs.readFileSync(path.join(__dirname,'plan.json'),'utf8')).games.filter(g=>g.number>=11).map(g=>g.slug));
const hash=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
function snapshot(slug){
 if(!allowed.has(slug))throw new Error('Out-of-scope game');
 const dir=path.join(root,'games',slug),target=path.join(__dirname,'rule-review-b-sources',slug);fs.mkdirSync(target,{recursive:true});
 const hashes={};
 function visit(base,rel=''){
  for(const e of fs.readdirSync(base,{withFileTypes:true})){
   if(e.name.startsWith('.')||/^(node_modules|artifacts|verification|test-results|qa)$/.test(e.name))continue;
   const next=path.join(rel,e.name),file=path.join(base,e.name);
   if(e.isDirectory()){visit(file,next);continue;}
   if(!/\.(js|cjs|mjs|json|md|html)$/.test(e.name)||fs.statSync(file).size>3_000_000)continue;
   hashes[next.replaceAll('\\','/')]=hash(file);
   const dest=path.join(target,next);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(file,dest);
  }
 }
 visit(dir);return{capturedAt:new Date().toISOString(),sourceDirectory:dir,snapshotDirectory:target,sha256:hashes};
}
function changed(slug,snap){return Object.entries(snap.sha256).filter(([rel,digest])=>{const f=path.join(root,'games',slug,rel);return!fs.existsSync(f)||hash(f)!==digest;}).map(([rel])=>rel);}
function record(slug,patch){
 const r=JSON.parse(fs.readFileSync(reportPath,'utf8')),g=r.games.find(x=>x.slug===slug);if(!g)throw new Error('Out-of-scope game');Object.assign(g,patch,{reviewUpdatedAt:new Date().toISOString()});
 const done=r.games.filter(g=>['passed','issues_found','reviewed_with_limitations'].includes(g.status)),findings=r.games.flatMap(g=>g.findings||[]).filter(f=>f.confirmed);r.summary={games:r.games.length,completedReviews:done.length,pending:r.games.filter(g=>g.status==='pending_delivery').length,reviewing:r.games.filter(g=>g.status==='reviewing').length,confirmedBugs:findings.length,verifiedFixedBugs:findings.filter(f=>f.resolution==='verified_fixed').length,unresolvedBugs:findings.filter(f=>f.resolution!=='verified_fixed').length,limitations:r.games.reduce((n,g)=>n+(g.limitations||[]).length,0)};
 r.status=done.length===r.games.length?'complete':'in_progress';r.updatedAt=new Date().toISOString();fs.writeFileSync(reportPath,JSON.stringify(r,null,2));
 let md='# 第 11–20 款独立规则审查\n\n'+JSON.stringify(r.summary)+'\n\n';
 for(const q of r.games){md+=`## ${q.number}. ${q.title} (${q.slug})\n\n状态：${q.status}\n\n`;if(q.independentChecks?.length)md+=q.independentChecks.map(x=>'- '+(typeof x==='string'?x:JSON.stringify(x))).join('\n')+'\n\n';if(q.findings?.length)md+='缺陷/发现：\n\n'+q.findings.map(x=>'- '+JSON.stringify(x)).join('\n')+'\n\n';if(q.limitations?.length)md+='限制：'+q.limitations.join('；')+'\n\n';if(!['passed','issues_found','reviewed_with_limitations'].includes(q.status))md+='待核风险：\n\n'+q.risks.map(x=>'- '+x).join('\n')+'\n\n';}
 fs.writeFileSync(path.join(__dirname,'rule-review-b.md'),md);return r.summary;
}
module.exports={root,reportPath,hash,snapshot,changed,record};
