'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),http=require('node:http');
const {pathToFileURL}=require('node:url');
const {Browser}=require('../new-games-integration-2026-12-10/browser.cjs');
const root=path.resolve(__dirname,'../..'),selector='a[href*="pocket-civilization/index.html"]',expected='games/pocket-civilization/assets/island-journal.webp';
const context={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'gamelist.js'),'utf8'),context);
const entries=context.window.GAME_LIST.filter(g=>g.path==='./games/pocket-civilization/index.html');assert.equal(entries.length,1);
const entry=entries[0],catalog=JSON.parse(fs.readFileSync(path.join(root,'games/pocket-civilization/catalog-entry.json'),'utf8'));
assert.equal(entry.cover,'./'+expected);assert.equal(catalog.cover,entry.cover);assert(fs.existsSync(path.join(root,expected)));
assert.match(fs.readFileSync(path.join(root,'games.html'),'utf8'),/gamelist\.js\?v=pocket-civ-cover-20261211/);
const browser=new Browser(),report={date:'2026-12-11',cover:entry.cover,rank:entry.lobbyRank,checks:[],screenshots:[]};let server;
async function checkCard(protocol,width,height){
  await browser.size(width,height,width<500);await browser.waitFor(()=>!!document.querySelector('a[href*="pocket-civilization/index.html"]'));
  await browser.val(sel=>document.querySelector(sel).scrollIntoView({block:'center',behavior:'instant'}),selector);
  await browser.waitFor(()=>{const image=document.querySelector('a[href*="pocket-civilization/index.html"] img');return image?.complete&&image.naturalWidth===1536;});
  const card=await browser.val(sel=>{const card=document.querySelector(sel),img=card.querySelector('img'),r=card.getBoundingClientRect();return {src:img.currentSrc,width:img.naturalWidth,height:img.naturalHeight,href:card.href,clip:{x:r.x+scrollX,y:r.y+scrollY,width:r.width,height:r.height,scale:1},pageOverflow:document.documentElement.scrollWidth>innerWidth};},selector);
  assert(card.src.endsWith(expected));assert.equal(card.height,1024);assert.equal(card.pageOverflow,false);assert(card.href.includes('lang=zh-CN'));
  await browser.val(async()=>{await document.fonts.ready;});
  const screenshot=await browser.call('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:card.clip});
  const filename=protocol+'-'+width+'-card.png';fs.writeFileSync(path.join(__dirname,filename),Buffer.from(screenshot.data,'base64'));
  report.screenshots.push(filename);report.checks.push({protocol,width,height,imageLoaded:true,src:card.src});
}
(async()=>{
  await browser.init();await browser.nav(pathToFileURL(path.join(root,'games.html')).href+'?lang=zh-CN');
  await checkCard('file',1440,1080);await checkCard('file',390,844);
  server=http.createServer((req,res)=>{let file;try{file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));}catch{res.writeHead(400);res.end();return;}if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}if(file.endsWith('favicon.ico')){res.writeHead(204);res.end();return;}fs.readFile(file,(error,data)=>{if(error){res.writeHead(404);res.end();return;}res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2'})[path.extname(file)]||'application/octet-stream');res.end(data);});});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  await browser.nav('http://127.0.0.1:'+server.address().port+'/games.html?lang=zh-CN');await checkCard('http',1440,1080);
  await browser.call('Page.reload');await browser.waitFor(()=>document.readyState==='complete');await checkCard('http-reload',390,844);
  await browser.click(selector);await browser.waitFor(()=>!!window.PocketCivGame&&document.querySelector('#dialog')?.open);
  await browser.click('.dialog-head a');await browser.waitFor(()=>location.pathname==='/games.html'&&!!document.querySelector('a[href*="pocket-civilization/index.html"]'));
  report.navigation='Entered game and returned to lobby with language retained';
  await browser.nav('about:blank');report.errors=browser.errors();assert.deepEqual(report.errors,[]);report.status='passed';
})().catch(error=>{report.status='failed';report.error=error.stack;process.exitCode=1;}).finally(async()=>{
  await browser.close();if(server)await new Promise(resolve=>server.close(resolve));
  fs.writeFileSync(path.join(__dirname,'result.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
});
