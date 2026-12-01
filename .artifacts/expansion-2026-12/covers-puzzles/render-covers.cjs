const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const manifest = require('./generated.json');
const root = path.resolve(__dirname, '../../..');
const names = {
 'pencil-kakuro':'数和 · 题纸与茶', 'pencil-bridges':'数桥 · 木桥与群岛',
 'akari-lanterns':'明灯 · 灯匠的窗格', 'pencil-futoshiki':'不等式 · 几何桌面',
 'skyscraper-garden':'摩天楼 · 微缩花园', 'tent-camp':'帐篷 · 林间营地',
 'pocket-traffic':'交通 · 木格停车场', 'rolling-block':'滚块 · 山间石台',
 'pipe-workshop':'水管 · 铜管工坊', 'domino-tiling':'骨牌 · 配对题纸'
};
(async () => {
 const browser = await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe', headless:true});
 const rows = [];
 try {
  const context = await browser.newContext({viewport:{width:660,height:400},deviceScaleFactor:1});
  for(const [slug, entry] of Object.entries(manifest)) {
   const sourcePath = path.join(root, entry.path);
   const svg = fs.readFileSync(sourcePath,'utf8');
   const dependencies = [...svg.matchAll(/(?:href|xlink:href)\s*=\s*["']([^"']+)["']|url\(\s*["']?([^\s)"']+)/g)].map(m=>m[1]||m[2]);
   const externalDependencies = dependencies.filter(value=>!value.startsWith('#'));
   if(externalDependencies.length || /<script\b|\bon[a-z]+\s*=/i.test(svg)) throw Error('Unexpected active or external dependency: '+slug);
   const page = await context.newPage();
   const errors = [], failedRequests=[];
   page.on('pageerror', error=>errors.push(error.message));
   page.on('console', message=>{if(message.type()==='error')errors.push(message.text());});
   page.on('requestfailed', request=>failedRequests.push({url:request.url(),error:request.failure()?.errorText}));
   await page.goto(pathToFileURL(sourcePath).href,{waitUntil:'load'});
   const info = await page.evaluate(() => {
    const svg=document.documentElement;
    if(svg.querySelector('parsererror') || svg.localName!=='svg') throw Error('SVG parse failed');
    const b=svg.querySelector('#scene').getBBox();
    return {viewBox:svg.getAttribute('viewBox'),width:svg.getAttribute('width'),height:svg.getAttribute('height'),sceneBounds:{x:b.x,y:b.y,width:b.width,height:b.height},elements:svg.querySelectorAll('*').length,title:svg.querySelector('title')?.textContent};
   });
   if(info.viewBox!=='0 0 660 400')throw Error('Unexpected aspect ratio: '+slug);
   const screenshotPath = path.join(__dirname,slug+'.png');
   await page.screenshot({path:screenshotPath,fullPage:false});
   rows.push({slug,sourcePath,screenshotPath,...info,externalDependencies,errors,failedRequests,passed:errors.length===0&&failedRequests.length===0});
   await page.close();
  }
  const html=`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>十款益智游戏 · 封面验收</title><style>*{box-sizing:border-box}body{margin:0;padding:20px;background:#f2f0e5;color:#53624f;font:16px/1.4 "Microsoft YaHei",sans-serif}main{display:grid;grid-template-columns:660px 660px;gap:18px 20px}figure{margin:0;background:#faf8ef;border:1px solid #ccd1bd}figcaption{padding:8px 12px;display:flex;justify-content:space-between;align-items:center}small{font-size:12px;color:#7a856f}img{display:block;width:658px;height:399px}</style><main>${rows.map(r=>`<figure><img src="${r.slug}.png" alt="${names[r.slug]}"><figcaption>${names[r.slug]}<small>${r.slug}</small></figcaption></figure>`).join('')}</main></html>`;
  fs.writeFileSync(path.join(__dirname,'contact-sheet.html'),html);
  const sheet = await context.newPage({viewport:{width:1380,height:900}});
  await sheet.setViewportSize({width:1380,height:900});
  await sheet.goto(pathToFileURL(path.join(__dirname,'contact-sheet.html')).href,{waitUntil:'load'});
  await sheet.screenshot({path:path.join(__dirname,'contact-sheet.png'),fullPage:true});
  await context.close();
 } finally {await browser.close();}
 const report={generatedAt:new Date().toISOString(),browser:'Google Chrome via Playwright; headless; device scale 1',covers:rows.length,passed:rows.filter(r=>r.passed).length,failed:rows.filter(r=>!r.passed).length,externalDependencyCount:rows.reduce((n,r)=>n+r.externalDependencies.length,0),contactSheet:path.join(__dirname,'contact-sheet.png'),rows,visualReview:{status:'pending',note:'Rendering and SVG parse checks are automated; final visual review is recorded separately.'}};
 fs.writeFileSync(path.join(__dirname,'render-report.json'),JSON.stringify(report,null,2));
 console.log(JSON.stringify({covers:report.covers,passed:report.passed,failed:report.failed,externalDependencies:report.externalDependencyCount,contactSheet:report.contactSheet}));
 if(report.failed)process.exitCode=1;
})().catch(error=>{console.error(error);process.exitCode=1;});
