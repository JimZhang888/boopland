const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto'),{pathToFileURL}=require('node:url');
const {chromium}=require(process.env.BOOPLAND_PLAYWRIGHT||'C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=path.resolve(__dirname,'../..'),out=path.join(__dirname,'covers');fs.mkdirSync(out,{recursive:true});
const plan=JSON.parse(fs.readFileSync(path.join(__dirname,'plan.json'),'utf8')),baseline=JSON.parse(fs.readFileSync(path.join(__dirname,'catalog-before-integration.json'),'utf8'));
const context={window:{}};const source=fs.readFileSync(path.join(root,'gamelist.js'),'utf8');vm.runInNewContext(source,context);
const entries=JSON.parse(JSON.stringify(context.window.GAME_LIST)),report={startedAt:new Date().toISOString(),static:[],renders:[],lobby:[],errors:[]};
const sha=content=>crypto.createHash('sha256').update(content).digest('hex');
async function decode(locator){await locator.evaluate(async img=>{await img.decode();if(!img.complete||!img.naturalWidth)throw Error('Image not decoded');});}
(async()=>{
 assert.equal(entries.length,149);assert.equal(new Set(entries.map(g=>g.path)).size,149);
 for(const old of baseline.entries)assert.deepEqual(entries.find(e=>e.path===old.path),old,'original catalogue entry unchanged');
 assert(fs.readFileSync(path.join(root,'games.html'),'utf8').includes('./gamelist.js?v='+sha(source).slice(0,12)),'cache version matches catalogue');
 for(const e of entries){assert(e.cover,e.title+': missing cover');assert(fs.existsSync(path.resolve(root,e.cover)),e.title+': cover exists');}
 const hashes=[];
 for(const g of plan.games){
  const entry=entries.find(e=>e.path==='./games/'+g.slug+'/index.html'),catalog=JSON.parse(fs.readFileSync(path.join(root,'games',g.slug,'catalog-entry.json'),'utf8'));
  assert.equal(entry.cover,catalog.cover);assert.equal(entry.cover,'./games/'+g.slug+'/cover.svg');
  const svg=fs.readFileSync(path.resolve(root,entry.cover),'utf8');
  assert(!/<(?:script|foreignObject|iframe)\b|(?:href|src)\s*=\s*["'](?:https?:|\/\/|data:)/i.test(svg),g.slug+': self-contained SVG');
  hashes.push(sha(svg));report.static.push({slug:g.slug,path:entry.cover,bytes:Buffer.byteLength(svg),sha256:sha(svg)});
 }
 assert.equal(new Set(hashes).size,20,'unique cover illustrations');
 const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1536,height:1000}});
  page.on('pageerror',e=>report.errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400)report.errors.push('HTTP '+r.status()+' '+r.url());});
  page.on('requestfailed',r=>{if(!/ABORTED/.test(r.failure()?.errorText||''))report.errors.push(r.failure()?.errorText+' '+r.url());});
  for(const g of plan.games){
   await page.goto(pathToFileURL(path.join(root,'games',g.slug,'cover.svg')).href);
   const parsed=await page.evaluate(()=>({errors:document.querySelectorAll('parsererror').length,svg:!!document.querySelector('svg'),shapes:document.querySelectorAll('path,rect,circle,ellipse,polygon,polyline,use,line').length}));
   assert.equal(parsed.errors,0,g.slug+': XML valid');assert(parsed.svg);assert(parsed.shapes>5,g.slug+': illustration shapes');report.renders.push({slug:g.slug,...parsed});
  }
  for(const base of [pathToFileURL(path.join(root,'games.html')).href,'http://127.0.0.1:8765/games.html']){
   await page.goto(base+'?lang=zh-CN');
   for(const viewport of [{width:1536,height:1000},{width:390,height:844}]){
    await page.setViewportSize(viewport);
    for(const g of plan.games){
     await page.locator('#search').fill(g.title);
     const card=page.locator('#game-grid a[href*="/games/'+g.slug+'/index.html"]');await card.scrollIntoViewIfNeeded();
     const img=card.locator('.cover img');await img.waitFor({state:'visible'});await decode(img);
     const seen=await img.evaluate(image=>{const r=image.getBoundingClientRect(),c=image.parentElement.getBoundingClientRect();return{complete:image.complete,width:image.naturalWidth,height:image.naturalHeight,shown:r.width>0&&r.height>0,fills:Math.abs(r.width-c.width)<2&&Math.abs(r.height-c.height)<2};});
     assert(seen.complete&&seen.width>0&&seen.height>0&&seen.shown&&seen.fills,g.slug+': image fills cover');
     assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'no horizontal overflow');
     report.lobby.push({protocol:base.startsWith('file:')?'file':'http',slug:g.slug,viewport,...seen});
    }
   }
  }
  const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;');
  const gallery='<!doctype html><meta charset="utf-8"><title>20 款新游戏封面验收</title><style>*{box-sizing:border-box}body{margin:0;padding:24px;background:#f2eee2;color:#584a3c;font:18px serif}main{display:grid;grid-template-columns:repeat(4,1fr);gap:18px}article{background:#eae3d2;border:1px solid #d7c9b4;padding:10px;border-radius:5px}img{display:block;width:100%;aspect-ratio:1.65;object-fit:cover}p{margin:10px 0 3px}</style><main>'+plan.games.map(g=>'<article><img src="'+pathToFileURL(path.join(root,'games',g.slug,'cover.svg')).href+'"><p>'+g.number+'. '+escape(g.title)+'</p></article>').join('')+'</main>';
  fs.writeFileSync(path.join(out,'gallery.html'),gallery);
  await page.setViewportSize({width:1500,height:1200});await page.goto(pathToFileURL(path.join(out,'gallery.html')).href);
  await page.locator('img').evaluateAll(async imgs=>{await Promise.all(imgs.map(img=>img.decode()));});
  await page.screenshot({path:path.join(out,'all-20-covers.png'),fullPage:true});
  await page.setViewportSize({width:1536,height:1080});
  for(const n of [11,12,13]){
   await page.goto('http://127.0.0.1:8765/games.html?lang=zh-CN&page='+n);
   for(const card of await page.locator('#game-grid .game-card').all()){await card.scrollIntoViewIfNeeded();await decode(card.locator('.cover img'));}
   await page.evaluate(()=>document.fonts.ready);await page.locator('#game-grid').screenshot({path:path.join(out,'lobby-page-'+n+'.png')});
  }
  assert.deepEqual(report.errors,[]);report.status='passed';
 }finally{await browser.close();}
})().catch(e=>{report.status='failed';report.errors.push(e.stack);process.exitCode=1;}).finally(()=>{report.finishedAt=new Date().toISOString();fs.writeFileSync(path.join(out,'verification.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({status:report.status,static:report.static.length,renders:report.renders.length,lobbyChecks:report.lobby.length,errors:report.errors}));});
