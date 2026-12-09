const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),vm=require('node:vm'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const {chromium}=require('C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=path.resolve(__dirname,'../..'),c={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'gamelist.js'),'utf8'),c);
const list=JSON.parse(JSON.stringify(c.window.GAME_LIST)),snapshot=JSON.parse(fs.readFileSync(path.join(root,'docs/game-rating-reports/2026-12-09-puzzle-upgrade-ranking.json'),'utf8'));
const ranked=list.slice().sort((a,b)=>(Number.isFinite(b.compositeScore)?b.compositeScore:-Infinity)-(Number.isFinite(a.compositeScore)?a.compositeScore:-Infinity));
const result={checks:[],errors:[],browser:null,gameCount:list.length},slugs=['pocket-traffic','pipe-workshop'];
(async()=>{
 const server=http.createServer((req,res)=>{
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname),relative=pathname.replace(/^\/preview\//,'');
  const file=path.resolve(root,relative);if(!pathname.startsWith('/preview/')||!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404).end();return;}
  res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2'})[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res);
 });await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});result.browser=browser.version();
 try{
  for(const [mode,url] of [['file',pathToFileURL(path.join(root,'games.html')).href],['http',`http://127.0.0.1:${server.address().port}/preview/games.html`]]){
   const page=await browser.newPage({viewport:{width:1280,height:900}});page.on('pageerror',e=>result.errors.push(e.message));
   await page.goto(url+'?page=1&q=&category=&lang=zh-CN');await page.waitForSelector('.game-card');
   const seen=[];
   do{
    seen.push(...await page.locator('.game-card').evaluateAll(nodes=>nodes.map(n=>new URL(n.href).pathname.split('/').at(-2))));
    if(await page.locator('.pagination-top .page-next').isDisabled())break;
    await page.locator('.pagination-top .page-next').click();
   }while(seen.length<=list.length);
   assert.deepEqual(seen,ranked.map(g=>g.path.split('/')[2]));assert.equal(new Set(seen).size,list.length);
   result.checks.push(`${mode}: all ${seen.length} entries match stable score order across 13 pages, including unscored entries at the end.`);
   for(const lang of ['zh-CN','en','ja','ko','fr','de','es','pt-BR']){
    await page.goto(url+'?page=1&q=&category=&lang='+lang);
    assert.deepEqual(await page.locator('.game-card').evaluateAll(nodes=>nodes.map(n=>new URL(n.href).pathname.split('/').at(-2))),seen.slice(0,12));
    for(const slug of slugs){
     const g=list.find(g=>g.path===`./games/${slug}/index.html`);await page.locator('#search').fill(lang==='zh-CN'?g.title:g.locales[lang].title);
     assert.equal(await page.locator('.game-card').count(),1);
     const card=page.locator(`.game-card[href*="/${slug}/"]`);await card.scrollIntoViewIfNeeded();
     assert.ok((await card.textContent()).includes('99'));
     await card.click();await page.waitForSelector(slug==='pipe-workshop'?'#board .tile':'#car-X');
     assert.equal(new URL(page.url()).searchParams.get('lang'),lang);
     await page.locator('a.back').click();await page.waitForSelector('.game-card');
     assert.equal(new URL(page.url()).searchParams.get('lang'),lang);
     assert.ok(new URL(page.url()).pathname.endsWith('/games.html'));
    }
   }
   result.checks.push(`${mode}: eight languages retain first-page order; both 99-level descriptions, localized search, game entry and return links work.`);
   await page.goto(url+'?page=1&q=&category=&lang=zh-CN');await page.locator('#category-filter').selectOption('解谜');
   const mystery=ranked.filter(g=>g.category==='解谜').map(g=>g.path.split('/')[2]);
   assert.deepEqual(await page.locator('.game-card').evaluateAll(ns=>ns.map(n=>new URL(n.href).pathname.split('/').at(-2))),mystery.slice(0,12));
   await page.locator('#category-filter').selectOption('');await page.locator('.game-card').nth(3).scrollIntoViewIfNeeded();
   await page.screenshot({path:path.join(__dirname,`lobby-${mode}.png`)});await page.close();
  }
  for(const slug of slugs){const entry=snapshot.games.find(g=>g.slug===slug);assert.equal(entry.rank,ranked.findIndex(g=>g.path.includes('/'+slug+'/'))+1);assert.equal(entry.rankingScore,list.find(g=>g.path.includes('/'+slug+'/')).compositeScore);}
  assert.deepEqual(result.errors,[]);result.success=true;result.ratings=snapshot.games.filter(g=>slugs.includes(g.slug));
 }finally{fs.writeFileSync(path.join(__dirname,'lobby-results.json'),JSON.stringify(result,null,2));await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
 console.log(JSON.stringify(result,null,2));
})().catch(e=>{console.error(e);process.exitCode=1;});
