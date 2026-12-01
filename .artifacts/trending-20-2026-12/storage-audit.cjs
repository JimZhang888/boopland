const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require('C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=path.resolve(__dirname,'../..'),plan=JSON.parse(fs.readFileSync(path.join(__dirname,'plan.json'),'utf8'));
let report={startedAt:new Date().toISOString(),games:[],errors:[],unverified:[],limitations:['Corruption recovery smoke checks identify crashes and unusable entry screens; rule-level state validation is covered by the game suites and independent reviews.']};
try{report=JSON.parse(fs.readFileSync(path.join(__dirname,'storage-results.json'),'utf8'));}catch{}
const crypto=require('node:crypto');
const ready=new Set();
const walk=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()&&!['verification','test-results','test-artifacts','node_modules','qa'].includes(e.name)?walk(path.join(dir,e.name)):e.isFile()?[path.join(dir,e.name)]:[]);
(async()=>{
 const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  for(const game of plan.games){
   const dir=path.join(root,'games',game.slug);let delivery;try{delivery=JSON.parse(fs.readFileSync(path.join(dir,'delivery.json'),'utf8'));}catch{}if(delivery?.status!=='complete')continue;
   ready.add(game.slug);
   const production=walk(dir).filter(f=>/\.(js|html|css)$/.test(f)&&!/(?:test|verify|audit|smoke)/i.test(path.basename(f)));
   const sourceFingerprint=crypto.createHash('sha256').update(production.sort().map(f=>fs.readFileSync(f,'utf8')).join('\n')).digest('hex');
   if(report.games.some(g=>g.slug===game.slug&&g.sourceFingerprint===sourceFingerprint&&g.checks.length===5&&!g.errors.length))continue;
   report.games=report.games.filter(g=>g.slug!==game.slug);
   const context=await browser.newContext({viewport:{width:1280,height:720}}),page=await context.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.__saveKeys=[];const write=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){window.__saveKeys.push(k);return write.call(this,k,v);};});
   const url=pathToFileURL(path.join(dir,'index.html')).href+'?lang=zh-CN';
   await page.goto(url);await page.waitForTimeout(100);
   const trigger=await page.evaluate(()=>{
    const visible=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight;};
    const modal=[...document.querySelectorAll('dialog[open],[role="dialog"][aria-modal="true"]')].find(visible);
    const buttons=[...(modal||document).querySelectorAll('button')].filter(e=>!e.disabled&&visible(e));
    const first=buttons.find(e=>/start|begin|new.?game|new.?run/i.test([e.id,e.getAttribute('data-action')].join(' ')))||buttons.find(e=>/^(开始|出发|启程|进入|新旅程|新游戏|新冒险|开启|攀登|整装)/.test(e.innerText.trim()));
    if(first){first.dataset.storageStart='true';return true;}return false;
   });
   if(trigger){await page.locator('[data-storage-start="true"]').click({timeout:3000}).catch(()=>{});await page.waitForTimeout(100);}
   const actual=await page.evaluate(()=>[...new Set([...window.__saveKeys,...Object.keys(localStorage)])]);
   const source=walk(dir).filter(f=>/\.(js|html)$/.test(f)&&!/(?:test|verify|audit|smoke)/i.test(path.basename(f))).map(f=>fs.readFileSync(f,'utf8')).join('\n');
   const inferred=[...source.matchAll(/\b(?:SAVE_KEY|STORAGE_KEY|SAVEKEY|STORAGEKEY|SAVE)\s*[:=]\s*["']([^"']+)["']/g)].map(m=>m[1]);
   for(const match of source.matchAll(/localStorage\.(?:getItem|setItem)\(\s*([A-Za-z_$][\w$]*)/g)){
    const name=match[1].replace(/[$]/g,'\\$');const declaration=source.match(new RegExp('\\b'+name+'\\s*=\\s*["\\\']([^"\\\']+)["\\\']'));
    if(declaration)inferred.push(declaration[1]);
   }
   const keys=[...new Set([...actual,...inferred])].filter(k=>!/language|i18n|locale/i.test(k));
   const record={slug:game.slug,sourceFingerprint,keys,checks:[],errors};report.games.push(record);
   if(!keys.length){report.unverified.push(game.slug);await context.close();continue;}
   const values=['{not-json','null','{}','{"version":1,"state":null}','{"version":1,"seed":-1,"phase":"playing","day":-999,"money":-999,"cards":[],"map":null,"inventory":null}'];
   for(const value of values){
    await page.evaluate(({keys,value})=>{for(const key of keys)localStorage.setItem(key,value);},{keys,value});
    await page.reload();await page.waitForTimeout(100);
    const state=await page.evaluate(()=>({title:document.title,text:document.body.innerText.trim().length,back:[...document.querySelectorAll('a[href]')].some(a=>/\/games\.html/.test(a.href)),canvases:[...document.querySelectorAll('canvas')].map(c=>({w:c.width,h:c.height})),brokenKeys:[...document.querySelectorAll('[data-i18n]')].filter(e=>e.getBoundingClientRect().width&&e.textContent.trim()===e.getAttribute('data-i18n')).map(e=>e.dataset.i18n)}));
    record.checks.push({payload:value,state});
    if(!state.title||state.text<15||!state.back||state.brokenKeys.length)errors.push('Unusable reload after '+value);
   }
   for(const error of errors)report.errors.push(game.slug+': '+error);
   await context.close();
  }
 }finally{await browser.close();}
 report.errors=report.games.flatMap(g=>g.errors.map(e=>g.slug+': '+e));report.unverified=report.games.filter(g=>!g.keys.length).map(g=>g.slug);
 report.pending=plan.games.filter(g=>!ready.has(g.slug)||!report.games.some(r=>r.slug===g.slug)).map(g=>g.slug);
 report.status=report.errors.length||report.unverified.length?'needs-review':report.pending.length?'partial':'passed';if(report.errors.length)process.exitCode=1;
})().catch(e=>{report.status='failed';report.errors.push(e.stack);process.exitCode=1;}).finally(()=>{report.finishedAt=new Date().toISOString();fs.writeFileSync(path.join(__dirname,'storage-results.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({status:report.status,games:report.games.length,cases:report.games.reduce((n,g)=>n+g.checks.length,0),unverified:report.unverified,errors:report.errors}));});
