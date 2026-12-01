const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'../../..');
const slugs=['chess','xiangqi','backgammon','freecell','mahjong-solitaire'];
fs.mkdirSync(path.join(__dirname,'snapshots'),{recursive:true});
const hashes={};
for(const slug of slugs){
 const src=path.join(root,'games',slug,'engine.js'),bytes=fs.readFileSync(src);
 hashes[slug]={sha256:crypto.createHash('sha256').update(bytes).digest('hex'),source:path.relative(root,src).replaceAll('\\','/')};
 fs.writeFileSync(path.join(__dirname,'snapshots',slug+'.js'),bytes);
}
const command=['--test','--test-concurrency=1','--test-timeout=120000','--test-reporter=tap',path.join(__dirname,'independent.test.cjs')];
const run=spawnSync(process.execPath,command,{cwd:root,encoding:'utf8',timeout:240000,maxBuffer:8*1024*1024});
const output=(run.stdout||'')+(run.stderr||'');
fs.writeFileSync(path.join(__dirname,'independent.tap'),output);
const summary={};for(const key of ['tests','pass','fail','skipped','cancelled','duration_ms']){const m=output.match(new RegExp('^# '+key+' ([0-9.]+)','m'));summary[key]=m?Number(m[1]):null;}
const changedDuringRun=slugs.filter(slug=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'games',slug,'engine.js'))).digest('hex')!==hashes[slug].sha256);
const metricsFile=path.join(__dirname,'metrics.json');
const report={checkedAt:new Date().toISOString(),exitCode:run.status,command:['node',...command],summary,engineSnapshots:hashes,changedDuringRun,metrics:fs.existsSync(metricsFile)?JSON.parse(fs.readFileSync(metricsFile,'utf8')):{},limitations:['Independent rules only: no UI, touch, browser layout or long-session pacing verification.','Snapshots identify the exact engine revision tested; rerun after engine changes.','Passing sampled/exhaustive-small-state tests is not a proof that every possible full game is bug-free.']};
fs.writeFileSync(path.join(__dirname,'independent-results.json'),JSON.stringify(report,null,2));
console.log(JSON.stringify(report,null,2));
if(run.status!==0)process.exitCode=1;
