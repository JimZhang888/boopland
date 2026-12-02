const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..'),plan=JSON.parse(fs.readFileSync(path.join(__dirname,'plan.json'),'utf8'));
const locales=['en','ja','ko','fr','de','es','pt-BR'];
const entries=[],errors=[],pending=[],tests=[],results=[];
const excluded=new Set(['node_modules','.git','verification','test-results','test-artifacts']);
const walk=dir=>fs.existsSync(dir)?fs.readdirSync(dir,{withFileTypes:true}).flatMap(d=>d.isDirectory()&&!excluded.has(d.name)&&!/(?:chrome|browser)[-_]profile/i.test(d.name)?walk(path.join(dir,d.name)):d.isFile()?[path.join(dir,d.name)]:[]):[];
for(const g of plan.games){
 const dir=path.join(root,'games',g.slug),item={slug:g.slug,errors:[]};results.push(item);
 const fail=m=>{item.errors.push(m);errors.push(`${g.slug}: ${m}`);};
 let delivery;
 try{delivery=JSON.parse(fs.readFileSync(path.join(dir,'delivery.json'),'utf8'));}catch{}
 if(delivery?.status!=='complete'){pending.push(g.slug);item.status='pending';continue;}
 item.status='complete';item.declaredTests=delivery.tests;item.browserVerified=delivery.browserVerified;item.knownIssues=delivery.knownIssues;
 if(delivery.tests?.failed!==0)fail('delivery does not declare zero failing tests');
 if(!Number.isInteger(delivery.tests?.passed)||delivery.tests.passed<1)fail('missing meaningful test count');
 let entry;
 try{entry=JSON.parse(fs.readFileSync(path.join(dir,'catalog-entry.json'),'utf8'));}catch(e){fail(`invalid catalogue record: ${e.message}`);continue;}
 if(entry.path!==`./games/${g.slug}/index.html`)fail('catalogue path mismatch');
 if(entry.title!==g.title||entry.category!==g.category)fail('catalogue title/category differs from assigned game');
 if(!entry.description||!/^#[0-9a-f]{6}$/i.test(entry.color||''))fail('missing description/valid cover color');
 for(const l of locales)if(!entry.locales?.[l]?.title||!entry.locales?.[l]?.description)fail(`missing catalogue locale ${l}`);
 if(entry.cover!==`./games/${g.slug}/cover.svg`)fail('illustrated cover is required');
 for(const key of ['path','cover'])if(entry[key]&&!fs.existsSync(path.resolve(root,entry[key])))fail(`missing ${key} resource`);
 if(!fs.existsSync(path.join(dir,'README.md')))fail('README missing');
 const files=walk(dir),testFiles=files.filter(f=>/\.test\.(?:c?js|mjs)$/.test(f));
 if(!testFiles.length)fail('no node test file');
 tests.push(...testFiles);item.testFiles=testFiles.map(f=>path.relative(root,f).replaceAll('\\','/'));
 for(const file of files.filter(f=>/\.(?:js|cjs)$/.test(f))){try{new vm.Script(fs.readFileSync(file,'utf8'),{filename:file});}catch(e){fail(`syntax ${path.basename(file)}: ${e.message}`);}}
 const htmlPath=path.join(dir,'index.html');
 if(fs.existsSync(htmlPath)){
  const html=fs.readFileSync(htmlPath,'utf8');
  for(const shared of ['../../i18n.js','../../analytics.js','../../games.html'])if(!html.includes(shared))fail(`missing ${shared}`);
  for(const match of html.matchAll(/(?:src|href)\s*=\s*["']([^"']+)["']/g)){
   const ref=match[1];if(/^(?:#|data:|mailto:|javascript:)/i.test(ref))continue;
   if(/^https?:|^\/\//i.test(ref)){fail(`remote dependency/link in entry: ${ref}`);continue;}
   const local=decodeURIComponent(ref.split(/[?#]/)[0]);if(local&&!fs.existsSync(path.resolve(dir,local)))fail(`missing HTML reference ${ref}`);
  }
 }
 entries.push(entry);
}
const crypto=require('node:crypto');
function sourceHashes(){return Object.fromEntries(plan.games.map(g=>[g.slug,Object.fromEntries(walk(path.join(root,'games',g.slug)).filter(f=>/\.(?:js|cjs|mjs|html|css|svg)$/.test(f)).sort().map(f=>[path.relative(root,f).replaceAll('\\','/'),crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex')]))]));}
const report={checkedAt:new Date().toISOString(),completed:entries.length,pending,errors,games:results};
if(process.argv.includes('--test')&&tests.length){
 report.testedSources=sourceHashes();
 const args=['--test','--test-concurrency=2','--test-timeout=120000','--test-reporter=tap',...tests.map(f=>path.relative(root,f))];
 // Some authored browser suites use require('playwright'). Reuse the installed
 // development runtime, without adding a package or build step to the site.
 const bundled=process.env.BOOPLAND_NODE_MODULES||'C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules';
 const env={...process.env,NODE_PATH:[process.env.NODE_PATH,fs.existsSync(bundled)?bundled:null].filter(Boolean).join(path.delimiter)};
 const run=spawnSync(process.execPath,args,{cwd:root,env,encoding:'utf8',maxBuffer:32*1024*1024,timeout:900000});
 fs.writeFileSync(path.join(__dirname,'expansion-tests.tap'),(run.stdout||'')+(run.stderr||''));
 report.command=['node',...args];report.exitCode=run.status;report.testFiles=tests.length;report.summary={};
 for(const key of ['tests','suites','pass','fail','cancelled','skipped','todo','duration_ms']){const matches=[...(run.stdout||'').matchAll(new RegExp('^# '+key+' ([0-9.]+)','gm'))];report.summary[key]=matches.length?Number(matches.at(-1)[1]):null;}
 if(run.status!==0)errors.push(`test process exit ${run.status}: ${run.error?.message||''}`);
 report.standaloneBrowser=[];
 for(const g of plan.games){
  const script=path.join(root,'games',g.slug,'browser-check.cjs');if(!fs.existsSync(script))continue;
  const browserRun=spawnSync(process.execPath,[script],{cwd:root,env,encoding:'utf8',maxBuffer:8*1024*1024,timeout:180000});
  const log=`${g.slug}-browser-check.log`;fs.writeFileSync(path.join(__dirname,log),(browserRun.stdout||'')+(browserRun.stderr||''));
  let evidence=null;try{evidence=JSON.parse(browserRun.stdout);}catch{for(const line of (browserRun.stdout||'').trim().split(/\r?\n/).reverse()){try{evidence=JSON.parse(line);break;}catch{}}}
  report.standaloneBrowser.push({slug:g.slug,command:['node',path.relative(root,script)],exitCode:browserRun.status,log,evidence});
  if(browserRun.status!==0||!evidence)errors.push(`${g.slug}: standalone browser check failed (${browserRun.status}), see ${log}`);
 }
 report.sourcesUnchanged=JSON.stringify(report.testedSources)===JSON.stringify(sourceHashes());
 if(!report.sourcesUnchanged)errors.push('game or test sources changed during the combined run');
}
fs.writeFileSync(path.join(__dirname,'expansion-results.json'),JSON.stringify(report,null,2));
console.log(JSON.stringify({completed:entries.length,pending:pending.length,errors,summary:report.summary}));
if(errors.length||(process.argv.includes('--require-complete')&&pending.length))process.exitCode=1;
