const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto'),{pathToFileURL}=require('node:url');
const {chromium}=require(process.env.BOOPLAND_PLAYWRIGHT||'C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=path.resolve(__dirname,'../..'),out=path.join(__dirname,'covers');fs.mkdirSync(out,{recursive:true});
const plan=JSON.parse(fs.readFileSync(path.join(__dirname,'plan.json'),'utf8'));
const source=fs.readFileSync(path.join(root,'gamelist.js'),'utf8'),context={window:{}};vm.runInNewContext(source,context);
const entries=JSON.parse(JSON.stringify(context.window.GAME_LIST)),before=JSON.parse(fs.readFileSync(path.join(out,'catalog-before.json'),'utf8'));
const report={startedAt:new Date().toISOString(),static:[],renders:[],lobby:[],errors:[],screenshots:[]};
const sha=text=>crypto.createHash('sha256').update(text).digest('hex');
const stripCover=entry=>Object.fromEntries(Object.entries(entry).filter(([key])=>key!=='cover'));
async function decode(locator){await locator.evaluate(async image=>{
 if(!image.complete||!image.naturalWidth)await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error('cover image load timed out')),5000);image.addEventListener('load',()=>{clearTimeout(timer);resolve();},{once:true});image.addEventListener('error',()=>{clearTimeout(timer);reject(new Error('cover image failed'));},{once:true});});
 await image.decode();
});}
(async()=>{
 assert.equal(entries.length,before.entries.length);assert.equal(entries.length,129);
 assert.deepEqual(entries.map(stripCover),before.entries.map(stripCover),'only catalogue cover fields changed');
 const ids=new Set(plan.games.map(g=>g.slug));
 for(const old of before.entries)if(!ids.has(old.path.split('/')[2]))assert.deepEqual(entries.find(e=>e.path===old.path),old,'original catalogue record retained');
 const catalogueHash=sha(source).slice(0,12);assert(fs.readFileSync(path.join(root,'games.html'),'utf8').includes(`./gamelist.js?v=${catalogueHash}`),'cache version matches current catalogue');
 for(const entry of entries){assert(entry.cover,`${entry.title}: missing cover`);assert(fs.existsSync(path.resolve(root,entry.cover)),`${entry.title}: missing cover file`);}
 const coverHashes=[];
 for(const g of plan.games){const entry=entries.find(e=>e.path===`./games/${g.slug}/index.html`),svg=fs.readFileSync(path.resolve(root,entry.cover),'utf8'),catalog=JSON.parse(fs.readFileSync(path.join(root,'games',g.slug,'catalog-entry.json'),'utf8'));
  assert.equal(catalog.cover,entry.cover);assert(!/<(?:script|foreignObject|iframe)\b|(?:href|src)\s*=\s*["'](?:https?:|\/\/|data:)/i.test(svg));
  coverHashes.push(sha(svg));report.static.push({slug:g.slug,path:entry.cover,bytes:Buffer.byteLength(svg),sha256:sha(svg)});
 }
 assert.equal(new Set(coverHashes).size,30,'every cover is distinct');
 const browser=await chromium.launch({executablePath:process.env.BOOPLAND_CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1536,height:1080},deviceScaleFactor:1});page.on('pageerror',e=>report.errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400)report.errors.push(`HTTP ${r.status()} ${r.url()}`);});
  page.on('requestfailed',r=>{const error=r.failure()?.errorText||'';if(!/ABORTED/.test(error))report.errors.push(`${error} ${r.url()}`);});
  for(const g of plan.games){const file=path.join(root,'games',g.slug,'cover.svg');await page.goto(pathToFileURL(file).href);
   const parsed=await page.evaluate(()=>({errors:document.querySelectorAll('parsererror').length,svg:!!document.querySelector('svg'),shapes:document.querySelectorAll('path,rect,circle,ellipse,polygon,polyline,use,line').length,external:[...document.querySelectorAll('[href],[src]')].filter(e=>!((e.getAttribute('href')||e.getAttribute('src')||'').startsWith('#'))).length}));
   assert.equal(parsed.errors,0,`${g.slug}: XML parse`);assert(parsed.svg);assert(parsed.shapes>5,`${g.slug}: substantial illustration`);assert.equal(parsed.external,0,`${g.slug}: no external resources`);report.renders.push({slug:g.slug,...parsed});
  }
  const bases=[pathToFileURL(path.join(root,'games.html')).href,'http://127.0.0.1:8765/games.html'];
  for(const base of bases){await page.goto(base+'?lang=zh-CN&page=9');
   for(const viewport of [{width:1536,height:1080},{width:390,height:844}]){await page.setViewportSize(viewport);
    for(const g of plan.games){await page.locator('#search').fill(g.title);const card=page.locator(`#game-grid a[href*="/games/${g.slug}/index.html"]`);await card.scrollIntoViewIfNeeded();
     const img=card.locator('.cover img');await img.waitFor({state:'visible',timeout:5000});
     await decode(img);const result=await img.evaluate(image=>{const r=image.getBoundingClientRect(),c=image.parentElement.getBoundingClientRect();return{complete:image.complete,width:image.naturalWidth,height:image.naturalHeight,shown:r.width>0&&r.height>0,fills:Math.abs(r.width-c.width)<2&&Math.abs(r.height-c.height)<2,src:image.currentSrc};});
     assert(result.complete&&result.width>0&&result.height>0&&result.shown&&result.fills,`${g.slug}: visible decoded image fills cover`);
     assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,'no horizontal overflow');
     report.lobby.push({protocol:base.startsWith('file:')?'file':'http',slug:g.slug,viewport,...result});
    }
   }
  }
  await page.setViewportSize({width:1536,height:1080});
  await page.goto(bases[1]+'?lang=zh-CN&page=9');await page.locator('#game-grid').scrollIntoViewIfNeeded();
  for(const card of await page.locator('#game-grid .game-card').all()){await card.scrollIntoViewIfNeeded();await decode(card.locator('.cover img'));}
  await page.evaluate(()=>document.fonts.ready);
  const newSix=page.locator('#game-grid .game-card').nth(3);await newSix.scrollIntoViewIfNeeded();
  const clip=await page.locator('#game-grid').evaluate(grid=>{const cards=[...grid.children].slice(3,9),a=cards[0].getBoundingClientRect(),b=cards.at(-1).getBoundingClientRect();return{x:a.left+scrollX,y:a.top+scrollY,width:b.right-a.left,height:b.bottom-a.top};});
  await page.screenshot({path:path.join(out,'lobby-new-six.png'),fullPage:true,clip});report.screenshots.push('lobby-new-six.png');
  for(const n of [9,10,11]){await page.goto(bases[1]+`?lang=zh-CN&page=${n}`);for(const card of await page.locator('#game-grid .game-card').all()){await card.scrollIntoViewIfNeeded();await decode(card.locator('.cover img'));}await page.locator('#game-grid').screenshot({path:path.join(out,`lobby-page-${n}.png`)});report.screenshots.push(`lobby-page-${n}.png`);}
  assert.deepEqual(report.errors,[]);
 }finally{await browser.close();}
 report.status='passed';
})().catch(e=>{report.status='failed';report.errors.push(e.stack);process.exitCode=1;}).finally(()=>{report.finishedAt=new Date().toISOString();fs.writeFileSync(path.join(out,'verification.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({status:report.status,static:report.static.length,renders:report.renders.length,lobbyChecks:report.lobby.length,errors:report.errors}));});
