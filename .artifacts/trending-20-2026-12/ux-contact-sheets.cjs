const fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const report=JSON.parse(fs.readFileSync(path.join(__dirname,'ux-results.json'),'utf8'));
const plan=JSON.parse(fs.readFileSync(path.join(__dirname,'plan.json'),'utf8'));
const root=path.resolve(__dirname,'../..');
(async()=>{const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});const outputs=[];
try{for(const lang of ['zh-CN','de'])for(const phase of ['initial','after-input'])for(const [width,height]of [[320,568],[568,320],[1280,720]]){
const cards=[];for(const g of plan.games){const audited=report.games.find(r=>r.slug===g.slug),scenario=audited?.scenarios.find(r=>r.lang===lang&&r.viewport.width===width&&r.viewport.height===height),shot=scenario?.phases.find(p=>p.phase===phase)?.screenshot;if(!shot)continue;cards.push({slug:g.slug,title:g.title,shot,sourceFingerprint:audited.sourceFingerprint});}
if(!cards.length)continue;
const stem=`ux-contact-${lang==='zh-CN'?'':'de-'}${phase}-${width}x${height}`;
const html=`<!doctype html><meta charset="utf-8"><title>独立验收截图</title><style>*{box-sizing:border-box}body{margin:0;padding:24px;background:#e6e8dd;color:#45543e;font:14px Segoe UI,Microsoft YaHei,sans-serif}h1{font-size:20px;font-weight:500;margin:0 0 18px}main{display:grid;grid-template-columns:repeat(5,264px);gap:14px}figure{margin:0;border:1px solid #bcc5ae;border-radius:7px;background:#fffef7;overflow:hidden}img{display:block;width:264px;aspect-ratio:${width}/${height};object-fit:contain}figcaption{padding:8px 10px}small{display:block;color:#87917d;font-size:11px;margin-top:3px}</style><h1>${phase==='initial'?'首次进入':'开始与实际输入后'} · ${width} × ${height} · ${cards.length}/20</h1><main>${cards.map(c=>`<figure><img src="${pathToFileURL(path.join(root,c.shot)).href}"><figcaption>${c.title}<small>${c.slug}</small></figcaption></figure>`).join('')}</main>`;
const file=path.join(__dirname,stem+'.html');fs.writeFileSync(file,html);const page=await browser.newPage({viewport:{width:1424,height:100}});await page.goto(pathToFileURL(file).href);await page.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())));await page.screenshot({path:path.join(__dirname,stem+'.png'),fullPage:true});await page.close();outputs.push({lang,phase,width,height,count:cards.length,html:stem+'.html',png:stem+'.png',cards});
}}finally{await browser.close();fs.writeFileSync(path.join(__dirname,'ux-contact-sheets.json'),JSON.stringify({generatedAt:new Date().toISOString(),outputs},null,2)+'\n');}
console.log(JSON.stringify(outputs.map(({cards,...summary})=>summary)));})().catch(e=>{console.error(e);process.exitCode=1});
