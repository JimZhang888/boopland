'use strict';
// Serve the static project on loopback. Exercise real loader progress, a direct
// return while loading, recovery from a missing script and denied storage.
const {chromium}=require(process.env.PLAYWRIGHT_CORE||'playwright-core');
const fs=require('node:fs'), http=require('node:http'), path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../../..'), types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.woff2':'font/woff2','.svg':'image/svg+xml','.webp':'image/webp'};
let mode='slow';
const server=http.createServer((req,res)=>{
  const requestPath=decodeURIComponent(new URL(req.url,'http://localhost/').pathname);
  const target=path.resolve(root,'.'+requestPath);
  if(!target.startsWith(root+path.sep)) {res.writeHead(403);res.end();return;}
  const send=()=>fs.readFile(target,(error,buf)=>{
    if(error) {res.writeHead(404);res.end();return;}
    res.writeHead(200,{'Content-Type':types[path.extname(target)]||'application/octet-stream','Cache-Control':'no-store'});
    res.end(buf);
  });
  if(requestPath.endsWith('/play.js')){
    if(mode==='fail') {res.writeHead(503);res.end();return;}
    if(mode==='slow'){setTimeout(send,1400);return;}
  }
  send();
});
(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const b=await chromium.launch({channel:'chrome'});
  try {
    const url='http://127.0.0.1:'+server.address().port+'/games/double-sprout/index.html?lang=ko';
    const page=await b.newPage({viewport:{width:390,height:844}});
    page.setDefaultTimeout(5000);
    const outside=[];
    await page.route('**/*',async route=>{
      if(!route.request().url().startsWith('http://127.0.0.1:')) {outside.push(route.request().url());await route.abort();}
      else await route.continue();
    });
    const lobby=()=>page.waitForURL(/games\.html\?lang=ko/,{waitUntil:'commit'});
    await page.goto(url,{waitUntil:'commit'});
    const bar=page.locator('#boopland-loader [role=progressbar]');
    await bar.waitFor({state:'visible'});
    const progress=+await bar.getAttribute('aria-valuenow');
    assert(progress>10&&progress<100);
    await page.locator('#boopland-loader a').click({noWaitAfter:true});await lobby();
    mode='fail';await page.goto(url);
    const retry=page.locator('#boopland-loader button');
    assert.equal(await retry.innerText(),'다시 시도');
    mode='normal';await retry.click();await page.waitForSelector('#board');
    await page.keyboard.press('2');assert.equal(await page.locator('#points').innerText(),'2');
    await page.locator('a.round').click({noWaitAfter:true});await lobby();
    await page.goBack();await page.waitForSelector('#board');
    assert.equal(await page.locator('#points').innerText(),'2');
    await page.addInitScript(()=>{Object.defineProperty(window,'localStorage',{get(){throw Error('Storage disabled');}});});
    await page.goto(url);await page.keyboard.press('2');
    assert.equal(await page.locator('#points').innerText(),'2');
    await page.locator('#help').click();
    assert.match(await page.locator('#contents').innerText(),/진행 상황이 사라져요/);
    assert.deepEqual(outside,[]);
    console.log('Loopback passed. Loading progress',progress,'%, cancel to lobby, retry on 503, back/restore, lang=ko and storage blocked.');
  } finally {await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
