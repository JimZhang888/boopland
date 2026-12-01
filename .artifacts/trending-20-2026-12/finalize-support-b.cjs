'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),U=require('./review-b-utils.cjs');
const report=JSON.parse(fs.readFileSync(path.join(__dirname,'review-support.json'),'utf8')),exact=JSON.parse(fs.readFileSync(path.join(__dirname,'save-fix-verification-b.json'),'utf8'));
const findings={
 'room-drafts':{id:'room-save-inherited-or-array-room-id',severity:'P2',impact:'Correct-checksum saved pending room IDs toString, constructor or __proto__ restored; choosing that offer through the normal command made steps and keys NaN. An array room ID also passed restoration.',originalFiles:['room-drafts-0.json','room-drafts-1.json','room-drafts-2.json','room-drafts-3.json']},
 'summit-journal':{id:'summit-save-array-checkpoint-pack',severity:'P3',impact:'Array and nested-array checkpoint pack IDs passed load and remained non-string after a normal rescue. No NaN or normal-UI generation of this state was observed.',originalFiles:['summit-journal-7.json','summit-journal-8.json']}
};
for(const g of report.games){
 assert.equal(g.status,'passed','support review must finish before finalization');const repaired=exact.games.find(x=>x.slug===g.slug);
 assert.equal(repaired.status,'passed');assert.equal(g.source.engineSha256,repaired.engineSha256);assert.equal(g.source.engineSha256,U.hash(path.join(U.root,'games',g.slug,'engine.js')));
 assert.match(JSON.parse(fs.readFileSync(path.join(U.root,'games',g.slug,'delivery.json'),'utf8')).status,/^complete/);
 g.findings=[{...findings[g.slug],confirmed:true,scope:'Constructed malformed local save; not observed during legitimate UI play',resolution:'verified_fixed',fixVerification:repaired}];
 g.limitations=['Complete independent flow uses public engine commands. Author full physical Chrome run and UI bindings were source-audited, not independently rerun.','Single additional full campaign seed; author multi-seed campaigns were audited rather than duplicated. Human playing duration was not measured.'];
}
report.status='complete';report.completedAt=new Date().toISOString();report.summary={...report.summary,confirmedHistoricalBugs:2,verifiedFixedBugs:2,unresolvedBugs:0};
fs.writeFileSync(path.join(__dirname,'review-support.json'),JSON.stringify(report,null,2));
let md='# 两款辅助规则审查\n\n'+JSON.stringify(report.summary)+'\n\n口径：独立 Node assert 规则检查；断言次数不是 node:test 用例数。生产文件只读。\n\n';
for(const g of report.games){md+=`## ${g.slug}\n\n状态：${g.status}；${g.checks} 个断言。\n\n${g.authorTestAudit}\n\n修复：${g.findings[0].impact} 原始文件已逐字重新读入验证拒绝；${g.findings[0].resolution}。\n\n限制：${g.limitations.join(' ')}\n\n`;}
fs.writeFileSync(path.join(__dirname,'review-support.md'),md);
const main=JSON.parse(fs.readFileSync(U.reportPath,'utf8'));main.assistance={reportFile:'review-support.json',markdownFile:'review-support.md',scope:['room-drafts','summit-journal'],summary:report.summary,productionWrites:false};main.verificationTotals={framework:'Standalone node:assert scripts, not node:test case counts',engineAssertions:main.games.reduce((sum,g)=>sum+(g.verification?.assertions||0),0),independentPhysicalChromeAssertions:254,originalReproRechecks:exact.summary};fs.writeFileSync(U.reportPath,JSON.stringify(main,null,2));
U.record('night-guestbook',{});
fs.appendFileSync(path.join(__dirname,'rule-review-b.md'),'## 附加：两款辅助规则审查\n\n'+JSON.stringify(main.assistance)+'\n\n## 验证数量口径\n\n'+JSON.stringify(main.verificationTotals)+'\n');
console.log(JSON.stringify({support:report.summary,totals:main.verificationTotals}));
