const fs=require('fs'),path=require('path'),http=require('http');
const {chromium}=require('C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=path.resolve(__dirname,'../..'),targets=require('./targets.json'),results=[];
const types={'.js':'application/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{const url=new URL(req.url,'http://localhost');const file=path.resolve(root,decodeURIComponent(url.pathname.replace(/^\/preview\//,'')));if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end();}res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res);});
function layout(){const visible=e=>{const r=e.getBoundingClientRect();return r.width&&r.height&&!e.closest('[hidden],dialog:not([open]),[inert]')&&getComputedStyle(e).visibility!=='hidden';};const b=[...document.querySelectorAll('.quality-button')].filter(visible);return{overflow:[document.documentElement.scrollWidth-innerWidth,document.documentElement.scrollHeight-innerHeight],buttons:b.filter(e=>{const r=e.getBoundingClientRect();return r.x< -1||r.y< -1||r.right>innerWidth+1||r.bottom>innerHeight+1;}).map(e=>e.id),lang:document.documentElement.lang};}
(async()=>{
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/preview/';
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try{for(const game of targets){const result={slug:game.slug,errors:[],warnings:[],locales:0,storageBlocked:false};results.push(result);
 const c=await browser.newContext(),p=await c.newPage();p.on('pageerror',e=>result.errors.push(e.message));
 await p.goto(url+'games/'+game.slug+'/index.html?lang=zh-CN');
 for(const lang of ['zh-CN','en','ja','ko','fr','de','es','pt-BR']){
  await p.evaluate(lang=>BooplandI18n.setLanguage(lang,false),lang);
  for(const viewport of [{width:320,height:568},{width:568,height:320}]){await p.setViewportSize(viewport);await p.waitForTimeout(100);const state=await p.evaluate(layout);result.locales++;if(state.overflow.some(n=>n>1)||state.buttons.length||state.lang!==lang)result.warnings.push({lang,viewport,...state});}
 }
 const back=await p.locator('a[href*="games.html"]').first().getAttribute('href');result.back=back;
 await p.close();await c.close();
 const denied=await browser.newContext(),d=await denied.newPage();await d.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Storage disabled','SecurityError')}}));d.on('pageerror',e=>result.errors.push('storage: '+e.message));await d.goto(url+'games/'+game.slug+'/index.html?lang=de');result.storageBlocked=await d.evaluate(()=>document.documentElement.lang==='de');await denied.close();
 console.log(JSON.stringify({slug:game.slug,errors:result.errors,warnings:result.warnings.length}));fs.writeFileSync(path.join(__dirname,'compat-browser.json'),JSON.stringify(results,null,2));
}}finally{await browser.close();server.close();}
process.exitCode=results.some(r=>r.errors.length||r.warnings.length||!r.storageBlocked)?1:0;
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
