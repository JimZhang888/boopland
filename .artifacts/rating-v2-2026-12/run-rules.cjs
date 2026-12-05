'use strict';
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process');
const root=path.resolve(__dirname,'../..'),manifest=require('./manifest.json'),out=path.join(__dirname,'rule-results.json');
const result={startedAt:new Date().toISOString(),commit:manifest.commit,method:'Existing Node rule/runtime test suites; not browser or manual playthrough evidence.',games:[]};
fs.mkdirSync(path.join(__dirname,'rule-logs'),{recursive:true});
const save=()=>fs.writeFileSync(out,JSON.stringify(result,null,2)+'\n');
let next=0;
async function worker(){while(next<manifest.games.length){const g=manifest.games[next++];if(!g.tests.length){result.games.push({slug:g.slug,status:'no-test-files',tests:[]});save();continue;}
const start=Date.now(),logPath=path.join(__dirname,'rule-logs',g.slug+'.tap'),log=fs.openSync(logPath,'w');
const res=await new Promise(resolve=>{const child=cp.spawn(process.execPath,['--test','--test-concurrency=1','--test-timeout=90000','--test-reporter=tap',...g.tests],{cwd:root,windowsHide:true,stdio:['ignore',log,log]});let timedOut=false;const timer=setTimeout(()=>{timedOut=true;child.kill();},180000);child.on('error',e=>{clearTimeout(timer);resolve({code:null,error:e.message});});child.on('exit',(code,signal)=>{clearTimeout(timer);resolve({code,signal,timedOut});});});fs.closeSync(log);
const output=fs.readFileSync(logPath,'utf8'),summary={};for(const key of ['tests','pass','fail','cancelled','skipped','todo','duration_ms']){const m=output.match(new RegExp('^# '+key+' ([\\d.]+)$','m'));if(m)summary[key]=Number(m[1]);}
result.games.push({slug:g.slug,status:res.code===0?'passed':'failed',tests:g.tests,elapsedMs:Date.now()-start,...res,summary,failures:[...output.matchAll(/^not ok \d+ - (.+)$/gm)].map(m=>m[1]),log:path.relative(root,logPath).replaceAll('\\','/')});save();console.log(JSON.stringify({slug:g.slug,status:res.code===0?'passed':'failed',...summary}));}}
Promise.all([worker(),worker()]).then(()=>{result.finishedAt=new Date().toISOString();result.summary={games:result.games.length,passed:result.games.filter(g=>g.status==='passed').length,failed:result.games.filter(g=>g.status==='failed').length,noTests:result.games.filter(g=>g.status==='no-test-files').length};save();console.log(JSON.stringify(result.summary));});
