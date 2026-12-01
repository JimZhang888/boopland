const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'../..'),read=file=>JSON.parse(fs.readFileSync(path.join(__dirname,file),'utf8'));
const digest=file=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,file))).digest('hex');
const rules=read('independent-rules/independent-results.json'),puzzles=read('independent-puzzles/results.json'),checked=[];
for(const [slug,v] of Object.entries(rules.engineSnapshots))checked.push({slug,file:v.source,unchanged:digest(v.source)===v.sha256});
for(const g of puzzles.games)for(const [file,hash] of Object.entries(g.sourceHashes)){const source=`games/${g.slug}/${file}`;checked.push({slug:g.slug,file:source,unchanged:digest(source)===hash});}
const stale=checked.filter(x=>!x.unchanged),report={checkedAt:new Date().toISOString(),files:checked.length,stale,checked};
fs.writeFileSync(path.join(__dirname,'independent-final-hashes.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({files:checked.length,stale}));if(stale.length)process.exitCode=1;
