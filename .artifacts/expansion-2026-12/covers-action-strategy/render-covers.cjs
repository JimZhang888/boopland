const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require('C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=path.resolve(__dirname,'../../..');
const slugs=['brick-breaker','maze-muncher','asteroid-patrol','ladder-rescue','ink-territory','bubble-orchard','dungeon-expedition','caravan-trader','siege-tactics','corner-polyomino'];
const names=['铅笔打砖块','豆豆迷宫','星屑巡航','梯间寻宝','圈地小画家','泡泡果园','纸城地牢','商队远行','方格战记','角隅拼棋'];
const report={checkedAt:new Date().toISOString(),browser:'Isolated headless Chrome',viewBox:'0 0 660 400',cases:[],limitations:['SVG artwork was visually reviewed in Chromium at full size and at lobby-thumbnail scale; no physical-device or Safari/Firefox rendering checks.']};
const html=`<!doctype html><meta charset="utf-8"><title>动作与策略 · 封面联系表</title><style>*{box-sizing:border-box}body{margin:0;background:#e5e7dc;color:#4d5b47;font-family:Segoe UI,Microsoft YaHei,sans-serif;padding:24px}h1{font-size:20px;font-weight:500;margin:0 0 18px}main{display:grid;grid-template-columns:repeat(2,660px);gap:18px}figure{margin:0;background:#fffef7;border:1px solid #bbc5ac;border-radius:10px;overflow:hidden}img{display:block;width:660px;height:400px}figcaption{padding:10px 14px;font-size:14px;display:flex;justify-content:space-between}small{font-size:12px;color:#829078}.small main{grid-template-columns:repeat(5,220px);gap:14px}.small img{width:220px;height:133.333px}.small figcaption{display:block;padding:7px 9px;font-size:12px}.small small{display:block;font-size:10px;margin-top:3px}</style><h1>动作与策略 · 十款封面</h1><main>${slugs.map((s,i)=>`<figure><img src="../../../games/${s}/cover.svg"><figcaption>${names[i]}<small>${s}</small></figcaption></figure>`).join('')}</main>`;
fs.writeFileSync(path.join(__dirname,'contact-sheet.html'),html);
(async()=>{const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{
 for(const slug of slugs){
  const page=await browser.newPage({viewport:{width:660,height:400},deviceScaleFactor:1}),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  const filename=path.join(root,'games',slug,'cover.svg'),source=fs.readFileSync(filename,'utf8');
  await page.goto(pathToFileURL(filename).href);
  const info=await page.evaluate(()=>({root:document.documentElement.localName,namespace:document.documentElement.namespaceURI,viewBox:document.documentElement.getAttribute('viewBox'),parserErrors:document.querySelectorAll('parsererror').length,externalRefs:[...document.querySelectorAll('[href],[xlink\\:href]')].map(e=>e.getAttribute('href')||e.getAttribute('xlink:href')).filter(x=>x&&!x.startsWith('#')),images:document.querySelectorAll('image,foreignObject,script').length,shapes:document.querySelectorAll('path,rect,circle,ellipse').length}));
  assert.equal(info.root,'svg');assert.equal(info.namespace,'http://www.w3.org/2000/svg');assert.equal(info.viewBox,'0 0 660 400');assert.equal(info.parserErrors,0);assert.deepEqual(info.externalRefs,[]);assert.equal(info.images,0);assert(!/url\(\s*['"]?(?!#)/i.test(source),'external CSS URL');assert.deepEqual(errors,[]);
  const screenshot=path.join(__dirname,slug+'.png');await page.screenshot({path:screenshot});report.cases.push({slug,file:`games/${slug}/cover.svg`,bytes:Buffer.byteLength(source),...info,errors,screenshot:path.relative(root,screenshot).replaceAll('\\','/'),passed:true});await page.close();
 }
 const page=await browser.newPage({viewport:{width:1386,height:800},deviceScaleFactor:1});await page.goto(pathToFileURL(path.join(__dirname,'contact-sheet.html')).href);await page.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())));await page.screenshot({path:path.join(__dirname,'contact-sheet.png'),fullPage:true});await page.evaluate(()=>document.body.classList.add('small'));await page.setViewportSize({width:1200,height:500});await page.screenshot({path:path.join(__dirname,'contact-sheet-thumbnails.png'),fullPage:true});
 report.summary={passed:report.cases.length,failed:0,totalBytes:report.cases.reduce((n,r)=>n+r.bytes,0)};
}finally{await browser.close();fs.writeFileSync(path.join(__dirname,'verification.json'),JSON.stringify(report,null,2)+'\n');}
console.log(JSON.stringify(report.summary,null,2));
})().catch(e=>{report.error=e.stack;fs.writeFileSync(path.join(__dirname,'verification.json'),JSON.stringify(report,null,2)+'\n');console.error(e);process.exitCode=1;});
