const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../..'),plan=JSON.parse(fs.readFileSync(path.join(__dirname,'plan.json'),'utf8'));
const games=plan.games.map(g=>{
 const dir=path.join(root,'games',g.slug);let delivery;try{delivery=JSON.parse(fs.readFileSync(path.join(dir,'delivery.json'),'utf8'));}catch{}
 return {number:g.number,slug:g.slug,title:g.title,status:delivery?.status||(fs.existsSync(dir)?'implementing':'starting'),files:fs.existsSync(dir)?fs.readdirSync(dir).length:0,tests:delivery?.tests,knownIssues:delivery?.knownIssues};
});
const report={checkedAt:new Date().toISOString(),counts:{starting:games.filter(g=>g.status==='starting').length,implementing:games.filter(g=>!['starting','complete'].includes(g.status)).length,complete:games.filter(g=>g.status==='complete').length},games};
fs.writeFileSync(path.join(__dirname,'progress.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({checkedAt:report.checkedAt,counts:report.counts,pending:games.filter(g=>g.status!=='complete').map(g=>({slug:g.slug,status:g.status})),completed:games.filter(g=>g.status==='complete').map(g=>g.slug)}));
