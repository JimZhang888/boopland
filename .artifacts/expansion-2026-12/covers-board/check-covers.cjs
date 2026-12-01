'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root = path.resolve(__dirname, '../../..');
const games = ['klondike','freecell','mahjong-solitaire','xiangqi','chess','checkers','backgammon','mancala'];
const report = { generatedAt: new Date().toISOString(), method: 'Independent headless Chrome: file:// image decoding, SVG XML validation, canvas raster inspection, scene bounds and external dependency checks.', results: [] };
const html = '<!doctype html><meta charset="utf-8"><title>Board-game cover contact sheet</title><style>html{background:#f0eee6}body{margin:0;padding:20px;font:16px Georgia,serif;color:#596052}.grid{display:grid;grid-template-columns:660px 660px;gap:20px}figure{margin:0;background:#fffdf2;box-shadow:0 1px 4px #59605218}img{display:block;width:660px;height:400px}figcaption{padding:10px 15px;border-top:1px solid #dcdccd}</style><div class="grid">'+games.map(slug=>`<figure><img id="${slug}" alt="${slug}" src="${pathToFileURL(path.join(root,'games',slug,'cover.svg')).href}"><figcaption>${slug}</figcaption></figure>`).join('')+'</div>';
fs.writeFileSync(path.join(__dirname,'contact-sheet.html'),html);
(async()=>{
 const browser=await chromium.launch({ executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true });
 report.browser=browser.version();
 try {
  const page=await browser.newPage({viewport:{width:1380,height:1870},deviceScaleFactor:1});
  const requests=[],errors=[];page.on('request',r=>requests.push(r.url()));page.on('pageerror',e=>errors.push(String(e)));
  await page.goto(pathToFileURL(path.join(__dirname,'contact-sheet.html')).href);
  await page.evaluate(async()=>{await Promise.all(Array.from(document.images).map(im=>im.decode()));await document.fonts.ready;});
  for(const slug of games){
   const file=path.join(root,'games',slug,'cover.svg'),source=fs.readFileSync(file,'utf8');
   const result=await page.evaluate(async({slug,source})=>{
    const im=document.getElementById(slug),doc=new DOMParser().parseFromString(source,'image/svg+xml'),parseError=doc.querySelector('parsererror')?.textContent || null;
    const references=[...doc.querySelectorAll('[href],[xlink\\:href]')].map(el=>el.getAttribute('href')||el.getAttribute('xlink:href'));
    const cssURLs=[...source.matchAll(/url\(([^)]+)\)/g)].map(m=>m[1].replace(/["']/g,''));
    const externalReferences=[...references,...cssURLs].filter(v=>!v.startsWith('#'));
    const live=document.importNode(doc.documentElement,true);live.style.cssText='position:absolute;left:-1000px;top:0;width:660px;height:400px';document.body.append(live);
    const scene=live.querySelector('#scene').getBBox();const bounds={x:scene.x,y:scene.y,width:scene.width,height:scene.height,right:scene.x+scene.width,bottom:scene.y+scene.height};live.remove();
    const rasterImage=new Image(),blobURL=URL.createObjectURL(new Blob([source],{type:'image/svg+xml'}));rasterImage.src=blobURL;await rasterImage.decode();
    const canvas=document.createElement('canvas');canvas.width=660;canvas.height=400;const ctx=canvas.getContext('2d');ctx.drawImage(rasterImage,0,0);URL.revokeObjectURL(blobURL);const d=ctx.getImageData(0,0,660,400).data;let opaque=0,darkPixels=0;const colors=new Set();for(let i=0;i<d.length;i+=4){if(d[i+3]===255)opaque++;if(d[i]+d[i+1]+d[i+2]<600)darkPixels++;if(i%52===0)colors.add(d[i]+','+d[i+1]+','+d[i+2]);}
    return{slug,decoded:im.complete&&im.naturalWidth===660&&im.naturalHeight===400,naturalWidth:im.naturalWidth,naturalHeight:im.naturalHeight,parseError,viewBox:doc.documentElement.getAttribute('viewBox'),externalReferences,scriptElements:doc.querySelectorAll('script,foreignObject').length,visibleText:[...doc.querySelectorAll('text')].map(el=>el.textContent),sceneBounds:bounds,raster:{opaquePixels:opaque,totalPixels:660*400,darkPixels,sampledColors:colors.size}};
   },{slug,source});
   result.file=file;result.bytes=Buffer.byteLength(source);result.sceneWithinSafeBorder=result.sceneBounds.x>=18&&result.sceneBounds.y>=16&&result.sceneBounds.right<=642&&result.sceneBounds.bottom<=386;
   result.passed=result.decoded&&!result.parseError&&!result.externalReferences.length&&!result.scriptElements&&result.sceneWithinSafeBorder&&result.raster.darkPixels>1000&&result.raster.sampledColors>100;
   result.preview=path.join(__dirname,slug+'.png');await page.locator('#'+slug).screenshot({path:result.preview});report.results.push(result);
  }
  report.preview=path.join(__dirname,'contact-sheet.png');await page.screenshot({path:report.preview,fullPage:true});
  report.networkRequests=requests;report.externalNetworkRequests=requests.filter(url=>! /^(file|blob|data):/.test(url));report.pageErrors=errors;
  report.rasterMethod='The file:// SVG images decode directly. Canvas pixel inspection loads the exact same SVG bytes through a local Blob URL to avoid the file-origin canvas restriction; this performs no network request.';
  report.summary={covers:report.results.length,passed:report.results.filter(r=>r.passed).length,failed:report.results.filter(r=>!r.passed).length,externalRequests:report.externalNetworkRequests.length,pageErrors:errors.length};
 } finally { await browser.close(); }
 fs.writeFileSync(path.join(__dirname,'results.json'),JSON.stringify(report,null,2));
 console.log(JSON.stringify({summary:report.summary,results:report.results.map(r=>({slug:r.slug,passed:r.passed,bounds:r.sceneBounds,colors:r.raster.sampledColors,externalReferences:r.externalReferences}))},null,2));
 if(report.summary.failed||report.summary.externalRequests||report.summary.pageErrors)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
