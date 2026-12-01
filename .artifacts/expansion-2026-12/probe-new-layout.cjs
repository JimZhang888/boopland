const fs=require('node:fs');
const {chromium}=require('C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
(async()=>{const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true}),rows=[];
for(const slug of ['chess','mancala','tent-camp'])for(const lang of ['zh-CN','de']){
 const c=await browser.newContext({viewport:{width:1280,height:720}}),p=await c.newPage();await p.goto(`file:///D:/boopland/boopland/games/${slug}/index.html?lang=${lang}`);
 for(const viewport of [{width:320,height:568},{width:568,height:320}]){await p.setViewportSize(viewport);await p.waitForTimeout(80);const controls=await p.evaluate(()=>[...document.querySelectorAll('dialog[open] .dialog-actions button,dialog[open] .dialog-actions a,dialog[open] .dialog-head button,dialog[open] .dialog-top button')].filter(e=>e.getBoundingClientRect().height).map(e=>{
 const r=e.getBoundingClientRect(),ancestors=[];let n=e.parentElement;while(n){if(n.scrollHeight>n.clientHeight+1)ancestors.push({id:n.id,overflow:getComputedStyle(n).overflowY,scrollHeight:n.scrollHeight,clientHeight:n.clientHeight,scrollTop:n.scrollTop});n=n.parentElement;}return {id:e.id,text:e.textContent,top:r.top,bottom:r.bottom,ancestors};}));rows.push({slug,lang,viewport,controls});}
 await c.close();}
 await browser.close();fs.writeFileSync(`${__dirname}/new-layout-before.json`,JSON.stringify(rows,null,2));console.log(JSON.stringify(rows));})().catch(e=>{console.error(e);process.exitCode=1;});
