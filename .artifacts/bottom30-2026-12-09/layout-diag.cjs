const fs=require('fs'),path=require('path');
const {chromium}=require('C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
(async()=>{const b=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});try{
for(const slug of ['elevator-dispatch','kite-on-the-wind','school-goalkeeper','pencil-fences','memory-album'])for(const vp of [{width:320,height:568},{width:568,height:320}]){
const p=await b.newPage({viewport:vp});await p.goto('file:///'+path.resolve('games',slug,'index.html').replaceAll('\\','/')+'?lang=de');await p.waitForTimeout(200);
console.log(JSON.stringify({slug,vp,...await p.evaluate(()=>({overflow:[document.documentElement.scrollWidth-innerWidth,document.documentElement.scrollHeight-innerHeight],elements:[...document.body.querySelectorAll('*')].filter(e=>!e.closest('svg,[hidden],dialog:not([open])')).map(e=>{let r=e.getBoundingClientRect();return {tag:e.tagName,id:e.id,cl:e.className,text:e.textContent.slice(0,90),x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom}}).filter(r=>r.w&&r.h&&(r.x< -1||r.y< -1||r.right>innerWidth+1||r.bottom>innerHeight+1)).slice(0,20)}))}));
await p.screenshot({path:path.join(__dirname,slug+'-de-'+vp.width+'.png')});await p.close();
}}finally{await b.close()}})();
